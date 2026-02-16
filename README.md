# Instagram Bookmark Manager

A complete system to save, organize, and manage Instagram bookmarks with tags, visit tracking, and a beautiful dashboard.

## 🏗️ Architecture

- **Backend**: Cloudflare Workers + D1 (SQLite)
- **Frontend**: Next.js dashboard on Cloudflare Pages
- **Extension**: Chrome extension (Manifest V3) for scraping and quick-save

## 📦 Components

### 1. D1 Database (`db/`)
- SQLite database schema
- Stores bookmarks with tags, visited status, metadata
- Indexed for fast filtering

### 2. Cloudflare Worker API (`worker/`)
- RESTful API endpoints
- Endpoints:
  - `POST /api/bookmarks` - Create bookmark(s) (supports batch)
  - `GET /api/bookmarks` - List with filters (tag, visited, pagination)
  - `PUT /api/bookmarks/:id` - Update bookmark
  - `DELETE /api/bookmarks/:id` - Delete bookmark
  - `PATCH /api/bookmarks/:id/visited` - Toggle visited status

### 3. Chrome Extension (`extension/`)
- **First-time setup**: Scrapes all bookmarks from instagram.com/saved
- **Quick-save**: 💾 buttons on every Instagram post
- **Popup UI**: Manual scraping and current post save

### 4. Dashboard (`dashboard/`)
- Next.js app with Tailwind CSS
- Grid/board view of all bookmarks
- Filters: tags, visited status
- Actions: mark visited, edit tags, delete
- Click to open Instagram post

## 🚀 Quick Start

### 1. Deploy Backend & Database

```bash
cd scripts
./deploy-all.sh
```

This will:
- Create D1 database
- Initialize schema
- Deploy Cloudflare Worker
- Deploy Next.js dashboard to Pages

### 2. Install Chrome Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension/` folder

### 3. Update API URLs

After deployment, update the Worker URL in:

**Extension** (`extension/content.js`):
```javascript
const API_URL = 'https://instagram-bookmarks-api.YOUR_WORKER.workers.dev/api/bookmarks';
```

**Dashboard** (`dashboard/app/page.tsx`):
```javascript
const API_URL = 'https://instagram-bookmarks-api.YOUR_WORKER.workers.dev/api/bookmarks'
```

### 4. First-Time Scrape

1. Go to `https://www.instagram.com/YOUR_USERNAME/saved/`
2. Click the extension icon
3. Click "🔄 Scrape All Bookmarks"
4. Wait for scraping to complete (may take a few minutes)

### 5. Use Quick-Save

- Navigate to any Instagram post or reel
- Click the 💾 button that appears on the post
- Or use extension popup: "💾 Save Current Post"

### 6. Open Dashboard

Visit: `https://instagram-bookmarks.pages.dev`

## 🏷️ Tags

Available tags:
- motivation
- funny
- storytelling
- IRL-useful
- travel
- AI

Add tags in the dashboard by clicking "🏷️ Tags" on any bookmark.

## 📊 Features

### Extension
- [x] Scrape all existing bookmarks
- [x] Quick-save button on posts
- [x] Batch upload support
- [x] Automatic metadata extraction
- [x] Real-time save feedback

### Dashboard
- [x] Grid view of bookmarks
- [x] Filter by tag
- [x] Filter by visited status
- [x] Mark as visited
- [x] Edit tags
- [x] Delete bookmarks
- [x] View full caption
- [x] Author info display
- [x] Responsive design

### API
- [x] RESTful endpoints
- [x] CORS enabled
- [x] Batch operations
- [x] Pagination support
- [x] Full CRUD operations

## 🔧 Manual Deployment Steps

### Deploy Worker + D1

```bash
cd worker
npm install

# Create D1 database
npx wrangler d1 create instagram-bookmarks

# Update wrangler.toml with database_id from output

# Initialize schema
npx wrangler d1 execute instagram-bookmarks --file=../db/schema.sql

# Deploy worker
npx wrangler deploy
```

### Deploy Dashboard

```bash
cd dashboard
npm install
npm run build
npx wrangler pages deploy out --project-name=instagram-bookmarks
```

## 🛠️ Development

### Worker (local dev)
```bash
cd worker
npm run dev
```

### Dashboard (local dev)
```bash
cd dashboard
npm install
npm run dev
# Open http://localhost:3000
```

### Extension (reload)
After making changes, go to `chrome://extensions/` and click reload.

## 📝 Database Schema

```sql
CREATE TABLE bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ig_post_id TEXT NOT NULL UNIQUE,
    ig_post_url TEXT NOT NULL,
    post_type TEXT NOT NULL,
    caption TEXT,
    thumbnail_url TEXT,
    author_username TEXT,
    author_profile_pic TEXT,
    tags TEXT,
    has_visited BOOLEAN DEFAULT 0,
    saved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🔐 Authentication

Currently single-user (Harpreet only). No authentication layer needed.

To add auth in the future:
1. Add Cloudflare Access in front of Worker
2. Add user_id field to database
3. Filter queries by user_id

## 🐛 Troubleshooting

### Extension not working
- Make sure you're on instagram.com
- Check console for errors (F12)
- Verify API URL is correct in content.js

### Dashboard not loading bookmarks
- Check Network tab for API errors
- Verify Worker is deployed and accessible
- Check CORS settings in Worker

### Scraping incomplete
- Instagram may rate-limit
- Try scrolling manually first
- Use smaller batches

## 📚 Tech Stack

- **Cloudflare Workers**: Edge serverless functions
- **Cloudflare D1**: SQLite database at the edge
- **Cloudflare Pages**: Static site hosting with CDN
- **Next.js 14**: React framework with App Router
- **Tailwind CSS**: Utility-first CSS
- **TypeScript**: Type-safe JavaScript
- **Chrome Extension API**: Manifest V3

## 🎯 Future Enhancements

- [ ] Auto-tagging with AI (analyze caption/image)
- [ ] Search functionality
- [ ] Export to CSV/JSON
- [ ] Multiple users support
- [ ] Collections/folders
- [ ] Notes on bookmarks
- [ ] Browser sync across devices
- [ ] Mobile app (React Native)

## 📄 License

MIT - Built for Harpreet

## 🙏 Credits

Built with ❤️ by OpenClaw
