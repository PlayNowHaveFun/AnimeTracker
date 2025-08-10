# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome browser extension called "Anime Episode Tracker" that automatically tracks anime episodes watched on WcoFlix.tv and notifies users when new episodes become available.

## Technology Stack

- **Platform**: Chrome Extension (Manifest V3)
- **Languages**: JavaScript (ES6+), HTML5, CSS3
- **APIs**: Chrome Extension APIs (storage, history, alarms, notifications, tabs)
- **Target Site**: WcoFlix.tv anime streaming site

## Architecture

### Core Components

- **manifest.json**: Extension configuration and permissions
- **background.js**: Service worker handling periodic checks, history scanning, and notifications
- **content.js**: Injected script that runs on WcoFlix pages to extract anime info
- **popup.html/popup.js**: Extension popup UI for viewing tracked anime and new episodes

### Data Flow

1. **History Scanning**: Background script scans Chrome history for WcoFlix URLs
2. **Content Detection**: Content script detects when user visits anime episode pages
3. **Episode Tracking**: System maintains database of watched episodes per anime series
4. **New Episode Detection**: Periodic background checks for new episodes using URL patterns
5. **User Notification**: Chrome notifications alert users to new episodes

### Storage Structure

Chrome local storage maintains:
- `animeDatabase`: Object mapping anime titles to episode data
- `newEpisodes`: Array of newly discovered episodes

## Development Commands

This extension has no build process - it uses vanilla JavaScript. Development workflow:

1. **Load Extension**: Open `chrome://extensions/`, enable Developer Mode, click "Load unpacked"
2. **Test Changes**: Reload extension after code changes
3. **Debug**: Use Chrome DevTools for background script (`chrome://extensions/` > Inspect views)
4. **Test Content Script**: Visit WcoFlix episode pages with DevTools open

## URL Pattern Recognition

The extension parses WcoFlix URLs with this pattern:
```
https://www.wcoflix.tv/[anime-title]-episode-[number]-english-subbed
```

Example: `https://www.wcoflix.tv/one-piece-episode-1000-english-subbed`

## Key Features

- **Automatic Tracking**: Detects anime episodes from browsing history
- **New Episode Detection**: Checks for new episodes every 30 minutes
- **Visual Indicators**: Shows tracking status on WcoFlix pages
- **Popup Interface**: Two-tab UI (New Episodes / All Anime) with statistics
- **Click-to-Watch**: Direct links to episodes from popup

## Extension Permissions

- `history`: Read browsing history to find watched anime
- `storage`: Store anime database locally
- `alarms`: Schedule periodic episode checks
- `notifications`: Alert users about new episodes
- `activeTab`: Access current tab information
- Host permissions for `wcoflix.tv` domain

## File Structure

```
AnimeTracker/
├── manifest.json      # Extension configuration
├── background.js      # Service worker (main logic)
├── content.js         # Page content detection
├── popup.html         # Popup UI template
├── popup.js           # Popup logic and rendering
├── icon48.svg         # Extension icon
└── installGuide.md    # User installation instructions
```