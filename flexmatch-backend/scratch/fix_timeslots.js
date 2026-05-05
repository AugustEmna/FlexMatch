const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const TimeSlot = require('../src/models/TimeSlot');

async function fix() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected.');

    const result = await TimeSlot.updateMany(
      {},
      { 
        $set: { 
          status: 'ACTIVE',
          bookedSpots: 0 
        } 
      }
    );
    console.log(`Updated ${result.modifiedCount} time slots.`);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

fix();
