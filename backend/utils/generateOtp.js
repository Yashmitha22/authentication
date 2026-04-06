// Generate a random 6-digit OTP
export const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// OTP expiry time in minutes
export const OTP_EXPIRY_MINUTES = 5;

// OTP max attempts before lockout
export const OTP_MAX_ATTEMPTS = 5;

// Account lockout duration in minutes
export const ACCOUNT_LOCKOUT_MINUTES = 15;
