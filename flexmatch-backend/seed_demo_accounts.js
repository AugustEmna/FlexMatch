const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./src/models/User');
const Gym = require('./src/models/Gym');
const Service = require('./src/models/Service');
const TimeSlot = require('./src/models/TimeSlot');
const Booking = require('./src/models/Booking');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/flexmatch';
const SALT_ROUNDS = 12;

const DEMO_ACCOUNTS = [
  {
    email: 'moetaz@flexmatchapp.com',
    password: 'FlexMatch@Admin2026',
    role: 'ADMIN',
    firstName: 'Moetaz',
    lastName: 'Admin',
  },
  {
    email: 'owner@irondome.tn',
    password: 'IronDome@2026',
    role: 'GYM_OWNER',
    firstName: 'Ahmed',
    lastName: 'Owner',
    gym: {
      name: 'Iron Dome Fitness',
      description: 'The ultimate high-performance training center in the heart of Tunis. Features Olympic weightlifting stations, advanced cardio, and professional recovery zones.',
      address: { city: 'Tunis', street: 'Les Berges du Lac 2' },
      location: { type: 'Point', coordinates: [10.26, 36.85] },
      rating: 4.9,
      capacity: 40,
    }
  },
  {
    email: 'heni@demo.com',
    password: 'Heni@2026',
    role: 'CLIENT',
    firstName: 'Heni',
    lastName: 'Active',
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    for (const acc of DEMO_ACCOUNTS) {
      const hash = await bcrypt.hash(acc.password, SALT_ROUNDS);
      const user = await User.findOneAndUpdate(
        { email: acc.email },
        {
          $set: {
            passwordHash: hash,
            role: acc.role,
            firstName: acc.firstName,
            lastName: acc.lastName,
            isVerified: true,
            isActive: true,
            authProvider: 'local',
          }
        },
        { upsert: true, new: true }
      );
      console.log(`[${acc.role}] ${acc.email} processed.`);

      if (acc.gym) {
        // 1. Create/Update Gym
        const gym = await Gym.findOneAndUpdate(
          { gymOwnerId: user._id },
          { $set: { ...acc.gym, gymOwnerId: user._id, isActive: true } },
          { upsert: true, new: true }
        );
        console.log(`   -> Gym "${gym.name}" ready.`);

        // 2. Create Services
        const serviceData = [
          { name: 'VIP Power Session', price: 45, duration: 90, type: 'individual', maxParticipants: 1 },
          { name: 'CrossFit Group', price: 25, duration: 60, type: 'group', maxParticipants: 12 },
          { name: 'Daily Access', price: 15, duration: 60, type: 'individual', maxParticipants: 10 }
        ];

        const services = [];
        for (const s of serviceData) {
          const service = await Service.findOneAndUpdate(
            { gymId: gym._id, name: s.name },
            { $set: { ...s, gymId: gym._id, isActive: true } },
            { upsert: true, new: true }
          );
          services.push(service);
        }

        // 3. Create slots for the next 7 days
        console.log('   -> Generating time slots...');
        const hours = [9, 12, 16, 19];
        for (let i = 0; i < 7; i++) {
          const date = new Date();
          date.setDate(date.getDate() + i);
          date.setHours(0, 0, 0, 0);

          for (const service of services) {
            for (const h of hours) {
              await TimeSlot.findOneAndUpdate(
                { serviceId: service._id, date, startTime: `${h}:00` },
                {
                  $set: {
                    gymId: gym._id,
                    serviceId: service._id,
                    date,
                    startTime: `${h}:00`,
                    endTime: `${h + 1}:00`,
                    availableSpots: service.maxParticipants,
                    bookedSpots: 0,
                    status: 'ACTIVE'
                  }
                },
                { upsert: true }
              );
            }
          }
        }

        // 4. Create some past bookings for the Dashboard (Owner)
        const client = await User.findOne({ email: 'heni@demo.com' });
        if (client) {
          console.log('   -> Creating mock bookings for dashboards...');
          const pastDate = new Date();
          pastDate.setDate(pastDate.getDate() - 2);
          pastDate.setHours(0, 0, 0, 0);

          const slot = await TimeSlot.findOne({ gymId: gym._id, date: pastDate });
          if (slot) {
            await Booking.findOneAndUpdate(
              { clientId: client._id, slotId: slot._id },
              {
                $set: {
                  clientId: client._id,
                  gymId: gym._id,
                  serviceId: slot.serviceId,
                  slotId: slot._id,
                  totalPrice: 25,
                  status: 'CONFIRMED',
                  paymentStatus: 'PAID',
                  createdAt: pastDate
                }
              },
              { upsert: true }
            );
          }

          // Upcoming booking
          const futureDate = new Date();
          futureDate.setDate(futureDate.getDate() + 2);
          futureDate.setHours(0, 0, 0, 0);
          const futureSlot = await TimeSlot.findOne({ gymId: gym._id, date: futureDate });
          if (futureSlot) {
            await Booking.findOneAndUpdate(
              { clientId: client._id, slotId: futureSlot._id },
              {
                $set: {
                  clientId: client._id,
                  gymId: gym._id,
                  serviceId: futureSlot.serviceId,
                  slotId: futureSlot._id,
                  totalPrice: 45,
                  status: 'CONFIRMED',
                  paymentStatus: 'PAID',
                  createdAt: new Date()
                }
              },
              { upsert: true }
            );
          }
        }
      }
    }

    console.log('\nSUCCESS: Demo ecosystem seeded perfectly.');
    process.exit(0);
  } catch (err) {
    console.error('SEED ERROR:', err);
    process.exit(1);
  }
}

seed();
