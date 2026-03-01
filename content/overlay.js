// OverlayBox — Core Overlay Engine (Phase 1 + Phase 5 polish)
// Clean definitive version — getCSS defined FIRST, body null-guard, robust IIFE.

(function () {
  'use strict';

  // ─── CSS is defined first so it can be called anywhere in this file ───────────
  function getCSS() {
    return `
:host {
  --ob-bg: rgba(15, 17, 25, 0.93);
  --ob-border: rgba(255,255,255,0.10);
  --ob-header-bg: rgba(28, 32, 48, 0.99);
  --ob-accent: #6c63ff;
  --ob-green: #22c55e;
  --ob-green-hover: #16a34a;
  --ob-red: #ef4444;
  --ob-text: #e2e8f0;
  --ob-text-dim: #94a3b8;
  --ob-font: 'Segoe UI', system-ui, sans-serif;
  --ob-mono: 'Consolas', 'Cascadia Code', 'Fira Mono', monospace;
  --ob-radius: 14px;
  --ob-shadow: 0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06);
}
* { box-sizing: border-box; -webkit-font-smoothing: antialiased; }

#ob-panel {
  position: fixed;
  bottom: 28px; right: 28px;
  z-index: 2147483647;
  width: 340px; min-width: 260px; max-width: 600px;
  min-height: 48px; max-height: 80vh;
  background: var(--ob-bg);
  border: 1px solid var(--ob-border);
  border-radius: var(--ob-radius);
  box-shadow: var(--ob-shadow);
  display: flex; flex-direction: column;
  font-family: var(--ob-font);
  color: var(--ob-text);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  resize: both; overflow: hidden;
  user-select: none;
}
#ob-panel.ob-collapsed { resize: none; height: auto !important; }
#ob-panel:focus-within { box-shadow: var(--ob-shadow), 0 0 0 2px var(--ob-accent); }

#ob-header {
  display: flex; align-items: center; gap: 6px;
  padding: 10px 12px;
  background: var(--ob-header-bg);
  border-bottom: 1px solid var(--ob-border);
  border-radius: var(--ob-radius) var(--ob-radius) 0 0;
  cursor: grab; flex-shrink: 0;
}
#ob-panel.ob-collapsed #ob-header { border-radius: var(--ob-radius); border-bottom: none; }
#ob-header:active { cursor: grabbing; }
#ob-panel.ob-locked #ob-header { cursor: default; }
#ob-header::before {
  content: ''; display: inline-block;
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--ob-accent); flex-shrink: 0;
  box-shadow: 0 0 6px var(--ob-accent);
}
#ob-title { font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: var(--ob-text); flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.ob-icon-btn {
  display: flex; align-items: center; justify-content: center;
  width: 26px; height: 26px;
  border: none; border-radius: 6px;
  background: transparent; color: var(--ob-text-dim);
  font-size: 14px; cursor: pointer; flex-shrink: 0; padding: 0; line-height: 1;
  transition: background 0.18s ease, color 0.18s ease;
}
.ob-icon-btn:hover { background: rgba(255,255,255,0.10); color: var(--ob-text); }
#ob-btn-close:hover { background: rgba(239,68,68,0.20); color: var(--ob-red); }
#ob-btn-help { font-weight: 700; }

#ob-body { display: flex; flex-direction: column; flex: 1; overflow: hidden; padding: 12px; gap: 10px; }

/* Tabs */
#ob-tabs { display: flex; gap: 6px; flex-shrink: 0; }
.ob-tab { flex: 1; padding: 5px 8px; border: 1px solid var(--ob-border); border-radius: 6px; background: transparent; color: var(--ob-text-dim); font-size: 11.5px; font-weight: 600; cursor: pointer; transition: background 0.18s ease, color 0.18s ease; }
.ob-tab:hover { background: rgba(255,255,255,0.07); color: var(--ob-text); }
.ob-tab.ob-tab-active { background: var(--ob-accent); color: #fff; border-color: var(--ob-accent); }

/* Run view */
#ob-run-view { display: flex; flex-direction: column; flex: 1; overflow: hidden; gap: 10px; }

/* Autocomplete */
#ob-autocomplete-wrap { position: relative; }
#ob-input {
  width: 100%; box-sizing: border-box;
  min-height: 68px; max-height: 200px;
  background: rgba(255,255,255,0.05);
  border: 1px solid var(--ob-border); border-radius: 8px;
  color: var(--ob-text); font-family: var(--ob-mono); font-size: 12.5px;
  line-height: 1.55; padding: 9px 11px; resize: vertical; outline: none;
  transition: border-color 0.18s ease; caret-color: var(--ob-accent);
  user-select: text;
}
#ob-input::placeholder { color: var(--ob-text-dim); font-style: italic; }
#ob-input:focus { border-color: var(--ob-accent); background: rgba(108,99,255,0.06); }

#ob-suggestions {
  display: none; position: absolute; top: calc(100% + 4px); left: 0; right: 0;
  background: rgba(18, 20, 34, 0.99); border: 1px solid var(--ob-accent);
  border-radius: 8px; z-index: 10; overflow: hidden;
  box-shadow: 0 8px 24px rgba(0,0,0,0.45);
}
.ob-suggest-item { padding: 7px 11px; font-family: var(--ob-mono); font-size: 12px; color: var(--ob-text-dim); cursor: pointer; transition: background 0.12s ease; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; user-select: none; }
.ob-suggest-item:hover, .ob-suggest-item:focus { background: rgba(108,99,255,0.18); color: var(--ob-text); outline: none; }

/* Buttons */
#ob-btn-row { display: flex; gap: 8px; }
.ob-action-btn { flex: 1; padding: 7px 12px; border: none; border-radius: 7px; font-size: 12.5px; font-weight: 600; cursor: pointer; letter-spacing: 0.03em; transition: background 0.18s ease, transform 0.1s ease; }
.ob-action-btn:active { transform: scale(0.97); }
#ob-btn-run { background: var(--ob-green); color: #fff; }
#ob-btn-run:hover { background: var(--ob-green-hover); }
#ob-btn-reset { background: rgba(239,68,68,0.15); color: var(--ob-red); border: 1px solid rgba(239,68,68,0.25); }
#ob-btn-reset:hover { background: var(--ob-red); color: #fff; }

/* Status */
#ob-status { font-size: 11px; color: var(--ob-text-dim); min-height: 16px; padding: 2px 4px; border-radius: 4px; transition: color 0.18s ease; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#ob-status.ob-status-ok  { color: var(--ob-green); }
#ob-status.ob-status-err { color: var(--ob-red); }

/* History */
#ob-history-label { font-size: 10.5px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--ob-text-dim); flex-shrink: 0; }
#ob-history { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; flex: 1; min-height: 40px; max-height: 180px; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.12) transparent; }
#ob-history::-webkit-scrollbar { width: 4px; }
#ob-history::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 4px; }
#ob-history li { font-family: var(--ob-mono); font-size: 11.5px; color: var(--ob-text-dim); background: rgba(255,255,255,0.04); border-left: 2px solid var(--ob-accent); padding: 4px 8px; border-radius: 0 5px 5px 0; word-break: break-all; line-height: 1.4; transition: background 0.18s ease; }
#ob-history li:hover { background: rgba(108,99,255,0.10); color: var(--ob-text); }
#ob-history li.ob-hist-empty { border-left-color: transparent; font-style: italic; background: transparent; }

/* Help panel */
#ob-help-view { flex: 1; overflow: hidden; }
#ob-help-content { height: 100%; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.12) transparent; padding-right: 2px; }
#ob-help-content::-webkit-scrollbar { width: 4px; }
#ob-help-content::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 4px; }
.ob-help-section { background: rgba(255,255,255,0.04); border: 1px solid var(--ob-border); border-radius: 8px; padding: 8px 10px; }
.ob-help-title { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ob-accent); margin-bottom: 5px; }
.ob-help-row { font-size: 11.5px; color: var(--ob-text-dim); margin: 2px 0; line-height: 1.5; }
.ob-help-row code { font-family: var(--ob-mono); font-size: 11px; background: rgba(108,99,255,0.14); color: var(--ob-text); padding: 1px 5px; border-radius: 4px; cursor: pointer; transition: background 0.15s ease; }
.ob-help-row code:hover { background: var(--ob-accent); color: #fff; }
.ob-help-row strong { color: var(--ob-text); }
.ob-help-limits { border-color: rgba(251,191,36,0.35) !important; background: rgba(251,191,36,0.05) !important; }
.ob-help-limits .ob-help-title { color: #fbbf24; }
.ob-help-safe { border-color: rgba(34,197,94,0.35) !important; background: rgba(34,197,94,0.05) !important; }
.ob-help-safe .ob-help-title { color: var(--ob-green); }
`;
  }

  // ─── Guard 1: Only inject in the top-level frame, never inside iframes ────────
  // (Utility scripts still run in all frames for executor coverage)
  if (window !== window.top) return;

  // ─── Guard 2: Don't inject twice (e.g. back-forward cache, SPA re-navigate) ──
  if (document.getElementById('__overlaybox_host__')) return;

  // ─── Try to inject — with multiple fallbacks for different page timings ───────
  attemptInit();

  function attemptInit() {
    if (document.getElementById('__overlaybox_host__')) return; // already done

    if (document.body) {
      // Body exists right now — inject immediately
      init();
      return;
    }

    // Body not ready yet: listen for DOMContentLoaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function onDCL() {
        document.removeEventListener('DOMContentLoaded', onDCL);
        if (!document.getElementById('__overlaybox_host__')) init();
      });
      return;
    }

    // readyState is 'interactive' or 'complete' but body is missing (rare).
    // Watch the document for body insertion via MutationObserver.
    const bodyWatcher = new MutationObserver(() => {
      if (document.body && !document.getElementById('__overlaybox_host__')) {
        bodyWatcher.disconnect();
        init();
      }
    });
    bodyWatcher.observe(document.documentElement || document, {
      childList: true, subtree: true,
    });

    // Belt-and-suspenders: retry via setTimeout for SPA frameworks
    // that hydrate the DOM well after 'idle' fires.
    [500, 1500, 4000].forEach((delay) => {
      setTimeout(() => {
        if (!document.getElementById('__overlaybox_host__') && document.body) {
          bodyWatcher.disconnect();
          init();
        }
      }, delay);
    });
  }

  // ─── PANEL HTML ───────────────────────────────────────────────────────────────
  function buildHTML() {
    return `
    <div id="ob-header">
      <span id="ob-title">OverlayBox</span>
      <button class="ob-icon-btn" id="ob-btn-help"     title="Help">?</button>
      <button class="ob-icon-btn" id="ob-btn-collapse" title="Collapse">&#9650;</button>
      <button class="ob-icon-btn" id="ob-btn-lock"     title="Lock drag">&#128275;</button>
      <button class="ob-icon-btn" id="ob-btn-close"    title="Close">&#10005;</button>
    </div>
    <div id="ob-body">
      <div id="ob-tabs">
        <button class="ob-tab ob-tab-active" id="ob-tab-run">Run</button>
        <button class="ob-tab" id="ob-tab-help-panel">? Help</button>
      </div>

      <div id="ob-run-view">
        <div id="ob-autocomplete-wrap">
          <textarea id="ob-input"
            placeholder="Type a command&#10;e.g. make headings red"
            spellcheck="false" autocomplete="off"></textarea>
          <div id="ob-suggestions"></div>
        </div>
        <div id="ob-btn-row">
          <button class="ob-action-btn" id="ob-btn-run">&#9654; Run</button>
          <button class="ob-action-btn" id="ob-btn-reset">&#8634; Reset</button>
        </div>
        <div id="ob-status"></div>
        <div id="ob-history-label">History</div>
        <ul id="ob-history"><li class="ob-hist-empty">No commands yet.</li></ul>
      </div>

      <div id="ob-help-view">
        <div id="ob-help-content">
          <div class="ob-help-section">
            <div class="ob-help-title">&#127912; Colour &amp; Style</div>
            <div class="ob-help-row"><code>make headings red</code></div>
            <div class="ob-help-row"><code>make links blue</code></div>
            <div class="ob-help-row"><code>make paragraphs background yellow</code></div>
            <div class="ob-help-row"><code>bold headings</code> &middot; <code>italic paragraphs</code> &middot; <code>underline links</code></div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#128065; Visibility</div>
            <div class="ob-help-row"><code>hide images</code> &middot; <code>show images</code></div>
            <div class="ob-help-row"><code>hide nav</code> &middot; <code>hide footer</code> &middot; <code>hide sidebar</code></div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#127763; Background</div>
            <div class="ob-help-row"><code>dark mode</code> &middot; <code>light mode</code></div>
            <div class="ob-help-row"><code>change background to teal</code></div>
            <div class="ob-help-row"><code>change background to #1a1a2e</code></div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#128207; Font Size</div>
            <div class="ob-help-row"><code>increase heading size</code> &middot; <code>decrease heading size</code></div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#128290; Text</div>
            <div class="ob-help-row"><code>make numbers orange</code></div>
            <div class="ob-help-row"><code>make text containing "error" red</code></div>
            <div class="ob-help-row"><code>highlight important words</code></div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#127917; Themes</div>
            <div class="ob-help-row"><code>cyberpunk mode</code> &middot; <code>minimal mode</code></div>
            <div class="ob-help-row"><code>retro mode</code> &middot; <code>neon mode</code> &middot; <code>newspaper mode</code></div>
            <div class="ob-help-row"><code>reset theme</code></div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#10024; Animations</div>
            <div class="ob-help-row"><code>make headings bounce</code> &middot; <code>make links glow</code></div>
            <div class="ob-help-row">bounce &middot; shake &middot; pulse &middot; fade &middot; spin &middot; glow &middot; float &middot; rainbow</div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#128269; Focus Mode</div>
            <div class="ob-help-row"><code>focus mode</code></div>
            <div class="ob-help-row"><code>blur everything except headings</code></div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#9889; Macros</div>
            <div class="ob-help-row"><code>save macro dark: dark mode; make headings glow</code></div>
            <div class="ob-help-row"><code>run macro dark</code> &middot; <code>list macros</code> &middot; <code>delete macro dark</code></div>
          </div>
          <div class="ob-help-section">
            <div class="ob-help-title">&#128257; Site Rules</div>
            <div class="ob-help-row"><code>save rule dark mode</code></div>
            <div class="ob-help-row"><code>list rules</code> &middot; <code>clear rules</code></div>
          </div>
          <div class="ob-help-section ob-help-limits">
            <div class="ob-help-title">&#9888; When It Won't Work</div>
            <div class="ob-help-row">&#10060; <strong>chrome://</strong> and <strong>edge://</strong> browser pages &mdash; extensions can't touch them</div>
            <div class="ob-help-row">&#10060; <strong>Chrome Web Store</strong> and extension pages &mdash; blocked by Chrome</div>
            <div class="ob-help-row">&#10060; <strong>PDF viewer</strong> tabs &mdash; no DOM to inject into</div>
            <div class="ob-help-row">&#10060; Pages with a strict <strong>CSP</strong> that blocks inline styles (rare, usually enterprise sites)</div>
            <div class="ob-help-row">&#10060; <strong>file://</strong> URLs &mdash; unless you enable "Allow access to file URLs" in extension settings</div>
            <div class="ob-help-row">&#9888; Changes are <strong>visual only</strong> &mdash; page reloads or SPA navigation will undo them (use Site Rules to auto-reapply)</div>
            <div class="ob-help-row">&#9888; Some sites with <strong>dynamic content</strong> (Twitter, Gmail) may need a moment before commands take full effect</div>
          </div>
          <div class="ob-help-section ob-help-safe">
            <div class="ob-help-title">&#128274; Privacy &amp; Safety</div>
            <div class="ob-help-row">&#9989; <strong>100% local</strong> &mdash; runs entirely in your browser, zero network requests</div>
            <div class="ob-help-row">&#9989; <strong>No data collection</strong> &mdash; nothing is logged, tracked, or sent anywhere</div>
            <div class="ob-help-row">&#9989; <strong>No keylogging</strong> &mdash; only reads what you type in this panel, nothing on the page</div>
            <div class="ob-help-row">&#9989; <strong>No password access</strong> &mdash; cannot read form inputs or private data</div>
            <div class="ob-help-row">&#9989; <strong>Cosmetic only</strong> &mdash; only changes CSS/visual presentation, never page logic</div>
            <div class="ob-help-row">&#9989; <strong>Fully reversible</strong> &mdash; Reset button undoes every change instantly</div>
            <div class="ob-help-row">&#9989; <strong>Open source</strong> &mdash; inspect all code in the extension folder anytime</div>
            <div class="ob-help-row">&#9989; <strong>Storage</strong> &mdash; only saves your macros, site rules, and panel position (all on-device via chrome.storage.local)</div>
          </div>
        </div>
      </div>
    </div>`;
  }

  // ─── INIT: build and mount the panel ─────────────────────────────────────────
  function init() {
    if (document.getElementById('__overlaybox_host__')) return;

    const STORAGE_KEY_POS  = 'overlaybox_position';
    const STORAGE_KEY_SIZE = 'overlaybox_size';
    const STORAGE_KEY_LOCK = 'overlaybox_locked';
    const STORAGE_KEY_COL  = 'overlaybox_collapsed';
    const HISTORY_MAX      = 50;

    // Host element (zero-size, fixed, holds shadow)
    const host = document.createElement('div');
    host.id = '__overlaybox_host__';
    Object.assign(host.style, {
      position: 'fixed', top: '0', left: '0',
      width: '0', height: '0',
      zIndex: '2147483647',
      pointerEvents: 'none',
      overflow: 'visible',
    });
    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: 'open' });

    // Inject CSS
    const styleEl = document.createElement('style');
    styleEl.textContent = getCSS();
    shadow.appendChild(styleEl);

    // Build panel
    const panel = document.createElement('div');
    panel.id = 'ob-panel';
    panel.innerHTML = buildHTML();
    panel.style.pointerEvents = 'all';
    shadow.appendChild(panel);

    // ── Shorthand query (shadow-scoped)
    const $ = (sel) => shadow.querySelector(sel);

    const header     = $('#ob-header');
    const body       = $('#ob-body');
    const input      = $('#ob-input');
    const btnRun     = $('#ob-btn-run');
    const btnReset   = $('#ob-btn-reset');
    const btnLock    = $('#ob-btn-lock');
    const btnCol     = $('#ob-btn-collapse');
    const btnClose   = $('#ob-btn-close');
    const btnHelp    = $('#ob-btn-help');
    const statusEl   = $('#ob-status');
    const historyEl  = $('#ob-history');
    const suggestEl  = $('#ob-suggestions');
    const tabRun     = $('#ob-tab-run');
    const tabHelpBtn = $('#ob-tab-help-panel');
    const runView    = $('#ob-run-view');
    const helpView   = $('#ob-help-view');

    // ── State
    let isDragging  = false;
    let isLocked    = false;
    let isCollapsed = false;
    let dragOffX    = 0;
    let dragOffY    = 0;

    // ── Restore persisted state
    chrome.storage.local.get([STORAGE_KEY_POS, STORAGE_KEY_SIZE, STORAGE_KEY_LOCK, STORAGE_KEY_COL], (data) => {
      if (data[STORAGE_KEY_SIZE]) {
        const { width, height } = data[STORAGE_KEY_SIZE];
        if (width)  panel.style.width  = Math.max(260, Math.min(width,  window.innerWidth))  + 'px';
        if (height) panel.style.height = Math.max(48,  Math.min(height, window.innerHeight * 0.85)) + 'px';
      }
      if (data[STORAGE_KEY_POS]) {
        const { left, top } = data[STORAGE_KEY_POS];
        panel.style.left   = Math.max(0, Math.min(left, window.innerWidth  - 60)) + 'px';
        panel.style.top    = Math.max(0, Math.min(top,  window.innerHeight - 48)) + 'px';
        panel.style.right  = 'unset';
        panel.style.bottom = 'unset';
      }
      if (data[STORAGE_KEY_LOCK]) setLocked(true, false);
      if (data[STORAGE_KEY_COL])  setCollapsed(true, false);
    });

    // ── Drag
    header.addEventListener('mousedown', (e) => {
      if (isLocked || e.target.classList.contains('ob-icon-btn') || e.target.classList.contains('ob-tab')) return;
      isDragging = true;
      const r = panel.getBoundingClientRect();
      dragOffX = e.clientX - r.left;
      dragOffY = e.clientY - r.top;
      panel.style.transition = 'none';
      e.preventDefault();
    });
    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const maxX = window.innerWidth - 60, maxY = window.innerHeight - 48;
      panel.style.left   = Math.max(0, Math.min(e.clientX - dragOffX, maxX)) + 'px';
      panel.style.top    = Math.max(0, Math.min(e.clientY - dragOffY, maxY)) + 'px';
      panel.style.right  = 'unset';
      panel.style.bottom = 'unset';
    });
    document.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      panel.style.transition = '';
      const r = panel.getBoundingClientRect();
      chrome.storage.local.set({ [STORAGE_KEY_POS]: { left: r.left, top: r.top } });
    });

    // ── Size persistence via ResizeObserver ──────────────────────────────────────
    // Fires whenever the user drags the native resize handle. Debounced at 400ms
    // so we don't spam storage on every pixel of drag.
    let sizeDebounce;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // Don't save while collapsed (panel has forced auto height)
        if (isCollapsed) return;
        clearTimeout(sizeDebounce);
        sizeDebounce = setTimeout(() => {
          // Clamp to sensible values before persisting
          const w = Math.round(Math.max(260, Math.min(width,  window.innerWidth)));
          const h = Math.round(Math.max(120, Math.min(height, window.innerHeight * 0.85)));
          chrome.storage.local.set({ [STORAGE_KEY_SIZE]: { width: w, height: h } });
        }, 400);
      }
    });
    resizeObserver.observe(panel);

    // ── Lock / Unlock
    btnLock.addEventListener('click', () => setLocked(!isLocked));
    function setLocked(v, persist = true) {
      isLocked = v;
      panel.classList.toggle('ob-locked', v);
      btnLock.innerHTML = v ? '&#128274;' : '&#128275;';
      btnLock.title     = v ? 'Unlock drag' : 'Lock drag';
      if (persist) chrome.storage.local.set({ [STORAGE_KEY_LOCK]: v });
    }

    // ── Collapse / Expand
    btnCol.addEventListener('click', () => setCollapsed(!isCollapsed));
    function setCollapsed(v, persist = true) {
      isCollapsed = v;
      panel.classList.toggle('ob-collapsed', v);
      body.style.display = v ? 'none' : '';
      btnCol.innerHTML   = v ? '&#9660;' : '&#9650;';
      btnCol.title       = v ? 'Expand' : 'Collapse';
      if (persist) chrome.storage.local.set({ [STORAGE_KEY_COL]: v });
    }

    // ── Close
    btnClose.addEventListener('click', () => host.remove());

    // ── Tab switching
    function switchTab(tab) {
      const isRun = (tab === 'run');
      runView.style.display  = isRun ? 'flex' : 'none';
      helpView.style.display = isRun ? 'none' : 'flex';
      tabRun.classList.toggle('ob-tab-active', isRun);
      tabHelpBtn.classList.toggle('ob-tab-active', !isRun);
    }
    // Show run view by default
    switchTab('run');
    tabRun.addEventListener('click', () => switchTab('run'));
    tabHelpBtn.addEventListener('click', () => switchTab('help'));
    btnHelp.addEventListener('click', () => {
      if (isCollapsed) setCollapsed(false);
      switchTab('help');
    });

    // Help panel: click code chip → fill textarea
    helpView.addEventListener('click', (e) => {
      if (e.target.tagName === 'CODE') {
        const text = e.target.textContent;
        input.value = text;
        switchTab('run');
        input.focus();
      }
    });

    // ── Status display
    let statusTimer;
    function setStatus(msg, kind = '') {
      statusEl.textContent = msg;
      statusEl.className   = kind ? 'ob-status-' + kind : '';
      clearTimeout(statusTimer);
      if (msg) statusTimer = setTimeout(() => { statusEl.textContent = ''; statusEl.className = ''; }, 5000);
    }

    // ── History
    function addToHistory(text) {
      const empty = historyEl.querySelector('.ob-hist-empty');
      if (empty) empty.remove();
      const li = document.createElement('li');
      li.textContent = text;
      historyEl.appendChild(li);
      historyEl.scrollTop = historyEl.scrollHeight;
      while (historyEl.children.length > HISTORY_MAX) historyEl.removeChild(historyEl.firstChild);
    }

    // ── Run command
    function runCommand() {
      const raw = input.value.trim();
      if (!raw) { setStatus('Please enter a command.', 'err'); return; }

      addToHistory(raw);
      hideSuggestions();

      let parsed, result;
      try {
        parsed = (typeof window.overlaybox_parse === 'function')
          ? window.overlaybox_parse(raw)
          : { action: 'error', message: 'Parser not loaded — reload the tab.' };
      } catch (e) { setStatus('Parse error: ' + e.message, 'err'); input.value = ''; return; }

      try {
        result = (typeof window.overlaybox_execute === 'function')
          ? window.overlaybox_execute(parsed)
          : { success: false, message: 'Executor not loaded — reload the tab.' };
      } catch (e) { setStatus('Exec error: ' + e.message, 'err'); input.value = ''; return; }

      if (result && result.success) {
        setStatus(result.message || 'Done.', 'ok');
      } else {
        setStatus((result && result.message) || 'Unknown command.', 'err');
      }

      input.value = '';
      input.focus();
    }

    btnRun.addEventListener('click', runCommand);
    input.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.shiftKey) && e.key === 'Enter') { e.preventDefault(); runCommand(); }
      if (e.key === 'ArrowDown') { const f = suggestEl.querySelector('.ob-suggest-item'); if (f) { e.preventDefault(); f.focus(); } }
      if (e.key === 'Escape') hideSuggestions();
    });

    // ── Reset
    btnReset.addEventListener('click', () => {
      if (typeof window.overlaybox_resetAll === 'function') {
        window.overlaybox_resetAll();
        setStatus('All changes reset.', 'ok');
      } else {
        setStatus('Reset not available.', 'err');
      }
    });

    // ── Autocomplete
    const SUGGESTIONS = [
      'make headings red', 'make headings blue', 'make headings green',
      'make links blue', 'make paragraphs background yellow',
      'make numbers orange', 'make numbers red',
      'make text containing "error" red',
      'hide images', 'show images', 'hide nav', 'hide footer', 'hide sidebar',
      'dark mode', 'light mode', 'change background to #1a1a2e',
      'increase heading size', 'decrease heading size',
      'bold headings', 'italic paragraphs', 'underline links',
      'cyberpunk mode', 'minimal mode', 'retro mode', 'neon mode', 'newspaper mode',
      'reset theme',
      'make headings bounce', 'make headings glow', 'make headings pulse',
      'make links fade', 'make images float', 'add bounce effect',
      'focus mode', 'blur everything except headings',
      'highlight important words',
      'list macros', 'list rules', 'clear rules',
    ];

    function showSuggestions(items) {
      if (!items.length) { hideSuggestions(); return; }
      suggestEl.innerHTML = '';
      items.forEach((item) => {
        const div = document.createElement('div');
        div.className = 'ob-suggest-item';
        div.textContent = item;
        div.tabIndex = 0;
        const fill = (e) => { e.preventDefault(); input.value = item; hideSuggestions(); input.focus(); };
        div.addEventListener('mousedown', fill);
        div.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') fill(e);
          if (e.key === 'ArrowDown') { const n = div.nextElementSibling; if (n) n.focus(); }
          if (e.key === 'ArrowUp')   { const p = div.previousElementSibling; if (p) p.focus(); else input.focus(); }
          if (e.key === 'Escape') { hideSuggestions(); input.focus(); }
        });
        suggestEl.appendChild(div);
      });
      suggestEl.style.display = 'block';
    }

    function hideSuggestions() {
      suggestEl.style.display = 'none';
      suggestEl.innerHTML = '';
    }

    input.addEventListener('input', () => {
      const q = input.value.trim();
      if (q.length < 2) { hideSuggestions(); return; }
      const ql = q.toLowerCase();
      const macroNames = (typeof window.overlaybox_getMacroNames === 'function')
        ? window.overlaybox_getMacroNames().map(n => 'macro ' + n) : [];
      const matches = [...SUGGESTIONS, ...macroNames]
        .filter(s => s.toLowerCase().startsWith(ql) || s.toLowerCase().includes(ql))
        .slice(0, 6);
      showSuggestions(matches);
    });

    input.addEventListener('blur', (e) => {
      if (suggestEl.contains(e.relatedTarget)) return;
      setTimeout(hideSuggestions, 150);
    });

    // ── Stop drag events leaking to page
    panel.addEventListener('mousedown', (e) => {
      if (e.target === input || historyEl.contains(e.target) || helpView.contains(e.target)) return;
      e.stopPropagation();
    });

    console.log('[OverlayBox] Panel injected successfully.');
  }

})();
