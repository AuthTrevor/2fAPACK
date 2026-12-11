# 2fAPACK

An MFA client intended to decrypt codes with a user-provided key.

## Browser extension starter

This repository includes a minimal Manifest V3 popup with English and French UI localization through the browser's built-in `chrome.i18n` API. The extension selects its language from the browser locale and needs no permissions.

The starter does **not** decrypt codes. The encrypted payload format, encryption algorithm, and key derivation are not specified yet, so no decryption behavior is assumed or implemented.

### Try it in Chrome or Chromium

1. Open `chrome://extensions` and enable **Developer mode**.
2. Select **Load unpacked** and choose this repository directory.
3. Open the extension popup. Its language follows the browser's supported locale (English or French).

Translations live in `_locales/<locale>/messages.json`; `popup.js` applies them using message IDs from `data-i18n` attributes.
