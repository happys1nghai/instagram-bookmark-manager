/**
 * Popup Script - Extension UI
 */

const scrapeBtn = document.getElementById('scrapeBtn');
const saveCurrentBtn = document.getElementById('saveCurrentBtn');
const statusDiv = document.getElementById('status');
const dashboardLink = document.getElementById('dashboardLink');

// Set dashboard URL
dashboardLink.href = 'https://instagram-bookmarks.pages.dev';
dashboardLink.addEventListener('click', (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: dashboardLink.href });
});

// Show status message
function showStatus(message, type = 'success') {
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
  
  if (type !== 'loading') {
    setTimeout(() => {
      statusDiv.className = 'status';
    }, 5000);
  }
}

// Scrape all bookmarks
scrapeBtn.addEventListener('click', async () => {
  try {
    scrapeBtn.disabled = true;
    showStatus('Scraping bookmarks... This may take a few minutes.', 'loading');
    
    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Check if on Instagram
    if (!tab.url.includes('instagram.com')) {
      showStatus('Please navigate to Instagram first.', 'error');
      scrapeBtn.disabled = false;
      return;
    }
    
    // Send message to content script
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'scrapeBookmarks',
    });
    
    if (response.success) {
      const count = response.result.results?.length || 0;
      showStatus(`✅ Successfully scraped ${count} bookmarks!`, 'success');
    } else {
      showStatus(`Error: ${response.error}`, 'error');
    }
  } catch (error) {
    showStatus(`Error: ${error.message}`, 'error');
  } finally {
    scrapeBtn.disabled = false;
  }
});

// Save current post
saveCurrentBtn.addEventListener('click', async () => {
  try {
    saveCurrentBtn.disabled = true;
    showStatus('Saving post...', 'loading');
    
    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Check if on Instagram
    if (!tab.url.includes('instagram.com')) {
      showStatus('Please navigate to an Instagram post first.', 'error');
      saveCurrentBtn.disabled = false;
      return;
    }
    
    // Send message to content script
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'saveCurrentPost',
    });
    
    if (response.success) {
      showStatus('✅ Post saved successfully!', 'success');
    } else {
      showStatus(`Error: ${response.error}`, 'error');
    }
  } catch (error) {
    showStatus(`Error: ${error.message}`, 'error');
  } finally {
    saveCurrentBtn.disabled = false;
  }
});
