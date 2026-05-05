const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../src/models/User');
const Gym = require('../src/models/Gym');
const Service = require('../src/models/Service');
const TimeSlot = require('../src/models/TimeSlot');
const Booking = require('../src/models/Booking');
const Payment = require('../src/models/Payment');
const Notification = require('../src/models/Notification');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/flexmatch';
const SALT_ROUNDS = 12;

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('--- MASSIVE SEED STARTING ---');

    // 1. Ensure VIP Users exist
    const hash = await bcrypt.hash('FlexMatch@2026', SALT_ROUNDS); // Generic password for simplicity in mass seed
    const adminHash = await bcrypt.hash('FlexMatch@Admin2026', SALT_ROUNDS);
    const ownerHash = await bcrypt.hash('IronDome@2026', SALT_ROUNDS);
    const clientHash = await bcrypt.hash('Heni@2026', SALT_ROUNDS);

    const admin = await User.findOneAndUpdate({ email: 'moetaz@flexmatchapp.com' }, { $set: { passwordHash: adminHash, role: 'ADMIN', firstName: 'Moetaz', lastName: 'Admin', isVerified: true } }, { upsert: true, new: true });
    const owner = await User.findOneAndUpdate({ email: 'owner@irondome.tn' }, { $set: { passwordHash: ownerHash, role: 'GYM_OWNER', firstName: 'Ahmed', lastName: 'Owner', isVerified: true } }, { upsert: true, new: true });
    const client = await User.findOneAndUpdate({ email: 'heni@demo.com' }, { $set: { passwordHash: clientHash, role: 'CLIENT', firstName: 'Heni', lastName: 'Active', isVerified: true } }, { upsert: true, new: true });

    console.log('VIP Users verified.');

    // 2. Setup Iron Dome Gym
    const gym = await Gym.findOneAndUpdate(
      { gymOwnerId: owner._id },
      { 
        $set: { 
          name: 'Iron Dome Fitness', 
          description: 'High-performance training center.', 
          address: { city: 'Tunis', street: 'Lac 2' },
          location: { type: 'Point', coordinates: [10.26, 36.85] },
          capacity: 50,
          rating: 4.9
        } 
      },
      { upsert: true, new: true }
    );

    const services = [];
    const serviceSpecs = [
      { name: 'Elite PT', price: 80, duration: 60, type: 'individual' },
      { name: 'Group HIIT', price: 25, duration: 45, type: 'group' },
      { name: 'Daily Access', price: 15, duration: 60, type: 'individual' }
    ];
    for (const spec of serviceSpecs) {
      const s = await Service.findOneAndUpdate({ gymId: gym._id, name: spec.name }, { $set: { ...spec, gymId: gym._id, isActive: true } }, { upsert: true, new: true });
      services.push(s);
    }
    console.log('Iron Dome Gym & Services ready.');

    // 3. Generate Historical Data (Past 30 days)
    console.log('Generating 100 historical records for Iron Dome...');
    const now = new Date();
    
    // Create some ghost clients for mass data
    const ghostClients = [];
    for (let i = 0; i < 5; i++) {
      const g = await User.findOneAndUpdate(
        { email: `ghost${i}@demo.tn` },
        { $set: { firstName: `Ghost${i}`, lastName: 'User', role: 'CLIENT', isVerified: true } },
        { upsert: true, new: true }
      );
      ghostClients.push(g);
    }

    for (let i = 0; i < 60; i++) {
      const pastDate = new Date();
      pastDate.setDate(now.getDate() - Math.floor(Math.random() * 30));
      const service = services[Math.floor(Math.random() * services.length)];
      const clientUser = ghostClients[Math.floor(Math.random() * ghostClients.length)];

      // Create a dummy past slot to satisfy validation
      const pastSlot = await TimeSlot.create({
        gymId: gym._id,
        serviceId: service._id,
        date: pastDate,
        startTime: '10:00',
        endTime: '11:00',
        availableSpots: 10,
        bookedSpots: 1,
        status: 'ACTIVE'
      });

      const booking = await Booking.create({
        clientId: clientUser._id,
        gymId: gym._id,
        serviceId: service._id,
        slotId: pastSlot._id,
        totalPrice: service.price,
        status: 'COMPLETED',
        paymentStatus: 'PAID',
        createdAt: pastDate
      });

      await Payment.create({
        bookingId: booking._id,
        clientId: clientUser._id,
        gymId: gym._id,
        amount: service.price,
        status: 'PAID',
        method: Math.random() > 0.5 ? 'STRIPE' : 'CASH',
        paidAt: pastDate,
        createdAt: pastDate
      });
    }

    // 4. Future Bookings for Heni
    console.log('Generating future bookings for Heni...');
    const futureGyms = await Gym.find({ _id: { $ne: gym._id } }).limit(5);
    for (const fg of futureGyms) {
      const fService = await Service.findOne({ gymId: fg._id });
      if (!fService) continue;
      
      const futureDate = new Date();
      futureDate.setDate(now.getDate() + Math.floor(Math.random() * 7) + 1);
      
      const slot = await TimeSlot.findOneAndUpdate(
        { gymId: fg._id, date: { $gte: new Date(futureDate.setHours(0,0,0,0)) }, startTime: '10:00' },
        { $set: { status: 'ACTIVE', availableSpots: 10, bookedSpots: 1, gymId: fg._id, serviceId: fService._id, date: futureDate, startTime: '10:00' } },
        { upsert: true, new: true }
      );

      await Booking.create({
        clientId: client._id,
        gymId: fg._id,
        serviceId: fService._id,
        slotId: slot._id,
        totalPrice: fService.price,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        createdAt: now
      });
    }

    // 5. Notifications
    console.log('Sending unread notifications...');
    const recipients = [admin, owner, client];
    const types = ['BOOKING_CONFIRMED', 'NEW_BOOKING', 'PAYMENT_RECEIVED', 'SYSTEM'];
    
    for (const r of recipients) {
      for (let i = 0; i < 4; i++) {
        await Notification.create({
          recipientId: r._id,
          type: types[i],
          title: `Important Update ${i+1}`,
          message: `This is a demo notification to showcase the activity feed for ${r.role}.`,
          isRead: false
        });
      }
    }

    console.log('--- MASSIVE SEED COMPLETED ---');
    process.exit(0);
  } catch (err) {
    console.error('MASSIVE SEED ERROR:', err);
    process.exit(1);
  }
}

seed();
