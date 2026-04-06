# Passwordless Authentication System 🔐

A complete full-stack web application for user authentication using **Email + OTP** (no password required). Built with modern technologies and ready for production deployment on AWS.

## 🎯 Features

✅ **Passwordless Authentication**
- Register and login with just email
- Secure 6-digit OTP via email
- 5-minute OTP expiration
- Account lockout after 5 wrong attempts

✅ **Security First**
- OTP hashed with bcryptjs
- JWT token-based authentication
- HTTPS/SSL support
- Rate limiting on all auth endpoints
- Helmet.js security headers
- CORS protection

✅ **Full-Stack Implementation**
- React frontend with Tailwind CSS
- Node.js/Express backend
- PostgreSQL database
- AWS deployment ready

✅ **Professional UI/UX**
- Beautiful, responsive design
- Mobile-first approach
- Loading spinners and error handling
- 6-digit OTP input with auto-focus
- 5-minute countdown timer
- Real-time validation

✅ **Production Ready**
- Docker support (optional)
- Comprehensive logging
- Error handling
- Database backups
- AWS SES email integration

---

## 📊 Architecture

```
Frontend (React)          Backend (Node.js)         Database (PostgreSQL)
    ↓                           ↓                           ↓
http://localhost:3000  ←→  http://localhost:5000  ←→  postgresql://...
    ↓                           ↓                           ↓
  React Router          Express.js + JWT           AWS RDS (Production)
  Tailwind CSS          Rate Limiting              UUID Primary Keys
  Axios API             Email Sending              Encrypted Passwords
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ 
- PostgreSQL 12+
- npm or yarn
- Git

### 1. Clone & Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your settings
# DATABASE_URL, JWT_SECRET, EMAIL_USER, EMAIL_PASS
```

### 2. Setup Database

```bash
# Create PostgreSQL database
createdb authdb

# Tables are auto-created on first server start
```

### 3. Start Backend

```bash
npm run dev
# Backend running on http://localhost:5000
```

### 4. Setup Frontend

```bash
# In new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# Frontend running on http://localhost:3000
```

### 5. Test Authentication Flow

1. Open http://localhost:3000
2. Enter your email
3. Click "Send OTP"
4. Check your email for OTP
5. Enter OTP and verify
6. View dashboard
7. Click logout

---

## 📁 Project Structure

```
authentication/
├── backend/                    # Node.js/Express Backend
│   ├── server.js              # Main server
│   ├── package.json           # Dependencies
│   ├── .env.example           # Environment template
│   ├── db/
│   │   └── index.js           # PostgreSQL connection
│   ├── controllers/
│   │   └── authController.js  # Business logic
│   ├── routes/
│   │   └── auth.js            # API routes
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT verification
│   ├── utils/
│   │   ├── generateOtp.js     # OTP generation
│   │   └── sendEmail.js       # Email sending
│   └── README.md              # Backend setup
│
├── frontend/                   # React Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Landing.jsx    # Email input
│   │   │   ├── Verify.jsx     # OTP verification
│   │   │   └── Dashboard.jsx  # User dashboard
│   │   ├── components/
│   │   │   ├── OtpInput.jsx   # 6-digit input
│   │   │   └── ProtectedRoute.jsx
│   │   ├── api/
│   │   │   └── axios.js       # API client
│   │   ├── App.jsx            # Main app
│   │   └── main.jsx           # Entry point
│   ├── index.html             # HTML template
│   ├── vite.config.js         # Vite config
│   ├── tailwind.config.js     # Tailwind config
│   ├── package.json           # Dependencies
│   └── README.md              # Frontend setup
│
├── AWS_DEPLOYMENT.md          # AWS deployment guide
└── README.md                  # This file
```

---

## 🔌 API Endpoints

### Public Endpoints

**POST /auth/request-otp**
```json
Request: { "email": "user@example.com" }
Response: { "message": "OTP sent successfully", "email": "user@example.com" }
Rate Limit: 3 requests per 10 minutes
```

**POST /auth/verify-otp**
```json
Request: { "email": "user@example.com", "otp": "123456" }
Response: { "token": "JWT...", "user": { "id": "...", "email": "..." } }
Rate Limit: 10 attempts per 5 minutes
```

### Protected Endpoints (Require JWT)

**GET /auth/me**
```
Headers: Authorization: Bearer <JWT>
Response: { "user": { "id", "email", "isVerified", "createdAt", "lastLogin" } }
```

**POST /auth/logout**
```
Headers: Authorization: Bearer <JWT>
Response: { "message": "Logged out successfully" }
```

**GET /health**
```
Response: { "status": "OK", "timestamp": "2026-04-06..." }
```

---

## 🔐 Environment Variables

### Backend (.env)

```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/authdb
JWT_SECRET=your_super_secret_key_change_in_production
JWT_EXPIRY=7d
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### Frontend (.env, optional)

```env
VITE_API_URL=http://localhost:5000
```

---

## 📧 Email Configuration

### Using Gmail SMTP

1. Enable 2-Factor Authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use 16-character password in `EMAIL_PASS`

### Using AWS SES (Production)

1. Verify email in SES console
2. Request production access
3. Update `sendEmail.js` to use AWS SDK
4. Set `EMAIL_USER` to verified email

---

## 🗄️ Database Schema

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

---

## 🛡️ Security Features

| Feature | Implementation |
|---------|-----------------|
| OTP Storage | Bcryptjs hashing |
| OTP Expiry | 5 minutes |
| Account Lockout | 15 minutes after 5 wrong attempts |
| JWT Expiry | 7 days |
| Password Hashing | Bcryptjs (10 rounds) |
| Rate Limiting | Express-rate-limit |
| CORS Protection | Configurable origins |
| Security Headers | Helmet.js |
| Email Validation | RFC 5322 regex |
| Environment Variables | Dotenv protection |

---

## 📱 Tech Stack

### Frontend
- **React 18** - UI library
- **React Router 6** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Vite** - Build tool

### Backend
- **Node.js** - Runtime
- **Express 4** - Framework
- **PostgreSQL** - Database
- **JWT** - Authentication
- **Bcryptjs** - Password hashing
- **Nodemailer** - Email sending
- **Helmet** - Security headers
- **Express-rate-limit** - Rate limiting
- **CORS** - Cross-origin support

### Infrastructure
- **AWS EC2** - Backend hosting
- **AWS RDS** - Database hosting
- **AWS S3** - Frontend storage
- **AWS CloudFront** - CDN
- **AWS Route 53** - DNS
- **AWS SES** - Email service (production)

---

## 🚢 Deployment

### Local Development
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

### AWS Deployment

See **[AWS_DEPLOYMENT.md](./AWS_DEPLOYMENT.md)** for complete guide:

1. **Phase 1**: AWS Account setup
2. **Phase 2**: RDS PostgreSQL database
3. **Phase 3**: EC2 backend deployment
4. **Phase 4**: S3 + CloudFront frontend
5. **Phase 5**: Route 53 domain
6. **Phase 6**: AWS SES email
7. **Phase 7**: Monitoring with CloudWatch
8. **Phase 8**: Security hardening
9. **Phase 9**: Cost optimization
10. **Phase 10**: Troubleshooting

**Estimated AWS costs: ~$15-30/month** (Free tier + minimal usage)

---

## 📊 Flow Diagram

```
┌──────────────────────────────────────────────────────────┐
│                    Landing Page (/)                      │
│                  Enter Email → Send OTP                  │
│                   User clicks: Send OTP                  │
└────────────────────────┬─────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────┐
│            Backend: POST /auth/request-otp               │
│  ✓ Generate 6-digit OTP                                 │
│  ✓ Hash with bcryptjs                                   │
│  ✓ Store in database (5-min expiry)                     │
│  ✓ Send via email                                        │
│  ✓ Rate limit: 3/10min                                  │
└────────────────────────┬─────────────────────────────────┘
                         │
                         ▼ OTP sent to email
┌──────────────────────────────────────────────────────────┐
│                Verify OTP Page (/verify)                 │
│         Enter 6-digit OTP → Start 5-min timer            │
│              User enters OTP and clicks Verify           │
└────────────────────────┬─────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────┐
│             Backend: POST /auth/verify-otp               │
│  ✓ Fetch user from database                             │
│  ✓ Check OTP expiry                                      │
│  ✓ Compare with bcryptjs                                │
│  ✓ Track attempts (lock after 5)                        │
│  ✓ Issue JWT token on success                           │
│  ✓ Rate limit: 10/5min                                  │
└────────────────────────┬─────────────────────────────────┘
                         │
                         ▼ JWT Token
┌──────────────────────────────────────────────────────────┐
│               Dashboard Page (/dashboard)                │
│        Protected Route - Requires JWT Token              │
│  ✓ Show user email                                       │
│  ✓ Show masked user ID (XXXX-XXXX-{last4})             │
│  ✓ Show last login time                                 │
│  ✓ Logout button                                        │
└────────────────────────┬─────────────────────────────────┘
                         │
                         ▼ Logout
┌──────────────────────────────────────────────────────────┐
│  Backend: POST /auth/logout → Clear JWT                 │
│            Redirect to Landing Page (/)                 │
└──────────────────────────────────────────────────────────┘
```

---

## 🧪 Testing

### Manual Testing

1. **Register**
   - Enter: test@example.com
   - Check: Email received OTP
   - Enter: OTP from email
   - Result: Logged in, redirected to dashboard

2. **Wrong OTP**
   - Enter: Wrong OTP
   - Result: Error message, attempt counter
   - After 5 attempts: Account locked for 15 minutes

3. **Expired OTP**
   - Wait: 5+ minutes without entering OTP
   - Try: Enter OTP
   - Result: "OTP expired" error
   - Solution: Click "Resend OTP"

4. **Protected Route**
   - Clear: LocalStorage authToken
   - Goto: /dashboard
   - Result: Redirected to /

### Automated Testing (Optional)

```bash
# E2E tests with Cypress/Playwright
npm install -D cypress
npm run test:e2e

# Backend tests with Jest
npm install -D jest supertest
npm run test
```

---

## 📚 Documentation

- **[Backend README](./backend/README.md)** - Backend setup & API docs
- **[Frontend README](./frontend/README.md)** - Frontend setup & components
- **[AWS_DEPLOYMENT.md](./AWS_DEPLOYMENT.md)** - Complete AWS deployment guide

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📝 License

MIT License - feel free to use for personal and commercial projects

---

## 🆘 Troubleshooting

### Backend Issues

**Database Connection Error**
```bash
# Check PostgreSQL
psql -U postgres -d authdb

# Verify DATABASE_URL in .env
echo $DATABASE_URL
```

**Port 5000 already in use**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

**Email not sending**
- Check EMAIL_USER and EMAIL_PASS
- Verify Gmail App Password is correct
- Check firewall/network issues

### Frontend Issues

**API connection failed**
- Ensure backend is running on :5000
- Check VITE_API_URL in .env
- Open DevTools → Network tab

**Styling not loading**
```bash
# Rebuild Tailwind CSS
npm run build

# Clear cache
rm -rf node_modules && npm install
```

---

## 📞 Support

For issues and questions:
1. Check documentation files
2. Review error messages in console
3. Check GitHub issues
4. Contact: [your-email@example.com]

---

## 🎉 What's Included

✅ Complete backend with all endpoints
✅ Beautiful React frontend
✅ Database schema and setup
✅ Email integration (Gmail + AWS SES)
✅ JWT authentication
✅ Rate limiting
✅ Security headers
✅ AWS deployment guide
✅ Comprehensive documentation
✅ Production-ready code
✅ Error handling
✅ Loading states

---

## 🔄 Next Steps

1. **Clone/Download** the project
2. **Follow Quick Start** above
3. **Test locally** with sample email
4. **Deploy to AWS** using AWS_DEPLOYMENT.md
5. **Configure custom domain**
6. **Monitor with CloudWatch**
7. **Scale as needed**

---

## 📈 Roadmap

- [ ] Social login (Google, GitHub)
- [ ] Two-factor authentication
- [ ] Biometric authentication
- [ ] Mobile app (React Native)
- [ ] Admin dashboard
- [ ] Analytics
- [ ] Rate limiting per user
- [ ] Email templates customization

---

Made with ❤️ for secure authentication

**Happy coding! 🚀**
