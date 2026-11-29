/**
 * Mongoose model for ride requests and live location tracking.
 */
const mongoose = require('mongoose');

const locationPointSchema = {
  address: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
};

const rideSchema = new mongoose.Schema(
  {
    riderId: { type: String, required: true },
    riderName: { type: String, default: 'Rider' },
    driverId: { type: String, default: null },
    driverName: { type: String, default: null },
    pickupLocation: locationPointSchema,
    dropoffLocation: locationPointSchema,
    currentLocation: {
      latitude: { type: Number, default: 0 },
      longitude: { type: Number, default: 0 },
      heading: { type: Number, default: 0 },
    },
    vehicleType: {
      type: String,
      enum: ['standard', 'premium', 'suv', 'bike'],
      default: 'standard',
    },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'arrived', 'in_progress', 'completed', 'cancelled'],
      default: 'requested',
    },
    fare: { type: Number, required: true },
    distanceKm: { type: Number, default: 5.0 },
    estimatedMinutes: { type: Number, default: 15 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Ride || mongoose.model('Ride', rideSchema);
