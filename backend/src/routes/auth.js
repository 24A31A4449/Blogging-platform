// src/routes/auth.js
const router = require('express').Router();
const { body } = require('express-validator');
const { register, login, me, updateMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/register',
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters.'),
  body('username').trim().isLength({ min: 3 }).matches(/^[a-zA-Z0-9_]+$/).withMessage('Username: letters, numbers, underscores only.'),
  body('email').isEmail().withMessage('Valid email required.'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  validate,
  register
);

router.post('/login',
  body('email').isEmail().withMessage('Valid email required.'),
  body('password').notEmpty().withMessage('Password is required.'),
  validate,
  login
);

router.get('/me', protect, me);
router.patch('/me', protect, updateMe);

module.exports = router;
