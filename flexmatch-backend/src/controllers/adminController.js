const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Gym = require('../models/Gym');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorHandler');
const { createNotification } = require('../utils/notificationService');
const { sendPasswordResetEmail } = require('../utils/emailService');
const escapeRegex = require('../utils/escapeRegex');
const logger = require('../utils/logger');

// ── GET /api/admin/stats ──
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalClients, totalGymOwners, totalGyms, totalBookings, totalRevenue] = await Promise.all([
      User.countDocuments({ role: 'CLIENT' }),
      User.countDocuments({ role: 'GYM_OWNER' }),
      Gym.countDocuments({ isActive: true }),
      Booking.countDocuments(),
      Payment.aggregate([
        { $match: { status: 'PAID' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalClients,
        totalGymOwners,
        totalGyms,
        totalBookings,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

const buildSearchQuery = (search, fields) => {
  if (!search) return {};
  const escaped = escapeRegex(String(search).slice(0, 100));
  return { $or: fields.map((f) => ({ [f]: { $regex: escaped, $options: 'i' } })) };
};

// ── GET /api/admin/clients ──
const getAllClients = async (req, res, next) => {
  try {
    const { search, isActive } = req.query;
    const query = { role: 'CLIENT', ...buildSearchQuery(search, ['firstName', 'lastName', 'email']) };
    if (isActive !== undefined) query.isActive = isActive === 'true';
    const clients = await User.find(query).select('-passwordHash -otp');
    res.status(200).json({ success: true, count: clients.length, clients });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/gym-owners ──
const getAllGymOwners = async (req, res, next) => {
  try {
    const { search, isActive } = req.query;
    const query = { role: 'GYM_OWNER', ...buildSearchQuery(search, ['firstName', 'lastName', 'email']) };
    if (isActive !== undefined) query.isActive = isActive === 'true';
    const gymOwners = await User.find(query).select('-passwordHash -otp');
    res.status(200).json({ success: true, count: gymOwners.length, gymOwners });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/gyms ──
const getAllGyms = async (req, res, next) => {
  try {
    const { search, isActive } = req.query;
    const query = {};
    if (search) query.name = { $regex: escapeRegex(String(search).slice(0, 100)), $options: 'i' };
    if (isActive !== undefined) query.isActive = isActive === 'true';
    const gyms = await Gym.find(query).populate('gymOwnerId', 'firstName lastName email');
    res.status(200).json({ success: true, count: gyms.length, gyms });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/users/:id/deactivate ──
const deactivateUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return next(new AppError('Invalid user id', 400));
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));
    user.isActive = false;
    user.tokenVersion = (user.tokenVersion || 0) + 1; // revoke existing sessions
    await user.save();
    await createNotification({
      recipientId: user._id,
      type: 'ACCOUNT_DEACTIVATED',
      title: 'Account Deactivated',
      message: 'Your account has been deactivated by the administrator.',
    }).catch(() => {});
    res.status(200).json({ success: true, message: 'User deactivated successfully' });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/users/:id/activate ──
const activateUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return next(new AppError('Invalid user id', 400));
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));
    user.isActive = true;
    await user.save();
    res.status(200).json({ success: true, message: 'User activated successfully' });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/gyms/:id/deactivate ──
const deactivateGym = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return next(new AppError('Invalid gym id', 400));
    const gym = await Gym.findById(req.params.id);
    if (!gym) return next(new AppError('Gym not found', 404));
    gym.isActive = false;
    await gym.save();
    await createNotification({
      recipientId: gym.gymOwnerId,
      type: 'SYSTEM',
      title: 'Gym Deactivated',
      message: `Your gym "${gym.name}" has been deactivated by the administrator.`,
    }).catch(() => {});
    res.status(200).json({ success: true, message: 'Gym deactivated successfully' });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/gyms/:id/activate ──
const activateGym = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return next(new AppError('Invalid gym id', 400));
    const gym = await Gym.findById(req.params.id);
    if (!gym) return next(new AppError('Gym not found', 404));
    gym.isActive = true;
    await gym.save();
    res.status(200).json({ success: true, message: 'Gym activated successfully' });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/admin/users/:id ──
const deleteUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return next(new AppError('Invalid user id', 400));
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/revenue ──
const getRevenueStats = async (req, res, next) => {
  try {
    const revenueByGym = await Payment.aggregate([
      { $match: { status: 'PAID' } },
      { $group: { _id: '$gymId', totalRevenue: { $sum: '$amount' }, totalPayments: { $count: {} } } },
      { $lookup: { from: 'gyms', localField: '_id', foreignField: '_id', as: 'gym' } },
      { $unwind: '$gym' },
      { $project: { gymName: '$gym.name', totalRevenue: 1, totalPayments: 1 } },
      { $sort: { totalRevenue: -1 } },
    ]);
    res.status(200).json({ success: true, revenueByGym });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/gym-owners/:id/reset ──
// Generates a one-time temporary password, hashes & stores it, marks the
// account "must change on next login", and sends the password ONLY by email.
// The API response and stored notification never contain the credential.
const resetGymOwnerAccount = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return next(new AppError('Invalid user id', 400));
    const user = await User.findOne({ _id: req.params.id, role: 'GYM_OWNER' });
    if (!user) return next(new AppError('Gym owner not found', 404));

    // 16-char URL-safe random temp password.
    const tempPassword = crypto.randomBytes(12).toString('base64url');
    user.passwordHash = await bcrypt.hash(tempPassword, 12);
    user.mustChangePassword = true;
    user.tokenVersion = (user.tokenVersion || 0) + 1; // revoke existing sessions
    await user.save();

    let delivered = false;
    try {
      // Re-uses the password-reset template; the temp password is only sent over email.
      await sendPasswordResetEmail(user.email, tempPassword);
      delivered = true;
    } catch (e) {
      logger.warn({ err: e.message }, 'Failed to email temp password');
    }

    await createNotification({
      recipientId: user._id,
      type: 'ACCOUNT_RESET',
      title: 'Account Reset',
      message: 'An administrator reset your account. Check your email for instructions and change your password on next sign-in.',
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      message: delivered
        ? 'Account reset; temporary password sent by email.'
        : 'Account reset; email delivery is unavailable — please reset again once email is configured.',
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/notifications ──
const getAllNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find()
      .populate('recipientId', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .limit(100);
    res.status(200).json({ success: true, count: notifications.length, notifications });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllClients,
  getAllGymOwners,
  getAllGyms,
  deactivateUser,
  activateUser,
  deactivateGym,
  activateGym,
  deleteUser,
  getRevenueStats,
  resetGymOwnerAccount,
  getAllNotifications,
};
