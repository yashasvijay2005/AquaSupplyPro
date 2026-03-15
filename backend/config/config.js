// AquaSupply Pro - Environment Configuration
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

// Also try loading from backend directory
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

module.exports = {
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'aquasupply_pro',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'aquasupply_default_secret_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  server: {
    port: parseInt(process.env.PORT) || 5000,
    env: process.env.NODE_ENV || 'development',
  },
};
