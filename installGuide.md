# Anime Episode Tracker - Installation Guide

## 📁 File Structure
Create a folder called `anime-tracker-extension` with these files:

```
anime-tracker-extension/
├── manifest.json
├── background.js  
├── content.js
├── popup.html
├── popup.js
└── icon48.svg
```

## 🖼️ Icons Included
The extension uses `icon48.svg` which is already included in the project files.

## 🚀 Installation Steps

1. **Download all files**: Save each file into your folder

2. **Open Chrome Extensions**:
   - Go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)

3. **Load the Extension**:
   - Click "Load unpacked"
   - Select your `anime-tracker-extension` folder
   - The extension should now appear in your extensions list

## 🎯 How to Use

1. **Initial Setup**:
   - After installation, click the 🎌 extension icon in your Chrome toolbar
   - Click "Scan History" to find anime you've already watched on WcoFlix

2. **Watching Anime**:
   - Visit WcoFlix.tv and watch anime episodes as usual
   - The extension automatically tracks episodes you visit
   - You'll see a brief "🎌 Tracked by Anime Tracker" indicator on episode pages

3. **Getting Notifications**:
   - The extension checks for new episodes every 30 minutes
   - You'll receive Chrome notifications when new episodes are available
   - Click the notification or extension icon to see new episodes

4. **Using the Popup**:
   - **New Episodes tab**: Shows newly available episodes with "NEW" badges
   - **All Anime tab**: Shows all tracked anime with episode counts
   - Click any anime item to open the latest episode

## ✨ Features

- 🔍 **Auto-Discovery**: Finds anime from your browsing history
- ⏰ **Background Monitoring**: Checks for new episodes automatically
- 🔔 **Instant Notifications**: Alerts you when new episodes drop
- 📊 **Statistics**: Track total series, episodes, and new content
- 🎯 **Quick Access**: One-click to jump to episodes

## 🔧 Troubleshooting

- **No anime found**: Make sure you've visited WcoFlix episode pages, then click "Scan History"
- **No notifications**: Check that Chrome notifications are enabled for extensions
- **Extension not working**: Try reloading the extension in `chrome://extensions/`