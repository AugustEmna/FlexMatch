const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Booking = require('../models/Booking');

// GET /api/payments/my - client payment history
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ clientId: req.user.id })
      .populate('gymId', 'name')
      .populate('serviceId', 'name price')
      .populate('slotId', 'date startTime')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/payments/gym - owner payment history
router.get('/gym', protect, async (req, res) => {
  try {
    const Gym = require('../models/Gym');
    const gym = await Gym.findOne({ ownerId: req.user.id });
    if (!gym) return res.status(404).json({ success: false, error: 'Gym not found' });

    const bookings = await Booking.find({ gymId: gym._id })
      .populate('clientId', 'firstName lastName email')
      .populate('serviceId', 'name price')
      .populate('slotId', 'date startTime')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;