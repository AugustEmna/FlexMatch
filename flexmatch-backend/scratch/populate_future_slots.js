const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const Gym = require('../src/models/User'); // Wait, models/Gym.js
const GymModel = require('../src/models/Gym');
const ModelService = require('../src/models/Service');
const TimeSlot = require('../src/models/TimeSlot');

async function populate() {
  try {
    console.log('Connecting...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected.');

    const gyms = await GymModel.find({});
    console.log(`Processing ${gyms.length} gyms...`);

    const hours = [9, 12, 15, 18];
    const daysToGenerate = 14;

    for (const gym of gyms) {
      const services = await ModelService.find({ gymId: gym._id });
      if (services.length === 0) continue;

      for (let i = 0; i < daysToGenerate; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        date.setHours(0, 0, 0, 0);

        for (const service of services) {
          // Check if slots already exist for this date/service
          const existing = await TimeSlot.countDocuments({
            serviceId: service._id,
            date: date
          });

          if (existing === 0) {
            const slots = hours.map(h => ({
              serviceId: service._id,
              gymId: gym._id,
              date: date,
              startTime: `${String(h).padStart(2, '0')}:00`,
              endTime: `${String(h + 1).padStart(2, '0')}:00`,
              availableSpots: service.maxParticipants || 10,
              bookedSpots: 0,
              status: 'ACTIVE'
            }));
            await TimeSlot.insertMany(slots);
          }
        }
      }
      process.stdout.write('.');
    }

    console.log('\nDone.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

populate();
