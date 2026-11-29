/**
 * Mongoose model for garage service packages.
 */
const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['maintenance', 'repair', 'inspection', 'detailing', 'tires'],
      default: 'maintenance',
    },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    durationMinutes: { type: Number, default: 30 },
    recommendedIntervalKm: { type: Number, default: null },
    isPopular: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Service || mongoose.model('Service', serviceSchema);
