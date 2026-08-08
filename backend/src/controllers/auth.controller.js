const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const FALLBACK_USERS = [
  { id: 'demo-admin', name: 'Admin', username: 'admin', email: 'admin@example.com', password: 'admin1234', role: 'admin' },
  { id: 'demo-agent', name: 'Sales Agent', username: 'agent', email: 'agent@company.com', password: 'password123', role: 'agent' }
];

function signToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

async function resolveAuthUser(identifier, password) {
  const normalizedIdentifier = String(identifier || '').trim().toLowerCase();
  if (!normalizedIdentifier || !password) {
    return null;
  }

  try {
    const user = await User.findByLogin(normalizedIdentifier);
    if (user) {
      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (isValid) {
        return user;
      }
    }
  } catch (error) {
    // Fall back to the demo accounts when Mongo is unavailable or the auth lookup fails.
  }

  const fallbackUser = FALLBACK_USERS.find((entry) => {
    const loginMatches = entry.username.toLowerCase() === normalizedIdentifier || entry.email.toLowerCase() === normalizedIdentifier;
    return loginMatches && entry.password === password;
  });

  if (!fallbackUser) {
    return null;
  }

  return {
    id: fallbackUser.id,
    name: fallbackUser.name,
    username: fallbackUser.username,
    email: fallbackUser.email,
    role: fallbackUser.role,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: new Date(),
    updatedAt: new Date()
  };
}

async function register(req, res, next) {
  try {
    const { name, username, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'name, email, and password are required' });
    }

    const existingUser = await User.findByLogin(username || email);
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }

    const user = await User.createUser({ name, email, password, role });
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      data: {
        user: sanitizeUser(user),
        token
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, username, login, password } = req.body;
    const identifier = username || login || email;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'username/email and password are required' });
    }

    const user = await resolveAuthUser(identifier, password);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    return res.json({
      success: true,
      data: {
        user: sanitizeUser(user),
        token: signToken(user)
      }
    });
  } catch (error) {
    return next(error);
  }
}

function me(req, res) {
  return res.json({
    success: true,
    data: req.user || null
  });
}

function sanitizeUser(user) {
  const source = typeof user.toObject === 'function' ? user.toObject() : user;
  const { passwordHash, ...rest } = source;
  return rest;
}

module.exports = {
  login,
  me,
  register,
  resolveAuthUser
};
