const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev: (process.env.NODE_ENV || 'development') !== 'production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/workconnect',
  allowInMemoryDb: process.env.ALLOW_IN_MEMORY_DB !== 'false',
  autoSeedDemo: process.env.AUTO_SEED_DEMO === 'true',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'workconnect-dev-only-jwt-secret-change-in-production'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminName: process.env.ADMIN_NAME || 'WorkConnect Admin',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@workconnect.local',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
  },
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
};

if (!env.jwtSecret) {
  throw new Error('JWT_SECRET must be defined in production environment variables.');
}

env.features = {
  cloudinaryEnabled: Boolean(
    env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
  ),
  razorpayEnabled: Boolean(env.razorpay.keyId && env.razorpay.keySecret),
  googleMapsEnabled: Boolean(env.googleMapsApiKey),
};

module.exports = env;
