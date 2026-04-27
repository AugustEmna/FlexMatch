const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  initiatePayment,
  flouciWebhook,
  verifyPayment,
  getMyPaymentHistory,
  getGymPaymentHistory,
} = require('../controllers/paymentController');

// Public webhook (signature-verified inside the handler).
// Capture raw body so HMAC verification can recompute the signature.
router.post(
  '/webhook/flouci',
  express.json({
    verify: (req, _res, buf) => { req.rawBody = buf.toString('utf8'); },
    limit: '100kb',
  }),
  flouciWebhook
);

// Authenticated routes
router.use(protect);
router.post('/initiate', restrictTo('CLIENT'), initiatePayment);
router.get('/my-history', restrictTo('CLIENT'), getMyPaymentHistory);
router.get('/gym-history', restrictTo('GYM_OWNER'), getGymPaymentHistory);
router.get('/verify/:paymentId', verifyPayment);

module.exports = router;
