/**
 * Booking controller: manages garage service appointments and status updates.
 */
const Booking = require('../models/Booking');
const { findVehicleRecord } = require('./vehicleController');
const { findServiceRecord } = require('./serviceController');
const { isDbConnected, memoryStore } = require('../config/db');
const {
  sendSuccess,
  createError,
  isValidId,
  formatDoc,
} = require('../utils/helpers');

const VALID_BOOKING_STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];

async function setBookingStatus(id, status) {
  if (!VALID_BOOKING_STATUSES.includes(status)) {
    throw createError(`Invalid status. Must be one of: ${VALID_BOOKING_STATUSES.join(', ')}`, 400);
  }

  if (isDbConnected()) {
    if (!isValidId(id)) return null;
    const doc = await Booking.findByIdAndUpdate(id, { status }, { returnDocument: 'after' });
    return formatDoc(doc);
  }

  const booking = memoryStore.bookings.find((b) => b.id === id);
  if (!booking) return null;
  booking.status = status;
  booking.updatedAt = new Date().toISOString();
  return booking;
}

async function getAllBookings(req, res, next) {
  try {
    const userId = req.user?.id;
    let bookings;

    if (isDbConnected()) {
      const query = userId ? { userId } : {};
      const docs = await Booking.find(query).sort({ createdAt: -1 });
      bookings = docs.map((doc) => formatDoc(doc));
    } else {
      bookings = userId
        ? memoryStore.bookings.filter((b) => b.userId === userId)
        : [...memoryStore.bookings];
    }

    return sendSuccess(res, bookings, 'Bookings retrieved successfully', 200, {
      total: bookings.length,
    });
  } catch (err) {
    return next(err);
  }
}

async function getBookingById(req, res, next) {
  try {
    const { id } = req.params;
    let booking = null;

    if (isDbConnected()) {
      if (isValidId(id)) {
        const doc = await Booking.findById(id);
        booking = formatDoc(doc);
      }
    } else {
      booking = memoryStore.bookings.find((b) => b.id === id) || null;
    }

    if (!booking) {
      throw createError(`Booking with id ${id} not found`, 404);
    }

    return sendSuccess(res, booking, 'Booking retrieved');
  } catch (err) {
    return next(err);
  }
}

async function createBooking(req, res, next) {
  try {
    const { vehicleId, serviceId, date, timeSlot, notes } = req.body;

    if (!vehicleId || !serviceId || !date || !timeSlot) {
      throw createError('vehicleId, serviceId, date, and timeSlot are required', 400);
    }

    const vehicle = await findVehicleRecord(vehicleId);
    if (!vehicle) {
      throw createError(`Vehicle with id ${vehicleId} not found`, 404);
    }

    const service = await findServiceRecord(serviceId);
    if (!service) {
      throw createError(`Service with id ${serviceId} not found`, 404);
    }

    const payload = {
      userId: req.user?.id || null,
      vehicleId,
      vehicleName: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      licensePlate: vehicle.licensePlate || 'N/A',
      serviceId,
      serviceName: service.name || 'Custom Service',
      date,
      timeSlot,
      status: 'confirmed',
      estimatedCost: service.price || 0,
      notes: notes || '',
    };

    let created;
    if (isDbConnected()) {
      const doc = await Booking.create(payload);
      created = formatDoc(doc);
    } else {
      created = {
        id: `bkg-${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      memoryStore.bookings.unshift(created);
    }

    return sendSuccess(res, created, 'Booking appointment confirmed successfully', 201);
  } catch (err) {
    return next(err);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      throw createError('status is required', 400);
    }

    const updated = await setBookingStatus(id, status);
    if (!updated) {
      throw createError(`Booking with id ${id} not found`, 404);
    }

    return sendSuccess(res, updated, `Booking status updated to ${status}`);
  } catch (err) {
    return next(err);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await setBookingStatus(id, 'cancelled');
    if (!updated) {
      throw createError(`Booking with id ${id} not found`, 404);
    }

    return sendSuccess(res, updated, 'Booking cancelled successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBookingStatus,
  cancelBooking,
};
