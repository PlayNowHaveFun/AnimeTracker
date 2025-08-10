// Background script for Anime Episode Tracker
const WCOFLIX_DOMAIN = 'www.wcoflix.tv';
const CHECK_INTERVAL = 30; // Check every 30 minutes

// Install event - set up initial alarm
chrome.runtime.onInstalled.addListener(() => {
  console.log('Anime Tracker installed');
  scanHistoryForAnime();
  
  // Set up periodic checking
  chrome.alarms.create('checkForNewEpisodes', {
    delayInMinutes: CHECK_INTERVAL,
    periodInMinutes: CHECK_INTERVAL
  });
});

// Handle alarm for periodic checking
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkForNewEpisodes') {
    checkForNewEpisodes();
  }
});

// Scan browsing history for WcoFlix anime
async function scanHistoryForAnime() {
  try {
    // Get history from last 1 year
    const oneYearAgo = Date.now() - (365 * 24 * 60 * 60 * 1000);
    
    const historyItems = await chrome.history.search({
      text: WCOFLIX_DOMAIN,
      startTime: oneYearAgo,
      maxResults: 1000
    });

    const animeData = {};
    
    for (const item of historyItems) {
      const animeInfo = parseWcoFlixUrl(item.url);
      if (animeInfo) {
        const { title, episode, url } = animeInfo;
        
        if (!animeData[title]) {
          animeData[title] = {
            title: title,
            episodes: [],
            lastChecked: Date.now(),
            baseUrl: getBaseUrl(url)
          };
        }
        
        // Add episode if not already tracked
        const existingEpisode = animeData[title].episodes.find(ep => ep.number === episode);
        if (!existingEpisode) {
          animeData[title].episodes.push({
            number: episode,
            url: url,
            watched: true, // From history, so marked as watched
            dateFound: item.lastVisitTime
          });
        }
      }
    }
    
    // Save to storage
    await chrome.storage.local.set({ animeDatabase: animeData });
    console.log('Scanned history and found', Object.keys(animeData).length, 'anime series');
    
  } catch (error) {
    console.error('Error scanning history:', error);
  }
}

// Parse WcoFlix URL to extract anime info
function parseWcoFlixUrl(url) {
  try {
    // Pattern: https://www.wcoflix.tv/anime-title-episode-X-english-subbed
    const match = url.match(/https?:\/\/www\.wcoflix\.tv\/(.+)-episode-(\d+)-english-subbed/);
    
    if (match) {
      const titleSlug = match[1];
      const episode = parseInt(match[2]);
      
      // Convert slug to readable title
      const title = titleSlug.replace(/-/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      
      return {
        title: title,
        episode: episode,
        url: url
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error parsing URL:', url, error);
    return null;
  }
}

// Get base URL for anime series
function getBaseUrl(episodeUrl) {
  const match = episodeUrl.match(/https?:\/\/www\.wcoflix\.tv\/(.+)-episode-\d+-english-subbed/);
  if (match) {
    return `https://www.wcoflix.tv/${match[1]}`;
  }
  return episodeUrl;
}

// Check for new episodes
async function checkForNewEpisodes() {
  try {
    console.log('Starting new episode check...');
    const { animeDatabase } = await chrome.storage.local.get(['animeDatabase']);
    
    if (!animeDatabase) {
      console.log('No anime database found');
      return;
    }
    
    console.log('Checking episodes for', Object.keys(animeDatabase).length, 'anime series');
    const newEpisodes = [];
    
    for (const [title, animeInfo] of Object.entries(animeDatabase)) {
      const highestEpisode = Math.max(...animeInfo.episodes.map(ep => ep.number));
      const nextEpisode = highestEpisode + 1;
      
      console.log(`Checking ${title}: last episode ${highestEpisode}, checking for episode ${nextEpisode}`);
      
      // Check if next episode exists
      const nextEpisodeUrl = generateEpisodeUrl(animeInfo.baseUrl, nextEpisode);
      console.log('Checking URL:', nextEpisodeUrl);
      
      try {
        const response = await fetch(nextEpisodeUrl, { method: 'HEAD' });
        console.log(`Response for ${title} episode ${nextEpisode}:`, response.status);
        
        if (response.ok) {
          // New episode found!
          const newEp = {
            title: title,
            episode: nextEpisode,
            url: nextEpisodeUrl,
            watched: false,
            dateFound: Date.now()
          };
          
          // Add to database
          animeDatabase[title].episodes.push(newEp);
          newEpisodes.push(newEp);
          
          console.log(`✅ New episode found: ${title} Episode ${nextEpisode}`);
        } else {
          console.log(`❌ No new episode for ${title} (episode ${nextEpisode}) - Status: ${response.status}`);
        }
      } catch (error) {
        console.log(`❌ Error checking ${title} episode ${nextEpisode}:`, error.message);
      }
      
      // Update last checked time
      animeDatabase[title].lastChecked = Date.now();
    }
    
    // Save updated database
    await chrome.storage.local.set({ animeDatabase });
    
    // Show notification if new episodes found
    if (newEpisodes.length > 0) {
      await chrome.storage.local.set({ newEpisodes });
      
      chrome.notifications.create('newEpisodes', {
        type: 'basic',
        iconUrl: 'icon48.svg',
        title: 'New Anime Episodes Available!',
        message: `${newEpisodes.length} new episode(s) ready to watch`
      });
    }
    
  } catch (error) {
    console.error('Error checking for new episodes:', error);
  }
}

// Generate episode URL based on pattern
function generateEpisodeUrl(baseUrl, episodeNumber) {
  // Extract title slug from base URL
  const match = baseUrl.match(/https?:\/\/www\.wcoflix\.tv\/(.+)/);
  if (match) {
    const titleSlug = match[1];
    return `https://www.wcoflix.tv/${titleSlug}-episode-${episodeNumber}-english-subbed`;
  }
  return null;
}

// Handle notification clicks
chrome.notifications.onClicked.addListener((notificationId) => {
  if (notificationId === 'newEpisodes') {
    // Open popup to show new episodes
    chrome.action.openPopup();
  }
});

// Handle clicks on the extension icon
chrome.action.onClicked.addListener(() => {
  chrome.action.openPopup();
});

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'scanHistory') {
    scanHistoryForAnime();
    sendResponse({ success: true });
  } else if (message.action === 'pageVisited') {
    handlePageVisit(message.data);
    sendResponse({ success: true });
  } else if (message.action === 'checkNow') {
    checkForNewEpisodes();
    sendResponse({ success: true });
  }
});

// Handle page visits from content script
async function handlePageVisit(animeInfo) {
  try {
    const { animeDatabase } = await chrome.storage.local.get(['animeDatabase']);
    const database = animeDatabase || {};
    
    const { title, episode, url } = animeInfo;
    
    if (!database[title]) {
      database[title] = {
        title: title,
        episodes: [],
        lastChecked: Date.now(),
        baseUrl: getBaseUrl(url)
      };
    }
    
    // Add episode if not already tracked
    const existingEpisode = database[title].episodes.find(ep => ep.number === episode);
    if (!existingEpisode) {
      database[title].episodes.push({
        number: episode,
        url: url,
        watched: true,
        dateFound: Date.now()
      });
    }
    
    // Save updated database
    await chrome.storage.local.set({ animeDatabase: database });
    
    // Notify popup if it's open
    chrome.runtime.sendMessage({ action: 'dataUpdated' }).catch(() => {
      // Popup might not be open, that's fine
    });
    
  } catch (error) {
    console.error('Error handling page visit:', error);
  }
}