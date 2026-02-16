/**
 * Background Service Worker
 * Handles extension lifecycle and background tasks
 */

// Install event
chrome.runtime.onInstalled.addListener(() => {
  console.log('Instagram Bookmark Manager installed');
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'showNotification') {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: message.title || 'Instagram Bookmarks',
      message: message.message,
    });
  }
  
  return true;
});
