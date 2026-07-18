# 🚀 Complete Startup Guide - Resume Analyzer v2.0

## ⚡ Quick Start (5 Minutes)

### Step 1: Prepare Your Environment
```bash
# Navigate to project folder
cd "RESUME ANALYZER"

# Install all dependencies at once
npm run install:all
```

### Step 2: Configure Google API Key
```bash
# Go to server directory
cd server

# Copy example env file
cp .env.example .env

# Edit .env with your API key
# GOOGLE_API_KEY=your_actual_key_here
```

**Don't have an API key?**
1. Go to https://ai.google.dev/
2. Click "Get API Key"
3. Create a new key
4. Copy it to `server/.env`

### Step 3: Start the Application

**Option A: Use Root Package Script (Recommended)**
```bash
# From project root
npm start
# This automatically starts both server and client
```

**Option B: Manual (Use 2 Terminals)**

Terminal 1 - Backend:
```bash
cd server
npm run dev
# Wait for: "Server running on http://localhost:5000"
```

Terminal 2 - Frontend:
```bash
cd client
npm run dev
# Wait for: "http://localhost:5173"
```

### Step 4: Open Application
Visit http://localhost:5173 in your browser

---

## 📋 Detailed Setup Instructions

### Prerequisites Check
Before starting, ensure you have:
- ✅ Node.js v16+ (`node --version`)
- ✅ npm v7+ (`npm --version`)
- ✅ Internet connection (for Google Gemini API)
- ✅ Google API Key from https://ai.google.dev/

### Full Installation Process

#### 1. Clone/Navigate to Project
```bash
cd Desktop
cd "RESUME ANALYZER"
```

#### 2. Install Root Dependencies
```bash
npm install
# Creates node_modules for concurrently
```

#### 3. Install Server Dependencies
```bash
cd server
npm install
# Installs: express, cors, multer, pdf-parse, @google/generative-ai, dotenv
```

#### 4. Configure Server
```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your values:
# GOOGLE_API_KEY=sk-...your-key...
# PORT=5000
# NODE_ENV=development
```

#### 5. Install Client Dependencies
```bash
cd ../client
npm install
# Installs: react, react-dom, axios, tailwindcss, vite
```

#### 6. Verify Installation
```bash
# From client directory
npm run build
# Should complete without errors
```

---

## 🎯 Starting the Application

### Method 1: Automatic (Easiest)
```bash
# From project root
cd "RESUME ANALYZER"
npm start
# Both servers start automatically
```

### Method 2: Manual Control (Recommended for Development)

**Terminal 1 - Backend Server:**
```bash
cd server
npm run dev
```

Expected output:
```
🚀 Server running on http://localhost:5000
📝 API endpoint: POST http://localhost:5000/upload
```

**Terminal 2 - Frontend Server:**
```bash
cd client
npm run dev
```

Expected output:
```
VITE v... ready in 123 ms

➜  Local:   http://localhost:5173/
```

### Method 3: Production Mode
```bash
# Build frontend
cd client
npm run build

# Start backend (production)
cd ../server
npm start
```

---

## ✅ Verification Checklist

### Browser (http://localhost:5173)
- [ ] Application loads
- [ ] No console errors (F12 to check)
- [ ] Header displays "Resume Analyzer"
- [ ] Upload area is visible
- [ ] "Analyze Resume" button present

### Server (Terminal)
- [ ] Port 5000 is listening
- [ ] No "Cannot find module" errors
- [ ] No API key errors

### Upload Test
- [ ] Can select PDF file
- [ ] File name displays
- [ ] Can paste job description
- [ ] "Analyze Resume" button works

### Results Test
- [ ] Gets analysis without error
- [ ] Shows ATS Score (0-100)
- [ ] Shows Job Match % (0-100)
- [ ] Shows tabs: Overview, Keywords, Skills, Strengths, Formatting, Tech, Projects

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process on port 5000
lsof -i :5000

# Kill it (macOS/Linux)
kill -9 <PID>

# Windows: Use Task Manager or
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### API Key Not Working
- [ ] Key starts with `sk-` or similar
- [ ] Key is in `server/.env`
- [ ] Server restarted after updating `.env`
- [ ] No extra spaces in `.env`

### "Cannot find module" Errors
```bash
# Delete node_modules and reinstall
rm -rf server/node_modules client/node_modules
npm run install:all
```

### CORS Errors
- Backend must be running on port 5000
- Frontend must be running on port 5173
- Check `/upload` endpoint exists in server

### PDF Upload Fails
- File must be PDF format
- File must be < 10MB
- Check browser console for specific error

---

## 📊 Project Structure

```
RESUME ANALYZER/
├── server/
│   ├── index.js          ← Main API server
│   ├── .env             ← Your API key (created)
│   ├── .env.example     ← Template
│   ├── package.json
│   ├── uploads/         ← Uploaded PDFs
│   └── node_modules/
├── client/
│   ├── src/
│   │   ├── App.jsx      ← React component
│   │   ├── App.css      ← Styling
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── node_modules/
├── package.json         ← Root config
├── README.md
├── QUICK_START.md
├── SETUP_GUIDE.md
└── STARTUP.md          ← This file
```

---

## 🔑 Environment Variables Reference

### server/.env
```env
# REQUIRED
GOOGLE_API_KEY=your_api_key_here

# OPTIONAL (defaults shown)
PORT=5000
NODE_ENV=development
```

### Available API Endpoints

#### POST /upload
Upload resume PDF and analyze
```bash
curl -X POST http://localhost:5000/upload \
  -F "resume=@resume.pdf" \
  -F "jobDescription=Software Engineer description"
```

Response:
```json
{
  "success": true,
  "analysis": {
    "atsScore": 85,
    "jobMatch": 78,
    "missingKeywords": [...],
    "skillsGap": [...],
    "strengths": [...],
    "weaknesses": [...],
    "formattingTips": [...],
    "technologiesToLearn": [...],
    "recommendedProjects": [...]
  }
}
```

#### GET /health
Check if server is running
```bash
curl http://localhost:5000/health
```

---

## 📚 Additional Resources

- **README.md** - Project overview
- **QUICK_START.md** - 5-minute quick start
- **INSTALLATION.md** - Detailed installation
- **FEATURES.md** - Feature documentation
- **DEVELOPER_GUIDE.md** - Code architecture
- **VERIFICATION_CHECKLIST.md** - Testing guide

---

## 🆘 Need Help?

1. **Check the console** - F12 in browser, look for error messages
2. **Check server logs** - Terminal where server is running
3. **Verify API key** - Make sure it's in server/.env
4. **Restart everything** - Kill servers and start fresh
5. **Clear cache** - Delete node_modules and reinstall: `npm run install:all`

---

## 💡 Tips

- Use `npm run dev` in server for auto-restart on changes
- Use `npm run dev` in client for hot reload
- Keep both servers running while developing
- Check browser DevTools (F12) for network errors
- Check terminal output for API errors

---

**Version**: 2.0.0  
**Last Updated**: May 2026  
**Status**: Production Ready ✅
