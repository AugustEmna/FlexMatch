const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const User = require('../src/models/User');
const Gym = require('../src/models/Gym');
const Service = require('../src/models/Service');
const TimeSlot = require('../src/models/TimeSlot');
const Booking = require('../src/models/Booking');
const Payment = require('../src/models/Payment');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Populating Iron Dome with massive data for AI training...');

    const owner = await User.findOne({ email: 'owner@irondome.tn' });
    if (!owner) throw new Error('Owner not found');

    const gym = await Gym.findOne({ gymOwnerId: owner._id });
    if (!gym) throw new Error('Iron Dome gym not found');

    const services = await Service.find({ gymId: gym._id });
    if (services.length === 0) throw new Error('No services found for Iron Dome');

    // Athletes for bookings
    const clients = await User.find({ role: 'CLIENT' });

    console.log(`Found Gym: ${gym.name}. Generating 500 bookings...`);

    // Clear old iron dome bookings/payments to start fresh
    await Booking.deleteMany({ gymId: gym._id });
    await Payment.deleteMany({ gymId: gym._id });

    const totalToGenerate = 500;
    for (let i = 0; i < totalToGenerate; i++) {
      const athlete = clients[Math.floor(Math.random() * clients.length)];
      const service = services[Math.floor(Math.random() * services.length)];
      
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - Math.floor(Math.random() * 120)); // Last 4 months

      // Create a pattern for Peak Hours:
      // Morning peak: 7-10 AM (30% of bookings)
      // Evening peak: 5-8 PM (50% of bookings)
      // Rest: 20%
      let hour;
      const rand = Math.random();
      if (rand < 0.3) {
        hour = Math.floor(Math.random() * 3) + 7; // 7, 8, 9 AM
      } else if (rand < 0.8) {
        hour = Math.floor(Math.random() * 3) + 17; // 5, 6, 7 PM
      } else {
        hour = Math.floor(Math.random() * 10) + 10; // 10 AM - 8 PM (other)
      }

      const timeStr = `${hour.toString().padStart(2, '0')}:00`;
      const endTimeStr = `${(hour + 1).toString().padStart(2, '0')}:00`;

      // Use a consistent slot for each day/hour combo to avoid too many small slots, 
      // but for seeding, we can just create unique ones.
      const slot = await TimeSlot.create({
        gymId: gym._id,
        serviceId: service._id,
        date: pastDate,
        startTime: timeStr,
        endTime: endTimeStr,
        availableSpots: 20,
        bookedSpots: 1,
        status: 'ACTIVE'
      });

      const booking = await Booking.create({
        clientId: athlete._id,
        gymId: gym._id,
        serviceId: service._id,
        slotId: slot._id,
        totalPrice: service.price,
        status: 'COMPLETED',
        paymentStatus: 'PAID',
        createdAt: pastDate
      });

      await Payment.create({
        bookingId: booking._id,
        clientId: athlete._id,
        gymId: gym._id,
        amount: service.price,
        status: 'PAID',
        method: 'STRIPE',
        paidAt: pastDate,
        createdAt: pastDate
      });
    }

    // 2. Generate 10 active slots for TODAY to show "Capacity Now"
    console.log('Generating current slots for Today...');
    const today = new Date();
    for (let h = 8; h <= 20; h++) {
      const timeStr = `${h.toString().padStart(2, '0')}:00`;
      const endTimeStr = `${(h + 1).toString().padStart(2, '0')}:00`;
      
      await TimeSlot.create({
        gymId: gym._id,
        serviceId: services[0]._id,
        date: today,
        startTime: timeStr,
        endTime: endTimeStr,
        availableSpots: 20,
        bookedSpots: Math.floor(Math.random() * 15), // Random current bookings
        status: 'ACTIVE'
      });
    }

    console.log('SUCCESS: Iron Dome is now fully "trained" with 500 records and live today capacity.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
