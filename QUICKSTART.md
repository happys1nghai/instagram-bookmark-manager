# Quick Start Guide

## Prerequisites

1. Cloudflare account (free tier works)
2. Node.js installed
3. Chrome browser

## Step 1: Deploy Backend (5 minutes)

### Option A: Automated (recommended)

```bash
cd scripts
./setup-cloudflare.sh
```

This will:
- Authenticate with Cloudflare (opens browser)
- Create D1 database
- Initialize schema
- Deploy Worker API

### Option B: Manual

```bash
# 1. Install dependencies
cd worker
npm install

# 2. Login to Cloudflare
npx wrangler login

# 3. Create D1 database
npx wrangler d1 create instagram-bookmarks
# Copy the database_id from output

# 4. Update wrangler.toml
# Edit wrangler.toml and paste database_id

# 5. Initialize schema
npx wrangler d1 execute instagram-bookmarks --file=../db/schema.sql

# 6. Deploy worker
npx wrangler deploy
```

**Save your Worker URL!** It will look like:
`https://instagram-bookmarks-api.YOUR_SUBDOMAIN.workers.dev`

## Step 2: Update API URLs

### Extension
Edit `extension/content.js` line 7:
```javascript
const API_URL = 'https://YOUR_WORKER_URL.workers.dev/api/bookmarks';
```

### Dashboard
Edit `dashboard/app/page.tsx` line 9:
```javascript
const API_URL = 'https://YOUR_WORKER_URL.workers.dev/api/bookmarks'
```

## Step 3: Deploy Dashboard (2 minutes)

```bash
cd dashboard
npm install
npm run build
npx wrangler pages deploy out --project-name=instagram-bookmarks
```

**Save your Pages URL!** It will look like:
`https://instagram-bookmarks.pages.dev`

## Step 4: Install Chrome Extension (1 minute)

1. Open Chrome: `chrome://extensions/`
2. Enable "Developer mode" (top-right toggle)
3. Click "Load unpacked"
4. Select the `extension/` folder
5. Pin the extension to toolbar

## Step 5: Scrape Your Bookmarks (5-10 minutes)

1. Go to: `https://www.instagram.com/YOUR_USERNAME/saved/`
2. Click the extension icon in toolbar
3. Click "🔄 Scrape All Bookmarks"
4. Wait for it to complete (watch the status)

## Step 6: Use It! ✨

### Quick-save new posts
- Browse Instagram
- Click the 💾 button on any post

### View dashboard
- Open: `https://instagram-bookmarks.pages.dev`
- Filter by tags, visited status
- Mark posts as visited
- Edit tags

## Troubleshooting

### "API Error" in extension
- Check Worker URL is correct in `extension/content.js`
- Verify Worker is deployed: visit the API URL directly
- Check browser console (F12) for errors

### Dashboard not loading
- Check Worker URL in `dashboard/app/page.tsx`
- Verify CORS is enabled in Worker (it should be)
- Check Network tab in browser DevTools

### Scraping stuck
- Instagram may rate-limit if you scroll too fast
- Try manual scrolling first, then click scrape
- Refresh page and try again

### Extension not appearing
- Make sure Developer mode is ON
- Check for errors in `chrome://extensions/`
- Try reloading the extension

## Next Steps

- Add tags to your bookmarks in the dashboard
- Mark posts as visited after you use them
- Use filters to find specific content types

## Need Help?

Common issues:
1. **Worker not deploying**: Run `npx wrangler login` again
2. **Database error**: Make sure schema was initialized
3. **Extension not saving**: Check API URL and network tab

Enjoy your organized Instagram bookmarks! 🎉
