const crypto = require('crypto');

const generateOTP = () => {
  // Use crypto for an unbiased 6-digit OTP (0–999999, zero padded).
  const code = (crypto.randomInt(0, 1_000_000)).toString().padStart(6, '0');
  const ttlMs = parseInt(process.env.OTP_EXPIRES_IN, 10) || 300_000;
  const expiresAt = new Date(Date.now() + ttlMs);
  return { code, expiresAt };
};

module.exports = generateOTP;
