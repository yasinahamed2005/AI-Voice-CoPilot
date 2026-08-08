const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, default: 'agent' },
    passwordHash: { type: String, required: true }
  },
  { timestamps: true }
);

userSchema.methods.toJSON = function toJSON() {
  const user = this.toObject();
  delete user.passwordHash;
  return user;
};

userSchema.statics.findByEmail = function findByEmail(email) {
  return this.findOne({ email: String(email).toLowerCase() });
};

userSchema.statics.findByUsername = function findByUsername(username) {
  return this.findOne({ username: String(username).toLowerCase() });
};

userSchema.statics.findByLogin = function findByLogin(login) {
  const normalizedLogin = String(login).toLowerCase();
  return this.findOne({
    $or: [{ email: normalizedLogin }, { username: normalizedLogin }]
  });
};

userSchema.statics.createUser = async function createUser(payload) {
  const passwordHash = await bcrypt.hash(payload.password, 10);
  return this.create({
    name: payload.name,
    username: (payload.username || payload.email).toLowerCase(),
    email: payload.email,
    role: payload.role || 'agent',
    passwordHash
  });
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);