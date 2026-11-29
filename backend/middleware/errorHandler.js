/**
 * 404 and centralized Express error-handling middleware.
 */
const { sendError } = require('../utils/helpers');

function notFoundHandler(req, res) {
  return sendError(res, `Endpoint ${req.method} ${req.originalUrl} not found`, 404);
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error(`[Error] ${err.message}`, err.stack);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, errors[0]?.message || 'Validation failed', 400, errors);
  }

  if (err.name === 'CastError') {
    return sendError(res, `Invalid identifier format for ${err.path}`, 400);
  }

  if (err.code === 11000) {
    return sendError(res, 'Duplicate resource value already exists', 409);
  }

  const message = err.message || 'Internal Server Error';
  return sendError(res, message, statusCode, err.errors || null);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
