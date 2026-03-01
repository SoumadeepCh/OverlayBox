// OverlayBox — NLP Command Parser (Phase 2)
// Converts a human-typed command string into a structured action object.

(function () {
  'use strict';

  // ─── Maps ─────────────────────────────────────────────────────────────────────

  /**
   * Maps canonical action names to their aliases.
   * Resolved BEFORE regex matching so patterns stay clean.
   */
  const ACTION_ALIASES = {
    make:     ['make', 'set', 'turn', 'color', 'colour'],
    hide:     ['hide', 'remove', 'invisible', 'disappear'],
    show:     ['show', 'reveal', 'display', 'visible', 'unhide'],
    increase: ['increase', 'enlarge', 'bigger', 'larger', 'grow', 'boost'],
    decrease: ['decrease', 'shrink', 'smaller', 'reduce', 'lower'],
    change:   ['change', 'switch', 'toggle', 'apply', 'enable'],
  };

  /** Normalised target word → CSS selector + friendly label */
  const TARGET_MAP = {
    heading:    { selector: 'h1,h2,h3,h4,h5,h6', label: 'headings' },
    headings:   { selector: 'h1,h2,h3,h4,h5,h6', label: 'headings' },
    h1:         { selector: 'h1',                 label: 'h1' },
    h2:         { selector: 'h2',                 label: 'h2' },
    h3:         { selector: 'h3',                 label: 'h3' },
    title:      { selector: 'h1,h2',              label: 'titles' },
    titles:     { selector: 'h1,h2',              label: 'titles' },
    paragraph:  { selector: 'p',                  label: 'paragraphs' },
    paragraphs: { selector: 'p',                  label: 'paragraphs' },
    text:       { selector: 'p,li,span,td',       label: 'text' },
    link:       { selector: 'a',                  label: 'links' },
    links:      { selector: 'a',                  label: 'links' },
    image:      { selector: 'img',                label: 'images' },
    images:     { selector: 'img',                label: 'images' },
    button:     { selector: 'button,input[type="button"],input[type="submit"]', label: 'buttons' },
    buttons:    { selector: 'button,input[type="button"],input[type="submit"]', label: 'buttons' },
    nav:        { selector: 'nav,header',         label: 'navigation' },
    navigation: { selector: 'nav,header',         label: 'navigation' },
    footer:     { selector: 'footer',             label: 'footer' },
    sidebar:    { selector: 'aside,[class*="sidebar"],[id*="sidebar"]', label: 'sidebar' },
    number:     { selector: null,                 label: 'numbers', special: 'numbers' },
    numbers:    { selector: null,                 label: 'numbers', special: 'numbers' },
  };

  /** Named colour → CSS colour value */
  const COLOR_MAP = {
    red:       '#ef4444',
    crimson:   '#dc2626',
    orange:    '#f97316',
    amber:     '#f59e0b',
    yellow:    '#facc15',
    lime:      '#84cc16',
    green:     '#22c55e',
    teal:      '#14b8a6',
    cyan:      '#06b6d4',
    blue:      '#3b82f6',
    indigo:    '#6366f1',
    violet:    '#8b5cf6',
    purple:    '#a855f7',
    pink:      '#ec4899',
    rose:      '#f43f5e',
    white:     '#ffffff',
    black:     '#000000',
    gray:      '#6b7280',
    grey:      '#6b7280',
    silver:    '#cbd5e1',
    gold:      '#eab308',
    transparent: 'transparent',
  };

  // ─── Normalise input ──────────────────────────────────────────────────────────

  /**
   * Lowercase, trim, collapse whitespace.
   * Preserve content inside quotes for "text containing" patterns.
   */
  function normalise(raw) {
    return raw.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  // ─── Resolve action alias ─────────────────────────────────────────────────────

  function resolveAction(word) {
    for (const [canonical, aliases] of Object.entries(ACTION_ALIASES)) {
      if (aliases.includes(word)) return canonical;
    }
    return null;
  }

  // ─── Colour resolver ──────────────────────────────────────────────────────────

  function resolveColor(word) {
    if (!word) return null;
    word = word.toLowerCase().trim();
    if (COLOR_MAP[word]) return { name: word, value: COLOR_MAP[word] };
    // Support bare hex or any valid CSS color keyword
    if (/^#[0-9a-f]{3,8}$/i.test(word) || /^rgb/.test(word)) {
      return { name: word, value: word };
    }
    return null;
  }

  // ─── Pattern rules (evaluated in order, first match wins) ────────────────────

  const RULES = [

    // ── "make numbers <color>" ──────────────────────────────────────────────────
    {
      name: 'numbers_color',
      regex: /^(?:make|set|turn|color|colour)\s+numbers?\s+(\w+)$/,
      parse(m) {
        const color = resolveColor(m[1]);
        if (!color) return null;
        return { action: 'style', target: 'numbers', special: 'numbers', property: 'color', value: color.value, label: 'numbers', raw: m.input };
      },
    },

    // ── "make text containing "word" <color>" ───────────────────────────────────
    {
      name: 'text_containing_color',
      regex: /^(?:make|set|turn|color|colour)\s+text\s+containing\s+"([^"]+)"\s+(\w+)$/,
      parse(m) {
        const color = resolveColor(m[2]);
        if (!color) return null;
        return { action: 'style', target: 'text_containing', special: 'text_containing', word: m[1], property: 'color', value: color.value, label: `text containing "${m[1]}"`, raw: m.input };
      },
    },

    // ── "make text containing 'word' <color>" (single quotes) ──────────────────
    {
      name: 'text_containing_color_sq',
      regex: /^(?:make|set|turn|color|colour)\s+text\s+containing\s+'([^']+)'\s+(\w+)$/,
      parse(m) {
        const color = resolveColor(m[2]);
        if (!color) return null;
        return { action: 'style', target: 'text_containing', special: 'text_containing', word: m[1], property: 'color', value: color.value, label: `text containing "${m[1]}"`, raw: m.input };
      },
    },

    // ── "make text containing word <color>" (no quotes) ────────────────────────
    {
      name: 'text_containing_color_nq',
      regex: /^(?:make|set|turn|color|colour)\s+text\s+containing\s+(\S+)\s+(\w+)$/,
      parse(m) {
        const color = resolveColor(m[2]);
        if (!color) return null;
        return { action: 'style', target: 'text_containing', special: 'text_containing', word: m[1], property: 'color', value: color.value, label: `text containing "${m[1]}"`, raw: m.input };
      },
    },

    // ── "make <target> background <color>" ──────────────────────────────────────
    {
      name: 'make_target_bg_color',
      regex: /^(?:make|set|turn)\s+(\w+)\s+background\s+(\w+)$/,
      parse(m) {
        const tgt   = TARGET_MAP[m[1]];
        const color = resolveColor(m[2]);
        if (!tgt || !color || tgt.special) return null;
        return { action: 'style', target: m[1], selector: tgt.selector, property: 'backgroundColor', value: color.value, label: tgt.label, raw: m.input };
      },
    },

    // ── "make <target> <color>" ──────────────────────────────────────────────────
    {
      name: 'make_target_color',
      regex: /^(?:make|set|turn|color|colour)\s+(\w+)\s+(\w+)$/,
      parse(m) {
        const tgt   = TARGET_MAP[m[1]];
        const color = resolveColor(m[2]);
        if (!tgt || !color) return null;
        if (tgt.special === 'numbers') {
          return { action: 'style', target: 'numbers', special: 'numbers', property: 'color', value: color.value, label: 'numbers', raw: m.input };
        }
        return { action: 'style', target: m[1], selector: tgt.selector, property: 'color', value: color.value, label: tgt.label, raw: m.input };
      },
    },

    // ── "hide <target>" ─────────────────────────────────────────────────────────
    {
      name: 'hide_target',
      regex: /^(?:hide|remove|invisible|disappear)\s+(\w+)$/,
      parse(m) {
        const tgt = TARGET_MAP[m[1]];
        if (!tgt || tgt.special) return null;
        return { action: 'hide', target: m[1], selector: tgt.selector, label: tgt.label, raw: m.input };
      },
    },

    // ── "show <target>" ─────────────────────────────────────────────────────────
    {
      name: 'show_target',
      regex: /^(?:show|reveal|display|visible|unhide)\s+(\w+)$/,
      parse(m) {
        const tgt = TARGET_MAP[m[1]];
        if (!tgt || tgt.special) return null;
        return { action: 'show', target: m[1], selector: tgt.selector, label: tgt.label, raw: m.input };
      },
    },

    // ── "change background to dark" / "dark mode" ───────────────────────────────
    {
      name: 'background_dark',
      regex: /^(?:change\s+)?(?:background|bg)\s+(?:to\s+)?dark(?:\s+mode)?$|^dark\s+mode$/,
      parse(m) {
        return { action: 'background', mode: 'dark', raw: m.input };
      },
    },

    // ── "change background to light" / "light mode" ─────────────────────────────
    {
      name: 'background_light',
      regex: /^(?:change\s+)?(?:background|bg)\s+(?:to\s+)?light(?:\s+mode)?$|^light\s+mode$/,
      parse(m) {
        return { action: 'background', mode: 'light', raw: m.input };
      },
    },

    // ── "change background to <color>" ──────────────────────────────────────────
    {
      name: 'background_color',
      regex: /^(?:change\s+)?(?:background|bg)\s+(?:to\s+)?(\w+)$/,
      parse(m) {
        const color = resolveColor(m[1]);
        if (!color) return null;
        return { action: 'background', mode: 'color', value: color.value, raw: m.input };
      },
    },

    // ── "increase heading size" ──────────────────────────────────────────────────
    {
      name: 'increase_heading_size',
      regex: /^(?:increase|enlarge|bigger|larger|grow|boost)\s+(?:heading|headings?|h[1-6])?\s*(?:font\s*)?size$/,
      parse(m) {
        return { action: 'fontSize', direction: 'increase', selector: 'h1,h2,h3,h4,h5,h6', label: 'headings', raw: m.input };
      },
    },

    // ── "decrease heading size" ──────────────────────────────────────────────────
    {
      name: 'decrease_heading_size',
      regex: /^(?:decrease|shrink|smaller|reduce|lower)\s+(?:heading|headings?|h[1-6])?\s*(?:font\s*)?size$/,
      parse(m) {
        return { action: 'fontSize', direction: 'decrease', selector: 'h1,h2,h3,h4,h5,h6', label: 'headings', raw: m.input };
      },
    },

    // ── "increase <target> size" (generic) ──────────────────────────────────────
    {
      name: 'increase_target_size',
      regex: /^(?:increase|enlarge|bigger|larger|grow|boost)\s+(\w+)\s+(?:font\s*)?size$/,
      parse(m) {
        const tgt = TARGET_MAP[m[1]];
        if (!tgt || tgt.special) return null;
        return { action: 'fontSize', direction: 'increase', selector: tgt.selector, label: tgt.label, raw: m.input };
      },
    },

    // ── "decrease <target> size" (generic) ──────────────────────────────────────
    {
      name: 'decrease_target_size',
      regex: /^(?:decrease|shrink|smaller|reduce|lower)\s+(\w+)\s+(?:font\s*)?size$/,
      parse(m) {
        const tgt = TARGET_MAP[m[1]];
        if (!tgt || tgt.special) return null;
        return { action: 'fontSize', direction: 'decrease', selector: tgt.selector, label: tgt.label, raw: m.input };
      },
    },

    // ── "bold <target>" ──────────────────────────────────────────────────────────
    {
      name: 'bold_target',
      regex: /^(?:bold|embolden|make\s+bold)\s+(\w+)$/,
      parse(m) {
        const tgt = TARGET_MAP[m[1]];
        if (!tgt || tgt.special) return null;
        return { action: 'style', target: m[1], selector: tgt.selector, property: 'fontWeight', value: 'bold', label: tgt.label, raw: m.input };
      },
    },

    // ── "italic <target>" ────────────────────────────────────────────────────────
    {
      name: 'italic_target',
      regex: /^(?:italic|italicise|italicize)\s+(\w+)$/,
      parse(m) {
        const tgt = TARGET_MAP[m[1]];
        if (!tgt || tgt.special) return null;
        return { action: 'style', target: m[1], selector: tgt.selector, property: 'fontStyle', value: 'italic', label: tgt.label, raw: m.input };
      },
    },

    // ── "underline <target>" ────────────────────────────────────────────────────
    {
      name: 'underline_target',
      regex: /^(?:underline)\s+(\w+)$/,
      parse(m) {
        const tgt = TARGET_MAP[m[1]];
        if (!tgt || tgt.special) return null;
        return { action: 'style', target: m[1], selector: tgt.selector, property: 'textDecoration', value: 'underline', label: tgt.label, raw: m.input };
      },
    },

    // ──────────────────────────── PHASE 4 RULES ─────────────────────────────────

    // ── Theme preset: "cyberpunk mode" / "apply theme minimal" ──────────────────
    {
      name: 'theme_mode',
      regex: /^(?:apply\s+)?(?:theme\s+)?(\w+)\s+(?:mode|theme)$|^(?:apply\s+)?theme\s+(\w+)$/,
      parse(m) {
        const name = (m[1] || m[2] || '').toLowerCase();
        const valid = ['cyberpunk', 'minimal', 'retro', 'neon', 'newspaper'];
        if (!valid.includes(name)) return null;
        return { action: 'theme', theme: name, raw: m.input };
      },
    },

    // ── Animation: "make headings bounce" / "animate links fade" ────────────────
    {
      name: 'animate_target',
      regex: /^(?:make|animate|add)\s+(\w+)\s+(bounce|shake|pulse|fade|spin|glow|float|rainbow|wobble|wiggle|blink|flicker)$/,
      parse(m) {
        const tgt = window.__overlaybox_TARGET_MAP
          ? window.__overlaybox_TARGET_MAP[m[1]]
          : null;
        if (!tgt || tgt.special) return null;
        return { action: 'animate', target: m[1], selector: tgt.selector, label: tgt.label, animation: m[2], raw: m.input };
      },
    },

    // ── Animation: "add bounce effect" / "add fade effect" ──────────────────────
    {
      name: 'add_anim_effect',
      regex: /^add\s+(bounce|shake|pulse|fade|spin|glow|float|rainbow|wobble|wiggle|blink|flicker)\s+(?:effect|animation)?$/,
      parse(m) {
        return { action: 'animate', target: 'headings', selector: 'h1,h2,h3,h4,h5,h6', label: 'headings', animation: m[1], raw: m.input };
      },
    },

    // ── Focus mode: "blur everything except headings" ────────────────────────────
    {
      name: 'blur_except',
      regex: /^blur\s+everything\s+except\s+(\w+)$/,
      parse(m) {
        const tgt = window.__overlaybox_TARGET_MAP
          ? window.__overlaybox_TARGET_MAP[m[1]]
          : null;
        const selector = tgt ? tgt.selector : m[1];
        return { action: 'focusBlur', keepSelector: selector, keepLabel: m[1], raw: m.input };
      },
    },

    // ── Focus mode: "highlight important words" / "highlight <word>" ─────────────
    {
      name: 'highlight_word',
      regex: /^highlight\s+(?:important\s+)?(?:words?|text\s+)?(.+)$/,
      parse(m) {
        const word = m[1].replace(/^["']|["']$/g, '').trim();
        return { action: 'highlight', word, raw: m.input };
      },
    },

    // ── Focus mode: "focus mode" ──────────────────────────────────────────────────
    {
      name: 'focus_mode',
      regex: /^focus\s+mode$/,
      parse(m) {
        return { action: 'focusMode', raw: m.input };
      },
    },

    // ── Macro: save — "save macro <name>: cmd1; cmd2" ───────────────────────────
    {
      name: 'save_macro',
      regex: /^save\s+macro\s+([\w-]+)\s*:\s*(.+)$/,
      parse(m) {
        const cmds = m[2].split(/\s*;\s*/).map(s => s.trim()).filter(Boolean);
        return { action: 'saveMacro', name: m[1], commands: cmds, raw: m.input };
      },
    },

    // ── Macro: run — "run macro <name>" / "macro <name>" ────────────────────────
    {
      name: 'run_macro',
      regex: /^(?:run\s+)?macro\s+([\w-]+)$/,
      parse(m) {
        return { action: 'runMacro', name: m[1], raw: m.input };
      },
    },

    // ── Macro: list ──────────────────────────────────────────────────────────────
    {
      name: 'list_macros',
      regex: /^(?:list|show)\s+macros?$/,
      parse(m) {
        return { action: 'listMacros', raw: m.input };
      },
    },

    // ── Macro: delete ────────────────────────────────────────────────────────────
    {
      name: 'delete_macro',
      regex: /^(?:delete|remove)\s+macro\s+([\w-]+)$/,
      parse(m) {
        return { action: 'deleteMacro', name: m[1], raw: m.input };
      },
    },

    // ── Site rules: "save rule" / "persist this" ─────────────────────────────────
    {
      name: 'save_rule',
      regex: /^(?:save|persist)\s+(?:this\s+)?rule\s+(.+)$/,
      parse(m) {
        return { action: 'saveRule', command: m[1].trim(), raw: m.input };
      },
    },

    // ── Site rules: list ─────────────────────────────────────────────────────────
    {
      name: 'list_rules',
      regex: /^(?:list|show)\s+(?:site\s+)?rules?$/,
      parse(m) {
        return { action: 'listRules', raw: m.input };
      },
    },

    // ── Site rules: clear ────────────────────────────────────────────────────────
    {
      name: 'clear_rules',
      regex: /^clear\s+(?:site\s+)?rules?$/,
      parse(m) {
        return { action: 'clearRules', raw: m.input };
      },
    },

    // ── Reset theme ──────────────────────────────────────────────────────────────
    {
      name: 'reset_theme',
      regex: /^(?:reset|remove|clear)\s+theme$/,
      parse(m) {
        return { action: 'resetTheme', raw: m.input };
      },
    },

  ];

  // ─── Main parse function ──────────────────────────────────────────────────────

  /**
   * Parse a natural-language command string into a structured action object.
   *
   * @param {string} rawText
   * @returns {{ action: string, [key: string]: any } | { action: 'error', message: string, raw: string }}
   */
  window.overlaybox_parse = function parseCommand(rawText) {
    const norm = normalise(rawText);
    console.log('[OverlayBox parser] Input:', rawText, '→', norm);

    for (const rule of RULES) {
      const match = norm.match(rule.regex);
      if (match) {
        match.input = rawText; // carry original for logging
        const result = rule.parse(match);
        if (result) {
          console.log(`[OverlayBox parser] Rule matched: ${rule.name}`, result);
          return result;
        }
      }
    }

    // No match
    console.warn('[OverlayBox parser] No rule matched:', norm);
    return {
      action: 'error',
      message: `Unknown command: "${rawText}". Try: "make headings red", "hide images", "dark mode", "cyberpunk mode", "make headings bounce", "save macro night: dark mode; make headings glow".`,
      raw: rawText,
    };
  };

  // Expose maps for debugging / Phase 3 use
  window.__overlaybox_TARGET_MAP = TARGET_MAP;
  window.__overlaybox_COLOR_MAP  = COLOR_MAP;

})();
