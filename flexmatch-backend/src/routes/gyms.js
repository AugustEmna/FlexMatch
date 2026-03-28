const express = require('express');
const router = express.Router();
const {
  createGym,
  getMyGym,
  updateGym,
  deleteGym,
  getAllGyms,
  getGymById,
  addService,
  updateService,
  deleteService,
  addTimeSlot,
  getTimeSlots,
  getGymTimeSlots,
} = require('../controllers/gymController');
const { protect, restrictTo } = require('../middleware/auth');

// Public routes
router.get('/', getAllGyms);

// Gym Owner only — must be before /:id
router.get('/my-gym', protect, restrictTo('GYM_OWNER'), getMyGym);
router.post('/', protect, restrictTo('GYM_OWNER'), createGym);
router.put('/:id', protect, restrictTo('GYM_OWNER'), updateGym);
router.delete('/:id', protect, restrictTo('GYM_OWNER'), deleteGym);
router.post('/:id/services', protect, restrictTo('GYM_OWNER'), addService);
router.put('/:id/services/:serviceId', protect, restrictTo('GYM_OWNER'), updateService);
router.delete('/:id/services/:serviceId', protect, restrictTo('GYM_OWNER'), deleteService);
router.post('/:id/services/:serviceId/timeslots', protect, restrictTo('GYM_OWNER'), addTimeSlot);

// Public routes with params — must be after /my-gym
router.get('/:id/timeslots', getGymTimeSlots);
router.get('/:id', getGymById);
router.get('/:id/services/:serviceId/timeslots', getTimeSlots);

module.exports = router;