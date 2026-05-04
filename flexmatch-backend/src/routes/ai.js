const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  chat,
  getPeakHours,
  getRevenueForecast,
  getRecommendations,
  getCapacity,
  getPopularClasses,
  getGymRecommendation,
} = require('../controllers/aiController');

// Every AI route requires authentication. The Node API enforces this; the
// FastAPI service additionally requires the internal shared secret header.
router.use(protect);

router.post('/chat', chat);
router.get('/peak-hours/:gymId', restrictTo('CLIENT', 'GYM_OWNER', 'ADMIN'), getPeakHours);
router.get('/revenue/:gymId', restrictTo('GYM_OWNER', 'ADMIN'), getRevenueForecast);
router.get('/capacity/:gymId', restrictTo('GYM_OWNER', 'ADMIN'), getCapacity);
router.get('/popular/:gymId', restrictTo('GYM_OWNER', 'ADMIN'), getPopularClasses);
router.get('/recommendation/:gymId', getGymRecommendation);
router.get('/recommendations/:clientId', getRecommendations);

module.exports = router;
