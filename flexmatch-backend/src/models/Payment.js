const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking is required'],
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Client is required'],
    },
    gymId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gym',
      required: [true, 'Gym is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: 0,
    },
    currency: {
      type: String,
      default: 'DT',
    },
    status: {
      type: String,
      enum: ['UNPAID', 'PAID', 'REFUNDED', 'FAILED'],
      default: 'UNPAID',
    },
    method: {
      type: String,
      enum: ['STRIPE', 'PAYPAL', 'CASH', 'FLOUCI'],
      default: 'CASH',
    },
    transactionId: { type: String },
    gateway: { type: String },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

paymentSchema.index({ bookingId: 1 }, { unique: true });
paymentSchema.index({ clientId: 1, createdAt: -1 });
paymentSchema.index({ gymId: 1, status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
