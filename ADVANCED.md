# Advanced Usage & Tips

## 🎯 Extraction Strategies

### Strategy 1: Standard E-Commerce

Works best on: Amazon, eBay, Shopify stores

The extension uses these selectors in order:

```
1. [data-product-id]        ← Structured attributes
2. .product                 ← Common class names
3. .product-card            ← Card-based layouts
4. [itemprop="Product"]     ← Microdata format
5. .item / .card            ← Generic containers
```

**Best for:** Products with clear structure and data attributes

### Strategy 2: Content Aggregators

Works on: Blogs, news sites, listing directories

Looks for:

- Semantic HTML tags (article, section)
- Microdata markup (schema.org)
- Open Graph meta tags
- Data attributes

**Best for:** Semantically correct HTML structures

### Strategy 3: Custom Websites

Works on: Any site with your own markup

Edit `src/utils.ts` to add custom selectors:

```typescript
// For example.com:
private static readonly PRODUCT_SELECTORS = [
    '.my-item-class',      // Your specific class
    '[data-id]',           // Your data attribute
    '.listing'             // Generic fallback
];
```

## 🔍 Advanced Data Extraction

### Extract Additional Fields

By default, the extension extracts:

- name, price, description, image, link, rating, availability

To add **"SKU"** field:

1. Open `src/utils.ts`
2. Find `extractItemData()` method
3. Add:

```typescript
// Extract SKU
const sku = this.findAttribute(
  container,
  ["[data-sku]", ".sku", '[itemprop="sku"]'],
  "content",
); // Get attribute content

if (sku) item.sku = sku;
```

### Conditional Extraction

Extract data only if certain conditions met:

```typescript
// Only extract if price exists
const price = this.findText(container, this.PRICE_SELECTORS);
if (price) {
  item.price = price;

  // Also extract discount if available
  const discount = this.findText(container, [".discount"]);
  if (discount) item.discount = discount;
}
```

### Text Processing

Clean extracted text:

```typescript
// Remove extra whitespace and line breaks
const text = description.trim().replace(/\s+/g, " ");

// Limit length
const shortDesc = text.substring(0, 100);

// Remove special characters
const clean = text.replace(/[^\w\s$.-]/g, "");
```

## 📊 Data Processing Tips

### Before Export, Filter Data

In `src/popup.ts`, modify `handleDownload()`:

```typescript
private filterData(): ScrapedData {
    if (!this.scrapedData) return;

    return {
        ...this.scrapedData,
        items: this.scrapedData.items.filter(item =>
            item.price // Only items with price
        )
    };
}
```

### Transform Data Format

Add data transformation before export:

```typescript
private transformData(): void {
    if (!this.scrapedData) return;

    // Convert prices to numbers
    this.scrapedData.items = this.scrapedData.items.map(item => ({
        ...item,
        price: parseFloat(item.price?.toString() || '0')
    }));
}
```

### Duplicate Detection

Remove duplicate entries:

```typescript
private removeDuplicates(): void {
    if (!this.scrapedData) return;

    const seen = new Set();
    this.scrapedData.items = this.scrapedData.items.filter(item => {
        const key = item.name; // Use unique field
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}
```

## 🔗 URL Handling

### Extract Domain from URLs

```typescript
const getDomain = (url: string): string => {
  try {
    const domain = new URL(url).hostname;
    return domain.replace("www.", "");
  } catch {
    return "";
  }
};

// Usage
const domain = getDomain(item.link);
item.domain = domain;
```

### Generate CSV Export Links

```typescript
private convertToCSV(data: ScrapedData): string {
    // ... existing csv code ...

    // For each item, make sure links are clickable in Excel
    const rows = data.items.map(item => ({
        ...item,
        link: item.link ? `=HYPERLINK("${item.link}")` : ''
    }));

    // ... rest of conversion
}
```

## 🎨 UI Customization

### Add Progress Bar

Edit `popup.html`:

```html
<div
  id="progressBar"
  style="display: none; width: 100%; height: 4px; background: rgba(255,255,255,0.2); border-radius: 2px; margin-top: 10px; overflow: hidden;"
>
  <div
    id="progress"
    style="height: 100%; width: 0%; background: white; transition: width 0.3s;"
  ></div>
</div>
```

Show during scraping:

```typescript
private async handleScrape(): Promise<void> {
    const progressDiv = document.getElementById('progressBar');
    const progress = document.getElementById('progress');

    progressDiv.style.display = 'block';
    progress.style.width = '30%'; // During scrape

    // ... scraping code ...

    progress.style.width = '100%'; // Complete
}
```

### Add Item Count Display

```typescript
private displayResults(): void {
    const count = this.scrapedData?.items.length || 0;

    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = `
        <strong style="font-size: 14px;">
            ✓ Found ${count} items
        </strong>
        ${this.getPreview()}
    `;
}
```

## 🔒 Security Best Practices

### Sanitize Output

Before exporting, sanitize data:

```typescript
private sanitizeData(data: ScrapedData): ScrapedData {
    return {
        ...data,
        items: data.items.map(item => {
            const sanitized = {};
            for (const key in item) {
                // Remove dangerous characters
                const value = item[key];
                if (typeof value === 'string') {
                    sanitized[key] = value
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;');
                } else {
                    sanitized[key] = value;
                }
            }
            return sanitized;
        })
    };
}
```

### Validation

Validate extracted data:

```typescript
private isValidItem(item: ScrapedItem): boolean {
    // Must have at least name
    if (!item.name || item.name.length === 0) return false;

    // Price should be valid if present
    if (item.price && isNaN(parseFloat(item.price))) return false;

    return true;
}
```

## 📈 Performance Optimization

### Limit Extraction

For large pages:

```typescript
private static findAndExtractItems(): ScrapedItem[] {
    const items: ScrapedItem[] = [];
    const containers = this.findProductContainers();

    // Limit to 500 items
    const limit = Math.min(containers.length, 500);

    for (let i = 0; i < limit; i++) {
        const item = this.extractItemData(containers[i]);
        if (Object.keys(item).length > 1) {
            items.push(item);
        }
    }

    return items;
}
```

### Lazy Loading Detection

Skip lazy-loaded items:

```typescript
private static extractItemData(container: Element): ScrapedItem {
    // Check if element is visible
    const rect = container.getBoundingClientRect();
    if (rect.height === 0 || rect.width === 0) {
        return {}; // Skip invisible elements
    }

    // ... rest of extraction
}
```

## 🧪 Testing Your Custom Selectors

### Browser Console Testing

On any website, open DevTools (F12) and test:

```javascript
// Test if selector finds elements
document.querySelectorAll(".your-selector").length;

// Get first match
document.querySelector(".your-selector")?.innerText;

// Check all matches
Array.from(document.querySelectorAll(".your-selector")).forEach((el) =>
  console.log(el.innerText),
);

// Test attribute extraction
document.querySelector(".product")?.[getAttribute]("data-id");
```

### Validate Before Deploying

Add test URL list:

```typescript
const TEST_URLS = [
  "https://example-ecom.com/products",
  "https://another-site.com/listing",
  "https://service-directory.com",
];
```

Test each one and verify extraction works.

## 🚀 Performance Tips

1. **Minimize DOM queries** - Cache selectors
2. **Use specific selectors** - Not `.* ` or `*`
3. **Limit text length** - Substring long values
4. **Skip invisible elements** - Check rect.height > 0
5. **Batch operations** - Process items in groups

## 🔄 Batch Processing

Handle large datasets:

```typescript
async function processBatch(items: ScrapedItem[], batchSize: number) {
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);

    // Process batch
    await processBatchData(batch);

    // Small delay to avoid blocking
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
```

## 📦 Export as Different Formats

### Add XML Export

```typescript
private convertToXML(data: ScrapedData): string {
    let xml = '<?xml version="1.0"?>\n<items>\n';

    data.items.forEach(item => {
        xml += '  <item>\n';
        for (const key in item) {
            xml += `    <${key}>${item[key]}</${key}>\n`;
        }
        xml += '  </item>\n';
    });

    xml += '</items>';
    return xml;
}
```

### Add SQL INSERT

```typescript
private convertToSQL(data: ScrapedData): string {
    const table = 'products';
    const columns = Object.keys(data.items[0]);

    return data.items.map(item => {
        const values = columns.map(col =>
            typeof item[col] === 'string'
                ? `'${item[col]?.replace(/'/g, "''")}'`
                : item[col]
        ).join(', ');

        return `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${values});`;
    }).join('\n');
}
```

---

## 💡 Pro Tips

✅ Save custom selector sets for different websites
✅ Use browser DevTools to test selectors before coding
✅ Export small test batches before scraping large pages
✅ Keep audit logs of what was scraped and when
✅ Always check site's robots.txt and ToS first
✅ Use data responsibly - don't republish without permission

---

See [DEVELOPMENT.md](DEVELOPMENT.md) for more technical details.
