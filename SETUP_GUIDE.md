# Setup & Deployment Guide

## Quick Start

### 1. Initial Setup (First Time Only)

```bash
# Navigate to project directory
cd "RESUME ANALYZER"

# Install all dependencies
npm install
cd client && npm install && cd ..
cd server && npm install && cd ..
```

### 2. Configure API Keys

```bash
# In the server directory
cd server
cp .env.example .env
```

Edit `server/.env` and add your Google API Key:
```env
GOOGLE_API_KEY=your_actual_key_here
PORT=5000
NODE_ENV=development
```

**To get a Google API Key:**
1. Visit https://makersuite.google.com/app/apikey
2. Click "Create API key"
3. Copy the key and paste it in `.env`

### 3. Start Development Servers

**In Terminal 1 (Backend):**
```bash
cd server
npm run dev
# Expected: Server running on port 5000
```

**In Terminal 2 (Frontend):**
```bash
cd client
npm run dev
# Expected: Local:   http://localhost:5173/
```

Open http://localhost:5173 in your browser

## Available Commands

### Client Commands
```bash
cd client

# Development server (with hot reload)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run ESLint
npm run lint
```

### Server Commands
```bash
cd server

# Start production server
npm start

# Start development server (with auto-restart)
npm run dev

# Run tests
npm test
```

## Project Structure Details

### Frontend Components

**App.jsx**
- Main React component
- Handles file upload
- Displays analysis results
- Error handling and loading states

**App.css**
- Modern gradient design
- Responsive layout
- Smooth animations
- Mobile-friendly interface

### Backend Routes

**POST /upload**
- Accepts PDF file uploads
- Extracts text using pdf-parse
- Analyzes with Google Generative AI
- Returns extracted text and AI analysis

**GET /health**
- Simple health check
- Returns server status

## Environment Variables

### Server (.env)

```env
# Google Generative AI
GOOGLE_API_KEY=<your-api-key>

# Server Configuration
PORT=5000
NODE_ENV=development
```

## Common Issues & Solutions

### Issue: "Cannot GET /"
**Solution:** Make sure you're accessing http://localhost:5173 (frontend) not port 5000 (backend)

### Issue: "API Key not found"
**Solution:** 
- Check that `.env` file exists in server directory
- Verify GOOGLE_API_KEY is set correctly
- Restart the server after changing .env

### Issue: CORS errors
**Solution:**
- Make sure backend is running on port 5000
- Frontend should be on port 5173
- CORS is already configured in server

### Issue: PDF not uploading
**Solution:**
- Check file is actually a PDF
- File size shouldn't exceed memory limits
- Check browser console for detailed errors

### Issue: Port already in use
**Solution:**
```bash
# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or use different ports
PORT=5001 npm run dev  # server
npm run dev -- --port 5174  # client
```

## Deployment Options

### Deploy to Vercel (Frontend)

1. Push code to GitHub
2. Connect GitHub to Vercel
3. Vercel auto-detects Vite
4. Set environment variables if needed
5. Deploy

### Deploy to Render/Railway (Backend)

1. Create Dockerfile (optional)
2. Connect GitHub repository
3. Set environment variables:
   - `GOOGLE_API_KEY`
   - `NODE_ENV=production`
4. Deploy

### Deploy to AWS/Azure

1. Build frontend: `npm run build` in client folder
2. Deploy to S3/Blob Storage with CloudFront/CDN
3. Deploy backend to EC2/App Service
4. Configure environment variables
5. Set up HTTPS

## Performance Optimization

### Frontend
- Vite provides fast hot module reloading
- React 19 with optimized rendering
- CSS is scoped and minimized in production
- ESLint ensures code quality

### Backend
- Express.js is lightweight and fast
- Multer handles efficient file uploads
- Google Generative AI provides state-of-the-art analysis
- CORS headers are optimized

## Security Considerations

1. **API Key Protection**
   - Never commit `.env` to version control
   - Use `.gitignore` (already configured)
   - Rotate keys regularly

2. **File Upload Security**
   - Only accept PDF files
   - Implement file size limits if needed
   - Validate file headers

3. **CORS Configuration**
   - Currently allows all origins (suitable for development)
   - For production, restrict to specific domains

4. **Environment Variables**
   - Sensitive data should never be in frontend code
   - Always use server-side environment variables

## Maintenance

### Dependencies Updates
```bash
# Check for outdated packages
npm outdated

# Update packages
npm update

# Update to latest versions (carefully)
npm upgrade
```

### Monitoring Logs

**Frontend Logs:** Browser console (F12)
**Server Logs:** Terminal where server is running

## Support

For detailed API documentation, see README.md

For troubleshooting, check the "Troubleshooting" section in README.md
