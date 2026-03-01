const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

// ── GET /api/client/profile ──
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash -otp');
    if (!user) return next(new AppError('User not found', 404));

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/client/profile ──
const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, weight, height, fitnessGoals, profilePhoto, bio } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return next(new AppError('User not found', 404));

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (weight) user.weight = weight;
    if (height) user.height = height;
    if (fitnessGoals) user.fitnessGoals = fitnessGoals;
    if (profilePhoto) user.profilePhoto = profilePhoto;
    if (bio) user.bio = bio;

    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        weight: user.weight,
        height: user.height,
        fitnessGoals: user.fitnessGoals,
        profilePhoto: user.profilePhoto,
        bio: user.bio,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile };