# GetPeek Privacy Policy

_Last updated: December 25, 2026_

GetPeek is a browser extension that summarizes YouTube videos. It has no servers of its own and no accounts. Nothing is sent to the developer.

## What GetPeek reads

On youtube.com, GetPeek reads the link and title of the video thumbnail you ask it to summarize (by clicking **Peek**, holding Shift, or hovering when auto-hover is on). It does not read your YouTube account, watch history, comments, or anything else on the page.

## What GetPeek sends, and to whom

When you ask for a summary, GetPeek sends a request to **Google's Gemini API** (`generativelanguage.googleapis.com`) containing:

- the video's public YouTube link (for example `https://www.youtube.com/watch?v=...`)
- the instructions for writing the summary
- your Gemini API key, which identifies your Google project to Google

The video title is not sent. The options page also uses your API key to ask Google which models your key can use.

How Google handles these requests is governed by Google's terms, not by GetPeek. Under the [Gemini API Additional Terms of Service](https://ai.google.dev/gemini-api/terms), when you use a **free-tier key**, Google may use requests and responses to improve its products, and human reviewers may read them after they are disconnected from your account and API key. With billing enabled on your Google project, Google does not use them for that purpose.

The side panel shows video thumbnails, which load from YouTube's image server (`i.ytimg.com`), as they would on YouTube itself.

GetPeek does not use analytics, tracking, advertising, or cookies, and does not sell or share any data.

GetPeek's use of this data complies with the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/), including the Limited Use requirements.

## What GetPeek stores, and where

Everything is stored locally in your browser's extension storage, on your device:

| Data | Purpose | Kept for |
| --- | --- | --- |
| Your Gemini API key and settings | To make requests and remember your choices | Until you change them or uninstall |
| Generated summaries | So repeat views are instant | 7 days |
| Side panel history (video link, title, summary) | To show briefs in the side panel | The most recent 50 |
| Daily request counts per model | To show your free-tier usage | Reset daily |

## How to delete your data

- **Summaries:** Options → **Clear Cache**
- **Side panel history:** the **Clear** button in the side panel, or remove entries one at a time
- **API key:** clear the field in Options and click **Save Settings**
- **Everything:** uninstall GetPeek. The browser deletes all of its stored data.

## Affiliation

GetPeek is an independent project. It is not affiliated with, endorsed by, or sponsored by YouTube or Google.

## Changes

If this policy changes, the updated version will be published here with a new date.

## Contact

Questions or concerns: open an issue at [github.com/Rohit-209/GetPeek/issues](https://github.com/Rohit-209/GetPeek/issues).
