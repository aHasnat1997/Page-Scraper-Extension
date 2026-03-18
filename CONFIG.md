# Extension Configuration Examples

## Chrome Manifest Configuration

The `manifest.json` file is required for all Chrome extensions. Our current configuration:

```json
{
  "manifest_version": 3,
  "name": "Page Scraper",
  "version": "1.0.0",
  "description": "Scrape product info from e-commerce and service pages",
  "permissions": ["scripting", "activeTab", "storage", "clipboard-write"],
  "host_permissions": ["<all_urls>"],
  "action": {
    "default_popup": "popup.html",
    "default_title": "Page Scraper"
  },
  "background": {
    "service_worker": "background.js"
  }
}
```

### Customization Options

#### Change Extension Name

```json
"name": "Your Custom Scraper"
```

#### Restrict to Specific Domains

Instead of `"<all_urls>"`, use:

```json
"host_permissions": [
  "https://amazon.com/*",
  "https://ebay.com/*",
  "https://etsy.com/*"
]
```

#### Add More Permissions

Available permissions:

- `webRequest` - Intercept network requests
- `tabGroups` - Manage tab groups
- `notifications` - Show notifications
- `alarms` - Schedule tasks

#### Change Icons

Add icon sizes:

```json
"icons": {
  "16": "icons/icon16.png",
  "48": "icons/icon48.png",
  "128": "icons/icon128.png"
}
```

## TypeScript Configuration

Current `tsconfig.json` settings can be adjusted:

```json
{
  "compilerOptions": {
    "target": "ES2020", // JavaScript version
    "module": "ESNext", // Module format
    "strict": true, // Strict type checking
    "sourceMap": false // For debugging
  }
}
```

### For Debugging

Enable source maps:

```json
"compilerOptions": {
  "sourceMap": true
}
```

Then run:

```bash
bun run tsc
```

## Build Configuration

### esbuild Options in bundle.js

Modify for your needs:

```javascript
esbuild.buildSync({
  entryPoints: [inputPath],
  outfile: outputPath,
  bundle: true,
  minify: true, // Remove whitespace
  target: "es2020", // Browser compatibility
  format: "iife", // Function wrapper
  sourcemap: false, // Debugging support
  external: [], // Skip bundling certain modules
});
```

### Development Build (No Minify)

For debugging, create a dev build:

```javascript
esbuild.buildSync({
  // ... same as above
  minify: false,
  sourcemap: true,
});
```

## Data Extraction Customization

Edit `src/utils.ts` to customize selectors:

```typescript
// For e-commerce sites
private static readonly PRODUCT_SELECTORS = [
    '[data-product-id]',      // Your custom attribute
    '.product',               // Your custom class
    '[itemprop="Product"]'    // Microdata standard
];

// For specific field extraction
private static readonly NAME_SELECTORS = [
    '.product-title',         // Your site's title class
    'h2',                      // Fallback
    '[aria-label*="product"]' // ARIA attributes
];
```

## Environment-Specific Testing

### Test URLs

```
// E-commerce
https://www.amazon.com
https://www.ebay.com
https://www.etsy.com

// Products with microdata
https://schema.org/Product examples

// Mobile responsiveness
https://example.com/?viewport=mobile
```

### Testing in Different Modes

**Incognito Mode:**

- More realistic privacy simulation
- Some extensions disabled by default

**Multiple Profiles:**

- Test with different permissions
- Simulate user scenarios

## Chrome DevTools Integration

### View Extension Details

1. `chrome://extensions/`
2. Click extension ID to see:
   - Background service worker logs
   - Content script messages
   - Storage usage

### Inspect Popup

1. Right-click extension icon
2. Select "Inspect popup"
3. View console/sources

### Debug Content Script

1. Open DevTools on webpage (F12)
2. Content script console output appears there
3. Inspect page elements being scraped

---

For more details, see README.md and QUICKSTART.md
