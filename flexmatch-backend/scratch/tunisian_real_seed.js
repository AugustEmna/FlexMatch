const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');

const User = require('../src/models/User');
const Gym = require('../src/models/Gym');
const Service = require('../src/models/Service');
const TimeSlot = require('../src/models/TimeSlot');
const Booking = require('../src/models/Booking');
const Payment = require('../src/models/Payment');

const FIRST_NAMES = ["Youssef", "Mariem", "Ahmed", "Sarah", "Mohamed", "Amine", "Sami", "Leila", "Anis", "Fatma", "Khaled", "Ines", "Omar", "Zied", "Nour", "Mehdi", "Hela", "Firas", "Salma", "Walid"];
const LAST_NAMES = ["Trabelsi", "Ben Ammar", "Mansouri", "Dridi", "Ayari", "Khlifi", "Hammami", "Gharbi", "Jendoubi", "Bouaziz", "Cherif", "Abidi", "Zouari", "Selmi", "Mejri"];

const GYM_NAMES = ["Carthage Fitness", "El Mourouj Gym", "La Marsa Box", "Bardo Power", "Sousse Elite", "Sfax Iron", "Bizerta Warrior", "Nabeul Flow", "Lac 2 Performance", "Avenue Habib Bourguiba Gym"];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Starting Tunisian Real Seed...');

    // 1. Clear existing ghost data but keep VIPs
    await User.deleteMany({ email: /ghost.*@demo.tn/ });
    // Keep VIPs: moetaz@flexmatchapp.com, owner@irondome.tn, heni@demo.com
    
    // 2. Create 20 Real Tunisian Athletes
    console.log('Creating 20 Tunisian Athletes...');
    const athletes = [];
    for (let i = 0; i < 20; i++) {
      const fName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const email = `${fName.toLowerCase()}.${lName.toLowerCase().replace(' ', '')}${i}@gmail.com`;
      const phone = `+216 ${[2, 5, 9][Math.floor(Math.random() * 3)]}${Math.floor(1000000 + Math.random() * 8999999)}`;
      
      const user = await User.findOneAndUpdate(
        { email },
        { 
          $set: { 
            firstName: fName, 
            lastName: lName, 
            role: 'CLIENT', 
            isVerified: true, 
            phoneNumber: phone,
            authProvider: 'local',
            createdAt: new Date(Date.now() - Math.floor(Math.random() * 180 * 24 * 60 * 60 * 1000)) // Joined in last 6 months
          } 
        },
        { upsert: true, new: true }
      );
      athletes.push(user);
    }

    // 3. Setup 10 Diverse Gyms with Owners
    console.log('Setting up 10 Real Tunisian Gym Owners & Gyms...');
    const gyms = [];
    for (let i = 0; i < 10; i++) {
      const fName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const email = `owner.${GYM_NAMES[i].toLowerCase().replace(' ', '')}@flexmatch.tn`;
      
      const owner = await User.findOneAndUpdate(
        { email },
        { $set: { firstName: fName, lastName: lName, role: 'GYM_OWNER', isVerified: true } },
        { upsert: true, new: true }
      );

      const gym = await Gym.findOneAndUpdate(
        { gymOwnerId: owner._id },
        { 
          $set: { 
            name: GYM_NAMES[i], 
            address: { city: 'Tunis', street: 'Rue de la Liberté' },
            location: { type: 'Point', coordinates: [10.1 + (Math.random() * 0.2), 36.7 + (Math.random() * 0.2)] },
            isActive: true,
            rating: (Math.random() * 1 + 4).toFixed(1)
          } 
        },
        { upsert: true, new: true }
      );
      gyms.push(gym);

      // Add services to each gym
      const s1 = await Service.findOneAndUpdate({ gymId: gym._id, name: 'Standard Day Pass' }, { $set: { price: 15 + (i * 2), duration: 60, type: 'individual', gymId: gym._id, isActive: true } }, { upsert: true, new: true });
      const s2 = await Service.findOneAndUpdate({ gymId: gym._id, name: 'Pro Session' }, { $set: { price: 35 + (i * 5), duration: 90, type: 'individual', gymId: gym._id, isActive: true } }, { upsert: true, new: true });
      gym.services = [s1, s2];
    }

    // 4. Generate 200 Real Bookings & Payments spread across all gyms
    console.log('Generating 200 Real Bookings & Payments...');
    for (let i = 0; i < 200; i++) {
      const athlete = athletes[Math.floor(Math.random() * athletes.length)];
      const gym = gyms[Math.floor(Math.random() * gyms.length)];
      const service = gym.services[Math.floor(Math.random() * gym.services.length)];
      
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - Math.floor(Math.random() * 90)); // Last 90 days
      
      // Dummy slot
      const slot = await TimeSlot.create({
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
        method: Math.random() > 0.3 ? 'STRIPE' : 'CASH',
        paidAt: pastDate,
        createdAt: pastDate
      });
    }

    console.log('SUCCESS: Tunisian Real Seed completed with 20 athletes, 10 gyms, and 200 bookings.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
