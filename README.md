# 🎯 Resume Analyzer - AI-Powered Resume Optimization

A modern, full-stack web application that analyzes resumes using Google's Gemini AI to provide comprehensive insights for career improvement.

## ✨ Features at a Glance

- 🎯 **ATS Score** - Get your resume's applicant tracking system compatibility score
- 💼 **Job Match %** - See how well your resume matches specific job descriptions
- 🔑 **Missing Keywords** - Discover important keywords to boost your ATS score
- 🛠️ **Skills Gap Analysis** - Identify skills you need to develop for career growth
- ✨ **Formatting Tips** - Get actionable advice to improve your resume format
- 🚀 **Technologies to Learn** - Recommendations for in-demand tech stack
- ⭐ **Strengths & Weaknesses** - Detailed analysis of what's working and what needs improvement
- 📊 **Modern UI/UX** - Beautiful, responsive interface with smooth interactions
- 🤖 **Gemini AI Integration** - Powered by Google's advanced AI model

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- npm
- Google API Key ([Get one free](https://ai.google.dev/))

### Installation

1. **Clone/Extract Project**
   ```bash
   cd "Resume Analyzer"
   ```

2. **Install Dependencies**
   ```bash
   # Backend
   cd server
   npm install
   
   # Frontend
   cd ../client
   npm install
   ```

3. **Configure API Key**
   
   In `server/.env`:
   ```
   GOOGLE_API_KEY=your_api_key_here
   PORT=5000
   ```

4. **Run Application**
   
   ```bash
   # Terminal 1 - Backend
   cd server
   npm start
   
   # Terminal 2 - Frontend
   cd client
   npm run dev
   ```

5. **Open Browser**
   ```
   http://localhost:5173
   ```

## 🌐 Production Deployment

The client and API must both be deployed; the API cannot run on a visitor's `localhost`.

1. Deploy the `server/` directory to a Node.js host and configure `GOOGLE_API_KEY` and `CLIENT_ORIGIN` there. Set `CLIENT_ORIGIN` to the deployed client URL (multiple comma-separated origins are supported). Confirm `https://your-api-host/health` returns JSON.
2. In the client deployment settings, set `VITE_API_URL` to the API's base URL, for example `https://your-api-host` (no trailing slash).
3. Redeploy the client after setting `VITE_API_URL`; Vite embeds this value at build time.

The Vite development server proxies `/api` to `http://localhost:5000`, so local development does not need a `VITE_API_URL`. Keep `GOOGLE_API_KEY` on the server only.

## 📁 Project Structure

```
Resume Analyzer/
├── server/
│   ├── index.js           # Express backend server
│   ├── package.json       # Backend dependencies
│   └── .env              # API configuration
├── client/
│   ├── src/
│   │   ├── App.jsx       # Main React component
│   │   ├── App.css       # Modern styling
│   │   ├── main.jsx      # React entry point
│   │   └── index.css     # Global styles
│   ├── package.json      # Frontend dependencies
│   └── vite.config.js    # Vite configuration
├── INSTALLATION.md       # Detailed setup guide
├── FEATURES.md           # Complete feature documentation
└── README.md            # This file
```

## 🎨 UI/UX Highlights

### Modern Design
- Gradient background with glassmorphism elements
- Clean, intuitive interface
- Responsive layout (mobile, tablet, desktop)
- Smooth animations and transitions

### User Experience
- **Upload Section**: Drag-and-drop file upload
- **Results Section**: Tab-based navigation
- **Visual Feedback**: Color-coded scores and indicators
- **Interactive Elements**: Copy buttons, download, share options

### Accessibility
- Keyboard navigation support
- Color contrast compliance
- Screen reader compatible
- Clear error messages

## 🔧 Technology Stack

### Backend
- **Framework**: Express.js
- **AI**: Google Generative AI (Gemini)
- **File Processing**: Multer + PDF-Parse
- **API**: RESTful endpoints
- **CORS**: Cross-origin resource sharing

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Modern CSS with variables
- **HTTP**: Axios
- **UI**: Custom components

## 📊 Analysis Features

### ATS Score (0-100)
Evaluates how well your resume will perform in automated applicant tracking systems by analyzing:
- Formatting compatibility
- Section structure
- Content organization
- Keyword density
- File format compliance

### Job Match (0-100%)
Compares your resume against job requirements:
- Required skills alignment
- Experience relevance
- Qualification matching
- Responsibility overlap
- Culture fit indicators

### Missing Keywords
Identifies critical keywords not in your resume:
- Job description extraction
- Industry terminology
- Required technical skills
- Certifications mentioned
- Tools and technologies

### Skills Gap Analysis
Highlights areas for professional development:
- Technical skill gaps
- Soft skills needed
- Certification requirements
- Experience deficiencies
- Industry-specific knowledge

### Formatting Tips
Provides specific recommendations for:
- Font selection
- Layout optimization
- Spacing and margins
- Section organization
- ATS-friendly formatting

### Technologies to Learn
Suggests relevant tech stack based on:
- Job market trends
- Your background
- Industry standards
- Emerging technologies
- Career progression

### Strengths & Weaknesses
Detailed analysis of:
- What's impressive in your resume
- Areas needing improvement
- Presentation effectiveness
- Achievement highlighting
- Content balance

## 🔐 Privacy & Security

- **No Data Storage**: Resumes are not saved
- **Real-time Processing**: Immediate analysis
- **API Key**: Secure environment variable
- **CORS Protected**: Cross-origin verification
- **HTTPS Ready**: Can be deployed with SSL

## 🚀 Deployment Ready

The application is production-ready and can be deployed to:
- **Vercel** (Frontend)
- **Heroku** (Backend)
- **AWS** (Full stack)
- **Azure** (Full stack)
- **DigitalOcean** (Full stack)

## 📝 API Documentation

### POST /upload
Upload and analyze a resume PDF

**Request:**
```
POST http://localhost:5000/upload
Content-Type: multipart/form-data

Body:
- resume: [PDF file]
- jobDescription: [optional text]
```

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
Analyze resume text directly

**Request:**
```
POST http://localhost:5000/analyze-text
Content-Type: text/plain
job-description: [optional header]

Body: [Resume text]
```

## 🐛 Troubleshooting

### Common Issues

**API Key Error**
- Check `.env` file in server directory
- Verify API key is correct
- Ensure no quotes around key
- Restart backend server

**Port Already in Use**
- Change PORT in `.env`
- Kill process: `lsof -i :5000` (Mac/Linux)
- Or use Task Manager (Windows)

**CORS Error**
- Verify backend runs on port 5000
- Check frontend runs on port 5173
- Review CORS configuration in `server/index.js`

**PDF Upload Fails**
- Ensure valid PDF file
- Check file size < 10MB
- Verify browser permissions
- Check browser console for errors

See [INSTALLATION.md](INSTALLATION.md) for more troubleshooting.

## 📚 Documentation

- **[INSTALLATION.md](INSTALLATION.md)** - Complete setup and configuration guide
- **[FEATURES.md](FEATURES.md)** - Detailed feature documentation
- **[Google Generative AI Docs](https://ai.google.dev/docs)** - AI API documentation

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with [React](https://react.dev)
- Powered by [Google Generative AI](https://ai.google.dev/)
- Styled with modern CSS
- Backend with [Express.js](https://expressjs.com)

## 📞 Support

- **Documentation**: See [INSTALLATION.md](INSTALLATION.md) and [FEATURES.md](FEATURES.md)
- **Issues**: Check troubleshooting section
- **Questions**: Review feature documentation

## 🎯 Roadmap

- [ ] Multiple file format support (DOCX, TXT)
- [ ] Resume templates
- [ ] Batch processing
- [ ] Resume version comparison
- [ ] LinkedIn integration
- [ ] Cover letter analysis
- [ ] Interview preparation
- [ ] Dark mode UI theme

## 📊 Version Info

- **Version**: 2.0
- **Status**: Production Ready
- **Last Updated**: 2024
- **Node Required**: v16+
- **React Version**: 19+

---

**Make Your Resume Stand Out! 🚀**

Build with ❤️ for career success

```bash
cd "RESUME ANALYZER"
```

### 2. Install Root Dependencies

```bash
npm install
```

### 3. Install Client Dependencies

```bash
cd client
npm install
cd ..
```

### 4. Install Server Dependencies

```bash
cd server
npm install
cd ..
```

### 5. Configure Environment Variables

Create a `.env` file in the `server` directory:

```bash
cd server
cp .env.example .env
```

Edit `.env` and add your Google API Key:

```env
GOOGLE_API_KEY=your_actual_google_api_key_here
PORT=5000
NODE_ENV=development
```

## Running the Application

### Development Mode

**Terminal 1 - Start the Backend Server:**

```bash
cd server
npm run dev
```

Expected output:
```
Server running on port 5000
```

**Terminal 2 - Start the Frontend Development Server:**

```bash
cd client
npm run dev
```

Expected output:
```
  VITE v8.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

### Production Build

**Build the client:**

```bash
cd client
npm run build
```

**Start the server:**

```bash
cd server
npm start
```

## API Endpoints

### POST /upload

Upload a PDF resume for analysis.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `resume` (PDF file)

**Response:**
```json
{
  "success": true,
  "extractedText": "Raw resume text...",
  "analysis": "AI-generated analysis..."
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "Server is running"
}
```

## Usage

1. Open the application in your browser (typically http://localhost:5173)
2. Click "Select Resume (PDF)" and choose your PDF file
3. Click "Upload & Analyze"
4. Wait for the AI to process your resume
5. View the detailed analysis results

## Technologies Used

### Frontend
- **React 19**: UI library
- **Vite**: Fast build tool
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client
- **ESLint**: Code quality

### Backend
- **Express.js**: Web framework
- **Multer**: File upload handling
- **pdf-parse**: PDF parsing
- **Google Generative AI**: AI analysis
- **CORS**: Cross-origin resource sharing
- **dotenv**: Environment configuration

## Troubleshooting

### API Key Issues
- Ensure your Google API Key is correctly set in `.env`
- Verify the key has access to the Generative AI API

### CORS Errors
- Make sure the backend server is running on port 5000
- Check that CORS middleware is properly configured

### PDF Upload Errors
- Ensure the file is a valid PDF
- Check that the file size is reasonable

### Cannot connect to server
- Verify backend is running on http://localhost:5000
- Check firewall settings
- Ensure ports 5000 and 5173 are not in use

## Future Enhancements

- Multi-page resume support
- Resume comparison with job descriptions
- Export analysis as PDF
- Resume improvement suggestions
- User authentication and history
- Rate limiting and usage analytics
- Support for DOCX and TXT formats

## License

ISC

## Support

For issues or questions, please create an issue in the repository.
