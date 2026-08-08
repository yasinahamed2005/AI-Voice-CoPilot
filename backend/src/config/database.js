const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const dataDir = path.join(__dirname, '..', 'data');

const store = {
  products: [],
  kyc: [],
  customers: [],
  calls: [],
  summaries: []
};

const DEFAULT_CUSTOMERS = [
  {
    id: 'cust_001',
    publicId: 'cust_001',
    name: 'Sarah Mitchell',
    company: 'TechVentures Inc.',
    email: 'sarah.mitchell@techventures.com',
    phone: '+1 (555) 234-5678',
    budget: '$45,000',
    status: 'Interested',
    lastContact: '2026-08-05',
    avatar: 'SM',
    industry: 'Technology',
    segment: 'high-intent',
    stage: 'qualification',
    notes: 'Interested in AI Voice Co-Pilot for Inside Sales'
  },
  {
    id: 'cust_002',
    publicId: 'cust_002',
    name: 'James Rodriguez',
    company: 'Global Finance Corp',
    email: 'j.rodriguez@globalfinance.com',
    phone: '+1 (555) 876-5432',
    budget: '$120,000',
    status: 'Negotiating',
    lastContact: '2026-08-06',
    avatar: 'JR',
    industry: 'Finance',
    segment: 'warm',
    stage: 'negotiation',
    notes: 'Budget confirmed, proposal sent'
  },
  {
    id: 'cust_003',
    publicId: 'cust_003',
    name: 'Emily Chen',
    company: 'HealthPlus Solutions',
    email: 'emily.chen@healthplus.io',
    phone: '+1 (555) 345-6789',
    budget: '$28,000',
    status: 'Interested',
    lastContact: '2026-08-04',
    avatar: 'EC',
    industry: 'Healthcare',
    segment: 'warm',
    stage: 'trial',
    notes: 'Started product trial'
  },
  {
    id: 'cust_004',
    publicId: 'cust_004',
    name: 'Michael Thompson',
    company: 'RetailMax Group',
    email: 'm.thompson@retailmax.com',
    phone: '+1 (555) 456-7890',
    budget: '$65,000',
    status: 'Rejected',
    lastContact: '2026-08-01',
    avatar: 'MT',
    industry: 'Retail',
    segment: 'at-risk',
    stage: 'drop-off',
    notes: 'Not interested at this time'
  },
  {
    id: 'cust_005',
    publicId: 'cust_005',
    name: 'Lisa Anderson',
    company: 'EduLearn Platform',
    email: 'lisa@edulearn.com',
    phone: '+1 (555) 567-8901',
    budget: '$35,000',
    status: 'Interested',
    lastContact: '2026-08-06',
    avatar: 'LA',
    industry: 'Education',
    segment: 'warm',
    stage: 'contract',
    notes: 'Reviewing contract terms'
  },
  {
    id: 'cust_006',
    publicId: 'cust_006',
    name: 'David Park',
    company: 'CloudSync Systems',
    email: 'david.park@cloudsync.io',
    phone: '+1 (555) 678-9012',
    budget: '$90,000',
    status: 'Negotiating',
    lastContact: '2026-08-03',
    avatar: 'DP',
    industry: 'Technology',
    segment: 'high-intent',
    stage: 'technical-review',
    notes: 'Undergoing security and architecture review'
  }
];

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

  const jsonCustomers = readJson('customers.json', []);
  const combinedCustomers = [...DEFAULT_CUSTOMERS];
  jsonCustomers.forEach((jc) => {
    if (!combinedCustomers.some((c) => c.email === jc.email || c.id === jc.id)) {
      combinedCustomers.push({
        id: jc.id || `cust_${Date.now()}`,
        publicId: jc.id || `cust_${Date.now()}`,
        name: jc.name,
        company: jc.company || 'Inside Sales Lead',
        email: jc.email || '',
        phone: jc.phone || '',
        budget: jc.budget || '$50,000',
        industry: jc.industry || 'Technology',
        status: jc.status || 'Interested',
        avatar: jc.avatar || (jc.name ? jc.name.slice(0, 2).toUpperCase() : 'CU'),
        lastContact: jc.lastContact || new Date().toISOString().slice(0, 10),
        segment: jc.segment || 'new',
        stage: jc.stage || 'lead',
        notes: jc.notes || ''
      });
    }
  });
  store.customers = combinedCustomers;

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb+srv://admin:admin1234@cluster0.wtv6mmh.mongodb.net/voice_copilot?appName=Cluster0';

  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(mongoUri, {
        autoIndex: true,
        serverSelectionTimeoutMS: 5000
      });
    }
    return { connected: true, mode: 'mongoose' };
  } catch (err) {
    console.warn('MongoDB connection failed. Operating in fallback mode:', err.message);
    mongoose.set('bufferCommands', false);
    return { connected: false, mode: 'fallback' };
  }
}

async function seedDatabase() {
  if (!isMongoConnected()) {
    return { seeded: false, reason: 'mongo-not-connected' };
  }

  try {
    const Customer = require('../models/Customer');
    const User = require('../models/User');
    const userCount = await Customer.countDocuments();

    if (userCount === 0) {
      const customersToSeed = (store.customers || []).map((customer) => ({
        publicId: customer.publicId || customer.id || `cust_${Date.now()}`,
        name: customer.name,
        company: customer.company || '',
        budget: customer.budget || '',
        industry: customer.industry || '',
        status: customer.status || 'Interested',
        avatar: customer.avatar || '',
        lastContact: customer.lastContact || '',
        phone: customer.phone || '',
        email: customer.email || '',
        segment: customer.segment || 'new',
        stage: customer.stage || 'lead',
        consent: customer.consent !== undefined ? customer.consent : true,
        kycStatus: customer.kycStatus || 'pending',
        notes: customer.notes || ''
      }));
      if (customersToSeed.length > 0) {
        await Customer.insertMany(customersToSeed);
      }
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

    return { seeded: true, customers: store.customers.length };
  } catch (err) {
    console.error('Seeding error:', err.message);
    return { seeded: false, reason: err.message };
  }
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
