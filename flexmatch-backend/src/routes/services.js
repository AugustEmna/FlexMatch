const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const Service = require('../models/Service');

// GET /api/services/:gymId - get all services for a gym
router.get('/:gymId', async (req, res) => {
  try {
    const services = await Service.find({ gymId: req.params.gymId, isActive: true });
    res.status(200).json({ success: true, services });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/services - create service (gym owner)
router.post('/', protect, restrictTo('GYM_OWNER'), async (req, res) => {
  try {
    const service = await Service.create({ ...req.body, ownerId: req.user.id });
    res.status(201).json({ success: true, service });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/services/:id - update service
router.put('/:id', protect, restrictTo('GYM_OWNER'), async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, service });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/services/:id
router.delete('/:id', protect, restrictTo('GYM_OWNER'), async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;