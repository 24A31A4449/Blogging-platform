// src/controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../config/db');

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { name, username, email, password } = req.body;
    const db = getDb();

    const hashed = await bcrypt.hash(password, 12);
    const stmt = db.prepare(
      'INSERT INTO users (name, username, email, password) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(name, username.toLowerCase(), email.toLowerCase(), hashed);

    const user = db.prepare(
      'SELECT id, name, username, email, bio, avatar_url, created_at FROM users WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json({ token: signToken(user.id), user });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const db = getDb();

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid email or password.' });

    const { password: _, ...safeUser } = user;
    res.json({ token: signToken(user.id), user: safeUser });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
function me(req, res) {
  res.json({ user: req.user });
}

// PATCH /api/auth/me
async function updateMe(req, res, next) {
  try {
    const { name, bio } = req.body;
    const db = getDb();
    db.prepare('UPDATE users SET name = ?, bio = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(name || req.user.name, bio ?? req.user.bio, req.user.id);
    const updated = db.prepare(
      'SELECT id, name, username, email, bio, avatar_url, created_at FROM users WHERE id = ?'
    ).get(req.user.id);
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me, updateMe };
