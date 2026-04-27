const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public routes
router.post('/register',         register);
router.post('/verify-otp',       verifyOTP);
router.post('/resend-otp',       resendOTP);
router.post('/login',            login);
router.post('/refresh',          refresh);
router.post('/google',           googleAuth);
router.post('/forgot-password',  forgotPassword);
router.post('/reset-password',   resetPassword);

// Protected routes
router.post('/select-role',      protect, selectRole);
router.post('/setup-profile',    protect, setupProfile);
router.post('/change-password',  protect, changePassword);
router.post('/logout',           protect, logout);

module.exports = router;
