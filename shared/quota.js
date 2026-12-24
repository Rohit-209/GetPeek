/**
 * GetPeek — Gemini quota helpers, shared by the service worker and options page.
 * Free-tier quotas are per model and reset at midnight Pacific time.
 *
 * Stored as chrome.storage.local `quota`:
 *   { day, used: {model: n}, limits: {model: n}, blocks: {model: {kind, until}} }
 * `limits` are learned from Gemini's 429 responses and kept across days.
 */

const PACIFIC_TZ = 'America/Los_Angeles';

function pacificDay(now = Date.now()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: PACIFIC_TZ }).format(now);
}

function nextPacificMidnight(now = Date.now()) {
  const parts = {};
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: PACIFIC_TZ, hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric'
  });
  for (const p of fmt.formatToParts(now)) parts[p.type] = Number(p.value);
  const sinceMidnight = ((parts.hour * 60 + parts.minute) * 60 + parts.second) * 1000 + (now % 1000);
  return now - sinceMidnight + 24 * 60 * 60 * 1000;
}

// Drops yesterday's counts and expired blocks.
function normalizeQuota(stored, now = Date.now()) {
  const day = pacificDay(now);
  const quota = {
    day,
    used: stored && stored.day === day ? { ...stored.used } : {},
    limits: { ...(stored && stored.limits) },
    blocks: {}
  };
  for (const [model, block] of Object.entries((stored && stored.blocks) || {})) {
    if (block.until > now) quota.blocks[model] = block;
  }
  return quota;
}

function formatWait(ms) {
  if (ms < 60000) return `${Math.max(1, Math.ceil(ms / 1000))}s`;
  const mins = Math.ceil(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}
