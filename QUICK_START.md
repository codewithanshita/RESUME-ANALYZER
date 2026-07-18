# 🚀 Quick Start Guide - Resume Analyzer v2.0

## 5-Minute Setup

### Step 1: Get Google API Key (1 minute)
1. Visit https://ai.google.dev/
2. Click "Get API Key"
3. Create a new key
4. Copy the key

### Step 2: Backend Setup (1 minute)
```bash
cd server
npm install
```

### Step 3: Environment Configuration (1 minute)
In `server/.env`, add:
```
GOOGLE_API_KEY=your_key_here
PORT=5000
NODE_ENV=development
```

### Step 4: Frontend Setup (1 minute)
```bash
cd client
npm install
```

### Step 5: Run Both (1 minute)
**Terminal 1:**
```bash
cd server
npm start
```

**Terminal 2:**
```bash
cd client
npm run dev
```

Visit: **http://localhost:5173** 🎉

---

## What Each Tab Shows

### 📊 Overview
- Your ATS Score (0-100)
- Job Match % (0-100%)
- Quick statistics
- Color-coded indicators

### 🔑 Keywords
- Missing keywords list
- Copy button on each keyword
- Priority ranking
- Impact level

### 🛠️ Skills
- Skills gap analysis
- What to learn
- Priority order
- Development tips

### ✨ Strengths
- What's great about your resume
- Impressive points
- What to keep
- Weaknesses to fix

### 📝 Formatting
- Format improvements
- Structure suggestions
- ATS-friendly tips
- Best practices

### 🚀 Tech
- Technologies to learn
- Recommended skills
- Career growth path
- Trending technologies

### 🎯 Projects
- Recommended projects
- Portfolio building
- Skill demonstration
- Project ideas

---

## Common Actions

### Upload a Resume
1. Click upload area or drag-drop
2. (Optional) Paste job description
3. Click "Analyze Resume"
4. Wait 5-15 seconds

### Copy a Keyword
- Find keyword in list
- Click 📋 button
- Paste into resume

### Download Results
- Click "⬇️ Download Results"
- Save as JSON
- Share with mentors

### Start Over
- Click "← New Analysis"
- Upload different resume
- Get new analysis

---

## Troubleshooting

**API Key Error?**
- Check API key in `.env`
- Ensure no extra spaces/quotes
- Restart backend

**Port Error?**
- Check if port 5000 is free
- Change PORT in `.env`

**Upload Fails?**
- Use valid PDF
- Check file size < 10MB
- Try different PDF

**Analysis Takes Long?**
- First request may be slow
- Wait up to 30 seconds
- Check internet connection

---

## Tips for Best Results

✅ **Before Upload:**
- Save resume as PDF
- Proofread content
- Use standard fonts
- Keep format simple

✅ **Job Description:**
- Copy full job posting
- Include all requirements
- Add responsibilities
- Include nice-to-haves

✅ **After Analysis:**
- Review all tabs
- Implement top suggestions
- Focus on ATS score first
- Re-analyze after changes

---

## Features Explained

| Feature | What it Does |
|---------|-------------|
| **ATS Score** | How ATS systems see your resume |
| **Job Match %** | How well you match the job |
| **Keywords** | Words to add to resume |
| **Skills Gap** | What you need to learn |
| **Formatting** | How to improve appearance |
| **Tech Stack** | Technologies for your field |
| **Strengths** | What's working well |
| **Weaknesses** | Areas to improve |

---

## File Locations

```
Resume Analyzer/
├── server/
│   ├── index.js ← Backend code
│   └── .env ← API key config
├── client/
│   └── src/
│       ├── App.jsx ← Frontend
│       └── App.css ← Styling
└── README.md ← Full docs
```

---

## Next Steps

1. ✅ Follow setup above
2. ✅ Upload your resume
3. ✅ Review analysis
4. ✅ Make changes
5. ✅ Re-analyze
6. ✅ Track improvements

---

**Ready? Let's go! 🎯**

For detailed help, see:
- [INSTALLATION.md](INSTALLATION.md)
- [FEATURES.md](FEATURES.md)
- [README.md](README.md)
