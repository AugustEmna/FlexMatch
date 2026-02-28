const Notification = require('../models/Notification');

const createNotification = async ({ recipientId, senderId = null, type, title, message, data = {} }) => {
  try {
    const notification = await Notification.create({
      recipientId,
      senderId,
      type,
      title,
      message,
      data,
    });
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error.message);
  }
};

module.exports = { createNotification };