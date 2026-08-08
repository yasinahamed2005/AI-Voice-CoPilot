const Call = require('../models/Call');
const Customer = require('../models/Customer');
const { transcribeInput } = require('../services/speech.service');
const { scoreSentiment } = require('../utils/sentiment');
const { buildCallSummary, saveSummary } = require('../services/summary.service');

async function listCalls(req, res, next) {
  try {
    const calls = await Call.allCalls().populate('customerId', 'name phone email stage consent kycStatus');
    return res.json({ success: true, data: calls });
  } catch (error) {
    return next(error);
  }
}

async function getCall(req, res, next) {
  try {
    const call = await Call.findById(req.params.id).populate('customerId', 'name phone email stage consent kycStatus');

    if (!call) {
      return res.status(404).json({ success: false, message: 'Call not found' });
    }

    return res.json({ success: true, data: call });
  } catch (error) {
    return next(error);
  }
}

async function createCall(req, res, next) {
  const { customerId, transcript, audioUrl, intent, nextActions } = req.body;

  try {
    if (!customerId) {
      return res.status(400).json({ success: false, message: 'customerId is required' });
    }

    const customer = await Customer.findByIdentifier(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const speechResult = transcribeInput({ transcript, audioUrl });
    const sentiment = scoreSentiment(speechResult.text);

    const call = await Call.createCall({
      customerId,
      agentId: req.user?.sub || null,
      transcript: speechResult.text,
      audioUrl: audioUrl || '',
      intent: intent || 'affordability-education',
      sentiment,
      nextActions: Array.isArray(nextActions) ? nextActions : []
    });

    const summary = await saveSummary(buildCallSummary(call));

    return res.status(201).json({
      success: true,
      data: {
        call,
        summary
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function updateCall(req, res, next) {
  try {
    const call = await Call.updateCall(req.params.id, req.body);

    if (!call) {
      return res.status(404).json({ success: false, message: 'Call not found' });
    }

    return res.json({ success: true, data: call });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createCall,
  getCall,
  listCalls,
  updateCall
};
