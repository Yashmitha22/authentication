# 🚀 Deployment Checklist & Runbook

Complete checklist for deploying the Passwordless Authentication System.

---

## Phase 1: Pre-Deployment Setup (Local)

### Development Environment
- [ ] Node.js 16+ installed and verified
- [ ] PostgreSQL 12+ installed and running
- [ ] Git installed for version control
- [ ] AWS account created (if deploying to AWS)
- [ ] Gmail account with App Password generated (if using email)

### Local Testing
- [ ] Backend starts without errors: `npm run dev`
- [ ] Frontend starts without errors: `npm run dev`
- [ ] Database tables created automatically
- [ ] Full authentication flow tested (email → OTP → dashboard)
- [ ] Error scenarios tested (wrong OTP, expired OTP, rate limit)
- [ ] Mobile responsiveness verified

### Code Quality
- [ ] No console.error messages in production code
- [ ] Environment variables properly configured
- [ ] Sensitive data in .env (not in code)
- [ ] .gitignore updated (node_modules, .env)
- [ ] All dependencies installed and updated

---

## Phase 2: Production Build

### Backend Build
```bash
cd backend

# Clear old files
rm -rf node_modules package-lock.json

# Fresh install
npm install

# Environment variables
cp .env.example .env

# Update .env
# - DATABASE_URL (production)
# - JWT_SECRET (strong random)
# - EMAIL_USER and EMAIL_PASS
# - CLIENT_URL (production domain)
# - NODE_ENV=production
```

### Frontend Build
```bash
cd frontend

# Clear old files
rm -rf node_modules package-lock.json dist

# Fresh install
npm install

# Build
npm run build

# Verify dist folder created with:
# - index.html
# - assets/
# - manifest.json (if PWA)
```

### Checklist
- [ ] Backend dependencies installed
- [ ] Frontend production build created
- [ ] Build has no errors or warnings
- [ ] Dist folder is optimized and minified
- [ ] All environment variables set correctly

---

## Phase 3: AWS Infrastructure

### AWS Account Setup
- [ ] AWS account created and verified
- [ ] Billing alerts configured
- [ ] IAM user created with programmatic access
- [ ] AWS CLI installed and configured
- [ ] Budget limit set ($50/month for safety)

### Pre-Deployment Decisions
- [ ] AWS region selected (e.g., us-east-1)
- [ ] Domain name registered or purchased
- [ ] Estimated monthly cost reviewed
- [ ] Backup and disaster recovery plan documented
- [ ] Team access and credentials distributed securely

---

## Phase 4: Database Deployment (AWS RDS)

### RDS Instance Creation
- [ ] Go to RDS → Create Database
- [ ] Engine: PostgreSQL (latest version)
- [ ] Template: Free tier
- [ ] Instance: db.t3.micro
- [ ] Storage: 20 GB gp2
- [ ] Identifier: `passwordless-auth-db`
- [ ] Master username: `postgres`
- [ ] Master password: Generated and saved
- [ ] Initial database: `authdb`
- [ ] Publicly accessible: Yes (development)
- [ ] Backup retention: 7 days
- [ ] Encryption: Enabled

### Security Group Configuration
- [ ] Created security group: `rds-sg`
- [ ] Inbound rule: PostgreSQL (5432) from EC2 SG
- [ ] Inbound rule: PostgreSQL (5432) from My IP (for testing)
- [ ] Outbound: All traffic allowed
- [ ] No public access after development

### Database Initialization
- [ ] RDS endpoint obtained
- [ ] Connection tested with psql
- [ ] Schema created (or auto-created by backend)
- [ ] Sample data tested (optional)
- [ ] Backups tested

### Checklist
- [ ] RDS instance created successfully
- [ ] Security groups configured correctly
- [ ] Database accessible from EC2 (when created)
- [ ] Endpoint URL saved for backend config
- [ ] Backup and restore tested (optional)

---

## Phase 5: Backend Deployment (AWS EC2)

### EC2 Instance Launch
- [ ] AMI: Ubuntu Server 22.04 LTS
- [ ] Instance Type: t2.micro
- [ ] VPC: Default
- [ ] Auto-assign IP: Enabled
- [ ] Security Group: Created (`backend-sg`)
  - [ ] SSH: 22 from your IP
  - [ ] HTTP: 80 from 0.0.0.0/0
  - [ ] HTTPS: 443 from 0.0.0.0/0
  - [ ] Custom: 5000 from 0.0.0.0/0 (for testing)
- [ ] Key Pair: Created and downloaded
- [ ] Storage: 30 GB gp2
- [ ] Tags: Name=`passwordless-auth-backend`

### EC2 Setup
- [ ] SSH key permissions: `chmod 400 key.pem`
- [ ] SSH connection successful: `ssh -i key.pem ubuntu@<IP>`
- [ ] System updated: `sudo apt update && sudo apt upgrade -y`
- [ ] Node.js installed: `node -v`
- [ ] PM2 installed globally: `npm install -g pm2`
- [ ] Git installed: `git -v`

### Application Deployment
- [ ] Repository cloned or files uploaded
- [ ] Dependencies installed: `npm install`
- [ ] .env configured with RDS connection
- [ ] .env configured with JWT secret
- [ ] .env configured with email credentials
- [ ] Application started: `npm run dev`
- [ ] Process managed by PM2: `pm2 start server.js`
- [ ] PM2 startup script generated: `pm2 startup`
- [ ] PM2 config saved: `pm2 save`
- [ ] Health check responds: `curl localhost:5000/health`

### Nginx Reverse Proxy
- [ ] Nginx installed: `sudo apt install nginx`
- [ ] Config created: `/etc/nginx/sites-available/default`
- [ ] Config tested: `sudo nginx -t`
- [ ] Nginx started: `sudo systemctl start nginx`
- [ ] Nginx enabled: `sudo systemctl enable nginx`
- [ ] API accessible: `curl localhost/health`

### SSL Certificate (Optional but Recommended)
- [ ] Domain DNS pointing to EC2 IP
- [ ] Certbot installed: `sudo apt install certbot python3-certbot-nginx`
- [ ] Certificate issued: `sudo certbot certonly --nginx -d yourdomain.com`
- [ ] Auto-renewal configured
- [ ] HTTPS works: `https://yourdomain.com/health`

### Checklist
- [ ] EC2 instance running and accessible
- [ ] Node.js and dependencies installed
- [ ] Application running and auto-restart enabled
- [ ] Nginx proxy working correctly
- [ ] Health endpoint responding
- [ ] SSL certificate installed (optional)
- [ ] Logs accessible and monitoring working

---

## Phase 6: Frontend Deployment (AWS S3 + CloudFront)

### S3 Bucket Creation
- [ ] Bucket name: `passwordless-auth-frontend-<random>`
- [ ] Region: us-east-1
- [ ] Block all public access: NO
- [ ] Versioning: Enabled (optional)
- [ ] Encryption: Enabled

### S3 Configuration
- [ ] Static website hosting: Enabled
- [ ] Index document: `index.html`
- [ ] Error document: `index.html` (for SPA routing)
- [ ] Bucket policy configured for public read access
- [ ] Frontend build uploaded: `aws s3 sync dist/ s3://bucket-name/ --delete`

### CloudFront Distribution
- [ ] Distribution created
- [ ] Origin: S3 bucket
- [ ] Origin Access Identity (OAI): Created and configured
- [ ] Bucket policy auto-updated
- [ ] Default cache behavior:
  - [ ] HTTP methods: GET, HEAD, OPTIONS
  - [ ] Compress: Enabled
  - [ ] Query string forwarding: None
  - [ ] Viewer protocol: HTTPS only
- [ ] Error responses:
  - [ ] 404 → `/index.html` (200) - SPA routing
  - [ ] 403 → `/index.html` (200) - SPA routing
- [ ] Distribution deployed and enabled

### CloudFront Testing
- [ ] Distribution created successfully
- [ ] Domain name: `d123abc.cloudfront.net`
- [ ] HTTP → HTTPS redirect working
- [ ] SPA routing working (refresh page)
- [ ] Assets cached properly
- [ ] Cache invalidation tested

### Checklist
- [ ] S3 bucket created and configured
- [ ] Frontend files uploaded
- [ ] CloudFront distribution deployed
- [ ] Domain accessible via CloudFront
- [ ] SPA routing working (refresh, deep links)
- [ ] SSL/TLS enabled (automatic with CloudFront)

---

## Phase 7: Domain & DNS (AWS Route 53)

### Domain Registration
- [ ] Domain registered or transferred to Route 53
- [ ] Auto-renewal enabled
- [ ] Privacy protection: Enabled (optional)

### Route 53 Hosted Zone
- [ ] Hosted zone created for domain
- [ ] Nameservers noted
- [ ] Nameservers updated at domain registrar (if external)
- [ ] Propagation confirmed (can take 24-48 hours)

### DNS Records
- [ ] Record 1 (Frontend): `www` or root
  - [ ] Type: CNAME or A
  - [ ] Value: CloudFront domain
  - [ ] Alias: Yes
  - [ ] Evaluate target health: No

- [ ] Record 2 (API Backend): `api`
  - [ ] Type: A or CNAME
  - [ ] Value: EC2 Elastic IP
  - [ ] Alias: Yes
  - [ ] Evaluate target health: Yes

### DNS Testing
- [ ] Frontend accessible: `https://yourdomain.com`
- [ ] Backend accessible: `https://api.yourdomain.com/health`
- [ ] DNS resolution verified: `nslookup yourdomain.com`
- [ ] SSL certificate valid for domain

### Checklist
- [ ] Domain registered
- [ ] Hosted zone created
- [ ] DNS records created correctly
- [ ] DNS propagation complete
- [ ] Both frontend and backend accessible
- [ ] SSL certificates valid for domain

---

## Phase 8: Production Email (AWS SES)

### SES Setup
- [ ] Region: us-east-1 (check SES availability)
- [ ] Email verified: `aws ses verify-email-identity --email-address youremail@example.com`
- [ ] Verification email received and link clicked
- [ ] Production access requested (if in sandbox)
- [ ] Limit increase requested (if needed)

### Backend Configuration
- [ ] AWS SDK installed: `npm install @aws-sdk/client-ses`
- [ ] AWS credentials configured on EC2
- [ ] sendEmail.js updated to use SES
- [ ] EMAIL_USER updated to verified email
- [ ] EMAIL_PASS updated (if still using SMTP)
- [ ] Testing email sent successfully

### SES Testing
- [ ] Test email sent from backend
- [ ] Email received in test inbox
- [ ] No bounce/complaint rate issues
- [ ] Reputation dashboard shows positive metrics

### Checklist
- [ ] SES email verified
- [ ] Production access granted
- [ ] Backend integrated with AWS SDK
- [ ] Test email sent successfully
- [ ] Monitoring and alerts configured

---

## Phase 9: Monitoring & Alerts

### CloudWatch Setup
- [ ] CloudWatch agent installed on EC2 (optional)
- [ ] Custom metrics configured
- [ ] Log groups created:
  - [ ] `/aws/ec2/passwordless-auth`
  - [ ] `/aws/rds/passwordless-auth-db`
- [ ] Logs sent from backend

### CloudWatch Alarms
- [ ] High CPU usage (>80%): Alert
- [ ] Low disk space (<10%): Alert
- [ ] Database connection errors: Alert
- [ ] 5xx error rate > 5%: Alert
- [ ] Email delivery failures: Alert
- [ ] Notification: SNS topic created
- [ ] Notification: Email subscribed to alerts

### Monitoring Dashboard
- [ ] Dashboard created with:
  - [ ] EC2 CPU/Memory/Disk graphs
  - [ ] RDS CPU/Connections/Storage graphs
  - [ ] API response times
  - [ ] Error rates
  - [ ] OTP request counts

### Checklist
- [ ] CloudWatch configured
- [ ] Alarms created and tested
- [ ] Dashboard created
- [ ] Notifications working
- [ ] Team has access to monitoring

---

## Phase 10: Security Hardening

### EC2 Security
- [ ] SSH key-based auth only (no password)
- [ ] Fail2ban installed and configured
- [ ] UFW firewall enabled
- [ ] Only necessary ports open
- [ ] Security updates applied
- [ ] No sensitive data in logs
- [ ] Log rotation configured

### Database Security
- [ ] Strong master password (20+ chars, mixed case, numbers, symbols)
- [ ] Security group restricts access to EC2 only
- [ ] Automatic backups enabled
- [ ] Encryption at rest enabled
- [ ] Encryption in transit (SSL) enabled
- [ ] Database user with minimal privileges created (optional)

### Application Security
- [ ] .env contains no hardcoded secrets
- [ ] JWT_SECRET is random and long (32+ chars)
- [ ] HTTPS/SSL certificate installed
- [ ] HTTP redirects to HTTPS
- [ ] CORS headers restricted to domain
- [ ] Rate limiting verified working
- [ ] Security headers (Helmet) verified

### AWS Security
- [ ] IAM roles follow least privilege principle
- [ ] Root account MFA enabled
- [ ] Access keys rotated regularly
- [ ] VPC security groups properly configured
- [ ] S3 bucket not publicly writable
- [ ] CloudFront distribution restricted appropriately
- [ ] CloudTrail enabled for audit logging

### Checklist
- [ ] All security measures implemented
- [ ] Security groups properly configured
- [ ] Encryption enabled (transit + rest)
- [ ] Backup and restore tested
- [ ] Security scan completed
- [ ] Team trained on security practices

---

## Phase 11: Testing & Validation

### Functional Testing
- [ ] User registration works
- [ ] OTP sent via email
- [ ] OTP verification works
- [ ] JWT token issued correctly
- [ ] Dashboard loads with user data
- [ ] Logout clears token
- [ ] Cannot access dashboard without token
- [ ] Session timeout works

### Performance Testing
- [ ] Response time < 500ms on dashboard
- [ ] OTP generation < 100ms
- [ ] OTP verification < 200ms
- [ ] Page load < 3s on 4G network
- [ ] Load test: 100 concurrent users
- [ ] No memory leaks observed

### Security Testing
- [ ] SQL injection attempts blocked
- [ ] XSS attempts blocked
- [ ] CSRF protection in place
- [ ] Rate limiting prevents abuse
- [ ] Account lockout works after 5 attempts
- [ ] OTP cannot be guessed (rate limited)
- [ ] JWT cannot be forged
- [ ] HTTPS certificate valid

### Error Handling
- [ ] Network errors handled gracefully
- [ ] Invalid email rejected
- [ ] Invalid OTP rejected
- [ ] Expired OTP rejected
- [ ] Rate limit error shown
- [ ] Account locked message shown
- [ ] Server errors don't leak information
- [ ] 404 redirects appropriately

### Browser Compatibility
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Chrome (iOS/Android)
- [ ] Mobile Safari (iOS)

### Checklist
- [ ] All functional tests passed
- [ ] Performance acceptable
- [ ] Security measures verified
- [ ] Error handling works correctly
- [ ] Cross-browser compatibility confirmed
- [ ] Production sign-off received

---

## Phase 12: Cutover & Go-Live

### Final Preparations
- [ ] Database backups tested
- [ ] Disaster recovery plan documented
- [ ] Team trained on monitoring
- [ ] Escalation procedures documented
- [ ] Rollback plan prepared
- [ ] Communication plan for issues

### Deployment Day
- [ ] Stakeholders notified
- [ ] Monitoring dashboard active
- [ ] On-call support ready
- [ ] Deployment checklist reviewed

### Post-Deployment
- [ ] Health checks passing
- [ ] No error spikes
- [ ] Email delivery working
- [ ] All features functional
- [ ] Performance acceptable
- [ ] Team monitoring actively

### Checklist
- [ ] Go-live criteria met
- [ ] All systems operational
- [ ] No critical issues
- [ ] Team confident in deployment
- [ ] Post-deployment monitoring active

---

## Phase 13: Post-Go-Live

### First Week
- [ ] Daily monitoring of system
- [ ] No data loss incidents
- [ ] Performance stable
- [ ] No security breaches
- [ ] User feedback positive
- [ ] Bug reports tracked and prioritized

### First Month
- [ ] Automatic backups tested
- [ ] Cost tracking reviewed
- [ ] Optimization opportunities identified
- [ ] Performance baseline established
- [ ] Documentation updated
- [ ] Team retro/lessons learned

### Ongoing
- [ ] Security patches applied regularly
- [ ] Database backups verified
- [ ] Cost monitoring active
- [ ] Capacity planning underway
- [ ] User metrics tracked
- [ ] Roadmap for next features

### Checklist
- [ ] System stable for 1 week
- [ ] No critical issues remaining
- [ ] Team comfortable with system
- [ ] Monitoring and alerts effective
- [ ] Documentation complete
- [ ] Handoff to operations complete

---

## Rollback Procedure (If Needed)

### Automatic Rollback
```bash
# Backend
pm2 restart passwordless-auth

# Frontend
# CloudFront invalidation to previous version
aws cloudfront create-invalidation --distribution-id ID --paths "/*"
```

### Manual Rollback
```bash
# Backend: Restore from git
git rollback commit-hash
npm install
pm2 restart

# Frontend: Restore S3 from CloudFront cache
# Or restore from backup bucket
```

### Database Rollback
```bash
# From RDS backup
# Takes ~10 minutes
# Or restore individual tables from backup
```

---

## Post-Deployment Monitoring

### Daily Checks
```bash
# SSH into EC2
ssh -i key.pem ubuntu@<IP>

# Check application status
pm2 status

# View recent logs
pm2 logs passwordless-auth --lines 100

# Check system resources
free -h          # Memory
df -h            # Disk
top              # CPU
```

### Weekly Checks
- [ ] Review CloudWatch metrics
- [ ] Check error rates
- [ ] Verify backups completed
- [ ] Review security logs
- [ ] Check disk space utilization
- [ ] Monitor database connections

### Monthly Checks
- [ ] Cost review
- [ ] Performance analysis
- [ ] Security assessment
- [ ] Disaster recovery drill
- [ ] Capacity planning
- [ ] Documentation update

---

## Common Issues & Quick Fixes

| Issue | Solution |
|-------|----------|
| 502 Bad Gateway | Check: `pm2 status`, `pm2 restart passwordless-auth` |
| Database connection timeout | Check security group, test with psql |
| Email not sending | Check SES verified email, check spam folder |
| Frontend not loading | Check CloudFront cache, invalidate if needed |
| High CPU usage | Check application logs, scale up if needed |
| Disk full | Clean old logs, increase EBS volume |
| SSL certificate expires | Set up auto-renewal with certbot |

---

## Success Criteria

✅ **System is production-ready when:**
- All tests passing
- No security vulnerabilities
- Performance meets SLAs
- Monitoring in place
- Alerting configured
- Team trained
- Documentation complete
- Users can register and login
- System handles load gracefully
- Backups work reliably

---

**Deployment Ready! 🚀**

Follow this checklist step-by-step for a smooth production deployment.

Questions? Review AWS_DEPLOYMENT.md or ARCHITECTURE.md for detailed explanations.
