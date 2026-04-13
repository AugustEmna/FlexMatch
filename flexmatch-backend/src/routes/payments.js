const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  initiatePayment,
  verifyPayment,
  getMyPaymentHistory,
  getGymPaymentHistory,
} = require('../controllers/paymentController');

// All routes require authentication
router.use(protect);

// Client routes
router.post('/initiate', restrictTo('CLIENT'), initiatePayment);
router.get('/my-history', restrictTo('CLIENT'), getMyPaymentHistory);

// Gym Owner routes
router.get('/gym-history', restrictTo('GYM_OWNER'), getGymPaymentHistory);

// Shared routes
router.get('/verify/:paymentId', verifyPayment);

module.exports = router;