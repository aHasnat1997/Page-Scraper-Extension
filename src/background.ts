// Background service worker

chrome.runtime.onInstalled.addListener(() => {
  console.log("Page Scraper extension installed");
});

// Listen for tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") {
    // Inject content script when page loads
    if (tab.url && !tab.url.includes("chrome://")) {
      chrome.scripting
        .executeScript({
          target: { tabId: tabId },
          files: ["content.js"],
        })
        .catch((err) => {
          console.log("Could not inject content script:", err);
        });
    }
  }
});
