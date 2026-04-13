const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const TimeSlot = require('../models/TimeSlot');
const Service = require('../models/Service');
const Gym = require('../models/Gym');
const { AppError } = require('../middleware/errorHandler');

// ── POST /api/bookings ── Create booking
const createBooking = async (req, res, next) => {
  try {
    const { gymId, serviceId, slotId } = req.body;

    // Check gym exists
    const gym = await Gym.findById(gymId);
    if (!gym) return next(new AppError('Gym not found', 404));

    // Check service exists
    const service = await Service.findById(serviceId);
    if (!service) return next(new AppError('Service not found', 404));

    // Check slot exists and has availability
    const slot = await TimeSlot.findById(slotId);
    if (!slot) return next(new AppError('Time slot not found', 404));

    if (slot.bookedSpots >= slot.availableSpots) {
      return next(new AppError('No available spots for this time slot', 400));
    }

    // Check client hasn't already booked this slot
    const existingBooking = await Booking.findOne({
      clientId: req.user.id,
      slotId,
      status: { $nin: ['CANCELLED'] },
    });
    if (existingBooking) {
      return next(new AppError('You already have a booking for this slot', 400));
    }

    // Create booking
    const booking = await Booking.create({
      clientId: req.user.id,
      gymId,
      serviceId,
      slotId,
      totalPrice: service.price,
    });

    // Reserve the spot
    slot.bookedSpots += 1;
    await slot.save();

    // Create payment record
    const payment = await Payment.create({
      bookingId: booking._id,
      clientId: req.user.id,
      gymId,
      amount: service.price,
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking,
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/my-bookings ── Get client bookings
const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = { clientId: req.user.id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('gymId', 'name address photos')
      .populate('serviceId', 'name type price duration')
      .populate('slotId', 'date startTime endTime')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/gym-bookings ── Get gym owner bookings
const getGymBookings = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('No gym found for this owner', 404));

    const { status } = req.query;
    let query = { gymId: gym._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('clientId', 'firstName lastName email')
      .populate('serviceId', 'name type price duration')
      .populate('slotId', 'date startTime endTime')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/:id ── Get single booking
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('gymId', 'name address photos')
      .populate('serviceId', 'name type price duration')
      .populate('slotId', 'date startTime endTime')
      .populate('clientId', 'firstName lastName email');

    if (!booking) return next(new AppError('Booking not found', 404));

    // Only client or gym owner can view
    if (
      booking.clientId._id.toString() !== req.user.id &&
      req.user.role !== 'GYM_OWNER' &&
      req.user.role !== 'ADMIN'
    ) {
      return next(new AppError('Not authorized to view this booking', 403));
    }

    res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/bookings/:id/cancel ── Cancel booking
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    // Only client can cancel their own booking
    if (booking.clientId.toString() !== req.user.id) {
      return next(new AppError('Not authorized to cancel this booking', 403));
    }

    if (booking.status === 'CANCELLED') {
      return next(new AppError('Booking is already cancelled', 400));
    }

    if (booking.status === 'COMPLETED') {
      return next(new AppError('Cannot cancel a completed booking', 400));
    }

    // Free the slot
    const slot = await TimeSlot.findById(booking.slotId);
    if (slot && slot.bookedSpots > 0) {
      slot.bookedSpots -= 1;
      await slot.save();
    }

    booking.status = 'CANCELLED';
    booking.cancelledAt = new Date();
    booking.cancelReason = req.body.reason || 'Cancelled by client';
    await booking.save();

    // Update payment status if paid
    await Payment.findOneAndUpdate(
      { bookingId: booking._id },
      { status: 'REFUNDED' }
    );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/bookings/:id/confirm ── Confirm booking (gym owner)
const confirmBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    const gym = await Gym.findOne({ gymOwnerId: req.user.id });
    if (!gym || gym._id.toString() !== booking.gymId.toString()) {
      return next(new AppError('Not authorized to confirm this booking', 403));
    }

    booking.status = 'CONFIRMED';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking confirmed successfully',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/bookings/:id/complete ── Complete booking (gym owner)
const completeBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    const gym = await Gym.findOne({ gymOwnerId: req.user.id });
    if (!gym || gym._id.toString() !== booking.gymId.toString()) {
      return next(new AppError('Not authorized to complete this booking', 403));
    }

    booking.status = 'COMPLETED';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking completed successfully',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/bookings/:id/cancel-by-owner ── Cancel booking (gym owner)
const cancelBookingByOwner = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    const gym = await Gym.findOne({ gymOwnerId: req.user.id });
    if (!gym || gym._id.toString() !== booking.gymId.toString()) {
      return next(new AppError('Not authorized to cancel this booking', 403));
    }

    if (booking.status === 'CANCELLED') {
      return next(new AppError('Booking is already cancelled', 400));
    }

    if (booking.status === 'COMPLETED') {
      return next(new AppError('Cannot cancel a completed booking', 400));
    }

    // Free the slot
    const slot = await TimeSlot.findById(booking.slotId);
    if (slot && slot.bookedSpots > 0) {
      slot.bookedSpots -= 1;
      await slot.save();
    }

    booking.status = 'CANCELLED';
    booking.cancelledAt = new Date();
    booking.cancelReason = req.body.reason || 'Cancelled by gym owner';
    await booking.save();

    // Update payment status to refunded
    await Payment.findOneAndUpdate(
      { bookingId: booking._id },
      { status: 'REFUNDED' }
    );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/payment-history ── Get client payment history
const getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ clientId: req.user.id })
      .populate('bookingId')
      .populate('gymId', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/gym-payment-history ── Get gym owner payment history
const getGymPaymentHistory = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('No gym found for this owner', 404));

    const payments = await Payment.find({ gymId: gym._id })
      .populate('bookingId')
      .populate('clientId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/bookings/recurring ── Create recurring booking
const createRecurringBooking = async (req, res, next) => {
  try {
    const { gymId, serviceId, slotId, duration } = req.body; // duration: '1m', '2m', '3m'

    // Validate duration
    const validDurations = { '1m': 1, '2m': 2, '3m': 3 };
    if (!validDurations[duration]) {
      return next(new AppError('Invalid duration. Use 1m, 2m, or 3m', 400));
    }

    // Check gym and service
    const gym = await Gym.findById(gymId);
    if (!gym) return next(new AppError('Gym not found', 404));

    const service = await Service.findById(serviceId);
    if (!service) return next(new AppError('Service not found', 404));

    // Get the original slot
    const originalSlot = await TimeSlot.findById(slotId);
    if (!originalSlot) return next(new AppError('Time slot not found', 404));

    // Calculate date range
    const startDate = new Date(originalSlot.date);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + validDurations[duration]);

    // Find all matching slots (same day of week, same time, same service)
    const dayOfWeek = startDate.getDay();
    
    // Get all slots for this service in the date range
    const allSlots = await TimeSlot.find({
      serviceId,
      date: { $gte: startDate, $lte: endDate },
      startTime: originalSlot.startTime,
      endTime: originalSlot.endTime,
      status: 'ACTIVE',
    });

    // Filter to same day of week
    const matchingSlots = allSlots.filter(slot => {
      const slotDate = new Date(slot.date);
      return slotDate.getDay() === dayOfWeek;
    });

    if (matchingSlots.length === 0) {
      return next(new AppError('No matching slots available for the selected duration', 400));
    }

    // Check which slots user already booked
    const existingBookings = await Booking.find({
      clientId: req.user.id,
      slotId: { $in: matchingSlots.map(s => s._id) },
      status: { $nin: ['CANCELLED'] },
    });
    const bookedSlotIds = existingBookings.map(b => b.slotId.toString());

    // Filter out slots that are full or already booked
    const availableSlots = matchingSlots.filter(slot => 
      slot.bookedSpots < slot.availableSpots && 
      !bookedSlotIds.includes(slot._id.toString())
    );

    if (availableSlots.length === 0) {
      return next(new AppError('All matching slots are already booked or full', 400));
    }

    // Create bookings for all available slots
    const bookings = [];
    const payments = [];
    let totalPrice = 0;

    for (const slot of availableSlots) {
      const booking = await Booking.create({
        clientId: req.user.id,
        gymId,
        serviceId,
        slotId: slot._id,
        totalPrice: service.price,
        isRecurring: true,
        recurringGroupId: `${req.user.id}-${serviceId}-${Date.now()}`,
      });

      slot.bookedSpots += 1;
      await slot.save();

      const payment = await Payment.create({
        bookingId: booking._id,
        clientId: req.user.id,
        gymId,
        amount: service.price,
      });

      bookings.push(booking);
      payments.push(payment);
      totalPrice += service.price;
    }

    res.status(201).json({
      success: true,
      message: `Created ${bookings.length} recurring bookings`,
      count: bookings.length,
      totalPrice,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  createRecurringBooking,
  getMyBookings,
  getGymBookings,
  getBookingById,
  cancelBooking,
  confirmBooking,
  completeBooking,
  cancelBookingByOwner,
  getPaymentHistory,
  getGymPaymentHistory,
};