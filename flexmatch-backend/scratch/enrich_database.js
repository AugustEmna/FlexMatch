const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Gym = require('../src/models/Gym');
const User = require('../src/models/User');
const Service = require('../src/models/Service');
const Booking = require('../src/models/Booking');

const GYM_DESCRIPTIONS = [
  "A premium fitness sanctuary offering state-of-the-art strength equipment, dedicated yoga studios, and professional nutrition coaching. Ideal for athletes seeking high-performance training.",
  "Your community-focused wellness center featuring indoor swimming, modern cardio zones, and high-energy group classes. Perfect for families and fitness enthusiasts alike.",
  "The ultimate bodybuilding haven with heavy weights, specialized powerlifting platforms, and expert personal trainers. Built for those who take their gains seriously.",
  "A modern boutique studio specializing in HIIT, pilates, and functional movement. Designed for busy professionals who value efficiency and style.",
  "A comprehensive sports complex with basketball courts, martial arts dojos, and expansive open-gym areas. The most versatile facility in the city."
];

async function enrich() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Enriching database for AI and UI...');

    // 1. Enrich Gyms
    const gyms = await Gym.find({});
    for (const gym of gyms) {
      if (!gym.description || gym.description.length < 50) {
        gym.description = GYM_DESCRIPTIONS[Math.floor(Math.random() * GYM_DESCRIPTIONS.length)] + 
                         " Located at " + (gym.address?.street || 'central Tunis') + ".";
      }
      if (!gym.rating || gym.rating === 0) gym.rating = (Math.random() * 1.5 + 3.5).toFixed(1);
      gym.isActive = true;
      await gym.save();
    }
    console.log(`Enriched ${gyms.length} gyms.`);

    // 2. Fix Users (No more 'Unknown')
    const users = await User.find({});
    for (const user of users) {
      if (!user.firstName || user.firstName === '') user.firstName = 'Flex';
      if (!user.lastName || user.lastName === '') user.lastName = 'Member';
      await user.save();
    }
    console.log(`Sanitized ${users.length} users.`);

    // 3. Fix Bookings & Dates
    const bookings = await Booking.find({});
    for (const b of bookings) {
      if (!b.createdAt) b.createdAt = new Date();
      if (!b.status) b.status = 'CONFIRMED';
      await b.save();
    }
    console.log(`Verified ${bookings.length} bookings.`);

    console.log('Database is now clean, rich, and ready for AI functionalities.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

enrich();
