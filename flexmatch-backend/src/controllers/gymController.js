const mongoose = require('mongoose');
const Gym = require('../models/Gym');
const Service = require('../models/Service');
const TimeSlot = require('../models/TimeSlot');
const { AppError } = require('../middleware/errorHandler');
const escapeRegex = require('../utils/escapeRegex');

const isValidId = (id) => mongoose.isValidObjectId(id);

const pick = (obj, keys) =>
  Object.fromEntries(Object.entries(obj || {}).filter(([k, v]) => keys.includes(k) && v !== undefined));

// ── POST /api/gyms ── Create gym
const createGym = async (req, res, next) => {
  try {
    const allowed = pick(req.body, ['name', 'description', 'address', 'location', 'capacity', 'phone']);
    const gym = await Gym.create({ gymOwnerId: req.user.id, ...allowed });
    res.status(201).json({ success: true, message: 'Gym created successfully', gym });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms/my-gym ──
const getMyGym = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('No gym found for this owner', 404));
    res.status(200).json({ success: true, gym });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/gyms/:id ── Update gym (owner only, allow-listed fields)
const updateGym = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return next(new AppError('Invalid gym id', 400));
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const allowed = pick(req.body, ['name', 'description', 'address', 'location', 'capacity', 'photos', 'phone']);
    Object.assign(gym, allowed);
    if (allowed.capacity !== undefined) gym.isAIEstimated = false;
    await gym.save();

    res.status(200).json({ success: true, message: 'Gym updated successfully', gym });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/gyms/:id ──
const deleteGym = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return next(new AppError('Invalid gym id', 400));
    const gym = await Gym.findOneAndDelete({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));
    res.status(200).json({ success: true, message: 'Gym deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms ──
const getAllGyms = async (req, res, next) => {
  try {
    const { city, search, lat, lng, radius } = req.query;
    const query = { isActive: true };

    if (city) query['address.city'] = { $regex: escapeRegex(String(city).slice(0, 100)), $options: 'i' };
    if (search) query.name = { $regex: escapeRegex(String(search).slice(0, 100)), $options: 'i' };

    if (lat && lng) {
      const latN = Number(lat);
      const lngN = Number(lng);
      const radN = Math.min(Math.max(parseInt(radius, 10) || 10000, 100), 100000);
      if (Number.isFinite(latN) && Number.isFinite(lngN)) {
        const gyms = await Gym.find({
          ...query,
          location: {
            $near: {
              $geometry: { type: 'Point', coordinates: [lngN, latN] },
              $maxDistance: radN,
            },
          },
        })
          .populate('gymOwnerId', 'firstName lastName')
          .populate('services');
        return res.status(200).json({ success: true, count: gyms.length, gyms });
      }
    }

    const gyms = await Gym.find(query)
      .populate('gymOwnerId', 'firstName lastName')
      .populate('services');
    res.status(200).json({ success: true, count: gyms.length, gyms });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms/:id ──
const getGymById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return next(new AppError('Invalid gym id', 400));
    const gym = await Gym.findById(req.params.id).populate('gymOwnerId', 'firstName lastName');
    if (!gym) return next(new AppError('Gym not found', 404));
    const services = await Service.find({ gymId: gym._id, isActive: true });
    res.status(200).json({ success: true, gym, services });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/gyms/:id/services ──
const addService = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return next(new AppError('Invalid gym id', 400));
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const allowed = pick(req.body, ['name', 'type', 'description', 'price', 'duration', 'maxParticipants']);
    const service = await Service.create({ gymId: gym._id, ...allowed });
    res.status(201).json({ success: true, message: 'Service added successfully', service });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/gyms/:id/services/:serviceId ──
const updateService = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id) || !isValidId(req.params.serviceId)) {
      return next(new AppError('Invalid id', 400));
    }
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const allowed = pick(req.body, ['name', 'type', 'description', 'price', 'duration', 'maxParticipants', 'isActive']);
    const service = await Service.findOneAndUpdate(
      { _id: req.params.serviceId, gymId: gym._id },
      { $set: allowed },
      { new: true, runValidators: true }
    );
    if (!service) return next(new AppError('Service not found', 404));
    res.status(200).json({ success: true, message: 'Service updated successfully', service });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/gyms/:id/services/:serviceId ──
const deleteService = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id) || !isValidId(req.params.serviceId)) {
      return next(new AppError('Invalid id', 400));
    }
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const service = await Service.findOneAndDelete({ _id: req.params.serviceId, gymId: gym._id });
    if (!service) return next(new AppError('Service not found', 404));
    res.status(200).json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/gyms/:id/services/:serviceId/timeslots ──
const addTimeSlot = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id) || !isValidId(req.params.serviceId)) {
      return next(new AppError('Invalid id', 400));
    }
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const service = await Service.findOne({ _id: req.params.serviceId, gymId: gym._id });
    if (!service) return next(new AppError('Service not found', 404));

    const { date, startTime, endTime, availableSpots } = req.body || {};
    const timeSlot = await TimeSlot.create({
      serviceId: service._id,
      gymId: gym._id,
      date,
      startTime,
      endTime,
      availableSpots: Number.isFinite(Number(availableSpots)) ? Number(availableSpots) : service.maxParticipants,
    });

    res.status(201).json({ success: true, message: 'Time slot added successfully', timeSlot });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms/:id/services/:serviceId/timeslots ──
const getTimeSlots = async (req, res, next) => {
  try {
    if (!isValidId(req.params.serviceId)) return next(new AppError('Invalid id', 400));
    const { date } = req.query;
    const query = { serviceId: req.params.serviceId };
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      query.date = { $gte: start, $lt: end };
    }
    const timeSlots = await TimeSlot.find(query);
    res.status(200).json({ success: true, count: timeSlots.length, timeSlots });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms/:id/timeslots ──
const getGymTimeSlots = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return next(new AppError('Invalid gym id', 400));
    const { serviceId, date } = req.query;
    const query = { gymId: req.params.id };
    if (serviceId) {
      if (!isValidId(serviceId)) return next(new AppError('Invalid service id', 400));
      query.serviceId = serviceId;
    }
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      query.date = { $gte: start, $lt: end };
    }
    const timeSlots = await TimeSlot.find(query).populate('serviceId', 'name type');
    res.status(200).json({ success: true, count: timeSlots.length, timeSlots });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
