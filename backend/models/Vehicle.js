/**
 * Mongoose model for registered customer vehicles.
 */
const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, default: () => new Date().getFullYear() },
    licensePlate: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: {
      type: String,
      enum: ['sedan', 'suv', 'truck', 'hatchback', 'motorcycle', 'electric'],
      default: 'sedan',
    },
    mileage: { type: Number, default: 0 },
    lastServiceDate: { type: String, default: null },
    status: {
      type: String,
      enum: ['active', 'in_service', 'service_due'],
      default: 'active',
    },
    ownerId: { type: String, default: null },
    ownerName: { type: String, default: 'Customer' },
    ownerPhone: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Vehicle || mongoose.model('Vehicle', vehicleSchema);
