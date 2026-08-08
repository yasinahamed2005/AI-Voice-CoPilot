const Customer = require('../models/Customer');
const { isMongoConnected, getStore } = require('../config/database');

const filterStoreCustomers = (status, search) => {
  const store = getStore();
  const list = store.customers || [];
  return list.filter((c) => {
    const matchSearch =
      !search ||
      (c.name && c.name.toLowerCase().includes(search.toLowerCase())) ||
      (c.company && c.company.toLowerCase().includes(search.toLowerCase())) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = !status || status === 'All' || c.status === status;
    return matchSearch && matchStatus;
  });
};

async function listCustomers(req, res) {
  const { status, search } = req.query;

  if (isMongoConnected()) {
    try {
      const query = {};
      if (status && status !== 'All') query.status = status;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }
      const customers = await Customer.find(query).sort({ createdAt: -1 });
      if (customers && customers.length > 0) {
        return res.json({ success: true, data: customers });
      }
    } catch (error) {
      console.warn('Mongo listCustomers error, using store fallback:', error.message);
    }
  }

  const fallbackData = filterStoreCustomers(status, search);
  return res.json({ success: true, data: fallbackData });
}

async function getCustomer(req, res) {
  const id = req.params.id;

  if (isMongoConnected()) {
    try {
      const customer = await Customer.findByIdentifier(id);
      if (customer) {
        return res.json({ success: true, data: customer });
      }
    } catch (error) {
      console.warn('Mongo getCustomer error, checking store fallback:', error.message);
    }
  }

  const store = getStore();
  const found = (store.customers || []).find((c) => c.id === id || c.publicId === id || c._id === id);
  if (!found) {
    return res.status(404).json({ success: false, message: 'Customer not found' });
  }

  return res.json({ success: true, data: found });
}

async function createCustomer(req, res, next) {
  try {
    const { name, company, email, phone, budget, industry, status, avatar } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Full name is required' });
    }

    const payload = {
      name,
      company: company || '',
      email: email || '',
      phone: phone || '',
      budget: budget || '$50,000',
      industry: industry || 'Technology',
      status: status || 'Interested',
      avatar: avatar || (name ? name.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2) : 'CU'),
      lastContact: new Date().toISOString().slice(0, 10)
    };

    let createdCustomer = null;

    if (isMongoConnected()) {
      try {
        createdCustomer = await Customer.createCustomer(payload);
      } catch (err) {
        console.warn('Mongo createCustomer failed, writing to store fallback:', err.message);
      }
    }

    if (!createdCustomer) {
      const id = `cust_${Date.now()}`;
      createdCustomer = {
        _id: id,
        id: id,
        publicId: id,
        ...payload,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    }

    // Always update in-memory store so fallback lists reflect new customer immediately
    const store = getStore();
    if (!store.customers) store.customers = [];
    const exists = store.customers.some((c) => (createdCustomer._id && c._id === createdCustomer._id) || (createdCustomer.publicId && c.publicId === createdCustomer.publicId));
    if (!exists) {
      store.customers.unshift(createdCustomer);
    }

    return res.status(201).json({ success: true, data: createdCustomer });
  } catch (error) {
    return next(error);
  }
}

async function updateCustomer(req, res, next) {
  try {
    const id = req.params.id;

    if (isMongoConnected()) {
      try {
        const customer = await Customer.updateCustomer(id, req.body);
        if (customer) {
          return res.json({ success: true, data: customer });
        }
      } catch (err) {
        console.warn('Mongo updateCustomer failed, falling back to store:', err.message);
      }
    }

    const store = getStore();
    const idx = (store.customers || []).findIndex((c) => c.id === id || c.publicId === id || c._id === id);
    if (idx !== -1) {
      store.customers[idx] = { ...store.customers[idx], ...req.body, updatedAt: new Date().toISOString() };
      return res.json({ success: true, data: store.customers[idx] });
    }

    return res.status(404).json({ success: false, message: 'Customer not found' });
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
