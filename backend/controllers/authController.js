/**
 * Authentication controller: user registration, login, and profile retrieval.
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const { isDbConnected, memoryStore } = require('../config/db');
const {
  sendSuccess,
  createError,
  isValidId,
  isValidEmail,
} = require('../utils/helpers');

const ALLOWED_ROLES = ['user', 'rider', 'driver', 'admin'];


//Kam ka function
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}
//Kam ka function
function toAuthUser(user) {
  return {
    id: user._id ? user._id.toString() : user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password, role = 'user', phone = '' } = req.body || {};

    if (!isValidEmail(email)) {
      throw createError('Invalid email address', 400);
    }
    if (typeof name !== 'string' || name.trim().length <= 2) {
      throw createError('Name must be at least 3 characters', 400);
    }
    if (typeof password !== 'string' || password.length < 6) {
      throw createError('Password must be at least 6 characters', 400);
    }
    if (!ALLOWED_ROLES.includes(role)) {
      throw createError(`Role must be one of: ${ALLOWED_ROLES.join(', ')}`, 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const resolvedName = name.trim();
    let userPayload;

    if (isDbConnected()) {
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        throw createError('User with this email already exists', 409);
      }
      const created = await User.create({
        name: resolvedName,
        email: normalizedEmail,
        password,
        role,
        phone,
      });
      userPayload = toAuthUser(created);
    } else {
      const existing = memoryStore.users.find((u) => u.email === normalizedEmail);
      if (existing) {
        throw createError('User with this email already exists', 409);
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = {
        id: `usr-${Date.now()}`,
        name: resolvedName,
        email: normalizedEmail,
        password: hashedPassword,
        role,
        phone,
        createdAt: new Date().toISOString(),
      };

      memoryStore.users.push(newUser);
      userPayload = toAuthUser(newUser);
    }

    const token = generateToken(userPayload);
    return sendSuccess(res, { user: userPayload, token }, 'User registered successfully', 201);
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!isValidEmail(email)) {
      throw createError('Invalid email address', 400);
    }
    if (typeof password !== 'string' || password.length === 0) {
      throw createError('Password is required', 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    let userRecord;
    let passwordMatches = false;

    if (isDbConnected()) {
      userRecord = await User.findOne({ email: normalizedEmail });
      if (userRecord) {
        passwordMatches = await userRecord.comparePassword(password);
      }
    } else {
      userRecord = memoryStore.users.find((u) => u.email === normalizedEmail);
      if (userRecord) {
        passwordMatches = await bcrypt.compare(password, userRecord.password);
      }
    }

    if (!userRecord || !passwordMatches) {
      throw createError('Invalid email or password', 401);
    }

    const userPayload = toAuthUser(userRecord);
    const token = generateToken(userPayload);
    return sendSuccess(res, { user: userPayload, token }, 'Login successful');
  } catch (err) {
    return next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    const userId = req.user.id;
    let userRecord = null;

    if (isDbConnected()) {
      if (isValidId(userId)) {
        userRecord = await User.findById(userId).select('-password');
      }
    } else {
      userRecord = memoryStore.users.find((u) => u.id === userId) || null;
    }

    if (!userRecord) {
      throw createError('User not found', 404);
    }

    return sendSuccess(res, toAuthUser(userRecord), 'Profile retrieved');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  getProfile,
};
