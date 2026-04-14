# 🚀 Deployment Guide - Run SafeGuard on Mobile with a Link

## **Quick Answer: 3 Services Needed**
1. **Backend API** → Railway.app (or Render)
2. **Frontend PWA** → Vercel (or Netlify)
3. **Database** → MongoDB Atlas (free)

**Total cost**: $0/month (free tier)
**Setup time**: ~15 minutes

---

## 📱 **Option 1: Railway.app (Recommended for Beginners)**

### Step 1: Prepare Backend for Deployment

Update `backend/package.json` to include a start script:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

### Step 2: Create `backend/Procfile` (for Railway)

```
web: node server.js
```

### Step 3: Update `.env` for Production

Edit `backend/.env`:

```
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/safeguard
JWT_SECRET=your_very_long_random_secret_key_at_least_32_chars_!@#$%
CORS_ORIGIN=https://your-frontend-domain.vercel.app,https://your-frontend-domain.netlify.app
```

### Step 4: Deploy Backend to Railway

1. Go to: **https://railway.app**
2. Sign up with GitHub
3. Click **"New Project"** → **"Deploy from GitHub"**
4. Select your repository
5. Select the `healtApp` folder
6. Railway auto-detects it's a Node.js app
7. Add environment variables:
   - `MONGODB_URI` - from MongoDB Atlas
   - `JWT_SECRET` - any long random string
   - `CORS_ORIGIN` - your frontend domain
8. **Deploy!** ⚡

**Your backend URL**: `https://your-app-name.up.railway.app`

---

## 🌐 **Option 2: Deploy Frontend to Vercel**

### Step 1: Update Frontend API URLs

Edit `frontend/script.js` - change:

```javascript
// OLD:
const response = await fetch('http://localhost:5000/api/alerts', {

// NEW:
const response = await fetch('https://your-backend-url.up.railway.app/api/alerts', {
```

Also update `dashboard/dashboard.js`:

```javascript
const CONFIG = {
    API_URL: 'https://your-backend-url.up.railway.app/api',
    REFRESH_INTERVAL: 3000,
    AUTO_REFRESH_ENABLED: true
};
```

### Step 2: Deploy Frontend

1. Go to: **https://vercel.com**
2. Sign up with GitHub
3. Click **"New Project"**
4. Connect your GitHub repository
5. Select root directory: `.` (or select the `frontend` folder)
6. **Deploy!** ⚡

**Your frontend URL**: `https://your-project.vercel.app`

---

## 🗄️ **Option 3: Set Up MongoDB Atlas (Database)**

### Step 1: Create MongoDB Account

1. Go to: **https://www.mongodb.com/cloud/atlas**
2. Sign up (free)
3. Create organization & project

### Step 2: Create Cluster

1. Click **"Build a Database"**
2. Choose **"Free"** tier
3. Select region closest to you
4. Click **"Create Cluster"** (takes ~3 min)

### Step 3: Get Connection String

1. Click **"Connect"**
2. Choose **"Drivers"**
3. Copy connection string: `mongodb+srv://username:password@cluster.mongodb.net/safeguard`
4. Replace `username` and `password` with your credentials
5. Add this to Railway environment variables as `MONGODB_URI`

---

## ✅ **Complete Setup Checklist**

- [ ] Prepare backend (`package.json` + `Procfile`)
- [ ] Update `backend/.env` with production values
- [ ] Create MongoDB Atlas cluster
- [ ] Deploy backend to Railway
- [ ] Get deployed backend URL
- [ ] Update frontend API URLs
- [ ] Deploy frontend to Vercel
- [ ] Update CORS in Railway to include Vercel URL
- [ ] Test on mobile browser

---

## 📱 **Access on Mobile**

Once deployed:

**PWA (Fall Detection App)**:
```
https://your-project.vercel.app
```

**Dashboard (Caregiver View)**:
```
https://your-project.vercel.app/dashboard/dashboard.html
```

**Test**:
1. Open link on mobile phone
2. Install as app (Add to Home Screen)
3. Set emergency contact
4. Test fall detection
5. Check dashboard on another device

---

## 🔧 **Environment Variables Needed**

### Railway (Backend)
```
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret_key_here
CORS_ORIGIN=https://your-vercel-app.vercel.app
```

### Vercel (Frontend)
```
REACT_APP_API_URL=https://your-railway-app.up.railway.app
```

---

## 📊 **Cost Breakdown**

| Service | Free Tier | Cost |
|---------|-----------|------|
| Railway.app | 500 hours/month | Free ✅ |
| Vercel | Unlimited | Free ✅ |
| MongoDB Atlas | 512MB storage | Free ✅ |
| **Total** | - | **$0/month** |

---

## 🆘 **Troubleshooting**

### **CORS Error in Browser**
- Not all frontend URLs added to `CORS_ORIGIN`
- **Fix**: Update Railway env var with Vercel URL

### **API Returns 404**
- Backend not running
- **Fix**: Check Railway dashboard → Logs

### **Alerts not saving**
- MongoDB connection failed
- **Fix**: Check MONGODB_URI in Railway

### **Mobile can't install PWA**
- Not served over HTTPS
- **Fix**: Vercel automatically uses HTTPS ✅

---

## 🎯 **Advanced: Docker Deployment (Optional)**

For platforms like AWS, Google Cloud, DigitalOcean:

Create `backend/Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

Then deploy to any cloud service supporting Docker.

---

## 🔍 **Testing Deployed App**

1. **Open on mobile**: `https://your-app.vercel.app`
2. **Set emergency contact**: Fill in phone number
3. **Start monitoring**: Click "Start Monitoring"
4. **Simulate fall**: Click "Simulate Fall"
5. **Check backend**: Visit `https://your-api.up.railway.app/api/health`
6. **View alerts**: Visit `https://your-api.up.railway.app/api/alerts`
7. **Dashboard**: Open `https://your-app.vercel.app/dashboard/dashboard.html`

---

## 📞 **Support Resources**

- **Railway Docs**: https://docs.railway.app
- **Vercel Docs**: https://vercel.com/docs
- **MongoDB Docs**: https://docs.mongodb.com/atlas
- **PWA on Mobile**: https://web.dev/install-criteria

---

## 🚀 **Quick Deploy Command (If Using Railway CLI)**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize Railway project
cd backend
railway init

# Deploy
railway up
```

---

## ✨ **Final Steps**

1. Share your Vercel link with friends/family
2. They can open on mobile instantly
3. Install as app (Add to Home Screen)
4. Works offline with Service Worker
5. Real-time alerts via backend API

**Your app is now live on mobile! 🎉**
