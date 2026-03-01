// OverlayBox — DOM Execution Engine (Phase 3)
// Receives a parsed action object and applies DOM changes,
// registering every modification with the rollback registry.

(function () {
  'use strict';

  // ─── Constants ────────────────────────────────────────────────────────────────

  const FONT_SIZE_STEP      = 2;      // px delta per increase/decrease command
  const NUMBER_REGEX        = /\d+(\.\d+)?/g;
  const PROCESSED_ATTR      = 'data-ob-processed'; // guard against double-wrapping
  const DARK_BG             = '#111827';
  const DARK_TEXT           = '#f9fafb';
  const LIGHT_BG            = '#ffffff';
  const LIGHT_TEXT          = '#111827';

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  /** Query all elements matching selector, excluding the overlay host. */
  function queryAll(selector) {
    try {
      return Array.from(document.querySelectorAll(selector)).filter(
        (el) => !el.closest('#__overlaybox_host__')
      );
    } catch (_) {
      return [];
    }
  }

  /** Store current inline style and apply new CSS property. */
  function applyStyle(element, property, value) {
    const original = element.style.cssText;
    element.style[property] = value;
    window.overlaybox_register(element, original, 'style');
  }

  /** Get current computed font-size in px as a number. */
  function getCurrentFontSize(el) {
    return parseFloat(window.getComputedStyle(el).fontSize) || 16;
  }

  // ─── Part A — Selector-based changes ─────────────────────────────────────────

  function executeStyle(parsed) {
    const elements = queryAll(parsed.selector);
    if (!elements.length) {
      return { success: false, message: `No ${parsed.label} found on this page.` };
    }
    elements.forEach((el) => applyStyle(el, parsed.property, parsed.value));
    return {
      success: true,
      message: `✓ Applied ${parsed.property}: ${parsed.value} to ${elements.length} ${parsed.label}.`,
    };
  }

  function executeHide(parsed) {
    const elements = queryAll(parsed.selector);
    if (!elements.length) {
      return { success: false, message: `No ${parsed.label} found on this page.` };
    }
    elements.forEach((el) => {
      const original = el.style.cssText;
      el.style.display = 'none';
      window.overlaybox_register(el, original, 'visibility');
    });
    return { success: true, message: `✓ Hidden ${elements.length} ${parsed.label}.` };
  }

  function executeShow(parsed) {
    const elements = queryAll(parsed.selector);
    if (!elements.length) {
      return { success: false, message: `No ${parsed.label} found on this page.` };
    }
    elements.forEach((el) => {
      const original = el.style.cssText;
      // Remove display:none if we set it; otherwise restore
      if (el.style.display === 'none') {
        el.style.display = '';
      } else {
        el.style.display = '';
      }
      window.overlaybox_register(el, original, 'visibility');
    });
    return { success: true, message: `✓ Shown ${elements.length} ${parsed.label}.` };
  }

  function executeBackground(parsed) {
    const body    = document.body;
    const html    = document.documentElement;
    const origB   = body.style.cssText;
    const origH   = html.style.cssText;

    if (parsed.mode === 'dark') {
      body.style.backgroundColor = DARK_BG;
      body.style.color           = DARK_TEXT;
      html.style.backgroundColor = DARK_BG;
    } else if (parsed.mode === 'light') {
      body.style.backgroundColor = LIGHT_BG;
      body.style.color           = LIGHT_TEXT;
      html.style.backgroundColor = LIGHT_BG;
    } else {
      // parsed.mode === 'color'
      body.style.backgroundColor = parsed.value;
      html.style.backgroundColor = parsed.value;
    }

    window.overlaybox_register(body, origB, 'style');
    window.overlaybox_register(html, origH, 'style');
    return { success: true, message: `✓ Background changed to ${parsed.mode === 'color' ? parsed.value : parsed.mode} mode.` };
  }

  function executeFontSize(parsed) {
    const elements = queryAll(parsed.selector);
    if (!elements.length) {
      return { success: false, message: `No ${parsed.label} found on this page.` };
    }
    const delta = parsed.direction === 'increase' ? FONT_SIZE_STEP : -FONT_SIZE_STEP;
    elements.forEach((el) => {
      const current  = getCurrentFontSize(el);
      const newSize  = Math.max(6, current + delta);
      const original = el.style.cssText;
      el.style.fontSize = newSize + 'px';
      window.overlaybox_register(el, original, 'style');
    });
    return {
      success: true,
      message: `✓ Font size ${parsed.direction}d on ${elements.length} ${parsed.label}.`,
    };
  }

  // ─── Part B — TreeWalker text node traversal ──────────────────────────────────

  /**
   * Walk all visible text nodes inside the document body (excluding the overlay),
   * call matchFn(text) → array of {start, end} ranges,
   * and wrap matching substrings in <span> elements with the given style.
   *
   * Guards against double-processing the same text node.
   */
  function wrapTextNodes({ matchFn, spanStyle, label }) {
    const host = document.getElementById('__overlaybox_host__');
    let count  = 0;

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          // Skip overlay, scripts, styles, already-processed spans
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (parent.closest('#__overlaybox_host__')) return NodeFilter.FILTER_REJECT;
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA'].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
          if (parent.getAttribute(PROCESSED_ATTR)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    const nodesToProcess = [];
    let node;
    while ((node = walker.nextNode())) {
      nodesToProcess.push(node);
    }

    nodesToProcess.forEach((textNode) => {
      const text    = textNode.nodeValue;
      const ranges  = matchFn(text);
      if (!ranges || !ranges.length) return;

      const parent   = textNode.parentNode;
      const fragment = document.createDocumentFragment();
      let lastIndex  = 0;
      const addedSpans = [];

      ranges.forEach(({ start, end }) => {
        // Text before match
        if (start > lastIndex) {
          fragment.appendChild(document.createTextNode(text.slice(lastIndex, start)));
        }
        // Matched span
        const span = document.createElement('span');
        span.setAttribute(PROCESSED_ATTR, '1');
        Object.assign(span.style, spanStyle);
        span.textContent = text.slice(start, end);
        fragment.appendChild(span);
        addedSpans.push(span);
        lastIndex = end;
        count++;
      });

      // Remaining text
      if (lastIndex < text.length) {
        fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
      }

      parent.replaceChild(fragment, textNode);

      // Register for rollback (spans will be unwrapped)
      window.overlaybox_register(parent, parent.style.cssText, 'textSpan', addedSpans);
    });

    return count;
  }

  /** Find all non-overlapping ranges of number patterns in a string. */
  function findNumberRanges(text) {
    NUMBER_REGEX.lastIndex = 0;
    const ranges = [];
    let m;
    while ((m = NUMBER_REGEX.exec(text)) !== null) {
      ranges.push({ start: m.index, end: m.index + m[0].length });
    }
    return ranges;
  }

  /** Find all non-overlapping ranges of a case-insensitive word in a string. */
  function findWordRanges(text, word) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re      = new RegExp(escaped, 'gi');
    const ranges  = [];
    let m;
    while ((m = re.exec(text)) !== null) {
      ranges.push({ start: m.index, end: m.index + m[0].length });
    }
    return ranges;
  }

  function executeNumbers(parsed) {
    const count = wrapTextNodes({
      matchFn: (text) => findNumberRanges(text),
      spanStyle: { color: parsed.value },
      label: 'numbers',
    });
    if (!count) return { success: false, message: 'No numbers found on this page.' };
    return { success: true, message: `✓ Coloured ${count} number occurrences ${parsed.value}.` };
  }

  function executeTextContaining(parsed) {
    const count = wrapTextNodes({
      matchFn: (text) => findWordRanges(text, parsed.word),
      spanStyle: { color: parsed.value },
      label: `text containing "${parsed.word}"`,
    });
    if (!count) {
      return { success: false, message: `No occurrences of "${parsed.word}" found.` };
    }
    return { success: true, message: `✓ Coloured ${count} occurrences of "${parsed.word}".` };
  }

  // ─── Phase 4 — Theme ──────────────────────────────────────────────────────────

  function executeTheme(parsed) {
    if (typeof window.overlaybox_applyTheme !== 'function') {
      return { success: false, message: 'Themes not loaded. Check extension files.' };
    }
    return window.overlaybox_applyTheme(parsed.theme);
  }

  function executeResetTheme() {
    if (typeof window.overlaybox_removeTheme === 'function') window.overlaybox_removeTheme();
    return { success: true, message: '✓ Theme removed.' };
  }

  // ─── Phase 4 — Animation ──────────────────────────────────────────────────────

  function executeAnimate(parsed) {
    if (typeof window.overlaybox_animate !== 'function') {
      return { success: false, message: 'Animations not loaded.' };
    }
    return window.overlaybox_animate(parsed.selector, parsed.animation, parsed.label);
  }

  // ─── Phase 4 — Focus Mode ────────────────────────────────────────────────────

  const FOCUS_BLUR_ID = '__ob_focus_blur_style__';

  function executeFocusBlur(parsed) {
    // Remove existing focus blur style
    const existing = document.getElementById(FOCUS_BLUR_ID);
    if (existing) existing.remove();

    const origBodyStyle = document.body.style.cssText;
    const styleEl = document.createElement('style');
    styleEl.id = FOCUS_BLUR_ID;
    styleEl.textContent = `
      body > *:not(#__overlaybox_host__) { filter: blur(3px) !important; transition: filter 0.3s ease !important; }
      ${parsed.keepSelector} { filter: none !important; }
    `;
    document.head.appendChild(styleEl);

    window.overlaybox_register(document.body, origBodyStyle, 'style');
    const origReset = window.overlaybox_resetAll;
    window.overlaybox_resetAll = function () {
      const el = document.getElementById(FOCUS_BLUR_ID);
      if (el) el.remove();
      origReset();
    };

    return { success: true, message: `✓ Focus mode: blurring everything except "${parsed.keepLabel}".` };
  }

  function executeFocusMode() {
    // Highlight main content area, dim sidebars/nav/ads
    const origBodyStyle = document.body.style.cssText;
    const styleEl = document.createElement('style');
    styleEl.id = FOCUS_BLUR_ID;
    styleEl.textContent = `
      nav, header, footer, aside, [class*="ad"], [id*="ad"], [class*="sidebar"], [class*="banner"] {
        opacity: 0.15 !important; pointer-events: none !important; transition: opacity 0.3s ease !important;
      }
      article, main, [role="main"] {
        max-width: 72ch !important; margin: 0 auto !important; font-size: 1.1em !important; line-height: 1.8 !important;
      }
    `;
    document.head.appendChild(styleEl);

    window.overlaybox_register(document.body, origBodyStyle, 'style');
    const origReset = window.overlaybox_resetAll;
    window.overlaybox_resetAll = function () {
      const el = document.getElementById(FOCUS_BLUR_ID);
      if (el) el.remove();
      origReset();
    };

    return { success: true, message: '✓ Focus mode on — distractions dimmed.' };
  }

  function executeHighlight(parsed) {
    const HIGHLIGHT_COLOR = '#facc15';
    const count = wrapTextNodes({
      matchFn: (text) => findWordRanges(text, parsed.word),
      spanStyle: { backgroundColor: HIGHLIGHT_COLOR, color: '#000', borderRadius: '2px', padding: '0 2px' },
      label: `"${parsed.word}"`,
    });
    if (!count) return { success: false, message: `No occurrences of "${parsed.word}" found.` };
    return { success: true, message: `✓ Highlighted ${count} occurrences of "${parsed.word}".` };
  }

  // ─── Phase 4 — Macros ────────────────────────────────────────────────────────

  function executeSaveMacro(parsed) {
    if (typeof window.overlaybox_saveMacro !== 'function') return { success: false, message: 'Macro system not loaded.' };
    return window.overlaybox_saveMacro(parsed.name, parsed.commands);
  }
  function executeRunMacro(parsed) {
    if (typeof window.overlaybox_runMacro !== 'function') return { success: false, message: 'Macro system not loaded.' };
    return window.overlaybox_runMacro(parsed.name);
  }
  function executeListMacros() {
    if (typeof window.overlaybox_listMacros !== 'function') return { success: false, message: 'Macro system not loaded.' };
    return window.overlaybox_listMacros();
  }
  function executeDeleteMacro(parsed) {
    if (typeof window.overlaybox_deleteMacro !== 'function') return { success: false, message: 'Macro system not loaded.' };
    return window.overlaybox_deleteMacro(parsed.name);
  }

  // ─── Phase 4 — Site Rules ────────────────────────────────────────────────────

  function executeSaveRule(parsed) {
    if (typeof window.overlaybox_addSiteRule !== 'function') return { success: false, message: 'Site rules not loaded.' };
    return window.overlaybox_addSiteRule(parsed.command);
  }
  function executeListRules() {
    if (typeof window.overlaybox_listSiteRules !== 'function') return { success: false, message: 'Site rules not loaded.' };
    return window.overlaybox_listSiteRules();
  }
  function executeClearRules() {
    if (typeof window.overlaybox_clearSiteRules !== 'function') return { success: false, message: 'Site rules not loaded.' };
    return window.overlaybox_clearSiteRules();
  }

  // ─── Phase 5 — Performance: throttled TreeWalker on large DOMs ───────────────

  /**
   * Same as wrapTextNodes but yields after every 200 nodes to avoid blocking the main thread.
   * Used automatically by number/text-containing on pages with >1000 nodes.
   */
  function wrapTextNodesThrottled({ matchFn, spanStyle, label }, onDone) {
    let count = 0;
    const walker = document.createTreeWalker(
      document.body, NodeFilter.SHOW_TEXT,
      { acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (parent.closest('#__overlaybox_host__')) return NodeFilter.FILTER_REJECT;
          if (['SCRIPT','STYLE','NOSCRIPT','TEXTAREA'].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
          if (parent.getAttribute(PROCESSED_ATTR)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
      }}
    );

    const nodesToProcess = [];
    let n;
    while ((n = walker.nextNode())) nodesToProcess.push(n);

    // If small DOM, process synchronously
    if (nodesToProcess.length < 1000) {
      nodesToProcess.forEach(processNode);
      onDone && onDone(count);
      return count;
    }

    // Large DOM: batch in chunks of 200 via setTimeout
    let i = 0;
    function batch() {
      const end = Math.min(i + 200, nodesToProcess.length);
      for (; i < end; i++) processNode(nodesToProcess[i]);
      if (i < nodesToProcess.length) setTimeout(batch, 0);
      else onDone && onDone(count);
    }
    setTimeout(batch, 0);
    return -1; // async

    function processNode(textNode) {
      const text   = textNode.nodeValue;
      const ranges = matchFn(text);
      if (!ranges || !ranges.length) return;
      const parent   = textNode.parentNode;
      if (!parent) return;
      const fragment = document.createDocumentFragment();
      let lastIndex  = 0;
      const addedSpans = [];
      ranges.forEach(({ start, end }) => {
        if (start > lastIndex) fragment.appendChild(document.createTextNode(text.slice(lastIndex, start)));
        const span = document.createElement('span');
        span.setAttribute(PROCESSED_ATTR, '1');
        Object.assign(span.style, spanStyle);
        span.textContent = text.slice(start, end);
        fragment.appendChild(span);
        addedSpans.push(span);
        lastIndex = end;
        count++;
      });
      if (lastIndex < text.length) fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
      try { parent.replaceChild(fragment, textNode); } catch (_) {}
      window.overlaybox_register(parent, parent.style.cssText, 'textSpan', addedSpans);
    }
  }

  // ─── Phase 5 — MutationObserver for dynamic pages ────────────────────────────

  let _observerActive = false;
  let _observerRules  = [];

  /**
   * Start watching for new DOM nodes and re-apply pending colour rules to them.
   * Called automatically when "watch page" is typed.
   */
  window.overlaybox_startObserver = function startObserver() {
    if (_observerActive) return;
    _observerActive = true;
    const obs = new MutationObserver((mutations) => {
      // Re-run pending style rules on any new significant content
      _observerRules.forEach((parsed) => {
        try { window.overlaybox_execute(parsed); } catch (_) {}
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
    return { success: true, message: '✓ MutationObserver active — new content will be styled automatically.' };
  };

  window.overlaybox_addObserverRule = function addObserverRule(parsed) {
    _observerRules.push(parsed);
  };

  // ─── Main Router ─────────────────────────────────────────────────────────────

  /**
   * Execute a parsed action object against the live DOM.
   * @param {{ action: string, [key: string]: any }} parsed
   * @returns {{ success: boolean, message: string }}
   */
  window.overlaybox_execute = function executeAction(parsed) {
    console.log('[OverlayBox executor] Action:', parsed);

    if (!parsed || typeof parsed !== 'object') {
      return { success: false, message: 'Invalid action object.' };
    }

    try {
      switch (parsed.action) {

        case 'error':
          return { success: false, message: parsed.message || 'Unknown command.' };

        case 'style': {
          if (parsed.special === 'numbers')        return executeNumbers(parsed);
          if (parsed.special === 'text_containing') return executeTextContaining(parsed);
          return executeStyle(parsed);
        }

        case 'hide':         return executeHide(parsed);
        case 'show':         return executeShow(parsed);
        case 'background':   return executeBackground(parsed);
        case 'fontSize':     return executeFontSize(parsed);

        // Phase 4
        case 'theme':        return executeTheme(parsed);
        case 'resetTheme':   return executeResetTheme();
        case 'animate':      return executeAnimate(parsed);
        case 'focusBlur':    return executeFocusBlur(parsed);
        case 'focusMode':    return executeFocusMode();
        case 'highlight':    return executeHighlight(parsed);
        case 'saveMacro':    return executeSaveMacro(parsed);
        case 'runMacro':     return executeRunMacro(parsed);
        case 'listMacros':   return executeListMacros();
        case 'deleteMacro':  return executeDeleteMacro(parsed);
        case 'saveRule':     return executeSaveRule(parsed);
        case 'listRules':    return executeListRules();
        case 'clearRules':   return executeClearRules();

        default:
          return { success: false, message: `Action "${parsed.action}" is not implemented.` };
      }
    } catch (err) {
      console.error('[OverlayBox executor] Uncaught error:', err);
      return { success: false, message: `Error: ${err.message}` };
    }
  };

})();

