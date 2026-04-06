# AWS Deployment Guide - Passwordless Authentication System

Complete step-by-step instructions to deploy the application to AWS.

## Architecture Overview

```
┌─────────────┐
│ CloudFront  │ (CDN - Static Frontend)
└──────┬──────┘
       │
┌──────▼──────────────┐
│  S3 Bucket          │ (Frontend - React Build)
│  (Static Website)   │
└─────────────────────┘

┌────────────────────────────┐
│  Load Balancer / Route53   │ (Domain routing)
└────────────┬───────────────┘
             │
       ┌─────▼─────────────────────┐
       │  EC2 Instance             │ (Backend - Node.js)
       │  (t2.micro, Ubuntu 22.04) │
       └─────┬─────────────────────┘
             │
       ┌─────▼─────────────────────┐
       │  RDS PostgreSQL           │ (Database)
       │  (Multi-AZ for HA)        │
       └───────────────────────────┘
```

---

## Phase 1: Prepare AWS Account

### 1.1 Create AWS Account
- Go to https://aws.amazon.com
- Sign up for free tier account
- Add billing information
- Verify phone number

### 1.2 Create IAM User (Recommended)
- Go to IAM Console
- Create new user with programmatic access
- Attach policy: `AdministratorAccess` (for simplicity)
- Save Access Key ID and Secret Access Key
- Use these credentials for AWS CLI

### 1.3 Install AWS CLI
```bash
# Windows
# Download and run installer from: https://aws.amazon.com/cli/

# macOS
brew install awscli

# Linux
sudo apt-get install awscli
```

### 1.4 Configure AWS CLI
```bash
aws configure
# Enter: Access Key ID
# Enter: Secret Access Key
# Region: us-east-1
# Output format: json
```

---

## Phase 2: Database Setup (AWS RDS)

### 2.1 Create RDS PostgreSQL Instance

1. **Go to RDS Console**
   - Services → RDS → Databases → Create database

2. **Configuration**
   - Engine: PostgreSQL (latest version 14+)
   - Templates: Free tier
   - DB Instance Class: db.t3.micro
   - Allocated Storage: 20 GB
   - Storage Type: General Purpose (gp2)

3. **Settings**
   - DB Instance Identifier: `passwordless-auth-db`
   - Master Username: `postgres`
   - Master Password: Generate and save securely
   - Initial Database Name: `authdb`

4. **Connectivity**
   - VPC: Default VPC
   - Publicly accessible: Yes (for development; use No for production)
   - VPC Security Group: Create new
   - Database port: 5432

5. **Backups**
   - Enable automatic backups: Yes
   - Backup retention: 7 days

6. **Monitoring**
   - Enable Enhanced monitoring: Yes

7. **Additional Options**
   - Enable deletion protection: Yes (for production)

8. Click **Create database**

### 2.2 Update Security Group

1. Go to EC2 → Security Groups
2. Find the RDS security group (e.g., `rds-launch-wizard-1`)
3. Edit inbound rules:
   - Rule 1: Type=PostgreSQL, Source=Your IP, Port=5432
   - Rule 2: Type=PostgreSQL, Source=EC2 Security Group

### 2.3 Get RDS Endpoint

1. Go to RDS → Databases → passwordless-auth-db
2. Find "Endpoint": `xxx.region.rds.amazonaws.com`
3. Note this for later

### 2.4 Create Database Schema

```bash
# Install PostgreSQL client
# macOS: brew install postgresql
# Windows: https://www.postgresql.org/download/windows/
# Linux: sudo apt-get install postgresql-client

# Connect to RDS
psql -h <RDS_ENDPOINT> -U postgres -d authdb

# Run initialization (from backend/db/index.js)
CREATE TABLE IF NOT EXISTS users (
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

## Phase 3: Backend Deployment (AWS EC2)

### 3.1 Launch EC2 Instance

1. **Go to EC2 Console**
   - Services → EC2 → Instances → Launch Instances

2. **Select AMI**
   - Choose: Ubuntu Server 22.04 LTS (Free Tier eligible)

3. **Instance Type**
   - Type: t2.micro (Free Tier)
   - Click: Next

4. **Configure Instance**
   - Number of instances: 1
   - VPC: Default
   - Auto-assign public IP: Enable
   - Click: Next

5. **Storage**
   - Volume size: 30 GB
   - Volume type: gp2
   - Delete on termination: Yes

6. **Tags**
   - Name: `passwordless-auth-backend`

7. **Security Group**
   - Create new: `passwordless-auth-sg`
   - Inbound Rules:
     - SSH: Port 22, Source: Your IP
     - HTTP: Port 80, Source: 0.0.0.0/0
     - HTTPS: Port 443, Source: 0.0.0.0/0
     - Custom: Port 5000, Source: 0.0.0.0/0 (for API testing)

8. **Key Pair**
   - Create new key pair: `passwordless-auth`
   - Format: .pem
   - Download and save securely
   - Set permissions: `chmod 400 passwordless-auth.pem`

9. **Review & Launch**
   - Click: Launch Instances

### 3.2 Connect to EC2 Instance

```bash
# Get public IP from EC2 console
# SSH into instance (macOS/Linux)
ssh -i ~/Downloads/passwordless-auth.pem ubuntu@<PUBLIC_IP>

# Windows: Use PuTTY or WSL
```

### 3.3 Setup Node.js on EC2

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node -v
npm -v

# Install PM2 (process manager)
sudo npm install -g pm2

# Install git
sudo apt install -y git
```

### 3.4 Deploy Backend Application

```bash
# Clone your repository (or upload files)
git clone <your_repo_url>
cd authentication/backend

# Copy .env.example to .env
cp .env.example .env

# Edit .env with RDS credentials
nano .env
```

**Update .env:**
```
PORT=5000
DATABASE_URL=postgresql://postgres:<PASSWORD>@<RDS_ENDPOINT>:5432/authdb
JWT_SECRET=<GENERATE_STRONG_SECRET>
JWT_EXPIRY=7d
EMAIL_USER=<YOUR_EMAIL>
EMAIL_PASS=<YOUR_APP_PASSWORD>
CLIENT_URL=https://<YOUR_DOMAIN>
NODE_ENV=production
```

```bash
# Install dependencies
npm install

# Start with PM2
pm2 start server.js --name "passwordless-auth"
pm2 startup
pm2 save

# Check status
pm2 status
pm2 logs
```

### 3.5 Setup Reverse Proxy (Nginx)

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/default
```

**Replace content with:**
```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;

    server_name _;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://localhost:5000/health;
        access_log off;
    }
}
```

```bash
# Test configuration
sudo nginx -t

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Restart Nginx to apply changes
sudo systemctl restart nginx
```

### 3.6 Setup SSL with Certbot (Optional but Recommended)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificate (requires domain)
sudo certbot certonly --nginx -d <your_domain.com>

# Auto-renewal setup
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## Phase 4: Frontend Deployment (AWS S3 + CloudFront)

### 4.1 Build Frontend

```bash
cd frontend
npm install
npm run build
# Creates 'dist' folder with optimized build
```

### 4.2 Create S3 Bucket

1. **Go to S3 Console**
   - Services → S3 → Create bucket

2. **Configuration**
   - Bucket name: `passwordless-auth-frontend-<random>`
   - Region: us-east-1
   - Uncheck: Block all public access (for CloudFront)
   - Click: Create

### 4.3 Upload Frontend Build

```bash
# Using AWS CLI
aws s3 sync dist/ s3://passwordless-auth-frontend-<random>/ --delete

# Or use S3 console: Upload all files from dist/
```

### 4.4 Configure S3 for Static Website

1. Go to S3 bucket → Properties
2. Static website hosting: Enable
   - Index document: `index.html`
   - Error document: `index.html` (for SPA routing)
3. Save

### 4.5 Create CloudFront Distribution

1. **Go to CloudFront Console**
   - Services → CloudFront → Create distribution

2. **Origin Configuration**
   - Origin domain: Select your S3 bucket
   - Use OAI (Origin Access Identity): Create new
   - Bucket policy: Yes (auto-update)

3. **Default Cache Behavior**
   - Allowed HTTP methods: GET, HEAD, OPTIONS
   - Compress objects automatically: Yes
   - Cache policy: Default cache policy

4. **Distribution Settings**
   - Default root object: `index.html`
   - Custom error response:
     - Error code: 404
     - Response page path: `/index.html`
     - HTTP response code: 200
   - Enable access logs: Yes (optional)

5. **Create Distribution**
   - Wait ~15 minutes for distribution to deploy

### 4.6 Update Frontend API URL

Before rebuilding, update the backend URL:

```javascript
// frontend/src/api/axios.js
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://<your_backend_domain>/api';
```

Then rebuild and upload to S3:
```bash
npm run build
aws s3 sync dist/ s3://passwordless-auth-frontend-<random>/ --delete
```

---

## Phase 5: Domain Setup (Route 53)

### 5.1 Register Domain (Optional)

1. Go to Route 53 → Domains → Register domain
2. Choose your domain name
3. Complete registration
4. Enable auto-renewal

### 5.2 Create Route 53 Record Set

1. Go to Route 53 → Hosted zones
2. Create hosted zone for your domain
3. Add records:

**Record 1 (Frontend):**
- Name: `www` or leave empty
- Type: A (or CNAME)
- Value: CloudFront distribution domain
- Routing policy: Simple

**Record 2 (Backend):**
- Name: `api`
- Type: A
- Value: EC2 Elastic IP
- Routing policy: Simple

### 5.3 Update Nameservers

1. Copy nameservers from Route 53 hosted zone
2. Go to your domain registrar
3. Update nameservers to Route 53 nameservers
4. Wait 24-48 hours for propagation

---

## Phase 6: Setup Production Email (AWS SES)

### 6.1 Verify Email Address

1. Go to SES Console → Email Addresses
2. Click: Verify a New Email Address
3. Enter your email
4. Click verification link in email

### 6.2 Request Production Access

1. Go to SES Console → Sending Limits
2. Request limit increase from 1 to higher (if needed)
3. Wait for approval (usually instant)

### 6.3 Update Backend to Use SES

```bash
# Install AWS SDK
npm install @aws-sdk/client-ses
```

**Create utils/sesEmail.js:**
```javascript
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

const sesClient = new SESClient({ region: process.env.AWS_REGION });

export const sendOtpEmailSES = async (email, otp) => {
  const params = {
    Source: process.env.EMAIL_USER,
    Destination: { ToAddresses: [email] },
    Message: {
      Subject: { Data: 'Your OTP for Passwordless Authentication' },
      Body: { Html: { Data: htmlContent } }
    }
  };

  const command = new SendEmailCommand(params);
  await sesClient.send(command);
};
```

---

## Phase 7: Monitoring & Maintenance

### 7.1 CloudWatch Monitoring

1. **EC2 Instance Monitoring**
   - CloudWatch → Dashboards
   - Add metrics: CPU, Network, Disk

2. **RDS Monitoring**
   - CloudWatch → Metrics → RDS
   - Monitor: CPU, database connections, storage

3. **Application Logging**
   - PM2 logs: `pm2 logs passwordless-auth`
   - Nginx logs: `/var/log/nginx/access.log`

### 7.2 Alarms

1. Create CloudWatch alarms for:
   - High CPU usage
   - Disk space low
   - Database connection errors
   - High error rate

```bash
# Example: EC2 CPU alarm
aws cloudwatch put-metric-alarm \
  --alarm-name HighCPUUsage \
  --alarm-description "Alert when CPU exceeds 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold
```

### 7.3 Database Backups

1. RDS automatically backs up daily
2. Retention: 7 days (configurable)
3. Manual snapshot:
   ```bash
   aws rds create-db-snapshot \
     --db-instance-identifier passwordless-auth-db \
     --db-snapshot-identifier backup-$(date +%Y%m%d-%H%M%S)
   ```

### 7.4 Log Rotation

```bash
# SSH into EC2
pm2 logs --lines 1000  # View recent logs
pm2 logs --err         # View error logs
```

---

## Phase 8: Security Hardening

### 8.1 EC2 Security

```bash
# SSH into EC2
sudo apt install -y fail2ban
sudo systemctl start fail2ban

# Configure firewall
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

### 8.2 Database Security

- Always use encrypted connections (SSL)
- Restrict security group to only EC2 instance
- Use strong master password
- Enable encryption at rest
- Regular backups

### 8.3 Environment Variables

Never commit `.env` to git:
```bash
echo ".env" >> .gitignore
```

Use AWS Secrets Manager for production:
```bash
aws secretsmanager create-secret \
  --name passwordless-auth-env \
  --secret-string file://env.json
```

### 8.4 HTTPS/SSL

```bash
# For Nginx with Certbot
sudo certbot certonly --nginx -d yourdomain.com
sudo certbot renew --dry-run
```

---

## Phase 9: Cost Optimization

### 9.1 Estimated Monthly Costs

| Service | Cost | Notes |
|---------|------|-------|
| EC2 t2.micro | Free | 750 hrs/month free tier |
| RDS db.t3.micro | ~$10-15 | 750 hrs/month free tier |
| S3 | ~$1 | 5 GB free storage |
| CloudFront | ~$0.085/GB | First 1 TB free |
| Data Transfer | ~$0.09/GB | Out only |
| **Total** | **~$15-30/month** | Very cost-effective |

### 9.2 Cost Reduction Tips

1. Use free tier instances (t2.micro)
2. Setup auto-scaling for production traffic
3. Use CloudFront caching (reduce S3 calls)
4. Compress API responses
5. Monitor unused resources

---

## Phase 10: Troubleshooting

### 10.1 Backend Issues

**502 Bad Gateway:**
```bash
# Check if Node.js is running
pm2 status

# Restart application
pm2 restart passwordless-auth

# Check logs
pm2 logs passwordless-auth
```

**Database Connection Failed:**
```bash
# Test connection
psql -h <RDS_ENDPOINT> -U postgres -d authdb

# Check security group
aws ec2 describe-security-groups
```

### 10.2 Frontend Issues

**CloudFront returns 403:**
- Check S3 bucket policy
- Verify OAI permissions
- Clear CloudFront cache

**SPA routing not working:**
- Add error.html pointing to index.html
- Configure CloudFront error responses

### 10.3 Email Issues

**OTP not arriving:**
- Check SES verified addresses
- Verify SES is in production (not sandbox)
- Check email bounce rate
- Review SES logs

---

## Phase 11: Post-Deployment

### 11.1 Domain Configuration

Update frontend config:
```javascript
const API_BASE_URL = 'https://api.yourdomain.com';
```

### 11.2 SSL Certificate Renewal

```bash
# Test renewal
sudo certbot renew --dry-run

# Auto-renewal with systemd timer
sudo systemctl status certbot.timer
```

### 11.3 Monitoring Dashboard

Create CloudWatch dashboard:
```bash
aws cloudwatch put-dashboard \
  --dashboard-name PasswordlessAuthDashboard \
  --dashboard-body file://dashboard.json
```

### 11.4 Performance Testing

```bash
# Test backend performance
ab -n 1000 -c 10 https://api.yourdomain.com/health

# Test frontend load
npm install -g lighthouse
lighthouse https://yourdomain.com --view
```

---

## Scaling for Production

### Option 1: Multi-AZ Deployment

```bash
# RDS Multi-AZ
aws rds modify-db-instance \
  --db-instance-identifier passwordless-auth-db \
  --multi-az

# EC2 Auto Scaling Group
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name passwordless-auth-asg \
  --availability-zones us-east-1a us-east-1b \
  --launch-configuration-name passwordless-auth-lc \
  --min-size 2 --max-size 6 --desired-capacity 2
```

### Option 2: Load Balancer

```bash
# Application Load Balancer
aws elbv2 create-load-balancer \
  --name passwordless-auth-alb \
  --subnets subnet-xxxxxxxx subnet-yyyyyyyy \
  --security-groups sg-xxxxxxxx
```

### Option 3: API Gateway + Lambda

For serverless deployment:
- Migrate Node.js to AWS Lambda
- Use API Gateway for routing
- Use DynamoDB instead of RDS (optional)

---

## Support & Resources

- AWS Documentation: https://docs.aws.amazon.com
- AWS Support: https://support.aws.amazon.com
- EC2 Documentation: https://docs.aws.amazon.com/ec2/
- RDS Documentation: https://docs.aws.amazon.com/rds/
- S3 Documentation: https://docs.aws.amazon.com/s3/
- CloudFront Documentation: https://docs.aws.amazon.com/cloudfront/

---

## Checklist Before Going Live

- [ ] Database backups configured
- [ ] SSL certificate installed
- [ ] Environment variables set
- [ ] Security groups configured
- [ ] Application logging enabled
- [ ] CloudWatch alarms created
- [ ] Domain name configured
- [ ] Email verification working
- [ ] Load testing completed
- [ ] Disaster recovery plan documented
- [ ] Team access credentials shared securely
- [ ] Monitoring dashboard created

---

Congratulations! Your Passwordless Authentication System is now deployed on AWS! 🎉
