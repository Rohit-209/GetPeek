/**
 * GetPeek — Options Page
 * Quota helpers (pacificDay, nextPacificMidnight, normalizeQuota, formatWait)
 * come from shared/quota.js.
 */

const apiKeyInput = document.getElementById('apiKey');
const toggleKeyBtn = document.getElementById('toggleKey');
const modelSelect = document.getElementById('model');
const modelHint = document.getElementById('modelHint');
const panelModeSelect = document.getElementById('panelMode');
const autoHoverToggle = document.getElementById('autoHover');
const saveBtn = document.getElementById('saveBtn');
const openPanelBtn = document.getElementById('openPanelBtn');
const saveStatus = document.getElementById('saveStatus');
const clearCacheBtn = document.getElementById('clearCacheBtn');
const cacheStatus = document.getElementById('cacheStatus');
const requestCount = document.getElementById('requestCount');
const limitValue = document.getElementById('limitValue');
const cacheCount = document.getElementById('cacheCount');
const quotaBarWrap = document.getElementById('quotaBarWrap');
const quotaBar = document.getElementById('quotaBar');
const quotaText = document.getElementById('quotaText');
const quotaBlock = document.getElementById('quotaBlock');
const setupCard = document.getElementById('setupCard');

const DEFAULT_MODEL = 'gemini-2.5-flash-lite'; // keep in sync with service-worker.js
const MODELS_URL = 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000';
const DEFAULT_MODEL_HINT = modelHint.textContent;

// Shown until (or if) the live list can't be fetched.
const FALLBACK_MODELS = [
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite' },
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' }
];
// Models that can't summarize a video into text.
const MODEL_EXCLUDE = /(tts|image|embedding|live|audio|computer-use|robotics|aqa|learnlm|-exp)/;

let savedModel = DEFAULT_MODEL;
let availableModels = null; // null until fetched

// ============================================================
// MODELS
// ============================================================

async function fetchModels(apiKey) {
  const res = await fetch(MODELS_URL, { headers: { 'x-goog-api-key': apiKey } });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const { models = [] } = await res.json();
  return models
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => {
      const id = m.name.replace(/^models\//, '');
      return { id, label: m.displayName || id };
    })
    .filter(m => m.id.startsWith('gemini-') && !MODEL_EXCLUDE.test(m.id))
    // Newest versions first (numeric so 2.10 sorts after 2.5).
    .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }));
}

function renderModelOptions() {
  const list = availableModels || FALLBACK_MODELS;
  const selected = modelSelect.value || savedModel;
  const missing = !list.some(m => m.id === selected);
  modelSelect.innerHTML = '';
  if (missing) {
    modelSelect.add(new Option(`${selected} (not offered for this key)`, selected));
  }
  for (const m of list) {
    const label = /flash-lite/.test(m.id) ? `${m.label} — fastest` : m.label;
    modelSelect.add(new Option(label, m.id));
  }
  modelSelect.value = selected;

  if (availableModels && missing) {
    setHint(modelHint, `${selected} isn't available to your key anymore — pick another model and save.`, 'warn');
  } else {
    setHint(modelHint, DEFAULT_MODEL_HINT);
  }
}

// Fetching the model list doubles as an API key check.
async function refreshModels(apiKey) {
  if (!apiKey) {
    availableModels = null;
    renderModelOptions();
    return { ok: false, reason: 'missing' };
  }
  try {
    availableModels = await fetchModels(apiKey);
    renderModelOptions();
    return { ok: true };
  } catch (err) {
    availableModels = null;
    renderModelOptions();
    const invalid = [400, 401, 403].includes(err.status);
    setHint(modelHint, invalid
      ? 'Gemini rejected this API key, so the model list could not be loaded.'
      : "Couldn't load the model list from Gemini, showing defaults.", invalid ? 'warn' : '');
    return { ok: false, reason: invalid ? 'invalid' : 'network' };
  }
}

// ============================================================
// QUOTA
// ============================================================

async function renderQuota() {
  const { quota: stored } = await chrome.storage.local.get('quota');
  const quota = normalizeQuota(stored);
  const model = modelSelect.value || savedModel;
  const used = quota.used[model] || 0;
  const limit = quota.limits[model];
  const block = quota.blocks[model];

  requestCount.textContent = used.toLocaleString();
  limitValue.textContent = limit != null ? limit.toLocaleString() : '—';

  quotaBarWrap.hidden = !limit;
  if (limit) {
    const pct = Math.min((used / limit) * 100, 100);
    quotaBar.style.width = `${pct}%`;
    quotaBar.className = 'progress-fill' + (pct >= 80 ? ' warning' : '');
  }

  const resetIn = formatWait(nextPacificMidnight() - Date.now());
  quotaText.textContent = limit
    ? `${used.toLocaleString()} of ${limit.toLocaleString()} requests used for ${model}. Resets in ${resetIn}.`
    : `${used.toLocaleString()} requests sent to ${model} today. Resets in ${resetIn}.`;

  quotaBlock.hidden = !block;
  if (block) {
    const wait = formatWait(block.until - Date.now());
    quotaBlock.textContent = block.kind === 'day'
      ? (limit === 0
        ? `${model} isn't available on your free tier. Pick another model.`
        : `Daily quota for ${model} is used up. Summaries resume in ${wait}, or switch models above.`)
      : `Rate limited by Gemini. Summaries resume in ${wait}.`;
  }
}

async function renderCacheCount() {
  const all = await chrome.storage.local.get(null);
  cacheCount.textContent = Object.keys(all).filter(k => k.startsWith('cache_')).length;
}

// ============================================================
// SETTINGS
// ============================================================

function setHint(el, text, tone = '') {
  el.textContent = text;
  el.classList.toggle('hint-warn', tone === 'warn');
}

function flashStatus(el, text, tone = 'success', ms = 2500) {
  el.textContent = text;
  el.className = `status ${tone}`;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => {
    el.textContent = '';
    el.className = 'status';
  }, ms);
}

async function loadSettings() {
  const { settings = {} } = await chrome.storage.local.get('settings');

  if (settings.geminiApiKey) apiKeyInput.value = settings.geminiApiKey;
  // First run: show the setup steps and put the cursor in the key field.
  setupCard.hidden = !!settings.geminiApiKey;
  if (!settings.geminiApiKey) apiKeyInput.focus();
  savedModel = settings.model || DEFAULT_MODEL;
  panelModeSelect.value = settings.panelMode || 'sidepanel';
  autoHoverToggle.checked = settings.autoHover === true;

  renderModelOptions();
  renderQuota();
  renderCacheCount();
  refreshModels(settings.geminiApiKey).then(renderQuota);
}

const EYE_SVG = toggleKeyBtn.innerHTML;
const EYE_OFF_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.16 3.19M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M14.12 14.12A3 3 0 1 1 9.88 9.88"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';

toggleKeyBtn.addEventListener('click', () => {
  const show = apiKeyInput.type === 'password';
  apiKeyInput.type = show ? 'text' : 'password';
  toggleKeyBtn.innerHTML = show ? EYE_OFF_SVG : EYE_SVG;
  toggleKeyBtn.title = show ? 'Hide key' : 'Show key';
  toggleKeyBtn.setAttribute('aria-label', toggleKeyBtn.title);
});

modelSelect.addEventListener('change', renderQuota);

saveBtn.addEventListener('click', async () => {
  const apiKey = apiKeyInput.value.trim();
  // Merge so settings without a field here (e.g. cacheMaxAge) survive a save.
  const { settings: existing = {} } = await chrome.storage.local.get('settings');
  const settings = {
    ...existing,
    geminiApiKey: apiKey,
    model: modelSelect.value,
    panelMode: panelModeSelect.value,
    autoHover: autoHoverToggle.checked
  };
  await chrome.storage.local.set({ settings });
  savedModel = settings.model;

  const check = await refreshModels(apiKey);
  if (check.reason === 'invalid') {
    flashStatus(saveStatus, 'Saved, but Gemini rejected this API key.', 'error', 5000);
  } else if (check.reason === 'missing') {
    flashStatus(saveStatus, 'Saved. Add an API key to start summarizing.', 'error', 5000);
  } else {
    flashStatus(saveStatus, check.ok ? 'Saved, key works!' : 'Saved!');
    if (check.ok) setupCard.hidden = true;
  }
  renderQuota();
});

// Looked up ahead of time: sidePanel.open() must run synchronously in the
// click, so there's no time to await the window id then.
let currentWindowId = null;
chrome.windows.getCurrent().then(w => { currentWindowId = w.id; }).catch(() => {});

function openPanelWindow() {
  return chrome.windows.create({
    url: chrome.runtime.getURL('sidepanel/sidepanel.html'),
    type: 'popup',
    width: 440,
    height: 720,
    focused: true
  }).catch(() => chrome.tabs.create({ url: chrome.runtime.getURL('sidepanel/sidepanel.html') }));
}

openPanelBtn.addEventListener('click', () => {
  const mode = panelModeSelect.value;
  if (mode === 'tab') {
    chrome.tabs.create({ url: chrome.runtime.getURL('sidepanel/sidepanel.html') });
    return;
  }
  if (mode === 'sidepanel' && chrome.sidePanel?.open && currentWindowId != null) {
    chrome.sidePanel.open({ windowId: currentWindowId }).catch(openPanelWindow);
    return;
  }
  openPanelWindow();
});

clearCacheBtn.addEventListener('click', async () => {
  const response = await chrome.runtime.sendMessage({ type: 'CLEAR_CACHE' });
  flashStatus(cacheStatus, `Cleared ${response.cleared} cached summaries.`, 'success', 3000);
  cacheCount.textContent = '0';
});

// Live-update as summaries run in other tabs, and keep the countdowns fresh.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.quota) renderQuota();
});
setInterval(renderQuota, 30000);

loadSettings();
