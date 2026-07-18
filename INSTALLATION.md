# 🎯 Resume Analyzer - Complete Setup Guide

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running the Application](#running-the-application)
5. [Features Overview](#features-overview)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

Before you begin, ensure you have installed:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Google API Key** for Gemini AI - [Get one](https://ai.google.dev/)

## Installation

### Step 1: Clone or Extract the Project

```bash
cd "Resume Analyzer"
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Install Frontend Dependencies

```bash
cd ../client
npm install
```

## Configuration

### Step 1: Get Google API Key

1. Go to [Google AI Studio](https://ai.google.dev/)
2. Click "Get API Key"
3. Create a new API key
4. Copy the key

### Step 2: Create .env File (Backend)

In the `server` directory, create or update `.env`:

```
GOOGLE_API_KEY=your_api_key_here
PORT=5000
NODE_ENV=development
```

Replace `your_api_key_here` with your actual Google API key.

## Running the Application

### Method 1: Two Terminal Windows (Recommended)

**Terminal 1 - Start Backend:**
```bash
cd server
npm start
```
or for development with auto-reload:
```bash
npm run dev
```

**Terminal 2 - Start Frontend:**
```bash
cd client
npm run dev
```

The application will open at `http://localhost:5173`

### Method 2: Using Scripts

For Windows (in root directory):
```bash
npm start
```

## Features Overview

### 🎯 ATS Score
- Analyzes resume compatibility with ATS systems
- Scores from 0-100
- Helps optimize for automated screening

### 💼 Job Match %
- Compares resume with job description
- Percentage match calculation
- Optional job description input

### 🔑 Missing Keywords
- Identifies important keywords
- One-click copy to clipboard
- Boost your ATS score

### 🛠️ Skills Gap Analysis
- Shows skills you need to develop
- Prioritized recommendations
- Career growth guidance

### ✨ Formatting Tips
- Resume formatting best practices
- Improve document appearance
- ATS-friendly format suggestions

### 🚀 Technologies to Learn
- Recommended tech stack
- In-demand skills
- Future-proof your career

### ⭐ Strengths & Weaknesses
- Identifies resume strengths
- Points out improvement areas
- Actionable feedback

### 📊 Modern UI/UX
- Clean, intuitive interface
- Responsive design (mobile, tablet, desktop)
- Dark mode ready
- Smooth animations

### 🤖 Gemini AI Integration
- Powered by Google's latest AI
- Advanced NLP analysis
- Context-aware recommendations

## Troubleshooting

### Issue: "API Key Error"
**Solution:**
1. Check your `.env` file in the server directory
2. Verify the API key is correct
3. Ensure the file doesn't have quotes around the key
4. Restart the backend server

### Issue: "Port 5000 Already in Use"
**Solution:**
```bash
# Change port in .env
PORT=5001
```

### Issue: "CORS Error"
**Solution:**
- Ensure backend is running on `http://localhost:5000`
- Frontend should be on `http://localhost:5173`
- Check CORS configuration in `server/index.js`

### Issue: "PDF Upload Fails"
**Solution:**
1. Ensure file is valid PDF
2. File size must be less than 10MB
3. Check browser console for detailed error

### Issue: "Analysis Takes Too Long"
**Solution:**
- Google API might be slow on first request
- Wait 30 seconds for completion
- Check internet connection

## API Endpoints

### POST /upload
Uploads and analyzes a resume PDF

**Parameters:**
- `resume` (file): PDF file
- `jobDescription` (text): Optional job description

**Response:**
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

### POST /analyze-text
Analyzes resume text directly

**Parameters:**
- Body: Raw resume text
- Header: `job-description` (optional)

## System Requirements

- **RAM**: Minimum 2GB
- **Storage**: 500MB
- **Internet**: Required for AI analysis
- **Browser**: Modern browser (Chrome, Firefox, Safari, Edge)

## Performance Tips

1. **Optimize PDF**: Reduce file size before uploading
2. **Clear Cache**: Browser cache for faster loading
3. **Close Apps**: Close unnecessary applications for better performance
4. **Stable Internet**: Use wired connection for stability

## Getting Help

- Check the troubleshooting section
- Review browser console for errors
- Ensure all dependencies are installed
- Verify API key configuration

## Additional Resources

- [Google Generative AI Docs](https://ai.google.dev/docs)
- [React Documentation](https://react.dev)
- [Express.js Documentation](https://expressjs.com)
- [ATS Best Practices](https://www.linkedin.com/learning/ats-how-to-optimize-your-resume)

---

**Created with ❤️ for better resume optimization**
