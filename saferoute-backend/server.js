require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes   = require('./routes/auth');
const userRoutes   = require('./routes/user');
const sosRoutes    = require('./routes/sos');
const routeRoutes  = require('./routes/route');
const reportRoutes = require('./routes/report');

const app = express();

// Trust Railway/Vercel reverse proxy
app.set('trust proxy', 1);

// ── CORS ──────────────────────────────────────────────────────────────────────
// Allow the Vercel frontend + localhost dev
const allowedOrigins = [
  process.env.FRONTEND_URL,          // e.g. https://saferoute.vercel.app
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.some((o) => origin.startsWith(o))) {
      return callback(null, true);
    }
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

// ── Security & parsing ────────────────────────────────────────────────────────
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Rate Limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',   authRoutes);
app.use('/api/user',   userRoutes);
app.use('/api/sos',    sosRoutes);
app.use('/api/route',  routeRoutes);
app.use('/api/report', reportRoutes);

// ── Health check (Railway uses this to verify the service is up) ───────────
app.get('/',          (_req, res) => res.json({ status: 'ok', service: 'SafeRoute API' }));
app.get('/api/health',(_req, res) => res.json({
  status: 'ok',
  service: 'SafeRoute Backend',
  env: process.env.NODE_ENV || 'production',
  timestamp: new Date().toISOString(),
}));

// ── Error handling ────────────────────────────────────────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ SafeRoute server running on port ${PORT}`);
  console.log(`   Allowed origins: ${allowedOrigins.join(', ')}`);
});
