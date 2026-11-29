/**
 * Mongoose model for garage service appointment bookings.
 */
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: String, default: null },
    vehicleId: { type: String, required: true },
    vehicleName: { type: String, default: 'Vehicle' },
    licensePlate: { type: String, default: 'N/A' },
    serviceId: { type: String, required: true },
    serviceName: { type: String, default: 'Custom Service' },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'],
      default: 'confirmed',
    },
    estimatedCost: { type: Number, default: 0 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
