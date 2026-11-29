/**
 * JWT authentication middleware for protected and optionally authenticated routes.
 */
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { sendError } = require('../utils/helpers');

function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1] || null;
}

function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return sendError(res, 'Authentication token required (Bearer <token>)', 401);
  }

  try {
    req.user = jwt.verify(token, env.jwtSecret);
    return next();
  } catch {
    return sendError(res, 'Invalid or expired authentication token', 401);
  }
}

function optionalAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (token) {
    try {
      req.user = jwt.verify(token, env.jwtSecret);
    } catch {
      // Ignore invalid token on optional routes
    }
  }
  return next();
}

module.exports = {
  requireAuth,
  optionalAuth,
};
