const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const dataDir = path.join(__dirname, '..', 'data');

const store = {
  products: [],
  kyc: []
};

function readJson(fileName, fallbackValue) {
  const filePath = path.join(dataDir, fileName);

  if (!fs.existsSync(filePath)) {
    return fallbackValue;
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    return fallbackValue;
  }
}

async function connectDatabase() {
  store.products = readJson('products.json', []);
  store.kyc = readJson('kyc.json', []);

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    return { connected: false, mode: 'fallback' };
  }

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(mongoUri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 5000
    });
  }

  return { connected: true, mode: 'mongoose' };
}

async function seedDatabase() {
  if (!isMongoConnected()) {
    return { seeded: false, reason: 'mongo-not-connected' };
  }

  const Customer = require('../models/Customer');
  const User = require('../models/User');
  const userCount = await Customer.countDocuments();

  if (userCount > 0) {
    return { seeded: false, reason: 'already-seeded' };
  }

  const customers = readJson('customers.json', []).map((customer) => ({
    publicId: customer.id,
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    segment: customer.segment,
    stage: customer.stage,
    consent: customer.consent,
    kycStatus: customer.kycStatus,
    notes: customer.notes
  }));
  if (customers.length > 0) {
    await Customer.insertMany(customers);
  }

  const adminExists = await User.findOne({ username: 'admin' });
  if (!adminExists) {
    await User.createUser({
      name: 'Admin',
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin1234',
      role: 'admin'
    });
  }

  return { seeded: true, customers: customers.length };
}

function getStore() {
  return store;
}

function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

module.exports = {
  connectDatabase,
  dataDir,
  getStore,
  isMongoConnected,
  seedDatabase,
  mongoose,
  readJson
};
