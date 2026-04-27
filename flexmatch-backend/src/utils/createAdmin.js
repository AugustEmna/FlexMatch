const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const requireEnv = (name) => {
  const v = process.env[name];
  if (!v) {
    console.error(`❌ Missing required env var: ${name}`);
    process.exit(1);
  }
  return v;
};

(async () => {
  const mongoUri = requireEnv('MONGO_URI');
  const adminEmail = requireEnv('ADMIN_EMAIL').toLowerCase();
  const adminPassword = requireEnv('ADMIN_PASSWORD');

  if (adminPassword.length < 12) {
    console.error('❌ ADMIN_PASSWORD must be at least 12 characters.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    await mongoose.connection.collection('users').updateOne(
      { email: adminEmail },
      {
        $set: {
          passwordHash,
          role: 'ADMIN',
          isVerified: true,
          isActive: true,
          authProvider: 'local',
          mustChangePassword: true,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          email: adminEmail,
          firstName: 'Super',
          lastName: 'Admin',
          tokenVersion: 0,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    console.log(`✅ Admin upserted for ${adminEmail}. They must change their password on first login.`);
  } catch (err) {
    console.error('❌ Error creating admin:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
})();
