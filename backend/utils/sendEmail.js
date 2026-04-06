import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter - configure based on your email provider
const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// For production, use AWS SES:
// import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
// const sesClient = new SESClient({ region: process.env.AWS_REGION });

export const sendOtpEmail = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your OTP for Passwordless Authentication',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; background-color: #f4f4f4; }
            .container { max-width: 500px; margin: 50px auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header { text-align: center; margin-bottom: 30px; }
            .header h1 { color: #333; margin: 0; }
            .otp-box { background: #f0f0f0; border: 2px solid #007bff; padding: 20px; border-radius: 8px; text-align: center; margin: 30px 0; }
            .otp-box .otp { font-size: 36px; font-weight: bold; color: #007bff; letter-spacing: 5px; }
            .message { color: #666; font-size: 14px; text-align: center; }
            .footer { color: #999; font-size: 12px; text-align: center; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Your OTP</h1>
            </div>
            <p class="message">We received a request to log into your account. Use the OTP below to verify your identity.</p>
            <div class="otp-box">
              <div class="otp">${otp}</div>
            </div>
            <p class="message">This OTP is valid for <strong>5 minutes</strong> only.</p>
            <p class="message">If you didn't request this, please ignore this email.</p>
            <div class="footer">
              <p>&copy; 2026 Passwordless Auth System. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✓ OTP sent to ${email}`);
    return true;
  } catch (err) {
    console.error('Error sending email:', err);
    throw err;
  }
};

// For production AWS SES implementation:
// export const sendOtpEmailAWS = async (email, otp) => {
//   const params = {
//     Source: process.env.EMAIL_USER,
//     Destination: { ToAddresses: [email] },
//     Message: {
//       Subject: { Data: 'Your OTP for Passwordless Authentication' },
//       Body: { Html: { Data: htmlContent } }
//     }
//   };
//   const command = new SendEmailCommand(params);
//   await sesClient.send(command);
// };
