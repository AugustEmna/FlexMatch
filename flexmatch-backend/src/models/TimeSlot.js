const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service is required'],
    },
    gymId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gym',
      required: [true, 'Gym is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    availableSpots: {
      type: Number,
      required: true,
      min: 0,
    },
    bookedSpots: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'CANCELLED'],
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

timeSlotSchema.index({ gymId: 1, date: 1 });
timeSlotSchema.index({ serviceId: 1, date: 1 });

module.exports = mongoose.model('TimeSlot', timeSlotSchema);
