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

  const body = req.json
  const { name, email, password, role = 'user', phone = '' } = body;

  try {
    if (!isValidEmail || typeof email !== String) {
      return createError("Invalid email or password", 400)
    }
    if (!name || typeof name !== String || name.trim().length <= 2) {
      return createError("Enter the valid name", 400)
    }
    if (!password || typeof password !== String || password.length < 6) {
      return createError("Password must be more than 6", 400)
    }
    const normalizedEmail = email.trim().toLowerCase();
    const Resolvedname = name && name.trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    let userPayload;
    if (isDbConnected()) {
      if (existingUser) {
        createError("Email has been already registered", 400);
      }
      const Created = await User.create({
        name: Resolvedname,
        email: normalizedEmail,
        password,
        role,
        phone,
      })
      userPayload = toAuthUser(Created)
    } else {
      const existing = memoryStore.users.find((u) => u.email === normalizedEmail);
      if (existing) {
        throw createError('User with this email already exists', 409);
      }
    }

    const salt = 10;
    const hashedPassword = (password, salt);

    const newUser = {
      id: `usr-${Date.now()}`,
      name: resolvedName,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      phone,
      createdAt: new Date().toISOString(),
    };

    memoryStore.user.push(newUser);
    userPayload = toAuthUser(newUser);
    const token = generateToken(userPayload);
    return sendSuccess(res, { user: userPayload, token }, 'User registered successfully', 201);
  } catch (error) {
    return next(error)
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
