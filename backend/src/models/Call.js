const mongoose = require('mongoose');

const callSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    transcript: { type: String, default: '' },
    audioUrl: { type: String, default: '' },
    sentiment: { type: String, default: 'neutral' },
    intent: { type: String, default: 'unknown' },
    nextActions: { type: [String], default: [] },
    crmSynced: { type: Boolean, default: false },
    crmOutcome: { type: mongoose.Schema.Types.Mixed, default: null },
    nextSteps: { type: [String], default: [] },
    liveAnalysis: { type: mongoose.Schema.Types.Mixed, default: null },
    liveTranscript: { type: String, default: '' },
    analysisHistory: { type: [mongoose.Schema.Types.Mixed], default: [] }
  },
  { timestamps: true }
);

callSchema.statics.allCalls = function allCalls() {
  return this.find().sort({ createdAt: -1 });
};

callSchema.statics.createCall = function createCall(payload) {
  return this.create(payload);
};

callSchema.statics.updateCall = function updateCall(id, updates) {
  return this.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
};

module.exports = mongoose.models.Call || mongoose.model('Call', callSchema);