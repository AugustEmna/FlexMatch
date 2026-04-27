const axios = require('axios');
const logger = require('./logger');

/**
 * Sends an email using EmailJS REST API.
 * Requires EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, and EMAILJS_PRIVATE_KEY.
 */
const sendEmailJS = async (toEmail, templateParams) => {
  const {
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    EMAILJS_PUBLIC_KEY,
    EMAILJS_PRIVATE_KEY
  } = process.env;

  if (!EMAILJS_PUBLIC_KEY || !EMAILJS_PRIVATE_KEY) {
    logger.error('EmailJS keys are missing in environment variables');
    return;
  }

  try {
    const response = await axios.post('https://api.emailjs.com/api/v1.0/email/send', {
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      accessToken: EMAILJS_PRIVATE_KEY, // EmailJS uses 'accessToken' for the private key
      template_params: templateParams,
    });

    if (response.status === 200) {
      logger.info(`Email sent successfully to ${toEmail}`);
    }
  } catch (error) {
    logger.error({ 
      err: error.response?.data || error.message,
      email: toEmail 
    }, 'Failed to send email via EmailJS');
    // We don't throw here to avoid crashing the auth flow, but we log the error.
  }
};

const sendOTPEmail = async (email, otp) => {
  await sendEmailJS(email, {
    email: email,
    otp_code: otp,
    subject: 'Your FlexMatch OTP Code',
    type: 'verification'
  });
};

const sendPasswordResetEmail = async (email, otp) => {
  await sendEmailJS(email, {
    email: email,
    otp_code: otp,
    subject: 'FlexMatch Password Reset',
    type: 'reset'
  });
};

module.exports = { sendOTPEmail, sendPasswordResetEmail };