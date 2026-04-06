# Passwordless Authentication System - Backend

## Setup Instructions

### Prerequisites
- Node.js 16+ installed
- PostgreSQL 12+ installed and running
- npm or yarn package manager

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up PostgreSQL Database

Create a PostgreSQL database:
```sql
CREATE DATABASE authdb;
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and update values:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/authdb
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRY=7d
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

#### For Gmail SMTP:
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the generated 16-character password in `EMAIL_PASS`

### 4. Start the Server

Development mode with auto-reload:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### 1. Request OTP
**POST** `/auth/request-otp`

Request:
```json
{
  "email": "user@example.com"
}
```

Response:
```json
{
  "message": "OTP sent successfully. Check your email.",
  "email": "user@example.com"
}
```

**Rate Limit:** 3 requests per 10 minutes

---

### 2. Verify OTP
**POST** `/auth/verify-otp`

Request:
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

Response:
```json
{
  "message": "OTP verified successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "lastLogin": "2026-04-06T10:30:00Z"
  }
}
```

**Rate Limit:** 10 attempts per 5 minutes

**Security Features:**
- OTP expires in 5 minutes
- Account locks after 5 wrong attempts (15-minute lockout)
- All OTPs are hashed with bcrypt

---

### 3. Get Current User (Protected)
**GET** `/auth/me`

Headers:
```
Authorization: Bearer <JWT_TOKEN>
```

Response:
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "isVerified": true,
    "createdAt": "2026-04-06T10:00:00Z",
    "lastLogin": "2026-04-06T10:30:00Z"
  }
}
```

---

### 4. Logout (Protected)
**POST** `/auth/logout`

Headers:
```
Authorization: Bearer <JWT_TOKEN>
```

Response:
```json
{
  "message": "Logged out successfully. Clear your JWT token on the frontend."
}
```

---

### 5. Health Check
**GET** `/health`

Response:
```json
{
  "status": "OK",
  "timestamp": "2026-04-06T10:30:00Z"
}
```

## Database Schema

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  otp VARCHAR(255),
  otp_expiry TIMESTAMP,
  otp_attempts INTEGER DEFAULT 0,
  account_locked_until TIMESTAMP,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);
```

## Security Features Implemented

✓ **OTP Security**
  - 6-digit random OTP generation
  - OTP hashed with bcryptjs before storage
  - 5-minute expiration
  - Rate limited (3 requests per 10 minutes)

✓ **Account Protection**
  - Account lockout after 5 wrong OTP attempts
  - 15-minute lockout duration
  - Automatic unlock after lockout period

✓ **Authentication**
  - JWT token-based authentication
  - 7-day token expiration
  - Token verification middleware
  - Bearer token validation

✓ **API Security**
  - Helmet.js for HTTP security headers
  - CORS protection
  - Rate limiting on auth endpoints
  - Input validation and email format verification

✓ **Data Protection**
  - Environment variables for sensitive data
  - No plain text storage of OTP
  - Secure password hashing with bcryptjs

## Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication failures)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Testing with cURL

### Request OTP
```bash
curl -X POST http://localhost:5000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

### Verify OTP
```bash
curl -X POST http://localhost:5000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","otp":"123456"}'
```

### Get User Info (replace TOKEN with actual JWT)
```bash
curl -X GET http://localhost:5000/auth/me \
  -H "Authorization: Bearer TOKEN"
```

## Troubleshooting

**Database Connection Error:**
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env file
- Verify database exists

**Email Not Sending:**
- Check EMAIL_USER and EMAIL_PASS in .env
- Verify Gmail App Password is correct
- Check email configuration for firewalls

**Port Already in Use:**
```bash
# Change PORT in .env or
# Kill process using the port (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

## Next Steps

After backend is running:
1. Build the React frontend
2. Connect frontend to backend API
3. Deploy to AWS (see deployment guide)
