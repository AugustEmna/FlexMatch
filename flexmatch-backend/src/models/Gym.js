const mongoose = require('mongoose');

const gymSchema = new mongoose.Schema(
  {
    gymOwnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Gym owner is required'],
    },
    name: {
      type: String,
      required: [true, 'Gym name is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
    },
    address: {
      street: { type: String, trim: true, maxlength: 200 },
      city: { type: String, trim: true, maxlength: 100 },
      postalCode: { type: String, trim: true, maxlength: 20 },
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    capacity: {
      type: Number,
      default: 0,
      min: 0,
    },
    currentOccupancy: {
      type: Number,
      default: 0,
      min: 0,
    },
    isAIEstimated: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    photos: [{ type: String }],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

gymSchema.index({ location: '2dsphere' });
gymSchema.index({ name: 'text', 'address.city': 'text' });

module.exports = mongoose.model('Gym', gymSchema);
