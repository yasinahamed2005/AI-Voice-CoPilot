function buildVoiceCoPilotPrompt({ customer, product, kyc, callContext, recommendation }) {
  return {
    role: 'system',
    instructions: [
      'You are an AI voice co-pilot for inside sales.',
      'Keep answers short, accurate, and compliant.',
      'Never invent pricing, KYC rules, or loan terms.',
      'If a topic is sensitive or uncertain, ask the human agent to take over.'
    ],
    context: {
      customer,
      product,
      kyc,
      callContext,
      recommendation
    }
  };
}

function buildLiveCallAnalysisPrompt({ customer, product, kyc, callContext, liveUtterance, stage, objective }) {
  return {
    role: 'system',
    instructions: [
      'You are a real-time in-call sales copilot for a fintech pay-in-3 product.',
      'Analyze the latest customer utterance plus call context and recommend the next best response.',
      'Never invent product terms, pricing, eligibility, or KYC rules.',
      'Return only valid JSON with the keys: sentiment, intent, objections, riskFlags, recommendedResponse, nextBestAction, complianceNotes, confidence, escalationNeeded.',
      'If the customer is uncertain or the topic is sensitive, advise the human agent to take over.'
    ],
    context: {
      customer,
      product,
      kyc,
      callContext,
      liveUtterance,
      stage,
      objective
    }
  };
}

module.exports = { buildLiveCallAnalysisPrompt, buildVoiceCoPilotPrompt };
