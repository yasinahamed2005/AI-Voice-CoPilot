const mongoose = require('mongoose');

const summarySchema = new mongoose.Schema(
  {
    callId: { type: mongoose.Schema.Types.ObjectId, ref: 'Call', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    status: { type: String, default: 'draft' },
    summaryText: { type: String, default: '' },
    actionItems: { type: [String], default: [] },
    sentiment: { type: String, default: 'neutral' },
    highlights: { type: [String], default: [] },
    nextSteps: { type: [String], default: [] }
  },
  { timestamps: true }
);

summarySchema.statics.allSummaries = function allSummaries() {
  return this.find().sort({ createdAt: -1 });
};

summarySchema.statics.createSummary = function createSummary(payload) {
  return this.create(payload);
};

module.exports = mongoose.models.Summary || mongoose.model('Summary', summarySchema);