const generateOTP = () => {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + (process.env.OTP_EXPIRES_IN || 300000));
  return { code, expiresAt };
};

module.exports = generateOTP;