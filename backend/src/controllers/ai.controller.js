const Customer = require('../models/Customer');
const Call = require('../models/Call');
const { transcribeLiveAudio } = require('../services/speech.service');
const { getContextForCustomer, getProductFacts } = require('../services/rag.service');
const { buildLiveCallAnalysisPrompt, buildVoiceCoPilotPrompt } = require('../utils/promptBuilder');
const { generateCompletion } = require('../services/openai.service');
const {
  appendChunk,
  persistSessionToCall,
  recordAnalysis,
  snapshot,
  startSession,
  stopSession,
  subscribe
} = require('../services/liveCall.service');

function tryParseJson(text) {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    const match = String(text).match(/\{[\s\S]*\}/);
    if (!match) {
      return null;
    }

    try {
      return JSON.parse(match[0]);
    } catch (parseError) {
      return null;
    }
  }
}

function buildFallbackLiveAnalysis({ liveUtterance, callContext }) {
  const text = String(liveUtterance || callContext?.transcript || '').toLowerCase();
  const objections = [];
  const riskFlags = [];

  if (text.includes('expensive') || text.includes('not sure') || text.includes('confused')) {
    objections.push('Customer is price-sensitive or uncertain about affordability.');
  }

  if (text.includes('later') || text.includes('call me later') || text.includes('maybe')) {
    riskFlags.push('Possible drop-off risk; follow-up should be set.');
  }

  return {
    sentiment: text.includes('yes') || text.includes('interested') ? 'positive' : text.includes('no') ? 'negative' : 'neutral',
    intent: callContext?.intent || 'affordability-education',
    objections,
    riskFlags,
    recommendedResponse: 'Reassure the customer with verified pay-in-3 details and invite the agent to confirm eligibility.',
    nextBestAction: 'Share only source-of-truth product facts, then move to eligibility and onboarding.',
    complianceNotes: ['Keep the human agent in control for all sensitive terms.'],
    confidence: 0.55,
    escalationNeeded: riskFlags.length > 0
  };
}

async function assistCall(req, res, next) {
  try {
    const { customerId, productName, callContext = {}, goal = 'increase conversion' } = req.body;

    const customer = customerId ? await Customer.findById(customerId) : null;
    const customerContext = customerId ? await getContextForCustomer(customerId) : null;
    const productFacts = getProductFacts(productName || 'pay-in-3');

    const prompt = buildVoiceCoPilotPrompt({
      customer,
      product: productFacts[0] || null,
      kyc: customerContext?.kyc || [],
      callContext,
      recommendation: goal
    });

    const response = await generateCompletion({ prompt: JSON.stringify(prompt), temperature: 0.2 });

    return res.json({
      success: true,
      data: {
        prompt,
        recommendation: response.text,
        provider: response.provider,
        customerContext
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function nextBestAction(req, res, next) {
  try {
    const { customerId, callId, stage = 'mid-call' } = req.body;

    const prompt = {
      customerId,
      callId,
      stage,
      instruction: 'Suggest the next best action using only verified product and KYC facts.'
    };

    const response = await generateCompletion({
      prompt: `next best action: ${JSON.stringify(prompt)}`,
      temperature: 0.1
    });

    return res.json({
      success: true,
      data: {
        recommendation: response.text,
        provider: response.provider,
        prompt
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function analyzeLiveCall(req, res, next) {
  try {
    const {
      customerId,
      callId,
      transcript = '',
      liveUtterance = '',
      audioBase64 = '',
      mimeType = 'audio/webm',
      productName = 'pay-in-3',
      stage = 'mid-call',
      objective = 'increase conversion',
      callContext = {}
    } = req.body;

    const [customer, customerContext, callRecord] = await Promise.all([
      customerId ? Customer.findByIdentifier(customerId) : null,
      customerId ? getContextForCustomer(customerId) : null,
      callId ? Call.findById(callId) : null
    ]);

    const productFacts = getProductFacts(productName);
    const liveTranscription = audioBase64 ? await transcribeLiveAudio({ audioBase64, mimeType, transcript, liveUtterance }) : {
      text: transcript || liveUtterance,
      confidence: transcript || liveUtterance ? 1 : 0,
      source: transcript || liveUtterance ? 'text-input' : 'empty'
    };
    const resolvedLiveText = liveTranscription.text || transcript || liveUtterance || '';
    const prompt = buildLiveCallAnalysisPrompt({
      customer,
      product: productFacts[0] || null,
      kyc: customerContext?.kyc || [],
      callContext: {
        ...(callRecord ? { callId: callRecord._id, transcript: callRecord.transcript, sentiment: callRecord.sentiment } : {}),
        ...callContext,
        transcript: transcript || liveTranscription.text || '',
        liveUtterance: resolvedLiveText,
        liveTranscription
      },
      liveUtterance: resolvedLiveText,
      stage,
      objective
    });

    const response = await generateCompletion({ prompt: JSON.stringify(prompt), temperature: 0.2 });
    const parsed = tryParseJson(response.text) || buildFallbackLiveAnalysis({ liveUtterance, callContext });

    if (callRecord) {
      callRecord.liveAnalysis = parsed;
      callRecord.liveTranscript = resolvedLiveText || callRecord.liveTranscript || '';
      callRecord.analysisHistory = [
        ...(Array.isArray(callRecord.analysisHistory) ? callRecord.analysisHistory : []),
        {
          stage,
          liveUtterance: resolvedLiveText,
          liveTranscription,
          provider: response.provider,
          analysis: parsed,
          createdAt: new Date().toISOString()
        }
      ].slice(-20);
      await callRecord.save();
    }

    if (callId) {
      recordAnalysis(callId, {
        stage,
        liveUtterance: resolvedLiveText,
        liveTranscription,
        provider: response.provider,
        analysis: parsed,
        createdAt: new Date().toISOString()
      });
      await persistSessionToCall(callId);
    }

    return res.json({
      success: true,
      data: {
        provider: response.provider,
        analysis: parsed,
        rawResponse: response.text,
        liveTranscription,
        prompt,
        customerContext,
        callId: callRecord?._id || callId || null
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function startLiveCall(req, res, next) {
  try {
    const { callId } = req.params;
    const callRecord = await Call.findById(callId);

    if (!callRecord) {
      return res.status(404).json({ success: false, message: 'Call not found' });
    }

    const session = startSession(callId);
    await persistSessionToCall(callId);

    return res.json({
      success: true,
      data: {
        ...snapshot(callId),
        callId
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function receiveLiveChunk(req, res, next) {
  try {
    const { callId } = req.params;
    const callRecord = await Call.findById(callId);

    if (!callRecord) {
      return res.status(404).json({ success: false, message: 'Call not found' });
    }

    const { audioBase64 = '', mimeType = 'audio/webm', transcript = '', liveUtterance = '', stage = 'mid-call', objective = 'increase conversion', productName = 'pay-in-3', callContext = {} } = req.body;
    const session = startSession(callId);
    const audioText = audioBase64 ? await transcribeLiveAudio({ audioBase64, mimeType, transcript, liveUtterance }) : { text: transcript || liveUtterance, confidence: transcript || liveUtterance ? 1 : 0, source: 'text-input' };
    const chunk = appendChunk(callId, { text: audioText.text || transcript || liveUtterance });

    const [customer, customerContext] = await Promise.all([
      callRecord.customerId ? Customer.findById(callRecord.customerId) : null,
      callRecord.customerId ? getContextForCustomer(callRecord.customerId) : null
    ]);

    const productFacts = getProductFacts(productName);
    const prompt = buildLiveCallAnalysisPrompt({
      customer,
      product: productFacts[0] || null,
      kyc: customerContext?.kyc || [],
      callContext: {
        callId,
        transcript: chunk.transcript,
        liveUtterance: audioText.text || transcript || liveUtterance || '',
        stage,
        objective,
        ...callContext
      },
      liveUtterance: audioText.text || transcript || liveUtterance || '',
      stage,
      objective
    });

    const response = await generateCompletion({ prompt: JSON.stringify(prompt), temperature: 0.2 });
    const parsed = tryParseJson(response.text) || buildFallbackLiveAnalysis({ liveUtterance: audioText.text || transcript || liveUtterance || '', callContext });

    recordAnalysis(callId, {
      stage,
      liveUtterance: audioText.text || transcript || liveUtterance || '',
      liveTranscription: audioText,
      provider: response.provider,
      analysis: parsed,
      createdAt: new Date().toISOString()
    });
    await persistSessionToCall(callId);

    return res.json({
      success: true,
      data: {
        callId,
        session: snapshot(callId),
        liveTranscription: audioText,
        analysis: parsed,
        provider: response.provider
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function finalizeLiveCall(req, res, next) {
  try {
    const { callId } = req.params;
    const callRecord = await Call.findById(callId);

    if (!callRecord) {
      return res.status(404).json({ success: false, message: 'Call not found' });
    }

    stopSession(callId);
    await persistSessionToCall(callId);

    return res.json({
      success: true,
      data: snapshot(callId)
    });
  } catch (error) {
    return next(error);
  }
}

async function getLiveCallState(req, res, next) {
  try {
    const { callId } = req.params;
    const callRecord = await Call.findById(callId);

    if (!callRecord) {
      return res.status(404).json({ success: false, message: 'Call not found' });
    }

    return res.json({
      success: true,
      data: {
        call: callRecord,
        session: snapshot(callId)
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function streamLiveCall(req, res, next) {
  try {
    const { callId } = req.params;
    const callRecord = await Call.findById(callId);

    if (!callRecord) {
      return res.status(404).json({ success: false, message: 'Call not found' });
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    });

    res.write(`event: init\ndata: ${JSON.stringify(snapshot(callId))}\n\n`);

    const unsubscribe = subscribe(callId, (session) => {
      res.write(`event: update\ndata: ${JSON.stringify(session)}\n\n`);
    });

    const heartbeat = setInterval(() => {
      res.write(`event: ping\ndata: ${JSON.stringify({ ts: new Date().toISOString() })}\n\n`);
    }, 15000);

    req.on('close', () => {
      clearInterval(heartbeat);
      unsubscribe();
      res.end();
    });
  } catch (error) {
    return next(error);
  }
}

function selfCheck(req, res) {
  const { output = '', businessGoals = [] } = req.body;
  const lower = String(output).toLowerCase();

  const checks = [
    {
      goal: 'accuracy',
      pass: !lower.includes('guaranteed') && !lower.includes('stale')
    },
    {
      goal: 'human oversight',
      pass: lower.includes('agent') || lower.includes('human')
    },
    {
      goal: 'conversion support',
      pass: lower.includes('next step') || lower.includes('follow-up') || lower.includes('eligib')
    }
  ];

  return res.json({
    success: true,
    data: {
      passed: checks.every((item) => item.pass),
      checks,
      businessGoals
    }
  });
}

module.exports = {
  assistCall,
  analyzeLiveCall,
  finalizeLiveCall,
  getLiveCallState,
  receiveLiveChunk,
  startLiveCall,
  streamLiveCall,
  nextBestAction,
  selfCheck
};
