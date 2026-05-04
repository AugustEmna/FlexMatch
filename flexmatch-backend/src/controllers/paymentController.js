const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Gym = require('../models/Gym');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// ── POST /api/payments/initiate ──
const initiatePayment = async (req, res, next) => {
  try {
    const { bookingId } = req.body || {};
    if (!mongoose.isValidObjectId(bookingId)) {
      return next(new AppError('Invalid booking id', 400));
    }

    const booking = await Booking.findById(bookingId).populate('serviceId gymId');
    if (!booking) return next(new AppError('Booking not found', 404));
    
    if (booking.clientId.toString() !== req.user.id) {
      return next(new AppError('Not authorized to pay for this booking', 403));
    }
    
    if (booking.status !== 'PENDING') {
      return next(new AppError('Booking is not in payable state', 400));
    }

    const frontend = process.env.FRONTEND_ORIGIN || 'http://localhost:5000';
    
    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur', // Fallback to EUR as TND requires specific bank configuration
            product_data: {
              name: `${booking.serviceId?.name || 'Gym Session'} at ${booking.gymId?.name || 'Gym'}`,
              description: `Booking for ${new Date(booking.createdAt).toLocaleDateString()}`,
            },
            unit_amount: Math.round(booking.totalPrice * 100), // Stripe expects amounts in cents for EUR
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${frontend}/payment/success?session_id={CHECKOUT_SESSION_ID}&bookingId=${booking._id}`,
      cancel_url: `${frontend}/payment/failure?bookingId=${booking._id}`,
      metadata: {
        bookingId: String(booking._id),
        clientId: String(req.user.id),
      },
    });

    // Update or create payment record
    await Payment.findOneAndUpdate(
      { bookingId },
      {
        $set: {
          amount: booking.totalPrice,
          status: 'UNPAID',
          method: 'STRIPE',
          gateway: 'STRIPE',
          transactionId: session.id,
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
      session: {
        id: session.id,
        url: session.url,
      },
    });
  } catch (error) {
    logger.error({ err: error.message }, 'Stripe initiation failed');
    next(new AppError('Payment initiation failed: ' + error.message, 502));
  }
};

// ── POST /api/payments/webhook/stripe ──
const stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.error({ err: err.message }, 'Stripe webhook signature verification failed');
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const bookingId = session.metadata.bookingId;

    try {
      const payment = await Payment.findOne({ bookingId });
      if (payment) {
        payment.status = 'PAID';
        payment.paidAt = new Date();
        payment.transactionId = session.payment_intent;
        await payment.save();

        await Booking.findByIdAndUpdate(bookingId, { 
          status: 'CONFIRMED', 
          paymentStatus: 'PAID' 
        });
        
        logger.info({ bookingId }, 'Payment completed via Stripe');
      }
    } catch (error) {
      logger.error({ err: error.message, bookingId }, 'Error updating payment status from webhook');
    }
  }

  res.json({ received: true });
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
  stripeWebhook,
  getMyPaymentHistory,
  getGymPaymentHistory,
};

