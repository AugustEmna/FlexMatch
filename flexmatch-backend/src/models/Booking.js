const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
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
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service is required'],
    },
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TimeSlot',
      required: [true, 'Time slot is required'],
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
      default: 'PENDING',
    },
    paymentStatus: {
      type: String,
      enum: ['UNPAID', 'PAID', 'REFUNDED', 'FAILED'],
      default: 'UNPAID',
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringGroupId: {
      type: String,
      default: null,
    },
    cancelledAt: { type: Date },
    cancelReason: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

bookingSchema.index({ clientId: 1, status: 1 });
bookingSchema.index({ gymId: 1, status: 1 });
bookingSchema.index({ slotId: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
