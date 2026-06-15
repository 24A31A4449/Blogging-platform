// src/routes/users.js
const router = require('express').Router();
const { getProfile } = require('../controllers/usersController');

router.get('/:username', getProfile);

module.exports = router;
