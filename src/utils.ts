// Utility functions for data extraction and formatting

export interface ScrapedItem {
  [key: string]: string | number | boolean | null;
}

export interface ScrapedData {
  items: ScrapedItem[];
  pageTitle: string;
  pageUrl: string;
  scrapedAt: string;
}

export class DataExtractor {
  /**
   * Extract data from the page intelligently
   */
  static extractPageData(): ScrapedData {
    const items = this.findAndExtractItems();

    return {
      items,
      pageTitle: document.title,
      pageUrl: window.location.href,
      scrapedAt: new Date().toISOString(),
    };
  }

  /**
   * Find product/item containers intelligently
   */
  private static findAndExtractItems(): ScrapedItem[] {
    const items: ScrapedItem[] = [];

    // Try different strategies to find containers
    let containers = this.findContainersByCommonClasses();

    if (containers.length === 0) {
      containers = this.findContainersByStructure();
    }

    if (containers.length === 0) {
      containers = this.findContainersByGrid();
    }

    containers.forEach((container) => {
      const item = this.extractItemData(container);
      if (Object.keys(item).length > 0) {
        items.push(item);
      }
    });

    return items;
  }

  /**
   * Find containers by common class patterns
   */
  private static findContainersByCommonClasses(): Element[] {
    const commonPatterns = [
      /product|item|card|listing|post|article|offer|deal/i,
    ];

    const potentialContainers: Element[] = [];

    // Look for divs with product-like class names
    const allDivs = Array.from(
      document.querySelectorAll("div, li, article, section"),
    );

    for (const div of allDivs) {
      const className = div.className;
      const id = div.id;

      for (const pattern of commonPatterns) {
        if (pattern.test(className) || pattern.test(id)) {
          // Make sure it's not too large and has some content
          const textLength = div.textContent?.length || 0;
          if (textLength > 20 && textLength < 5000) {
            potentialContainers.push(div);
            break;
          }
        }
      }
    }

    // Filter to remove nested duplicates (keep only unique containers)
    return this.filterNestedElements(potentialContainers);
  }

  /**
   * Find containers by structural hierarchy
   */
  private static findContainersByStructure(): Element[] {
    const containers: Element[] = [];
    const allDivs = Array.from(
      document.querySelectorAll("div, li, article, section"),
    );

    // Find divs that contain both image and text (common product pattern)
    for (const div of allDivs) {
      const hasImage = div.querySelector("img") !== null;
      const hasLink = div.querySelector("a") !== null;
      const hasText =
        (div.textContent?.trim() || "").length > 10 &&
        (div.textContent?.trim() || "").length < 3000;

      if (hasImage && hasText) {
        containers.push(div);
      } else if (hasLink && hasText) {
        containers.push(div);
      }
    }

    return this.filterNestedElements(containers);
  }

  /**
   * Find containers by grid/repetitive layout
   */
  private static findContainersByGrid(): Element[] {
    const containers: Element[] = [];
    const allDivs = Array.from(
      document.querySelectorAll("div, li, tr, article"),
    );

    // Find repeating elements (usually means it's a grid/list of items)
    const elementMap = new Map<string, Element[]>();

    for (const div of allDivs) {
      const childCount = div.children.length;
      const className = div.className;

      // Group by structure similarity
      const key = `${childCount}-${className}`;

      if (!elementMap.has(key)) {
        elementMap.set(key, []);
      }
      elementMap.get(key)!.push(div);
    }

    // Get groups that have multiple similar elements (likely repeated items)
    for (const [, elements] of elementMap) {
      if (elements.length >= 3) {
        // At least 3 similar items
        containers.push(...elements);
      }
    }

    return this.filterNestedElements(containers);
  }

  /**
   * Remove nested duplicates
   */
  private static filterNestedElements(elements: Element[]): Element[] {
    // Remove elements that are children of other elements
    return elements.filter((el) => {
      for (const other of elements) {
        if (el !== other && other.contains(el)) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * Extract data from a single item container
   */
  private static extractItemData(container: Element): ScrapedItem {
    const item: ScrapedItem = {};

    // Extract image (usually most important)
    const image = this.extractImageFromContainer(container);
    if (image) item.image = image;

    // Extract text fields (name, price, description)
    const textFields = this.extractTextFields(container);
    if (textFields.name) item.name = textFields.name;
    if (textFields.price) item.price = textFields.price;
    if (textFields.description) item.description = textFields.description;

    // Extract link
    const link = this.extractLinkFromContainer(container);
    if (link) item.link = link;

    // Extract rating if exists
    const rating = this.extractRating(container);
    if (rating) item.rating = rating;

    // Extract availability
    const availability = this.extractAvailability(container);
    if (availability) item.availability = availability;

    return item;
  }

  /**
   * Extract image from container
   */
  private static extractImageFromContainer(container: Element): string | null {
    const img = container.querySelector("img");
    if (img) {
      const src = img.getAttribute("src") || img.getAttribute("data-src");
      if (src) {
        return this.makeAbsoluteUrl(src);
      }
    }
    return null;
  }

  /**
   * Extract text-based fields intelligently
   */
  private static extractTextFields(container: Element): {
    name?: string;
    price?: string;
    description?: string;
  } {
    const result: { name?: string; price?: string; description?: string } = {};

    // Get all text nodes with reasonable length
    const textElements = this.getRelevantTextElements(container);

    let longestText = "";
    let secondLongestText = "";
    let priceText = "";

    for (const el of textElements) {
      const text = (el.textContent || "").trim();

      // Detect price (contains currency symbols or numbers with decimals)
      if (!priceText && this.isPriceFormat(text)) {
        priceText = text;
        result.price = text;
      }

      // Collect text by length
      if (text.length > longestText.length) {
        secondLongestText = longestText;
        longestText = text;
      } else if (text.length > (secondLongestText.length || 0)) {
        secondLongestText = text;
      }
    }

    // Name is usually the first significant text (shorter, but not too short)
    if (secondLongestText && secondLongestText.length > 5) {
      result.name = secondLongestText.substring(0, 100);
    } else if (longestText && longestText.length > 5) {
      result.name = longestText.substring(0, 100);
    }

    // Description is longer text if available
    if (longestText && longestText.length > 50 && longestText !== result.name) {
      result.description = longestText.substring(0, 500);
    }

    return result;
  }

  /**
   * Get relevant text elements from container
   */
  private static getRelevantTextElements(container: Element): Element[] {
    const elements: Element[] = [];
    const textSelectors = [
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "span",
      "p",
      "div",
      "a",
    ];

    for (const selector of textSelectors) {
      const els = Array.from(container.querySelectorAll(selector));
      for (const el of els) {
        const text = (el.textContent || "").trim();
        // Only include elements with meaningful text
        if (text.length > 3 && text.length < 1000) {
          elements.push(el);
        }
      }
    }

    return elements;
  }

  /**
   * Check if text looks like a price
   */
  private static isPriceFormat(text: string): boolean {
    // Match: $29.99, €100, 500 tk, ৳999, etc.
    const pricePattern = /[\$€£¥₹৳₨₪฿₩₸]\s?[\d,]+\.?\d*/i;
    // Also match: "Price: 99", "Cost: 100", etc.
    const priceKeywordPattern =
      /(price|cost|amount|price:\s*|tk|৳|taka)[\s:]?([\d,]+\.?\d*)/i;

    return (
      pricePattern.test(text) ||
      priceKeywordPattern.test(text) ||
      /^\d+(\.\d{1,2})?$/.test(text.trim())
    );
  }

  /**
   * Extract link from container
   */
  private static extractLinkFromContainer(container: Element): string | null {
    // Look for main link (first link or most prominent)
    const link = container.querySelector("a");
    if (link) {
      const href = link.getAttribute("href") || link.getAttribute("data-href");
      if (href) {
        return this.makeAbsoluteUrl(href);
      }
    }
    return null;
  }

  /**
   * Extract rating information
   */
  private static extractRating(container: Element): string | null {
    const ratingPatterns = [
      container.querySelector('[class*="rating"]'),
      container.querySelector('[class*="star"]'),
      container.querySelector('[class*="review"]'),
    ];

    for (const el of ratingPatterns) {
      if (el) {
        const rating = el.textContent?.trim();
        if (rating && /[\d.]+/.test(rating)) {
          return rating.substring(0, 50);
        }
      }
    }

    return null;
  }

  /**
   * Extract availability information
   */
  private static extractAvailability(container: Element): string | null {
    const availabilityText = container.textContent || "";

    if (availabilityText.match(/in stock|available|buy|add to cart/i)) {
      return "In Stock";
    }
    if (availabilityText.match(/out of stock|unavailable|sold out/i)) {
      return "Out of Stock";
    }

    return null;
  }

  /**
   * Convert relative URLs to absolute
   */
  private static makeAbsoluteUrl(url: string): string {
    try {
      return new URL(url, window.location.href).href;
    } catch {
      return url;
    }
  }
}

export class DataFormatter {
  /**
   * Convert data to JSON string
   */
  static toJSON(data: ScrapedData): string {
    return JSON.stringify(data, null, 2);
  }

  /**
   * Convert data to CSV string
   */
  static toCSV(data: ScrapedData): string {
    if (data.items.length === 0) {
      return "No data to export";
    }

    // Get all unique keys from all items
    const allKeys = new Set<string>();
    data.items.forEach((item) => {
      Object.keys(item).forEach((key) => allKeys.add(key));
    });

    const headers = Array.from(allKeys);

    // Create CSV header
    const csvHeader = headers.map((h) => this.escapeCSV(h)).join(",");

    // Create CSV rows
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
  private static escapeCSV(value: string): string {
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  /**
   * Download data as file
   */
  static downloadData(
    data: ScrapedData,
    formats: { json: boolean; csv: boolean },
  ): void {
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, -5);
    const filename = `scraped-data-${timestamp}`;

    if (formats.json) {
      const json = this.toJSON(data);
      this.downloadFile(json, `${filename}.json`, "application/json");
    }

    if (formats.csv) {
      const csv = this.toCSV(data);
      this.downloadFile(csv, `${filename}.csv`, "text/csv");
    }
  }

  /**
   * Download file helper
   */
  private static downloadFile(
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
}
