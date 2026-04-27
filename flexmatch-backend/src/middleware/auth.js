const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;
    const auth = req.headers.authorization || '';
    if (auth.startsWith('Bearer ')) {
      token = auth.slice(7).trim();
    }
    if (!token) {
      return next(new AppError('Not authorized — no token', 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Always re-fetch to honor isActive / tokenVersion / role changes.
    const user = await User.findById(decoded.id).select(
      '_id email role isActive tokenVersion mustChangePassword'
    );
    if (!user) return next(new AppError('Not authorized — user not found', 401));
    if (!user.isActive) return next(new AppError('Account is deactivated', 403));
    if ((decoded.tv ?? 0) !== (user.tokenVersion ?? 0)) {
      return next(new AppError('Session expired, please log in again', 401));
    }

    req.user = {
      id: String(user._id),
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion,
      mustChangePassword: user.mustChangePassword,
    };
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token expired', 401));
    }
    return next(new AppError('Not authorized — invalid token', 401));
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    next();
  };
};

module.exports = { protect, restrictTo };
