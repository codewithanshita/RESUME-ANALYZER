# 👨‍💻 Developer Guide - Resume Analyzer

## Project Overview

Resume Analyzer is a full-stack web application that uses AI to provide intelligent resume feedback. This guide explains the architecture and codebase for developers.

---

## Architecture

### High-Level Flow

```
User Browser
    ↓
    ├─→ Upload PDF + Job Description
    ├─→ Submit via React Form
    ↓
Frontend (React)
    ↓ (Axios HTTP Request)
    ↓
Backend (Express)
    ├─→ Receive Upload
    ├─→ Parse PDF
    ├─→ Call Google Gemini AI
    ↓ (Structured Response)
Frontend (React)
    ├─→ Display Results
    ├─→ Format Output
    ├─→ Show Visualizations
    ↓
User Views Analysis
```

---

## Backend Architecture

### File: `server/index.js`

#### Key Components:

**1. Imports & Setup**
```javascript
// Express server setup
const app = express();

// Middleware
app.use(cors(...));      // Cross-origin requests
app.use(express.json()); // JSON parsing

// Google AI initialization
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
```

**2. File Upload Configuration**
```javascript
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});
```
- Uses memory storage (no temporary files)
- Limits to 10MB files

**3. Core Functions**

**Function: `parseAnalysisResponse(text)`**
- Purpose: Parses AI response into structured data
- Input: Raw text from Gemini AI
- Output: Object with parsed analysis fields
- Logic:
  - Splits text into lines
  - Identifies section headers
  - Extracts numeric values (ATS score, job match)
  - Collects bullet points into arrays

**Function: `analyzeResume(text, jobDescription)`**
- Purpose: Calls AI and gets structured analysis
- Input: Resume text, optional job description
- Output: Parsed analysis object
- Process:
  1. Initializes Gemini model
  2. Constructs detailed prompt
  3. Calls Google API
  4. Parses response
  5. Returns structured data

**4. Endpoints**

**POST /upload**
```javascript
- Accepts: multipart/form-data
- Files: resume (PDF)
- Fields: jobDescription (optional)
- Process:
  1. Validates file exists
  2. Parses PDF text
  3. Calls analyzeResume()
  4. Returns JSON response
- Response: { success, analysis, extractedText }
```

**POST /analyze-text**
```javascript
- Accepts: text/plain
- Headers: job-description (optional)
- Body: Resume text
- Process:
  1. Validates text exists
  2. Calls analyzeResume()
  3. Returns JSON response
- Response: { success, analysis }
```

---

## Frontend Architecture

### File: `client/src/App.jsx`

#### Component Structure:

**1. State Management**
```javascript
const [file, setFile] = useState(null);           // Uploaded file
const [jobDescription, setJobDescription] = useState("");
const [analysis, setAnalysis] = useState(null);   // Analysis results
const [loading, setLoading] = useState(false);    // Loading state
const [activeTab, setActiveTab] = useState("overview");
const [error, setError] = useState("");
```

**2. Main Functions**

**Function: `uploadResume()`**
- Creates FormData with file and job description
- Sends POST request to backend
- Handles errors with user feedback
- Sets analysis state on success

**Function: `handleFileChange()`**
- Validates selected file
- Checks for PDF type
- Shows error if invalid
- Sets file in state

**Function: `getScoreColor(score)`**
- Returns color based on score
- Green: 80+
- Amber: 60-79
- Red: <60

**Function: `getScoreLabel(score)`**
- Returns label for score
- "Excellent", "Good", or "Needs Improvement"

**3. UI Sections**

**Upload Section**
- Drag-and-drop upload area
- File input validation
- Job description textarea
- Analyze button with loading state
- Error message display
- Features preview cards

**Results Section**
- Header with "New Analysis" button
- Tab navigation
- Content based on active tab
- Download and share buttons

**Tab Sections:**
- **Overview**: Scores, quick stats
- **Keywords**: Missing keywords with copy
- **Skills**: Gap analysis details
- **Strengths**: Strengths & weaknesses lists
- **Formatting**: Formatting tips list
- **Tech**: Technology recommendations
- **Projects**: Recommended projects

---

## Styling System

### File: `client/src/App.css`

#### CSS Variables (Design System)
```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --danger-color: #ef4444;
  --text-primary: #1f2937;
  --text-secondary: #6b7280;
  --bg-light: #f9fafb;
  --bg-white: #ffffff;
  --shadow-sm/md/lg/xl: [...];
}
```

#### Key Classes:

**Layout**
- `.app-container` - Main flex container
- `.header` - Top bar
- `.main-content` - Content area
- `.footer` - Bottom bar

**Upload**
- `.upload-section` - Upload area grid
- `.upload-card` - Card container
- `.upload-area` - Drag-drop zone
- `.upload-box` - File container

**Results**
- `.results-section` - Results container
- `.tabs` - Tab navigation
- `.tab-content` - Tab body

**Components**
- `.score-card` - Score display
- `.score-circle` - Circular progress
- `.keyword-tag` - Keyword badge
- `.tech-card` - Tech recommendation
- `.project-card` - Project item

#### Animations
```css
@keyframes spin { ... }           // Loading spinner
@keyframes fadeIn { ... }         // Tab transitions
```

#### Responsive Design
```css
@media (max-width: 768px) { ... }  // Tablet
@media (max-width: 480px) { ... }  // Mobile
```

---

## Data Flow

### Upload Flow
```
User selects file
    ↓
handleFileChange() validates
    ↓
setFile() updates state
    ↓
User clicks "Analyze"
    ↓
uploadResume() creates FormData
    ↓
axios.post() to /upload
    ↓
Backend processes PDF
    ↓
Gemini AI analyzes
    ↓
Response received
    ↓
setAnalysis() updates state
    ↓
UI renders results
```

### Analysis Structure
```
{
  atsScore: number,              // 0-100
  jobMatch: number,              // 0-100
  missingKeywords: string[],     // Array of keywords
  skillsGap: string[],           // Array of gaps
  strengths: string[],           // Array of strengths
  weaknesses: string[],          // Array of weaknesses
  formattingTips: string[],      // Array of tips
  technologiesToLearn: string[], // Array of techs
  recommendedProjects: string[]  // Array of projects
}
```

---

## API Design

### Request/Response Pattern

**Request**
```javascript
{
  method: 'POST',
  url: '/upload',
  headers: { 'Content-Type': 'multipart/form-data' },
  data: { resume: File, jobDescription: string }
}
```

**Response**
```javascript
{
  success: boolean,
  analysis: { /* analysis object */ },
  extractedText: string  // Only in /upload
}
```

### Error Handling
```javascript
try {
  // Process
} catch (error) {
  res.status(500).json({
    success: false,
    message: error.message
  });
}
```

---

## Adding New Features

### Example: Add New Analysis Type

**1. Backend (index.js)**
```javascript
// Add to analysis object in parseAnalysisResponse()
result.newAnalysis = [];

// Parse from response
} else if (line.includes('New Analysis')) {
  currentSection = 'newAnalysis';
}

// Return in response
```

**2. Frontend (App.jsx)**
```javascript
// Add tab
{["overview", "newanalysis", ...].map(tab => (...))}

// Add case in tab content
{activeTab === "newanalysis" && (
  <div className="content-tab">
    {/* Display new analysis */}
  </div>
)}
```

**3. Styling (App.css)**
```css
.newanalysis-tab {
  /* Add styles */
}
```

---

## Testing the Application

### Manual Testing Checklist

**File Upload**
- [ ] Valid PDF uploads successfully
- [ ] Invalid files show error
- [ ] File size limit enforced
- [ ] Error messages clear

**Analysis**
- [ ] Analysis completes in reasonable time
- [ ] Results display correctly
- [ ] All tabs show data
- [ ] Numbers are accurate

**UI/UX**
- [ ] Responsive on all sizes
- [ ] Buttons work correctly
- [ ] Animations smooth
- [ ] Colors correct

**Features**
- [ ] Copy buttons work
- [ ] Download works
- [ ] Share works
- [ ] New analysis resets state

---

## Performance Optimization

### Current Optimizations
- Memory-based file uploads (no disk I/O)
- Efficient AI prompt design
- Minimal re-renders in React
- CSS animations use GPU acceleration

### Future Optimizations
- Response caching
- Lazy loading images
- Code splitting
- Bundle minification
- CDN delivery

---

## Debugging Tips

### Backend Debugging
```javascript
// Check environment
console.log('API Key configured:', !!process.env.GOOGLE_API_KEY);

// Log API calls
console.log("AI analysis started");

// Catch specific errors
if (!req.file) { /* handle */ }
```

### Frontend Debugging
```javascript
// Check API response
console.log('Analysis:', response.data);

// Browser DevTools
- Console: Check for errors
- Network: Monitor API calls
- Elements: Inspect styles
```

---

## Deployment Considerations

### Environment Variables
```
GOOGLE_API_KEY=xxx
PORT=5000
NODE_ENV=production
```

### CORS Configuration
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL
}));
```

### Error Handling
- All errors should return JSON
- No stack traces in production
- Meaningful user messages

---

## File Size Guide

Current Implementation:
- **server/index.js**: ~200 lines
- **client/src/App.jsx**: ~400 lines
- **client/src/App.css**: ~1000 lines
- **Total Code**: ~1600 lines

---

## Dependencies

### Backend
- `express` - Web framework
- `@google/generative-ai` - AI API
- `multer` - File uploads
- `pdf-parse` - PDF parsing
- `cors` - Cross-origin handling
- `dotenv` - Environment variables

### Frontend
- `react` - UI framework
- `axios` - HTTP client
- `vite` - Build tool

---

## Browser Compatibility

Tested & Supported:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Security Practices

✅ Implemented:
- Environment variable protection
- File type validation
- File size limits
- CORS whitelisting
- Error message filtering

⚠️ To Add:
- HTTPS enforcement
- Rate limiting
- Request logging
- Security headers

---

## Code Conventions

### Naming
- Variables: camelCase
- Classes: PascalCase
- Constants: UPPER_SNAKE_CASE
- Functions: camelCase

### Formatting
- 2-space indentation
- Semicolons required
- No trailing commas in arrays
- Double quotes for strings

### Comments
- Use for "why", not "what"
- Keep comments updated
- Remove debug comments before commit

---

## Common Issues & Solutions

**Issue: Analysis takes too long**
- Solution: Reduce prompt complexity
- Or: Increase timeout limits

**Issue: PDF parsing fails**
- Solution: Validate PDF format
- Or: Add better error messages

**Issue: UI looks different**
- Solution: Check CSS variable values
- Or: Test responsive breakpoints

---

## Resources

- [Express.js Docs](https://expressjs.com)
- [Google Generative AI](https://ai.google.dev/docs)
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)

---

**Last Updated**: May 2024  
**Maintained By**: Development Team  
**Version**: 2.0
