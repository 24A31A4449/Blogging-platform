// src/routes/comments.js
const router = require('express').Router();
const { body } = require('express-validator');
const { deleteComment, updateComment } = require('../controllers/commentsController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.delete('/:id', protect, deleteComment);
router.patch('/:id',
  protect,
  body('body').trim().isLength({ min: 1 }).withMessage('Comment cannot be empty.'),
  validate,
  updateComment
);

module.exports = router;
