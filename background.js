// OverlayBox — Service Worker (Manifest V3 background)
// Handles extension lifecycle events and future message passing.

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[OverlayBox] Extension installed.');
  } else if (details.reason === 'update') {
    console.log(`[OverlayBox] Extension updated to v${chrome.runtime.getManifest().version}.`);
  }
});

// Relay messages between content scripts and any future popup/sidepanel.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[OverlayBox background] Message received:', message, 'from tab:', sender.tab?.id);

  if (message.type === 'ping') {
    sendResponse({ type: 'pong', status: 'ok' });
  }

  // Return true to keep the message channel open for async responses.
  return true;
});
