// src/controllers/postsController.js
const { getDb } = require('../config/db');

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
function uniqueSlug(db, base) {
  let slug = base;
  let n = 1;
  while (db.prepare('SELECT id FROM posts WHERE slug = ?').get(slug)) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

// GET /api/posts   ?tag=&search=&page=&limit=
function getPosts(req, res, next) {
  try {
    const db = getDb();
    const { tag, search, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = 'WHERE p.published = 1';
    const params = [];

    if (tag && tag !== 'All') { where += ' AND p.tag = ?'; params.push(tag); }
    if (search) {
      where += ' AND (p.title LIKE ? OR p.body LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const total = db.prepare(`SELECT COUNT(*) as n FROM posts p ${where}`).get(...params).n;

    const posts = db.prepare(`
      SELECT p.id, p.title, p.slug, p.tag, p.body, p.created_at,
             u.id as author_id, u.name as author_name, u.username as author_username,
             (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comment_count
      FROM posts p
      JOIN users u ON u.id = p.user_id
      ${where}
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit), offset);

    res.json({
      posts,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });
  } catch (err) { next(err); }
}

// GET /api/posts/:slug
function getPost(req, res, next) {
  try {
    const db = getDb();
    const post = db.prepare(`
      SELECT p.*, u.id as author_id, u.name as author_name, u.username as author_username, u.bio as author_bio
      FROM posts p JOIN users u ON u.id = p.user_id
      WHERE p.slug = ? AND p.published = 1
    `).get(req.params.slug);

    if (!post) return res.status(404).json({ error: 'Post not found.' });

    const comments = db.prepare(`
      SELECT c.*, u.name as author_name, u.username as author_username
      FROM comments c JOIN users u ON u.id = c.user_id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `).all(post.id);

    res.json({ post, comments });
  } catch (err) { next(err); }
}

// POST /api/posts
function createPost(req, res, next) {
  try {
    const db = getDb();
    const { title, body, tag = 'General' } = req.body;
    const slug = uniqueSlug(db, slugify(title));

    const result = db.prepare(
      'INSERT INTO posts (user_id, title, slug, body, tag) VALUES (?, ?, ?, ?, ?)'
    ).run(req.user.id, title, slug, body, tag);

    const post = db.prepare(`
      SELECT p.*, u.name as author_name, u.username as author_username
      FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ post });
  } catch (err) { next(err); }
}

// PATCH /api/posts/:slug
function updatePost(req, res, next) {
  try {
    const db = getDb();
    const post = db.prepare('SELECT * FROM posts WHERE slug = ?').get(req.params.slug);
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    if (post.user_id !== req.user.id) return res.status(403).json({ error: 'Not your post.' });

    const title  = req.body.title ?? post.title;
    const body   = req.body.body  ?? post.body;
    const tag    = req.body.tag   ?? post.tag;
    const newSlug = req.body.title ? uniqueSlug(db, slugify(title)) : post.slug;

    db.prepare(
      'UPDATE posts SET title=?, slug=?, body=?, tag=?, updated_at=CURRENT_TIMESTAMP WHERE id=?'
    ).run(title, newSlug, body, tag, post.id);

    const updated = db.prepare(`
      SELECT p.*, u.name as author_name, u.username as author_username
      FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?
    `).get(post.id);
    res.json({ post: updated });
  } catch (err) { next(err); }
}

// DELETE /api/posts/:slug
function deletePost(req, res, next) {
  try {
    const db = getDb();
    const post = db.prepare('SELECT * FROM posts WHERE slug = ?').get(req.params.slug);
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    if (post.user_id !== req.user.id) return res.status(403).json({ error: 'Not your post.' });
    db.prepare('DELETE FROM posts WHERE id = ?').run(post.id);
    res.json({ message: 'Post deleted.' });
  } catch (err) { next(err); }
}

// GET /api/posts/tags  — list all unique tags
function getTags(req, res, next) {
  try {
    const db = getDb();
    const tags = db.prepare('SELECT DISTINCT tag FROM posts WHERE published = 1 ORDER BY tag').all();
    res.json({ tags: tags.map(t => t.tag) });
  } catch (err) { next(err); }
}

module.exports = { getPosts, getPost, createPost, updatePost, deletePost, getTags };
