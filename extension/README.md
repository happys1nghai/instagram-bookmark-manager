# Instagram Bookmark Manager - Chrome Extension

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `extension` folder

## Usage

### First-time setup (Scrape existing bookmarks)

1. Go to `https://www.instagram.com/YOUR_USERNAME/saved/`
2. Click the extension icon
3. Click "🔄 Scrape All Bookmarks"
4. Wait for the scraping to complete (may take a few minutes)

### Quick-save on any post

- Navigate to any Instagram post or reel
- Click the 💾 button that appears on the post
- Or use the extension popup: "💾 Save Current Post"

### View your bookmarks

- Click "📊 Open Dashboard" in the extension popup
- Filter by tags, visited status, date
- Mark posts as visited, add/edit tags

## Icons

To create proper icons, use any image editor to create:
- `icons/icon16.png` (16x16)
- `icons/icon48.png` (48x48)
- `icons/icon128.png` (128x128)

Placeholder icons can be generated with ImageMagick:

```bash
convert -size 16x16 xc:#0095f6 -fill white -pointsize 10 -gravity center -annotate +0+0 "📑" icons/icon16.png
convert -size 48x48 xc:#0095f6 -fill white -pointsize 32 -gravity center -annotate +0+0 "📑" icons/icon48.png
convert -size 128x128 xc:#0095f6 -fill white -pointsize 90 -gravity center -annotate +0+0 "📑" icons/icon128.png
```

## Configuration

Edit `content.js` to update the API URL:

```javascript
const API_URL = 'https://instagram-bookmarks-api.YOUR_WORKER.workers.dev/api/bookmarks';
```
