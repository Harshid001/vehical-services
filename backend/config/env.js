/**
 * Loads and exports backend environment configuration.
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || '*',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vehicle_service_db',
  dbName: process.env.DB_NAME || 'vehicle_service_db',
  jwtSecret: process.env.JWT_SECRET || 'vehicle_service_super_secret_jwt_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};
