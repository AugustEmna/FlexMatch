const Gym = require('../models/Gym');
const Service = require('../models/Service');
const TimeSlot = require('../models/TimeSlot');
const { AppError } = require('../middleware/errorHandler');

// ── POST /api/gyms ── Create gym
const createGym = async (req, res, next) => {
  try {
    const { name, description, address, location, capacity } = req.body;

    const gym = await Gym.create({
      gymOwnerId: req.user.id,
      name,
      description,
      address,
      location,
      capacity,
    });

    res.status(201).json({
      success: true,
      message: 'Gym created successfully',
      gym,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms/my-gym ── Get gym owner's gym
const getMyGym = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('No gym found for this owner', 404));

    res.status(200).json({
      success: true,
      gym,
    });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/gyms/:id ── Update gym
const updateGym = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const { name, description, address, location, capacity, photos } = req.body;

    if (name) gym.name = name;
    if (description) gym.description = description;
    if (address) gym.address = address;
    if (location) gym.location = location;
    if (capacity) {
      gym.capacity = capacity;
      gym.isAIEstimated = false;
    }
    if (photos) gym.photos = photos;

    await gym.save();

    res.status(200).json({
      success: true,
      message: 'Gym updated successfully',
      gym,
    });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/gyms/:id ── Delete gym
const deleteGym = async (req, res, next) => {
  try {
    const gym = await Gym.findOneAndDelete({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    res.status(200).json({
      success: true,
      message: 'Gym deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms ── Get all active gyms (clients)
const getAllGyms = async (req, res, next) => {
  try {
    const { city, search, lat, lng, radius } = req.query;
    let query = { isActive: true };

    // Filter by city
    if (city) query['address.city'] = { $regex: city, $options: 'i' };

    // Filter by name
    if (search) query.name = { $regex: search, $options: 'i' };

    // Filter by location (nearby)
    if (lat && lng) {
      const gyms = await Gym.find({
        ...query,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: parseInt(radius) || 10000,
          },
        },
      }).populate('gymOwnerId', 'firstName lastName');

      return res.status(200).json({
        success: true,
        count: gyms.length,
        gyms,
      });
    }

    const gyms = await Gym.find(query).populate('gymOwnerId', 'firstName lastName');

    res.status(200).json({
      success: true,
      count: gyms.length,
      gyms,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms/:id ── Get single gym
const getGymById = async (req, res, next) => {
  try {
    const gym = await Gym.findById(req.params.id).populate('gymOwnerId', 'firstName lastName');
    if (!gym) return next(new AppError('Gym not found', 404));

    const services = await Service.find({ gymId: gym._id, isActive: true });

    res.status(200).json({
      success: true,
      gym,
      services,
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/gyms/:id/services ── Add service
const addService = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const { name, type, description, price, duration, maxParticipants } = req.body;

    const service = await Service.create({
      gymId: gym._id,
      name,
      type,
      description,
      price,
      duration,
      maxParticipants,
    });

    res.status(201).json({
      success: true,
      message: 'Service added successfully',
      service,
    });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/gyms/:id/services/:serviceId ── Update service
const updateService = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const service = await Service.findOneAndUpdate(
      { _id: req.params.serviceId, gymId: gym._id },
      req.body,
      { new: true }
    );
    if (!service) return next(new AppError('Service not found', 404));

    res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      service,
    });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/gyms/:id/services/:serviceId ── Delete service
const deleteService = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const service = await Service.findOneAndDelete({ _id: req.params.serviceId, gymId: gym._id });
    if (!service) return next(new AppError('Service not found', 404));

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/gyms/:id/services/:serviceId/timeslots ── Add timeslot
const addTimeSlot = async (req, res, next) => {
  try {
    const gym = await Gym.findOne({ _id: req.params.id, gymOwnerId: req.user.id });
    if (!gym) return next(new AppError('Gym not found', 404));

    const service = await Service.findOne({ _id: req.params.serviceId, gymId: gym._id });
    if (!service) return next(new AppError('Service not found', 404));

    const { date, startTime, endTime, availableSpots } = req.body;

    const timeSlot = await TimeSlot.create({
      serviceId: service._id,
      gymId: gym._id,
      date,
      startTime,
      endTime,
      availableSpots: availableSpots || service.maxParticipants,
    });

    res.status(201).json({
      success: true,
      message: 'Time slot added successfully',
      timeSlot,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms/:id/services/:serviceId/timeslots ── Get timeslots for a service
const getTimeSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    let query = { serviceId: req.params.serviceId };

    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      query.date = { $gte: start, $lt: end };
    }

    const timeSlots = await TimeSlot.find(query);

    res.status(200).json({
      success: true,
      count: timeSlots.length,
      timeSlots,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/gyms/:id/timeslots ── Get timeslots for a gym (optionally filtered by serviceId)
const getGymTimeSlots = async (req, res, next) => {
  try {
    const { serviceId, date } = req.query;
    let query = { gymId: req.params.id };

    if (serviceId) {
      query.serviceId = serviceId;
    }

    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      query.date = { $gte: start, $lt: end };
    }

    const timeSlots = await TimeSlot.find(query).populate('serviceId', 'name type');

    res.status(200).json({
      success: true,
      count: timeSlots.length,
      timeSlots,
    });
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