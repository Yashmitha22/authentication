import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import pool from '../db/index.js';
import { generateOtp, OTP_EXPIRY_MINUTES, OTP_MAX_ATTEMPTS, ACCOUNT_LOCKOUT_MINUTES } from '../utils/generateOtp.js';
import { sendOtpEmail } from '../utils/sendEmail.js';

dotenv.config();

// Validate email format
const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Request OTP
export const requestOtp = async (req, res) => {
  try {
    const { email } = req.body;

    // Validation
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const client = await pool.connect();
    try {
      // Check if user exists, if not create them
      const userQuery = 'SELECT * FROM users WHERE email = $1';
      const userResult = await client.query(userQuery, [email]);
      let user = userResult.rows[0];

      if (!user) {
        const createUserQuery = `
          INSERT INTO users (email, is_verified) VALUES ($1, false)
          RETURNING id, email, otp_attempts, account_locked_until
        `;
        const createUserResult = await client.query(createUserQuery, [email]);
        user = createUserResult.rows[0];
      }

      // Check if account is locked
      if (user.account_locked_until) {
        const now = new Date();
        if (now < new Date(user.account_locked_until)) {
          const lockoutTimeRemaining = Math.ceil(
            (new Date(user.account_locked_until) - now) / 1000 / 60
          );
          return res.status(429).json({
            error: `Account is locked. Try again in ${lockoutTimeRemaining} minutes.`,
          });
        }
      }

      // Generate OTP
      const otp = generateOtp();
      const hashedOtp = await bcryptjs.hash(otp, 10);

      // Set OTP expiry to 5 minutes from now
      const otpExpiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

      // Update user with OTP
      const updateQuery = `
        UPDATE users 
        SET otp = $1, otp_expiry = $2, otp_attempts = 0
        WHERE email = $3
        RETURNING id, email
      `;
      await client.query(updateQuery, [hashedOtp, otpExpiry, email]);

      // Send OTP via email
      await sendOtpEmail(email, otp);

      return res.status(200).json({
        message: 'OTP sent successfully. Check your email.',
        email: email,
      });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Error in requestOtp:', err);
    return res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
  }
};

// Verify OTP
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Validation
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    if (!otp || otp.length !== 6 || !/^\d+$/.test(otp)) {
      return res.status(400).json({ error: 'OTP must be a 6-digit number' });
    }

    const client = await pool.connect();
    try {
      // Fetch user
      const userQuery = 'SELECT * FROM users WHERE email = $1';
      const userResult = await client.query(userQuery, [email]);

      if (userResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      const user = userResult.rows[0];

      // Check if account is locked
      if (user.account_locked_until) {
        const now = new Date();
        if (now < new Date(user.account_locked_until)) {
          const lockoutTimeRemaining = Math.ceil(
            (new Date(user.account_locked_until) - now) / 1000 / 60
          );
          return res.status(429).json({
            error: `Account is locked. Try again in ${lockoutTimeRemaining} minutes.`,
          });
        } else {
          // Unlock the account
          const unlockQuery = `
            UPDATE users 
            SET account_locked_until = NULL, otp_attempts = 0
            WHERE email = $1
          `;
          await client.query(unlockQuery, [email]);
        }
      }

      // Check if OTP exists
      if (!user.otp || !user.otp_expiry) {
        return res.status(400).json({ error: 'No OTP found. Request a new one.' });
      }

      // Check if OTP is expired
      const now = new Date();
      if (now > new Date(user.otp_expiry)) {
        return res.status(400).json({ error: 'OTP has expired. Request a new one.' });
      }

      // Verify OTP
      const otpMatch = await bcryptjs.compare(otp, user.otp);

      if (!otpMatch) {
        // Increment OTP attempts
        const newAttempts = user.otp_attempts + 1;

        if (newAttempts >= OTP_MAX_ATTEMPTS) {
          // Lock account for 15 minutes
          const lockUntil = new Date(Date.now() + ACCOUNT_LOCKOUT_MINUTES * 60 * 1000);
          const lockQuery = `
            UPDATE users 
            SET otp_attempts = $1, account_locked_until = $2
            WHERE email = $3
          `;
          await client.query(lockQuery, [newAttempts, lockUntil, email]);

          return res.status(429).json({
            error: 'Too many incorrect attempts. Account locked for 15 minutes.',
          });
        } else {
          const updateAttemptsQuery = `
            UPDATE users 
            SET otp_attempts = $1
            WHERE email = $2
          `;
          await client.query(updateAttemptsQuery, [newAttempts, email]);

          return res.status(400).json({
            error: `Incorrect OTP. ${OTP_MAX_ATTEMPTS - newAttempts} attempts remaining.`,
          });
        }
      }

      // OTP is correct - Clear OTP, mark as verified, update last_login
      const updateQuery = `
        UPDATE users 
        SET otp = NULL, otp_expiry = NULL, otp_attempts = 0, is_verified = true, last_login = NOW()
        WHERE email = $1
        RETURNING id, email, last_login
      `;
      const updateResult = await client.query(updateQuery, [email]);
      const updatedUser = updateResult.rows[0];

      // Generate JWT token
      const token = jwt.sign(
        { id: updatedUser.id, email: updatedUser.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRY || '7d' }
      );

      return res.status(200).json({
        message: 'OTP verified successfully',
        token,
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          lastLogin: updatedUser.last_login,
        },
      });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Error in verifyOtp:', err);
    return res.status(500).json({ error: 'OTP verification failed. Please try again.' });
  }
};

// Get current user (protected route)
export const getMe = async (req, res) => {
  try {
    const userId = req.user.id;

    const client = await pool.connect();
    try {
      const query = `
        SELECT id, email, is_verified, created_at, last_login 
        FROM users 
        WHERE id = $1
      `;
      const result = await client.query(query, [userId]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      const user = result.rows[0];
      return res.status(200).json({
        user: {
          id: user.id,
          email: user.email,
          isVerified: user.is_verified,
          createdAt: user.created_at,
          lastLogin: user.last_login,
        },
      });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Error in getMe:', err);
    return res.status(500).json({ error: 'Failed to retrieve user information' });
  }
};

// Logout (frontend will handle clearing JWT)
export const logout = (req, res) => {
  return res.status(200).json({
    message: 'Logged out successfully. Clear your JWT token on the frontend.',
  });
};
