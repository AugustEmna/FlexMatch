const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const TimeSlot = require('../models/TimeSlot');
const Service = require('../models/Service');
const Gym = require('../models/Gym');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

const supportsTransactions = () => {
  // Mongo standalone (no replica set) cannot run transactions; the booking
  // path remains atomic at the slot level via $inc-with-condition either way.
  const conn = mongoose.connection;
  return conn.readyState === 1 && conn.client?.topology?.s?.description?.type !== 'Single';
};

// ── POST /api/bookings ── Create booking (atomic, transactional when possible)
const createBooking = async (req, res, next) => {
  try {
    const { gymId, serviceId, slotId } = req.body || {};
    if (!mongoose.isValidObjectId(gymId)) return next(new AppError('Invalid gym id', 400));
    if (!mongoose.isValidObjectId(serviceId)) return next(new AppError('Invalid service id', 400));
    if (!mongoose.isValidObjectId(slotId)) return next(new AppError('Invalid slot id', 400));

    const [gym, service] = await Promise.all([
      Gym.findById(gymId).select('_id isActive'),
      Service.findById(serviceId).select('_id price gymId'),
    ]);
    if (!gym || !gym.isActive) return next(new AppError('Gym not found', 404));
    if (!service) return next(new AppError('Service not found', 404));
    if (String(service.gymId) !== String(gymId)) {
      return next(new AppError('Service does not belong to this gym', 400));
    }

    // Reject duplicate booking for the same client/slot up-front.
    const dup = await Booking.findOne({
      clientId: req.user.id,
      slotId,
      status: { $nin: ['CANCELLED'] },
    }).select('_id');
    if (dup) return next(new AppError('You already have a booking for this slot', 400));

    const useTxn = supportsTransactions();
    const session = useTxn ? await mongoose.startSession() : null;

    const run = async (txnSession) => {
      // Atomic conditional increment — only succeeds if a spot is left.
      const reserved = await TimeSlot.findOneAndUpdate(
        {
          _id: slotId,
          status: 'ACTIVE',
          $expr: { $lt: ['$bookedSpots', '$availableSpots'] },
        },
        { $inc: { bookedSpots: 1 } },
        { new: true, session: txnSession }
      );
      if (!reserved) throw new AppError('No available spots for this time slot', 400);

      const [booking] = await Booking.create(
        [{
          clientId: req.user.id,
          gymId,
          serviceId,
          slotId,
          totalPrice: service.price,
        }],
        { session: txnSession }
      );

      const [payment] = await Payment.create(
        [{
          bookingId: booking._id,
          clientId: req.user.id,
          gymId,
          amount: service.price,
        }],
        { session: txnSession }
      );

      return { booking, payment };
    };

    let result;
    if (useTxn) {
      try {
        await session.withTransaction(async () => {
          result = await run(session);
        });
      } finally {
        session.endSession();
      }
    } else {
      try {
        result = await run(null);
      } catch (err) {
        // Best-effort compensation on standalone Mongo: roll back the slot.
        await TimeSlot.updateOne({ _id: slotId }, { $inc: { bookedSpots: -1 } }).catch(() => {});
        throw err;
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: result.booking,
      payment: result.payment,
    });
  } catch (error) {
    if (error instanceof AppError) return next(error);
    logger.error({ err: error.message }, 'createBooking failed');
    next(error);
  }
};

// ── GET /api/bookings/my-bookings ──
const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { clientId: req.user.id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('gymId', 'name address photos')
      .populate('serviceId', 'name type price duration')
      .populate('slotId', 'date startTime endTime')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/gym-bookings ──
const getGymBookings = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ gymOwnerId: req.user.id }).select('_id');
    if (!gym) return next(new AppError('No gym found for this owner', 404));

    const { status } = req.query;
    const query = { gymId: gym._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('clientId', 'firstName lastName email')
      .populate('serviceId', 'name type price duration')
      .populate('slotId', 'date startTime endTime')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/:id ──
const getBookingById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(new AppError('Invalid booking id', 400));
    }
    const booking = await Booking.findById(req.params.id)
      .populate('gymId', 'name address photos gymOwnerId')
      .populate('serviceId', 'name type price duration')
      .populate('slotId', 'date startTime endTime')
      .populate('clientId', 'firstName lastName email');

    if (!booking) return next(new AppError('Booking not found', 404));

    const isClient = booking.clientId._id.toString() === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';
    const isOwner =
      req.user.role === 'GYM_OWNER' &&
      booking.gymId?.gymOwnerId &&
      booking.gymId.gymOwnerId.toString() === req.user.id;

    if (!isClient && !isAdmin && !isOwner) {
      return next(new AppError('Not authorized to view this booking', 403));
    }

    res.status(200).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/bookings/:id/cancel ── client cancels
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));
    if (booking.clientId.toString() !== req.user.id) {
      return next(new AppError('Not authorized to cancel this booking', 403));
    }
    if (booking.status === 'CANCELLED') return next(new AppError('Booking is already cancelled', 400));
    if (booking.status === 'COMPLETED') return next(new AppError('Cannot cancel a completed booking', 400));

    await TimeSlot.updateOne(
      { _id: booking.slotId, bookedSpots: { $gt: 0 } },
      { $inc: { bookedSpots: -1 } }
    );

    booking.status = 'CANCELLED';
    booking.cancelledAt = new Date();
    booking.cancelReason = String(req.body?.reason || 'Cancelled by client').slice(0, 500);
    await booking.save();

    await Payment.findOneAndUpdate({ bookingId: booking._id }, { status: 'REFUNDED' });

    res.status(200).json({ success: true, message: 'Booking cancelled successfully', booking });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/bookings/:id/confirm ── gym owner
const confirmBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    const gym = await Gym.findOne({ gymOwnerId: req.user.id }).select('_id');
    if (!gym || gym._id.toString() !== booking.gymId.toString()) {
      return next(new AppError('Not authorized to confirm this booking', 403));
    }
    booking.status = 'CONFIRMED';
    await booking.save();

    res.status(200).json({ success: true, message: 'Booking confirmed successfully', booking });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/bookings/:id/complete ── gym owner
const completeBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    const gym = await Gym.findOne({ gymOwnerId: req.user.id }).select('_id');
    if (!gym || gym._id.toString() !== booking.gymId.toString()) {
      return next(new AppError('Not authorized to complete this booking', 403));
    }
    booking.status = 'COMPLETED';
    await booking.save();

    res.status(200).json({ success: true, message: 'Booking completed successfully', booking });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/bookings/:id/cancel-by-owner ── gym owner
const cancelBookingByOwner = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    const gym = await Gym.findOne({ gymOwnerId: req.user.id }).select('_id');
    if (!gym || gym._id.toString() !== booking.gymId.toString()) {
      return next(new AppError('Not authorized to cancel this booking', 403));
    }
    if (booking.status === 'CANCELLED') return next(new AppError('Booking is already cancelled', 400));
    if (booking.status === 'COMPLETED') return next(new AppError('Cannot cancel a completed booking', 400));

    await TimeSlot.updateOne(
      { _id: booking.slotId, bookedSpots: { $gt: 0 } },
      { $inc: { bookedSpots: -1 } }
    );

    booking.status = 'CANCELLED';
    booking.cancelledAt = new Date();
    booking.cancelReason = String(req.body?.reason || 'Cancelled by gym owner').slice(0, 500);
    await booking.save();

    await Payment.findOneAndUpdate({ bookingId: booking._id }, { status: 'REFUNDED' });

    res.status(200).json({ success: true, message: 'Booking cancelled successfully', booking });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/payment-history ──
const getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ clientId: req.user.id })
      .populate('bookingId')
      .populate('gymId', 'name address')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: payments.length, payments });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/bookings/gym-payment-history ──
const getGymPaymentHistory = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ gymOwnerId: req.user.id }).select('_id');
    if (!gym) return next(new AppError('No gym found for this owner', 404));

    const payments = await Payment.find({ gymId: gym._id })
      .populate('bookingId')
      .populate('clientId', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: payments.length, payments });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/bookings/recurring ──
const createRecurringBooking = async (req, res, next) => {
  try {
    const { gymId, serviceId, slotId, duration } = req.body || {};
    const validDurations = { '1m': 1, '2m': 2, '3m': 3 };
    if (!validDurations[duration]) return next(new AppError('Invalid duration. Use 1m, 2m, or 3m', 400));
    if (!mongoose.isValidObjectId(gymId) || !mongoose.isValidObjectId(serviceId) || !mongoose.isValidObjectId(slotId)) {
      return next(new AppError('Invalid id', 400));
    }

    const gym = await Gym.findById(gymId).select('_id isActive');
    if (!gym || !gym.isActive) return next(new AppError('Gym not found', 404));

    const service = await Service.findById(serviceId).select('_id price gymId');
    if (!service || String(service.gymId) !== String(gymId)) {
      return next(new AppError('Service not found', 404));
    }

    const originalSlot = await TimeSlot.findById(slotId);
    if (!originalSlot) return next(new AppError('Time slot not found', 404));

    const startDate = new Date(originalSlot.date);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + validDurations[duration]);
    const dayOfWeek = startDate.getDay();

    const allSlots = await TimeSlot.find({
      serviceId,
      date: { $gte: startDate, $lte: endDate },
      startTime: originalSlot.startTime,
      endTime: originalSlot.endTime,
      status: 'ACTIVE',
    });
    const matchingSlots = allSlots.filter((s) => new Date(s.date).getDay() === dayOfWeek);
    if (matchingSlots.length === 0) {
      return next(new AppError('No matching slots available for the selected duration', 400));
    }

    const existingBookings = await Booking.find({
      clientId: req.user.id,
      slotId: { $in: matchingSlots.map((s) => s._id) },
      status: { $nin: ['CANCELLED'] },
    }).select('slotId');
    const bookedSlotIds = new Set(existingBookings.map((b) => b.slotId.toString()));
    const candidateSlots = matchingSlots.filter((s) => !bookedSlotIds.has(s._id.toString()));

    if (candidateSlots.length === 0) {
      return next(new AppError('All matching slots are already booked or full', 400));
    }

    const recurringGroupId = `${req.user.id}-${serviceId}-${Date.now()}`;
    const bookings = [];
    const payments = [];
    let totalPrice = 0;

    for (const slot of candidateSlots) {
      const reserved = await TimeSlot.findOneAndUpdate(
        {
          _id: slot._id,
          status: 'ACTIVE',
          $expr: { $lt: ['$bookedSpots', '$availableSpots'] },
        },
        { $inc: { bookedSpots: 1 } },
        { new: true }
      );
      if (!reserved) continue;
      try {
        const booking = await Booking.create({
          clientId: req.user.id,
          gymId,
          serviceId,
          slotId: slot._id,
          totalPrice: service.price,
          isRecurring: true,
          recurringGroupId,
        });
        const payment = await Payment.create({
          bookingId: booking._id,
          clientId: req.user.id,
          gymId,
          amount: service.price,
        });
        bookings.push(booking);
        payments.push(payment);
        totalPrice += service.price;
      } catch (err) {
        await TimeSlot.updateOne({ _id: slot._id }, { $inc: { bookedSpots: -1 } }).catch(() => {});
        logger.warn({ err: err.message }, 'Failed to create one recurring booking');
      }
    }

    if (bookings.length === 0) {
      return next(new AppError('All matching slots became unavailable', 409));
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
