const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateOTP = require('../utils/generateOTP');
const { generateToken, generateRefreshToken } = require('../utils/generateToken');
const { AppError } = require('../middleware/errorHandler');
const { sendOTPEmail, sendPasswordResetEmail } = require('../utils/emailService');

// ── POST /api/auth/register ──
const register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    if (!email || !password) return next(new AppError('Email and password are required', 400));

    const existing = await User.findOne({ email });
    if (existing && existing.isVerified) {
      return next(new AppError('User already exists with this email', 409));
    }

    const { code, expiresAt } = generateOTP();
    const passwordHash = await bcrypt.hash(password, 12);

    if (existing && !existing.isVerified) {
      existing.otp = { code, expiresAt };
      existing.passwordHash = passwordHash;
      if (firstName) existing.firstName = firstName;
      if (lastName) existing.lastName = lastName;
      await existing.save();
    } else {
      await User.create({
        email,
        passwordHash,
        firstName: firstName || '',
        lastName: lastName || '',
        otp: { code, expiresAt },
      });
    }

    await sendOTPEmail(email, code);

    res.status(200).json({
      success: true,
      message: 'OTP sent to your email',
      ...(process.env.NODE_ENV === 'development' && { otp: code }),
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/verify-otp ──
const verifyOTP = async (req, res, next) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return next(new AppError('Email and OTP code are required', 400));
    }

    const user = await User.findOne({ email });
    if (!user) return next(new AppError('User not found', 404));

    if (!user.otp?.code || user.otp.code !== code) {
      return next(new AppError('Invalid OTP code', 401));
    }

    if (user.otp.expiresAt < new Date()) {
      return next(new AppError('OTP has expired', 410));
    }

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/resend-otp ──
const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return next(new AppError('Email is required', 400));

    const user = await User.findOne({ email });
    if (!user) return next(new AppError('User not found', 404));

    if (user.isVerified && !user.otp) {
      return next(new AppError('Account already verified', 400));
    }

    const { code, expiresAt } = generateOTP();
    user.otp = { code, expiresAt };
    await user.save();

    await sendOTPEmail(email, code);

    res.status(200).json({
      success: true,
      message: 'OTP resent successfully',
      ...(process.env.NODE_ENV === 'development' && { otp: code }),
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/select-role ──
const selectRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['CLIENT', 'GYM_OWNER'].includes(role)) {
      return next(new AppError('Invalid role selected', 400));
    }

    const user = await User.findById(req.user.id);
    user.role = role;
    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Role selected successfully',
      token,
      role: user.role,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/setup-profile ──
const setupProfile = async (req, res, next) => {
  try {
    const { role } = req.user;
    const Gym = require('../models/Gym');
    let updateData = {};

    if (role === 'CLIENT') {
      const { weight, height, fitnessGoals, bio, profilePhoto } = req.body;
      updateData = {
        ...(weight && { weight: Number(weight) }),
        ...(height && { height: Number(height) }),
        ...(fitnessGoals && { fitnessGoals }),
        ...(bio && { bio }),
        ...(profilePhoto && { profilePhoto }),
      };

    } else if (role === 'GYM_OWNER') {
      const { gymName, city, phone, address, profilePhoto } = req.body;
      updateData = {
        ...(profilePhoto && { profilePhoto }),
      };

      const existingGym = await Gym.findOne({ gymOwnerId: req.user.id });
      if (!existingGym) {
        await Gym.create({
          gymOwnerId: req.user.id,
          ownerId: req.user.id,
          name: gymName || 'My Gym',
          address: {
            street: address || '',
            city: city || '',
          },
          ...(phone && { phone }),
          isActive: true,
        });
      }
    }

    const user = await User.findById(req.user.id);
    Object.assign(user, updateData);
    await user.save({ validateBeforeSave: false });

    const gym = role === 'GYM_OWNER'
      ? await Gym.findOne({ gymOwnerId: req.user.id })
      : null;

    res.status(200).json({
      success: true,
      message: 'Profile setup complete',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        email: user.email,
        profilePhoto: user.profilePhoto || null,
        ...(gym && { gymId: gym._id }),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/login ──
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Email and password are required', 400));
    }

    const user = await User.findOne({ email });

    if (!user || !user.isVerified) {
      return next(new AppError('Invalid credentials', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Account has been deactivated', 403));
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return next(new AppError('Invalid credentials', 401));

    const token = generateToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      refreshToken,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        profilePhoto: user.profilePhoto,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/forgot-password ──
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return next(new AppError('Email is required', 400));

    const user = await User.findOne({ email });
    if (!user) return next(new AppError('No account found with this email', 404));
    if (!user.isVerified) return next(new AppError('Account is not verified', 403));

    const { code, expiresAt } = generateOTP();
    user.otp = { code, expiresAt };
    await user.save();

    await sendPasswordResetEmail(email, code);

    res.status(200).json({
      success: true,
      message: 'Password reset OTP sent to your email',
      ...(process.env.NODE_ENV === 'development' && { otp: code }),
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/reset-password ──
const resetPassword = async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) return next(new AppError('User not found', 404));

    if (!user.otp?.code || user.otp.code !== code) {
      return next(new AppError('Invalid OTP code', 401));
    }

    if (user.otp.expiresAt < new Date()) {
      return next(new AppError('OTP has expired', 410));
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.otp = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/logout ──
const logout = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/google ──
const googleAuth = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return next(new AppError('ID token is required', 400));

    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, given_name, family_name, picture } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      // Create new user from Google data
      user = await User.create({
        email,
        firstName: given_name || '',
        lastName: family_name || '',
        profilePhoto: picture || '',
        isVerified: true, // Google-verified
        passwordHash: Math.random().toString(36), // Dummy password for OAuth users
      });
    } else if (!user.isVerified) {
      // Verify existing unverified user
      user.isVerified = true;
      user.firstName = given_name || user.firstName;
      user.lastName = family_name || user.lastName;
      user.profilePhoto = picture || user.profilePhoto;
      await user.save();
    }

    // If user doesn't have a role yet, return partial token for role selection
    if (!user.role) {
      const token = generateToken(user._id, null);
      return res.status(200).json({
        success: true,
        message: 'Select a role to continue',
        token,
        requiresRoleSelection: true,
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profilePhoto: user.profilePhoto,
        },
      });
    }

    // User has role, full login
    const token = generateToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Google login successful',
      token,
      refreshToken,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        profilePhoto: user.profilePhoto,
      },
    });
  } catch (error) {
    console.error('Google auth error:', error);
    next(new AppError('Google authentication failed', 401));
  }
};

module.exports = {
  register, verifyOTP, resendOTP, selectRole,
  setupProfile, login, forgotPassword, resetPassword, logout, googleAuth,
};