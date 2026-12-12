const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const developmentOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000'
];
const configuredOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set([...developmentOrigins, ...configuredOrigins]);

// Configuration
const CONFIG = {
  MAX_RETRIES: 3,
  TIMEOUT_MS: 120000,
  RETRY_DELAY_BASE: 1000,
  MAX_FILE_SIZE: 15 * 1024 * 1024, // 15MB
  TEMP_DIR: 'uploads',
  REQUEST_TIMEOUT: 150000
};

// Get the frontend URL from environment or use default
const frontendUrl = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Initialize Google AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const MODEL_NAME = process.env.MODEL_NAME || 'gemini-2.0-flash';

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow the configured frontend URL or origins from env
    if (!origin || allowedOrigins.has(origin) || origin === frontendUrl) {
      return callback(null, true);
    }
    // In production, be more strict about CORS
    if (process.env.NODE_ENV === 'production') {
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    }
    // In development, allow all origins for debugging
    return callback(null, true);
  },
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static('public'));

// Request timeout middleware
app.use((req, res, next) => {
  req.setTimeout(CONFIG.REQUEST_TIMEOUT);
  res.setTimeout(CONFIG.REQUEST_TIMEOUT);
  next();
});

// Create uploads directory if it doesn't exist
if (!fs.existsSync(CONFIG.TEMP_DIR)) {
  fs.mkdirSync(CONFIG.TEMP_DIR, { recursive: true });
}

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, CONFIG.TEMP_DIR);
  },
  filename: (req, file, cb) => {
    const sanitized = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${Date.now()}-${sanitized}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: CONFIG.MAX_FILE_SIZE }
});

// Comprehensive error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'FILE_TOO_LARGE') {
      return res.status(413).json({
        success: false,
        message: `File too large. Maximum size is ${CONFIG.MAX_FILE_SIZE / (1024 * 1024)}MB`
      });
    }
    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`
    });
  }
  
  if (err.message === 'Only PDF files are allowed') {
    return res.status(415).json({
      success: false,
      message: 'Only PDF files are allowed. Please upload a valid PDF document.'
    });
  }
  
  if (err.code === 'ETIMEDOUT' || err.code === 'ESOCKETTIMEDOUT') {
    return res.status(504).json({
      success: false,
      message: 'Request timeout. Please try again.'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Server error: ' + err.message
  });
});

// Helper function to extract text from PDF
async function extractPdfText(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error('File not found');
    }
    
    const fileBuffer = fs.readFileSync(filePath);
    if (fileBuffer.length === 0) {
      throw new Error('File is empty');
    }
    
    const pdfData = await pdfParse(fileBuffer);
    
    if (!pdfData.text || pdfData.text.trim().length === 0) {
      throw new Error('No text could be extracted from the PDF');
    }
    
    // Clean up the text
    let cleanedText = pdfData.text
      .replace(/\s+/g, ' ')
      .trim();
    
    // Limit text to 10000 characters for API
    if (cleanedText.length > 10000) {
      cleanedText = cleanedText.substring(0, 10000);
    }
    
    return cleanedText;
  } catch (error) {
    throw new Error(`PDF extraction error: ${error.message}`);
  }
}

// Improved AI prompt with structured JSON response
function getAnalysisPrompt(resumeText, jobDescription = '') {
  return `You are an expert ATS (Applicant Tracking System) Resume Analyzer and Career Advisor. Analyze the following resume and provide a COMPREHENSIVE, DETAILED analysis in valid JSON format ONLY. No markdown, no extra text. Just pure JSON.

${jobDescription ? `Job Description:\n${jobDescription}\n\n` : ''}

Resume:\n${resumeText}

IMPORTANT: Every "analysis", "professionalSummary", "advice", "context", "reason", and description field MUST be a DETAILED paragraph of 3-6 sentences explaining the reasoning thoroughly. Do NOT give short 1-2 line explanations. Think like a senior career coach giving personalized advice.

Respond with ONLY a valid JSON object (no markdown, no code blocks) with this exact structure:
{
  "profileSummary": {
    "candidateName": "extracted name or 'Not Found'",
    "experienceLevel": "Beginner/Intermediate/Senior/Expert",
    "careerDomain": "specific domain like Full Stack Developer, Data Scientist, etc",
    "overallRating": 7.5,
    "professionalSummary": "A DETAILED 4-6 sentence paragraph summarizing the candidate's professional background, key strengths, career trajectory, and overall impression. Include specific technologies mentioned, years of experience indicators, and what makes this candidate stand out or fall short."
  },
  "atsAnalysis": {
    "atsScore": 78,
    "jobMatchPercentage": 72,
    "resumeStrengthPercentage": 82,
    "keywordOptimizationPercentage": 68,
    "analysis": "A DETAILED 4-6 sentence paragraph explaining WHY the ATS score is what it is. Discuss specific factors: which keywords are present vs missing, how the formatting affects parsing, whether the resume structure is ATS-friendly, what specific improvements would raise the score, and how this compares to industry benchmarks."
  },
  "missingKeywords": [
    {"keyword": "REST APIs", "importance": "High", "context": "A DETAILED 2-3 sentence explanation of why this keyword matters, how its absence hurts the ATS score, and exactly where in the resume it should be added."},
    {"keyword": "Docker", "importance": "High", "context": "A DETAILED 2-3 sentence explanation of why this keyword matters, how its absence hurts the ATS score, and exactly where in the resume it should be added."}
  ],
  "skillsAnalysis": {
    "currentSkills": [
      {"skill": "React", "proficiency": "Advanced", "yearsOfExperience": 3},
      {"skill": "Node.js", "proficiency": "Intermediate", "yearsOfExperience": 2}
    ],
    "missingSkills": [
      {"skill": "System Design", "importance": "Critical", "reason": "A DETAILED 2-3 sentence explanation of why this skill is critical, what roles require it, and how the lack of it impacts career growth."},
      {"skill": "Kubernetes", "importance": "High", "reason": "A DETAILED 2-3 sentence explanation of why this skill matters, which industries demand it, and the career opportunities it unlocks."}
    ],
    "recommendedSkills": [
      {"skill": "AWS", "priority": 1, "timeToLearn": "2-3 months", "reason": "Why this skill is recommended and how it complements existing skills"},
      {"skill": "GraphQL", "priority": 2, "timeToLearn": "3-4 weeks", "reason": "Why this skill is recommended and how it complements existing skills"}
    ]
  },
  "improvementSuggestions": {
    "formattingTips": [
      "DETAILED tip with explanation of why it matters and how to implement it",
      "DETAILED tip with explanation of why it matters and how to implement it"
    ],
    "grammarImprovements": [
      {"issue": "Passive voice usage", "suggestion": "A DETAILED 2-3 sentence explanation of the grammar issue, why it weakens the resume, and specific examples of how to fix it."}
    ],
    "weakActionVerbs": [
      {"weak": "Worked on projects", "strong": "Architected scalable microservices", "explanation": "A detailed 2-3 sentence explanation of why the strong verb is more impactful and how it changes the perception of the candidate's contribution."}
    ],
    "resumeSectionRecommendations": [
      "A DETAILED 2-3 sentence recommendation explaining what to add, why it matters for ATS parsing, and how it improves the resume's effectiveness."
    ]
  },
  "careerCoach": {
    "suitableJobRoles": [
      {"role": "Full Stack Developer", "matchPercentage": 85, "reasoning": "A DETAILED 2-3 sentence explanation of why this role matches, what specific skills align, and what the candidate would need to develop further."}
    ],
    "expectedSalaryRange": {
      "min": 80000,
      "max": 120000,
      "currency": "USD",
      "confidence": "Medium",
      "reasoning": "A DETAILED 2-3 sentence explanation of how this salary range was determined based on experience level, skills, location assumptions, and market data."
    },
    "strengths": [
      "A DETAILED 2-3 sentence explanation of this strength, with specific evidence from the resume and why it matters to employers."
    ],
    "weaknesses": [
      "A DETAILED 2-3 sentence explanation of this weakness, its impact on career growth, and specific steps to address it."
    ],
    "advice": "A DETAILED 5-8 sentence paragraph of personalized career advice. Cover: what the candidate is doing well, what needs immediate attention, specific actionable steps to take in the next 3-6 months, recommended certifications or courses, networking strategies, and long-term career planning considerations."
  },
  "learningRoadmap": {
    "month1": {
      "focus": "System Design Fundamentals",
      "skills": ["Design Patterns", "Database Design"],
      "resources": ["DesignGurus.io", "System Design Interview book"],
      "details": "A DETAILED 3-4 sentence explanation of what to focus on this month, why these skills matter, and how to practice them effectively."
    },
    "month2": {
      "focus": "Cloud Platforms",
      "skills": ["AWS Basics", "Deployment"],
      "resources": ["AWS Free Tier", "Linux Academy"],
      "details": "A DETAILED 3-4 sentence explanation of what to focus on this month, why these skills matter, and how to practice them effectively."
    },
    "month3": {
      "focus": "Advanced Topics",
      "skills": ["Microservices", "Kubernetes"],
      "resources": ["Kubernetes docs", "Practical labs"],
      "details": "A DETAILED 3-4 sentence explanation of what to focus on this month, why these skills matter, and how to practice them effectively."
    }
  },
  "projectRecommendations": {
    "beginnerProjects": [
      {
        "name": "Portfolio Website",
        "description": "A DETAILED 3-4 sentence description of what to build, why it showcases skills well, and what hiring managers look for in this project.",
        "technologies": ["React", "Tailwind"],
        "duration": "2-3 weeks",
        "portfolio_value": "High"
      }
    ],
    "intermediateProjects": [
      {
        "name": "E-commerce Platform",
        "description": "A DETAILED 3-4 sentence description of what to build, the technical challenges involved, and why it demonstrates strong engineering skills.",
        "technologies": ["React", "Node.js", "Stripe"],
        "duration": "6-8 weeks",
        "portfolio_value": "Very High"
      }
    ],
    "advancedProjects": [
      {
        "name": "AI-Powered SaaS",
        "description": "A DETAILED 3-4 sentence description of what to build, the cutting-edge technologies involved, and why this project would make a resume stand out.",
        "technologies": ["React", "Node.js", "Gemini"],
        "duration": "8-12 weeks",
        "portfolio_value": "Exceptional"
      }
    ]
  },
  "jobRecommendations": [
    {"jobRole": "Full Stack Developer", "matchPercentage": 85, "salaryRange": "80k-120k"},
    {"jobRole": "Backend Engineer", "matchPercentage": 78, "salaryRange": "85k-130k"}
  ],
  "resumeSectionDetector": {
    "detectedSections": [
      {"section": "Contact Info", "found": true},
      {"section": "Experience", "found": true}
    ],
    "missingSections": ["Certifications"],
    "recommendations": "Add Certifications if applicable"
  },
  "jobDescriptionMatch": {
    "overallMatch": 72,
    "matchPercentage": 72
  }
}`;
}

// Helper function to validate JSON response from AI
function validateAndParseJSON(responseText) {
  try {
    let jsonStr = responseText.trim();
    
    // Extract JSON from markdown code blocks if present
    if (jsonStr.includes('```json')) {
      jsonStr = jsonStr.split('```json')[1].split('```')[0];
    } else if (jsonStr.includes('```')) {
      jsonStr = jsonStr.split('```')[1].split('```')[0];
    }
    
    jsonStr = jsonStr.trim();
    const parsed = JSON.parse(jsonStr);
    
    // Validate required fields exist
    if (!parsed.profileSummary || !parsed.atsAnalysis) {
      throw new Error('Missing required fields');
    }
    
    return parsed;
  } catch (error) {
    console.error('Error parsing AI response:', error);
    throw error;
  }
}

// Comprehensive skill database for local analysis
const SKILL_DATABASE = {
  programmingLanguages: {
    'javascript': 'JavaScript', 'typescript': 'TypeScript', 'python': 'Python', 'java': 'Java',
    'c++': 'C++', 'c#': 'C#', 'ruby': 'Ruby', 'go': 'Go', 'golang': 'Go', 'rust': 'Rust',
    'php': 'PHP', 'swift': 'Swift', 'kotlin': 'Kotlin', 'scala': 'Scala', 'r ': 'R',
    'matlab': 'MATLAB', 'sql': 'SQL', 'html': 'HTML', 'css': 'CSS', 'sass': 'SASS',
    'scss': 'SCSS', 'shell': 'Shell Scripting', 'bash': 'Bash', 'perl': 'Perl'
  },
  frameworks: {
    'react': 'React', 'reactjs': 'React', 'react.js': 'React', 'angular': 'Angular',
    'vue': 'Vue.js', 'vuejs': 'Vue.js', 'vue.js': 'Vue.js', 'nextjs': 'Next.js', 'next.js': 'Next.js',
    'nuxt': 'Nuxt.js', 'svelte': 'Svelte', 'express': 'Express.js', 'expressjs': 'Express.js',
    'node': 'Node.js', 'nodejs': 'Node.js', 'node.js': 'Node.js', 'django': 'Django',
    'flask': 'Flask', 'fastapi': 'FastAPI', 'spring': 'Spring Boot', 'springboot': 'Spring Boot',
    'rails': 'Ruby on Rails', 'ruby on rails': 'Ruby on Rails', 'laravel': 'Laravel',
    'flutter': 'Flutter', 'react native': 'React Native', '.net': '.NET', 'dotnet': '.NET',
    'tailwind': 'Tailwind CSS', 'tailwindcss': 'Tailwind CSS', 'bootstrap': 'Bootstrap',
    'material ui': 'Material UI', 'mui': 'Material UI', 'chakra': 'Chakra UI',
    'redux': 'Redux', 'graphql': 'GraphQL', 'rest': 'REST APIs', 'restful': 'REST APIs',
    'websocket': 'WebSockets', 'socket.io': 'Socket.io'
  },
  databases: {
    'mysql': 'MySQL', 'postgresql': 'PostgreSQL', 'postgres': 'PostgreSQL', 'mongodb': 'MongoDB',
    'redis': 'Redis', 'sqlite': 'SQLite', 'elasticsearch': 'Elasticsearch', 'cassandra': 'Cassandra',
    'dynamodb': 'DynamoDB', 'firebase': 'Firebase', 'mssql': 'MSSQL', 'oracle': 'Oracle DB',
    'neo4j': 'Neo4j', 'couchdb': 'CouchDB', 'mariadb': 'MariaDB', 'supabase': 'Supabase'
  },
  cloudDevOps: {
    'aws': 'AWS', 'amazon web services': 'AWS', 'azure': 'Microsoft Azure', 'gcp': 'Google Cloud',
    'google cloud': 'Google Cloud', 'docker': 'Docker', 'kubernetes': 'Kubernetes', 'k8s': 'Kubernetes',
    'jenkins': 'Jenkins', 'ci/cd': 'CI/CD', 'ci cd': 'CI/CD', 'terraform': 'Terraform',
    'ansible': 'Ansible', 'nginx': 'Nginx', 'apache': 'Apache', 'heroku': 'Heroku',
    'vercel': 'Vercel', 'netlify': 'Netlify', 'digitalocean': 'DigitalOcean',
    'cloudflare': 'Cloudflare', 'prometheus': 'Prometheus', 'grafana': 'Grafana'
  },
  tools: {
    'git': 'Git', 'github': 'GitHub', 'gitlab': 'GitLab', 'bitbucket': 'Bitbucket',
    'jira': 'Jira', 'confluence': 'Confluence', 'slack': 'Slack', 'figma': 'Figma',
    'postman': 'Postman', 'swagger': 'Swagger', 'webpack': 'Webpack', 'vite': 'Vite',
    'babel': 'Babel', 'npm': 'npm', 'yarn': 'yarn', 'pip': 'pip', 'maven': 'Maven',
    'gradle': 'Gradle', 'junit': 'JUnit', 'jest': 'Jest', 'cypress': 'Cypress',
    'selenium': 'Selenium', 'docker-compose': 'Docker Compose', 'vscode': 'VS Code',
    'linux': 'Linux', 'agile': 'Agile', 'scrum': 'Scrum', 'kanban': 'Kanban'
  },
  concepts: {
    'machine learning': 'Machine Learning', 'ml': 'Machine Learning', 'deep learning': 'Deep Learning',
    'ai': 'Artificial Intelligence', 'artificial intelligence': 'Artificial Intelligence',
    'nlp': 'NLP', 'data science': 'Data Science', 'data analysis': 'Data Analysis',
    'data engineering': 'Data Engineering', 'data visualization': 'Data Visualization',
    'microservices': 'Microservices', 'microservice': 'Microservices',
    'system design': 'System Design', 'api design': 'API Design',
    'oauth': 'OAuth', 'jwt': 'JWT', 'authentication': 'Authentication',
    'authorization': 'Authorization', 'security': 'Security', 'cybersecurity': 'Cybersecurity',
    'blockchain': 'Blockchain', 'web3': 'Web3', 'devops': 'DevOps',
    'agile': 'Agile Methodology', 'scrum': 'Scrum Methodology',
    'testing': 'Testing', 'tdd': 'Test-Driven Development', 'bdd': 'Behavior-Driven Development',
    'ooad': 'Object-Oriented Design', 'data structures': 'Data Structures',
    'algorithms': 'Algorithms', 'dsa': 'Data Structures & Algorithms',
    'problem solving': 'Problem Solving', 'oop': 'Object-Oriented Programming',
    'functional programming': 'Functional Programming'
  }
};

// Important keywords for ATS scoring
const IMPORTANT_KEYWORDS = [
  'experience', 'skills', 'education', 'projects', 'achievements', 'certifications',
  'summary', 'objective', 'professional', 'contact', 'email', 'phone', 'linkedin',
  'github', 'portfolio', 'technical', 'proficient', 'collaborated', 'implemented',
  'developed', 'designed', 'architected', 'led', 'managed', 'optimized', 'reduced',
  'increased', 'improved', 'delivered', 'launched', 'built', 'created', 'established'
];

// Section detection patterns
const SECTION_PATTERNS = {
  'Contact Information': /contact|email|phone|address|linkedin|github|portfolio/i,
  'Professional Summary': /summary|objective|profile|about me|career objective/i,
  'Experience': /experience|employment|work history|professional experience|work experience/i,
  'Education': /education|academic|degree|university|college|school|bachelor|master|phd/i,
  'Technical Skills': /skills|technologies|technical skills|tech stack|competencies|proficiencies/i,
  'Projects': /projects|portfolio|personal projects|key projects|side projects/i,
  'Certifications': /certifications?|licenses?|credentials?|badges?/i,
  'Achievements': /achievements?|awards?|honors?|recognition|accomplishments?/i,
  'Languages': /languages?|foreign languages?|bilingual|multilingual/i,
  'Publications': /publications?|papers?|articles?|research/i,
  'Volunteer': /volunteer|community service|ngo|nonprofit/i,
  'Interests': /interests?|hobbies|activities/i
};

// Extract candidate name (usually first meaningful line)
function extractCandidateName(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  for (const line of lines.slice(0, 5)) {
    // Skip lines that look like headers, contact info, or section titles
    if (line.match(/^(contact|email|phone|address|resume|cv|curriculum|objective|summary|professional)/i)) continue;
    if (line.match(/@|\.com|\.org|\.net|phone|tel|mobile/i)) continue;
    if (line.length < 3 || line.length > 50) continue;
    // Check if it looks like a name (2-4 words, mostly letters)
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 5 && line.match(/^[A-Za-z\s.,'-]+$/)) {
      return line;
    }
  }
  return 'Candidate';
}

// Extract email from resume
function extractEmail(text) {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : null;
}

// Extract phone from resume
function extractPhone(text) {
  const match = text.match(/[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}/);
  return match ? match[0] : null;
}

// Detect skills in resume text
function detectSkills(text) {
  const lowerText = text.toLowerCase();
  const found = { categories: {}, all: [] };

  for (const [category, skills] of Object.entries(SKILL_DATABASE)) {
    found.categories[category] = [];
    for (const [pattern, skillName] of Object.entries(skills)) {
      // Use word boundary matching to avoid false positives
      const regex = new RegExp(`\\b${pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(lowerText) || lowerText.includes(pattern)) {
        if (!found.all.includes(skillName)) {
          found.all.push(skillName);
          found.categories[category].push(skillName);
        }
      }
    }
  }

  return found;
}

// Detect sections in resume
function detectSections(text) {
  const detected = [];
  const missing = [];

  for (const [section, pattern] of Object.entries(SECTION_PATTERNS)) {
    if (pattern.test(text)) {
      detected.push({ section, found: true });
    } else {
      missing.push(section);
    }
  }

  return { detected, missing };
}

// Calculate how many action verbs are used
function countActionVerbs(text) {
  const actionVerbs = [
    'achieved', 'administered', 'analyzed', 'architected', 'automated', 'built',
    'collaborated', 'conceived', 'configured', 'consolidated', 'constructed', 'consulted',
    'coordinated', 'created', 'decreased', 'delivered', 'demonstrated', 'designed',
    'developed', 'directed', 'drove', 'eliminated', 'engineered', 'established',
    'evaluated', 'executed', 'expanded', 'facilitated', 'generated', 'grew',
    'guided', 'headquartered', 'identified', 'implemented', 'improved', 'increased',
    'influenced', 'initiated', 'innovated', 'integrated', 'introduced', 'invented',
    'launched', 'led', 'maintained', 'managed', 'mentored', 'migrated',
    'modernized', 'monitored', 'negotiated', 'operated', 'optimized', 'orchestrated',
    'oversaw', 'pioneered', 'planned', 'prioritized', 'produced', 'programmed',
    'proposed', 'provided', 'published', 'recommended', 'reduced', 'refactored',
    'reimplemented', 'renovated', 'reorganized', 'replaced', 'restructured', 'revamped',
    'scaled', 'simplified', 'solved', 'standardized', 'streamlined', 'strengthened',
    'supervised', 'supported', 'transformed', 'troubleshot', 'unified', 'updated',
    'upgraded', 'utilized', 'validated', 'won'
  ];

  const lowerText = text.toLowerCase();
  const found = actionVerbs.filter(v => lowerText.includes(v));
  return { count: found.length, verbs: [...new Set(found)].slice(0, 10) };
}

// Count quantified achievements (numbers, percentages, dollar amounts)
function countQuantifications(text) {
  const patterns = [
    /\d+%/g,                    // percentages
    /\$[\d,]+/g,               // dollar amounts
    /\d+\+?\s*(users|customers|clients|employees|team|people)/gi, // people counts
    /increased\s+\w+\s+by\s+\d+/gi,
    /reduced\s+\w+\s+by\s+\d+/gi,
    /\d+\+?\s*(projects|applications|systems|services)/gi,
    /\d+\s*(years?|months?)\s+of\s+experience/gi
  ];

  let count = 0;
  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches) count += matches.length;
  }
  return count;
}

// Estimate experience level
function estimateExperienceLevel(text, skills) {
  const lowerText = text.toLowerCase();
  
  // Check for years of experience mentions
  const yearMatches = lowerText.match(/(\d+)\+?\s*years?\s+(of\s+)?experience/);
  const years = yearMatches ? parseInt(yearMatches[1]) : 0;

  // Count number of skills
  const skillCount = skills.all.length;

  // Check for senior-level indicators
  const seniorIndicators = ['senior', 'lead', 'principal', 'staff', 'architect', 'director', 'vp', 'head of', 'cto', 'ceo', 'founder', 'co-founder'];
  const isSenior = seniorIndicators.some(indicator => lowerText.includes(indicator));

  // Check for junior-level indicators
  const juniorIndicators = ['intern', 'trainee', 'fresher', 'junior', 'entry level', 'recent graduate', 'student'];
  const isJunior = juniorIndicators.some(indicator => lowerText.includes(indicator));

  if (isJunior) return 'Beginner';
  if (years >= 8 || (isSenior && skillCount > 10)) return 'Expert';
  if (years >= 5 || (isSenior && skillCount > 6)) return 'Senior';
  if (years >= 2 || skillCount > 5) return 'Intermediate';
  return 'Beginner';
}

// Detect career domain
function detectCareerDomain(text, skills) {
  const lowerText = text.toLowerCase();
  const cats = skills.categories;

  // Check for full-stack indicators
  const hasFrontend = (cats.frameworks || []).some(s => ['React', 'Angular', 'Vue.js', 'Next.js', 'Svelte'].includes(s));
  const hasBackend = (cats.frameworks || []).some(s => ['Express.js', 'Node.js', 'Django', 'Flask', 'Spring Boot', 'Ruby on Rails', 'Laravel'].includes(s)) ||
                    (cats.databases || []).length > 0;

  if (hasFrontend && hasBackend) return 'Full Stack Developer';
  if (hasFrontend) return 'Frontend Developer';
  if (hasBackend) return 'Backend Developer';

  if ((cats.cloudDevOps || []).length >= 2) return 'DevOps Engineer';
  if ((cats.databases || []).length >= 2 || lowerText.includes('data engineer') || lowerText.includes('etl')) return 'Data Engineer';
  if (lowerText.includes('machine learning') || lowerText.includes('deep learning') || lowerText.includes('data science') || lowerText.includes('data scientist')) return 'Data Scientist / ML Engineer';
  if (lowerText.includes('security') || lowerText.includes('cybersecurity') || lowerText.includes('penetration')) return 'Security Engineer';
  if (lowerText.includes('mobile') || lowerText.includes('flutter') || lowerText.includes('react native') || lowerText.includes('ios') || lowerText.includes('android')) return 'Mobile Developer';
  if (lowerText.includes('cloud') || lowerText.includes('aws') || lowerText.includes('azure') || lowerText.includes('gcp')) return 'Cloud Engineer';
  if (lowerText.includes('ui/ux') || lowerText.includes('ux design') || lowerText.includes('figma') || lowerText.includes('user experience')) return 'UI/UX Designer';
  if (lowerText.includes('qa') || lowerText.includes('quality assurance') || lowerText.includes('testing') || lowerText.includes('automation')) return 'QA Engineer';
  if (lowerText.includes('network') || lowerText.includes('infrastructure') || lowerText.includes('sysadmin')) return 'System/Network Administrator';

  return 'Software Developer';
}

// Identify missing critical skills based on career domain
function identifyMissingSkills(domain, foundSkills) {
  const allFound = new Set(foundSkills.map(s => s.toLowerCase()));
  
  const domainSkillMap = {
    'Full Stack Developer': [
      { skill: 'Docker', importance: 'High', reason: 'Containerization is essential for modern full-stack development. Most companies deploy applications using Docker containers, and understanding containerization demonstrates your ability to manage development environments consistently and deploy applications reliably across different infrastructure setups.' },
      { skill: 'CI/CD', importance: 'High', reason: 'Continuous Integration and Deployment pipelines are the backbone of modern software delivery. Having CI/CD knowledge shows employers you understand automated testing, building, and deployment workflows, which significantly reduces bugs in production and accelerates team productivity.' },
      { skill: 'System Design', importance: 'Critical', reason: 'System design is the most sought-after skill for advancing to senior and staff engineer roles. It demonstrates your ability to architect scalable, maintainable systems that handle real-world traffic and business requirements — a key differentiator that separates mid-level engineers from senior engineers.' },
      { skill: 'TypeScript', importance: 'High', reason: 'TypeScript has become the industry standard for large-scale JavaScript applications. Its type safety catches bugs at compile time, improves code documentation, and enables better IDE support. Many top companies now require TypeScript proficiency for frontend and full-stack roles.' },
      { skill: 'AWS', importance: 'High', reason: 'AWS dominates the cloud market with over 30% market share. Understanding AWS services like EC2, S3, Lambda, and RDS is critical for deploying, scaling, and managing applications in production. Cloud skills are consistently among the highest-paying and most in-demand qualifications in tech.' }
    ],
    'Frontend Developer': [
      { skill: 'TypeScript', importance: 'Critical', reason: 'TypeScript is now virtually mandatory for professional frontend development. It provides static type checking that prevents runtime errors, improves developer experience with autocompletion, and is required by most modern frameworks like Angular and increasingly by React projects.' },
      { skill: 'Testing (Jest/Cypress)', importance: 'High', reason: 'Testing skills differentiate professional developers from hobbyists. Employers expect frontend developers to write unit tests with Jest and end-to-end tests with Cypress to ensure UI reliability, prevent regressions, and maintain code quality across large codebases.' },
      { skill: 'Performance Optimization', importance: 'High', reason: 'Web performance directly impacts user experience, SEO rankings, and conversion rates. Understanding Core Web Vitals, lazy loading, code splitting, and bundle optimization shows you can build fast, efficient applications that users and search engines love.' },
      { skill: 'Design System / Component Library', importance: 'Medium', reason: 'Experience building and maintaining design systems demonstrates your ability to create reusable, consistent UI components at scale. This skill is highly valued in larger organizations where design consistency and developer efficiency are priorities.' },
      { skill: 'GraphQL', importance: 'Medium', reason: 'GraphQL is increasingly replacing REST for frontend data fetching. It allows precise data queries, reduces over-fetching, and provides a better developer experience. Many modern companies (GitHub, Shopify, Airbnb) use GraphQL extensively.' }
    ],
    'Backend Developer': [
      { skill: 'Docker', importance: 'High', reason: 'Docker enables consistent development and deployment environments, eliminating the "works on my machine" problem. Backend developers must understand containerization to deploy services reliably, set up local development environments, and work effectively with DevOps teams.' },
      { skill: 'System Design', importance: 'Critical', reason: 'Backend developers are responsible for designing APIs, databases, and service architectures that scale. System design skills enable you to make informed decisions about caching strategies, database sharding, load balancing, and microservice boundaries — skills essential for senior roles.' },
      { skill: 'Kubernetes', importance: 'High', reason: 'Kubernetes is the industry standard for container orchestration. Understanding how to deploy, scale, and manage containerized applications using K8s is essential for backend engineers working with microservices architectures and cloud-native applications.' },
      { skill: 'Message Queues (RabbitMQ/Kafka)', importance: 'High', reason: 'Message queues enable asynchronous communication between services, improving system resilience and scalability. Understanding RabbitMQ, Kafka, or similar systems shows you can build decoupled, event-driven architectures that handle high throughput and fault tolerance.' },
      { skill: 'Monitoring & Observability', importance: 'Medium', reason: 'Production systems require monitoring to detect issues before users do. Skills with tools like Prometheus, Grafana, ELK stack, or Datadog demonstrate your ability to maintain reliable services and troubleshoot issues efficiently in production environments.' }
    ],
    'Data Scientist / ML Engineer': [
      { skill: 'TensorFlow/PyTorch', importance: 'Critical', reason: 'TensorFlow and PyTorch are the two dominant deep learning frameworks. Proficiency in at least one is essential for building, training, and deploying machine learning models. Most ML job postings specifically require experience with one of these frameworks.' },
      { skill: 'MLOps', importance: 'High', reason: 'MLOps bridges the gap between model development and production deployment. Skills in model versioning, A/B testing, model monitoring, and automated retraining pipelines are increasingly required as companies move from ML experiments to production ML systems.' },
      { skill: 'SQL & Database Optimization', importance: 'High', reason: 'Data scientists spend significant time querying and transforming data. Advanced SQL skills including window functions, CTEs, and query optimization are essential for efficient data extraction and analysis, and are frequently tested in data science interviews.' },
      { skill: 'Cloud ML Services', importance: 'High', reason: 'Cloud platforms (AWS SageMaker, GCP Vertex AI, Azure ML) provide managed infrastructure for training and deploying models at scale. Understanding these services is crucial for deploying ML models to production and managing GPU resources cost-effectively.' },
      { skill: 'Data Visualization', importance: 'Medium', reason: 'The ability to communicate insights through compelling visualizations is essential for data scientists. Tools like Matplotlib, Seaborn, Plotly, and Tableau help translate complex analyses into actionable business insights that stakeholders can understand and act upon.' }
    ]
  };

  // Default missing skills for unknown domains
  const defaultMissing = [
    { skill: 'Cloud Platform (AWS/Azure/GCP)', importance: 'High', reason: 'Cloud computing skills are essential in today\'s job market. Understanding cloud services enables you to deploy, scale, and manage applications efficiently. Nearly 90% of companies now use cloud services, making this a critical skill for career growth.' },
    { skill: 'Docker & Containerization', importance: 'High', reason: 'Docker has become the standard for application deployment. Understanding containerization shows you can create consistent environments, simplify deployments, and work effectively with modern DevOps practices. It\'s a baseline expectation for most engineering roles.' },
    { skill: 'System Design', importance: 'Critical', reason: 'System design knowledge is the key differentiator between mid-level and senior engineering roles. It encompasses architecture patterns, scalability strategies, database design, and API design — all essential for building production-grade applications.' },
    { skill: 'Testing & Quality Assurance', importance: 'High', reason: 'Writing tests (unit, integration, end-to-end) is a hallmark of professional software development. Testing skills demonstrate your commitment to code quality, reduce production bugs, and make you a more reliable team member.' },
    { skill: 'CI/CD Pipelines', importance: 'Medium', reason: 'Understanding continuous integration and deployment workflows shows you can contribute to efficient software delivery processes. This skill is increasingly expected as teams adopt DevOps practices and automate their build and deployment pipelines.' }
  ];

  const domainSkills = domainSkillMap[domain] || domainSkillMap['Full Stack Developer'] || defaultMissing;
  
  // Filter out skills already present
  return domainSkills.filter(s => !allFound.has(s.skill.toLowerCase()));
}

// Identify missing keywords from resume
function identifyMissingKeywords(text, jobDescription) {
  const lowerText = text.toLowerCase();
  const missing = [];

  const highPriorityKeywords = [
    { keyword: 'REST APIs', importance: 'High', context: 'RESTful API design is fundamental to modern web development. Including this keyword shows employers you understand how to build and consume web services, which is essential for any role involving backend or full-stack development.' },
    { keyword: 'Version Control (Git)', importance: 'High', context: 'Version control with Git is a non-negotiable skill in professional software development. Even if you use Git daily, explicitly mentioning it in your resume ensures ATS systems pick it up and recruiters immediately recognize your collaboration capabilities.' },
    { keyword: 'Agile/Scrum', importance: 'High', context: 'Most software teams follow Agile methodologies. Mentioning Agile or Scrum experience on your resume signals that you can work effectively in iterative development cycles, participate in sprint planning, and adapt to changing requirements — skills valued by every engineering manager.' },
    { keyword: 'Code Review', importance: 'Medium', context: 'Code review experience demonstrates your commitment to code quality and ability to collaborate with teammates. It shows you can provide constructive feedback, follow coding standards, and continuously improve codebase quality through peer review processes.' },
    { keyword: 'Database Design', importance: 'High', context: 'Understanding database design principles — normalization, indexing, query optimization — is crucial for building efficient applications. This keyword shows you can design data models that scale and perform well under real-world workloads.' },
    { keyword: 'API Integration', importance: 'High', context: 'API integration skills show you can connect applications with third-party services, handle authentication, manage rate limits, and work with external data sources. This is essential for building feature-rich applications in any domain.' },
    { keyword: 'Performance Optimization', importance: 'Medium', context: 'Performance optimization demonstrates your ability to identify bottlenecks, implement caching strategies, and ensure applications run efficiently. This skill becomes increasingly important as applications scale and user bases grow.' },
    { keyword: 'Security Best Practices', importance: 'High', context: 'Security awareness is critical in today\'s threat landscape. Mentioning security practices like input validation, authentication, encryption, and OWASP guidelines shows you build applications with security in mind from the start.' }
  ];

  for (const kw of highPriorityKeywords) {
    const words = kw.keyword.toLowerCase().split(/\s+/);
    const hasKeyword = words.some(w => lowerText.includes(w)) || lowerText.includes(kw.keyword.toLowerCase());
    if (!hasKeyword) {
      missing.push(kw);
    }
  }

  // If job description provided, extract key terms from it
  if (jobDescription && jobDescription.trim().length > 0) {
    const lowerJD = jobDescription.toLowerCase();
    const jdTerms = ['microservices', 'cloud', 'kubernetes', 'terraform', 'graphql', 'elasticsearch',
                     'kafka', 'redis', 'linux', 'security', 'compliance', 'scalability',
                     'distributed systems', 'event-driven', 'serverless', 'machine learning',
                     'data pipeline', 'etl', 'big data', 'agile', 'scrum', 'ci/cd',
                     'unit testing', 'integration testing', 'tdd', 'bdd'];
    
    for (const term of jdTerms) {
      if (lowerJD.includes(term) && !lowerText.includes(term)) {
        const alreadyAdded = missing.some(m => m.keyword.toLowerCase().includes(term));
        if (!alreadyAdded) {
          missing.push({
            keyword: term.charAt(0).toUpperCase() + term.slice(1),
            importance: 'High',
            context: `This keyword appears in the job description but is missing from your resume. Adding it — especially in your skills section or within relevant experience bullet points — will improve your ATS match score and show recruiters that your background aligns with their requirements.`
          });
        }
      }
    }
  }

  return missing.slice(0, 8);
}

// Calculate ATS score based on resume content
function calculateATSScore(text, sections, skills, actionVerbData, quantCount) {
  let score = 0;
  const lowerText = text.toLowerCase();

  // Section completeness (30 points max)
  const criticalSections = ['Contact Information', 'Experience', 'Education', 'Technical Skills'];
  const importantSections = ['Projects', 'Professional Summary'];
  const bonusSections = ['Certifications', 'Achievements'];

  for (const section of criticalSections) {
    if (sections.detected.some(s => s.section === section)) score += 6;
  }
  for (const section of importantSections) {
    if (sections.detected.some(s => s.section === section)) score += 4;
  }
  for (const section of bonusSections) {
    if (sections.detected.some(s => s.section === section)) score += 3;
  }

  // Skills coverage (25 points max)
  const skillCount = skills.all.length;
  if (skillCount >= 15) score += 25;
  else if (skillCount >= 10) score += 20;
  else if (skillCount >= 7) score += 15;
  else if (skillCount >= 4) score += 10;
  else score += 5;

  // Action verbs (15 points max)
  if (actionVerbData.count >= 10) score += 15;
  else if (actionVerbData.count >= 6) score += 12;
  else if (actionVerbData.count >= 3) score += 8;
  else score += 3;

  // Quantified achievements (15 points max)
  if (quantCount >= 5) score += 15;
  else if (quantCount >= 3) score += 10;
  else if (quantCount >= 1) score += 6;
  else score += 0;

  // Contact information (5 points)
  if (extractEmail(text)) score += 2;
  if (extractPhone(text)) score += 2;
  if (lowerText.includes('linkedin')) score += 1;

  // Resume length check (5 points max)
  const wordCount = text.split(/\s+/).length;
  if (wordCount >= 200 && wordCount <= 800) score += 5;
  else if (wordCount >= 100 && wordCount <= 1200) score += 3;
  else score += 1;

  // Formatting signals (5 points max)
  if (!lowerText.includes('\t') || !lowerText.includes('   ')) score += 2; // consistent spacing
  if (text.split('\n').length > 15) score += 2; // enough content lines
  if (!/[^\x00-\x7F]/.test(text.substring(0, 500))) score += 1; // ASCII-clean header

  return Math.min(score, 98);
}

// Calculate keyword optimization percentage
function calculateKeywordScore(text, missingKeywords) {
  const totalKeywords = 15;
  const missing = missingKeywords.length;
  const found = totalKeywords - missing;
  return Math.round((found / totalKeywords) * 100);
}

// Calculate resume strength
function calculateResumeStrength(text, skills, actionVerbData, quantCount, sections) {
  let strength = 0;
  
  // Skills breadth
  strength += Math.min(skills.all.length * 3, 25);
  
  // Action verbs diversity
  strength += Math.min(actionVerbData.count * 3, 20);
  
  // Quantified achievements
  strength += Math.min(quantCount * 5, 25);
  
  // Section completeness
  strength += Math.min(sections.detected.length * 4, 20);
  
  // Resume has enough content
  const wordCount = text.split(/\s+/).length;
  if (wordCount > 300) strength += 10;
  else if (wordCount > 150) strength += 5;
  
  return Math.min(strength, 95);
}

// Generate professional summary based on resume content
function generateProfessionalSummary(name, domain, level, skills, years) {
  const skillList = skills.all.slice(0, 5).join(', ');
  const levelDescriptions = {
    'Beginner': `is an emerging ${domain} with a growing technical foundation`,
    'Intermediate': `is a ${domain} with solid hands-on experience and a diverse technical toolkit`,
    'Senior': `is an experienced ${domain} with a proven track record of delivering impactful solutions`,
    'Expert': `is a distinguished ${domain} with deep expertise and extensive industry experience`
  };

  const levelDesc = levelDescriptions[level] || levelDescriptions['Intermediate'];
  
  return `${name} ${levelDesc}, demonstrating proficiency in ${skillList || 'various technologies'}. ` +
    `The resume showcases a comprehensive technical skill set spanning ${skills.all.length > 0 ? skills.all.slice(0, 6).join(', ') : 'multiple domains'}, ` +
    `indicating strong versatility and adaptability across different technology stacks. ` +
    `The candidate presents a well-rounded profile with experience in both development and collaboration, ` +
    `making them a competitive contender for ${level}-level roles in the ${domain} space. ` +
    `With continued focus on ${level === 'Beginner' ? 'building projects and gaining practical experience' : level === 'Intermediate' ? 'system design and leadership skills' : 'architecture and mentoring'}, ` +
    `this candidate is well-positioned for career advancement in the technology industry.`;
}

// Generate descriptive ATS analysis
function generateATSAnalysis(atsScore, skills, sections, missingKeywords, actionVerbData, quantCount) {
  const strengths = [];
  const weaknesses = [];
  const recommendations = [];

  if (skills.all.length >= 10) strengths.push('strong technical keyword coverage');
  else weaknesses.push('limited technical keywords');

  if (sections.detected.length >= 5) strengths.push('well-organized section structure');
  else weaknesses.push('missing standard resume sections');

  if (actionVerbData.count >= 5) strengths.push('effective use of action verbs');
  else weaknesses.push('insufficient use of action verbs');

  if (quantCount >= 3) strengths.push('quantified achievements with metrics');
  else weaknesses.push('lack of quantified results');

  if (strengths.length > 0) recommendations.push(`Your strengths include ${strengths.join(', ')}`);
  if (weaknesses.length > 0) recommendations.push(`Areas needing attention: ${weaknesses.join(', ')}`);
  
  if (missingKeywords.length > 0) {
    recommendations.push(`Adding keywords like "${missingKeywords.slice(0, 3).map(k => k.keyword).join('", "')}" would significantly boost your ATS score`);
  }

  return `Your resume received an ATS score of ${atsScore}/100, which ${atsScore >= 80 ? 'indicates strong compatibility with applicant tracking systems' : atsScore >= 60 ? 'shows moderate ATS compatibility with room for improvement' : 'suggests significant improvements are needed for better ATS parsing'}. ` +
    `${strengths.length > 0 ? `The resume benefits from ${strengths.join(' and ')}. ` : ''}` +
    `${weaknesses.length > 0 ? `However, ${weaknesses.join(' and ')} may reduce your visibility to automated screening systems. ` : ''}` +
    `The resume contains ${skills.all.length} detected technical skills across multiple categories, uses ${actionVerbData.count} distinct action verbs, and includes ${quantCount} quantified achievement indicators. ` +
    `${missingKeywords.length > 0 ? `To improve your ATS score, consider incorporating the following ${missingKeywords.length} missing keywords into your resume: ${missingKeywords.slice(0, 4).map(k => k.keyword).join(', ')}. These keywords are commonly searched by recruiters and ATS systems in your target roles.` : 'Your keyword coverage is strong, which should help your resume pass initial ATS screening.'} ` +
    `Overall, ${recommendations.join('. ')}.`;
}

// Generate learning roadmap based on missing skills and domain
function generateLearningRoadmap(domain, missingSkills, foundSkills) {
  const skillNames = missingSkills.map(s => s.skill);
  
  const roadmapTemplates = {
    month1: {
      focus: skillNames.length > 0 ? `Mastering ${skillNames[0]} Fundamentals` : 'Foundation Building',
      skills: skillNames.length > 0 ? [skillNames[0], 'Best Practices & Patterns'] : ['Code Review Skills', 'Design Patterns'],
      resources: skillNames.length > 0 ? [`Official ${skillNames[0]} Documentation`, 'Hands-on Tutorials', 'Practice Projects'] : ['Refactoring Guru', 'Clean Code Book', 'Online Courses'],
      details: `This month focuses on building a solid foundation in ${skillNames[0] || 'core software engineering principles'}. Start with the official documentation and structured tutorials, then apply what you learn by building small projects. Dedicate at least 1-2 hours daily to hands-on practice, and document your learning journey in a personal blog or GitHub repository. By the end of this month, you should be comfortable with the fundamentals and ready to tackle more complex concepts.`
    },
    month2: {
      focus: skillNames.length > 1 ? `Advanced ${skillNames[1]} & Integration` : 'Building Real Projects',
      skills: skillNames.length > 1 ? [skillNames[1], 'Integration Patterns'] : ['API Design', 'Database Optimization'],
      resources: skillNames.length > 1 ? [`Advanced ${skillNames[1]} Course`, 'Project-based Learning', 'Community Forums'] : ['Build Real Projects', 'Contribute to Open Source', 'Technical Blog Posts'],
      details: `Building on your foundational knowledge, this month dives deeper into ${skillNames[1] || 'practical application development'}. Focus on integrating multiple technologies together and understanding how they work in production environments. Work on a medium-scale project that combines several skills, participate in code reviews, and seek feedback from experienced developers. This hands-on approach will solidify your understanding and build your portfolio simultaneously.`
    },
    month3: {
      focus: skillNames.length > 2 ? `${skillNames[2]} & Career Preparation` : 'Advanced Topics & Job Readiness',
      skills: skillNames.length > 2 ? [skillNames[2], 'Interview Preparation'] : ['System Design Basics', 'Behavioral Interview Skills'],
      resources: skillNames.length > 2 ? [`Advanced ${skillNames[2]} Resources`, 'Mock Interviews', 'Portfolio Enhancement'] : ['LeetCode/HackerRank', 'System Design Course', 'Resume Review'],
      details: `The final month focuses on ${skillNames.length > 2 ? skillNames[2] : 'advanced engineering concepts'} and preparing for career advancement. This includes practicing technical interviews, refining your portfolio with polished projects, updating your resume with newly acquired skills, and networking with industry professionals. Consider obtaining relevant certifications and contributing to open-source projects to demonstrate your expertise. By the end of this month, you should be well-prepared for ${domain.toLowerCase()}-related interviews and career opportunities.`
    }
  };

  return roadmapTemplates;
}

// Generate project recommendations based on skills
function generateProjectRecommendations(domain, skills) {
  const skillList = skills.all.slice(0, 6);
  const frameworks = skills.categories.frameworks || [];
  const databases = skills.categories.databases || [];

  const beginner = {
    name: `${domain} Portfolio Website`,
    description: `Build a personal portfolio website showcasing your ${domain.toLowerCase()} skills. Include a landing page with smooth animations, an about section highlighting your ${skillList.slice(0, 3).join(', ') || 'technical'} skills, a projects gallery with live demos and source code links, and a contact form. This project demonstrates your ability to create polished, user-friendly interfaces while serving as a living resume that recruiters can visit.`,
    technologies: frameworks.length > 0 ? frameworks.slice(0, 3) : ['HTML', 'CSS', 'JavaScript'],
    duration: '2-3 weeks',
    portfolio_value: 'High'
  };

  const intermediate = {
    name: 'Full-Stack Task Management Application',
    description: `Develop a comprehensive task management system (like Trello/Jira) with user authentication, real-time updates, drag-and-drop boards, team collaboration features, and detailed analytics dashboards. This project demonstrates your ability to build complex CRUD applications, implement real-time data synchronization, manage state effectively, and design intuitive user interfaces — all skills highly valued in professional development roles.`,
    technologies: [...frameworks.slice(0, 2), databases.length > 0 ? databases[0] : 'MongoDB', 'REST API'].filter(Boolean),
    duration: '6-8 weeks',
    portfolio_value: 'Very High'
  };

  const advanced = {
    name: 'Scalable Microservices Platform',
    description: `Architect and build a production-grade microservices platform with service discovery, API gateway, distributed caching, message queues for asynchronous communication, comprehensive monitoring dashboards, automated CI/CD pipelines, and containerized deployment. This project showcases your ability to design and implement complex distributed systems, handle cross-cutting concerns like authentication and logging, and operate infrastructure at scale — demonstrating senior-level engineering capabilities.`,
    technologies: [...skillList.slice(0, 4), 'Docker', 'Kubernetes'].filter((v, i, a) => a.indexOf(v) === i).slice(0, 5),
    duration: '10-14 weeks',
    portfolio_value: 'Exceptional'
  };

  return { beginnerProjects: [beginner], intermediateProjects: [intermediate], advancedProjects: [advanced] };
}

// Generate job recommendations
function generateJobRecommendations(domain, level, skills) {
  const roleMap = {
    'Full Stack Developer': [
      { role: 'Full Stack Developer', baseSalary: 85000, factor: 1.0 },
      { role: 'Software Engineer', baseSalary: 90000, factor: 0.95 },
      { role: 'Frontend Developer', baseSalary: 80000, factor: 0.85 },
      { role: 'Backend Developer', baseSalary: 85000, factor: 0.85 }
    ],
    'Frontend Developer': [
      { role: 'Frontend Developer', baseSalary: 80000, factor: 1.0 },
      { role: 'UI Engineer', baseSalary: 85000, factor: 0.9 },
      { role: 'React Developer', baseSalary: 82000, factor: 0.88 },
      { role: 'Full Stack Developer', baseSalary: 85000, factor: 0.75 }
    ],
    'Backend Developer': [
      { role: 'Backend Developer', baseSalary: 85000, factor: 1.0 },
      { role: 'Software Engineer', baseSalary: 90000, factor: 0.92 },
      { role: 'API Developer', baseSalary: 80000, factor: 0.85 },
      { role: 'Systems Engineer', baseSalary: 95000, factor: 0.78 }
    ],
    'Data Scientist / ML Engineer': [
      { role: 'Data Scientist', baseSalary: 100000, factor: 1.0 },
      { role: 'ML Engineer', baseSalary: 110000, factor: 0.95 },
      { role: 'Data Analyst', baseSalary: 70000, factor: 0.8 },
      { role: 'AI Engineer', baseSalary: 105000, factor: 0.88 }
    ]
  };

  const levelMultiplier = { 'Beginner': 0.7, 'Intermediate': 1.0, 'Senior': 1.3, 'Expert': 1.5 };
  const mult = levelMultiplier[level] || 1.0;

  const roles = roleMap[domain] || roleMap['Full Stack Developer'];
  return roles.map(r => ({
    jobRole: r.role,
    matchPercentage: Math.round(r.factor * 100 * (0.85 + Math.random() * 0.15)),
    salaryRange: `$${Math.round(r.baseSalary * mult / 1000)}k-$${Math.round(r.baseSalary * mult * 1.4 / 1000)}k`
  }));
}

// Generate strengths and weaknesses
function generateStrengthsWeaknesses(skills, sections, actionVerbData, quantCount, domain, level) {
  const strengths = [];
  const weaknesses = [];

  // Strengths
  if (skills.all.length >= 8) strengths.push(`Comprehensive technical skill set spanning ${skills.all.length} technologies across multiple categories including ${(skills.all.slice(0, 4).join(', '))}. This breadth of knowledge demonstrates strong adaptability and the ability to work across different parts of the technology stack, making you a versatile candidate for diverse team compositions.`);
  else if (skills.all.length >= 4) strengths.push(`Solid core technical skills including ${skills.all.slice(0, 4).join(', ')}. These foundational technologies are in high demand and provide a strong base for career growth. Continuing to deepen expertise in these areas while expanding to adjacent technologies will significantly boost your market value.`);
  else strengths.push(`Shows foundational technical knowledge. Focus on building a more comprehensive skill set to increase competitiveness in the job market.`);

  if (sections.detected.length >= 5) strengths.push(`Well-structured resume with ${sections.detected.length} clearly defined sections (${sections.detected.map(s => s.section).slice(0, 4).join(', ')}). This organized format improves readability for both human recruiters and ATS systems, ensuring your qualifications are easily identified and properly evaluated.`);
  
  if (actionVerbData.count >= 5) strengths.push(`Effective use of ${actionVerbData.count} distinct action verbs (${actionVerbData.verbs.slice(0, 5).join(', ')}) to describe professional experience. Strong action verbs make your achievements sound impactful and demonstrate a results-oriented mindset that employers highly value.`);

  if (quantCount >= 3) strengths.push(`Good use of ${quantCount} quantified metrics and achievements. Numbers and percentages make your accomplishments concrete and measurable, helping recruiters understand the real-world impact of your work. This data-driven approach to resume writing significantly strengthens your candidacy.`);

  // Weaknesses
  if (skills.all.length < 6) weaknesses.push(`The resume lists only ${skills.all.length} technical skills, which may appear limited to recruiters looking for well-rounded candidates. Consider adding more relevant technologies, tools, and methodologies you work with. A typical strong resume for ${domain} roles lists 10-15+ skills across different categories.`);
  
  if (sections.detected.length < 4) weaknesses.push(`Missing several standard resume sections — your resume only includes ${sections.detected.length} out of the expected 7+ sections. Adding sections like Projects, Certifications, or a Professional Summary would create a more complete picture of your qualifications and improve ATS parsing accuracy.`);
  
  if (actionVerbData.count < 4) weaknesses.push(`The resume uses only ${actionVerbData.count} distinct action verbs, making descriptions sound repetitive and less impactful. Replace generic phrases like "responsible for" or "worked on" with powerful verbs like "architected," "optimized," "spearheaded," or "engineered" to make each bullet point more compelling.`);
  
  if (quantCount < 2) weaknesses.push(`Only ${quantCount} quantified achievements were detected. Recruiters strongly prefer resumes with measurable results — metrics like "improved performance by 40%", "reduced costs by $50K", or "led team of 8 engineers" provide concrete evidence of your impact and differentiate you from candidates who only describe responsibilities.`);

  if (weaknesses.length === 0) weaknesses.push(`No major structural weaknesses detected. Continue refining content with more specific achievements, stay current with industry trends, and regularly update your resume with new skills and accomplishments to maintain a competitive edge.`);

  return { strengths, weaknesses };
}

// Generate career advice
function generateCareerAdvice(name, domain, level, skills, missingSkills) {
  const missingNames = missingSkills.slice(0, 3).map(s => s.skill).join(', ');
  
  return `${name} demonstrates a solid foundation as a ${level} ${domain} with ${skills.all.length} identified technical competencies. ` +
    `To accelerate career growth, the following personalized strategy is recommended:\n\n` +
    `**Immediate Priorities (Next 30 days):** Focus on addressing the most critical skill gaps — particularly ${missingNames || 'system design and cloud technologies'}. These are the highest-impact areas that will open doors to senior-level positions and significantly increase your market value. Consider enrolling in focused online courses or working through structured learning paths.` +
    `\n\n**Short-term Goals (1-3 months):** Build 2-3 substantial projects that showcase your ${domain.toLowerCase()} abilities while incorporating the new skills you're developing. Contribute to open-source projects to gain visibility in the developer community and demonstrate your ability to collaborate on real-world codebases. Update your resume and LinkedIn profile with these new accomplishments.` +
    `\n\n**Medium-term Strategy (3-6 months):** Pursue relevant certifications (AWS, Google Cloud, or domain-specific credentials) to validate your skills formally. Start building a professional network through tech meetups, conferences, and online communities. Practice system design and technical interview questions regularly to prepare for senior-level interviews.` +
    `\n\n**Long-term Vision:** Position yourself as a specialist in ${domain.toLowerCase()} while maintaining breadth across the full technology stack. Consider mentoring junior developers, speaking at meetups, or writing technical articles to establish thought leadership. The combination of deep technical expertise, strong communication skills, and a proven track record of delivering results will set you apart in the competitive tech landscape.`;
}

// Main local analysis function
function generateLocalAnalysis(resumeText, jobDescription = '') {
  console.log('[LocalAnalysis] Starting rule-based analysis...');
  
  const name = extractCandidateName(resumeText);
  const email = extractEmail(resumeText);
  const phone = extractPhone(resumeText);
  const skills = detectSkills(resumeText);
  const sections = detectSections(resumeText);
  const actionVerbData = countActionVerbs(resumeText);
  const quantCount = countQuantifications(resumeText);
  const domain = detectCareerDomain(resumeText, skills);
  const level = estimateExperienceLevel(resumeText, skills);
  const missingKeywords = identifyMissingKeywords(resumeText, jobDescription);
  const missingSkills = identifyMissingSkills(domain, skills.all);
  
  const atsScore = calculateATSScore(resumeText, sections, skills, actionVerbData, quantCount);
  const keywordScore = calculateKeywordScore(resumeText, missingKeywords);
  const resumeStrength = calculateResumeStrength(resumeText, skills, actionVerbData, quantCount, sections);
  const jobMatch = jobDescription ? Math.round((keywordScore * 0.6 + atsScore * 0.4)) : Math.round((atsScore * 0.8 + keywordScore * 0.2));

  const recommendedSkills = missingSkills.slice(0, 4).map((s, i) => ({
    skill: s.skill,
    priority: i + 1,
    timeToLearn: i === 0 ? '2-4 weeks' : i === 1 ? '1-2 months' : '2-3 months',
    reason: s.reason
  }));

  console.log(`[LocalAnalysis] Found ${skills.all.length} skills, ${sections.detected.length} sections, ATS: ${atsScore}`);
  
  return {
    profileSummary: {
      candidateName: name,
      experienceLevel: level,
      careerDomain: domain,
      overallRating: Math.round((atsScore * 0.3 + resumeStrength * 0.3 + keywordScore * 0.2 + (100 - missingSkills.length * 5) * 0.2) * 10) / 10,
      professionalSummary: generateProfessionalSummary(name, domain, level, skills)
    },
    atsAnalysis: {
      atsScore,
      jobMatchPercentage: jobMatch,
      resumeStrengthPercentage: resumeStrength,
      keywordOptimizationPercentage: keywordScore,
      analysis: generateATSAnalysis(atsScore, skills, sections, missingKeywords, actionVerbData, quantCount)
    },
    missingKeywords: missingKeywords,
    skillsAnalysis: {
      currentSkills: skills.all.map(s => ({
        skill: s,
        proficiency: 'Mentioned',
        yearsOfExperience: null
      })),
      missingSkills: missingSkills,
      recommendedSkills: recommendedSkills
    },
    improvementSuggestions: {
      formattingTips: [
        sections.missing.length > 0 ? `Add the following missing sections to your resume: ${sections.missing.slice(0, 3).join(', ')}. A complete resume should include Contact Information, Professional Summary, Technical Skills, Experience, Education, and Projects sections. Missing sections reduce your ATS score and may cause recruiters to overlook important qualifications.` : 'Your resume sections are well-structured. Continue maintaining consistent formatting with clear section headers, appropriate white space, and uniform bullet point styles throughout the document.',
        quantCount < 3 ? 'Add quantified achievements to at least 3-5 bullet points in your experience section. Use the format: "Action Verb + What You Did + Measurable Result" (e.g., "Optimized database queries reducing page load time by 40%"). Numbers, percentages, and dollar amounts make your accomplishments tangible and memorable to recruiters.' : 'Good use of quantified achievements. Continue including specific metrics and numbers in your experience descriptions to maintain a results-oriented resume that stands out.',
        actionVerbData.count < 5 ? 'Vary your action verbs throughout the resume. Having only a few repeated verbs makes your descriptions sound monotonous. Create a personal "power verb" reference list and ensure each bullet point starts with a different, strong verb that accurately describes your specific contribution.' : 'Strong action verb usage detected. Continue using diverse, powerful verbs to start each bullet point, and ensure they accurately represent the scope of your contribution (e.g., "architected" vs "built" implies different levels of responsibility).'
      ],
      grammarImprovements: [
        { 
          issue: 'Passive voice detection', 
          suggestion: 'Scan your resume for passive constructions like "was responsible for" or "was involved in." Replace them with active voice: instead of "Was responsible for developing the API," write "Engineered a RESTful API serving 10K+ daily requests." Active voice makes your contributions sound more direct, confident, and impactful, which resonates strongly with hiring managers.' 
        },
        {
          issue: 'Bullet point length consistency',
          suggestion: 'Ensure all bullet points in your experience section are 1-2 lines long (15-25 words). Bullet points that are too short lack detail, while overly long ones reduce readability. Each bullet should convey one specific achievement with enough context for the reader to understand the scope and impact of your work.'
        }
      ],
      weakActionVerbs: [
        { weak: 'Worked on / Helped with / Was part of', strong: 'Architected / Spearheaded / Pioneered / Engineered', explanation: 'Weak verbs like "worked on" and "helped with" undersell your contributions and make it impossible for recruiters to gauge your actual role. Strong verbs like "architected" (designed the system), "spearheaded" (led the initiative), or "engineered" (built the solution) immediately communicate leadership, ownership, and technical capability.' },
        { weak: 'Responsible for / Tasked with', strong: 'Delivered / Achieved / Transformed', explanation: '"Responsible for" is a duty description, not an achievement. Recruiters want to see what you accomplished, not what you were assigned. Replace "Responsible for improving performance" with "Transformed application performance, reducing load times by 60% and improving user satisfaction scores by 25%."' }
      ],
      resumeSectionRecommendations: [
        sections.missing.includes('Professional Summary') ? 'Add a Professional Summary section at the top of your resume (3-4 lines). This is your elevator pitch — highlight your domain expertise, years of experience, key technical skills, and one or two notable achievements. Recruiters spend an average of 6-7 seconds on initial resume scans, so this section must immediately capture attention.' : 'Your Professional Summary is present. Ensure it is updated with your latest achievements and tailored to the specific role you are applying for.',
        sections.missing.includes('Certifications') ? 'Add a Certifications section if you hold any industry certifications (AWS, Google Cloud, Azure, Scrum Master, etc.). Certifications validate your skills through third-party assessment and are particularly valued by enterprise companies and during ATS screening. If you don\'t have certifications, consider pursuing ones relevant to your target roles.' : 'Good — your certifications section is present and adds credibility to your profile.',
        sections.missing.includes('Projects') ? 'Add a Projects section showcasing 2-3 of your best technical projects. For each project, include the name, a brief description (2-3 sentences), technologies used, and a link to the live demo or GitHub repository. Projects demonstrate practical application of your skills and are especially important if you have limited professional experience.' : 'Your Projects section effectively demonstrates practical skills. Keep it updated with your latest and most impressive work.',
        'Consider adding links to your GitHub profile, LinkedIn, or personal portfolio website in the contact section. These links allow recruiters to verify your skills, review your code quality, and learn more about your professional background beyond what the resume provides.'
      ]
    },
    careerCoach: {
      suitableJobRoles: generateJobRecommendations(domain, level, skills),
      expectedSalaryRange: {
        min: domain.includes('Data') || domain.includes('ML') ? 95000 : 75000,
        max: domain.includes('Data') || domain.includes('ML') ? 150000 : 130000,
        currency: 'USD',
        confidence: 'Medium',
        reasoning: `This salary range is estimated based on the candidate's identified career domain (${domain}), experience level (${level}), technical skill count (${skills.all.length}), and current market data for similar roles. The range accounts for variations in geographic location, company size, industry sector, and the specific combination of technical and soft skills demonstrated in the resume. Candidates with additional certifications, open-source contributions, or notable project portfolios may command salaries toward the higher end of this range.`
      },
      ...generateStrengthsWeaknesses(skills, sections, actionVerbData, quantCount, domain, level),
      advice: generateCareerAdvice(name, domain, level, skills, missingSkills)
    },
    learningRoadmap: generateLearningRoadmap(domain, missingSkills, skills),
    projectRecommendations: generateProjectRecommendations(domain, skills),
    jobRecommendations: generateJobRecommendations(domain, level, skills),
    resumeSectionDetector: {
      detectedSections: sections.detected,
      missingSections: sections.missing,
      recommendations: sections.missing.length > 0 
        ? `Consider adding the following sections to strengthen your resume: ${sections.missing.slice(0, 3).join(', ')}. Each missing section represents an opportunity to showcase additional qualifications and improve ATS parsing.`
        : 'All standard resume sections are present. Your resume structure is well-organized for both ATS systems and human reviewers.'
    },
    jobDescriptionMatch: {
      overallMatch: jobMatch,
      matchPercentage: jobMatch
    }
  };
}

// Retry logic for API calls with exponential backoff
async function callGeminiWithRetry(prompt, maxRetries = CONFIG.MAX_RETRIES) {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[Attempt ${attempt}/${maxRetries}] Calling Gemini API...`);
      
      const model = genAI.getGenerativeModel({
        model: MODEL_NAME,
        generationConfig: {
          temperature: 0.3,
          topK: 40,
          topP: 0.95,
        }
      });
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      
      if (!response) {
        throw new Error('Empty response from API');
      }
      
      return response.text();
    } catch (error) {
      lastError = error;
      
      // Check for quota exceeded
      if (error.message?.includes('quota') || error.status === 429) {
        console.log(`[Attempt ${attempt}/${maxRetries}] Rate limit/quota hit, retrying...`);
        
        if (attempt < maxRetries) {
          const delayMs = CONFIG.RETRY_DELAY_BASE * Math.pow(2, attempt - 1);
          console.log(`Waiting ${delayMs}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delayMs));
          continue;
        }
      }
      
      // Don't retry on other errors
      throw error;
    }
  }
  
  console.error(`Max retries (${maxRetries}) exceeded. Last error:`, lastError);
  throw lastError;
}

// Main analysis function with timeout and fallback
async function analyzeResume(text, jobDescription = '', timeoutMs = CONFIG.TIMEOUT_MS) {
  return Promise.race([
    (async () => {
      try {
        console.log(`[Analysis] Starting AI analysis with ${text.length} chars...`);
        
        const prompt = getAnalysisPrompt(text, jobDescription);
        const response = await callGeminiWithRetry(prompt);
        
        console.log('[Analysis] Response received, parsing...');
        const analysis = validateAndParseJSON(response);
        
        console.log('[Analysis] Successfully completed');
        return analysis;
      } catch (error) {
        console.error('[Analysis] AI analysis failed:', error.message);
        // Fall back to comprehensive local analysis
        console.log('[Analysis] Falling back to local rule-based analysis');
        return generateLocalAnalysis(text, jobDescription);
      }
    })(),
    new Promise((_, reject) => 
      setTimeout(() => {
        console.warn(`[Analysis] Timeout after ${timeoutMs}ms`);
        reject(new Error('Analysis timeout'));
      }, timeoutMs)
    )
  ]).catch(err => {
    // If timeout or other error, return default
    console.error('[Analysis] Catch block - using local analysis:', err.message);
    return generateLocalAnalysis(text, jobDescription);
  });
}

// Validation middleware
const validateResume = [
  body('resume').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('No file uploaded');
    }
    return true;
  })
];

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Upload and analyze resume
app.post('/upload', upload.single('resume'), validateResume, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      message: 'Validation failed',
      errors: errors.array() 
    });
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded'
    });
  }

  const filePath = req.file.path;
  const jobDescription = req.body.jobDescription || '';

  try {
    // Extract text from PDF
    console.log('[Upload] Starting PDF extraction...');
    const resumeText = await extractPdfText(filePath);

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from PDF. Please ensure the PDF is not scanned/image-based and contains readable text.'
      });
    }

    console.log(`[Upload] Extracted ${resumeText.length} characters`);

    // Analyze with AI
    const analysis = await analyzeResume(resumeText, jobDescription);

    // Clean up uploaded file (properly await the deletion)
    try {
      await fs.promises.unlink(filePath);
      console.log('[Upload] File cleaned up successfully');
    } catch (err) {
      console.error('[Upload] Error deleting temp file:', err);
    }

    res.json({
      success: true,
      message: 'Resume analyzed successfully',
      data: {
        analysis,
        metadata: {
          uploadedAt: new Date().toISOString(),
          fileName: req.file.originalname,
          fileSizeKB: (req.file.size / 1024).toFixed(2)
        }
      }
    });
  } catch (error) {
    console.error('[Upload] Error:', error.message);

    // Clean up on error (properly await the deletion)
    try {
      await fs.promises.unlink(filePath);
      console.log('[Upload] File cleaned up on error');
    } catch (err) {
      console.error('[Upload] Error deleting temp file:', err);
    }

    // Return error response with fallback analysis
    res.status(500).json({
      success: false,
      message: error.message || 'Error analyzing resume. Using default analysis.',
      data: {
        analysis: generateLocalAnalysis('', jobDescription),
        fallback: true
      }
    });
  }
});

// Compare resumes endpoint
app.post('/compare', upload.array('resumes', 5), async (req, res) => {
  if (!req.files || req.files.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Please upload at least 2 resumes for comparison'
    });
  }

  try {
    console.log(`[Compare] Starting comparison of ${req.files.length} resumes`);
    const analyses = [];

    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      try {
        console.log(`[Compare] Processing resume ${i + 1}/${req.files.length}: ${file.originalname}`);
        const resumeText = await extractPdfText(file.path);
        const analysis = await analyzeResume(resumeText);
        analyses.push({
          fileName: file.originalname,
          analysis
        });
      } catch (err) {
        console.error(`[Compare] Error processing ${file.originalname}:`, err.message);
        analyses.push({
          fileName: file.originalname,
          analysis: generateLocalAnalysis('', ''),
          error: err.message
        });
      }

      // Clean up file (properly await the deletion)
      try {
        await fs.promises.unlink(file.path);
        console.log(`[Compare] Cleaned up file: ${file.originalname}`);
      } catch (err) {
        console.error('[Compare] Error deleting file:', err);
      }
    }

    res.json({
      success: true,
      message: 'Resumes compared successfully',
      data: analyses
    });
  } catch (error) {
    console.error('[Compare] Error:', error.message);

    // Clean up files (properly await the deletion)
    for (const file of req.files || []) {
      try {
        await fs.promises.unlink(file.path);
        console.log(`[Compare] Cleaned up file on error: ${file.originalname}`);
      } catch (err) {
        console.error('[Compare] Error deleting file:', err);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error comparing resumes: ' + error.message
    });
  }
});

// Export analysis to JSON
app.post('/export/json', (req, res) => {
  try {
    const { analysis, fileName } = req.body;

    if (!analysis) {
      return res.status(400).json({
        success: false,
        message: 'No analysis data provided'
      });
    }

    res.setHeader('Content-Disposition', `attachment; filename="resume-analysis-${Date.now()}.json"`);
    res.setHeader('Content-Type', 'application/json');
    
    res.json({
      success: true,
      fileName: fileName || 'Resume',
      exportedAt: new Date().toISOString(),
      data: analysis
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error exporting analysis: ' + error.message
    });
  }
});

// AI Chatbot endpoint
app.post('/chat', async (req, res) => {
  try {
    const { message, analysis, history } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'No message provided' });
    }

    const contextParts = [];
    if (analysis) {
      contextParts.push(`Here is the resume analysis data:\n${JSON.stringify(analysis, null, 2)}`);
    }
    if (history && history.length > 0) {
      const recentHistory = history.slice(-10);
      contextParts.push(`Recent conversation:\n${recentHistory.map(m => `${m.role}: ${m.content}`).join('\n')}`);
    }

    const systemPrompt = `You are an expert AI Career Coach and Resume Advisor. You have access to the user's resume analysis data. Provide helpful, detailed, and actionable advice about:
- Resume improvement and optimization
- Career guidance and job search strategies
- Skills development recommendations
- Interview preparation tips
- Salary negotiation advice
- Industry trends and insights

Be conversational, encouraging, and specific. Reference their actual analysis data when relevant. If you don't have their analysis data, still provide general career advice.

Keep responses focused and under 300 words unless the user asks for more detail.`;

    const fullPrompt = `${systemPrompt}\n\n${contextParts.join('\n\n')}\n\nUser's question: ${message}`;

    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
      }
    });

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;

    if (!response) {
      throw new Error('Empty response from chatbot');
    }

    res.json({
      success: true,
      reply: response.text()
    });
  } catch (error) {
    console.error('[Chat] Error:', error.message);

    // Provide a helpful fallback response
    let fallbackReply = "I'm sorry, I'm having trouble connecting to the AI service right now. ";
    if (error.message?.includes('quota') || error.status === 429) {
      fallbackReply += "It seems the API quota has been exceeded. Please try again in a few minutes. In the meantime, here are some general resume tips:\n\n";
      fallbackReply += "• Use strong action verbs (Led, Architected, Optimized)\n";
      fallbackReply += "• Quantify achievements with numbers and percentages\n";
      fallbackReply += "• Tailor your resume keywords to match the job description\n";
      fallbackReply += "• Keep formatting simple and ATS-friendly\n";
      fallbackReply += "• Include a professional summary at the top";
    } else {
      fallbackReply += "Please try again later. If the issue persists, check that the API key is configured correctly.";
    }

    res.json({
      success: true,
      reply: fallbackReply,
      fallback: true
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start the standalone server only when this file is run directly.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Resume Analyzer Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

module.exports = app;