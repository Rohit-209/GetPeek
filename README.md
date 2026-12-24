# 👁 GetPeek

**Summarize YouTube videos on hover** — get the gist before you watch.

GetPeek is a browser extension that shows an AI-generated summary when you hover over any YouTube video thumbnail. It tells you what topics are covered and how deeply each one is explored, so you can decide if the video is worth your time.

## Features

- **Summaries on demand** — click **Peek** on any YouTube thumbnail (or hold Shift while hovering) to see a structured summary
- **Optional auto-hover** — turn on automatic summaries on hover in Options
- **Topic depth ratings** — see whether topics are covered at a shallow, moderate, or deep level
- **Smart caching** — summaries are cached locally for 7 days, so repeat hovers are instant
- **Dark & light mode** — automatically matches your system theme
- **Works everywhere on YouTube** — Home, Watch Later, Search, Subscriptions, Shorts

## How It Works

1. Click **Peek** on a YouTube thumbnail, or hold Shift while hovering it (or turn on auto-hover in Options)
2. GetPeek sends the video URL to Google Gemini, which watches the video directly
3. A floating card appears with:
   - **Summary** — 3-4 key points
   - **Topics & Depth** — what's discussed and how thoroughly
4. Keep browsing while long videos process — open the side panel anytime to read finished briefs

## Setup

### 1. Get a Gemini API Key (Free)

1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Click "Create API Key"
3. Copy the key

### 2. Install the Extension

1. Download or clone this repo
2. Open your browser and go to `chrome://extensions` (or `arc://extensions`, `edge://extensions`, `brave://extensions`)
3. Enable **Developer mode** (toggle in the top right)
4. Click **Load unpacked** and select the `GetPeek` folder
5. The GetPeek settings page opens automatically (or right-click the GetPeek icon → **Options**)
6. Paste your Gemini API key and click **Save Settings**

### 3. Use It

Go to YouTube, hover over a video thumbnail and click the **Peek** button that appears (or hold Shift while hovering). Prefer fully automatic? Turn on **Summarize automatically on hover** in Options — but note it uses up the free Gemini quota quickly.

## Browser Compatibility

Works on all Chromium-based browsers:
- Google Chrome
- Microsoft Edge
- Arc
- Brave
- Opera

## Limitations

- Live streams are not supported
- Private, age-restricted, or region-restricted videos may be rejected by Gemini
- Very long videos can take 30-60s to summarize — use the side panel to keep browsing while they process
- The free Gemini tier is small and set per model: newer Flash models allow only ~20 requests/day, Flash-Lite models more, plus at most 8 hours of YouTube video per day. Options shows today's usage, the limit Gemini reports, and when it resets (midnight Pacific)

## Tech Stack

- Vanilla JavaScript (no frameworks, no build step)
- Chrome Extension Manifest V3
- Google Gemini API (free tier)
- Shadow DOM for style isolation

## License

MIT
