const Notification = require('../models/Notification');
const logger = require('./logger');

const createNotification = async ({ recipientId, senderId = null, type, title, message, data = {} }) => {
  if (!recipientId) {
    throw new Error('createNotification: recipientId is required');
  }
  if (!type || !title || !message) {
    throw new Error('createNotification: type, title, and message are required');
  }
  try {
    return await Notification.create({
      recipientId,
      senderId,
      type,
      title,
      message,
      data,
    });
  } catch (error) {
    logger.error({ err: error.message, type }, 'Failed to create notification');
    throw error;
  }
};

module.exports = { createNotification };
