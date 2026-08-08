const Customer = require('../models/Customer');

async function listCustomers(req, res, next) {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    return res.json({ success: true, data: customers });
  } catch (error) {
    return next(error);
  }
}

async function getCustomer(req, res, next) {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    return res.json({ success: true, data: customer });
  } catch (error) {
    return next(error);
  }
}

async function createCustomer(req, res, next) {
  try {
    if (!req.body.name) {
      return res.status(400).json({ success: false, message: 'name is required' });
    }

    const customer = await Customer.createCustomer(req.body);
    return res.status(201).json({ success: true, data: customer });
  } catch (error) {
    return next(error);
  }
}

async function updateCustomer(req, res, next) {
  try {
    const customer = await Customer.updateCustomer(req.params.id, req.body);

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    return res.json({ success: true, data: customer });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createCustomer,
  getCustomer,
  listCustomers,
  updateCustomer
};
