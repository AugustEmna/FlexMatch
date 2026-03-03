const express = require('express');
const router = express.Router();
const {
  chat,
  getPeakHours,
  getRevenueForecast,
  getRecommendations,
  getCapacity,
  getPopularClasses,
} = require('../controllers/aiController');

// Public routes (anyone can access)
router.get('/peak-hours/:gymId', getPeakHours);
router.get('/revenue/:gymId', getRevenueForecast);
router.get('/capacity/:gymId', getCapacity);
router.get('/popular/:gymId', getPopularClasses);
router.get('/recommendations/:clientId', getRecommendations);

// Public routes (chat doesn't require auth, client_id is optional)
router.post('/chat', chat);

module.exports = router;
