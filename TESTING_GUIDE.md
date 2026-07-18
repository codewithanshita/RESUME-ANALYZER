# 🧪 Testing & Validation Guide - Resume Analyzer

## Quick Validation Steps

### 1. Pre-Setup Validation
```bash
# From project root, run validation script
npm validate

# Should show all ✅ marks
```

### 2. Installation
```bash
# Install all dependencies
npm run install:all
```

### 3. Configuration
```bash
# Set up your API key
cd server
cp .env.example .env
# Edit .env and add GOOGLE_API_KEY=your_key
```

### 4. Start Application
```bash
# From project root
npm start
# Or manually: Terminal 1 (server): npm run server:dev
#              Terminal 2 (client): npm run client
```

### 5. Quick Test
1. Open http://localhost:5173
2. Upload a sample resume (PDF)
3. Click "Analyze Resume"
4. Verify results display

---

## 🧪 Complete Testing Checklist

### Backend Testing

#### Server Startup ✅
```bash
cd server
npm run dev
```
Expected output:
```
🚀 Server running on http://localhost:5000
📝 API endpoint: POST http://localhost:5000/upload
```

#### Health Check ✅
```bash
curl http://localhost:5000/health
# Response: {"status":"Server is running"}
```

#### Upload Endpoint ✅
```bash
# Test with a sample PDF
curl -X POST http://localhost:5000/upload \
  -F "resume=@sample.pdf" \
  -F "jobDescription=Software Engineer"

# Expected: Success response with analysis
```

#### Error Handling ✅
```bash
# Test without file
curl -X POST http://localhost:5000/upload

# Expected: {"success":false,"message":"No file uploaded"}

# Test with non-PDF
curl -X POST http://localhost:5000/upload -F "resume=@test.txt"

# Expected: Error about invalid file type
```

### Frontend Testing

#### Page Load ✅
- [ ] Application loads at http://localhost:5173
- [ ] No console errors (F12)
- [ ] Header displays correctly
- [ ] Upload area visible

#### Form Interactions ✅
- [ ] Can select PDF file
- [ ] File name displays
- [ ] Job description textarea works
- [ ] "Clear" button works
- [ ] "Analyze" button is enabled

#### Upload Testing ✅
- [ ] Can upload valid PDF
- [ ] Loading spinner shows
- [ ] Results display after analysis
- [ ] Error shows for invalid files
- [ ] Error shows for missing files

#### Results Display ✅
- [ ] ATS Score displays (0-100)
- [ ] Job Match % displays (0-100)
- [ ] Quick stats show
- [ ] All 7 tabs are clickable:
  - [ ] Overview
  - [ ] Keywords
  - [ ] Skills
  - [ ] Strengths
  - [ ] Formatting
  - [ ] Tech
  - [ ] Projects

#### Tab Content Testing ✅
- [ ] Keywords tab: Lists show, copy buttons work
- [ ] Skills tab: Lists display correctly
- [ ] Strengths tab: Two columns show
- [ ] Formatting tab: Lists display
- [ ] Tech tab: Cards display
- [ ] Projects tab: Cards display

#### Action Buttons ✅
- [ ] "Download Results" button works
- [ ] "Share Results" button works
- [ ] "New Analysis" button works

#### Responsive Design ✅
- [ ] Desktop (1920x1080): Full layout
- [ ] Tablet (768x1024): Responsive
- [ ] Mobile (375x667): Stack layout
- [ ] No horizontal scrolling
- [ ] Touch-friendly buttons

---

## 🔧 API Testing with cURL

### Test 1: Health Check
```bash
curl -i http://localhost:5000/health
```

### Test 2: Upload with Sample Resume
```bash
# Create a test
curl -X POST \
  -F "resume=@resume.pdf" \
  -F "jobDescription=Senior Developer needed" \
  http://localhost:5000/upload | jq '.'
```

### Test 3: Response Validation
Expected response structure:
```json
{
  "success": true,
  "analysis": {
    "atsScore": 85,
    "jobMatch": 78,
    "missingKeywords": [
      "keyword1",
      "keyword2"
    ],
    "skillsGap": [...],
    "strengths": [...],
    "weaknesses": [...],
    "formattingTips": [...],
    "technologiesToLearn": [...],
    "recommendedProjects": [...]
  }
}
```

---

## 🔍 Common Issues & Debugging

### Issue: Server won't start
**Check:**
1. Is port 5000 available?
   ```bash
   netstat -ano | findstr :5000
   ```
2. Are dependencies installed?
   ```bash
   cd server && npm install
   ```
3. Is .env configured?
   ```bash
   cat server/.env
   # Should show GOOGLE_API_KEY=...
   ```

### Issue: Frontend won't load
**Check:**
1. Is client running?
   ```bash
   cd client && npm run dev
   ```
2. Visit http://localhost:5173 (not 5000)
3. Check browser console for errors

### Issue: Upload fails
**Check:**
1. Is server running?
   ```bash
   curl http://localhost:5000/health
   ```
2. Is file a valid PDF?
3. Is file < 10MB?
4. Check server logs for errors

### Issue: API Key error
**Check:**
1. Is GOOGLE_API_KEY in server/.env?
   ```bash
   grep GOOGLE_API_KEY server/.env
   ```
2. Is key valid (starts with correct prefix)?
3. Has server been restarted after updating .env?

### Issue: CORS errors
**Check:**
1. Frontend should be on http://localhost:5173
2. Backend should be on http://localhost:5000
3. Both should be running
4. Check browser console for full error

---

## 📊 Performance Testing

### Load Test
```bash
# Test 10 concurrent requests
for i in {1..10}; do
  curl -X POST \
    -F "resume=@resume.pdf" \
    http://localhost:5000/upload &
done
wait
```

### Response Time Test
```bash
# Measure API response time
time curl -X POST \
  -F "resume=@resume.pdf" \
  http://localhost:5000/upload > /dev/null
```

### Browser DevTools Testing
1. Open F12 (DevTools)
2. Go to Network tab
3. Upload a resume
4. Check:
   - Request size
   - Response time
   - Response status (200)
   - No failed requests

---

## ✅ Final Verification

Before deployment, verify:

### Code Quality
- [ ] No console errors
- [ ] No console warnings
- [ ] All functions working
- [ ] Error handling in place

### Performance
- [ ] Server responds < 30 seconds
- [ ] No memory leaks
- [ ] Clean file uploads

### Security
- [ ] API key in .env (not visible)
- [ ] .env in .gitignore
- [ ] CORS properly configured
- [ ] File uploads validated

### Documentation
- [ ] README.md is clear
- [ ] QUICK_START.md is tested
- [ ] SETUP_GUIDE.md is accurate
- [ ] All code is commented

---

## 📝 Test Report Template

Use this to document your testing:

```markdown
# Test Report - Resume Analyzer

Date: [Date]
Tester: [Your Name]
Version: 2.0.0

## Environment
- Node.js: [version]
- npm: [version]
- OS: [OS]
- Browser: [Browser]

## Results
- [ ] All prerequisites met
- [ ] Installation successful
- [ ] Server starts correctly
- [ ] Frontend loads
- [ ] Upload works
- [ ] Analysis completes
- [ ] Results display correctly
- [ ] All tabs functional
- [ ] Responsive design works

## Issues Found
(List any issues here)

## Status
[ ] ✅ PASS - Ready for deployment
[ ] ⚠️  WARNING - Needs fixes
[ ] ❌ FAIL - Critical issues
```

---

## 🚀 Deployment Checklist

Before going live:
- [ ] All tests passing
- [ ] No console errors
- [ ] API key secured
- [ ] Performance verified
- [ ] Documentation complete
- [ ] Error handling tested
- [ ] Responsive design verified

---

**Version**: 2.0.0  
**Last Updated**: May 2026  
**Status**: Ready for Testing ✅
