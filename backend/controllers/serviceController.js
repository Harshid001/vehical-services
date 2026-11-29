/**
 * Service catalog controller: lists, searches, and creates garage service packages.
 */
const Service = require('../models/Service');
const { isDbConnected, memoryStore, DEFAULT_SERVICES } = require('../config/db');
const {
  sendSuccess,
  createError,
  isValidId,
  formatDoc,
} = require('../utils/helpers');

async function ensureServicesSeeded() {
  if (!isDbConnected()) return;
  const count = await Service.countDocuments();
  if (count === 0 && DEFAULT_SERVICES.length > 0) {
    const seedDocs = DEFAULT_SERVICES.map(({ id: _ignored, ...rest }) => rest);
    await Service.insertMany(seedDocs);
  }
}

async function findServiceRecord(id) {
  if (isDbConnected()) {
    if (!isValidId(id)) return null;
    const doc = await Service.findById(id);
    return formatDoc(doc);
  }
  return memoryStore.services.find((s) => s.id === id) || null;
}

async function getAllServices(req, res, next) {
  try {
    const { category, search } = req.query;
    let services;

    if (isDbConnected()) {
      await ensureServicesSeeded();
      const query = {};
      if (category && category !== 'all') {
        query.category = category;
      }
      if (search) {
        const regex = new RegExp(search, 'i');
        query.$or = [{ name: regex }, { description: regex }];
      }
      const docs = await Service.find(query).sort({ isPopular: -1, createdAt: 1 });
      services = docs.map((doc) => formatDoc(doc));
    } else {
      services = [...memoryStore.services];
      if (category && category !== 'all') {
        services = services.filter((s) => s.category === category);
      }
      if (search) {
        const q = search.toLowerCase();
        services = services.filter(
          (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
        );
      }
    }

    return sendSuccess(res, services, 'Services retrieved successfully', 200, {
      total: services.length,
    });
  } catch (err) {
    return next(err);
  }
}

async function getServiceById(req, res, next) {
  try {
    const { id } = req.params;
    const service = await findServiceRecord(id);
    if (!service) {
      throw createError(`Service package with id ${id} not found`, 404);
    }
    return sendSuccess(res, service, 'Service retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function createService(req, res, next) {
  try {
    const {
      name,
      category,
      description,
      price,
      durationMinutes,
      recommendedIntervalKm,
      isPopular,
    } = req.body;

    if (!name || price === undefined) {
      throw createError('Name and price are required', 400);
    }

    const parsedPrice = parseFloat(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      throw createError('Price must be a valid non-negative number', 400);
    }

    const payload = {
      name: name.trim(),
      category: category || 'maintenance',
      description: description || '',
      price: parsedPrice,
      durationMinutes: parseInt(durationMinutes, 10) || 30,
      recommendedIntervalKm: recommendedIntervalKm || null,
      isPopular: Boolean(isPopular),
    };

    let created;
    if (isDbConnected()) {
      const doc = await Service.create(payload);
      created = formatDoc(doc);
    } else {
      created = {
        id: `srv-${Date.now()}`,
        ...payload,
      };
      memoryStore.services.push(created);
    }

    return sendSuccess(res, created, 'Service created successfully', 201);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  findServiceRecord,
  getAllServices,
  getServiceById,
  createService,
};
