const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

const createAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const hashedPassword = await bcrypt.hash('admin123456', 12);

  await mongoose.connection.collection('users').updateOne(
    { email: 'admin@flexmatch.tn' },
    {
      $set: {
        passwordHash: hashedPassword,
        role: 'ADMIN',
        isVerified: true,
        isActive: true,
        firstName: 'Super',
        lastName: 'Admin',
      }
    }
  );

  console.log('✅ Admin updated successfully');
  process.exit(0);
};

createAdmin().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});