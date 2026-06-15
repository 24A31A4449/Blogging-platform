// src/controllers/usersController.js
const { getDb } = require('../config/db');

// GET /api/users/:username
function getProfile(req, res, next) {
  try {
    const db = getDb();
    const user = db.prepare(
      'SELECT id, name, username, bio, avatar_url, created_at FROM users WHERE username = ?'
    ).get(req.params.username.toLowerCase());

    if (!user) return res.status(404).json({ error: 'User not found.' });

    const posts = db.prepare(`
      SELECT p.id, p.title, p.slug, p.tag, p.created_at,
             (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comment_count
      FROM posts p
      WHERE p.user_id = ? AND p.published = 1
      ORDER BY p.created_at DESC
    `).all(user.id);

    const commentCount = db.prepare(
      'SELECT COUNT(*) as n FROM comments WHERE user_id = ?'
    ).get(user.id).n;

    res.json({ user, posts, stats: { posts: posts.length, comments: commentCount } });
  } catch (err) { next(err); }
}

module.exports = { getProfile };
