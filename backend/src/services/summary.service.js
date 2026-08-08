const Summary = require('../models/Summary');
const Customer = require('../models/Customer');
const Call = require('../models/Call');
const { scoreSentiment } = require('../utils/sentiment');

function buildCallSummary(call) {
  const transcript = call.transcript || '';
  const sentiment = scoreSentiment(transcript);

  return {
    callId: call._id,
    customerId: call.customerId,
    sentiment,
    highlights: [
      'Pay-in-3 affordability explained',
      'KYC / eligibility information shared',
      'Follow-up and CRM handoff prepared'
    ],
    nextSteps: call.nextSteps || [],
    createdAt: new Date().toISOString()
  };
}

async function saveSummary(summary) {
  return Summary.createSummary(summary);
}

async function buildPortfolioSummary() {
  const [customers, calls, summaries, positiveCalls] = await Promise.all([
    Customer.countDocuments(),
    Call.countDocuments(),
    Summary.countDocuments(),
    Summary.countDocuments({ sentiment: 'positive' })
  ]);

  return {
    customers,
    calls,
    summaries,
    positiveCalls
  };
}

module.exports = {
  buildCallSummary,
  buildPortfolioSummary,
  saveSummary
};
