# 🎯 DEPLOYMENT QUICK START (5-10 minutes)

## **Step 1: Database Setup (2 min)**

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up → Create cluster (Free tier)
3. Add credentials → Get connection string
4. Copy: `mongodb+srv://user:pass@cluster.mongodb.net/safeguard`

---

## **Step 2: Backend Deployment (3 min)**

1. Go to https://railway.app
2. Sign in with GitHub
3. Click "New Project" → "Deploy from GitHub"
4. Select your repository & folder
5. Add these environment variables:
   ```
   MONGODB_URI = (from step 1)
   JWT_SECRET = (any random 32-char string)
   CORS_ORIGIN = (you'll update this in step 3)
   NODE_ENV = production
   ```
6. **Deploy!** (Railway shows your URL immediately)
7. ✅ Copy your backend URL: `https://your-app-name.up.railway.app`

---

## **Step 3: Frontend Deployment (3 min)**

### 3a. Update Files

Edit file: `frontend/script.js` (line ~420)

Find:
```javascript
const response = await fetch('http://localhost:5000/api/alerts', {
```

Replace with:
```javascript
const response = await fetch('https://your-app-name.up.railway.app/api/alerts', {
```

Also edit: `dashboard/dashboard.js` (line ~4)

Find:
```javascript
API_URL: 'http://localhost:5000/api',
```

Replace with:
```javascript
API_URL: 'https://your-app-name.up.railway.app/api',
```

### 3b. Deploy to Vercel

1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "New Project"
4. Select your repository
5. Root Directory: Select `frontend` folder
6. **Deploy!** ✅
7. Copy your frontend URL: `https://your-project.vercel.app`

---

## **Step 4: Update CORS (1 min)**

Go back to Railway dashboard:

Edit `CORS_ORIGIN` variable:

```
https://your-project.vercel.app,https://your-project.netlify.app
```

---

## **🎉 DONE!**

### Your links:
- **PWA App**: https://your-project.vercel.app
- **Dashboard**: https://your-project.vercel.app/dashboard/dashboard.html
- **API Docs**: https://your-app-name.up.railway.app/api

### Test on Mobile:
1. Open link on phone
2. Click "Add to Home Screen"
3. Set emergency contact
4. Start monitoring
5. Test fall detection

---

## **🔑 Important: API URL Changes**

You need to replace these URLs everywhere they appear:

| File | Find | Replace |
|------|------|---------|
| `frontend/script.js` | `localhost:5000` | `your-backend-url.up.railway.app` |
| `dashboard/dashboard.js` | `localhost:5000` | `your-backend-url.up.railway.app` |

---

## **❓ If Something Doesn't Work**

### Backend won't deploy
- Check Railway logs
- Ensure `package.json` has MongoDB URI

### Frontend won't load API
- Update CORS_ORIGIN in Railway
- Check browser console for errors
- Ensure API URLs are complete with `https://`

### No data in dashboard
- Check MongoDB connection
- Verify API endpoint works: `https://your-backend.up.railway.app/api/alerts`
- Check browser Network tab

---

## **💰 Cost**
- Railway: Free (500 hours/month)
- Vercel: Free (unlimited)
- MongoDB: Free (512MB)
- **Total: $0/month** 🎉

---

## **📱 Mobile Features Enabled**
✅ Installable (Add to Home Screen)
✅ Offline support
✅ Real-time acceleration monitoring
✅ Push notifications ready
✅ Lightweight PWA

---

**Questions? Check DEPLOYMENT_GUIDE.md for detailed instructions**
