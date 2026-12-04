# E-Procure Development Setup Guide

Complete guide for setting up and running the E-Procure development environment locally.

## Project Overview

E-Procure is a full-stack procurement and inventory management application built with:
- **Frontend:** React.js with modern UI components
- **Backend:** Node.js with Express.js REST API
- **Database:** MongoDB (local or Atlas)
- **Deployment:** Docker, Docker Compose, Vercel

## System Requirements

### Minimum Requirements
- **OS:** Windows, macOS, or Linux
- **Node.js:** 14.x or higher
- **npm:** 6.x or higher
- **Git:** Latest version
- **MongoDB:** 4.4+ (local or Atlas account)
- **RAM:** 2GB minimum
- **Disk Space:** 2GB minimum

### Recommended Setup
- **Node.js:** 18.x LTS or higher
- **RAM:** 4GB or more
- **SSD:** 10GB available space
- **Code Editor:** VS Code with Copilot extension

## Installation Steps

### 1. Clone Repository

```bash
git clone https://github.com/Siamulala/E-Procure.git
cd E-Procure
```

### 2. Install Dependencies

**Option A: Individual Installation (Recommended for Development)**

```bash
# Frontend setup
cd frontend
npm install
cd ..

# Backend setup
cd backend
npm install
cd ..
```

**Option B: Root Installation (Legacy)**

```bash
# From root directory
npm install
```

### 3. Configure Environment Variables

#### Backend Configuration

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/eprocure
JWT_SECRET=your-development-secret-key-change-in-production
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

#### Frontend Configuration

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENV=development
```

### 4. Database Setup

#### Option A: Local MongoDB

**Windows:**
```bash
# Download MongoDB Community Edition
# From: https://www.mongodb.com/try/download/community

# Install and start MongoDB service
# Default connection: mongodb://127.0.0.1:27017

# In backend/.env, ensure:
MONGODB_URI=mongodb://127.0.0.1:27017/eprocure
```

**macOS (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

#### Option B: MongoDB Atlas (Cloud)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account and cluster
3. Get connection string
4. In `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/eprocure
   ```

### 5. Gmail Setup (Optional - For Password Reset)

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Step Verification
3. Generate App Password:
   - Settings → Security → App passwords
   - Select "Mail" and "Windows Computer"
   - Copy generated password
4. In `backend/.env`:
   ```env
   GMAIL_USER=your-email@gmail.com
   GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
   ```

## Running the Application

### Method 1: Separate Terminal Windows (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# Backend running at http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
# Frontend running at http://localhost:3000
# Browser automatically opens
```

### Method 2: Docker Compose (Full Stack)

```bash
# From root directory
docker-compose up -d

# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# MongoDB: localhost:27017

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Method 3: Root npm Scripts (If Configured)

```bash
npm run dev
# Starts both frontend and backend concurrently
```

## Verification

### Check Backend Health

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "connected"
}
```

### Check Frontend

Open browser:
```
http://localhost:3000
```

Should see login page.

### Test API Connection

Frontend should successfully connect to backend:
1. Open browser DevTools (F12)
2. Network tab should show API requests
3. No CORS errors should appear

## Development Workflow

### Code Structure

```
E-Procure/
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API calls
│   │   ├── utils/          # Utilities
│   │   ├── styles/         # CSS files
│   │   └── App.js
│   └── public/             # Static assets
│
├── backend/
│   ├── routes/             # API endpoints
│   ├── models/             # Database schemas
│   └── server.js
│
└── [Documentation]
```

### Making Changes

#### Frontend Changes

```bash
cd frontend

# Make changes to src/pages/Dashboard.js (for example)
# Frontend auto-reloads on save (Hot Module Reloading)

# No need to restart - browser updates automatically
```

#### Backend Changes

```bash
cd backend

# Make changes to routes/items.js (for example)

# Option 1: Automatic reload
npm run dev  # Uses nodemon

# Option 2: Manual restart
npm start
```

### Git Workflow

```bash
# Update from remote
git fetch origin
git pull origin develop

# Create feature branch
git checkout -b feature/my-feature-name

# Make changes
# Test thoroughly
git add .
git commit -m "feat(component): Add new feature"

# Push branch
git push origin feature/my-feature-name

# Create Pull Request on GitHub
```

## Common Tasks

### View Application Logs

**Backend Logs:**
```bash
cd backend
npm start
# Logs appear in terminal
```

**Frontend Errors:**
- Open browser DevTools (F12)
- Console tab shows errors
- Network tab shows API requests

### Reset Database

```bash
# If using local MongoDB
# Delete data files

# If using Atlas
# In MongoDB Atlas dashboard, delete and recreate cluster
# Update MONGODB_URI in backend/.env

# Restart backend
cd backend
npm start
```

### Rebuild Frontend

```bash
cd frontend
rm -rf node_modules build
npm install
npm start
```

### Test Production Build

```bash
cd frontend
npm run build
npm run serve build
# Frontend build available at http://localhost:5000
```

## Troubleshooting

### "Port 3000 already in use"

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 npm start
```

### "Cannot connect to MongoDB"

```bash
# 1. Check if MongoDB is running
# Windows: Check Services for MongoDB
# macOS: brew services list
# Linux: systemctl status mongodb

# 2. Check connection string in backend/.env
MONGODB_URI=mongodb://127.0.0.1:27017/eprocure

# 3. Test connection
mongosh mongodb://127.0.0.1:27017

# 4. If using Atlas, verify:
# - Network access IP whitelist includes your IP
# - Username/password are correct
# - Cluster is running
```

### "Module not found"

```bash
# Remove node_modules and reinstall
cd frontend  # or cd backend
rm -rf node_modules package-lock.json
npm install
```

### "CORS errors from frontend"

```bash
# Backend should have CORS enabled
# Check backend/server.js for:
const cors = require('cors');
app.use(cors({
  origin: ['http://localhost:3000'],
  credentials: true
}));

# Restart backend: npm start
```

### "API requests return 401 Unauthorized"

```bash
# 1. Check if logged in (look for token in localStorage)
# Browser DevTools → Application → Local Storage

# 2. Login again
# Try the login form

# 3. Check token expiration (24 hours)
# Generate new token by logging in

# 4. Verify backend JWT_SECRET matches
# In backend/.env: JWT_SECRET=your-secret
```

### "Build fails"

```bash
# Clear cache and rebuild
cd frontend
rm -rf node_modules .cache build package-lock.json
npm install
npm run build
```

## Development Tools

### Recommended VS Code Extensions

```json
{
  "extensions": [
    "GitHub.copilot",
    "msjsdiag.debugger-for-chrome",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "MongoDB.mongodb-vscode",
    "ms-azuretools.vscode-docker"
  ]
}
```

### Browser DevTools

**Frontend Debugging:**
1. Open Chrome DevTools (F12)
2. Console tab: See errors and logs
3. Network tab: See API requests
4. React DevTools extension: Inspect components
5. Redux DevTools: Inspect state (if using Redux)

**Backend Debugging:**
1. Add `console.log()` statements
2. Use `npm run dev` with nodemon for auto-reload
3. Check error logs in terminal

### MongoDB GUI

**Option 1: MongoDB Compass (Official)**
```bash
# Download from: https://www.mongodb.com/products/compass
# Connect to: mongodb://localhost:27017
# Browse collections and data visually
```

**Option 2: VS Code Extension**
- Install "MongoDB for VS Code"
- Connect to your MongoDB
- Browse databases and collections

## Performance Optimization

### Frontend

```bash
# Analyze bundle size
npm run build
npm install -g source-map-explorer
source-map-explorer 'build/static/js/*.js'

# Monitor performance
npm start  # Open DevTools → Performance tab
```

### Backend

```bash
# Enable detailed logging
DEBUG=eprocure* npm start

# Monitor with nodemon
npm run dev
```

## Security Checklist

- [ ] Never commit `.env` files
- [ ] Use `.env.example` for templates
- [ ] Change JWT_SECRET in production
- [ ] Use strong passwords for MongoDB Atlas
- [ ] Enable 2FA for GitHub account
- [ ] Use HTTPS in production
- [ ] Restrict MongoDB network access
- [ ] Update dependencies regularly

## Production Deployment

### Build Production Bundle

**Frontend:**
```bash
cd frontend
npm run build
# Output: frontend/build/
```

**Backend:**
```bash
cd backend
# Already production-ready
# Just ensure dependencies installed: npm install
```

### Deploy Frontend

**Vercel (Recommended):**
```bash
npm install -g vercel
cd frontend
vercel login
vercel --prod
```

**Docker:**
```bash
docker build -f frontend/Dockerfile -t eprocure-frontend:latest .
docker run -p 3000:3000 eprocure-frontend:latest
```

### Deploy Backend

**Traditional Server:**
```bash
# Install dependencies
cd backend
npm install

# Configure production .env
cp .env.example .env
# Edit with production values

# Start with process manager
npm install -g pm2
pm2 start server.js --name "eprocure-backend"
```

**Docker:**
```bash
docker build -f backend/Dockerfile -t eprocure-backend:latest .
docker run -p 5000:5000 eprocure-backend:latest
```

## Documentation References

- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)
- [Monorepo Structure](MONOREPO_STRUCTURE.md)
- [File Upload Support](UPLOAD_FILE_SUPPORT.md)
- [Implementation Summary](IMPLEMENTATION_SUMMARY.md)

## Getting Help

### Debugging Steps

1. **Check logs** - Look at terminal output
2. **Check browser console** - F12 → Console tab
3. **Check network requests** - F12 → Network tab
4. **Clear cache** - `rm -rf node_modules` and reinstall
5. **Check environment** - Verify `.env` files
6. **Review recent changes** - Check git diff

### Resources

- [React Documentation](https://react.dev)
- [Express Documentation](https://expressjs.com)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Node.js Documentation](https://nodejs.org/docs)

### Support Channels

1. Check relevant README files
2. Search existing GitHub issues
3. Create new GitHub issue with:
   - Description of problem
   - Steps to reproduce
   - Error messages
   - Environment info (OS, Node version, etc.)

## Next Steps

1. ✅ Install all dependencies
2. ✅ Configure environment variables
3. ✅ Start MongoDB
4. ✅ Run backend: `cd backend && npm start`
5. ✅ Run frontend: `cd frontend && npm start`
6. ✅ Login with test account
7. ✅ Explore features
8. ✅ Make first code change
9. ✅ Create feature branch and PR

## Tips & Tricks

### Speed Up Development

```bash
# Use npm ci for faster installs
npm ci  # Instead of npm install

# Cache dependencies
npm cache clean --force

# Monitor with nodemon
npm install -g nodemon
nodemon server.js
```

### Useful Commands

```bash
# Check if ports are in use
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# View running processes
tasklist | findstr node

# Kill process by name
taskkill /IM node.exe /F

# Check git status
git status
git log --oneline

# Stash changes
git stash
git stash pop
```

### Hot Module Reloading

Frontend supports HMR - changes appear instantly without manual refresh:
```bash
cd frontend
npm start
# Edit src/pages/Dashboard.js
# Saves automatically update in browser
```

---

**Last Updated:** 2024
**Maintained By:** E-Procure Development Team
