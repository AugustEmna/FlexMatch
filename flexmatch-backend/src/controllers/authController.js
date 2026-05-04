const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const generateOTP = require('../utils/generateOTP');
const { generateToken, generateRefreshToken } = require('../utils/generateToken');
const { AppError } = require('../middleware/errorHandler');
const { sendOTPEmail, sendPasswordResetEmail } = require('../utils/emailService');
const logger = require('../utils/logger');

// --- helpers ---------------------------------------------------------------

// Pre-generated at startup so bcrypt.compare doesn't throw on missing accounts
// (bcryptjs requires exactly 60-char hashes; a short literal crashes getRounds).
const DUMMY_HASH_PROMISE = bcrypt.hash('__flexmatch_placeholder__', 12);

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;
const isStrongEmail = (e) => typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;
const isValidPassword = (p) =>
  typeof p === 'string' && p.length >= PASSWORD_MIN && p.length <= PASSWORD_MAX;

const sanitizeUser = (u) => ({
  id: u._id,
  email: u.email,
  role: u.role,
  isVerified: u.isVerified,
  firstName: u.firstName,
  lastName: u.lastName,
  profilePhoto: u.profilePhoto,
  mustChangePassword: u.mustChangePassword || false,
});

const constantTimeStringEqual = (a, b) => {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
};

// ── POST /api/auth/register ──
const register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName } = req.body || {};
    if (!isStrongEmail(email)) return next(new AppError('Valid email is required', 400));
    if (!isValidPassword(password))
      return next(new AppError(`Password must be ${PASSWORD_MIN}-${PASSWORD_MAX} characters`, 400));

    const existing = await User.findOne({ email: email.toLowerCase() });
    // Generic response on conflict to avoid email enumeration
    if (existing && existing.isVerified) {
      return res.status(200).json({
        success: true,
        message: 'If the email is available, an OTP has been sent.',
      });
    }

    const { code, expiresAt } = generateOTP();

    if (existing && !existing.isVerified) {
      existing.passwordHash = password;
      existing.otp = { code, expiresAt, used: false };
      logger.info({ email, code }, 'DEBUG: Generated OTP for existing unverified user');
      if (firstName) existing.firstName = String(firstName).slice(0, 100);
      if (lastName) existing.lastName = String(lastName).slice(0, 100);
      await existing.save();
    } else {
      await User.create({
        email: email.toLowerCase(),
        passwordHash: password,
        authProvider: 'local',
        firstName: firstName ? String(firstName).slice(0, 100) : '',
        lastName: lastName ? String(lastName).slice(0, 100) : '',
        otp: { code, expiresAt, used: false },
      });
      logger.info({ email, code }, 'DEBUG: Generated OTP for new user registration');
    }

    try {
      await sendOTPEmail(email, code);
    } catch (e) {
      logger.warn({ err: e.message }, 'OTP email send failed');
    }

    return res.status(200).json({
      success: true,
      message: 'If the email is available, an OTP has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/verify-otp ──
const verifyOTP = async (req, res, next) => {
  try {
    const { email, code } = req.body || {};
    if (!isStrongEmail(email) || typeof code !== 'string') {
      return next(new AppError('Email and OTP code are required', 400));
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.otp?.code) {
      return next(new AppError('Invalid OTP code', 401));
    }

    if (user.otp.used) return next(new AppError('OTP has already been used', 410));
    if (user.otp.expiresAt < new Date()) return next(new AppError('OTP has expired', 410));
    if (!constantTimeStringEqual(user.otp.code, code)) {
      return next(new AppError('Invalid OTP code', 401));
    }

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id, user.role, user.tokenVersion);

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/resend-otp ──
const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!isStrongEmail(email)) return next(new AppError('Valid email is required', 400));

    const user = await User.findOne({ email: email.toLowerCase() });
    // Generic response in all cases
    if (!user || (user.isVerified && !user.otp)) {
      return res.status(200).json({
        success: true,
        message: 'If the account exists, a new OTP has been sent.',
      });
    }

    const { code, expiresAt } = generateOTP();
    user.otp = { code, expiresAt, used: false };
    logger.info({ email, code }, 'DEBUG: Generated Resend OTP');
    await user.save();

    try {
      await sendOTPEmail(email, code);
    } catch (e) {
      logger.warn({ err: e.message }, 'OTP email send failed');
    }

    return res.status(200).json({
      success: true,
      message: 'If the account exists, a new OTP has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/select-role ──
const selectRole = async (req, res, next) => {
  try {
    const { role } = req.body || {};
    if (!['CLIENT', 'GYM_OWNER'].includes(role)) {
      return next(new AppError('Invalid role selected', 400));
    }

    const user = await User.findById(req.user.id);
    if (!user) return next(new AppError('User not found', 404));

    user.role = role;
    await user.save();

    const token = generateToken(user._id, user.role, user.tokenVersion);
    return res.status(200).json({
      success: true,
      message: 'Role selected successfully',
      token,
      role: user.role,
      user: sanitizeUser(user),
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
    const updateData = {};

    if (role === 'CLIENT') {
      const { weight, height, fitnessGoals, bio, profilePhoto } = req.body || {};
      if (weight !== undefined) updateData.weight = Number(weight);
      if (height !== undefined) updateData.height = Number(height);
      if (fitnessGoals) updateData.fitnessGoals = String(fitnessGoals).slice(0, 1000);
      if (bio) updateData.bio = String(bio).slice(0, 2000);
      if (profilePhoto) updateData.profilePhoto = String(profilePhoto).slice(0, 2048);
    } else if (role === 'GYM_OWNER') {
      const { gymName, city, phone, address, profilePhoto } = req.body || {};
      if (profilePhoto) updateData.profilePhoto = String(profilePhoto).slice(0, 2048);

      const existingGym = await Gym.findOne({ gymOwnerId: req.user.id });
      if (!existingGym) {
        await Gym.create({
          gymOwnerId: req.user.id,
          name: (gymName || 'My Gym').toString().slice(0, 120),
          address: {
            street: (address || '').toString().slice(0, 200),
            city: (city || '').toString().slice(0, 100),
          },
          ...(phone && { phone: String(phone).slice(0, 30) }),
          isActive: true,
        });
      }
    }

    const user = await User.findById(req.user.id);
    Object.assign(user, updateData);
    await user.save();

    const gym = role === 'GYM_OWNER' ? await Gym.findOne({ gymOwnerId: req.user.id }) : null;
    return res.status(200).json({
      success: true,
      message: 'Profile setup complete',
      user: { ...sanitizeUser(user), ...(gym && { gymId: gym._id }) },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/login ──
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!isStrongEmail(email) || typeof password !== 'string' || !password) {
      return next(new AppError('Invalid credentials', 401));
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    // Run a dummy bcrypt comparison if no user/hash to keep timing similar.
    if (!user || !user.isVerified || !user.passwordHash || user.authProvider !== 'local') {
      await bcrypt.compare(password, await DUMMY_HASH_PROMISE);
      return next(new AppError('Invalid credentials', 401));
    }
    if (!user.isActive) return next(new AppError('Invalid credentials', 401));

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return next(new AppError('Invalid credentials', 401));

    const token = generateToken(user._id, user.role, user.tokenVersion);
    const refreshToken = generateRefreshToken(user._id, user.tokenVersion);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      refreshToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/refresh ──
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) return next(new AppError('Refresh token required', 400));
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
      return next(new AppError('Invalid refresh token', 401));
    }
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive || (decoded.tv ?? 0) !== (user.tokenVersion ?? 0)) {
      return next(new AppError('Invalid refresh token', 401));
    }
    // Rotate: bump tokenVersion so the old refresh token can no longer be used.
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const newAccess = generateToken(user._id, user.role, user.tokenVersion);
    const newRefresh = generateRefreshToken(user._id, user.tokenVersion);
    return res.status(200).json({
      success: true,
      token: newAccess,
      refreshToken: newRefresh,
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/forgot-password ──
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!isStrongEmail(email)) return next(new AppError('Valid email is required', 400));

    const user = await User.findOne({ email: email.toLowerCase() });

    if (user && user.isVerified && user.authProvider === 'local') {
      const { code, expiresAt } = generateOTP();
      user.otp = { code, expiresAt, used: false };
      logger.info({ email, code }, 'DEBUG: Generated Password Reset OTP');
      await user.save();
      try {
        await sendPasswordResetEmail(email, code);
      } catch (e) {
        logger.warn({ err: e.message }, 'Password reset email send failed');
      }
    }
    return res.status(200).json({
      success: true,
      message: 'If an account exists, a password reset code has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/reset-password ──
const resetPassword = async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body || {};
    if (!isStrongEmail(email) || typeof code !== 'string' || !isValidPassword(newPassword)) {
      return next(new AppError('Email, code, and a strong new password are required', 400));
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.otp?.code) {
      return next(new AppError('Invalid OTP code', 401));
    }
    if (user.otp.used) return next(new AppError('OTP has already been used', 410));
    if (user.otp.expiresAt < new Date()) return next(new AppError('OTP has expired', 410));
    if (!constantTimeStringEqual(user.otp.code, code)) {
      return next(new AppError('Invalid OTP code', 401));
    }

    user.passwordHash = newPassword; // hashed by pre-save hook
    user.otp = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1; // invalidate existing tokens
    user.mustChangePassword = false;
    await user.save();

    return res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/change-password ── (authenticated)
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== 'string' || !isValidPassword(newPassword)) {
      return next(new AppError(`Current and a strong new password (${PASSWORD_MIN}-${PASSWORD_MAX} chars) are required`, 400));
    }
    const user = await User.findById(req.user.id);
    if (!user || user.authProvider !== 'local') {
      return next(new AppError('Password change not available for this account', 400));
    }
    const ok = await user.matchPassword(currentPassword);
    if (!ok) return next(new AppError('Current password is incorrect', 401));

    user.passwordHash = newPassword;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.mustChangePassword = false;
    await user.save();

    return res.status(200).json({ success: true, message: 'Password updated' });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/logout ──
const logout = async (req, res, next) => {
  try {
    // Revoke all currently-issued tokens for this user.
    const user = await User.findById(req.user.id);
    if (user) {
      user.tokenVersion = (user.tokenVersion || 0) + 1;
      await user.save();
    }
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/google ──
const googleAuth = async (req, res, next) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken) return next(new AppError('ID token is required', 400));

    if (!process.env.GOOGLE_CLIENT_ID) {
      return next(new AppError('Google sign-in is not configured', 503));
    }

    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    const { email, given_name, family_name, picture } = payload || {};
    if (!email) return next(new AppError('Google account did not provide an email', 400));

    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // User doesn't exist - don't create yet, let frontend handle pre-filled registration
      return res.status(200).json({
        success: true,
        isNewUser: true,
        userData: {
          email: email.toLowerCase(),
          firstName: given_name || '',
          lastName: family_name || '',
          profilePhoto: picture || '',
        }
      });
    }

    // Existing user - ensure they are verified and update info if needed
    if (!user.isVerified) {
      user.isVerified = true;
      user.authProvider = user.authProvider || 'google';
      user.firstName = given_name || user.firstName;
      user.lastName = family_name || user.lastName;
      user.profilePhoto = picture || user.profilePhoto;
      await user.save();
    }

    if (!user.role) {
      const token = generateToken(user._id, null, user.tokenVersion);
      return res.status(200).json({
        success: true,
        message: 'Select a role to continue',
        token,
        requiresRoleSelection: true,
        user: sanitizeUser(user),
      });
    }

    const token = generateToken(user._id, user.role, user.tokenVersion);
    const refreshToken = generateRefreshToken(user._id, user.tokenVersion);

    return res.status(200).json({
      success: true,
      message: 'Google login successful',
      token,
      refreshToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    logger.error({ err: error.message }, 'Google auth error');
    next(new AppError('Google authentication failed', 401));
  }
};

module.exports = {
  register,
  verifyOTP,
  resendOTP,
  selectRole,
  setupProfile,
  login,
  refresh,
  forgotPassword,
  resetPassword,
  changePassword,
  logout,
  googleAuth,
};
