const axios = require('axios');
const { AppError } = require('../middleware/errorHandler');

const AI_API_URL = process.env.AI_API_URL || 'http://localhost:8000';

/**
 * Helper function to call Python FastAPI
 */
const callAIAPI = async (endpoint, params = {}) => {
  try {
    const url = `${AI_API_URL}${endpoint}`;
    const response = await axios.get(url, { params, timeout: 15000 });
    return response.data;
  } catch (error) {
    // If 404 from AI (not enough data), return gracefully instead of crashing
    if (error.response?.status === 404 || error.response?.status === 422) {
      return { error: error.response?.data?.detail || 'No data found' };
    }
    throw new AppError(
      error.response?.data?.detail || 'AI service error',
      error.response?.status || 500
    );
  }
};

/**
 * POST /api/ai/chat
 * Chat with FlexMatch AI assistant
 */
const chat = async (req, res, next) => {
  try {
    const body = req.body || {};
    const message = body.message || '';
    const client_id = body.client_id || req.user?.id;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return next(new AppError('Message is required and must be a non-empty string', 400));
    }

    const payload = {
      message: message.trim(),
      client_id: client_id || undefined,
    };

    console.log('🤖 Calling FastAPI chat endpoint:', `${AI_API_URL}/ai/chat`);
    console.log('📤 Request payload:', JSON.stringify(payload));

    const response = await axios.post(`${AI_API_URL}/ai/chat`, payload, {
      timeout: 30000,
    });

    console.log('✅ FastAPI response received:', response.status);
    console.log('📥 Response data:', JSON.stringify(response.data));

    res.status(200).json({
      success: true,
      data: response.data,
    });
  } catch (error) {
    console.error('❌ Chat API Error Details:');
    console.error('   Status:', error.response?.status);
    console.error('   Status Text:', error.response?.statusText);
    console.error('   Data:', JSON.stringify(error.response?.data || error.message));
    console.error('   Full URL:', `${AI_API_URL}/ai/chat`);

    if (error.message === 'timeout of 30000ms exceeded') {
      return next(new AppError('AI service timeout - request took too long', 504));
    }

    next(error.response?.data || error);
  }
};

/**
 * GET /api/ai/peak-hours/:gymId
 * Get peak and off-peak hours for a gym
 */
const getPeakHours = async (req, res, next) => {
  try {
    const { gymId } = req.params;
    const data = await callAIAPI(`/ai/peak-hours/${gymId}`);
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(200).json({ success: true, data: { error: 'No data available' } });
  }
};

/**
 * GET /api/ai/revenue/:gymId
 * Get revenue forecast for a gym
 */
const getRevenueForecast = async (req, res, next) => {
  try {
    const { gymId } = req.params;
    const { periods = 30 } = req.query;
    const data = await callAIAPI(`/ai/revenue-forecast/${gymId}`, { periods });
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(200).json({ success: true, data: { error: 'No data available' } });
  }
};
/**
 * GET /api/ai/recommendations/:clientId
 * Get personalized gym recommendations for a client
 */
const getRecommendations = async (req, res, next) => {
  try {
    const clientId = req.params.clientId || req.user?.id;

    if (!clientId) {
      return next(new AppError('Client ID is required', 400));
    }

    const { top_n = 5 } = req.query;

    const data = await callAIAPI(`/ai/recommendations/${clientId}`, { top_n });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/capacity/:gymId
 * Get current and predicted gym capacity/occupancy
 */
const getCapacity = async (req, res, next) => {
  try {
    const { gymId } = req.params;

    const data = await callAIAPI(`/ai/capacity/${gymId}`);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/popular/:gymId
 * Get most popular classes for a gym
 */
const getPopularClasses = async (req, res, next) => {
  try {
    const { gymId } = req.params;

    const data = await callAIAPI(`/ai/popular-classes/${gymId}`);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  chat,
  getPeakHours,
  getRevenueForecast,
  getRecommendations,
  getCapacity,
  getPopularClasses,
};
