/**
 * Vehicle controller: CRUD handlers for registered customer vehicles.
 */
const Vehicle = require('../models/Vehicle');
const { isDbConnected, memoryStore } = require('../config/db');
const {
  sendSuccess,
  createError,
  isValidId,
  formatDoc,
} = require('../utils/helpers');

async function findVehicleRecord(id) {
  if (isDbConnected()) {zz
    if (!isValidId(id)) return null;
    const doc = await Vehicle.findById(id);
    return formatDoc(doc);
  }
  return memoryStore.vehicles.find((v) => v.id === id) || null;
}

async function getAllVehicles(req, res, next) {
  try {
    const ownerId = req.user?.id;
    let vehicles;

    if (isDbConnected()) {
      const query = ownerId ? { ownerId } : {};
      const docs = await Vehicle.find(query).sort({ createdAt: -1 });
      vehicles = docs.map((doc) => formatDoc(doc));
    } else {
      vehicles = ownerId
        ? memoryStore.vehicles.filter((v) => v.ownerId === ownerId)
        : [...memoryStore.vehicles];
    }

    return sendSuccess(res, vehicles, 'Vehicles retrieved successfully', 200, {
      total: vehicles.length,
    });
  } catch (err) {
    return next(err);
  }
}

async function getVehicleById(req, res, next) {
  try {
    const { id } = req.params;
    const vehicle = await findVehicleRecord(id);
    if (!vehicle) {
      throw createError(`Vehicle with id ${id} not found`, 404);
    }
    return sendSuccess(res, vehicle, 'Vehicle details retrieved');
  } catch (err) {
    return next(err);
  }
}

async function createVehicle(req, res, next) {
  try {
    const {
      make,
      model,
      year,
      licensePlate,
      type,
      mileage,
      lastServiceDate,
      status,
      ownerName,
      ownerPhone,
    } = req.body;

    if (!make || !model || !licensePlate) {
      throw createError('Make, model, and licensePlate are required', 400);
    }

    const normalizedPlate = licensePlate.trim().toUpperCase();
    const existing = isDbConnected()
      ? await Vehicle.findOne({ licensePlate: normalizedPlate })
      : memoryStore.vehicles.find((v) => v.licensePlate.toUpperCase() === normalizedPlate);

    if (existing) {
      throw createError(`Vehicle with license plate ${licensePlate} already exists`, 409);
    }

    const currentYear = new Date().getFullYear();
    const parsedYear = year !== undefined && year !== '' ? parseInt(year, 10) : currentYear;
    const parsedMileage = mileage !== undefined && mileage !== '' ? parseInt(mileage, 10) : 0;

    if (Number.isNaN(parsedYear) || parsedYear < 1900 || parsedYear > currentYear + 2) {
      throw createError('Please provide a valid vehicle year', 400);
    }
    if (Number.isNaN(parsedMileage) || parsedMileage < 0) {
      throw createError('Mileage must be a non-negative number', 400);
    }

    const payload = {
      make: make.trim(),
      model: model.trim(),
      year: parsedYear,
      licensePlate: normalizedPlate,
      type: type || 'sedan',
      mileage: parsedMileage,
      lastServiceDate: lastServiceDate || null,
      status: status || 'active',
      ownerId: req.user?.id || null,
      ownerName: ownerName || req.user?.name || 'Customer',
      ownerPhone: ownerPhone || '',
    };

    let created;
    if (isDbConnected()) {
      const doc = await Vehicle.create(payload);
      created = formatDoc(doc);
    } else {
      created = {
        id: `veh-${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      memoryStore.vehicles.unshift(created);
    }

    return sendSuccess(res, created, 'Vehicle registered successfully', 201);
  } catch (err) {
    return next(err);
  }
}

async function updateVehicle(req, res, next) {
  try {
    const { id } = req.params;
    const { id: _ignoredId, _id: _ignoredObjId, ...safeUpdates } = req.body;

    if (typeof safeUpdates.licensePlate === 'string') {
      safeUpdates.licensePlate = safeUpdates.licensePlate.trim().toUpperCase();
    }

    let updated = null;
    if (isDbConnected()) {
      if (isValidId(id)) {
        const doc = await Vehicle.findByIdAndUpdate(id, safeUpdates, { returnDocument: 'after' });
        updated = formatDoc(doc);
      }
    } else {
      const index = memoryStore.vehicles.findIndex((v) => v.id === id);
      if (index !== -1) {
        memoryStore.vehicles[index] = {
          ...memoryStore.vehicles[index],
          ...safeUpdates,
          id,
          updatedAt: new Date().toISOString(),
        };
        updated = memoryStore.vehicles[index];
      }
    }

    if (!updated) {
      throw createError(`Vehicle with id ${id} not found`, 404);
    }

    return sendSuccess(res, updated, 'Vehicle updated successfully');
  } catch (err) {
    return next(err);
  }
}

async function deleteVehicle(req, res, next) {
  try {
    const { id } = req.params;
    let deleted = false;

    if (isDbConnected()) {
      if (isValidId(id)) {
        const doc = await Vehicle.findByIdAndDelete(id);
        deleted = Boolean(doc);
      }
    } else {
      const index = memoryStore.vehicles.findIndex((v) => v.id === id);
      if (index !== -1) {
        memoryStore.vehicles.splice(index, 1);
        deleted = true;
      }
    }

    if (!deleted) {
      throw createError(`Vehicle with id ${id} not found`, 404);
    }

    return sendSuccess(res, null, 'Vehicle deleted successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  findVehicleRecord,
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
