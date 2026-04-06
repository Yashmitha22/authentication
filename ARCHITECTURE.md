# Technical Architecture & Decisions

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        End Users                                │
│                   (Desktop/Mobile Browser)                      │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────┐
        │   Frontend Layer       │
        │  (React + Tailwind)    │
        │                        │
        │ ├─ Landing.jsx         │
        │ ├─ Verify.jsx          │
        │ ├─ Dashboard.jsx       │
        │ └─ OtpInput.jsx        │
        │                        │
        │ http://localhost:3000  │
        └────────────┬───────────┘
                     │
      (HTTPS/Axios)  │ (REST API)
                     ▼
        ┌────────────────────────┐
        │   API Layer            │
        │  (Node.js/Express)     │
        │                        │
        │ ├─ /auth/request-otp   │
        │ ├─ /auth/verify-otp    │
        │ ├─ /auth/me            │
        │ └─ /auth/logout        │
        │                        │
        │ http://localhost:5000  │
        └────────────┬───────────┘
                     │
     (JDBC/TCP:5432) │
                     ▼
        ┌────────────────────────┐
        │   Data Layer           │
        │  (PostgreSQL DB)       │
        │                        │
        │ CREATE TABLE users (   │
        │   id UUID,             │
        │   email VARCHAR,       │
        │   otp VARCHAR (hashed),│
        │   otp_expiry TIME,     │
        │   ...                  │
        │ )                      │
        │                        │
        │ localhost:5432/authdb  │
        └────────────────────────┘

        ┌────────────────────────┐
        │   Email Service        │
        │  (Nodemailer/SES)      │
        │                        │
        │ Sends OTP via SMTP     │
        │ or AWS SES API         │
        └────────────────────────┘
```

---

## Technology Choices & Rationale

### Frontend: React + Vite

**Why React?**
- Component reusability (Landing, Verify, Dashboard pages)
- Large ecosystem (React Router, Axios)
- Excellent for single-page applications
- Great developer experience
- Strong community support

**Why Vite?**
- Lightning-fast development server
- Much faster than Create React App
- Native ES modules
- Optimized production builds
- Simple configuration

**Why Tailwind CSS?**
- Utility-first approach (no custom CSS needed)
- Responsive design out-of-the-box
- Consistent design system
- Excellent documentation
- Beautiful components with minimal effort

### Backend: Node.js + Express

**Why Node.js?**
- JavaScript everywhere (same language frontend & backend)
- Non-blocking I/O (perfect for real-time operations)
- Large npm ecosystem
- Quick prototyping and deployment
- Excellent performance for I/O-heavy tasks

**Why Express?**
- Lightweight and flexible
- Easy routing with middleware
- Large community and ecosystem
- Industry standard for Node.js APIs
- Simple to implement auth middleware

### Database: PostgreSQL

**Why PostgreSQL?**
- Mature and reliable
- ACID compliance (data integrity)
- UUID support (better than auto-increment)
- JSON support (future extensibility)
- Open source and free
- Excellent for production systems

**Why NOT MongoDB?**
- Need for strong data consistency
- Fixed schema for auth data
- Better transaction support
- More predictable performance

### Authentication: JWT

**Why JWT?**
- Stateless authentication (scalable)
- No server-side session storage needed
- Can be used across multiple domains
- Self-contained (user info in token)
- Industry standard for APIs

**Why NOT Sessions?**
- Need multiple backend instances in production
- Load balancer would need session replication
- More complex scaling
- JWT is simpler for this use case

### Email: Nodemailer + AWS SES

**Why Nodemailer (Development)?**
- Easy to setup for testing
- Works with Gmail SMTP
- No additional dependencies
- Perfect for development

**Why AWS SES (Production)?**
- High deliverability rates
- Cost-effective (cheap per email)
- AWS ecosystem integration
- Automatic bounce handling
- Email reputation management

---

## Security Architecture

### OTP Security Flow

```
User Input
    ↓
┌─────────────────────────────┐
│ 1. Generate Random 6-digit  │ → 123456
│    OTP                      │
└─────────────────────────────┘
    ↓
┌─────────────────────────────┐
│ 2. Hash with bcryptjs       │ → $2b$10$abc123...
│    (10 rounds)              │
└─────────────────────────────┘
    ↓
┌─────────────────────────────┐
│ 3. Store in Database with   │ → DB saved
│    5-minute expiry          │
└─────────────────────────────┘
    ↓
┌─────────────────────────────┐
│ 4. Send Plain OTP via Email │ → Email sent
│    (NOT the hash!)          │
└─────────────────────────────┘
    ↓
┌─────────────────────────────┐
│ 5. User receives email with │ → User gets: 123456
│    plain OTP                │
└─────────────────────────────┘
    ↓
┌─────────────────────────────┐
│ 6. User enters OTP on site  │ → User enters: 123456
└─────────────────────────────┘
    ↓
┌─────────────────────────────┐
│ 7. Compare submitted OTP    │ → Match?
│    with hashed OTP using    │   Yes → Issue JWT
│    bcryptjs.compare()       │   No → Error message
└─────────────────────────────┘
```

### Rate Limiting Strategy

```
Request Rate Limits
├─ OTP Request: 3 per 10 minutes (per IP/email)
│  └─ Prevents abuse of email sending
│
├─ OTP Verification: 10 per 5 minutes (per IP)
│  └─ Prevents brute-force attacks
│
└─ Account Lockout: 15 minutes after 5 wrong attempts
   └─ Progressive protection against automated attacks
```

### JWT Token Security

```
JWT Structure
├─ Header: { alg: "HS256", typ: "JWT" }
├─ Payload: { id: UUID, email: string, iat, exp }
└─ Signature: HMAC-SHA256(secret)

Token Details
├─ Secret: 256-bit random string (stored in .env)
├─ Expiry: 7 days
├─ Stored: localStorage (frontend)
├─ Sent: Authorization: Bearer <token>
└─ Verified: authMiddleware.js
```

---

## Data Flow Diagrams

### Registration/Login Flow

```
┌─────────────┐
│   User      │
│ enters      │
│ email       │
└──────┬──────┘
       │
       ▼
   ┌────────────────────┐
   │ Validate Email     │
   │ Format            │
   └────────┬───────────┘
            │
            ▼
     ┌──────────────────────────┐
     │ POST /auth/request-otp   │
     │                          │
     │ 1. Check if user exists  │
     │ 2. Create if new         │
     │ 3. Generate OTP          │
     │ 4. Hash OTP              │
     │ 5. Save to DB            │
     │ 6. Send email            │
     │ 7. Rate limit: 3/10min   │
     │                          │
     │ Response: {              │
     │   message: "OTP sent",   │
     │   email: "user@ex.com"   │
     │ }                        │
     └──────────┬───────────────┘
                │
                ▼
        ┌──────────────────┐
        │ Email OTP Sent   │
        │ User receives    │
        │ 123456           │
        └────────┬─────────┘
                 │
                 ▼
        ┌──────────────────────────┐
        │ User enters 6-digit OTP  │
        │ in verification page     │
        └────────┬─────────────────┘
                 │
                 ▼
      ┌──────────────────────────────┐
      │ POST /auth/verify-otp        │
      │                              │
      │ 1. Fetch user from DB        │
      │ 2. Check OTP not expired     │
      │ 3. Check not locked          │
      │ 4. bcryptjs.compare()        │
      │ 5. If match: clear OTP,      │
      │    update last_login,        │
      │    issue JWT                 │
      │ 6. If no match: increment    │
      │    attempts, lock after 5    │
      │ 7. Rate limit: 10/5min       │
      │                              │
      │ Response: {                  │
      │   token: "JWT...",           │
      │   user: { id, email }        │
      │ }                            │
      └──────────┬───────────────────┘
                 │
                 ▼
      ┌──────────────────────────┐
      │ Save JWT to localStorage │
      │ Redirect to dashboard    │
      └──────────┬───────────────┘
                 │
                 ▼
      ┌──────────────────────────┐
      │ GET /auth/me             │
      │ (Protected - needs JWT)  │
      │                          │
      │ 1. Verify JWT token      │
      │ 2. Extract user ID       │
      │ 3. Fetch from DB         │
      │ 4. Return user info      │
      │                          │
      │ Response: {              │
      │   user: {                │
      │     id: "...",           │
      │     email: "...",        │
      │     isVerified: true,    │
      │     createdAt: "...",    │
      │     lastLogin: "..."     │
      │   }                      │
      │ }                        │
      └──────────┬───────────────┘
                 │
                 ▼
      ┌──────────────────────┐
      │ Display Dashboard    │
      │ with user info       │
      └──────────────────────┘
```

---

## Database Schema Decisions

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- UUID: Globally unique, secure, scalable
  
  email VARCHAR(255) UNIQUE NOT NULL,
  -- UNIQUE: One account per email
  -- NOT NULL: Required for authentication
  
  otp VARCHAR(255),
  -- NULL: OTP cleared after verification
  -- VARCHAR: Stores bcryptjs hash ($2b$10$...)
  
  otp_expiry TIMESTAMP,
  -- NULL: Cleared after verification
  -- Auto-expire by checking: NOW() > otp_expiry
  
  otp_attempts INTEGER DEFAULT 0,
  -- 0: Reset on successful verification
  -- Incremented on wrong OTP
  -- Lock at 5
  
  account_locked_until TIMESTAMP,
  -- NULL: Account not locked
  -- NOW() < account_locked_until: Locked
  -- Cleared after lockout period expires
  
  is_verified BOOLEAN DEFAULT false,
  -- true: Successfully verified once
  -- Used for future features (admin, policies)
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  -- Immutable: Tracks account age
  
  last_login TIMESTAMP,
  -- NULL: First login not completed
  -- Updated on successful verification
  -- Shows user last active time
);
```

**Why no password column?**
- Passwordless system - no passwords stored
- Reduces security surface area
- Eliminates password recovery complexity

**Why UUID instead of auto-increment?**
- UUID: Cannot guess user IDs
- Scalable: Works across databases
- Privacy: User ID exposure less critical
- Distributed: Works with sharding

---

## Error Handling Strategy

### Backend Error Flow

```
┌─────────────────────────────────┐
│ API Request arrives             │
└────────────────┬────────────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Input Validation│
        │ (email, otp)    │
        └────────┬────────┘
                 │
        ┌────────▼─────────┐
        │ Valid?            │
        │ ├─ No → 400      │
        │ │     Bad Request│
        │ └─ Yes → Next    │
        └────────┬─────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Business Logic  │
        │ (OTP, JWT, DB)  │
        └────────┬────────┘
                 │
        ┌────────▼───────────────┐
        │ Error Occurred?         │
        │ ├─ No → 200 Success   │
        │ ├─ DB Error → 500      │
        │ ├─ Rate Limit → 429    │
        │ ├─ Auth Error → 401    │
        │ └─ Not Found → 404     │
        └─────────────────────────┘
```

### Frontend Error Display

```
API Error
├─ Network Error
│  └─ Show: "Connection failed"
│
├─ 400 Bad Request
│  └─ Show: Specific validation error
│
├─ 401 Unauthorized
│  └─ Show: "Session expired" + redirect to /
│
├─ 429 Too Many Requests
│  └─ Show: "Too many attempts, try later"
│
└─ 500 Server Error
   └─ Show: "Server error, please try again"
```

---

## Performance Considerations

### Backend Performance

```
Optimization Strategy
├─ Connection Pooling
│  └─ Reuse DB connections (max 10)
│
├─ Middleware Ordering
│  ├─ CORS early
│  ├─ Rate limit early (block before processing)
│  └─ Logging last
│
├─ Bcryptjs
│  ├─ 10 rounds: Good balance
│  ├─ Not async-heavy: ~100ms per OTP
│
├─ JWT Verification
│  └─ Fast (cryptographic), ~1ms
│
└─ Query Optimization
   ├─ Single user query: id, email
   ├─ Indexed: email (unique constraint)
   └─ No N+1 queries
```

### Frontend Performance

```
Optimization Strategy
├─ Code Splitting
│  └─ Vite: Auto split on routes
│
├─ Lazy Loading
│  └─ React Router: Code split pages
│
├─ Bundle Size
│  ├─ React: ~42KB
│  ├─ React Router: ~13KB
│  ├─ Axios: ~5KB
│  ├─ Tailwind: ~30KB (CSS)
│  └─ Total: ~90KB (gzipped: ~30KB)
│
├─ Caching
│  ├─ JWT: localStorage
│  ├─ CloudFront: Frontend assets
│
└─ API Calls
   ├─ No polling
   ├─ One-shot requests
   ├─ Error handling (no retries)
```

---

## Scaling Strategy

### Vertical Scaling (Single Server)

```
Current: t2.micro (1 vCPU, 1GB RAM)
├─ Can handle: ~100 concurrent users
├─ OTP requests: 300/hour
├─ Database: 1000 users
└─ Cost: Free tier or ~$10/month
```

### Horizontal Scaling (Multiple Servers)

```
Step 1: Load Balancer (ALB)
├─ Distribute traffic
├─ Health checks
└─ SSL termination

Step 2: Auto Scaling Group
├─ 2-6 EC2 instances
├─ Scale based on CPU
└─ Self-healing

Step 3: Database
├─ RDS Multi-AZ
├─ Read replicas (optional)
├─ Backups automated

Step 4: Cache Layer (Optional)
├─ Redis for rate limiting
├─ Session storage
└─ Performance boost

Estimated: $50-200/month at scale
```

---

## Deployment Options

### Development
```
Local Machine
├─ React Dev Server: :3000
├─ Express Server: :5000
├─ PostgreSQL: :5432
└─ Perfect for testing
```

### Staging
```
AWS
├─ EC2 t2.small
├─ RDS db.t3.small
├─ CloudFront disabled
├─ Real domain: staging.yourdomain.com
└─ For testing before production
```

### Production
```
AWS (High Availability)
├─ EC2 Auto Scaling Group (2-6 instances)
├─ Application Load Balancer
├─ RDS Multi-AZ
├─ S3 + CloudFront for frontend
├─ Route 53 for DNS
├─ CloudWatch for monitoring
├─ AWS SES for email
└─ $50-200/month depending on traffic
```

---

## Key Design Decisions

| Decision | Why | Alternative |
|----------|-----|-------------|
| Passwordless (OTP only) | More secure, user-friendly | Password + 2FA |
| Email as primary ID | No username needed | Username + password |
| 6-digit OTP | Balance security/UX | 4-digit (easy), 8-digit (hard) |
| 5-min expiry | Standard, prevents reuse | 10-min (less secure), 2-min (UX issue) |
| Bcryptjs (10 rounds) | ~100ms, secure | MD5 (weak), Argon2 (slow) |
| JWT 7 days | Good for web apps | 1-hour (annoying), 30-days (risky) |
| 15-min lockout | Blocks brute-force | No lockout (vulnerable) |
| PostgreSQL | Production-ready, ACID | NoSQL (eventual consistency) |
| React + Vite | Modern, fast | Vue (smaller), Angular (complex) |

---

## Future Architecture Enhancements

### Phase 2: Additional Features
```
├─ Social Login (Google, GitHub)
├─ Two-Factor Authentication
├─ Biometric Authentication
├─ Email Verification
└─ Account Recovery
```

### Phase 3: Scaling
```
├─ Microservices Architecture
├─ Message Queue (SQS for emails)
├─ Cache Layer (Redis)
├─ Database Sharding
└─ CDN for all static assets
```

### Phase 4: Advanced Features
```
├─ OAuth2 Provider (for 3rd party apps)
├─ WebAuthn/FIDO2 Support
├─ Admin Dashboard
├─ Audit Logging
└─ API Key Management
```

---

## Conclusion

This architecture provides:
- ✅ **Security**: Hashed OTPs, JWT, rate limiting
- ✅ **Scalability**: Horizontal scaling with AWS
- ✅ **Performance**: Optimized bundle sizes, caching
- ✅ **Maintainability**: Clean code, good documentation
- ✅ **User Experience**: Beautiful UI, quick setup
- ✅ **Cost Effectiveness**: Free tier eligible, minimal costs
- ✅ **Production Ready**: Battle-tested technologies

The system is designed for simplicity now with clear paths to scale later.
