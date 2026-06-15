// src/controllers/commentsController.js
const { getDb } = require('../config/db');

// POST /api/posts/:slug/comments
function addComment(req, res, next) {
  try {
    const db = getDb();
    const post = db.prepare('SELECT id FROM posts WHERE slug = ?').get(req.params.slug);
    if (!post) return res.status(404).json({ error: 'Post not found.' });

    const result = db.prepare(
      'INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)'
    ).run(post.id, req.user.id, req.body.body);

    const comment = db.prepare(`
      SELECT c.*, u.name as author_name, u.username as author_username
      FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ comment });
  } catch (err) { next(err); }
}

// DELETE /api/comments/:id
function deleteComment(req, res, next) {
  try {
    const db = getDb();
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!comment) return res.status(404).json({ error: 'Comment not found.' });
    if (comment.user_id !== req.user.id) return res.status(403).json({ error: 'Not your comment.' });
    db.prepare('DELETE FROM comments WHERE id = ?').run(comment.id);
    res.json({ message: 'Comment deleted.' });
  } catch (err) { next(err); }
}

// PATCH /api/comments/:id
function updateComment(req, res, next) {
  try {
    const db = getDb();
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!comment) return res.status(404).json({ error: 'Comment not found.' });
    if (comment.user_id !== req.user.id) return res.status(403).json({ error: 'Not your comment.' });

    db.prepare('UPDATE comments SET body = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(req.body.body, comment.id);

    const updated = db.prepare(`
      SELECT c.*, u.name as author_name, u.username as author_username
      FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?
    `).get(comment.id);
    res.json({ comment: updated });
  } catch (err) { next(err); }
}

module.exports = { addComment, deleteComment, updateComment };
