/**
 * Ride controller: handles ride requests, status updates, and real-time location tracking.
 */
const Ride = require('../models/Ride');
const { isDbConnected, memoryStore } = require('../config/db');
const { getIO } = require('../socket');
const { createAndEmitNotification } = require('./notificationController');
const {
  sendSuccess,
  createError,
  isValidId,
  formatDoc,
  isFiniteNumber,
  validateLocation,
} = require('../utils/helpers');

const VEHICLE_RATES = {
  standard: 2.0,
  premium: 3.5,
  suv: 3.0,
  bike: 2.0,
};

const VALID_RIDE_STATUSES = ['accepted', 'arrived', 'in_progress', 'completed', 'cancelled'];

async function findRideRecord(id) {
  if (isDbConnected()) {
    if (!isValidId(id)) return null;
    const doc = await Ride.findById(id);
    return formatDoc(doc);
  }
  return memoryStore.rides.find((r) => r.id === id) || null;
}

/**
 * Updates a ride's live coordinates and broadcasts the change to its tracking room.
 */
async function saveAndEmitLocation(id, { latitude, longitude, heading = 0 }) {
  if (!isFiniteNumber(latitude) || !isFiniteNumber(longitude)) {
    throw createError('latitude and longitude must be valid numbers', 400);
  }

  const ride = await findRideRecord(id);
  if (!ride) {
    throw createError(`Ride ${id} not found`, 404);
  }

  const currentLocation = {
    latitude,
    longitude,
    heading: isFiniteNumber(heading) ? heading : 0,
  };

  if (isDbConnected()) {
    await Ride.findByIdAndUpdate(id, { currentLocation });
  } else {
    ride.currentLocation = currentLocation;
  }

  const io = getIO();
  if (io) {
    io.to(`ride:${id}`).emit('ride:location_updated', {
      rideId: id,
      currentLocation,
    });
  }

  return currentLocation;
}

async function requestRide(req, res, next) {
  try {
    const { pickupLocation, dropoffLocation, vehicleType = 'standard' } = req.body;

    const pickupError = validateLocation(pickupLocation, 'Pickup');
    if (pickupError) throw createError(pickupError, 400);

    const dropoffError = validateLocation(dropoffLocation, 'Dropoff');
    if (dropoffError) throw createError(dropoffError, 400);

    if (!Object.prototype.hasOwnProperty.call(VEHICLE_RATES, vehicleType)) {
      throw createError(`vehicleType must be one of: ${Object.keys(VEHICLE_RATES).join(', ')}`, 400);
    }

    const riderId = req.user?.id || req.body.riderId || 'guest-rider';
    const riderName = req.user?.name || req.body.riderName || 'Guest Rider';

    const distanceKm = +(Math.random() * 5 + 3).toFixed(1);
    const fare = +(distanceKm * VEHICLE_RATES[vehicleType] + 5).toFixed(2);
    const estimatedMinutes = Math.round(distanceKm * 2.5);

    const payload = {
      riderId,
      riderName,
      driverId: null,
      driverName: null,
      pickupLocation,
      dropoffLocation,
      currentLocation: {
        latitude: pickupLocation.latitude,
        longitude: pickupLocation.longitude,
        heading: 0,
      },
      vehicleType,
      status: 'requested',
      fare,
      distanceKm,
      estimatedMinutes,
    };

    let rideData;
    if (isDbConnected()) {
      const doc = await Ride.create(payload);
      rideData = formatDoc(doc);
    } else {
      rideData = {
        id: `ride-${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      memoryStore.rides.unshift(rideData);
    }

    const io = getIO();
    if (io) {
      io.emit('ride:requested', rideData);
    }

    await createAndEmitNotification({
      userId: riderId,
      title: 'Ride Requested',
      message: `Your ride to ${dropoffLocation.address} has been requested. Searching for nearby drivers...`,
      type: 'ride_status',
      metadata: { rideId: rideData.id },
    });

    return sendSuccess(res, rideData, 'Ride requested successfully', 201);
  } catch (err) {
    return next(err);
  }
}

async function getAllRides(req, res, next) {
  try {
    const riderId = req.user?.id;
    let rides;

    if (isDbConnected()) {
      const filter = riderId ? { riderId } : {};
      const docs = await Ride.find(filter).sort({ createdAt: -1 });
      rides = docs.map((doc) => formatDoc(doc));
    } else {
      rides = riderId
        ? memoryStore.rides.filter((r) => r.riderId === riderId)
        : [...memoryStore.rides];
    }

    return sendSuccess(res, rides, 'Rides retrieved', 200, { total: rides.length });
  } catch (err) {
    return next(err);
  }
}

async function getRideById(req, res, next) {
  try {
    const ride = await findRideRecord(req.params.id);
    if (!ride) {
      throw createError(`Ride ${req.params.id} not found`, 404);
    }
    return sendSuccess(res, ride, 'Ride details retrieved');
  } catch (err) {
    return next(err);
  }
}

async function updateRideStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, driverId = null, driverName = null } = req.body;

    if (!VALID_RIDE_STATUSES.includes(status)) {
      throw createError(`status must be one of: ${VALID_RIDE_STATUSES.join(', ')}`, 400);
    }

    let ride = await findRideRecord(id);
    if (!ride) {
      throw createError(`Ride ${id} not found`, 404);
    }

    if (isDbConnected()) {
      const updates = { status };
      if (driverId) updates.driverId = driverId;
      if (driverName) updates.driverName = driverName;
      const updatedDoc = await Ride.findByIdAndUpdate(id, updates, { returnDocument: 'after' });
      ride = formatDoc(updatedDoc);
    } else {
      ride.status = status;
      if (driverId) ride.driverId = driverId;
      if (driverName) ride.driverName = driverName;
    }

    const io = getIO();
    if (io) {
      io.to(`ride:${id}`).emit('ride:status_changed', {
        rideId: id,
        status,
        driverName: ride.driverName,
      });
      io.emit('ride:updated', ride);
    }

    const assignedLabel = ride.driverName ? `Driver ${ride.driverName}` : 'Your driver';
    const statusMessages = {
      accepted: `${assignedLabel} accepted your ride and is heading your way!`,
      arrived: `${assignedLabel} has arrived at your pickup location!`,
      in_progress: 'Your ride is now in progress. Safe travels!',
      completed: 'Your ride has been completed. Hope you had a great trip!',
      cancelled: 'Your ride has been cancelled.',
    };

    await createAndEmitNotification({
      userId: ride.riderId,
      title: `Ride ${status.replace('_', ' ').toUpperCase()}`,
      message: statusMessages[status] || `Ride status updated to ${status}`,
      type: 'ride_status',
      metadata: { rideId: id, status },
    });

    return sendSuccess(res, ride, `Ride status updated to ${status}`);
  } catch (err) {
    return next(err);
  }
}

async function updateLocation(req, res, next) {
  try {
    const location = await saveAndEmitLocation(req.params.id, req.body);
    return sendSuccess(res, location, 'Driver location updated');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  saveAndEmitLocation,
  requestRide,
  getAllRides,
  getRideById,
  updateRideStatus,
  updateLocation,
};
