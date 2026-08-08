const Call = require('../models/Call');
const Customer = require('../models/Customer');
const { transcribeInput } = require('../services/speech.service');
const { scoreSentiment } = require('../utils/sentiment');
const { buildCallSummary, saveSummary } = require('../services/summary.service');
const { isMongoConnected, getStore } = require('../config/database');

async function listCalls(req, res, next) {
  if (isMongoConnected()) {
    try {
      const calls = await Call.allCalls().populate('customerId', 'name phone email stage consent kycStatus');
      if (calls && calls.length > 0) {
        return res.json({ success: true, data: calls });
      }
    } catch (error) {
      console.warn('Mongo listCalls error, using store fallback:', error.message);
    }
  }

  const store = getStore();
  return res.json({ success: true, data: store.calls || [] });
}

async function getCall(req, res, next) {
  if (isMongoConnected()) {
    try {
      const call = await Call.findById(req.params.id).populate('customerId', 'name phone email stage consent kycStatus');
      if (call) {
        return res.json({ success: true, data: call });
      }
    } catch (error) {
      console.warn('Mongo getCall error, checking store fallback:', error.message);
    }
  }

  const store = getStore();
  const found = (store.calls || []).find((c) => c._id === req.params.id || c.id === req.params.id);
  if (!found) {
    return res.status(404).json({ success: false, message: 'Call not found' });
  }

  return res.json({ success: true, data: found });
}

async function createCall(req, res, next) {
  const { customerId, transcript, audioUrl, intent, nextActions } = req.body;

  try {
    if (!customerId) {
      return res.status(400).json({ success: false, message: 'customerId is required' });
    }

    const speechResult = transcribeInput({ transcript, audioUrl });
    const sentiment = scoreSentiment(speechResult.text);

    let call = null;
    if (isMongoConnected()) {
      try {
        const customer = await Customer.findByIdentifier(customerId);
        if (customer) {
          call = await Call.createCall({
            customerId,
            agentId: req.user?.sub || null,
            transcript: speechResult.text,
            audioUrl: audioUrl || '',
            intent: intent || 'affordability-education',
            sentiment,
            nextActions: Array.isArray(nextActions) ? nextActions : []
          });
        }
      } catch (err) {
        console.warn('Mongo createCall error, falling back to store:', err.message);
      }
    }

    if (!call) {
      const id = `call_${Date.now()}`;
      call = {
        _id: id,
        id: id,
        customerId,
        agentId: req.user?.sub || 'agent-1',
        transcript: speechResult.text,
        audioUrl: audioUrl || '',
        intent: intent || 'affordability-education',
        sentiment,
        nextActions: Array.isArray(nextActions) ? nextActions : [],
        createdAt: new Date().toISOString()
      };
      const store = getStore();
      if (!store.calls) store.calls = [];
      store.calls.unshift(call);
    }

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
    if (isMongoConnected()) {
      try {
        const call = await Call.updateCall(req.params.id, req.body);
        if (call) {
          return res.json({ success: true, data: call });
        }
      } catch (err) {
        console.warn('Mongo updateCall error, using store fallback:', err.message);
      }
    }

    const store = getStore();
    const idx = (store.calls || []).findIndex((c) => c._id === req.params.id || c.id === req.params.id);
    if (idx !== -1) {
      store.calls[idx] = { ...store.calls[idx], ...req.body };
      return res.json({ success: true, data: store.calls[idx] });
    }

    return res.status(404).json({ success: false, message: 'Call not found' });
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
