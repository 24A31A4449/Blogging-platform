// src/routes/posts.js
const router = require('express').Router();
const { body } = require('express-validator');
const { getPosts, getPost, createPost, updatePost, deletePost, getTags } = require('../controllers/postsController');
const { addComment } = require('../controllers/commentsController');
const { protect, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

const postValidation = [
  body('title').trim().isLength({ min: 5 }).withMessage('Title must be at least 5 characters.'),
  body('body').trim().isLength({ min: 20 }).withMessage('Body must be at least 20 characters.'),
  body('tag').optional().isIn(['Technology','Design','Science','Culture','Travel','Health','General'])
    .withMessage('Invalid tag.'),
  validate,
];

router.get('/tags', getTags);
router.get('/', optionalAuth, getPosts);
router.get('/:slug', optionalAuth, getPost);
router.post('/', protect, postValidation, createPost);
router.patch('/:slug', protect, updatePost);
router.delete('/:slug', protect, deletePost);

// Comments nested under posts
router.post('/:slug/comments',
  protect,
  body('body').trim().isLength({ min: 1 }).withMessage('Comment cannot be empty.'),
  validate,
  addComment
);

module.exports = router;
