const User = require('../models/User');
const Gym = require('../models/Gym');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorHandler');
const { createNotification } = require('../utils/notificationService');

// ── GET /api/admin/stats ── Dashboard stats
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

// ── GET /api/admin/clients ── Get all clients
const getAllClients = async (req, res, next) => {
  try {
    const { search, isActive } = req.query;
    let query = { role: 'CLIENT' };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (isActive !== undefined) query.isActive = isActive === 'true';

    const clients = await User.find(query).select('-passwordHash -otp');

    res.status(200).json({
      success: true,
      count: clients.length,
      clients,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/gym-owners ── Get all gym owners
const getAllGymOwners = async (req, res, next) => {
  try {
    const { search, isActive } = req.query;
    let query = { role: 'GYM_OWNER' };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (isActive !== undefined) query.isActive = isActive === 'true';

    const gymOwners = await User.find(query).select('-passwordHash -otp');

    res.status(200).json({
      success: true,
      count: gymOwners.length,
      gymOwners,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/gyms ── Get all gyms
const getAllGyms = async (req, res, next) => {
  try {
    const { search, isActive } = req.query;
    let query = {};

    if (search) query.name = { $regex: search, $options: 'i' };
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const gyms = await Gym.find(query).populate('gymOwnerId', 'firstName lastName email');

    res.status(200).json({
      success: true,
      count: gyms.length,
      gyms,
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/users/:id/deactivate ── Deactivate user
const deactivateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));

    user.isActive = false;
    await user.save();

    await createNotification({
      recipientId: user._id,
      type: 'ACCOUNT_DEACTIVATED',
      title: 'Account Deactivated',
      message: 'Your account has been deactivated by the administrator.',
    });

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/users/:id/activate ── Activate user
const activateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));

    user.isActive = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User activated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/gyms/:id/deactivate ── Deactivate gym
const deactivateGym = async (req, res, next) => {
  try {
    const gym = await Gym.findById(req.params.id);
    if (!gym) return next(new AppError('Gym not found', 404));

    gym.isActive = false;
    await gym.save();

    await createNotification({
      recipientId: gym.gymOwnerId,
      type: 'SYSTEM',
      title: 'Gym Deactivated',
      message: `Your gym "${gym.name}" has been deactivated by the administrator.`,
    });

    res.status(200).json({
      success: true,
      message: 'Gym deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/gyms/:id/activate ── Activate gym
const activateGym = async (req, res, next) => {
  try {
    const gym = await Gym.findById(req.params.id);
    if (!gym) return next(new AppError('Gym not found', 404));

    gym.isActive = true;
    await gym.save();

    res.status(200).json({
      success: true,
      message: 'Gym activated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/admin/users/:id ── Delete user
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(new AppError('User not found', 404));

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/revenue ── Revenue overview
const getRevenueStats = async (req, res, next) => {
  try {
    const revenueByGym = await Payment.aggregate([
      { $match: { status: 'PAID' } },
      {
        $group: {
          _id: '$gymId',
          totalRevenue: { $sum: '$amount' },
          totalPayments: { $count: {} },
        },
      },
      {
        $lookup: {
          from: 'gyms',
          localField: '_id',
          foreignField: '_id',
          as: 'gym',
        },
      },
      { $unwind: '$gym' },
      {
        $project: {
          gymName: '$gym.name',
          totalRevenue: 1,
          totalPayments: 1,
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);

    res.status(200).json({
      success: true,
      revenueByGym,
    });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/admin/gym-owners/:id/reset ── Reset gym owner account
const resetGymOwnerAccount = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'GYM_OWNER' });
    if (!user) return next(new AppError('Gym owner not found', 404));

    const bcrypt = require('bcryptjs');
    const tempPassword = Math.random().toString(36).slice(-8);
    user.passwordHash = await bcrypt.hash(tempPassword, 12);
    await user.save({ validateBeforeSave: false });

    await createNotification({
      recipientId: user._id,
      type: 'ACCOUNT_RESET',
      title: 'Account Reset',
      message: `Your account has been reset. Your temporary password is: ${tempPassword}`,
    });

    res.status(200).json({
      success: true,
      message: 'Gym owner account reset successfully',
      tempPassword,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/notifications ── Get all notifications (monitor)
const getAllNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find()
      .populate('recipientId', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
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