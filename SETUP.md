# SETUP INSTRUCTIONS

Complete step-by-step guide to set up and run SafeGuard.

---

## ✅ PREREQUISITES

Ensure your system has:
- **Node.js** v14 or higher ([Download](https://nodejs.org))
- **npm** v6 or higher (comes with Node.js)
- **Python 3** (for quick HTTP server) - OR Node.js http-server
- **Modern browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

### Verify Installation

```bash
node --version     # Should show v14+
npm --version      # Should show v6+
python3 --version  # Should show Python 3.x (if using Python for server)
```

---

## 🔧 INSTALLATION

### Step 1: Extract & Navigate

```bash
cd healtApp
ls  # Should see: frontend/, backend/, dashboard/, README.md
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

**Expected output:**
```
added 45 packages in 5s
✨  Done in 1.23s
```

### Step 3: Verify Installation

```bash
# Still in backend/
npm list express
npm list cors
```

---

## 🚀 RUNNING THE SYSTEM

### 3-Terminal Setup (Recommended)

Open 3 terminal/command windows:

#### **Terminal 1: Backend Server**

```bash
cd healtApp/backend
npm start
```

**Expected output:**
```
╔══════════════════════════════════════════════════════════╗
║         SafeGuard - Fall Detection API Server              ║
╚══════════════════════════════════════════════════════════╝

✅ Server running at http://localhost:5000
📝 API Documentation: http://localhost:5000
💾 Storage: In-memory (0 alerts)
🔐 CORS enabled for local development
```

#### **Terminal 2: Frontend (PWA)**

```bash
cd healtApp/frontend

# Using Python 3 (Most common):
python -m http.server 8000

# OR using Python 2:
python -m SimpleHTTPServer 8000

# OR using Node.js:
npx http-server -p 8000 -c-1
```

**Expected output:**
```
Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...
```

#### **Terminal 3: Dashboard**

```bash
cd healtApp/dashboard

# Using Python 3:
python -m http.server 9000

# OR using Node.js:
npx http-server -p 9000 -c-1
```

**Expected output:**
```
Serving HTTP on 0.0.0.0 port 9000 (http://0.0.0.0:9000/) ...
```

---

## 🌐 ACCESSING THE SYSTEM

Once all three servers are running:

### PWA App (Main)
Open browser → `http://localhost:8000`

### Caregiver Dashboard
Open browser → `http://localhost:9000`

### Backend API
- Test: `http://localhost:5000`
- Docs: `http://localhost:5000` (returns JSON endpoints)

---

## ✨ TESTING THE SYSTEM

### 1. Test Backend

```bash
# In a new terminal, test the health endpoint:
curl http://localhost:5000/health

# Expected response:
{
  "success": true,
  "status": "Server is running",
  "timestamp": "2026-04-14T10:00:00Z",
  "uptime": 125.4,
  "alerts": 0
}
```

### 2. Test Frontend

1. Open `http://localhost:8000` in browser
2. You should see the SafeGuard app
3. Check browser console (F12) for errors
4. Try "Setup Contact" and demo buttons

### 3. Test Dashboard

1. Open `http://localhost:9000` in browser
2. Click "Refresh" button
3. Check for errors in console
4. Try demo buttons to generate test data

---

## 🎬 FIRST-TIME DEMO

Follow this to verify everything works:

### Step 1: Setup (30 seconds)
1. Open `http://localhost:8000`
2. Click "Setup Contact"
3. Enter: Name: "Test User", Phone: "+1 555-0123"
4. Click "Save Contact"

### Step 2: Monitor (20 seconds)
1. Click "📡 Start Monitoring"
2. Watch status change to "Monitoring Active"
3. Observe acceleration reading

### Step 3: Test Fall (1 minute)
1. Click "🚨 Simulate Fall"
2. Watch red countdown screen
3. Let countdown finish (or click "Cancel" to test)
4. See emergency sequence with "Calling Test User..."

### Step 4: Check Dashboard (1 minute)
1. Open `http://localhost:9000` in new tab
2. Click "Refresh"
3. See fall alert appear in list
4. Click alert to view details

**Congratulations! System is working!** ✅

---

## 🐧 LINUX / MAC SETUP

### Install Node.js

**macOS (using Homebrew):**
```bash
brew install node
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install nodejs npm
```

### Run Services

```bash
# Terminal 1: Backend
cd ~/path/to/healtApp/backend
npm install
npm start

# Terminal 2: Frontend
cd ~/path/to/healtApp/frontend
python3 -m http.server 8000

# Terminal 3: Dashboard
cd ~/path/to/healtApp/dashboard
python3 -m http.server 9000
```

---

## 🪟 WINDOWS SETUP

### Install Node.js
1. Download from [nodejs.org](https://nodejs.org)
2. Run installer
3. Accept default options
4. Restart computer

### Run Services

**Command Prompt 1: Backend**
```batch
cd C:\Users\YourName\Desktop\healtApp\backend
npm install
npm start
```

**Command Prompt 2: Frontend**
```batch
cd C:\Users\YourName\Desktop\healtApp\frontend
python -m http.server 8000
```

**Command Prompt 3: Dashboard**
```batch
cd C:\Users\YourName\Desktop\healtApp\dashboard
python -m http.server 9000
```

---

## 📱 MOBILE TESTING

### iOS (iPhone/iPad)

1. Get your computer's IP address:
   ```bash
   # Mac/Linux:
   ifconfig | grep "inet "

   # Windows:
   ipconfig
   ```
   Look for something like `192.168.x.x`

2. On your iPhone, go to: `http://192.168.1.X:8000`
3. Open Safari
4. Tap Share → Add to Home Screen
5. App installs as PWA

### Android

1. Same IP address method
2. Navigate to: `http://192.168.x.x:8000`
3. Tap menu → Install app
4. Opens as PWA

### Testing Motion Sensors
- iPhone: Shake device → accelerometer updates
- Android: Shake device → accelerometer updates
- Desktop: Use demo buttons

---

## 🔧 TROUBLESHOOTING

### Backend Won't Start

**Error**: `Cannot find module 'express'`
```bash
cd backend
npm install
```

**Error**: `Port 5000 already in use`
```bash
# Kill existing process:
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :5000
kill -9 <PID>

# Or use different port:
PORT=5001 npm start
```

### Frontend Won't Load

**Error**: `Connection refused`
- Check backend is running on correct port
- Try manually visiting `http://localhost:8000`
- Check firewall settings

**Error**: `CORS error`
- Backend CORS already enabled
- Clear browser cache (Ctrl+Shift+Delete)
- Try incognito/private window

### Dashboard Not Displaying Alerts

1. Try refresh button in dashboard
2. Check browser console (F12) for errors
3. Verify backend is running (`http://localhost:5000/health`)
4. Check alerts from PWA app first

### Service Worker Issues

```bash
# Clear cache:
# Chrome DevTools → Application → Clear Storage
# Firefox: Ctrl+Shift+Delete → Check "Service Workers"
# Safari: Develop → Clear Caches

# Then refresh page
```

---

## 🚀 NEXT STEPS

### After First Test

1. **Read** the main [README.md](./README.md)
2. **Follow** the [DEMO_GUIDE.md](./DEMO_GUIDE.md) for conference presentation
3. **Explore** the code in each folder:
   - `frontend/script.js` - Fall detection logic
   - `backend/server.js` - API endpoints
   - `dashboard/dashboard.js` - Real-time updates

### To Deploy

See README.md → "Deployment Guide" section

### To Extend

See README.md → "Extending the System" section

---

## 📞 SUPPORT

**Still having issues?**

1. Ensure all 3 servers are running
2. Check ports: 5000 (backend), 8000 (frontend), 9000 (dashboard)
3. Clear browser cache
4. Try different browser
5. Check terminal output for specific errors
6. Read README.md troubleshooting section

---

**You're all set! Ready for demo or development.** 🎉
