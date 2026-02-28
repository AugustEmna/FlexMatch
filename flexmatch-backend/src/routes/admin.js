const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);
router.use(restrictTo('ADMIN'));

router.get('/stats', getDashboardStats);
router.get('/clients', getAllClients);
router.get('/gym-owners', getAllGymOwners);
router.get('/gyms', getAllGyms);
router.get('/revenue', getRevenueStats);
router.get('/notifications', getAllNotifications);

router.patch('/users/:id/deactivate', deactivateUser);
router.patch('/users/:id/activate', activateUser);
router.patch('/gyms/:id/deactivate', deactivateGym);
router.patch('/gyms/:id/activate', activateGym);
router.patch('/gym-owners/:id/reset', resetGymOwnerAccount);
router.delete('/users/:id', deleteUser);

module.exports = router;