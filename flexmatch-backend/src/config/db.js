const mongoose = require('mongoose');
const logger = require('../utils/logger');

mongoose.set('strictQuery', true);

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    logger.warn('MONGO_URI is not set. Database operations will fail until configured.');
    return false;
  }
  try {
    const isProd = process.env.NODE_ENV === 'production';
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 20,
      autoIndex: !isProd,
      serverSelectionTimeoutMS: 30000,
    });
    logger.info(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    logger.error(`MongoDB connection failed: ${error.message}`);
    return false;
  }
};

mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));

module.exports = connectDB;
