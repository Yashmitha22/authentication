# 🚀 Quick Start Guide

Get the **Passwordless Authentication System** running in 5 minutes!

---

## Step 1: Prerequisites Check ✅

```bash
# Check Node.js (should be 16+)
node -v

# Check npm
npm -v

# Check PostgreSQL
psql --version
```

If any are missing:
- **Node.js**: https://nodejs.org/
- **PostgreSQL**: https://www.postgresql.org/download/

---

## Step 2: Start PostgreSQL Database

### macOS (using Homebrew)
```bash
brew services start postgresql
createdb authdb
```

### Windows
```bash
# Using pgAdmin or psql
createdb authdb
```

### Linux
```bash
sudo service postgresql start
sudo -u postgres createdb authdb
```

---

## Step 3: Setup Backend (Terminal 1)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env (set your email credentials)
# Update: EMAIL_USER and EMAIL_PASS for Gmail SMTP
```

**Edit `.env` file:**
```env
PORT=5000
DATABASE_URL=postgresql://localhost:5432/authdb
JWT_SECRET=your_super_secret_key_12345
JWT_EXPIRY=7d
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

**Get Gmail App Password:**
1. Go to https://myaccount.google.com/apppasswords
2. Select: Mail → Windows Computer (or your device)
3. Copy the 16-character password
4. Paste into `EMAIL_PASS` in `.env`

**Start Backend:**
```bash
npm run dev
```

✅ You should see:
```
✓ Database connected successfully
✓ Database tables initialized successfully
✓ Server running on http://localhost:5000
```

---

## Step 4: Setup Frontend (Terminal 2)

```bash
# New terminal window
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

✅ You should see:
```
  VITE v5.x.x  ready in XXX ms

  ➜  Local:   http://localhost:3000/
```

---

## Step 5: Test the App 🎉

1. **Open in Browser**
   - Go to: http://localhost:3000

2. **Create Account**
   - Enter your email: `test@example.com`
   - Click: "Send OTP"
   - Check your email for OTP

3. **Verify OTP**
   - Copy OTP from email
   - Paste or type into 6-digit boxes
   - Click: "Verify OTP"

4. **View Dashboard**
   - See your email
   - See your masked user ID
   - Click: "Logout"

5. **Login Again**
   - You can now login anytime with your email
   - Get new OTP each time

---

## 🔧 Troubleshooting Quick Fixes

### ❌ "Database connection refused"
```bash
# Make sure PostgreSQL is running
# macOS
brew services list | grep postgres

# Windows - check PostgreSQL service in Services

# Create database if it doesn't exist
createdb authdb
```

### ❌ "Port 5000 already in use"
```bash
# macOS/Linux
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### ❌ "OTP not arriving in email"
- Check spam folder
- Verify EMAIL_USER and EMAIL_PASS in `.env`
- Make sure you used the 16-character App Password (not Gmail password)
- Check backend logs: `npm run dev` output

### ❌ "Frontend can't reach backend"
- Confirm backend is running on port 5000
- Check browser console (F12 → Console tab)
- Try: http://localhost:5000/health in browser

### ❌ "Tailwind CSS not styling"
```bash
cd frontend
npm install
npm run dev  # Restart to rebuild CSS
```

---

## 📊 What's Happening

```
You (@localhost:3000)
    ↓
   Enter email
    ↓
Request OTP → Backend (@localhost:5000)
    ↓
Backend generates OTP, hashes it, saves to database
    ↓
Backend sends plain OTP to your email via Gmail SMTP
    ↓
You receive email with OTP
    ↓
You enter OTP
    ↓
Backend verifies OTP against hashed value
    ↓
Backend issues JWT token
    ↓
You see Dashboard with your info
```

---

## 🎯 Next Steps

### Option A: Deploy to AWS
See **[AWS_DEPLOYMENT.md](../AWS_DEPLOYMENT.md)** for step-by-step instructions

### Option B: Customize & Extend
- Modify colors in `frontend/tailwind.config.js`
- Add more fields in `backend/db/index.js`
- Customize email template in `backend/utils/sendEmail.js`

### Option C: Add More Features
- Google OAuth integration
- Social login
- 2FA (Two-Factor Authentication)
- Admin dashboard
- User profile page

---

## 📁 Project Files Location

After setup, your folder structure looks like:

```
authentication/
├── backend/
│   ├── node_modules/        ← Created after npm install
│   ├── .env                 ← Your config (DO NOT commit)
│   ├── server.js            ← Main backend file
│   └── ...
│
├── frontend/
│   ├── node_modules/        ← Created after npm install
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Landing.jsx  ← Email page
│   │   │   ├── Verify.jsx   ← OTP page
│   │   │   └── Dashboard.jsx ← Logged-in page
│   │   └── ...
│   └── ...
│
└── README.md
```

---

## 💡 Tips & Tricks

### Auto-reload on changes
- **Backend**: Already setup with `nodemon` (automatic restart)
- **Frontend**: Vite auto-reloads on save

### Keep frontend running
Leave `npm run dev` running. Changes appear instantly.

### Check backend logs
Look at Terminal 1 to see all API requests and errors.

### Test with multiple emails
- Use Gmail alias: `yourname+test1@gmail.com`, `yourname+test2@gmail.com`
- Each works as different account
- All send to same inbox

### Clear all data and reset
```bash
# Drop database
dropdb authdb

# Recreate database
createdb authdb

# Backend will auto-create tables on restart
```

---

## 📱 Mobile Testing

Frontend is fully mobile responsive. Test on mobile:

**iOS:**
- Use simulator: Xcode → Simulator
- Or use your actual iPhone on same WiFi
- Get your computer IP: `ipconfig` (Windows) or `ifconfig` (macOS)
- Visit: `http://<YOUR_IP>:3000`

**Android:**
- Use Android Emulator
- Or use physical device on same WiFi
- Visit: `http://<YOUR_IP>:3000`

---

## 🔒 Security Checklist

- [x] OTP is hashed (never stored plain)
- [x] JWT expires in 7 days
- [x] Account locks after 5 wrong OTPs
- [x] Rate limiting on API endpoints
- [x] Environment variables protected
- [x] HTTPS ready (for production)
- [x] SQL injection protected (parameterized queries)
- [x] XSS protected (React escapes by default)

---

## ⏱️ Common Time Limits

| Feature | Duration |
|---------|----------|
| OTP Valid | 5 minutes |
| Account Locked | 15 minutes |
| JWT Token | 7 days |
| Rate Limit OTP | 3 per 10 minutes |
| Rate Limit Verify | 10 per 5 minutes |

---

## 🎓 Learn & Explore

### Backend Code
- `server.js` - Express server setup
- `controllers/authController.js` - Business logic
- `middleware/authMiddleware.js` - JWT verification
- `utils/sendEmail.js` - Email configuration

### Frontend Code
- `pages/Landing.jsx` - Email input page
- `pages/Verify.jsx` - OTP verification page
- `pages/Dashboard.jsx` - User dashboard
- `components/OtpInput.jsx` - Custom OTP component
- `api/axios.js` - API client setup

### Database
- `backend/db/index.js` - PostgreSQL connection
- Schema: 8 fields in users table

---

## 🚨 Emergency Help

**Backend won't start?**
```bash
# Check all logs
cd backend && npm run dev

# If stuck, kill all Node processes
killall node  # macOS/Linux
taskkill /F /IM node.exe  # Windows
```

**Frontend won't load?**
```bash
# Hard refresh browser
Ctrl + Shift + R  # Windows/Linux
Cmd + Shift + R   # macOS

# Or clear cache
Open DevTools → Application → Clear Storage → Clear site data
```

**Database corrupted?**
```bash
# Nuclear option - reset everything
dropdb authdb
createdb authdb
# Restart backend - it will recreate tables
```

---

## 📚 Documentation

For more details:
- **Backend**: See `backend/README.md`
- **Frontend**: See `frontend/README.md`
- **AWS Deployment**: See `AWS_DEPLOYMENT.md`
- **Main README**: See `README.md`

---

## 🎉 You're All Set!

You now have a working passwordless authentication system!

**What you have:**
✅ User registration via email
✅ Secure OTP verification
✅ JWT-based authentication
✅ Beautiful responsive UI
✅ Production-ready backend
✅ Database with all tables

**What's next:**
→ Test thoroughly
→ Deploy to AWS (optional)
→ Add more features
→ Share with the world!

---

## 📞 Quick Commands Reference

```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm install
npm run dev

# Build for production
npm run build

# Kill process on port
lsof -ti:5000 | xargs kill -9  # Backend
lsof -ti:3000 | xargs kill -9  # Frontend

# Reset database
dropdb authdb && createdb authdb
```

---

Happy authenticating! 🔐✨

Need help? Check the detailed documentation files or reach out!
