// OverlayBox — Macro System (Phase 4)
// Lets users define named sequences of commands and replay them instantly.
// Macros are persisted to chrome.storage.local per-profile.

(function () {
  'use strict';

  const STORAGE_KEY = 'overlaybox_macros';

  // In-memory cache, loaded from storage on init
  let macros = {};

  // Load from storage
  chrome.storage.local.get([STORAGE_KEY], (data) => {
    if (data[STORAGE_KEY]) {
      try { macros = JSON.parse(data[STORAGE_KEY]); } catch (_) {}
    }
  });

  function save() {
    try {
      chrome.storage.local.set({ [STORAGE_KEY]: JSON.stringify(macros) });
    } catch (_) {}
  }

  // ─── Public API ───────────────────────────────────────────────────────────────

  /**
   * Save a macro.
   * @param {string} name
   * @param {string[]} commands — array of raw command strings
   * @returns {{ success: boolean, message: string }}
   */
  window.overlaybox_saveMacro = function saveMacro(name, commands) {
    if (!name || !name.trim()) return { success: false, message: 'Macro name cannot be empty.' };
    if (!commands || !commands.length) return { success: false, message: 'Macro must have at least one command.' };
    const key = name.trim().toLowerCase();
    macros[key] = commands.filter(Boolean);
    save();
    return { success: true, message: `✓ Macro "${key}" saved (${commands.length} command${commands.length > 1 ? 's' : ''}).` };
  };

  /**
   * List all saved macros.
   * @returns {{ success: boolean, message: string, macros: object }}
   */
  window.overlaybox_listMacros = function listMacros() {
    const keys = Object.keys(macros);
    if (!keys.length) return { success: false, message: 'No macros saved yet. Use: save macro <name>: cmd1; cmd2' };
    const list = keys.map((k) => `"${k}" (${macros[k].length} cmds)`).join(', ');
    return { success: true, message: `Macros: ${list}`, macros };
  };

  /**
   * Delete a macro.
   * @param {string} name
   * @returns {{ success: boolean, message: string }}
   */
  window.overlaybox_deleteMacro = function deleteMacro(name) {
    const key = name.trim().toLowerCase();
    if (!macros[key]) return { success: false, message: `No macro named "${key}".` };
    delete macros[key];
    save();
    return { success: true, message: `✓ Macro "${key}" deleted.` };
  };

  /**
   * Run a saved macro. Calls overlaybox_parse + overlaybox_execute for each command.
   * @param {string} name
   * @returns {{ success: boolean, message: string, results: object[] }}
   */
  window.overlaybox_runMacro = function runMacro(name) {
    const key = name.trim().toLowerCase();
    const cmds = macros[key];
    if (!cmds) return { success: false, message: `No macro named "${key}". Use "list macros" to see saved macros.` };

    const results = [];
    let allOk = true;

    cmds.forEach((cmd) => {
      try {
        const parsed = window.overlaybox_parse(cmd);
        const result = window.overlaybox_execute(parsed);
        results.push({ cmd, ...result });
        if (!result.success) allOk = false;
      } catch (err) {
        results.push({ cmd, success: false, message: err.message });
        allOk = false;
      }
    });

    const summary = allOk
      ? `✓ Macro "${key}" ran ${cmds.length} command${cmds.length > 1 ? 's' : ''} successfully.`
      : `Macro "${key}" finished with some errors (${results.filter(r => !r.success).length} failed).`;

    return { success: allOk, message: summary, results };
  };

  /**
   * Get all macro names (used by autocomplete).
   */
  window.overlaybox_getMacroNames = function getMacroNames() {
    return Object.keys(macros);
  };

  window.__overlaybox_macros = macros;

})();
