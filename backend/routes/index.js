/**
 * Aggregates all API route modules and provides the health check endpoint.
 */
const express = require('express');
const { isDbConnected } = require('../config/db');
const authRoutes = require('./authRoutes');
const vehicleRoutes = require('./vehicleRoutes');
const serviceRoutes = require('./serviceRoutes');
const bookingRoutes = require('./bookingRoutes');
const rideRoutes = require('./rideRoutes');
const notificationRoutes = require('./notificationRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Vehicle & Ride Service API',
    version: '2.0.0',
    database: isDbConnected() ? 'MongoDB connected' : 'In-memory fallback',
    realtime: 'Socket.IO enabled',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/services', serviceRoutes);
router.use('/bookings', bookingRoutes);
router.use('/rides', rideRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;
