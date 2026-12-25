# Chrome Web Store listing

Copy-paste source for the developer dashboard. The store renders the
description as plain text, so it uses plain line breaks and bullets.

## Store listing tab

**Name:** GetPeek (from `manifest.json`)

**Summary** (from the manifest `description`, max 132 characters):

> See what a YouTube video covers, and how deeply, before you watch it.

**Category:** Productivity

**Language:** English

**Description:**

```
GetPeek tells you what a YouTube video covers, and how deeply, before you spend time on it.

Hover a thumbnail and click Peek, or hold Shift. A card opens next to the thumbnail with:
• a short summary of the video
• the topics it covers
• how deeply each topic is covered: shallow, moderate, or deep

That's usually enough to tell a dense 40-minute video from one that's mostly padding.

Long video? Click Background and keep browsing. The brief finishes in the side panel, next to your earlier ones.

Works across YouTube: search, home and subscription feeds, channel pages, the sidebar next to the video you're watching, playlists including Watch Later, and Shorts. Prefer it automatic? Turn on hover mode in the settings.

SETUP
GetPeek uses Google's Gemini API to watch the video, with your own API key. Keys are free from Google AI Studio (aistudio.google.com/apikey) and take about two minutes to set up. The settings page opens automatically after you install.

The free tier has daily limits that vary by model. The settings page shows how much you've used today and when it resets. Summaries are cached for 7 days, so looking at a video again doesn't use more quota.

PRIVACY
No accounts, no analytics, no servers of our own. When you ask for a summary, the video's link goes to Google's Gemini API with your key. Nothing is sent to the developer. Your key, settings and summaries stay in your browser.

LIMITATIONS
• Public videos only. Private and age-restricted videos can't be summarized.
• Live streams aren't supported.
• Long videos can take up to a minute.

GetPeek is open source (MIT): github.com/Rohit-209/GetPeek

GetPeek is an independent project and is not affiliated with, endorsed by, or sponsored by YouTube or Google.
```

**Screenshots:** `store/screenshots/*.jpg` (1280×800). See "Screenshots" below.

**Small promo tile (440×280):** optional; not shown for Unlisted items.

## Privacy practices tab

**Single purpose:**

> GetPeek shows a short summary of a YouTube video, covering what it's about and how deeply each topic is covered, so the user can decide whether to watch it.

**Permission justifications:**

| Permission | Justification |
| --- | --- |
| `storage` | Stores the user's API key, settings, cached summaries (7 days), side-panel history (last 50) and daily request counts locally in the browser. |
| `sidePanel` | Shows summaries generated in the background in the browser's side panel, so the user can keep browsing while long videos are processed. |
| `contextMenus` | Adds an "Open GetPeek panel" item to the toolbar icon's right-click menu, as another way to open the panel in browsers where clicking the icon doesn't open it. |
| Host: `generativelanguage.googleapis.com` | Sends the requested video's link to Google's Gemini API, using the user's own API key, to generate the summary, and lists the models available to that key. |
| Content script on `www.youtube.com` | Shows the Peek button on video thumbnails, reads the requested video's link and title, and displays the summary card. |

**Remote code:** No, I am not using remote code. All JavaScript ships in the package; the extension only exchanges JSON data with the Gemini API.

**Data usage.** Tick these, with the reasoning in case review asks:

| Category | Collected? | Why |
| --- | --- | --- |
| Authentication information | **Yes** | The user's Gemini API key is stored locally and sent to Google with each request. |
| Web history | **Yes** | Side-panel history stores the links and titles of videos the user summarized, and the video link is sent to Google. |
| Website content | **Yes** | Reads the title and link of the requested YouTube video from the page. |
| User activity | No | Hover and the Shift key only trigger the extension locally; they are not recorded or transmitted. |
| Personally identifiable info, health, financial, personal communications, location | No | |

Certify all three: data is not sold to third parties, not used or transferred for purposes unrelated to the single purpose, and not used to determine creditworthiness or for lending.

**Privacy policy URL:** `https://getpeek-two.vercel.app/privacy` (the GitHub copy at `https://github.com/Rohit-209/GetPeek/blob/main/PRIVACY.md` works too).

## Distribution tab

**Visibility:** Unlisted

**Regions:** All regions

## Screenshots

`store/capture.js` drives a real Chromium with the extension loaded on live YouTube and writes four 1280×800 JPEGs to `store/screenshots/`.

```
cd store
npm install
npx playwright install chromium   # again after any Playwright upgrade
GEMINI_API_KEY=your-key node capture.js
```

With `GEMINI_API_KEY` set, the summaries are real (about 4 requests against your quota). Without it, the script uses sample summaries and stamps each image "Draft · sample summaries". Don't upload those.
