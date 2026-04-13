const axios = require('axios');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { AppError } = require('../middleware/errorHandler');

// Flouci API configuration
const FLOUCI_BASE_URL = 'https://developers.flouci.com/api';
const FLOUCI_APP_TOKEN = process.env.FLOUCI_APP_TOKEN;
const FLOUCI_APP_SECRET = process.env.FLOUCI_APP_SECRET;

// ── POST /api/payments/initiate ── Initiate Flouci payment
const initiatePayment = async (req, res, next) => {
  try {
    const { bookingId, amount, successUrl, failUrl } = req.body;

    // Validate booking exists and belongs to user
    const booking = await Booking.findById(bookingId);
    if (!booking) return next(new AppError('Booking not found', 404));

    if (booking.clientId.toString() !== req.user.id) {
      return next(new AppError('Not authorized to pay for this booking', 403));
    }

    if (booking.status !== 'PENDING') {
      return next(new AppError('Booking is not in payable state', 400));
    }

    // Check if payment already exists
    const existingPayment = await Payment.findOne({ bookingId });
    if (existingPayment && existingPayment.status === 'PAID') {
      return next(new AppError('Payment already completed', 400));
    }

    // Prepare Flouci payment data
    const paymentData = {
      app_token: FLOUCI_APP_TOKEN,
      app_secret: FLOUCI_APP_SECRET,
      amount: amount || booking.totalPrice,
      accept_card: true,
      session_timeout_secs: 900, // 15 minutes
      success_link: successUrl || `${process.env.FRONTEND_URL}/payment/success`,
      fail_link: failUrl || `${process.env.FRONTEND_URL}/payment/failure`,
      developer_tracking_id: bookingId,
    };

    // Call Flouci API
    const flouciResponse = await axios.post(`${FLOUCI_BASE_URL}/generate_payment`, paymentData);

    if (flouciResponse.data.success) {
      const { payment_id, link } = flouciResponse.data.result;

      // Update or create payment record
      const payment = await Payment.findOneAndUpdate(
        { bookingId },
        {
          amount: paymentData.amount,
          status: 'UNPAID',
          method: 'FLOUCI',
          gateway: 'FLOUCI',
          transactionId: payment_id,
        },
        { upsert: true, new: true }
      );

      res.status(200).json({
        success: true,
        payment: {
          id: payment._id,
          flouciPaymentId: payment_id,
          amount: paymentData.amount,
          paymentUrl: link,
        },
      });
    } else {
      return next(new AppError('Failed to initiate payment with Flouci', 500));
    }
  } catch (error) {
    console.error('Flouci payment initiation error:', error);
    next(new AppError('Payment initiation failed', 500));
  }
};

// ── GET /api/payments/verify/:paymentId ── Verify Flouci payment
const verifyPayment = async (req, res, next) => {
  try {
    const { paymentId } = req.params;

    // Find payment record
    const payment = await Payment.findOne({ transactionId: paymentId });
    if (!payment) return next(new AppError('Payment not found', 404));

    // Call Flouci verification API
    const verifyData = {
      app_token: FLOUCI_APP_TOKEN,
      app_secret: FLOUCI_APP_SECRET,
    };

    const flouciResponse = await axios.post(`${FLOUCI_BASE_URL}/verify_payment/${paymentId}`, verifyData);

    if (flouciResponse.data.success) {
      const { status } = flouciResponse.data.result;

      // Update payment status based on Flouci response
      let newStatus = 'UNPAID';
      if (status === 'SUCCESS') {
        newStatus = 'PAID';
        payment.paidAt = new Date();

        // Update booking status to confirmed
        await Booking.findByIdAndUpdate(payment.bookingId, { status: 'CONFIRMED' });
      } else if (status === 'FAILED') {
        newStatus = 'FAILED';
      }

      payment.status = newStatus;
      await payment.save();

      res.status(200).json({
        success: true,
        payment: {
          id: payment._id,
          status: newStatus,
          amount: payment.amount,
          paidAt: payment.paidAt,
        },
      });
    } else {
      return next(new AppError('Payment verification failed', 500));
    }
  } catch (error) {
    console.error('Flouci payment verification error:', error);
    next(new AppError('Payment verification failed', 500));
  }
};

// ── GET /api/payments/my-history ── Get client payment history
const getMyPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ clientId: req.user.id })
      .populate('bookingId', 'status createdAt')
      .populate('gymId', 'name')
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

// ── GET /api/payments/gym-history ── Get gym owner payment history
const getGymPaymentHistory = async (req, res, next) => {
  try {
    const Gym = require('../models/Gym');
    const gym = await Gym.findOne({ gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('No gym found for this owner', 404));

    const payments = await Payment.find({ gymId: gym._id })
      .populate('bookingId', 'status createdAt')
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

module.exports = {
  initiatePayment,
  verifyPayment,
  getMyPaymentHistory,
  getGymPaymentHistory,
};