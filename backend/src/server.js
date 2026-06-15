// src/server.js
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const authRoutes     = require('./routes/auth');
const postsRoutes    = require('./routes/posts');
const commentsRoutes = require('./routes/comments');
const usersRoutes    = require('./routes/users');
const errorHandler   = require('./middleware/errorHandler');

const app = express();

// ─── Security & logging ────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());

// ─── Routes ────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/posts',    postsRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/users',    usersRoutes);

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// 404
app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

// Global error handler (must be last)
app.use(errorHandler);

// ─── Start ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀  Inkwell API running on http://localhost:${PORT}`);
});
