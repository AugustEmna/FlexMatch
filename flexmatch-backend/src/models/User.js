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
      minlength: 6,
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
    otp: {
      code: String,
      expiresAt: Date,
    },
    // Client fields
    firstName: { type: String, trim: true },
    lastName:  { type: String, trim: true },
    weight:    { type: Number },
    height:    { type: Number },
    fitnessGoals: { type: String },
    // Gym Owner fields
    gymName:   { type: String, trim: true },
    // Shared optional
    profilePhoto: { type: String },
    bio: { type: String },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
  },
  { timestamps: true }
);

// Index for geolocation
userSchema.index({ location: '2dsphere' });

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) return;
  // Don't hash if already hashed
  if (this.passwordHash.startsWith('$2b$') || this.passwordHash.startsWith('$2a$')) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);