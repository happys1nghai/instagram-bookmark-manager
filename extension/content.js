/**
 * Content Script - Instagram Scraper
 * Scrapes bookmarks and adds quick-save button
 */

// Configuration
const API_URL = 'https://instagram-bookmarks-api.harpreet.workers.dev/api/bookmarks';

// Add quick-save button to posts
function addQuickSaveButton() {
  // Find all posts that don't have our button yet
  const posts = document.querySelectorAll('article[role="presentation"]');
  
  posts.forEach(post => {
    if (post.querySelector('.igbm-save-btn')) return; // Already added
    
    // Find the bookmark button container
    const bookmarkBtn = post.querySelector('svg[aria-label="Save"], svg[aria-label="Remove"]');
    if (!bookmarkBtn) return;
    
    const container = bookmarkBtn.closest('section');
    if (!container) return;
    
    // Create quick-save button
    const saveBtn = document.createElement('button');
    saveBtn.className = 'igbm-save-btn';
    saveBtn.innerHTML = '💾';
    saveBtn.style.cssText = `
      background: #0095f6;
      color: white;
      border: none;
      border-radius: 8px;
      padding: 6px 12px;
      cursor: pointer;
      font-size: 16px;
      margin-left: 8px;
      transition: background 0.2s;
    `;
    
    saveBtn.addEventListener('mouseenter', () => {
      saveBtn.style.background = '#1877f2';
    });
    
    saveBtn.addEventListener('mouseleave', () => {
      saveBtn.style.background = '#0095f6';
    });
    
    saveBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const postData = extractPostData(post);
      if (postData) {
        await saveBookmark(postData);
        saveBtn.innerHTML = '✅';
        setTimeout(() => {
          saveBtn.innerHTML = '💾';
        }, 2000);
      }
    });
    
    container.appendChild(saveBtn);
  });
}

// Extract post data from DOM
function extractPostData(article) {
  try {
    // Get post URL
    const postLink = article.querySelector('a[href*="/p/"], a[href*="/reel/"]');
    if (!postLink) return null;
    
    const ig_post_url = postLink.href;
    const ig_post_id = ig_post_url.match(/\/(p|reel)\/([^/]+)/)?.[2];
    const post_type = ig_post_url.includes('/reel/') ? 'reel' : 'post';
    
    // Get caption
    const captionEl = article.querySelector('h1');
    const caption = captionEl?.textContent?.trim() || '';
    
    // Get author
    const authorLink = article.querySelector('a[role="link"]');
    const author_username = authorLink?.textContent?.trim() || '';
    const author_profile_pic = article.querySelector('img[alt*="profile picture"]')?.src || '';
    
    // Get thumbnail (first image)
    const thumbnail = article.querySelector('img:not([alt*="profile picture"])');
    const thumbnail_url = thumbnail?.src || '';
    
    return {
      ig_post_id,
      ig_post_url,
      post_type,
      caption,
      thumbnail_url,
      author_username,
      author_profile_pic,
      tags: '', // Will be tagged manually later
    };
  } catch (error) {
    console.error('Error extracting post data:', error);
    return null;
  }
}

// Save bookmark to API
async function saveBookmark(postData) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(postData),
    });
    
    const result = await response.json();
    console.log('Bookmark saved:', result);
    
    return result;
  } catch (error) {
    console.error('Error saving bookmark:', error);
    throw error;
  }
}

// Scrape all bookmarks from saved page
async function scrapeAllBookmarks() {
  console.log('Starting bookmark scrape...');
  
  const bookmarks = [];
  let scrollAttempts = 0;
  const maxScrollAttempts = 50;
  
  while (scrollAttempts < maxScrollAttempts) {
    // Get all visible posts
    const posts = document.querySelectorAll('article[role="presentation"]');
    console.log(`Found ${posts.length} posts`);
    
    // Extract data from each post
    posts.forEach(post => {
      const postData = extractPostData(post);
      if (postData && !bookmarks.find(b => b.ig_post_id === postData.ig_post_id)) {
        bookmarks.push(postData);
      }
    });
    
    // Scroll down
    const previousHeight = document.documentElement.scrollHeight;
    window.scrollTo(0, document.documentElement.scrollHeight);
    
    // Wait for new content to load
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check if we've reached the bottom
    const newHeight = document.documentElement.scrollHeight;
    if (newHeight === previousHeight) {
      scrollAttempts++;
    } else {
      scrollAttempts = 0;
    }
  }
  
  console.log(`Scraped ${bookmarks.length} bookmarks`);
  return bookmarks;
}

// Batch upload bookmarks
async function batchUploadBookmarks(bookmarks) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookmarks),
    });
    
    const result = await response.json();
    console.log('Batch upload complete:', result);
    
    return result;
  } catch (error) {
    console.error('Error uploading bookmarks:', error);
    throw error;
  }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'scrapeBookmarks') {
    (async () => {
      try {
        const bookmarks = await scrapeAllBookmarks();
        const result = await batchUploadBookmarks(bookmarks);
        sendResponse({ success: true, result });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    })();
    return true; // Keep channel open for async response
  }
  
  if (message.action === 'saveCurrentPost') {
    (async () => {
      try {
        const article = document.querySelector('article[role="presentation"]');
        if (!article) {
          sendResponse({ success: false, error: 'No post found' });
          return;
        }
        
        const postData = extractPostData(article);
        if (!postData) {
          sendResponse({ success: false, error: 'Could not extract post data' });
          return;
        }
        
        const result = await saveBookmark(postData);
        sendResponse({ success: true, result });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    })();
    return true;
  }
});

// Initialize: Add quick-save buttons
function init() {
  addQuickSaveButton();
  
  // Re-run when new posts load (observer for infinite scroll)
  const observer = new MutationObserver(() => {
    addQuickSaveButton();
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

// Run on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
