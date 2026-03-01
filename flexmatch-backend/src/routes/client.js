const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/clientController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);
router.use(restrictTo('CLIENT'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

module.exports = router;