const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, sparse: true, index: true },
    name: { type: String, required: true, trim: true },
    company: { type: String, default: '' },
    budget: { type: String, default: '' },
    industry: { type: String, default: '' },
    status: { type: String, default: 'Lead' },
    avatar: { type: String, default: '' },
    lastContact: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '', lowercase: true, trim: true },
    segment: { type: String, default: 'new' },
    stage: { type: String, default: 'lead' },
    notes: { type: String, default: '' },
    consent: { type: Boolean, default: true },
    kycStatus: { type: String, default: 'pending' },
    crmStage: { type: String, default: 'lead' },
    lastContactedAt: { type: Date, default: null },
    followUpAt: { type: Date, default: null }
  },
  { timestamps: true }
);

customerSchema.statics.createCustomer = function createCustomer(payload) {
  const publicId = payload.publicId || `cust_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  return this.create({
    ...payload,
    publicId
  });
};

customerSchema.statics.updateCustomer = function updateCustomer(id, updates) {
  return this.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
};

customerSchema.statics.findByIdentifier = function findByIdentifier(identifier) {
  return this.findOne({
    $or: [{ _id: identifier }, { publicId: identifier }]
  });
};

module.exports = mongoose.models.Customer || mongoose.model('Customer', customerSchema);