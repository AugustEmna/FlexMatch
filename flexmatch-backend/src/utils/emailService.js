const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: process.env.MAILTRAP_PORT,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

const sendOTPEmail = async (email, otp) => {
  await transporter.sendMail({
    from: `"FlexMatch" <${process.env.MAILTRAP_FROM}>`,
    to: email,
    subject: 'Your FlexMatch OTP Code',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 480px; margin: 0 auto; background: #0A0A0A; padding: 40px; border-radius: 12px; border: 1px solid #2E2E2E;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #E3000F; font-size: 28px; margin: 0;">FlexMatch</h1>
          <p style="color: #A0A0A0; margin-top: 8px;">AI-Powered Gym Management</p>
        </div>
        <div style="background: #1A1A1A; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <p style="color: #A0A0A0; margin: 0 0 16px 0;">Your verification code is:</p>
          <div style="font-size: 40px; font-weight: 800; letter-spacing: 12px; color: #FFFFFF;">
            ${otp}
          </div>
          <p style="color: #A0A0A0; font-size: 13px; margin: 16px 0 0 0;">
            This code expires in <strong style="color: #E3000F;">5 minutes</strong>
          </p>
        </div>
        <p style="color: #A0A0A0; font-size: 13px; text-align: center; margin: 0;">
          If you didn't request this code, you can safely ignore this email.
        </p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (email, otp) => {
  await transporter.sendMail({
    from: `"FlexMatch" <${process.env.MAILTRAP_FROM}>`,
    to: email,
    subject: 'FlexMatch Password Reset',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 480px; margin: 0 auto; background: #0A0A0A; padding: 40px; border-radius: 12px; border: 1px solid #2E2E2E;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #E3000F; font-size: 28px; margin: 0;">FlexMatch</h1>
          <p style="color: #A0A0A0; margin-top: 8px;">Password Reset Request</p>
        </div>
        <div style="background: #1A1A1A; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <p style="color: #A0A0A0; margin: 0 0 16px 0;">Your password reset code is:</p>
          <div style="font-size: 40px; font-weight: 800; letter-spacing: 12px; color: #FFFFFF;">
            ${otp}
          </div>
          <p style="color: #A0A0A0; font-size: 13px; margin: 16px 0 0 0;">
            This code expires in <strong style="color: #E3000F;">5 minutes</strong>
          </p>
        </div>
        <p style="color: #A0A0A0; font-size: 13px; text-align: center; margin: 0;">
          If you didn't request a password reset, please ignore this email.
        </p>
      </div>
    `,
  });
};

module.exports = { sendOTPEmail, sendPasswordResetEmail };