const listEl = document.getElementById('list');
const emptyEl = document.getElementById('empty');
const clearBtn = document.getElementById('clearBtn');

const DEPTHS = ['shallow', 'moderate', 'deep'];

// videoId -> { el, signature } so re-renders reuse unchanged cards instead of
// rebuilding them (which reloads every thumbnail and flickers).
const rendered = new Map();

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

function depthOf(topic) {
  return DEPTHS.includes(topic.depth) ? topic.depth : 'shallow';
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const copySvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const checkSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
const deleteSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

function renderEntry(entry) {
  const card = document.createElement('div');
  card.className = 'sp-card';
  card.dataset.videoId = entry.videoId;

  const watchUrl = `https://www.youtube.com/watch?v=${entry.videoId}`;
  const thumbUrl = `https://i.ytimg.com/vi/${entry.videoId}/hqdefault.jpg`;
  const title = entry.title || 'YouTube video';

  let bodyHtml = '';
  if (entry.status === 'loading') {
    bodyHtml = `<div class="sp-status sp-status-loading">Generating summary…</div>`;
  } else if (entry.status === 'error') {
    bodyHtml = `<div class="sp-error-text">${escapeHtml(entry.error || 'Failed to generate summary.')}</div>`;
  } else if (entry.data) {
    const summaryHtml = (entry.data.summary || [])
      .map((p) => `<li>${escapeHtml(p)}</li>`)
      .join('');
    const topicsHtml = (entry.data.topics || [])
      .map((t) => {
        const depth = depthOf(t);
        return `
          <div class="sp-topic">
            <div class="sp-topic-head">
              <span class="sp-topic-name">${escapeHtml(t.name)}</span>
              <span class="sp-depth sp-depth-${depth}">${capitalize(depth)}</span>
            </div>
            <p class="sp-topic-ctx">${escapeHtml(t.context)}</p>
          </div>
        `;
      })
      .join('');
    bodyHtml = `
      <div>
        <h3 class="sp-section-title">Summary</h3>
        <ul class="sp-summary">${summaryHtml}</ul>
      </div>
      <div>
        <h3 class="sp-section-title">Topics &amp; depth</h3>
        <div class="sp-topics">${topicsHtml}</div>
      </div>
    `;
  }

  const copyBtn = entry.status === 'done' && entry.data
    ? `<button class="sp-icon-btn sp-copy" title="Copy as Markdown" aria-label="Copy as Markdown">${copySvg}</button>`
    : '';

  card.innerHTML = `
    <div class="sp-card-head">
      <img class="sp-thumb" src="${escapeHtml(thumbUrl)}" alt="" />
      <div class="sp-meta">
        <a class="sp-vtitle" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener">${escapeHtml(title)}</a>
        <div class="sp-status sp-time" data-ts="${entry.completedAt || entry.startedAt || ''}">${escapeHtml(timeAgo(entry.completedAt || entry.startedAt))}</div>
      </div>
      <div class="sp-card-actions">
        ${copyBtn}
        <button class="sp-icon-btn sp-delete" title="Remove" aria-label="Remove from list">${deleteSvg}</button>
      </div>
    </div>
    ${bodyHtml}
  `;
  return card;
}

function toMarkdown(entry) {
  const lines = [
    `## ${entry.title || 'YouTube video'}`,
    `https://www.youtube.com/watch?v=${entry.videoId}`,
    '',
    '**Summary**',
    ...(entry.data.summary || []).map((p) => `- ${p}`),
    '',
    '**Topics & depth**',
    ...(entry.data.topics || []).map((t) => `- **${t.name}** (${depthOf(t)}): ${t.context}`)
  ];
  return lines.join('\n');
}

function timeAgo(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts;
  const s = Math.floor(diff / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

let currentHistory = [];

function render(history) {
  currentHistory = history || [];
  if (currentHistory.length === 0) {
    rendered.forEach(({ el }) => el.remove());
    rendered.clear();
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';

  const sorted = [...currentHistory].sort(
    (a, b) => (b.completedAt || b.startedAt || 0) - (a.completedAt || a.startedAt || 0)
  );
  const keep = new Set();
  for (const entry of sorted) {
    keep.add(entry.videoId);
    const signature = `${entry.status}|${entry.completedAt || entry.startedAt}|${entry.title}`;
    let item = rendered.get(entry.videoId);
    if (!item || item.signature !== signature) {
      const el = renderEntry(entry);
      if (item) item.el.replaceWith(el);
      item = { el, signature };
      rendered.set(entry.videoId, item);
    }
    // appendChild moves existing nodes into sorted order without re-creating them.
    listEl.appendChild(item.el);
  }
  for (const [videoId, { el }] of rendered) {
    if (!keep.has(videoId)) {
      el.remove();
      rendered.delete(videoId);
    }
  }
}

function refreshTimes() {
  for (const el of listEl.querySelectorAll('.sp-time')) {
    const ts = Number(el.dataset.ts);
    if (ts) el.textContent = timeAgo(ts);
  }
}

async function loadAndRender() {
  const { history } = await chrome.storage.local.get('history');
  render(history || []);
}

function resetBadge() {
  chrome.runtime.sendMessage({ type: 'RESET_BADGE' }).catch(() => {});
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'HISTORY_UPDATED') {
    render(msg.history || []);
    // Already looking at it — don't count new briefs as unseen.
    if (document.visibilityState === 'visible') resetBadge();
  }
});

listEl.addEventListener('click', async (e) => {
  const card = e.target.closest('.sp-card');
  if (!card) return;
  const videoId = card.dataset.videoId;

  const del = e.target.closest('.sp-delete');
  if (del) {
    card.remove();
    rendered.delete(videoId);
    if (!listEl.querySelector('.sp-card')) emptyEl.style.display = 'block';
    chrome.runtime.sendMessage({ type: 'DELETE_HISTORY', videoId }).catch(() => {});
    return;
  }

  const copy = e.target.closest('.sp-copy');
  if (copy) {
    const entry = currentHistory.find((h) => h.videoId === videoId);
    if (!entry || !entry.data) return;
    try {
      await navigator.clipboard.writeText(toMarkdown(entry));
      copy.innerHTML = checkSvg;
      copy.classList.add('sp-copied');
      setTimeout(() => {
        copy.innerHTML = copySvg;
        copy.classList.remove('sp-copied');
      }, 1500);
    } catch (err) {
      copy.title = "Couldn't copy";
    }
  }
});

clearBtn.addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: 'CLEAR_HISTORY' }).catch(() => {});
  resetBadge();
  render([]);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    resetBadge();
    refreshTimes();
  }
});
setInterval(refreshTimes, 60000);

resetBadge();
loadAndRender();
