const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
      sparse: true,
    },
    passwordHash: {
      type: String,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google', 'system'],
      default: 'local',
    },
    role: {
      type: String,
      enum: ['CLIENT', 'GYM_OWNER', 'ADMIN'],
      default: null,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    otp: {
      code: String,
      expiresAt: Date,
      used: { type: Boolean, default: false },
    },
    // Client fields
    firstName: { type: String, trim: true },
    lastName:  { type: String, trim: true },
    weight:    { type: Number, min: 0, max: 500 },
    height:    { type: Number, min: 0, max: 300 },
    fitnessGoals: { type: String, maxlength: 1000 },
    // Gym Owner fields
    gymName:   { type: String, trim: true },
    // Shared optional
    profilePhoto: { type: String },
    bio: { type: String, maxlength: 2000 },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
  },
  { timestamps: true }
);

// Index for geolocation
userSchema.index({ location: '2dsphere' });
userSchema.index({ role: 1, isActive: 1 });

// Always hash the password when it changes — no bypass.
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash') || !this.passwordHash) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.passwordHash) return false;
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
