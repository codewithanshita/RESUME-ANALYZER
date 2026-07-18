# 🎯 Getting Started - Resume Analyzer v2.0

**Welcome!** This guide will get you up and running in **5 minutes**.

---

## ⚡ Super Quick Start (5 mins)

### 1️⃣ Install Everything
```bash
cd "RESUME ANALYZER"
npm run install:all
```

### 2️⃣ Add Your API Key
```bash
cd server
cp .env.example .env

# Edit .env:
# GOOGLE_API_KEY=your_key_here
# (Get free key from: https://ai.google.dev/)
```

### 3️⃣ Start Both Servers
```bash
# Back to root directory
cd ..
npm start
```

### 4️⃣ Open Browser
Visit: **http://localhost:5173**

### ✅ Done!
Upload a resume PDF and analyze it! 🎉

---

## 📋 Detailed Steps (If Quick Start Doesn't Work)

### Step 1: Get Google API Key
1. Go to https://ai.google.dev/
2. Click "Get API Key"
3. Create a new key
4. Copy the key (looks like: `AIzaSy...`)

### Step 2: Verify Node.js
```bash
# Check if Node.js is installed
node --version  # Should be v16+
npm --version   # Should be v7+
```

If not installed, download from https://nodejs.org/

### Step 3: Navigate to Project
```bash
cd Desktop
cd "RESUME ANALYZER"
```

### Step 4: Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies
cd client
npm install
cd ..
```

Or use shortcut:
```bash
npm run install:all
```

### Step 5: Configure Server
```bash
# Go to server directory
cd server

# Copy the example file
cp .env.example .env

# Edit .env file and add your API key
# Open in your editor and set:
# GOOGLE_API_KEY=AIzaSy...
# PORT=5000
# NODE_ENV=development
```

### Step 6: Start Backend Server
```bash
# From server directory
npm run dev

# You should see:
# 🚀 Server running on http://localhost:5000
# 📝 API endpoint: POST http://localhost:5000/upload
```

**Keep this terminal open!**

### Step 7: Start Frontend Server
**Open a NEW terminal** and run:
```bash
# From project root
cd client
npm run dev

# You should see:
# ➜  Local:   http://localhost:5173/
```

**Keep this terminal open too!**

### Step 8: Open Application
Open your browser and go to:
```
http://localhost:5173
```

You should see the Resume Analyzer interface!

---

## 🧪 Test It Out

1. **Upload a Resume:**
   - Click the upload area
   - Select a PDF file from your computer

2. **(Optional) Add Job Description:**
   - Paste a job description in the textarea

3. **Click "Analyze Resume":**
   - Wait 5-15 seconds for analysis

4. **View Results:**
   - See ATS Score and Job Match %
   - Click tabs to see:
     - Keywords
     - Skills Gap
     - Strengths & Weaknesses
     - Formatting Tips
     - Technologies to Learn
     - Recommended Projects

---

## 🆘 Troubleshooting

### Issue: "npm command not found"
→ Install Node.js from https://nodejs.org/

### Issue: Port 5000 already in use
```bash
# Find what's using port 5000
# Windows:
netstat -ano | findstr :5000

# Then kill it (replace PID with actual number)
taskkill /PID <PID> /F
```

### Issue: "GOOGLE_API_KEY not configured"
→ Make sure you:
1. Created `server/.env` file
2. Added your API key to it
3. Restarted the server

### Issue: "Cannot find module" errors
```bash
# Reinstall dependencies
rm -rf server/node_modules client/node_modules
npm run install:all
```

### Issue: Frontend shows blank page
→ Make sure:
1. Backend is running on port 5000
2. Frontend is on port 5173
3. Check DevTools (F12) for errors

---

## 📁 What You'll See

### When Server Starts:
```
🚀 Server running on http://localhost:5000
📝 API endpoint: POST http://localhost:5000/upload
```

### When Frontend Starts:
```
VITE v5.0.0 ready in 234 ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

---

## 🚀 Using the Application

### Uploading a Resume:
1. Click the upload box or drag a PDF
2. (Optional) Paste a job description
3. Click "Analyze Resume"
4. Wait for analysis (5-15 seconds)

### Viewing Results:
- **Overview**: ATS Score and Job Match
- **Keywords**: Missing keywords to add
- **Skills**: Skills you need to develop
- **Strengths**: What's good about your resume
- **Formatting**: Tips to improve structure
- **Tech**: Technologies to learn
- **Projects**: Project ideas to build

### Sharing Results:
- Click "Download Results" to get JSON file
- Click "Share Results" to copy summary
- Click "New Analysis" to analyze another resume

---

## 📚 Next: Learn More

After getting started, check out:

1. **[QUICK_START.md](QUICK_START.md)** - Quick actions guide
2. **[FEATURES.md](FEATURES.md)** - Complete feature list
3. **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Configuration details
4. **[STARTUP.md](STARTUP.md)** - Detailed startup guide
5. **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - How to test everything

---

## ✅ Verification Checklist

After starting, verify:
- [ ] Browser shows application
- [ ] No red errors in console (F12)
- [ ] Can select and upload PDF
- [ ] Shows loading spinner
- [ ] Results display without errors
- [ ] All tabs are clickable
- [ ] Download and Share buttons work

---

## 💡 Pro Tips

1. **Use `npm start` shortcut:**
   ```bash
   # Starts both servers automatically
   npm start
   ```

2. **Use development mode for auto-reload:**
   ```bash
   npm run server:dev  # Auto-restarts on code changes
   npm run client      # Hot reload on code changes
   ```

3. **Check API health:**
   ```bash
   curl http://localhost:5000/health
   ```

4. **Validate your setup:**
   ```bash
   npm validate
   ```

---

## 🎉 You're Ready!

Your Resume Analyzer is now set up and ready to use. Start analyzing resumes and get AI-powered feedback!

### Need Help?
- Check terminal for error messages
- Open browser DevTools (F12)
- See [STARTUP.md](STARTUP.md) for detailed troubleshooting

---

**Happy analyzing! 🚀**

**Version**: 2.0.0  
**Last Updated**: May 2026  
**Status**: Ready to Use ✅
