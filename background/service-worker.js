/**
 * GetPeek — Background Service Worker
 * Sends YouTube URLs to Gemini for video summarization, with caching.
 */

importScripts('../shared/quota.js');

const DEBUG = false;
const log = (...args) => { if (DEBUG) console.log('[GetPeek]', ...args); };
const warn = (...args) => { if (DEBUG) console.warn('[GetPeek]', ...args); };

log('Service worker starting...');

async function getPanelMode() {
  const { settings } = await chrome.storage.local.get('settings');
  return (settings && settings.panelMode) || 'sidepanel';
}

async function openPanelAsPopup() {
  log('Opening panel as popup window');
  const REQ_WIDTH = 440;
  const REQ_HEIGHT = 720;
  const win = await chrome.windows.create({
    url: chrome.runtime.getURL('sidepanel/sidepanel.html'),
    type: 'popup',
    state: 'normal',
    width: REQ_WIDTH,
    height: REQ_HEIGHT,
    top: 80,
    left: 100,
    focused: true
  });
  log('Popup window created:', win?.id, win?.width + 'x' + win?.height, 'state=' + win?.state);
  // Arc ignores type:'popup' + sizing and opens a full window. Detect that and
  // fall back to a tab in the current window (Arc handles tabs cleanly).
  const ignoredSizing = win && (
    win.state === 'fullscreen' ||
    win.state === 'maximized' ||
    (typeof win.width === 'number' && win.width > REQ_WIDTH * 1.5)
  );
  if (ignoredSizing) {
    warn('Browser ignored popup sizing — falling back to tab');
    chrome.windows.remove(win.id).catch(err => warn('could not close oversized popup:', err));
    return openPanelAsTab();
  }
  return win;
}

async function openPanelAsTab() {
  log('Opening panel as tab');
  return chrome.tabs.create({ url: chrome.runtime.getURL('sidepanel/sidepanel.html') });
}

// Cached so openPanel can act synchronously: chrome.sidePanel.open() only works
// inside the user's click, and awaiting a storage read first loses that, which
// made every icon click fall back to a (sometimes full-screen) window.
let panelMode = 'sidepanel';

function openPanel(tab) {
  log('Open panel requested, mode =', panelMode);

  if (panelMode === 'popup') {
    return openPanelAsPopup().catch(err => {
      warn('popup failed, falling back to tab:', err);
      return openPanelAsTab();
    });
  }

  if (panelMode === 'tab') {
    return openPanelAsTab().catch(err => warn('tab open failed:', err));
  }

  if (!chrome.sidePanel?.open || tab?.windowId == null) {
    return openPanelAsPopup().catch(() => openPanelAsTab());
  }
  return chrome.sidePanel.open({ windowId: tab.windowId })
    .then(() => log('sidePanel.open resolved'))
    .catch(err => {
      warn('sidePanel.open failed, falling back to popup:', err);
      return openPanelAsPopup().catch(() => openPanelAsTab());
    });
}

// In side-panel mode Chrome opens the panel itself on icon click (the most
// reliable path). Popup/tab modes turn that off so action.onClicked fires and
// openPanel decides; that's also the setting for Arc, which swallows the
// click when Chrome's own behavior is on.
function applyPanelBehavior() {
  chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: panelMode === 'sidepanel' })
    .then(() => log('openPanelOnActionClick =', panelMode === 'sidepanel'))
    .catch(err => warn('setPanelBehavior failed:', err));
}

getPanelMode().then(mode => {
  panelMode = mode;
  applyPanelBehavior();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.settings) return;
  const mode = changes.settings.newValue?.panelMode || 'sidepanel';
  if (mode === panelMode) return;
  panelMode = mode;
  applyPanelBehavior();
});

// Fires only in popup/tab modes (see applyPanelBehavior).
chrome.action.onClicked.addListener((tab) => {
  log('action.onClicked fired');
  openPanel(tab);
});

chrome.runtime.onInstalled.addListener((details) => {
  // First install: land on settings so the user can add their API key.
  if (details.reason === 'install') chrome.runtime.openOptionsPage();
  try {
    chrome.contextMenus.create({
      id: 'getpeek-open-panel',
      title: 'Open GetPeek panel',
      contexts: ['action']
    });
  } catch (err) {
    warn('contextMenus.create failed:', err);
  }
});

if (chrome.contextMenus) {
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'getpeek-open-panel') openPanel(tab);
  });
}

// ============================================================
// UTILITIES
// ============================================================

function fetchWithTimeout(url, options = {}, timeout = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
}

// ============================================================
// CACHE
// ============================================================

const CACHE_PREFIX = 'cache_';
const DEFAULT_CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days
// Bump whenever SUMMARY_PROMPT or SUMMARY_SCHEMA changes, so summaries made
// with the old prompt aren't served from cache for up to a week.
const SUMMARY_VERSION = 4;

async function getSettings() {
  const result = await chrome.storage.local.get('settings');
  return result.settings || {};
}

async function getCachedSummary(videoId) {
  const key = CACHE_PREFIX + videoId;
  const result = await chrome.storage.local.get(key);
  const entry = result[key];
  if (!entry) return null;

  const settings = await getSettings();
  const maxAge = settings.cacheMaxAge || DEFAULT_CACHE_MAX_AGE;
  if (entry.v !== SUMMARY_VERSION || Date.now() - entry.cachedAt > maxAge) {
    await chrome.storage.local.remove(key);
    return null;
  }
  return entry.data;
}

async function setCachedSummary(videoId, data) {
  const key = CACHE_PREFIX + videoId;
  await chrome.storage.local.set({
    [key]: { data, cachedAt: Date.now(), v: SUMMARY_VERSION }
  });
}

// ============================================================
// QUOTA (helpers in shared/quota.js)
// ============================================================

async function readQuota() {
  const { quota } = await chrome.storage.local.get('quota');
  return normalizeQuota(quota);
}

function updateQuota(mutate) {
  return serialized(async () => {
    const quota = await readQuota();
    mutate(quota);
    await chrome.storage.local.set({ quota });
    return quota;
  });
}

function countRequest(model) {
  return updateQuota(q => { q.used[model] = (q.used[model] || 0) + 1; });
}

// Pull the useful bits out of a Gemini 429 body. Any of them may be absent.
function parseRateLimit(errBody) {
  let details = [];
  try { details = JSON.parse(errBody)?.error?.details || []; } catch {}
  const violation = details.find(d => String(d['@type']).endsWith('QuotaFailure'))?.violations?.[0];
  const retryDelay = details.find(d => String(d['@type']).endsWith('RetryInfo'))?.retryDelay;
  const limit = violation?.quotaValue != null ? Number(violation.quotaValue) : null;
  return {
    daily: /PerDay/i.test(violation?.quotaId || ''),
    limit: Number.isFinite(limit) ? limit : null,
    retryMs: retryDelay ? Math.ceil(parseFloat(retryDelay) * 1000) : null
  };
}

// An error the user resolves in Options; the card offers an "Open settings" button.
function settingsError(message) {
  const err = new Error(message);
  err.fix = 'settings';
  return err;
}

// Remember a 429 so further hovers fail fast instead of spending requests.
// Returns the Error to throw.
async function recordRateLimit(model, errBody) {
  const { daily, limit, retryMs } = parseRateLimit(errBody);
  const now = Date.now();
  const block = daily
    ? { kind: 'day', until: nextPacificMidnight(now) }
    : { kind: 'minute', until: now + (retryMs || 60000) };
  await updateQuota(q => {
    q.blocks[model] = block;
    if (daily && limit != null) q.limits[model] = limit;
  });
  return blockedError(model, block, limit);
}

// Daily blocks are fixable by switching model, so they point to settings.
function blockedError(model, block, limit) {
  const wait = formatWait(block.until - Date.now());
  if (block.kind === 'day') {
    if (limit === 0) {
      return settingsError(`${model} isn't available on your Gemini free tier. Pick another model in GetPeek settings.`);
    }
    const cap = limit ? ` (${limit}/day)` : '';
    return settingsError(`Daily Gemini quota for ${model} is used up${cap}. Resets in ${wait}, or pick another model in GetPeek settings.`);
  }
  return new Error(`Gemini rate limit hit. Try again in ${wait}.`);
}

async function clearCache() {
  const all = await chrome.storage.local.get(null);
  const cacheKeys = Object.keys(all).filter(k => k.startsWith(CACHE_PREFIX));
  if (cacheKeys.length > 0) {
    await chrome.storage.local.remove(cacheKeys);
  }
  return cacheKeys.length;
}

// ============================================================
// SIDE PANEL HISTORY + BADGE
// ============================================================

const HISTORY_LIMIT = 50;
const enrolled = new Map();

// History and badge are read-modify-write on storage; run every mutation
// through one queue so concurrent completions can't overwrite each other.
let storageQueue = Promise.resolve();
function serialized(fn) {
  const run = storageQueue.then(fn);
  storageQueue = run.catch(() => {});
  return run;
}

async function getHistory() {
  const { history } = await chrome.storage.local.get('history');
  return Array.isArray(history) ? history : [];
}

async function saveHistory(history) {
  while (history.length > HISTORY_LIMIT) history.pop();
  await chrome.storage.local.set({ history });
  broadcastHistory(history);
  return history;
}

function upsertHistory(entry) {
  return serialized(async () => {
    const history = await getHistory();
    const idx = history.findIndex(h => h.videoId === entry.videoId);
    if (idx >= 0) {
      history[idx] = { ...history[idx], ...entry };
    } else {
      history.unshift(entry);
    }
    return saveHistory(history);
  });
}

function clearHistory() {
  return serialized(() => saveHistory([]));
}

function deleteHistoryEntry(videoId) {
  // Forget the enrollment too, or an in-flight summary would re-add it.
  enrolled.delete(videoId);
  return serialized(async () => {
    const history = await getHistory();
    return saveHistory(history.filter(h => h.videoId !== videoId));
  });
}

// Nothing is in flight when the worker (re)starts, so any 'loading' entry was
// orphaned by a previous worker being terminated mid-request.
serialized(async () => {
  const history = await getHistory();
  const orphans = history.filter(h => h.status === 'loading');
  if (orphans.length === 0) return;
  for (const h of orphans) {
    h.status = 'error';
    h.error = 'Interrupted before finishing. Hover the video again to retry.';
    h.completedAt = Date.now();
  }
  await saveHistory(history);
});

function broadcastHistory(history) {
  chrome.runtime.sendMessage({ type: 'HISTORY_UPDATED', history }).catch(() => {});
}

// Unseen count lives in session storage so it survives worker restarts.
function bumpBadge() {
  return serialized(async () => {
    const { unseen = 0 } = await chrome.storage.session.get('unseen');
    await chrome.storage.session.set({ unseen: unseen + 1 });
    chrome.action.setBadgeText({ text: String(unseen + 1) }).catch(() => {});
    chrome.action.setBadgeBackgroundColor({ color: '#f5a524' }).catch(() => {});
    chrome.action.setBadgeTextColor?.({ color: '#14110d' }).catch(() => {});
  });
}

async function markCompleted(videoId, data, title) {
  await upsertHistory({
    videoId,
    title,
    status: 'done',
    data,
    completedAt: Date.now()
  });
  await bumpBadge();
}

async function markError(videoId, error, title) {
  await upsertHistory({
    videoId,
    title,
    status: 'error',
    error,
    completedAt: Date.now()
  });
}

async function markLoading(videoId, title) {
  await upsertHistory({
    videoId,
    title,
    status: 'loading',
    startedAt: Date.now()
  });
}

function resetBadge() {
  return serialized(async () => {
    await chrome.storage.session.set({ unseen: 0 });
    chrome.action.setBadgeText({ text: '' }).catch(() => {});
  });
}

// ============================================================
// GEMINI API
// ============================================================

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_MODEL = 'gemini-2.5-flash-lite';
const SUMMARIZE_DEADLINE_MS = 150000; // content.js REQUEST_TIMEOUT must exceed this

const SUMMARY_PROMPT = `You are a YouTube video summarizer. Watch the provided video and produce a structured JSON response.

Rules:
- Summaries must be factual and based only on the video content
- Each bullet should be one clear, complete sentence
- Topics should be distinct (not overlapping)
- Depth ratings reflect how thoroughly the video covers each topic
- "shallow" = briefly mentioned or surface-level overview
- "moderate" = explained with some detail and examples
- "deep" = thoroughly explored with in-depth analysis, examples, or evidence

Fields:
- summary: the key points of the video, one sentence each
- topics[].name: a short topic name
- topics[].depth: how thoroughly the video covers it
- topics[].context: one sentence explaining what the video covers about this topic: the specific points, examples, evidence or demonstrations it uses. The depth is already shown as a separate label, so don't restate it (avoid words like "deeply", "moderately", "briefly" or "thoroughly")

Produce 3-5 summary bullets and 3-8 topics.`;

// Enforced by Gemini's structured output — guarantees shape and the depth enum.
const SUMMARY_SCHEMA = {
  type: 'OBJECT',
  properties: {
    summary: { type: 'ARRAY', items: { type: 'STRING' } },
    topics: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          depth: { type: 'STRING', enum: ['shallow', 'moderate', 'deep'] },
          context: { type: 'STRING' }
        },
        required: ['name', 'depth', 'context'],
        propertyOrdering: ['name', 'depth', 'context']
      }
    }
  },
  required: ['summary', 'topics'],
  propertyOrdering: ['summary', 'topics']
};

// 2.5-series models take a token budget (0 = off); Gemini 3+ replaced budgets
// with levels, and sending both is an error. Thinking tokens count against
// maxOutputTokens, so newer models get more headroom.
function thinkingSettingsFor(model) {
  if (/^gemini-2\./.test(model)) {
    return { maxOutputTokens: 4096, thinkingConfig: { thinkingBudget: 0 } };
  }
  return { maxOutputTokens: 8192, thinkingConfig: { thinkingLevel: 'low' } };
}

function geminiErrorMessage(errBody) {
  try {
    const msg = JSON.parse(errBody)?.error?.message || '';
    return msg.length > 160 ? msg.slice(0, 157) + '…' : msg;
  } catch {
    return '';
  }
}

async function summarizeWithGemini(videoId, apiKey, modelName) {
  const url = `${GEMINI_BASE_URL}/${modelName}:generateContent`;
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

  const body = {
    contents: [{
      parts: [
        {
          fileData: { fileUri: videoUrl },
          videoMetadata: { fps: 0.5 }
        },
        { text: SUMMARY_PROMPT }
      ]
    }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: SUMMARY_SCHEMA,
      temperature: 0.3,
      mediaResolution: 'MEDIA_RESOLUTION_LOW',
      ...thinkingSettingsFor(modelName)
    }
  };

  log('Calling Gemini', modelName, '...');
  const RETRY_DELAYS_MS = [1000, 3000];
  // Total budget across attempts; the content script waits slightly longer.
  const deadline = Date.now() + SUMMARIZE_DEADLINE_MS;
  let response;
  for (let attempt = 0; ; attempt++) {
    try {
      response = await fetchWithTimeout(url, {
        method: 'POST',
        // Header rather than ?key= so the key stays out of URLs and logs.
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(body)
      }, Math.min(120000, deadline - Date.now()));
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Video took too long to process. Try a shorter video.');
      }
      throw err;
    }
    if (response.ok) break;
    // Retry transient server errors (overloaded / unavailable / gateway).
    // Only retry if a fresh attempt still has a realistic amount of time left.
    if ([500, 502, 503, 504].includes(response.status) && attempt < RETRY_DELAYS_MS.length &&
        deadline - Date.now() - RETRY_DELAYS_MS[attempt] > 30000) {
      warn('Gemini', response.status, '— retrying in', RETRY_DELAYS_MS[attempt], 'ms');
      await new Promise(r => setTimeout(r, RETRY_DELAYS_MS[attempt]));
      continue;
    }
    break;
  }

  if (!response.ok) {
    const status = response.status;
    const errBody = await response.text().catch(() => '');
    console.error('[GetPeek] Gemini HTTP error:', status, errBody.slice(0, 500));
    // Gemini reports a bad key as 400 API_KEY_INVALID, not 401.
    if (status === 401 || status === 403 || /API_KEY_INVALID|API key not valid/.test(errBody)) {
      throw settingsError('Invalid API key. Check your Gemini API key in GetPeek settings.');
    }
    if (status === 429) {
      throw await recordRateLimit(modelName, errBody);
    }
    if (status === 404) {
      throw settingsError(`Model ${modelName} isn't available anymore. Pick another model in GetPeek settings.`);
    }
    if (status === 400) {
      const detail = geminiErrorMessage(errBody);
      throw new Error('Gemini rejected this video. It may be private, restricted, or unsupported.' +
        (detail ? ` (${detail})` : ''));
    }
    if ([500, 502, 503, 504].includes(status)) {
      throw new Error('Gemini is overloaded. Try again in a moment.');
    }
    throw new Error(`Gemini API error (${status}).`);
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    console.error('[GetPeek] Gemini empty response:', JSON.stringify(result).slice(0, 500));
    throw new Error('Gemini returned an empty response.');
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    const finishReason = result?.candidates?.[0]?.finishReason;
    console.error('[GetPeek] JSON parse failed. finishReason:', finishReason, 'tail:', text.slice(-200));
    if (finishReason === 'MAX_TOKENS') {
      throw new Error('Summary too long for token limit. Try again.');
    }
    throw new Error('Gemini returned malformed JSON.');
  }
  if (!Array.isArray(parsed.summary) || !Array.isArray(parsed.topics)) {
    throw new Error('Gemini returned an unexpected format.');
  }

  log('Summary ready:', parsed.summary.length, 'points,', parsed.topics.length, 'topics');
  return parsed;
}

// ============================================================
// MESSAGE HANDLER
// ============================================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  log('Message:', message.type);

  if (message.type === 'SUMMARIZE') {
    handleSummarize(message).then(sendResponse);
    return true;
  }

  if (message.type === 'ENROLL_HISTORY') {
    handleEnroll(message)
      .then(sendResponse)
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (message.type === 'OPEN_OPTIONS') {
    chrome.runtime.openOptionsPage();
    sendResponse({ ok: true });
    return false;
  }

  if (message.type === 'DELETE_HISTORY') {
    deleteHistoryEntry(message.videoId)
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (message.type === 'CLEAR_HISTORY') {
    clearHistory()
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (message.type === 'GET_HISTORY') {
    getHistory().then(sendResponse);
    return true;
  }

  if (message.type === 'RESET_BADGE') {
    resetBadge();
    sendResponse({ ok: true });
    return false;
  }

  if (message.type === 'CLEAR_CACHE') {
    clearCache().then(count => sendResponse({ cleared: count })).catch(() => sendResponse({ cleared: 0 }));
    return true;
  }
});

// videoId -> Promise<{data}|{error}>. Dedupes concurrent requests across tabs
// and tells handleEnroll whether a result is still coming.
const inflight = new Map();

// A pending fetch alone doesn't keep an MV3 worker alive; ping an extension
// API while summaries are running so Chrome doesn't terminate us mid-request.
let keepAliveTimer = null;
function updateKeepAlive() {
  if (inflight.size > 0 && !keepAliveTimer) {
    keepAliveTimer = setInterval(() => chrome.runtime.getPlatformInfo(), 20000);
  } else if (inflight.size === 0 && keepAliveTimer) {
    clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

function handleSummarize({ videoId, title }) {
  if (!inflight.has(videoId)) {
    inflight.set(videoId, runSummarize(videoId, title));
    updateKeepAlive();
  }
  return inflight.get(videoId);
}

async function runSummarize(videoId, title) {
  let result;
  try {
    result = await produceSummary(videoId);
  } catch (err) {
    console.error('[GetPeek] Error:', err);
    result = { error: err.message || 'Something went wrong.', fix: err.fix };
  }

  // Clear inflight and check enrollment in the same synchronous step: an
  // ENROLL that sees no inflight entry falls back to the cache instead.
  inflight.delete(videoId);
  updateKeepAlive();
  if (enrolled.has(videoId)) {
    const t = enrolled.get(videoId) || title;
    enrolled.delete(videoId);
    if (result.error) await markError(videoId, result.error, t);
    else await markCompleted(videoId, result.data, t);
  }
  return result;
}

async function handleEnroll({ videoId, title }) {
  if (inflight.has(videoId)) {
    enrolled.set(videoId, title || '');
    await markLoading(videoId, title);
    return { ok: true };
  }
  // Already finished (or cached) — record it as done rather than leaving a
  // 'loading' entry that nothing will ever complete.
  const cached = await getCachedSummary(videoId);
  if (cached) {
    await markCompleted(videoId, cached, title);
    return { ok: true };
  }
  return { ok: false };
}

async function produceSummary(videoId) {
  const cached = await getCachedSummary(videoId);
  if (cached) {
    log('Cache hit:', videoId);
    return { data: cached };
  }

  const settings = await getSettings();
  if (!settings.geminiApiKey) {
    return { error: 'Add a free Gemini API key to start summarizing.', fix: 'settings' };
  }

  const model = settings.model || DEFAULT_MODEL;
  const quota = await readQuota();
  const block = quota.blocks[model];
  if (block) {
    const err = blockedError(model, block, quota.limits[model]);
    return { error: err.message, fix: err.fix };
  }
  await countRequest(model);

  log('Summarizing video:', videoId);

  const parsed = await summarizeWithGemini(videoId, settings.geminiApiKey, model);
  await setCachedSummary(videoId, parsed);
  return { data: parsed };
}

log('Service worker ready.');
