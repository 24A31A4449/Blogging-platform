// src/middleware/auth.js
const jwt = require('jsonwebtoken');
const { getDb } = require('../config/db');

/**
 * Protect routes - verifies JWT and attaches req.user
 */
function protect(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Not authenticated. Please sign in.' });
  }

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const db = getDb();
    const user = db.prepare('SELECT id, name, username, email, bio, avatar_url, created_at FROM users WHERE id = ?').get(payload.id);
    if (!user) return res.status(401).json({ error: 'User not found.' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

/**
 * Optional auth - attaches req.user if token present, but doesn't block
 */
function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next();
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const db = getDb();
    req.user = db.prepare('SELECT id, name, username, email FROM users WHERE id = ?').get(payload.id);
  } catch (_) {}
  next();
}

module.exports = { protect, optionalAuth };
