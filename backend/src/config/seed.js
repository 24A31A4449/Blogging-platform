// src/config/seed.js
// Run: node src/config/seed.js
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH || './inkwell.db';
const db = new DatabaseSync(path.resolve(DB_PATH));
db.exec('PRAGMA foreign_keys = ON');

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// Clear existing data
db.exec('DELETE FROM comments; DELETE FROM posts; DELETE FROM users;');

const hash = (p) => bcrypt.hashSync(p, 10);

const insertUser = db.prepare(
  `INSERT INTO users (name, username, email, password, bio) VALUES (?, ?, ?, ?, ?)`
);
const insertPost = db.prepare(
  `INSERT INTO posts (user_id, title, slug, body, tag) VALUES (?, ?, ?, ?, ?)`
);
const insertComment = db.prepare(
  `INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)`
);

const u1 = insertUser.run('Alex Chen', 'alexchen', 'alex@demo.com', hash('demo123'),
  'Full-stack dev & coffee enthusiast.').lastInsertRowid;
const u2 = insertUser.run('Priya Rao', 'priyarao', 'priya@demo.com', hash('demo123'),
  'Designer who loves typography and travel.').lastInsertRowid;

const p1title = 'Building REST APIs with Node.js and Express';
const p1 = insertPost.run(u1, p1title, slugify(p1title),
  `REST APIs are the backbone of modern web applications. In this post I walk through building a production-ready API with Node.js and Express, including authentication, validation, and error handling.\n\nWe start by setting up the project structure, then add middleware for logging, CORS, and body parsing. JWT tokens handle authentication, while express-validator schemas validate incoming data before it hits the database.\n\nThe result is a clean, maintainable codebase that scales well as your team grows.`,
  'Technology').lastInsertRowid;

const p2title = 'Why Typography Is the Soul of Good Design';
const p2 = insertPost.run(u2, p2title, slugify(p2title),
  `Designers often obsess over color palettes and layout grids while overlooking the single most powerful tool in the visual toolbox: type.\n\nA well-chosen typeface communicates personality before a user reads a single word. Serif faces feel authoritative and timeless; grotesque sans-serifs feel modern and neutral.\n\nThe size scale matters just as much as the choice of face. A 1.5× modular scale creates the visual hierarchy that guides the eye from headline to body copy to caption.`,
  'Design').lastInsertRowid;

const p3title = 'The Science of Sleep and Cognitive Performance';
insertPost.run(u1, p3title, slugify(p3title),
  `Cognitive decline from poor sleep is well-documented, yet most knowledge workers still treat sleep as optional.\n\nDuring deep NREM sleep, the glymphatic system clears metabolic waste from the brain. Missing even one night impairs prefrontal cortex function — the region responsible for decision-making and creative thinking.\n\nThe practical takeaway: consistency matters more than duration. Going to bed at the same time every night improves sleep architecture even if you get slightly fewer hours.`,
  'Health');

insertComment.run(p1, u2, 'Great walkthrough! I would love a follow-up on adding rate limiting.');
insertComment.run(p1, u1, 'Thanks! Rate limiting is on my list — probably using express-rate-limit and Redis.');
insertComment.run(p2, u1, 'The point about geometric faces is so true. Futura on a receipt just feels wrong.');

console.log('✅  Database seeded successfully');
db.close();
