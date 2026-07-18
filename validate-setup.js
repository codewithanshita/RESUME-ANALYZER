#!/usr/bin/env node

/**
 * Resume Analyzer - Setup Validation Script
 * Checks if everything is configured correctly before running
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 Resume Analyzer - Setup Validation\n');
console.log('=' .repeat(50));

let hasErrors = false;
let hasWarnings = false;

// Helper functions
const checkFile = (filePath, name) => {
  const fullPath = path.join(__dirname, filePath);
  if (fs.existsSync(fullPath)) {
    console.log(`✅ ${name}`);
    return true;
  } else {
    console.log(`❌ ${name} - NOT FOUND`);
    hasErrors = true;
    return false;
  }
};

const checkDir = (dirPath, name) => {
  const fullPath = path.join(__dirname, dirPath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
    console.log(`✅ ${name}`);
    return true;
  } else {
    console.log(`❌ ${name} - NOT FOUND`);
    hasErrors = true;
    return false;
  }
};

const checkEnvVar = (filePath, varName, name) => {
  const fullPath = path.join(__dirname, filePath);
  try {
    if (!fs.existsSync(fullPath)) {
      console.log(`⚠️  ${name} - FILE NOT FOUND (create from .env.example)`);
      hasWarnings = true;
      return false;
    }
    
    const content = fs.readFileSync(fullPath, 'utf8');
    if (content.includes(varName) && !content.includes(`${varName}=your_`)) {
      console.log(`✅ ${name}`);
      return true;
    } else {
      console.log(`⚠️  ${name} - NOT CONFIGURED`);
      hasWarnings = true;
      return false;
    }
  } catch (err) {
    console.log(`❌ ${name} - ERROR READING FILE`);
    hasErrors = true;
    return false;
  }
};

// 1. Check core files
console.log('\n📁 Core Files:');
console.log('-' .repeat(50));
checkFile('package.json', 'Root package.json');
checkFile('server/package.json', 'Server package.json');
checkFile('client/package.json', 'Client package.json');
checkFile('README.md', 'README.md');

// 2. Check server files
console.log('\n🖥️  Server Files:');
console.log('-' .repeat(50));
checkFile('server/index.js', 'Server index.js');
checkFile('server/.env.example', 'Server .env.example');
checkEnvVar('server/.env', 'GOOGLE_API_KEY', 'Google API Key');
checkDir('server/uploads', 'Uploads directory');

// 3. Check client files
console.log('\n🎨 Client Files:');
console.log('-' .repeat(50));
checkFile('client/src/App.jsx', 'App.jsx');
checkFile('client/src/App.css', 'App.css');
checkFile('client/src/main.jsx', 'main.jsx');
checkFile('client/index.html', 'index.html');
checkFile('client/vite.config.js', 'vite.config.js');

// 4. Check node_modules
console.log('\n📦 Dependencies:');
console.log('-' .repeat(50));
const serverNodeModules = path.join(__dirname, 'server/node_modules');
const clientNodeModules = path.join(__dirname, 'client/node_modules');

if (fs.existsSync(serverNodeModules)) {
  console.log('✅ Server node_modules installed');
} else {
  console.log('⚠️  Server node_modules NOT FOUND - Run: cd server && npm install');
  hasWarnings = true;
}

if (fs.existsSync(clientNodeModules)) {
  console.log('✅ Client node_modules installed');
} else {
  console.log('⚠️  Client node_modules NOT FOUND - Run: cd client && npm install');
  hasWarnings = true;
}

// 5. Check documentation
console.log('\n📚 Documentation:');
console.log('-' .repeat(50));
checkFile('QUICK_START.md', 'QUICK_START.md');
checkFile('INSTALLATION.md', 'INSTALLATION.md');
checkFile('STARTUP.md', 'STARTUP.md');
checkFile('FEATURES.md', 'FEATURES.md');
checkFile('DEVELOPER_GUIDE.md', 'DEVELOPER_GUIDE.md');

// Summary
console.log('\n' + '=' .repeat(50));
if (!hasErrors && !hasWarnings) {
  console.log('✅ All checks passed! Ready to run.');
  console.log('\nStart the application:');
  console.log('  npm start');
  process.exit(0);
} else if (!hasErrors && hasWarnings) {
  console.log('⚠️  Some warnings found. You may need to:');
  console.log('  1. Create server/.env with GOOGLE_API_KEY');
  console.log('  2. Run: npm run install:all');
  console.log('\nAfter fixing warnings, run:');
  console.log('  npm start');
  process.exit(0);
} else {
  console.log('❌ Critical errors found. Fix above issues and try again.');
  process.exit(1);
}
