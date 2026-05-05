const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const Gym = require('../src/models/Gym');
const Service = require('../src/models/Service');
const TimeSlot = require('../src/models/TimeSlot');

async function populate() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected.');

    const gyms = await Gym.find({ isImported: true });
    console.log(`Found ${gyms.length} imported gyms.`);

    for (const gym of gyms) {
      // Check if services exist
      const serviceCount = await Service.countDocuments({ gymId: gym._id });
      if (serviceCount === 0) {
        console.log(`Adding services to ${gym.name}...`);
        const services = await Service.create([
          {
            gymId: gym._id,
            name: "Day Pass",
            type: "individual",
            description: "Full day access to all gym facilities and weights.",
            price: 15.0,
            duration: 60,
            maxParticipants: 1,
            isActive: true,
          },
          {
            gymId: gym._id,
            name: "Yoga Class",
            type: "group",
            description: "Morning flow yoga session for all levels.",
            price: 25.0,
            duration: 60,
            maxParticipants: 15,
            isActive: true,
          },
          {
            gymId: gym._id,
            name: "Personal Training",
            type: "individual",
            description: "1-on-1 session with a certified professional coach.",
            price: 45.0,
            duration: 60,
            maxParticipants: 1,
            isActive: true,
          }
        ]);

        const now = new Date();
        now.setHours(0, 0, 0, 0);

        for (const service of services) {
          console.log(`  Adding slots for ${service.name}...`);
          const slots = [];
          for (let dayOffset = 0; dayOffset < 2; dayOffset++) {
            const date = new Date(now);
            date.setDate(date.getDate() + dayOffset);
            for (const hour of [9, 12, 15, 18]) {
              slots.push({
                serviceId: service._id,
                gymId: gym._id,
                date: date,
                startTime: `${hour.toString().padStart(2, '0')}:00`,
                endTime: `${(hour + 1).toString().padStart(2, '0')}:00`,
                availableSpots: service.maxParticipants,
              });
            }
          }
          await TimeSlot.create(slots);
        }
      }
    }

    console.log('Done.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

populate();
