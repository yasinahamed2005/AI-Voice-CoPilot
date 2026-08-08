const { EventEmitter } = require('events');
const Call = require('../models/Call');

const sessions = new Map();

function getSession(callId) {
  if (!sessions.has(callId)) {
    sessions.set(callId, {
      callId,
      transcript: '',
      analysisHistory: [],
      lastAnalysis: null,
      status: 'idle',
      updatedAt: new Date().toISOString(),
      emitter: new EventEmitter()
    });
  }

  return sessions.get(callId);
}

function startSession(callId) {
  const session = getSession(callId);
  session.status = 'live';
  session.updatedAt = new Date().toISOString();
  return session;
}

function appendChunk(callId, chunk = {}) {
  const session = getSession(callId);
  const text = String(chunk.text || chunk.transcript || chunk.liveUtterance || '').trim();

  if (text) {
    session.transcript = session.transcript ? `${session.transcript} ${text}` : text;
  }

  session.updatedAt = new Date().toISOString();
  return session;
}

function recordAnalysis(callId, analysisPayload) {
  const session = getSession(callId);
  session.lastAnalysis = analysisPayload;
  session.analysisHistory = [
    ...(Array.isArray(session.analysisHistory) ? session.analysisHistory : []),
    {
      ...analysisPayload,
      createdAt: new Date().toISOString()
    }
  ].slice(-50);
  session.updatedAt = new Date().toISOString();
  session.emitter.emit('update', sessionSnapshot(session));
  return session;
}

function stopSession(callId) {
  const session = getSession(callId);
  session.status = 'ended';
  session.updatedAt = new Date().toISOString();
  session.emitter.emit('update', sessionSnapshot(session));
  return session;
}

function deleteSession(callId) {
  sessions.delete(callId);
}

function sessionSnapshot(session) {
  return {
    callId: session.callId,
    transcript: session.transcript,
    lastAnalysis: session.lastAnalysis,
    analysisHistory: session.analysisHistory,
    status: session.status,
    updatedAt: session.updatedAt
  };
}

function persistSessionToCall(callId) {
  return Call.findById(callId).then((call) => {
    if (!call) {
      return null;
    }

    const session = sessions.get(callId);
    if (!session) {
      return call;
    }

    call.liveTranscript = session.transcript || call.liveTranscript || '';
    call.analysisHistory = session.analysisHistory || call.analysisHistory || [];
    call.liveAnalysis = session.lastAnalysis || call.liveAnalysis || null;
    return call.save();
  });
}

function subscribe(callId, listener) {
  const session = getSession(callId);
  session.emitter.on('update', listener);
  return () => session.emitter.off('update', listener);
}

function snapshot(callId) {
  return sessionSnapshot(getSession(callId));
}

module.exports = {
  appendChunk,
  deleteSession,
  getSession,
  persistSessionToCall,
  recordAnalysis,
  snapshot,
  startSession,
  stopSession,
  subscribe
};