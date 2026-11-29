/**
 * Express application setup: security, CORS, logging, JSON parsing, API routes, and error handlers.
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const { ensureDB } = require('./config/db');
const apiRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.clientOrigin === '*' ? true : env.clientOrigin,
    credentials: true,
  })
);

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure req.body is always an object for handlers when a request has no body.
app.use((req, res, next) => {
  if (!req.body) req.body = {};
  next();
});

app.get('/', (req, res) => {
  res.json({
    name: 'Vehicle & Ride Service Platform',
    version: '2.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      vehicles: '/api/vehicles',
      services: '/api/services',
      bookings: '/api/bookings',
      rides: '/api/rides',
      notifications: '/api/notifications',
    },
    realtime: 'Socket.IO ready for live tracking & alerts',
  });
});

app.use('/api', (req, res, next) => {
  ensureDB().then(() => next(), next);
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
