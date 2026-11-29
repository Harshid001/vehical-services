/**
 * MongoDB connection manager with an in-memory fallback store for offline development.
 */
const mongoose = require('mongoose');
const env = require('./env');

let connected = false;
let connectionPromise = null;
let hasAttemptedConnection = false;

const DEFAULT_SERVICES = [
  {
    id: 'srv-1',
    name: 'Full Synthetic Oil Change',
    category: 'maintenance',
    description: 'Includes up to 5 quarts of full synthetic oil, OEM filter replacement, and fluid top-off.',
    price: 79.99,
    durationMinutes: 45,
    recommendedIntervalKm: 10000,
    isPopular: true,
  },
  {
    id: 'srv-2',
    name: 'Brake Pad & Rotor Inspection',
    category: 'repair',
    description: 'Complete front and rear brake pad check, rotor resurfacing measurement, and brake fluid test.',
    price: 129.0,
    durationMinutes: 60,
    recommendedIntervalKm: 25000,
    isPopular: true,
  },
  {
    id: 'srv-3',
    name: 'Tire Rotation & Wheel Alignment',
    category: 'tires',
    description: '4-wheel tire rotation, air pressure calibration, and computerized alignment check.',
    price: 89.5,
    durationMinutes: 50,
    recommendedIntervalKm: 12000,
    isPopular: false,
  },
  {
    id: 'srv-4',
    name: '30-Point Safety Inspection',
    category: 'inspection',
    description: 'Battery health test, suspension check, belts, hoses, lights, and OBD-II diagnostic scan.',
    price: 49.0,
    durationMinutes: 30,
    recommendedIntervalKm: 15000,
    isPopular: false,
  },
  {
    id: 'srv-5',
    name: 'Interior & Exterior Detailing',
    category: 'detailing',
    description: 'Hand wash, wax seal, deep cabin vacuum, leather conditioning, and glass polish.',
    price: 115.0,
    durationMinutes: 90,
    recommendedIntervalKm: null,
    isPopular: true,
  },
];

// Shared in-memory store used automatically when MongoDB is unavailable.
const memoryStore = {
  users: [],
  vehicles: [],
  services: DEFAULT_SERVICES.map((item) => ({ ...item })),
  bookings: [],
  rides: [],
  notifications: [],
};

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    connected = true;
    return true;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  // Skip attempting localhost MongoDB inside Vercel serverless when no remote URI is set.
  if (process.env.VERCEL && !process.env.MONGODB_URI) {
    connected = false;
    hasAttemptedConnection = true;
    return false;
  }

  connectionPromise = (async () => {
    try {
      mongoose.set('strictQuery', false);
      await mongoose.connect(env.mongodbUri, {
        dbName: env.dbName,
        serverSelectionTimeoutMS: 3000,
      });
      connected = true;
      if (!hasAttemptedConnection) {
        console.log(`[MongoDB] Connected to "${env.dbName}"`);
      }
      return true;
    } catch (err) {
      connected = false;
      if (!hasAttemptedConnection) {
        console.warn(`[MongoDB] Connection unavailable (${err.message}). Using in-memory fallback store.`);
      }
      return false;
    } finally {
      hasAttemptedConnection = true;
      connectionPromise = null;
    }
  })();

  return connectionPromise;
}

/**
 * Ensures DB initialization in serverless entrypoints without re-stalling on
 * every request after an initial connection attempt has already fallen back.
 */
async function ensureDB() {
  if (mongoose.connection.readyState === 1) {
    connected = true;
    return true;
  }
  if (hasAttemptedConnection && !connected) {
    return false;
  }
  return connectDB();
}

function isDbConnected() {
  return connected;
}

module.exports = {
  connectDB,
  ensureDB,
  isDbConnected,
  memoryStore,
  DEFAULT_SERVICES,
};
