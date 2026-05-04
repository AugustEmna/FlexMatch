const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  initiatePayment,
  stripeWebhook,
  getMyPaymentHistory,
  getGymPaymentHistory,
} = require('../controllers/paymentController');

// Public webhook (signature-verified inside the handler).
router.post(
  '/webhook/stripe',
  stripeWebhook
);


// Authenticated routes
router.use(protect);
router.post('/initiate', restrictTo('CLIENT'), initiatePayment);
router.get('/my-history', restrictTo('CLIENT'), getMyPaymentHistory);
router.get('/gym-history', restrictTo('GYM_OWNER'), getGymPaymentHistory);

module.exports = router;

