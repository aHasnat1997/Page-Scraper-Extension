// Popup script - handles user interaction

interface ScrapedItem {
  [key: string]: string | number | boolean | null;
}

interface ScrapedData {
  items: ScrapedItem[];
  pageTitle: string;
  pageUrl: string;
  scrapedAt: string;
}

class PopupController {
  private scrapedData: ScrapedData | null = null;
  private jsonData: string = "";
  private csvData: string = "";

  constructor() {
    this.setupEventListeners();
  }

  /**
   * Setup button event listeners
   */
  private setupEventListeners(): void {
    const scrapeBtn = document.getElementById("scrapeBtn");
    const downloadBtn = document.getElementById("downloadBtn");
    const copyBtn = document.getElementById("copyBtn");

    scrapeBtn?.addEventListener("click", () => this.handleScrape());
    downloadBtn?.addEventListener("click", () => this.handleDownload());
    copyBtn?.addEventListener("click", () => this.handleCopy());
  }

  /**
   * Handle scrape button click
   */
  private async handleScrape(): Promise<void> {
    const scrapeBtn = document.getElementById("scrapeBtn") as HTMLButtonElement;
    const status = document.getElementById("status");

    // Disable button and show loading
    scrapeBtn.disabled = true;
    scrapeBtn.textContent = "🔄 Scraping...";

    this.showStatus("Scraping page...", "info");

    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tab.id) {
        throw new Error("Could not identify active tab");
      }

      // Check if user wants to scrape all pages (with pagination)
      const scrapeAllPages =
        (document.getElementById("scrapeAllPagesCheckbox") as HTMLInputElement)
          ?.checked ?? false;

      if (scrapeAllPages) {
        // Scrape all pages with pagination
        this.scrapedData = await this.scrapeAllPages(tab.id);
      } else {
        // Scrape current page only
        this.scrapedData = await this.scrapePage(tab.id);
      }

      // Process data
      this.processData();

      // Update UI
      scrapeBtn.textContent = "✓ Scraping Complete";
      scrapeBtn.disabled = false;

      const itemCount = this.scrapedData?.items?.length || 0;
      const pageCountMsg = scrapeAllPages
        ? ` from all pages`
        : ` from the page`;
      this.showStatus(
        `Successfully scraped <span class="result-count">${itemCount} items</span>${pageCountMsg}`,
        "success",
      );

      this.displayResults();
      this.enableExportButtons();
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Unknown error occurred";
      console.error("Scraping error:", error);

      this.showStatus(`Error: ${errorMsg}`, "error");
      scrapeBtn.textContent = "Start Scraping";
      scrapeBtn.disabled = false;
    }
  }

  /**
   * Scrape a single page
   */
  private async scrapePage(tabId: number): Promise<ScrapedData> {
    // Inject content script
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["content.js"],
    });

    // Send message and wait for data
    const result = await chrome.tabs.sendMessage(tabId, {
      action: "scrapeData",
    });

    if (!result.success) {
      throw new Error(result.error || "Scraping failed");
    }

    return result.data;
  }

  /**
   * Scrape all pages with pagination
   */
  private async scrapeAllPages(tabId: number): Promise<ScrapedData> {
    const allItems: ScrapedItem[] = [];
    let pageCount = 0;
    let pageTitle = "";
    let pageUrl = "";
    let scrapedAt = new Date().toISOString();

    // Scrape first page
    const firstPageData = await this.scrapePage(tabId);
    allItems.push(...firstPageData.items);
    pageTitle = firstPageData.pageTitle;
    pageUrl = firstPageData.pageUrl;
    scrapedAt = firstPageData.scrapedAt;
    pageCount++;

    this.showStatus(
      `Scraped page ${pageCount}: ${allItems.length} items found...`,
      "info",
    );

    // Try to find and click next page button
    let hasNextPage = true;
    const maxPages = 10; // Limit to prevent infinite loops

    while (hasNextPage && pageCount < maxPages) {
      try {
        // Check if there's a next page
        const hasNext = await chrome.tabs.sendMessage(tabId, {
          action: "checkNextPage",
        });

        if (!hasNext.hasNext) {
          hasNextPage = false;
          break;
        }

        // Click next and wait for page to load
        await chrome.tabs.sendMessage(tabId, {
          action: "clickNextPage",
        });

        // Wait for page to load
        await this.wait(2000);

        // Scrape next page
        const pageData = await this.scrapePage(tabId);
        allItems.push(...pageData.items);
        pageCount++;

        this.showStatus(
          `Scraped page ${pageCount}: ${allItems.length} total items...`,
          "info",
        );
      } catch (error) {
        console.log("No more pages or error occurred:", error);
        hasNextPage = false;
      }
    }

    return {
      items: allItems,
      pageTitle: pageTitle,
      pageUrl: pageUrl,
      scrapedAt: scrapedAt,
    };
  }

  /**
   * Helper function to wait
   */
  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Process scraped data into JSON and CSV formats
   */
  private processData(): void {
    if (!this.scrapedData) return;

    // JSON format
    this.jsonData = JSON.stringify(this.scrapedData, null, 2);

    // CSV format
    this.csvData = this.convertToCSV(this.scrapedData);
  }

  /**
   * Convert data to CSV format
   */
  private convertToCSV(data: ScrapedData): string {
    if (data.items.length === 0) {
      return "No data to export";
    }

    // Get all unique keys
    const allKeys = new Set<string>();
    data.items.forEach((item) => {
      Object.keys(item).forEach((key) => allKeys.add(key));
    });

    const headers = Array.from(allKeys);
    const csvHeader = headers.map((h) => this.escapeCSV(h)).join(",");

    const csvRows = data.items.map((item) => {
      return headers
        .map((header) => {
          const value = item[header];
          return this.escapeCSV(String(value || ""));
        })
        .join(",");
    });

    return [csvHeader, ...csvRows].join("\n");
  }

  /**
   * Escape CSV values
   */
  private escapeCSV(value: string): string {
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  /**
   * Display results in UI
   */
  private displayResults(): void {
    const resultsDiv = document.getElementById("results");
    if (!resultsDiv || !this.scrapedData) return;

    resultsDiv.innerHTML = "";

    const itemCount = this.scrapedData.items.length;
    const dataPreview = this.scrapedData.items
      .slice(0, 3)
      .map((item) => {
        const fields = Object.entries(item)
          .slice(0, 2)
          .map(
            ([k, v]) =>
              `<strong>${k}:</strong> ${String(v).substring(0, 30)}...`,
          )
          .join("<br>");
        return `<div class="result-item">${fields}</div>`;
      })
      .join("");

    resultsDiv.innerHTML = `
            <div style="margin-bottom: 8px; font-weight: 600;">Found ${itemCount} items</div>
            ${itemCount > 0 ? `<div style="font-size: 11px; opacity: 0.9;">Preview:</div>${dataPreview}` : ""}
        `;
    resultsDiv.style.display = "block";
  }

  /**
   * Handle download button click
   */
  private handleDownload(): void {
    const exportJSON = (
      document.getElementById("exportJSON") as HTMLInputElement
    ).checked;
    const exportCSV = (document.getElementById("exportCSV") as HTMLInputElement)
      .checked;

    if (!exportJSON && !exportCSV) {
      this.showStatus("Select at least one format to export", "error");
      return;
    }

    if (!this.scrapedData) return;

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, -5);
    const filename = `scraped-data-${timestamp}`;

    if (exportJSON) {
      this.downloadFile(this.jsonData, `${filename}.json`, "application/json");
    }

    if (exportCSV) {
      this.downloadFile(this.csvData, `${filename}.csv`, "text/csv");
    }

    this.showStatus("📥 Download started", "success");
  }

  /**
   * Handle copy to clipboard
   */
  private handleCopy(): void {
    const exportJSON = (
      document.getElementById("exportJSON") as HTMLInputElement
    ).checked;

    const dataToCopy = exportJSON ? this.jsonData : this.csvData;

    navigator.clipboard
      .writeText(dataToCopy)
      .then(() => {
        this.showStatus("✓ Copied to clipboard", "success");
        setTimeout(() => {
          const status = document.getElementById("status");
          if (status?.classList.contains("success")) {
            status.style.display = "none";
          }
        }, 2000);
      })
      .catch((err) => {
        console.error("Copy failed:", err);
        this.showStatus("Failed to copy to clipboard", "error");
      });
  }

  /**
   * Download file helper
   */
  private downloadFile(
    content: string,
    filename: string,
    mimeType: string,
  ): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Enable export buttons
   */
  private enableExportButtons(): void {
    const downloadBtn = document.getElementById(
      "downloadBtn",
    ) as HTMLButtonElement;
    const copyBtn = document.getElementById("copyBtn") as HTMLButtonElement;

    downloadBtn.disabled = false;
    copyBtn.disabled = false;
  }

  /**
   * Show status message
   */
  private showStatus(
    message: string,
    type: "info" | "success" | "error",
  ): void {
    const status = document.getElementById("status");
    if (!status) return;

    status.innerHTML = message;
    status.className = type;
    status.style.display = "block";
  }
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new PopupController();
});
