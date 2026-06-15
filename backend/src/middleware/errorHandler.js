// src/middleware/errorHandler.js

function errorHandler(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] ${err.stack}`);

  // SQLite unique constraint
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    const field = err.message.includes('email') ? 'email' : 'username';
    return res.status(409).json({ error: `That ${field} is already taken.` });
  }

  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Something went wrong. Please try again.',
  });
}

module.exports = errorHandler;
