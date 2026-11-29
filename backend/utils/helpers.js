/**
 * Shared response formatters, ID/validation checks, and error factory helpers.
 */
const mongoose = require('mongoose');

function sendSuccess(res, data = null, message = 'Success', statusCode = 200, meta = null) {
  const payload = {
    status: 'success',
    statusCode,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
  if (meta) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

function sendError(res, message = 'Internal Server Error', statusCode = 500, errors = null) {
  const payload = {
    status: false,
    statusCode,
    message,
    timestamp: new Date().toISOString(),
  };
  if (errors) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
}

function createError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Converts a Mongoose document or plain object to a clean API object with a string `id`.
 */
function formatDoc(doc, { omit = [] } = {}) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const id = obj._id ? obj._id.toString() : obj.id;
  delete obj._id;
  delete obj.__v;
  for (const key of omit) {
    delete obj[key];
  }
  return { id, ...obj };
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function validateLocation(location, label) {
  if (!location || typeof location !== 'object') {
    return `${label} location is required`;
  }
  if (typeof location.address !== 'string' || location.address.trim().length < 3) {
    return `${label} address is required`;
  }
  if (!isFiniteNumber(location.latitude) || !isFiniteNumber(location.longitude)) {
    return `${label} latitude and longitude must be valid numbers`;
  }
  return null;
}

module.exports = {
  sendSuccess,
  sendError,
  createError,
  isValidId,
  formatDoc,
  isValidEmail,
  isFiniteNumber,
  validateLocation,
};
