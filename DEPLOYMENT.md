# Deployment Guide

Deploy MindCanvas to production on various platforms.

## Pre-Deployment Checklist

- [ ] Update `JWT_SECRET` in `.env` (use a strong random string)
- [ ] Change `NODE_ENV=production` in `.env`
- [ ] Set up MongoDB Atlas or production database
- [ ] Update `MONGODB_URI` to production database
- [ ] Set `CORS` origin to your domain
- [ ] Enable HTTPS/SSL certificates
- [ ] Set up environment variables on hosting platform
- [ ] Test all functionality locally first
- [ ] Set up error logging/monitoring
- [ ] Configure backup strategy for database
- [ ] Test auto-save functionality
- [ ] Verify image upload limits (50MB)

## Environment Variables

### Production `.env`
```env
MONGODB_URI=mongodb+srv://prod_user:prod_password@cluster.mongodb.net/mindcanvas
JWT_SECRET=generate_a_very_strong_random_string_here_min_32_chars
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=production
```

**Generate strong JWT_SECRET:**
```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[System.Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))

# Or use online tool: https://randomkeygen.com/
```

## Deployment Platforms

### 1. Heroku (Easiest)

#### Prerequisites
- Heroku account (free tier available)
- Heroku CLI installed
- Git repository initialized

#### Steps
```bash
# Login to Heroku
heroku login

# Create Heroku app
heroku create mindcanvas-app

# Add MongoDB Atlas
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set JWT_SECRET=your_generated_secret
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

#### Free Tier Limitations
- App sleeps after 30 mins of inactivity
- MongoDB: 512MB storage
- Recommended upgrade to paid tiers for production

---

### 2. AWS EC2

#### Instance Setup
```bash
# Launch EC2 instance (Ubuntu 20.04 LTS)
# SSH into instance
ssh -i key.pem ubuntu@instance-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB (optional, use Atlas instead)
# Or connect to MongoDB Atlas

# Clone repository
git clone https://github.com/username/mindcanvas.git
cd mindcanvas

# Install dependencies
npm install

# Create .env file
nano .env
# Add all environment variables

# Install PM2 for process management
npm install -g pm2

# Start application with PM2
pm2 start server.js --name mindcanvas

# Save PM2 configuration
pm2 save

# Start PM2 on system reboot
pm2 startup

# Setup Nginx as reverse proxy
sudo apt-get install -y nginx
sudo nano /etc/nginx/sites-available/default

# Configure HTTPS with Let's Encrypt
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

#### Nginx Configuration
```nginx
server {
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
}

server {
    if ($host = yourdomain.com) {
        return 301 https://$host$request_uri;
    }
    listen 80;
    server_name yourdomain.com;
    return 404;
}
```

---

### 3. DigitalOcean (Droplet)

#### Setup Steps
```bash
# Create Ubuntu droplet via DigitalOcean dashboard
# SSH into droplet
ssh root@droplet_ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
apt-get install -y nodejs

# Install Git
apt-get install -y git

# Create app directory
mkdir -p /var/www/mindcanvas
cd /var/www/mindcanvas

# Clone repository
git clone https://github.com/username/mindcanvas.git .

# Install dependencies
npm install

# Create .env file
nano .env

# Install Nginx
apt-get install -y nginx

# Install Certbot for HTTPS
apt-get install -y certbot python3-certbot-nginx

# Obtain SSL certificate
certbot --nginx -d yourdomain.com

# Install Supervisor for process management
apt-get install -y supervisor

# Create supervisor config
nano /etc/supervisor/conf.d/mindcanvas.conf
```

#### Supervisor Configuration
```ini
[program:mindcanvas]
directory=/var/www/mindcanvas
command=/usr/bin/node server.js
autostart=true
autorestart=true
user=www-data
environment=NODE_ENV=production,PATH=/usr/local/bin
stdout_logfile=/var/log/mindcanvas/out.log
stderr_logfile=/var/log/mindcanvas/err.log
```

```bash
# Start supervisor
supervisorctl reread
supervisorctl update
supervisorctl start mindcanvas

# Check status
supervisorctl status
```

---

### 4. Railway (Modern & Easy)

#### Steps
1. Push code to GitHub
2. Go to [railway.app](https://railway.app)
3. Click "New Project" → "Deploy from GitHub"
4. Select your repository
5. Add MongoDB service
6. Set environment variables in project settings
7. Deploy automatically

#### Environment Variables in Railway
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mindcanvas
JWT_SECRET=your_generated_secret
NODE_ENV=production
PORT=5000
```

---

### 5. Vercel (Frontend + Serverless)

Not recommended for this full-stack app as it requires a long-running Node server.

---

## Database Setup

### MongoDB Atlas (Recommended)

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create account and cluster
3. Create database user with strong password
4. Get connection string
5. Whitelist your server IP
6. Update `MONGODB_URI` in production `.env`

```
mongodb+srv://username:password@cluster.mongodb.net/mindcanvas?retryWrites=true&w=majority
```

### MongoDB Local Server (Not Recommended for Production)

```bash
# Install MongoDB
sudo apt-get install -y mongodb

# Start service
sudo systemctl start mongodb

# Enable on startup
sudo systemctl enable mongodb

# Verify
mongo --version
```

---

## Scaling Considerations

### Horizontal Scaling
1. Use load balancer (Nginx, HAProxy)
2. Run multiple Node instances
3. Use PM2 cluster mode:
   ```bash
   pm2 start server.js -i max --name mindcanvas
   ```

### Vertical Scaling
1. Increase server RAM
2. Optimize database queries
3. Enable Redis caching
4. Compress image data

### Performance Optimization
```bash
# Enable gzip compression in Nginx
gzip on;
gzip_types text/plain application/json;

# Set up caching
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=my_cache:10m;
```

---

## Monitoring & Logging

### PM2 Monitoring
```bash
# Install PM2 Plus (monitoring)
pm2 install pm2-auto-pull

# Monitor in real-time
pm2 monit

# Check logs
pm2 logs mindcanvas

# Generate report
pm2 report
```

### Error Tracking (Sentry)
```bash
npm install @sentry/node

# In server.js
import * as Sentry from "@sentry/node";
Sentry.init({ dsn: "your-sentry-dsn" });
```

### Log Aggregation
- Use services like LogRocket, Datadog, or ELK Stack
- Monitor database performance
- Track API response times
- Alert on errors

---

## Backup Strategy

### MongoDB Backup
```bash
# Manual backup
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/mindcanvas" --out=./backup

# Restore
mongorestore --uri="mongodb+srv://user:pass@cluster.mongodb.net/mindcanvas" ./backup

# Enable MongoDB Atlas automated backups
# In Atlas: Backup → Automated Backups → Enable
```

### Application Backup
```bash
# Use Git for code versioning
# Keep regular commits
# Use CI/CD for automatic deployments
```

---

## CI/CD Setup (GitHub Actions)

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Heroku
        uses: AkhileshNS/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "mindcanvas-app"
          heroku_email: "your-email@example.com"
```

---

## Security Hardening

### HTTPS/SSL
- Always use HTTPS in production
- Use Let's Encrypt (free) or AWS Certificate Manager
- Redirect HTTP to HTTPS
- Set HSTS header

### CORS Configuration
```javascript
// In server.js
app.use(cors({
  origin: ['https://yourdomain.com'],
  credentials: true,
  optionsSuccessStatus: 200
}));
```

### Rate Limiting
```javascript
const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use(limiter);
```

### Security Headers
```javascript
const helmet = require("helmet");
app.use(helmet());
```

### Input Validation
- Validate all inputs server-side
- Use MongoDB injection protection
- Sanitize user inputs
- Use parameterized queries (Mongoose does this)

---

## Troubleshooting Production Issues

### Port Already in Use
```bash
# Find process on port
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Database Connection Issues
```bash
# Test connection
mongo "mongodb+srv://user:pass@cluster.mongodb.net/test"

# Check network access in Atlas
# Go to Security → Network Access → Add current IP
```

### Memory Leaks
```bash
# Monitor memory usage
pm2 monit

# Generate heap dump
node --inspect server.js
# Visit chrome://inspect
```

### High CPU Usage
```bash
# Profile with clinic.js
npm install -g clinic
clinic doctor -- node server.js
```

---

## Cost Estimation

| Platform | Tier | Price | Details |
|----------|------|-------|---------|
| Heroku | Free | $0 | Sleeps after 30 mins |
| Heroku | Eco | $7/month | Always awake |
| AWS EC2 | t2.micro | $9/month | 1GB RAM |
| DigitalOcean | Basic | $5/month | 1GB RAM |
| MongoDB Atlas | M0 | Free | 512MB storage |
| MongoDB Atlas | M2 | $9/month | 10GB storage |

---

## Post-Deployment

1. **Test all features** in production environment
2. **Set up monitoring** for uptime and performance
3. **Enable backups** for database
4. **Configure alerts** for errors and downtime
5. **Monitor logs** regularly
6. **Update dependencies** monthly
7. **Test disaster recovery** plan
8. **Document procedures** for team

---

## Performance Benchmarks

- **Latency:** < 100ms average response time
- **Throughput:** > 1000 requests/second
- **Memory:** < 150MB per Node instance
- **Database:** < 50ms query time
- **Uptime:** 99.5% SLA

---

## Support & Documentation

- Express.js: [expressjs.com](https://expressjs.com)
- Mongoose: [mongoosejs.com](https://mongoosejs.com)
- Heroku: [devcenter.heroku.com](https://devcenter.heroku.com)
- MongoDB Atlas: [docs.atlas.mongodb.com](https://docs.atlas.mongodb.com)
- PM2: [pm2.keymetrics.io](https://pm2.keymetrics.io)

---

**Good luck with your deployment! 🚀**
