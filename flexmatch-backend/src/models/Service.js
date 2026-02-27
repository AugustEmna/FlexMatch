const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    gymId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gym',
      required: [true, 'Gym is required'],
    },
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['CLASS', 'PERSONAL_TRAINING', 'MEMBERSHIP', 'EQUIPMENT_RENTAL'],
      required: [true, 'Service type is required'],
    },
    description: { type: String, trim: true },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
    },
    maxParticipants: {
      type: Number,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);