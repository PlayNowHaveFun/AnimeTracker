// Content script for WcoFlix pages
// This script runs on WcoFlix pages to help extract anime information

// Check if this is an episode page
if (window.location.href.includes('-episode-') && window.location.href.includes('english-subbed')) {
  
  // Extract anime info from current page
  const extractAnimeInfo = () => {
    const url = window.location.href;
    const match = url.match(/https?:\/\/www\.wcoflix\.tv\/(.+)-episode-(\d+)-english-subbed/);
    
    if (match) {
      const titleSlug = match[1];
      const episodeNumber = parseInt(match[2]);
      
      // Convert slug to readable title
      const title = titleSlug.replace(/-/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      
      // Try to get title from page title or heading
      const pageTitle = document.title;
      let cleanTitle = title;
      
      // If page has a better title, use that
      if (pageTitle && !pageTitle.includes('WcoFlix')) {
        const pageTitleMatch = pageTitle.match(/^(.+?)\s*(?:Episode|Ep)\s*\d+/i);
        if (pageTitleMatch) {
          cleanTitle = pageTitleMatch[1].trim();
        }
      }
      
      return {
        title: cleanTitle,
        episode: episodeNumber,
        url: url,
        timestamp: Date.now()
      };
    }
    
    return null;
  };
  
  // Send anime info to background script
  const animeInfo = extractAnimeInfo();
  if (animeInfo) {
    chrome.runtime.sendMessage({
      action: 'pageVisited',
      data: animeInfo
    });
  }
  
  // Add visual indicator that the extension is tracking this anime
  const addTrackingIndicator = () => {
    // Don't add if already exists
    if (document.querySelector('.anime-tracker-indicator')) return;
    
    const indicator = document.createElement('div');
    indicator.className = 'anime-tracker-indicator';
    indicator.innerHTML = '🎌 Tracked by Anime Tracker';
    indicator.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: #ff6b6b;
      color: white;
      padding: 8px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      z-index: 10000;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      animation: slideIn 0.3s ease-out;
    `;
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(indicator);
    
    // Remove indicator after 3 seconds
    setTimeout(() => {
      if (indicator && indicator.parentNode) {
        indicator.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => indicator.remove(), 300);
      }
    }, 3000);
  };
  
  // Add indicator when page is fully loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addTrackingIndicator);
  } else {
    addTrackingIndicator();
  }
}

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getPageInfo') {
    const animeInfo = extractAnimeInfo();
    sendResponse(animeInfo);
  }
});