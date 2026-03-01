// OverlayBox — Persistent Per-Site Rules (Phase 4)
// Saves commands against the current site's origin and re-runs them on load.

(function () {
  'use strict';

  const STORAGE_KEY = 'overlaybox_site_rules';

  let siteRules = {};
  const origin  = location.origin; // e.g. "https://example.com"

  // ─── Load & auto-run ──────────────────────────────────────────────────────────

  chrome.storage.local.get([STORAGE_KEY], (data) => {
    if (data[STORAGE_KEY]) {
      try { siteRules = JSON.parse(data[STORAGE_KEY]); } catch (_) {}
    }

    const rulesForSite = siteRules[origin] || [];
    if (rulesForSite.length) {
      // Wait for DOMContentLoaded before executing
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => autoRun(rulesForSite));
      } else {
        // DOM already ready (run_at: document_end)
        setTimeout(() => autoRun(rulesForSite), 300);
      }
    }
  });

  function autoRun(rules) {
    rules.forEach((cmd) => {
      try {
        const parsed = window.overlaybox_parse(cmd);
        window.overlaybox_execute(parsed);
      } catch (_) {}
    });
    console.log(`[OverlayBox] Auto-applied ${rules.length} rule(s) for ${origin}`);
  }

  function persist() {
    chrome.storage.local.set({ [STORAGE_KEY]: JSON.stringify(siteRules) });
  }

  // ─── Public API ───────────────────────────────────────────────────────────────

  /**
   * Add a command to persist for the current site.
   */
  window.overlaybox_addSiteRule = function addSiteRule(command) {
    if (!siteRules[origin]) siteRules[origin] = [];
    if (!siteRules[origin].includes(command)) {
      siteRules[origin].push(command);
      persist();
      return { success: true, message: `✓ Rule saved for ${origin}: "${command}"` };
    }
    return { success: false, message: `Rule already exists for this site.` };
  };

  /**
   * Remove all persistent rules for the current site.
   */
  window.overlaybox_clearSiteRules = function clearSiteRules() {
    const count = (siteRules[origin] || []).length;
    delete siteRules[origin];
    persist();
    return { success: true, message: `✓ Cleared ${count} rule(s) for ${origin}.` };
  };

  /**
   * List rules for the current site.
   */
  window.overlaybox_listSiteRules = function listSiteRules() {
    const rules = siteRules[origin] || [];
    if (!rules.length) return { success: false, message: `No persistent rules for ${origin}.` };
    return { success: true, message: `Rules for ${origin}: ${rules.map(r => `"${r}"`).join(', ')}`, rules };
  };

  window.__overlaybox_siteRules = siteRules;

})();
