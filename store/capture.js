/**
 * Chrome Web Store screenshots: loads the extension into Chromium, drives it
 * on live YouTube and writes four framed 1280×800 JPEGs to ./screenshots.
 *
 *   GEMINI_API_KEY=... node capture.js   real summaries (~4 requests)
 *   node capture.js                      sample summaries, stamped DRAFT
 *
 * OUT_DIR overrides the output directory.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = process.env.OUT_DIR || path.join(__dirname, 'screenshots');
const KEY = process.env.GEMINI_API_KEY || '';
const MOCK = !KEY;

const SEARCH = 'https://www.youtube.com/results?search_query=how+transistors+work';
const PLAYLIST = 'https://www.youtube.com/playlist?list=UUHnyfMqiRRG1u-2MsSQLbXA';
const RAW = { width: 1200, height: 660 }; // screenshot area inside the frame
const SUMMARY_TIMEOUT = 150000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Used only without a key; every image is stamped DRAFT in that mode.
const SAMPLE = {
  summary: [
    'A transistor is a switch with no moving parts: a small current or voltage at one terminal controls a much larger one.',
    'Doped silicon forms P–N junctions, and the depletion region between them decides whether current can flow.',
    'The same device works as an on/off switch in logic or as an amplifier in analog circuits.'
  ],
  topics: [
    { name: 'How a transistor switches', depth: 'deep', context: 'Built up step by step with animations of electrons and holes.' },
    { name: 'NPN vs PNP', depth: 'moderate', context: 'Both types compared, with the current direction for each.' },
    { name: 'Amplification', depth: 'moderate', context: 'Shown with a simple circuit; no gain calculations.' },
    { name: 'Manufacturing', depth: 'shallow', context: 'A brief mention of how chips pack billions of them.' }
  ]
};

// The test copy opens the card's shadow root so Playwright can click its buttons;
// nothing else changes, so the UI renders exactly as shipped.
function prepareExtension() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'getpeek-shots-'));
  for (const f of ['manifest.json', 'background', 'content', 'options', 'sidepanel', 'icons', 'shared']) {
    fs.cpSync(path.join(ROOT, f), path.join(dir, f), { recursive: true });
  }
  const overlay = path.join(dir, 'content/overlay.js');
  fs.writeFileSync(overlay, fs.readFileSync(overlay, 'utf8').replace("mode: 'closed'", "mode: 'open'"));
  return dir;
}

async function launch(ext, apiKey) {
  const ctx = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    viewport: RAW,
    deviceScaleFactor: 2,
    colorScheme: 'dark',
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`]
  });
  const sw = ctx.serviceWorkers()[0] || (await ctx.waitForEvent('serviceworker'));
  await sleep(1000);
  // Close the Options tab the extension opens on first install.
  for (const p of ctx.pages()) if (p.url().startsWith('chrome-extension://')) await p.close();

  await sw.evaluate(async ({ apiKey, mock, sample }) => {
    if (mock) {
      self.fetch = async () => {
        await new Promise((r) => setTimeout(r, 2500));
        const body = { candidates: [{ content: { parts: [{ text: JSON.stringify(sample) }] } }] };
        return new Response(JSON.stringify(body), { status: 200 });
      };
    }
    await chrome.storage.local.set({ settings: apiKey ? { geminiApiKey: apiKey } : {} });
  }, { apiKey, mock: MOCK, sample: SAMPLE });

  return { ctx, sw, id: sw.url().split('/')[2] };
}

async function openYouTube(ctx, url, selector) {
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector(selector, { timeout: 60000 });
  await sleep(3500);
  return page;
}

// Scroll so an element sits just below YouTube's masthead.
async function scrollToTop(page, locator, offset = 90) {
  await locator.evaluate((el, off) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off), offset);
  await sleep(1200);
}

// Shift-hover a thumbnail to start a summary.
async function peek(page, thumb) {
  await thumb.scrollIntoViewIfNeeded();
  await page.evaluate(() => new Promise(requestAnimationFrame));
  const b = await thumb.boundingBox();
  await page.mouse.move(5, 5);
  await sleep(300);
  await page.keyboard.down('Shift');
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
  await page.keyboard.up('Shift');
  await page.locator('.getpeek-card').waitFor({ timeout: 5000 });
}

async function waitForSummary(page) {
  const done = page.locator('.getpeek-summary li, .getpeek-error').first();
  await done.waitFor({ timeout: SUMMARY_TIMEOUT });
  if (await page.locator('.getpeek-error').count()) {
    throw new Error('GetPeek error: ' + (await page.locator('.getpeek-error').textContent()).trim());
  }
}

async function compose(browser, { caption, shots, file }) {
  const imgs = shots
    .map((s) => `<img src="data:image/png;base64,${s.toString('base64')}">`)
    .join('');
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.setContent(`<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;1,9..144,300&family=Instrument+Sans:wght@500;600&display=swap" rel="stylesheet">
<style>
  body { margin: 0; width: 1280px; height: 800px; background: #14110d; overflow: hidden; }
  .cap { position: absolute; left: 40px; top: 36px; font: 300 40px/1.1 Fraunces, Georgia, serif;
         letter-spacing: -0.02em; color: #f1ece2; }
  .cap em { color: #fbbf4a; }
  .shot { position: absolute; left: 40px; top: 116px; width: 1200px; height: 660px; display: flex;
          gap: 1px; background: rgba(255, 240, 220, 0.12); border-radius: 14px; overflow: hidden;
          outline: 1px solid rgba(255, 240, 220, 0.1); }
  .shot img { height: 660px; display: block; }
  .draft { position: absolute; right: 40px; top: 44px; color: #f5a524; border: 1px solid rgba(245, 165, 36, 0.5);
           padding: 6px 10px; border-radius: 6px; font: 600 12px 'Instrument Sans', sans-serif;
           letter-spacing: 0.12em; text-transform: uppercase; }
</style></head><body>
<div class="cap">${caption}</div>
${MOCK ? '<div class="draft">Draft · sample summaries</div>' : ''}
<div class="shot">${imgs}</div>
</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  // JPEG: the store wants screenshots without an alpha channel.
  await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 92 });
  await page.close();
  console.log('wrote', path.join(OUT, file));
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ext = prepareExtension();
  console.log(MOCK ? 'No GEMINI_API_KEY: using sample summaries (DRAFT).' : 'Using real summaries.');

  const { ctx, sw, id } = await launch(ext, KEY || 'sample');
  const shots = {};

  // 1. Card next to a search result.
  {
    const page = await openYouTube(ctx, SEARCH, 'ytd-video-renderer ytd-thumbnail');
    // ytd-video-renderer is an organic result; ads use other elements.
    const result = page.locator('ytd-video-renderer').first();
    await scrollToTop(page, result);
    await peek(page, result.locator('ytd-thumbnail'));
    await page.locator('.getpeek-pin-btn').click();
    await waitForSummary(page);
    // The auto "added to side panel" notice appears if the summary took >10s; it's noise here.
    await page.evaluate(() => {
      document.getElementById('getpeek-overlay-host').shadowRoot
        .querySelector('.getpeek-bg-indicator')?.remove();
    });
    // The card scrolls; show the last bullets plus the depth labels, which the
    // top of a five-bullet summary pushes out of view.
    await page.evaluate(() => {
      const root = document.getElementById('getpeek-overlay-host').shadowRoot;
      const card = root.querySelector('.getpeek-card');
      const topics = root.querySelectorAll('.getpeek-section')[1];
      if (topics) {
        card.scrollTop += topics.getBoundingClientRect().top - card.getBoundingClientRect().top - 170;
      }
    });
    await sleep(300);
    const card = await page.locator('.getpeek-card').boundingBox();
    await page.mouse.move(card.x + card.width - 24, card.y + card.height - 16);
    await sleep(800);
    shots.card = await page.screenshot();
    await page.keyboard.press('Escape');
    await page.close();
  }

  // 2. Peek button on a playlist (same layout as Watch Later).
  {
    const page = await openYouTube(ctx, PLAYLIST, 'yt-lockup-view-model');
    const thumb = page.locator('yt-item-section-renderer yt-lockup-view-model a[href*="/watch"]:has(img)').nth(1);
    await thumb.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -120));
    await sleep(800);
    const b = await thumb.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
    const btn = page.locator('.getpeek-peek-btn');
    await btn.waitFor({ timeout: 5000 });
    const bb = await btn.boundingBox();
    await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 3 });
    await sleep(800);
    shots.peek = await page.screenshot();
    await page.close();
  }

  // 3. Side panel filling in while browsing: send three results to the background.
  {
    const page = await openYouTube(ctx, SEARCH, 'ytd-video-renderer ytd-thumbnail');
    const thumbs = page.locator('ytd-video-renderer ytd-thumbnail');
    for (let i = 1; i <= 3; i++) {
      await peek(page, thumbs.nth(i));
      const bg = page.locator('.getpeek-bg-btn');
      if (await bg.isVisible()) await bg.click();
      await page.keyboard.press('Escape');
      await sleep(500);
    }
    const deadline = Date.now() + SUMMARY_TIMEOUT;
    for (;;) {
      const statuses = await sw.evaluate(() =>
        chrome.storage.local.get('history').then(({ history = [] }) => history.map((h) => h.status)));
      if (statuses.length && !statuses.includes('loading')) {
        if (statuses.includes('error')) throw new Error('A background summary failed: ' + statuses.join(', '));
        break;
      }
      if (Date.now() > deadline) throw new Error('Timed out waiting for background summaries');
      await sleep(2000);
    }
    await page.mouse.move(5, 5);
    await page.setViewportSize({ width: 779, height: 660 });
    await sleep(1000);
    // Small offset so nothing above the first result (often an ad) peeks out.
    await scrollToTop(page, page.locator('ytd-video-renderer').first(), 64);
    const left = await page.screenshot();
    const panel = await ctx.newPage();
    await panel.setViewportSize({ width: 420, height: 660 });
    await panel.goto(`chrome-extension://${id}/sidepanel/sidepanel.html`);
    await panel.waitForSelector('.sp-card');
    await panel.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    await sleep(500);
    shots.panel = [left, await panel.screenshot()];
    await page.close();
    await panel.close();
  }
  await ctx.close();

  // 4. First-run settings, in a fresh profile with no key.
  {
    const { ctx: fresh, id: freshId } = await launch(ext, '');
    const page = await fresh.newPage();
    await page.goto(`chrome-extension://${freshId}/options/options.html`);
    await page.waitForSelector('#setupCard:not([hidden])');
    await page.evaluate(() => document.activeElement.blur());
    await sleep(500);
    shots.options = await page.screenshot();
    await fresh.close();
  }

  const browser = await chromium.launch({ channel: 'chromium' });
  await compose(browser, { file: '1-card.jpg', shots: [shots.card],
    caption: 'See what a video covers <em>before you open it.</em>' });
  await compose(browser, { file: '2-peek.jpg', shots: [shots.peek],
    caption: 'Click <em>Peek</em> on any thumbnail, or hold Shift.' });
  await compose(browser, { file: '3-side-panel.jpg', shots: shots.panel,
    caption: 'Long video? It finishes in the <em>side panel</em> while you browse.' });
  await compose(browser, { file: '4-setup.jpg', shots: [shots.options],
    caption: 'Free, with your own API key. <em>Two-minute setup.</em>' });
  await browser.close();
  fs.rmSync(ext, { recursive: true, force: true });
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
