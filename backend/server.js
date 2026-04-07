// backend/server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// ── Route imports ─────────────────────────────────
const authRoutes      = require('./routes/auth');
const stationRoutes   = require('./routes/stations');
const alertRoutes     = require('./routes/alerts');
const suspectRoutes   = require('./routes/suspects');
const hqRoutes        = require('./routes/headquarters');
const analyticsRoutes = require('./routes/analytics');
const reportRoutes    = require('./routes/reports');
const analyzeRoute    = require('./routes/analyze');       // ← NEW

// ── Service imports ───────────────────────────────
const { initSocketHandlers } = require('./services/socketService');
const { startMonitoring }    = require('./services/monitorService');
const errorHandler           = require('./middleware/errorHandler');
const logger                 = require('./utils/logger');

const app    = express();
const server = http.createServer(app);

// ── Socket.IO ─────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});
global.io = io;

// ── Core Middleware ───────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Rate Limiting ─────────────────────────────────
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { success: false, message: 'Too many requests, please try again later.' }
}));
app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many login attempts.' }
}));

// ── API Routes ────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/stations',  stationRoutes);
app.use('/api/alerts',    alertRoutes);
app.use('/api/suspects',  suspectRoutes);
app.use('/api/hq',        hqRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports',   reportRoutes);
app.use('/api/analyze',   analyzeRoute);                   // ← NEW

// ── Health Check ──────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'DrugShield API',
    timestamp: new Date(),
    env: process.env.NODE_ENV || 'development'
  });
});

// ── 404 Handler ───────────────────────────────────
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Global Error Handler ──────────────────────────
app.use(errorHandler);

// ── Start Server ──────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/drug-detection')
  .then(() => {
    logger.info('MongoDB connected');
    initSocketHandlers(io);
    server.listen(PORT, () => {
      logger.info(`🚀 DrugShield API running on port ${PORT}`);
      startMonitoring();
      logger.info('🔍 Real-time monitoring active (simulation mode)');
    });
  })
  .catch(err => {
    logger.error('MongoDB connection error:', err);
    process.exit(1);
  });

// ── Graceful Shutdown ─────────────────────────────
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    logger.info('Server closed.');
    process.exit(0);
  });
});

module.exports = { app, io };