const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { protect, restrictTo } = require('../middleware/auth');
const Service = require('../models/Service');
const Gym = require('../models/Gym');
const { AppError } = require('../middleware/errorHandler');

const isValidId = (id) => mongoose.isValidObjectId(id);

const pick = (obj, keys) =>
  Object.fromEntries(Object.entries(obj || {}).filter(([k, v]) => keys.includes(k) && v !== undefined));

const ALLOWED_FIELDS = ['name', 'type', 'description', 'price', 'duration', 'maxParticipants', 'isActive'];

// Resolve the gym belonging to the authenticated owner.
const ownerGym = async (userId) => Gym.findOne({ gymOwnerId: userId }).select('_id');

// GET /api/services/:gymId — public list of active services for a gym
router.get('/:gymId', async (req, res, next) => {
  try {
    if (!isValidId(req.params.gymId)) return next(new AppError('Invalid gym id', 400));
    const services = await Service.find({ gymId: req.params.gymId, isActive: true });
    res.status(200).json({ success: true, services });
  } catch (err) {
    next(err);
  }
});

// POST /api/services — owner creates service for THEIR own gym only.
router.post('/', protect, restrictTo('GYM_OWNER'), async (req, res, next) => {
  try {
    const gym = await ownerGym(req.user.id);
    if (!gym) return next(new AppError('Create your gym before adding services', 400));
    const allowed = pick(req.body, ALLOWED_FIELDS);
    const service = await Service.create({ ...allowed, gymId: gym._id });
    res.status(201).json({ success: true, service });
  } catch (err) {
    next(err);
  }
});

// PUT /api/services/:id — only the owner of the parent gym may edit.
router.put('/:id', protect, restrictTo('GYM_OWNER'), async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return next(new AppError('Invalid service id', 400));
    const gym = await ownerGym(req.user.id);
    if (!gym) return next(new AppError('Service not found', 404));
    const allowed = pick(req.body, ALLOWED_FIELDS);
    const service = await Service.findOneAndUpdate(
      { _id: req.params.id, gymId: gym._id },
      { $set: allowed },
      { new: true, runValidators: true }
    );
    if (!service) return next(new AppError('Service not found', 404));
    res.status(200).json({ success: true, service });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/services/:id — owner-only
router.delete('/:id', protect, restrictTo('GYM_OWNER'), async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return next(new AppError('Invalid service id', 400));
    const gym = await ownerGym(req.user.id);
    if (!gym) return next(new AppError('Service not found', 404));
    const service = await Service.findOneAndDelete({ _id: req.params.id, gymId: gym._id });
    if (!service) return next(new AppError('Service not found', 404));
    res.status(200).json({ success: true, message: 'Service deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
