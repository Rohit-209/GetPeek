# GetPeek

Chrome extension that summarizes YouTube videos on hover using Gemini AI.

## Architecture
- `content/overlay.js` + `content/content.js` — injected into YouTube pages: hover / Shift / Peek-button detection + floating card (Shadow DOM)
- `background/service-worker.js` — orchestrator: Gemini calls (YouTube URL passed directly, no transcripts), cache, side-panel history, badge, quota blocks
- `shared/quota.js` — Pacific-time quota helpers, loaded by the service worker (`importScripts`) and the options page
- `sidepanel/` — history of background-generated briefs
- `options/` — API key, live model list, auto-hover toggle, panel mode, quota + cache

## Tech stack
- Vanilla JS, no framework, no build step
- Manifest V3 (Chromium browsers: Chrome, Edge, Arc, Brave, Opera)
- Google Gemini API (free tier; model picked in Options, default gemini-2.5-flash-lite)

## Development
- Load unpacked extension from this directory in `chrome://extensions`
- Requires a free Gemini API key from aistudio.google.com/apikey
