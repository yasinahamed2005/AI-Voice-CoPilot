const { buildPortfolioSummary } = require('../services/summary.service');
const Customer = require('../models/Customer');
const Call = require('../models/Call');
const Summary = require('../models/Summary');

async function dailySummary(req, res, next) {
  try {
    return res.json({
      success: true,
      data: await buildPortfolioSummary()
    });
  } catch (error) {
    return next(error);
  }
}

async function getCustomerSummary(req, res, next) {
  try {
    const customerId = req.params.customerId;
    const customer = await Customer.findByIdentifier(customerId).lean();

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const [calls, summaries] = await Promise.all([
      Call.find({ customerId }).sort({ createdAt: -1 }).lean(),
      Summary.find({ customerId }).sort({ createdAt: -1 }).lean()
    ]);

    return res.json({
      success: true,
      data: {
        customer,
        calls,
        summaries
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  dailySummary,
  getCustomerSummary
};
