const axios = require('axios');
const mongoose = require('mongoose');
const { AppError } = require('../middleware/errorHandler');
const { getAIHeaders } = require('../middleware/aiInternalAuth');
const logger = require('../utils/logger');

const AI_API_URL = process.env.AI_API_URL || 'http://localhost:8000';

const callAIAPI = async (endpoint, params = {}) => {
  try {
    const response = await axios.get(`${AI_API_URL}${endpoint}`, {
      params,
      timeout: 15000,
      headers: getAIHeaders(),
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 404 || error.response?.status === 422) {
      return { error: error.response?.data?.detail || 'No data found' };
    }
    throw new AppError(
      error.response?.data?.detail || 'AI service error',
      error.response?.status || 502
    );
  }
};

// POST /api/ai/chat
const chat = async (req, res, next) => {
  try {
    const body = req.body || {};
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) return next(new AppError('Message is required', 400));
    if (message.length > 4000) return next(new AppError('Message too long', 413));

    // The client_id is ALWAYS the authenticated user — never trust the body.
    const payload = { 
      message, 
      client_id: req.user.id,
      latitude: body.latitude,
      longitude: body.longitude
    };

    const response = await axios.post(`${AI_API_URL}/ai/chat`, payload, {
      timeout: 30000,
      headers: getAIHeaders(),
    });

    res.status(200).json({ success: true, data: response.data });
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      return next(new AppError('AI service timeout', 504));
    }
    logger.warn({ err: error.message }, 'AI chat error');
    next(new AppError('AI service unavailable', 502));
  }
};

const requireValidId = (id, label, next) => {
  if (!mongoose.isValidObjectId(id)) {
    next(new AppError(`Invalid ${label}`, 400));
    return false;
  }
  return true;
};

const getPeakHours = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.gymId)) {
    return res.status(400).json({ success: false, message: 'Invalid gym id' });
  }
  const data = await callAIAPI(`/ai/peak-hours/${req.params.gymId}`).catch(() => ({ error: 'No data available' }));
  res.status(200).json({ success: true, data });
};

const getRevenueForecast = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.gymId)) {
    return res.status(400).json({ success: false, message: 'Invalid gym id' });
  }
  const periods = Math.min(Math.max(parseInt(req.query.periods, 10) || 30, 1), 365);
  const data = await callAIAPI(`/ai/revenue-forecast/${req.params.gymId}`, { periods })
    .catch(() => ({ error: 'No data available' }));
  res.status(200).json({ success: true, data });
};

const getRecommendations = async (req, res, next) => {
  try {
    const clientId = req.params.clientId || req.user?.id;
    if (!clientId || !mongoose.isValidObjectId(clientId)) {
      return next(new AppError('Valid client id is required', 400));
    }
    // Clients may only fetch their own recommendations.
    if (req.user.role === 'CLIENT' && clientId !== req.user.id) {
      return next(new AppError('Not authorized', 403));
    }
    const top_n = Math.min(Math.max(parseInt(req.query.top_n, 10) || 5, 1), 50);
    const data = await callAIAPI(`/ai/recommendations/${clientId}`, { top_n });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getCapacity = async (req, res, next) => {
  try {
    if (!requireValidId(req.params.gymId, 'gym id', next)) return;
    const data = await callAIAPI(`/ai/capacity/${req.params.gymId}`);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getPopularClasses = async (req, res, next) => {
  try {
    if (!requireValidId(req.params.gymId, 'gym id', next)) return;
    const data = await callAIAPI(`/ai/popular-classes/${req.params.gymId}`);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getGymRecommendation = async (req, res, next) => {
  try {
    if (!requireValidId(req.params.gymId, 'gym id', next)) return;
    const lang = req.query.lang || 'en';
    const data = await callAIAPI(`/ai/gym-recommendation/${req.params.gymId}`, { lang });
    res.status(200).json({ success: true, data });
  } catch (error) {
    // Fallback if AI service is down
    res.status(200).json({ success: true, data: { response: 'A premier fitness destination highly recommended for its quality equipment and community.' } });
  }
};

module.exports = {
  chat,
  getPeakHours,
  getRevenueForecast,
  getRecommendations,
  getCapacity,
  getPopularClasses,
  getGymRecommendation,
};
