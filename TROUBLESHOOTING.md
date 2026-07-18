# Troubleshooting Guide

## Backend Issues

### Server won't start
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:**
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual PID)
taskkill /PID <PID> /F

# Or use different port
PORT=5001 npm run dev
```

### Google API Key not found
```
Error: GOOGLE_API_KEY is required or invalid
```
**Solution:**
1. Check `.env` file exists in server directory
2. Verify format: `GOOGLE_API_KEY=your_key_here`
3. No spaces around `=`
4. Restart server after editing .env
5. Get key from https://makersuite.google.com/app/apikey

### "Cannot find module" errors
```
Error: Cannot find module '@google/generative-ai'
```
**Solution:**
```bash
cd server
npm install
npm install --save @google/generative-ai
```

### PDF parsing fails
```
Error: Failed to parse PDF
```
**Possible causes & solutions:**
- File is corrupted → Try different PDF
- File is not actually a PDF → Check file extension
- File size too large → Try smaller PDF
- Memory issue → Restart server and try again

### API returns 500 error
**Check server logs for:**
- Missing environment variables
- Invalid API key
- File upload issues
- Network connectivity

## Frontend Issues

### Cannot connect to backend
```
Error: Network Error / Failed to fetch
```
**Solution:**
1. Verify backend running: `http://localhost:5000/health`
2. Check port 5000 is open
3. Check CORS policy (should be OK)
4. Try `http://localhost:5000/health` in browser first

### CORS errors
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:**
- Backend server must be running
- CORS is configured in server/index.js
- Restart backend server
- Check you're on correct frontend port (5173)

### File input not working
**Solution:**
1. Browser doesn't support PDF selection → Update browser
2. File input hidden → Check CSS not hiding it
3. JavaScript disabled → Enable JavaScript
4. Try different browser

### Results not displaying
**Solution:**
1. Check browser console (F12) for JavaScript errors
2. Verify API response data structure
3. Check loading state completes
4. Clear browser cache: Ctrl+Shift+Delete

### Vite dev server issues
```
Error: ENOENT: no such file or directory
```
**Solution:**
```bash
cd client
rm -rf node_modules package-lock.json
npm install
npm run dev
```

## Build Issues

### Client build fails
```bash
cd client
npm run build
# Check output for errors
```
**Common issues:**
- Missing dependencies → `npm install`
- ESLint errors → Fix code or run `npm run lint`
- Import path errors → Check relative paths

### Production build size too large
**Solutions:**
1. Check for large dependencies
2. Remove unused imports
3. Use CSS purging
4. Enable gzip compression

## General Debugging

### Enable verbose logging
**Frontend:**
- Open browser DevTools (F12)
- Console tab shows all errors
- Network tab shows API calls

**Backend:**
- Add console.log statements
- Check terminal output
- Use `npm run dev` for better errors

### Test API endpoint directly
```bash
# Terminal with server running
curl http://localhost:5000/health

# Should return: {"status":"Server is running"}
```

### Test file upload
```bash
# Create test.pdf or use existing
curl -F "resume=@test.pdf" http://localhost:5000/upload
```

## Performance Issues

### Slow file upload
**Causes:**
- Large PDF file
- Network issues
- Server processing slow
- API key rate limiting

**Solutions:**
- Use smaller PDFs for testing
- Check network speed
- Upgrade API quota
- Use browser network tab to diagnose

### App freezes during analysis
**Solutions:**
- Increase timeout settings
- Check browser console
- Verify API responses
- Restart services

## Windows-Specific Issues

### PowerShell execution policy
```
cannot be loaded because running scripts is disabled on this system
```
**Solution:**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### npm command not found
**Solution:**
- Restart terminal after Node.js install
- Verify Node.js is in PATH
- Use full path: `C:\Program Files\nodejs\npm`

### Port issues
```bash
# Different approach on Windows
Get-NetTCPConnection -LocalPort 5000
Stop-Process -Id <PID> -Force
```

## macOS/Linux Issues

### Port already in use
```bash
lsof -i :5000
kill -9 <PID>
```

### Permission denied
```bash
chmod +x node_modules/.bin/*
```

## Package Issues

### Dependency conflicts
```bash
npm install --legacy-peer-deps
```

### Strange module errors
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

## Google API Issues

### Invalid API key
- Check key is copied correctly (no extra spaces)
- Verify key in Google console
- Check quotas haven't been exceeded
- Regenerate key if needed

### API rate limiting
- Wait before trying again
- Upgrade quota in Google console
- Use caching for repeated analyses

### Region/availability issues
- Gemini Pro may not be available in all regions
- Try different model if Gemini Pro fails
- Check Google documentation

## Still Having Issues?

1. **Check all error messages carefully** - they often contain the solution
2. **Verify prerequisites:**
   - Node.js installed? → `node --version`
   - npm updated? → `npm --version`
   - Port 5000 available? → `netstat -ano | findstr :5000`
   - Google API key valid? → Test in console
3. **Restart everything:**
   - Kill terminal processes
   - Start fresh terminals
   - Restart with `npm run dev`
4. **Clear cache:**
   - Browser: Ctrl+Shift+Delete
   - Node: `npm cache clean --force`
5. **Check logs:**
   - Browser console (F12)
   - Server terminal output
   - Network tab for API calls

## Getting Help

Include when reporting issues:
1. Exact error message
2. Steps to reproduce
3. OS and Node version
4. Browser and version
5. Terminal output/logs
6. .env configuration (without API key!)
