// Load env first so every subsequent require sees the correct variables.
const path = require('path');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const logger = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
app.set('trust proxy', 1);

// --- Security headers --------------------------------------------------------
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://accounts.google.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://accounts.google.com'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'https:'],
        frameSrc: ["'self'", 'https://accounts.google.com'],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    hsts: { maxAge: 15552000, includeSubDomains: true, preload: true },
    referrerPolicy: { policy: 'no-referrer' },
  })
);

// --- CORS --------------------------------------------------------------------
const parseList = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);
const allowedOrigins = parseList(
  process.env.CORS_ORIGINS || process.env.FRONTEND_ORIGIN || 'http://localhost:5000'
);

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow same-origin / curl (no Origin header) and entries from the allow-list.
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      // Allow Replit preview/proxy domains in dev when explicitly enabled.
      if (process.env.ALLOW_REPLIT_ORIGINS === 'true' && /\.replit\.(dev|app)$/.test(new URL(origin).host)) {
        return cb(null, true);
      }
      return cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// --- Body parsers ------------------------------------------------------------
app.use(express.json({ 
  limit: '200kb',
  verify: (req, res, buf) => {
    if (req.originalUrl.includes('/webhook/')) {
      req.rawBody = buf;
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: '200kb' }));

app.use(mongoSanitize());
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// --- Rate limiting -----------------------------------------------------------
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts, please try again later.' },
});
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});
const paymentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', generalLimiter);

// --- Health ------------------------------------------------------------------
app.get('/health', (_req, res) => res.json({ ok: true }));
app.get('/api/health', (_req, res) =>
  res.json({
    success: true,
    message: 'FlexMatch API is running',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  })
);

// --- Routes ------------------------------------------------------------------
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/gyms', require('./routes/gyms'));
app.use('/api/services', require('./routes/services'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', paymentLimiter, require('./routes/payments'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/client', require('./routes/client'));
app.use('/api/ai', aiLimiter, require('./routes/ai'));

// --- Static (production) -----------------------------------------------------
if (process.env.NODE_ENV === 'production') {
  const frontendDist = path.join(__dirname, '..', '..', 'flexmatch-frontend', 'dist');
  app.use(express.static(frontendDist));
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
} else {
  app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
  });
}

app.use(errorHandler);

// --- Bootstrap ---------------------------------------------------------------
const envPath = path.join(__dirname, '..', '.env');
const PORT = parseInt(process.env.PORT, 10) || 3001;
const HOST = process.env.HOST || '0.0.0.0';

let server;
(async () => {
  logger.info(`Loading environment from: ${envPath}`);
  logger.info(`Attempting to start server on ${HOST}:${PORT}`);
  
  await connectDB();
  server = app.listen(PORT, HOST, () => {
    logger.info(`FlexMatch server running in ${process.env.NODE_ENV || 'development'} mode on http://${HOST}:${PORT}`);
  });
})();

// --- Graceful shutdown -------------------------------------------------------
const shutdown = async (signal) => {
  logger.info(`Received ${signal}, shutting down...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    const mongoose = require('mongoose');
    await mongoose.disconnect().catch(() => {});
    process.exit(0);
  } catch (err) {
    logger.error({ err: err.message }, 'Error during shutdown');
    process.exit(1);
  }
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
