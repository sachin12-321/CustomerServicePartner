const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const env = require('./config/env');
const { connectDB } = require('./config/db');
const { UPLOADS_DIR } = require('./config/cloudinary');
const { initSocketServer } = require('./services/socketService');
const { ensureDefaultServices, seedDemoData } = require('./services/seedData');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const workerRoutes = require('./routes/workerRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const messageRoutes = require('./routes/messageRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const server = http.createServer(app);

// Security headers (allow images served from /uploads cross-origin in dev)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = env.clientUrl.split(',').map((o) => o.trim());
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin) || env.isDev) {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: { success: false, message: 'Too many authentication attempts. Try again shortly.' },
});

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
if (env.isDev) {
  app.use(morgan('dev'));
}

// Serve uploaded images when local fallback is active
app.use('/uploads', express.static(UPLOADS_DIR));

// Health & integration status endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'WorkConnect API',
    env: env.nodeEnv,
    features: {
      cloudinary: env.features.cloudinaryEnabled ? 'configured' : 'local-fallback',
      razorpay: env.features.razorpayEnabled ? 'configured' : 'dev-fallback',
      googleMaps: env.features.googleMapsEnabled ? 'configured' : 'fallback',
      socketIO: 'enabled',
    },
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

// Initialize Socket.IO
initSocketServer(server);

async function start() {
  try {
    const dbInfo = await connectDB();
    // Always ensure the 8 base service categories exist
    await ensureDefaultServices();
    // If running in-memory dev fallback or AUTO_SEED_DEMO=true, seed demo records automatically
    if (dbInfo.inMemory || env.autoSeedDemo) {
      const seedRes = await seedDemoData();
      if (!seedRes.skipped) {
        console.log('[Seed] Initialized demo services, workers, customers, and admin account.');
      }
    }

    server.listen(env.port, () => {
      console.log(`[Server] WorkConnect API running on http://localhost:${env.port}`);
      console.log(
        `[Integrations] Cloudinary=${env.features.cloudinaryEnabled ? 'live' : 'local-fallback'} | Razorpay=${env.features.razorpayEnabled ? 'live' : 'dev-fallback'} | GoogleMaps=${env.features.googleMapsEnabled ? 'live' : 'fallback'}`
      );
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }
}

start();

module.exports = { app, server };
