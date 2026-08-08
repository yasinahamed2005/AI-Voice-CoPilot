const { getStore } = require('../config/database');
const Customer = require('../models/Customer');
const Call = require('../models/Call');

async function getContextForCustomer(customerId) {
  const store = getStore();
  const customer = await Customer.findByIdentifier(customerId).lean();
  const recentCalls = await Call.find({ customerId }).sort({ createdAt: -1 }).limit(5).lean();

  return {
    customer,
    products: store.products,
    kyc: store.kyc,
    recentCalls
  };
}

function getProductFacts(productName) {
  const store = getStore();
  return store.products.filter((item) => item.name.toLowerCase().includes(String(productName || '').toLowerCase()));
}

module.exports = {
  getContextForCustomer,
  getProductFacts
};
