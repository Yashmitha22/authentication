# Passwordless Authentication System - Frontend

## Setup Instructions

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager
- Backend running on http://localhost:5000

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

### 3. Build for Production
```bash
npm run build
```

This creates an optimized `dist` folder for deployment.

## Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Landing.jsx          # Email input page
│   │   ├── Verify.jsx           # OTP verification page
│   │   └── Dashboard.jsx        # User dashboard (protected)
│   │
│   ├── components/
│   │   ├── OtpInput.jsx         # 6-digit OTP input component
│   │   └── ProtectedRoute.jsx   # Route protection with JWT
│   │
│   ├── api/
│   │   └── axios.js             # API client with interceptors
│   │
│   ├── App.jsx                  # Main app with routing
│   ├── main.jsx                 # Entry point
│   └── index.css                # Tailwind CSS
│
├── public/                      # Static assets
├── index.html                   # HTML template
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # Tailwind configuration
├── postcss.config.js            # PostCSS configuration
└── package.json                 # Dependencies
```

## Pages

### 1. Landing Page (/)
- Enter email address
- Validate email format
- Request OTP button
- Shows success/error messages
- Auto-navigates to /verify on success

**Features:**
- Email validation
- Loading states
- Responsive design
- Error handling

### 2. OTP Verification Page (/verify)
- Shows email where OTP was sent
- 6 individual digit input boxes
- 5-minute countdown timer
- Resend OTP button (active after timer expires)
- Verify button
- Support for pasting full OTP

**Features:**
- Auto-focus between inputs
- Backspace navigation
- Paste support (6 digits)
- Countdown timer
- Resend functionality
- Lock attempts handling

### 3. Dashboard Page (/dashboard)
- Protected route (JWT required)
- Welcome message with user email
- User ID (masked as XXXX-XXXX-{last4})
- Copy full ID to clipboard
- Account creation date
- Last login timestamp
- Logout button
- Security tips

**Features:**
- Protected by ProtectedRoute
- Fetches user data from /auth/me
- Auto-redirect on token expiration
- Copy-to-clipboard functionality
- Beautiful user info cards

## Components

### OtpInput Component
```jsx
<OtpInput value={otp} onChange={setOtp} disabled={false} />
```

**Features:**
- 6 individual input fields
- Auto-focus on digit entry
- Backspace navigation
- Paste support (auto-fills all 6)
- Arrow key navigation
- Only accepts digits
- Responsive sizing

### ProtectedRoute Component
```jsx
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>
```

Checks for JWT token in localStorage:
- If present: renders component
- If missing: redirects to / (Landing)

## API Integration

### Axios Configuration (src/api/axios.js)

- Base URL: `http://localhost:5000`
- Auto-adds Authorization header with JWT token
- Handles 401 errors (token expiration)
- Auto-redirect on auth failure

### API Methods

```javascript
import { authAPI } from '../api/axios';

// Request OTP
authAPI.requestOtp(email)

// Verify OTP
authAPI.verifyOtp(email, otp)

// Get current user
authAPI.getMe()

// Logout
authAPI.logout()
```

## Local Storage

JWT token and user data are stored in localStorage:

```javascript
localStorage.getItem('authToken')           // JWT token
localStorage.getItem('user')                // User JSON object
localStorage.getItem('userEmail')           // Current email being verified
```

## Styling with Tailwind CSS

All components use Tailwind CSS for styling:
- Responsive design (mobile-first)
- Modern color scheme
- Smooth transitions
- Custom animations

Key features:
- `p-4`, `p-8` for padding
- `flex`, `grid` for layouts
- `bg-blue-600`, `hover:bg-blue-700` for colors
- `rounded-lg` for border radius
- `shadow-xl` for shadows
- `text-center`, `text-gray-900` for typography

## Error Handling

All pages handle errors gracefully:
- Network errors
- Validation errors
- Rate limiting (429 status)
- Token expiration (401 status)
- Account lockout messages
- Display user-friendly error messages

## Loading States

All async operations show loading spinners:
- Request OTP: "Sending OTP..."
- Verify OTP: "Verifying..."
- Fetch user: Loading indicator with message

## Responsive Design

All components are mobile-responsive:
- Mobile: Single column, smaller spacing
- Tablet: Optimized padding
- Desktop: Full layout with 2-column grids

Media breakpoints used:
- `md:` for medium screens and up
- `lg:` for large screens and up

## Testing the Frontend

### Test Flow

1. **Landing Page**
   ```
   Enter: test@example.com
   Click: Send OTP
   Check: Email for OTP
   ```

2. **Verify Page**
   ```
   Enter: 6-digit OTP from email
   Click: Verify OTP
   Wait: Redirect to dashboard
   ```

3. **Dashboard Page**
   ```
   See: Your email address
   See: User ID (masked)
   Click: Copy button to copy full ID
   Click: Logout
   ```

## Environment Variables

Frontend doesn't need a .env file by default, but you can configure:

```javascript
// vite.config.js
VITE_API_URL = http://localhost:5000  // or your backend URL
```

Access in code:
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
```

## Performance Optimizations

- React Router for client-side routing
- Code splitting with Vite
- CSS minification with Tailwind
- Image optimization (Lucide icons)
- Lazy loading with React Router

## Browser Support

Modern browsers supporting:
- ES6+ JavaScript
- CSS Grid
- CSS Flexbox
- CSS Custom Properties

## Troubleshooting

**Port 3000 already in use:**
```bash
# Change port in vite.config.js or
npx kill-port 3000
```

**CORS errors:**
- Ensure backend is running on http://localhost:5000
- Check backend CORS configuration in server.js
- Verify CLIENT_URL in backend .env

**API calls failing:**
- Check Network tab in DevTools
- Verify backend is running
- Check backend console for errors
- Verify JWT token is valid

**Styling issues:**
- Clear node_modules: `rm -rf node_modules && npm install`
- Rebuild: `npm run build`
- Clear browser cache

## Development Workflow

1. **Start Backend**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Start Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Open Browser**
   ```
   http://localhost:3000
   ```

4. **Test Authentication Flow**
   - Register with email
   - Verify OTP
   - View dashboard
   - Logout

## Next Steps

- Deploy frontend to AWS S3
- Set up CloudFront CDN
- Configure custom domain
- Add analytics
- Implement additional features
