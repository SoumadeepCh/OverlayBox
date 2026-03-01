// OverlayBox — Theme Presets (Phase 4)
// Named CSS themes injected as <style> tags into the page.
// Each theme defines a full set of CSS overrides keyed under a unique data attribute
// on <html> so they can be removed cleanly on rollback.

(function () {
  'use strict';

  const THEME_ATTR      = 'data-ob-theme';
  const THEME_STYLE_ID  = '__ob_theme_style__';

  // ─── Theme Definitions ────────────────────────────────────────────────────────

  const THEMES = {

    cyberpunk: {
      label: 'Cyberpunk',
      css: `
        [data-ob-theme="cyberpunk"] body {
          background: #0a0014 !important;
          color: #00ffff !important;
          font-family: 'Courier New', monospace !important;
        }
        [data-ob-theme="cyberpunk"] h1,[data-ob-theme="cyberpunk"] h2,
        [data-ob-theme="cyberpunk"] h3,[data-ob-theme="cyberpunk"] h4 {
          color: #ff00ff !important;
          text-shadow: 0 0 10px #ff00ff, 0 0 20px #ff00ff80 !important;
          letter-spacing: 0.1em !important;
        }
        [data-ob-theme="cyberpunk"] a { color: #00ffcc !important; text-decoration: underline !important; }
        [data-ob-theme="cyberpunk"] p { color: #b0e0e0 !important; }
        [data-ob-theme="cyberpunk"] button, [data-ob-theme="cyberpunk"] input[type="button"],
        [data-ob-theme="cyberpunk"] input[type="submit"] {
          background: #ff00ff !important; color: #000 !important;
          border: 2px solid #00ffff !important; border-radius: 0 !important;
          text-transform: uppercase !important; letter-spacing: 0.1em !important;
        }
        [data-ob-theme="cyberpunk"] img { filter: saturate(2) hue-rotate(180deg) !important; }
        [data-ob-theme="cyberpunk"] ::selection { background: #ff00ff !important; color: #000 !important; }
      `,
    },

    minimal: {
      label: 'Minimal',
      css: `
        [data-ob-theme="minimal"] body {
          background: #fafafa !important;
          color: #1a1a1a !important;
          font-family: 'Georgia', serif !important;
          font-size: 18px !important;
          line-height: 1.8 !important;
          max-width: 720px !important;
          margin: 0 auto !important;
          padding: 40px 20px !important;
        }
        [data-ob-theme="minimal"] h1,[data-ob-theme="minimal"] h2,
        [data-ob-theme="minimal"] h3,[data-ob-theme="minimal"] h4 {
          color: #111 !important; font-weight: 700 !important;
          border: none !important; text-shadow: none !important;
        }
        [data-ob-theme="minimal"] a { color: #333 !important; text-decoration: underline !important; }
        [data-ob-theme="minimal"] img { max-width: 100% !important; filter: grayscale(30%) !important; }
        [data-ob-theme="minimal"] nav, [data-ob-theme="minimal"] aside,
        [data-ob-theme="minimal"] footer, [data-ob-theme="minimal"] header,
        [data-ob-theme="minimal"] .sidebar, [data-ob-theme="minimal"] [class*="ad"] {
          display: none !important;
        }
        [data-ob-theme="minimal"] button { display: none !important; }
      `,
    },

    retro: {
      label: 'Retro',
      css: `
        [data-ob-theme="retro"] body {
          background: #f5e6c8 !important;
          color: #3b2d1a !important;
          font-family: 'Courier New', monospace !important;
          font-size: 16px !important;
        }
        [data-ob-theme="retro"] h1,[data-ob-theme="retro"] h2,
        [data-ob-theme="retro"] h3,[data-ob-theme="retro"] h4 {
          color: #8b1a1a !important;
          text-transform: uppercase !important;
          letter-spacing: 0.05em !important;
          border-bottom: 2px solid #3b2d1a !important;
        }
        [data-ob-theme="retro"] a { color: #8b1a1a !important; }
        [data-ob-theme="retro"] body::before {
          content: '';
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px);
          pointer-events: none; z-index: 999998;
        }
        [data-ob-theme="retro"] p { text-indent: 1.5em !important; }
      `,
    },

    neon: {
      label: 'Neon',
      css: `
        [data-ob-theme="neon"] body {
          background: #05001a !important;
          color: #e0e0ff !important;
          font-family: system-ui, sans-serif !important;
        }
        [data-ob-theme="neon"] h1,[data-ob-theme="neon"] h2 {
          color: #39ff14 !important;
          text-shadow: 0 0 8px #39ff14, 0 0 24px #39ff1480 !important;
        }
        [data-ob-theme="neon"] h3,[data-ob-theme="neon"] h4 {
          color: #ff6fff !important;
          text-shadow: 0 0 8px #ff6fff !important;
        }
        [data-ob-theme="neon"] a {
          color: #00d4ff !important;
          text-shadow: 0 0 6px #00d4ff80 !important;
        }
        [data-ob-theme="neon"] button, [data-ob-theme="neon"] input[type="button"] {
          background: transparent !important;
          border: 2px solid #39ff14 !important;
          color: #39ff14 !important;
          box-shadow: 0 0 8px #39ff1480 !important;
          border-radius: 4px !important;
        }
        [data-ob-theme="neon"] ::selection { background: #39ff14 !important; color: #000 !important; }
      `,
    },

    newspaper: {
      label: 'Newspaper',
      css: `
        [data-ob-theme="newspaper"] body {
          background: #f0ead6 !important;
          color: #1a1208 !important;
          font-family: 'Times New Roman', Times, serif !important;
          column-count: 2 !important;
          column-gap: 2em !important;
          padding: 20px !important;
          filter: sepia(20%) !important;
        }
        [data-ob-theme="newspaper"] h1 {
          column-span: all !important;
          font-size: 2.5em !important;
          text-align: center !important;
          border-bottom: 3px double #1a1208 !important;
          padding-bottom: 8px !important;
          text-transform: uppercase !important;
          letter-spacing: 0.05em !important;
        }
        [data-ob-theme="newspaper"] h2,[data-ob-theme="newspaper"] h3 {
          font-size: 1.1em !important;
          border-bottom: 1px solid #1a1208 !important;
          text-transform: uppercase !important;
        }
        [data-ob-theme="newspaper"] a { color: #1a1208 !important; }
        [data-ob-theme="newspaper"] img { filter: grayscale(80%) sepia(20%) !important; max-width: 100% !important; }
        [data-ob-theme="newspaper"] p { text-indent: 1em !important; margin: 0.3em 0 !important; }
      `,
    },
  };

  // ─── Apply / Remove theme ─────────────────────────────────────────────────────

  /**
   * Apply a named theme to the page.
   * Removes any existing theme first.
   * @param {string} themeName
   * @returns {{ success: boolean, message: string }}
   */
  window.overlaybox_applyTheme = function applyTheme(themeName) {
    const theme = THEMES[themeName];
    if (!theme) {
      const available = Object.keys(THEMES).join(', ');
      return { success: false, message: `Unknown theme "${themeName}". Available: ${available}.` };
    }

    // Remove existing theme
    removeTheme(false);

    // Inject style tag — wrapped in try/catch for strict CSP sites
    const styleEl = document.createElement('style');
    styleEl.id          = THEME_STYLE_ID;
    styleEl.textContent = theme.css;
    let injected = false;
    try {
      document.head.appendChild(styleEl);
      injected = true;
    } catch (e) {
      // CSP blocked style tag — fall back to inline styles on body
      injected = false;
    }

    // Mark html element so CSS selectors activate
    document.documentElement.setAttribute(THEME_ATTR, themeName);

    // CSP fallback: apply basic inline styles for major theme properties
    if (!injected) {
      const FALLBACK = {
        cyberpunk:  { background: '#0a0014', color: '#00ffff' },
        minimal:    { background: '#fafafa', color: '#1a1a1a', fontFamily: 'Georgia, serif' },
        retro:      { background: '#f5e6c8', color: '#3b2d1a', fontFamily: 'Courier New, monospace' },
        neon:       { background: '#05001a', color: '#e0e0ff' },
        newspaper:  { background: '#f0ead6', color: '#1a1208', fontFamily: 'Times New Roman, serif' },
      };
      const fb = FALLBACK[themeName];
      if (fb && document.body) {
        Object.assign(document.body.style, fb);
        window.overlaybox_register(document.body, document.body.style.cssText, 'style');
      }
    }

    // Register rollback
    window.overlaybox_register(
      document.documentElement,
      document.documentElement.style.cssText,
      'style'
    );
    const origReset = window.overlaybox_resetAll;
    window.overlaybox_resetAll = function () {
      removeTheme(false);
      origReset();
    };

    const note = injected ? '' : ' (simplified \u2014 CSP blocked full theme injection)';
    return { success: true, message: `\u2713 Theme "${theme.label}" applied.${note}` };
  };

  function removeTheme(registerRollback = true) {
    const existing = document.getElementById(THEME_STYLE_ID);
    if (existing) existing.remove();
    document.documentElement.removeAttribute(THEME_ATTR);
  }

  window.overlaybox_removeTheme = removeTheme;
  window.__overlaybox_THEMES    = THEMES;

})();
