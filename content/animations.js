// OverlayBox — Animations (Phase 4)
// Injects CSS keyframe animations and applies classes to elements.
// Fully reversible via rollback registry.

(function () {
  'use strict';

  const ANIM_STYLE_ID   = '__ob_anim_style__';
  const ANIM_CLASS_ATTR = 'data-ob-anim';

  // ─── Keyframe definitions ─────────────────────────────────────────────────────

  const KEYFRAMES = `
@keyframes ob-bounce {
  0%, 100% { transform: translateY(0); }
  25%       { transform: translateY(-16px); }
  75%       { transform: translateY(-8px); }
}
@keyframes ob-shake {
  0%, 100% { transform: translateX(0); }
  20%       { transform: translateX(-8px); }
  40%       { transform: translateX(8px); }
  60%       { transform: translateX(-4px); }
  80%       { transform: translateX(4px); }
}
@keyframes ob-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%       { opacity: 0.65; transform: scale(0.97); }
}
@keyframes ob-fade {
  0%   { opacity: 0; transform: translateY(12px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes ob-spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
@keyframes ob-glow {
  0%, 100% { text-shadow: 0 0 4px currentColor; }
  50%       { text-shadow: 0 0 20px currentColor, 0 0 40px currentColor; }
}
@keyframes ob-float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-10px); }
}
@keyframes ob-rainbow {
  0%   { filter: hue-rotate(0deg); }
  100% { filter: hue-rotate(360deg); }
}

.ob-anim-bounce  { animation: ob-bounce  0.8s ease-in-out infinite !important; }
.ob-anim-shake   { animation: ob-shake   0.6s ease-in-out infinite !important; }
.ob-anim-pulse   { animation: ob-pulse   1.4s ease-in-out infinite !important; }
.ob-anim-fade    { animation: ob-fade    0.6s ease-out both !important; }
.ob-anim-spin    { animation: ob-spin    1.2s linear infinite !important; display: inline-block !important; }
.ob-anim-glow    { animation: ob-glow    1.6s ease-in-out infinite !important; }
.ob-anim-float   { animation: ob-float   2.0s ease-in-out infinite !important; }
.ob-anim-rainbow { animation: ob-rainbow 3.0s linear infinite !important; }
`;

  // ─── Animation map: command keyword → CSS class ───────────────────────────────

  const ANIM_MAP = {
    bounce:  'ob-anim-bounce',
    shake:   'ob-anim-shake',
    pulse:   'ob-anim-pulse',
    fade:    'ob-anim-fade',
    spin:    'ob-anim-spin',
    glow:    'ob-anim-glow',
    float:   'ob-anim-float',
    rainbow: 'ob-anim-rainbow',
    wobble:  'ob-anim-shake',   // alias
    wiggle:  'ob-anim-shake',   // alias
    blink:   'ob-anim-pulse',   // alias
    flicker: 'ob-anim-pulse',   // alias
  };

  // ─── CSP-safe style injection ────────────────────────────────────────────────
  // Some sites block inline <style> via Content-Security-Policy.
  // We try the normal injection first; if it fails or the sheet is blocked, fall back
  // to applying inline animation directly on elements.
  function ensureKeyframes() {
    if (document.getElementById(ANIM_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id          = ANIM_STYLE_ID;
    style.textContent = KEYFRAMES;
    try {
      document.head.appendChild(style);
    } catch (e) {
      // CSP blocked — mark so we know to use inline fallback
      window.__ob_anim_csp_blocked = true;
    }
  }

  // ─── Apply animation ──────────────────────────────────────────────────────────

  /**
   * Apply a named animation to all elements matching a CSS selector.
   * @param {string} selector
   * @param {string} animName    — one of the ANIM_MAP keys
   * @param {string} label       — human label for feedback
   * @returns {{ success: boolean, message: string }}
   */
  window.overlaybox_animate = function animate(selector, animName, label) {
    const animClass = ANIM_MAP[animName];
    if (!animClass) {
      const available = [...new Set(Object.keys(ANIM_MAP))].join(', ');
      return { success: false, message: `Unknown animation "${animName}". Available: ${available}.` };
    }

    const elements = Array.from(document.querySelectorAll(selector)).filter(
      (el) => !el.closest('#__overlaybox_host__')
    );
    if (!elements.length) {
      return { success: false, message: `No ${label} found on this page.` };
    }

    ensureKeyframes();

    // CSP fallback: if keyframes couldn't be injected, use a simple inline transition
    const useFallback = window.__ob_anim_csp_blocked;

    elements.forEach((el) => {
      const original = el.style.cssText;
      const prevAnim = el.getAttribute(ANIM_CLASS_ATTR) || '';
      if (prevAnim) el.classList.remove(prevAnim);
      if (useFallback) {
        // Degraded but visible: a pulse-like opacity flicker via inline style
        el.style.transition = 'opacity 0.5s ease-in-out';
        el.style.opacity    = '0.4';
        setTimeout(() => { el.style.opacity = '1'; }, 500);
      } else {
        el.classList.add(animClass);
        el.setAttribute(ANIM_CLASS_ATTR, animClass);
      }
      window.overlaybox_register(el, original, 'style');
    });

    const note = useFallback ? ' (simplified \u2014 CSP blocked CSS keyframes)' : '';
    return { success: true, message: `\u2713 Applied "${animName}" animation to ${elements.length} ${label}.${note}` };
  };

  window.__overlaybox_ANIM_MAP = ANIM_MAP;

})();
