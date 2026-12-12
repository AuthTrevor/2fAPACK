import { decodeBase32, generateTotp } from "./totp.mjs";

const message = (id, substitutions) => chrome.i18n.getMessage(id, substitutions);
for (const element of document.querySelectorAll("[data-i18n]")) {
  const text = message(element.dataset.i18n);
  if (!text) {
    throw new Error(`Missing localization message: ${element.dataset.i18n}`);
  }
  element.textContent = text;
}

document.documentElement.lang = chrome.i18n.getUILanguage().toLowerCase().startsWith("fr") ? "fr" : "en";
document.title = message("extensionName");

const form = document.querySelector("#totp-form");
const secretInput = document.querySelector("#secret");
const result = document.querySelector("#result");
const codeOutput = document.querySelector("#code");
const countdown = document.querySelector("#countdown");
const status = document.querySelector("#status");
const clearButton = document.querySelector("#clear-button");
let secret = null;
let activeCounter = null;
let intervalId = null;
let updatePending = false;

function clearSecret() {
  if (secret) {
    secret.fill(0);
  }
  secret = null;
  activeCounter = null;
  result.hidden = true;
  codeOutput.textContent = "------";
  clearButton.disabled = true;
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

async function refreshCode() {
  if (!secret || updatePending) {
    return;
  }
  updatePending = true;
  const currentSecret = secret;
  try {
    const now = Date.now();
    const counter = Math.floor(now / 30_000);
    if (counter !== activeCounter) {
      const code = await generateTotp(currentSecret, now);
      if (secret !== currentSecret) {
        return;
      }
      codeOutput.textContent = code;
      activeCounter = counter;
    }
    countdown.textContent = message("secondsRemaining", String(30 - Math.floor((now % 30_000) / 1000)));
  } catch {
    clearSecret();
    status.textContent = message("generationError");
  } finally {
    updatePending = false;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearSecret();
  status.textContent = "";
  try {
    secret = decodeBase32(secretInput.value);
    secretInput.value = "";
    result.hidden = false;
    clearButton.disabled = false;
    status.textContent = message("localOnlyNotice");
    await refreshCode();
    if (secret) {
      intervalId = setInterval(refreshCode, 1000);
    }
  } catch (error) {
    clearSecret();
    status.textContent = message(error.message === "invalid-secret" ? "invalidSecret" : "generationError");
    if (error.message !== "invalid-secret") {
      throw error;
    }
  }
});

clearButton.addEventListener("click", () => {
  clearSecret();
  status.textContent = message("privacyNotice");
});

window.addEventListener("pagehide", clearSecret);
