const language = chrome.i18n.getUILanguage().toLowerCase().split(/[-_]/, 1)[0];
document.documentElement.lang = language === "fr" ? "fr" : "en";

for (const element of document.querySelectorAll("[data-i18n]")) {
  const message = chrome.i18n.getMessage(element.dataset.i18n);
  if (!message) {
    throw new Error(`Missing localization message: ${element.dataset.i18n}`);
  }
  element.textContent = message;
}

document.title = chrome.i18n.getMessage("extensionName");
