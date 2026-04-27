const crypto = require('crypto');
const axios = require('axios');
const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Gym = require('../models/Gym');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

const FLOUCI_BASE_URL = 'https://developers.flouci.com/api';

const flouciConfigured = () =>
  !!(process.env.FLOUCI_APP_TOKEN && process.env.FLOUCI_APP_SECRET);

// ── POST /api/payments/initiate ──
const initiatePayment = async (req, res, next) => {
  try {
    if (!flouciConfigured()) {
      return next(new AppError('Payments are not configured', 503));
    }

    const { bookingId } = req.body || {};
    if (!mongoose.isValidObjectId(bookingId)) {
      return next(new AppError('Invalid booking id', 400));
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) return next(new AppError('Booking not found', 404));
    if (booking.clientId.toString() !== req.user.id) {
      return next(new AppError('Not authorized to pay for this booking', 403));
    }
    if (booking.status !== 'PENDING') {
      return next(new AppError('Booking is not in payable state', 400));
    }

    const existingPayment = await Payment.findOne({ bookingId });
    if (existingPayment && existingPayment.status === 'PAID') {
      return next(new AppError('Payment already completed', 400));
    }

    // URLs are built server-side; client cannot redirect users elsewhere.
    const frontend = process.env.FRONTEND_ORIGIN || process.env.FRONTEND_URL || '';
    const successUrl = `${frontend}/payment/success?booking=${booking._id}`;
    const failUrl = `${frontend}/payment/failure?booking=${booking._id}`;

    const paymentData = {
      app_token: process.env.FLOUCI_APP_TOKEN,
      app_secret: process.env.FLOUCI_APP_SECRET,
      amount: booking.totalPrice,
      accept_card: true,
      session_timeout_secs: 900,
      success_link: successUrl,
      fail_link: failUrl,
      developer_tracking_id: String(booking._id),
    };

    const flouciResponse = await axios.post(
      `${FLOUCI_BASE_URL}/generate_payment`,
      paymentData,
      { timeout: 15000 }
    );

    if (!flouciResponse.data?.success) {
      return next(new AppError('Failed to initiate payment with Flouci', 502));
    }

    const { payment_id, link } = flouciResponse.data.result;

    const payment = await Payment.findOneAndUpdate(
      { bookingId },
      {
        $set: {
          amount: booking.totalPrice,
          status: 'UNPAID',
          method: 'FLOUCI',
          gateway: 'FLOUCI',
          transactionId: payment_id,
        },
        $setOnInsert: {
          bookingId,
          clientId: booking.clientId,
          gymId: booking.gymId,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      payment: {
        id: payment._id,
        flouciPaymentId: payment_id,
        amount: payment.amount,
        paymentUrl: link,
      },
    });
  } catch (error) {
    logger.error({ err: error.message }, 'Flouci initiation failed');
    next(new AppError('Payment initiation failed', 502));
  }
};

// ── POST /api/payments/webhook/flouci ── public, signature-verified
const flouciWebhook = async (req, res, next) => {
  try {
    if (!flouciConfigured()) return res.status(503).json({ ok: false });

    const secret = process.env.FLOUCI_WEBHOOK_SECRET;
    if (!secret) {
      logger.warn('Flouci webhook secret not configured; rejecting');
      return res.status(503).json({ ok: false });
    }
    const signature = req.headers['x-flouci-signature'];
    const expected = crypto
      .createHmac('sha256', secret)
      .update(req.rawBody || JSON.stringify(req.body || {}))
      .digest('hex');
    if (!signature || signature.length !== expected.length ||
        !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      return res.status(401).json({ ok: false });
    }

    const { payment_id, status } = req.body || {};
    if (!payment_id || !status) return res.status(400).json({ ok: false });

    const payment = await Payment.findOne({ transactionId: payment_id });
    if (!payment) return res.status(404).json({ ok: false });

    if (status === 'SUCCESS') {
      payment.status = 'PAID';
      payment.paidAt = new Date();
      await payment.save();
      await Booking.findByIdAndUpdate(payment.bookingId, { status: 'CONFIRMED', paymentStatus: 'PAID' });
    } else if (status === 'FAILED') {
      payment.status = 'FAILED';
      await payment.save();
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    logger.error({ err: error.message }, 'Flouci webhook failed');
    next(error);
  }
};

// ── GET /api/payments/verify/:paymentId ── authenticated, ownership-checked
const verifyPayment = async (req, res, next) => {
  try {
    if (!flouciConfigured()) return next(new AppError('Payments are not configured', 503));
    const { paymentId } = req.params;
    if (!paymentId) return next(new AppError('Payment id required', 400));

    const payment = await Payment.findOne({ transactionId: paymentId });
    if (!payment) return next(new AppError('Payment not found', 404));

    // Ownership check: client owner, gym owner of the gym, or admin.
    const isClient = payment.clientId.toString() === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';
    let isOwner = false;
    if (req.user.role === 'GYM_OWNER') {
      const gym = await Gym.findById(payment.gymId).select('gymOwnerId');
      isOwner = gym && gym.gymOwnerId.toString() === req.user.id;
    }
    if (!isClient && !isAdmin && !isOwner) {
      return next(new AppError('Not authorized to view this payment', 403));
    }

    const flouciResponse = await axios.post(
      `${FLOUCI_BASE_URL}/verify_payment/${paymentId}`,
      { app_token: process.env.FLOUCI_APP_TOKEN, app_secret: process.env.FLOUCI_APP_SECRET },
      { timeout: 15000 }
    );

    if (!flouciResponse.data?.success) {
      return next(new AppError('Payment verification failed', 502));
    }

    const status = flouciResponse.data.result.status;
    let newStatus = 'UNPAID';
    if (status === 'SUCCESS') {
      newStatus = 'PAID';
      payment.paidAt = new Date();
      await Booking.findByIdAndUpdate(payment.bookingId, { status: 'CONFIRMED', paymentStatus: 'PAID' });
    } else if (status === 'FAILED') {
      newStatus = 'FAILED';
    }
    payment.status = newStatus;
    await payment.save();

    return res.status(200).json({
      success: true,
      payment: {
        id: payment._id,
        status: newStatus,
        amount: payment.amount,
        paidAt: payment.paidAt,
      },
    });
  } catch (error) {
    logger.error({ err: error.message }, 'Flouci verify failed');
    next(new AppError('Payment verification failed', 502));
  }
};

const getMyPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ clientId: req.user.id })
      .populate('bookingId', 'status createdAt')
      .populate('gymId', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: payments.length, payments });
  } catch (error) { next(error); }
};

const getGymPaymentHistory = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ gymOwnerId: req.user.id }).select('_id');
    if (!gym) return next(new AppError('No gym found for this owner', 404));

    const payments = await Payment.find({ gymId: gym._id })
      .populate('bookingId', 'status createdAt')
      .populate('clientId', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: payments.length, payments });
  } catch (error) { next(error); }
};

module.exports = {
  initiatePayment,
  flouciWebhook,
  verifyPayment,
  getMyPaymentHistory,
  getGymPaymentHistory,
};
