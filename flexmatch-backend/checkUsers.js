const User = require('./src/models/User');
require('dotenv').config({ path: './.env' });
const connectDB = require('./src/config/db');

async function checkUsers() {
  try {
    await connectDB();
    console.log('Checking test users in database...\n');

    const gymOwner = await User.findOne({ email: 'gymowner1@flexmatch.tn' });
    const client = await User.findOne({ email: 'client1@flexmatch.tn' });

    if (gymOwner) {
      console.log('✅ Gym Owner Found:');
      console.log(`   Email: ${gymOwner.email}`);
      console.log(`   Verified: ${gymOwner.isVerified}`);
      console.log(`   Active: ${gymOwner.isActive}`);
      console.log(`   Role: ${gymOwner.role}`);
      console.log(`   Password Hash: ${gymOwner.passwordHash?.substring(0, 20)}...`);
    } else {
      console.log('❌ Gym Owner NOT found!');
    }

    if (client) {
      console.log('\n✅ Client Found:');
      console.log(`   Email: ${client.email}`);
      console.log(`   Verified: ${client.isVerified}`);
      console.log(`   Active: ${client.isActive}`);
      console.log(`   Role: ${client.role}`);
      console.log(`   Password Hash: ${client.passwordHash?.substring(0, 20)}...`);
    } else {
      console.log('\n❌ Client NOT found!');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkUsers();
