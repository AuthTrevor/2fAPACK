# 2fAPACK

A local-first browser extension that generates six-digit TOTP codes from a shared secret.

## Browser extension

The Manifest V3 popup supports English and French through the browser's built-in `chrome.i18n` API. It uses the RFC 6238 defaults: a 30-second time step, HMAC-SHA-1, and six digits. Enter a Base32-encoded TOTP shared secret to generate a code; the popup refreshes it as the time step changes.

The secret is processed locally, is not persisted or sent over the network, and is cleared from the popup's in-memory byte array when cleared or when the popup closes. The extension requests no permissions. This expects a standard TOTP shared secret, not an encrypted blob; it does not implement decryption or support custom algorithms/periods/digit counts.

### Try it in Chrome or Chromium

1. Open `chrome://extensions` and enable **Developer mode**.
2. Select **Load unpacked** and choose this repository directory.
3. Open the extension, enter a Base32 TOTP secret, and select **Generate code**.

Translations live in `_locales/<locale>/messages.json`; `popup.js` applies them using message IDs from `data-i18n` attributes.

### Tests

Run the RFC 6238 test vectors with Node.js:

```sh
node --test tests/totp.test.mjs
```
