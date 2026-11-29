/**
 * Ride routes (/api/rides).
 */
const express = require('express');
const rideController = require('../controllers/rideController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.post('/request', rideController.requestRide);
router.get('/', rideController.getAllRides);
router.get('/:id', rideController.getRideById);
router.patch('/:id/status', rideController.updateRideStatus);
router.patch('/:id/location', rideController.updateLocation);

module.exports = router;
