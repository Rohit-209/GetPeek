/**
 * GetPeek — Content Script (isolated world)
 * Detects hover on YouTube video thumbnails, extracts video ID,
 * and asks the service worker for an AI summary.
 */

// overlay.js is loaded before this file via manifest content_scripts

const HOVER_DELAY = 800;
const HIDE_DELAY = 200;
const BG_ENROLL_AFTER = 10000;
const REQUEST_TIMEOUT = 160000; // just above the worker's 150s summarize deadline

let hoverTimer = null;
let hideTimer = null;
let enrollTimer = null;

let currentVideoId = null;
let pendingVideoId = null;
let hovered = null; // { container, videoId } under the cursor, for Shift-to-peek
let autoHover = false;
let cardScrollY = 0; // page scroll position when the card opened
let currentTitle = '';
let isPinned = false;
let isEnrolled = false;
const inflight = new Map();

function scheduleHide() {
  if (isPinned) return;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    resetHoverState();
    hideOverlay();
  }, HIDE_DELAY);
}

function cancelHide() {
  clearTimeout(hideTimer);
}

function resetHoverState() {
  currentVideoId = null;
  currentTitle = '';
  isPinned = false;
  isEnrolled = false;
  clearTimeout(enrollTimer);
}

function togglePin() {
  isPinned = !isPinned;
  updatePinButton(isPinned);
  if (!isPinned) scheduleHide();
}

function dismissCardImmediate() {
  cancelHide();
  resetHoverState();
  hideOverlay();
}

function extractVideoId(element) {
  const anchor = element.closest('a[href]') || element.querySelector('a[href]');
  if (!anchor) return null;

  const href = anchor.getAttribute('href');
  if (!href) return null;

  const watchMatch = href.match(/\/watch\?v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];

  const shortsMatch = href.match(/\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch) return shortsMatch[1];

  return null;
}

function extractTitle(container) {
  const titleEl =
    container.querySelector('#video-title') ||
    container.querySelector('a#video-title-link') ||
    container.querySelector('h3 a');
  if (titleEl) {
    const t = (titleEl.getAttribute('title') || titleEl.textContent || '').trim();
    if (t) return t;
  }
  const anchor = container.querySelector('a#video-title-link, a#thumbnail, a[href*="/watch?v="]');
  if (anchor) {
    const t = (anchor.getAttribute('title') || anchor.getAttribute('aria-label') || '').trim();
    if (t) return t;
  }
  return '';
}

function findThumbnailContainer(target) {
  // Outermost tile wrappers first, so the container includes the title row.
  // yt-lockup-view-model / ytm-shorts-lockup-view-model are YouTube's newer
  // tiles (watch-page sidebar, playlists incl. Watch Later, Shorts shelves).
  const selectors = [
    'ytd-rich-item-renderer',
    'ytd-rich-grid-media',
    'ytd-compact-video-renderer',
    'ytd-video-renderer',
    'ytd-playlist-video-renderer',
    'yt-lockup-view-model',
    'ytm-shorts-lockup-view-model',
    'ytd-playlist-thumbnail',
    'ytd-thumbnail'
  ];

  for (const sel of selectors) {
    const container = target.closest(sel);
    if (container) return container;
  }
  return null;
}

function startPeek(container, videoId) {
  // Moving onto the Peek button counts as leaving the thumbnail and schedules
  // a hide; don't let that close the card we're about to open.
  cancelHide();
  clearTimeout(hoverTimer);
  pendingVideoId = null;
  hidePeekButton();
  currentVideoId = videoId;
  cardScrollY = window.scrollY;
  currentTitle = extractTitle(container);
  isPinned = false;
  isEnrolled = false;
  clearTimeout(enrollTimer);

  enrollTimer = setTimeout(() => {
    if (currentVideoId === videoId) enrollInBackground(videoId, currentTitle);
  }, BG_ENROLL_AFTER);

  // Anchor to the thumbnail image, not the tile: in search results the tile is
  // a full-width row, which pushed the card over the title text.
  requestSummary(videoId, peekAnchor(container));
}

function onThumbnailEnter(event) {
  const container = findThumbnailContainer(event.target);
  if (!container) return;

  const videoId = extractVideoId(container);
  if (!videoId) return;

  hovered = { container, videoId };

  if (videoId === currentVideoId) {
    cancelHide();
    return;
  }

  // Manual mode: Shift-hover peeks immediately, otherwise offer the button.
  if (!autoHover) {
    if (event.shiftKey) startPeek(container, videoId);
    else showPeekButton(peekAnchor(container), { container, videoId });
    return;
  }

  // mouseover fires for every child element; don't restart the delay while
  // still inside the same thumbnail.
  if (videoId === pendingVideoId) return;

  clearTimeout(hoverTimer);
  pendingVideoId = videoId;
  hoverTimer = setTimeout(() => startPeek(container, videoId), HOVER_DELAY);
}

// YouTube's inline preview player is laid over the hovered thumbnail but lives
// outside its container in the DOM. Treat it as part of that thumbnail.
const PREVIEW_SELECTOR = 'ytd-video-preview, #video-preview';

function isInPreview(el) {
  return !!(el && el.closest && el.closest(PREVIEW_SELECTOR));
}

function onThumbnailLeave(event) {
  const container = findThumbnailContainer(event.target);
  const fromPreview = isInPreview(event.target);
  if (!container && !fromPreview) return;

  const related = event.relatedTarget;
  if (related && (
    (container && container.contains(related)) ||
    isInPreview(related) ||
    (fromPreview && hovered && hovered.container.contains(related))
  )) return;

  hovered = null;
  clearTimeout(hoverTimer);
  pendingVideoId = null;
  schedulePeekButtonHide();
  scheduleHide();
}

// The thumbnail image itself, so the Peek button sits on the picture rather
// than on the whole tile (which includes title and channel rows).
function peekAnchor(container) {
  const thumb = container.matches('ytd-thumbnail')
    ? container
    : container.querySelector('ytd-thumbnail, yt-thumbnail-view-model, a#thumbnail');
  return thumb && thumb.getBoundingClientRect().width > 0 ? thumb : container;
}

function onKeyDown(event) {
  if (event.key === 'Escape' && currentVideoId) {
    dismissCardImmediate();
    return;
  }
  if (autoHover || event.key !== 'Shift' || event.repeat) return;
  // Don't fire while the user is typing (e.g. capitals in the search box).
  const t = event.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  const target = hovered || peekButtonTarget();
  if (target && target.videoId !== currentVideoId) startPeek(target.container, target.videoId);
}

// The card is fixed-positioned, so once the page scrolls it no longer sits next
// to its thumbnail. Close it unless pinned; ignore tiny jitter.
function onPageScroll() {
  if (!currentVideoId || isPinned) return;
  if (Math.abs(window.scrollY - cardScrollY) > 40) dismissCardImmediate();
}

function handlePeekButtonClick(target) {
  if (target) startPeek(target.container, target.videoId);
}

function enrollInBackground(videoId, title) {
  if (isEnrolled) return;
  isEnrolled = true;
  chrome.runtime.sendMessage({ type: 'ENROLL_HISTORY', videoId, title }).catch(() => {});
  showBackgroundIndicator();
}

function handleBackgroundButtonClick() {
  if (!currentVideoId) return;
  enrollInBackground(currentVideoId, currentTitle);
  dismissCardImmediate();
}

async function requestSummary(videoId, anchorElement) {
  showOverlay(anchorElement, { loading: true, videoId, showBgButton: true });

  try {
    let pending = inflight.get(videoId);
    if (!pending) {
      pending = Promise.race([
        chrome.runtime.sendMessage({ type: 'SUMMARIZE', videoId, title: currentTitle }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), REQUEST_TIMEOUT))
      ]).finally(() => inflight.delete(videoId));
      inflight.set(videoId, pending);
    }
    const response = await pending;

    if (currentVideoId !== videoId) return;
    // Result is on screen — auto-enrolling now would only add a duplicate.
    clearTimeout(enrollTimer);

    if (!response) {
      updateOverlay({ error: 'No response from service worker.', videoId });
    } else if (response.error) {
      updateOverlay({ error: response.error, fix: response.fix, videoId });
    } else {
      updateOverlay({ data: response.data, videoId, showBgButton: false });
    }
  } catch (err) {
    if (currentVideoId === videoId) {
      const msg = err.message === 'timeout'
        ? 'Request timed out. Try again.'
        : 'Failed to get summary. Please try again.';
      updateOverlay({ error: msg, videoId });
    }
  }
}

function init() {
  createOverlay();
  document.addEventListener('mouseover', onThumbnailEnter, true);
  document.addEventListener('mouseout', onThumbnailLeave, true);
  document.addEventListener('keydown', onKeyDown, true);
  // The Peek button is fixed-positioned; drop it rather than let it drift.
  window.addEventListener('scroll', hidePeekButton, { passive: true, capture: true });
  window.addEventListener('scroll', onPageScroll, { passive: true });

  chrome.storage.local.get('settings').then(({ settings }) => {
    autoHover = settings?.autoHover === true;
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.settings) return;
    autoHover = changes.settings.newValue?.autoHover === true;
    clearTimeout(hoverTimer);
    pendingVideoId = null;
    hidePeekButton();
  });

  window.addEventListener('yt-navigate-finish', () => {
    cancelHide();
    resetHoverState();
    hideOverlay();
    hidePeekButton();
    clearTimeout(hoverTimer);
    pendingVideoId = null;
    hovered = null;
  });

  if (window.__GETPEEK_DEBUG) console.log('[GetPeek] Content script ready.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
