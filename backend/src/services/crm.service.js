const Customer = require('../models/Customer');
const Call = require('../models/Call');

async function syncCustomerToCrm(customerId, payload = {}) {
  const customer = await Customer.findByIdentifier(customerId);

  if (!customer) {
    return null;
  }

  customer.crmStage = payload.stage || customer.crmStage || 'active';
  customer.lastContactedAt = new Date().toISOString();
  customer.notes = payload.notes || customer.notes || '';
  customer.followUpAt = payload.followUpAt || customer.followUpAt || null;

  await customer.save();

  return {
    provider: 'local-crm-stub',
    customer
  };
}

async function logCallOutcome(callId, outcome = {}) {
  const call = await Call.findById(callId);

  if (!call) {
    return null;
  }

  call.crmSynced = true;
  call.crmOutcome = outcome;
  await call.save();

  return call;
}

module.exports = {
  logCallOutcome,
  syncCustomerToCrm
};
