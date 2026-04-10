const express = require('express');
const router = express.Router();
const {
  createBooking,
  createRecurringBooking,
  getMyBookings,
  getGymBookings,
  getBookingById,
  cancelBooking,
  confirmBooking,
  completeBooking,
  getPaymentHistory,
} = require('../controllers/bookingController');
const { protect, restrictTo } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Client routes
router.post('/', restrictTo('CLIENT'), createBooking);
router.post('/recurring', restrictTo('CLIENT'), createRecurringBooking);
router.get('/my-bookings', restrictTo('CLIENT'), getMyBookings);
router.get('/payment-history', restrictTo('CLIENT'), getPaymentHistory);

// Gym Owner routes
router.get('/gym-bookings', restrictTo('GYM_OWNER'), getGymBookings);
router.patch('/:id/confirm', restrictTo('GYM_OWNER'), confirmBooking);
router.patch('/:id/complete', restrictTo('GYM_OWNER'), completeBooking);

// Shared routes
router.get('/:id', getBookingById);
router.patch('/:id/cancel', restrictTo('CLIENT'), cancelBooking);

module.exports = router;