const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
require('dotenv').config({ path: './.env' });
const connectDB = require('./src/config/db');

const testUsers = [
  { email: 'gymowner1@flexmatch.tn', password: 'GymOwner123!', role: 'GYM_OWNER', firstName: 'Salma', lastName: 'Zouari' },
  { email: 'client1@flexmatch.tn', password: 'Client123!', role: 'CLIENT', firstName: 'Dorra', lastName: 'Hamdi' },
];

async function createTestUsers() {
  try {
    await connectDB();
    console.log('Creating test users with proper password hashes...\n');

    for (const userData of testUsers) {
      const existing = await User.findOne({ email: userData.email });

      const passwordHash = await bcrypt.hash(userData.password, 12);

      if (existing) {
        existing.passwordHash = passwordHash;
        existing.isVerified = true;
        existing.isActive = true;
        await existing.save();
        console.log(`✅ Updated: ${userData.email}`);
      } else {
        await User.create({
          ...userData,
          passwordHash,
          isVerified: true,
          isActive: true,
        });
        console.log(`✅ Created: ${userData.email}`);
      }
    }

    console.log('\n✅ Test users ready!\n');
    console.log('Test Credentials:');
    console.log('================');
    console.log('Gym Owner:');
    console.log('  Email: gymowner1@flexmatch.tn');
    console.log('  Password: GymOwner123!\n');
    console.log('Client:');
    console.log('  Email: client1@flexmatch.tn');
    console.log('  Password: Client123!\n');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createTestUsers();
