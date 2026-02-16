# Deployment Checklist

Follow this checklist to deploy the Instagram Bookmark Manager.

## ☁️ Step 1: Deploy Cloudflare Infrastructure

### 1.1 Install Dependencies
```bash
cd worker
npm install
```

### 1.2 Authenticate with Cloudflare
```bash
npx wrangler login
```
This will open a browser window. Log in with: `harpreetsinghxp@gmail.com`

### 1.3 Create D1 Database
```bash
npx wrangler d1 create instagram-bookmarks
```

**IMPORTANT**: Copy the `database_id` from the output!

Example output:
```
[[d1_databases]]
binding = "DB"
database_name = "instagram-bookmarks"
database_id = "abc123-def456-ghi789"  ← COPY THIS
```

### 1.4 Update wrangler.toml
Edit `worker/wrangler.toml` and replace:
```toml
database_id = ""
```
with:
```toml
database_id = "YOUR_DATABASE_ID_HERE"
```

### 1.5 Initialize Database Schema
```bash
npx wrangler d1 execute instagram-bookmarks --file=../db/schema.sql
```

### 1.6 Deploy Worker
```bash
npx wrangler deploy
```

**SAVE THIS URL!** Example: `https://instagram-bookmarks-api.harpreet.workers.dev`

---

## 🔧 Step 2: Update API URLs

### 2.1 Update Extension
Edit `extension/content.js` (line 7):
```javascript
const API_URL = 'YOUR_WORKER_URL/api/bookmarks';
```

Example:
```javascript
const API_URL = 'https://instagram-bookmarks-api.harpreet.workers.dev/api/bookmarks';
```

### 2.2 Update Dashboard
Edit `dashboard/app/page.tsx` (line 9):
```javascript
const API_URL = 'YOUR_WORKER_URL/api/bookmarks'
```

---

## 🖥️ Step 3: Deploy Dashboard

### 3.1 Install Dependencies
```bash
cd dashboard
npm install
```

### 3.2 Build for Production
```bash
npm run build
```

### 3.3 Deploy to Cloudflare Pages
```bash
npx wrangler pages deploy out --project-name=instagram-bookmarks
```

**SAVE THIS URL!** Example: `https://instagram-bookmarks.pages.dev`

---

## 🧩 Step 4: Install Chrome Extension

### 4.1 Open Chrome Extensions
Go to: `chrome://extensions/`

### 4.2 Enable Developer Mode
Toggle "Developer mode" in the top-right corner

### 4.3 Load Extension
1. Click "Load unpacked"
2. Navigate to the `extension/` folder
3. Select it

### 4.4 Pin Extension
Click the puzzle icon in Chrome toolbar, then pin the extension

---

## 🎨 Step 5: Create Proper Icons (Optional but Recommended)

Current icons are 1x1 placeholders. Create proper icons:

1. Go to: https://favicon.io/favicon-generator/
2. Settings:
   - Text: 📑
   - Background: #0095f6
   - Font size: Large
3. Download and extract
4. Rename to:
   - `icon16.png`
   - `icon48.png`
   - `icon128.png`
5. Replace files in `extension/icons/`
6. Reload extension in Chrome

---

## ✅ Step 6: Test Everything

### 6.1 Test API
```bash
curl https://YOUR_WORKER_URL/api/bookmarks
```
Expected: `{"bookmarks":[],"total":0,"limit":100,"offset":0}`

### 6.2 Test Extension - Quick Save
1. Go to any Instagram post
2. Look for the 💾 button
3. Click it
4. Check extension popup for confirmation

### 6.3 Test Extension - Batch Scrape
1. Go to: `https://www.instagram.com/YOUR_USERNAME/saved/`
2. Click extension icon
3. Click "🔄 Scrape All Bookmarks"
4. Wait for completion (may take 5-10 minutes)

### 6.4 Test Dashboard
1. Open: `https://instagram-bookmarks.pages.dev`
2. Verify bookmarks appear
3. Test filters (tags, visited status)
4. Test marking as visited
5. Test editing tags
6. Test delete

---

## 🎉 Completion Checklist

- [ ] Worker deployed and URL saved
- [ ] D1 database created and initialized
- [ ] API URLs updated in extension and dashboard
- [ ] Dashboard deployed and URL saved
- [ ] Extension loaded in Chrome
- [ ] Extension icons created (optional)
- [ ] Quick-save tested on single post
- [ ] Batch scrape tested from /saved page
- [ ] Dashboard filters tested
- [ ] Tag editing tested
- [ ] Visit marking tested
- [ ] Delete tested

---

## 🆘 Troubleshooting

### Worker deployment fails
```bash
# Re-authenticate
npx wrangler login

# Check account
npx wrangler whoami
```

### Extension not saving
1. Open DevTools (F12)
2. Check Console tab for errors
3. Verify API URL is correct
4. Check Network tab for failed requests

### Dashboard not loading bookmarks
1. Open DevTools → Network tab
2. Look for API request
3. Check for CORS errors
4. Verify Worker URL is correct

### Database errors
```bash
# Check database exists
npx wrangler d1 list

# Re-run schema
npx wrangler d1 execute instagram-bookmarks --file=../db/schema.sql
```

---

## 📋 Next Steps After Deployment

1. **Tag your existing bookmarks**
   - Go through dashboard
   - Add relevant tags

2. **Use the quick-save feature**
   - Browse Instagram normally
   - Click 💾 on interesting posts

3. **Mark posts as visited**
   - After using content from a post
   - Helps filter what you've already seen

4. **Organize with tags**
   - Create your own tag system
   - Filter dashboard by specific needs

---

## 📞 Need Help?

If stuck, check:
1. Browser console (F12)
2. Extension error page (`chrome://extensions/`)
3. Cloudflare dashboard (wrangler.com/login)

Common commands:
```bash
# Check wrangler authentication
npx wrangler whoami

# List D1 databases
npx wrangler d1 list

# Re-deploy worker
cd worker && npx wrangler deploy

# Re-deploy dashboard
cd dashboard && npm run build && npx wrangler pages deploy out --project-name=instagram-bookmarks

# Reload extension
# chrome://extensions/ → click reload button
```

---

**Good luck! 🚀**

Your Instagram bookmarks are about to be beautifully organized!
