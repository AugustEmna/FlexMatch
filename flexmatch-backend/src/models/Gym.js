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
    slug: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 10000,
    },
    types: [{ type: String }],
    address: {
      street: { type: String, trim: true, maxlength: 500 },
      city: { type: String, trim: true, maxlength: 100 },
      governorate: { type: String, trim: true, maxlength: 100 },
      district: { type: String, trim: true, maxlength: 100 },
      postalCode: { type: String, trim: true, maxlength: 20 },
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    contact: {
      phone: { type: String, trim: true },
      website: { type: String, trim: true },
      googleMapsUrl: { type: String, trim: true },
      embedUrl: { type: String, trim: true },
    },
    googleStats: {
      score: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    hours: {
      monday: String,
      tuesday: String,
      wednesday: String,
      thursday: String,
      friday: String,
      saturday: String,
      sunday: String,
    },
    is24Hours: {
      type: Boolean,
      default: false,
    },
    priceTier: {
      type: String,
    },
    amenities: {
      parking: { type: Boolean, default: false },
      wifi: { type: Boolean, default: false },
      ac: { type: Boolean, default: false },
      pool: { type: Boolean, default: false },
      sauna: { type: Boolean, default: false },
      femaleOnly: { type: Boolean, default: false },
      personalTraining: { type: Boolean, default: false },
      groupClasses: { type: Boolean, default: false },
    },
    photos: [{ type: String }],
    photosJson: { type: String }, // Store raw JSON if needed
    reviewsJson: { type: String }, // Store raw JSON if needed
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
    isActive: {
      type: Boolean,
      default: true,
    },
    isImported: {
      type: Boolean,
      default: false,
    }
  },
  { timestamps: true }
);

gymSchema.virtual('services', {
  ref: 'Service',
  localField: '_id',
  foreignField: 'gymId',
});

gymSchema.set('toJSON', { virtuals: true });
gymSchema.set('toObject', { virtuals: true });

gymSchema.index({ location: '2dsphere' });
gymSchema.index({ name: 'text', 'address.city': 'text', 'address.governorate': 'text' });

module.exports = mongoose.model('Gym', gymSchema);

