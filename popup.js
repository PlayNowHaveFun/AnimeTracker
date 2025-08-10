// Popup script for Anime Episode Tracker
let currentTab = 'new';
let animeDatabase = {};
let newEpisodes = [];

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  console.log('Popup DOM loaded');
  await loadData();
  console.log('Data loaded');
  setupEventListeners();
  console.log('Event listeners set up');
  renderContent();
  console.log('Content rendered');
});

// Load data from storage
async function loadData() {
  try {
    const result = await chrome.storage.local.get(['animeDatabase', 'newEpisodes']);
    animeDatabase = result.animeDatabase || {};
    newEpisodes = result.newEpisodes || [];
  } catch (error) {
    console.error('Error loading data:', error);
  }
}

// Setup event listeners
function setupEventListeners() {
  // Tab switching
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      const tabName = e.target.dataset.tab;
      switchTab(tabName);
    });
  });
  
  // Scan history button
  document.getElementById('scanBtn').addEventListener('click', async () => {
    const btn = document.getElementById('scanBtn');
    btn.textContent = 'Scanning...';
    btn.disabled = true;
    
    // Send message to background script to scan history
    chrome.runtime.sendMessage({ action: 'scanHistory' });
    
    // Also check for new episodes
    chrome.runtime.sendMessage({ action: 'checkNow' });
    
    // Wait a bit then reload data
    setTimeout(async () => {
      await loadData();
      renderContent();
      btn.textContent = 'Scan History';
      btn.disabled = false;
    }, 5000); // Increased timeout for episode checking
  });
}

// Switch between tabs
function switchTab(tabName) {
  currentTab = tabName;
  
  // Update tab buttons
  document.querySelectorAll('.tab').forEach(tab => {
    tab.classList.remove('active');
    if (tab.dataset.tab === tabName) {
      tab.classList.add('active');
    }
  });
  
  renderContent();
}

// Render content based on current tab
function renderContent() {
  const content = document.getElementById('content');
  updateStats();
  
  if (currentTab === 'new') {
    renderNewEpisodes(content);
  } else {
    renderAllAnime(content);
  }
}

// Update statistics
function updateStats() {
  const stats = document.getElementById('stats');
  const totalAnime = Object.keys(animeDatabase).length;
  const totalEpisodes = Object.values(animeDatabase).reduce((sum, anime) => sum + anime.episodes.length, 0);
  const newCount = newEpisodes.length;
  
  if (totalAnime > 0) {
    stats.style.display = 'flex';
    document.getElementById('totalAnime').textContent = totalAnime;
    document.getElementById('totalEpisodes').textContent = totalEpisodes;
    document.getElementById('newCount').textContent = newCount;
  } else {
    stats.style.display = 'none';
  }
}

// Render new episodes
function renderNewEpisodes(container) {
  if (newEpisodes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div>📺</div>
        <h3>No new episodes</h3>
        <p>We'll notify you when new episodes are available!</p>
      </div>
    `;
    return;
  }
  
  const episodesList = newEpisodes.map((ep, index) => `
    <div class="anime-item" data-episode-url="${ep.url}" data-episode-index="${index}">
      <div class="anime-title">${ep.title}</div>
      <div class="anime-info">
        <span>Episode ${ep.episode}</span>
        <span class="new-badge">NEW</span>
      </div>
    </div>
  `).join('');
  
  container.innerHTML = episodesList;
  
  // Add click event listeners for episode items
  container.querySelectorAll('.anime-item[data-episode-url]').forEach(item => {
    item.addEventListener('click', () => {
      const url = item.getAttribute('data-episode-url');
      openEpisode(url);
    });
  });
}

// Render all anime
function renderAllAnime(container) {
  const animeList = Object.values(animeDatabase);
  
  if (animeList.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div>🔍</div>
        <h3>No anime found</h3>
        <p>Click "Scan History" to find anime from your browsing history</p>
      </div>
    `;
    return;
  }
  
  // Sort anime by last episode number (descending)
  animeList.sort((a, b) => {
    const aMax = Math.max(...a.episodes.map(ep => ep.number));
    const bMax = Math.max(...b.episodes.map(ep => ep.number));
    return bMax - aMax;
  });
  
  const animeItems = animeList.map((anime, index) => {
    const latestEpisode = Math.max(...anime.episodes.map(ep => ep.number));
    const hasNewEpisode = newEpisodes.some(ep => ep.title === anime.title);
    
    return `
      <div class="anime-item" data-anime-title="${anime.title}" data-index="${index}">
        <div class="anime-title">${anime.title}</div>
        <div class="anime-info">
          <span>${anime.episodes.length} episodes watched</span>
          <span class="episode-badge">Ep ${latestEpisode}</span>
          ${hasNewEpisode ? '<span class="new-badge">NEW</span>' : ''}
        </div>
      </div>
    `;
  }).join('');
  
  container.innerHTML = animeItems;
  
  // Add click event listeners for anime items
  container.querySelectorAll('.anime-item[data-anime-title]').forEach(item => {
    item.addEventListener('click', () => {
      const title = item.getAttribute('data-anime-title');
      openAnimeList(title);
    });
  });
}

// Open episode in new tab
function openEpisode(url) {
  chrome.tabs.create({ url });
  
  // Mark episode as watched and remove from new episodes
  newEpisodes = newEpisodes.filter(ep => ep.url !== url);
  chrome.storage.local.set({ newEpisodes });
  
  // Update the display
  renderContent();
}

// Open anime series page (show all episodes)
function openAnimeList(title) {
  console.log('openAnimeList called with title:', title);
  const anime = animeDatabase[title];
  console.log('Found anime:', anime);
  
  if (anime && anime.episodes.length > 0) {
    // Sort episodes and get the latest
    const sortedEpisodes = anime.episodes.sort((a, b) => b.number - a.number);
    const latestEpisode = sortedEpisodes[0];
    console.log('Opening latest episode:', latestEpisode);
    chrome.tabs.create({ url: latestEpisode.url });
  } else {
    console.log('No anime found or no episodes available');
  }
}


// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'dataUpdated') {
    loadData().then(() => renderContent());
  }
});

// Functions are now called via event listeners, no need for global scope