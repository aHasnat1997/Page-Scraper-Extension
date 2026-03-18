// Content script - runs on the page being scraped

import { DataExtractor, ScrapedData } from "./utils";

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scrapeData") {
    try {
      const data = DataExtractor.extractPageData();
      sendResponse({
        success: true,
        data,
      });
    } catch (error) {
      console.error("Scraping error:", error);
      sendResponse({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  if (request.action === "checkNextPage") {
    try {
      const nextButton = findNextButton();
      sendResponse({
        hasNext: nextButton !== null,
      });
    } catch (error) {
      sendResponse({
        hasNext: false,
      });
    }
  }

  if (request.action === "clickNextPage") {
    try {
      const nextButton = findNextButton();
      if (nextButton) {
        nextButton.click();
        sendResponse({
          success: true,
        });
      } else {
        sendResponse({
          success: false,
          error: "Next button not found",
        });
      }
    } catch (error) {
      sendResponse({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
});

/**
 * Find the next page button
 */
function findNextButton(): HTMLElement | null {
  const nextPatterns = [
    // Common next button texts
    'a:contains("Next")',
    'button:contains("Next")',
    '[aria-label="Next"]',
    '[class*="next"]:not([class*="disabled"])',
    'a[rel="next"]',
    ".pagination a:last-of-type",
    // Daraz
    'a[class*="next"]',
    'button[class*="next"]',
    // Amazon
    ".s-pagination-next",
    "a.s-pagination-next",
    // eBay
    ".pagination-next",
    // Generic patterns
    'a[class*="pagination"] a:last-child',
  ];

  for (const pattern of nextPatterns) {
    try {
      const button = document.querySelector(pattern);
      if (button && !button.classList.contains("disabled")) {
        // Check if it's actually clickable and has href or is a button
        if (
          button instanceof HTMLAnchorElement ||
          button instanceof HTMLButtonElement
        ) {
          // Make sure it's not disabled
          if (
            !button.hasAttribute("disabled") &&
            button.offsetParent !== null
          ) {
            // Check if it looks like it would navigate
            const text = button.textContent?.toLowerCase() || "";
            const href = button instanceof HTMLAnchorElement ? button.href : "";

            if (
              text.includes("next") ||
              text.includes(">") ||
              text.includes("→") ||
              href
            ) {
              return button;
            }
          }
        }
      }
    } catch (e) {
      // Continue to next pattern
    }
  }

  // Fallback: look for any link/button that looks like next
  const allLinks = Array.from(
    document.querySelectorAll("a, button"),
  ) as HTMLElement[];
  for (const link of allLinks) {
    const text = (link.textContent || "").trim().toLowerCase();
    if (
      text === "next" ||
      text === "next page" ||
      text === ">" ||
      text === "»"
    ) {
      if (!link.hasAttribute("disabled") && link.offsetParent !== null) {
        return link;
      }
    }
  }

  return null;
}

// Optionally highlight elements when content script loads
console.log("Page Scraper content script loaded");
