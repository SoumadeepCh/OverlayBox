// OverlayBox — Rollback Registry
// Tracks every DOM modification so they can be fully undone.

(function () {
  'use strict';

  /**
   * Each entry shape:
   * {
   *   element: HTMLElement,
   *   originalInlineStyle: string,   // element.style.cssText before modification
   *   originalDisplay: string | null,
   *   addedSpans: HTMLElement[],     // spans injected into text nodes
   *   type: 'style' | 'visibility' | 'textSpan'
   * }
   */
  window.__overlaybox_modRegistry = window.__overlaybox_modRegistry || [];

  /**
   * Register a style-based modification for future rollback.
   * @param {HTMLElement} element
   * @param {string} originalInlineStyle  — element.style.cssText BEFORE modification
   * @param {'style'|'visibility'|'textSpan'} type
   * @param {HTMLElement[]} [addedSpans]  — spans injected for textSpan type
   */
  window.overlaybox_register = function register(element, originalInlineStyle, type, addedSpans = []) {
    window.__overlaybox_modRegistry.push({
      element,
      originalInlineStyle,
      type,
      addedSpans,
    });
  };

  /**
   * Undo all registered modifications and clear the registry.
   */
  window.overlaybox_resetAll = function resetAll() {
    const registry = window.__overlaybox_modRegistry;

    registry.forEach(({ element, originalInlineStyle, type, addedSpans }) => {
      try {
        if (type === 'textSpan') {
          // Unwrap injected spans: replace span with its text content
          addedSpans.forEach((span) => {
            if (span.parentNode) {
              const textNode = document.createTextNode(span.textContent);
              span.parentNode.replaceChild(textNode, span);
            }
          });
        } else {
          // Restore original inline style
          element.style.cssText = originalInlineStyle;
        }
      } catch (err) {
        console.warn('[OverlayBox rollback] Could not restore element:', err);
      }
    });

    // Normalize text nodes that may have been split
    try {
      document.body.normalize();
    } catch (_) {}

    window.__overlaybox_modRegistry = [];
    console.log('[OverlayBox] Rollback complete — all modifications undone.');
  };
})();
