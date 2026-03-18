# Development Guide

## Project Structure Reference

```
extention/
├── src/                       # TypeScript source files
│   ├── utils.ts              # Data extraction & formatting logic
│   ├── content.ts            # Content script (runs on pages)
│   ├── popup.ts              # Popup UI controller
│   └── background.ts         # Service worker
├── scripts/                   # Build scripts
│   ├── bundle.js             # TypeScript bundler
│   └── create-zip.js         # Distribution packager
├── dist/                      # Compiled output (auto-generated)
├── manifest.json             # Extension configuration
├── popup.html                # Popup interface
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
├── README.md                 # Main documentation
├── QUICKSTART.md             # Getting started
├── CONFIG.md                 # Configuration reference
└── .gitignore               # Git ignore rules
```

## Development Workflow

### 1. Initial Setup

```bash
# Clone/download the project
cd extention

# Install dependencies
bun install

# Build for first time
bun run build
```

### 2. Development Loop

**Option A: Watch Mode (Recommended)**

```bash
# Terminal 1: Auto-compile on file changes
bun run watch

# Terminal 2: Test/develop
# Make changes to src/*.ts files
# They auto-compile to dist/
```

**Option B: Manual Build**

```bash
# After each code change
bun run bundle

# Or full build with TypeScript
bun run build
```

### 3. Testing in Chrome

1. Open `chrome://extensions/`
2. Toggle "Developer mode" (top-right)
3. Click "Load unpacked"
4. Select the `dist/` folder
5. Extension appears in browser toolbar

**To reload after changes:**

- Click reload icon on extension card in `chrome://extensions/`
- Or press `Ctrl+Shift+R` on the page being tested

## Key Files Explained

### `src/utils.ts`

**Purpose:** Data extraction and formatting
**Main Classes:**

- `DataExtractor` - Finds and extracts data from pages
  - `extractPageData()` - Main extraction method
  - `findProductContainers()` - Finds item elements
  - `extractItemData()` - Extracts data from one item
- `DataFormatter` - Converts data to different formats
  - `toJSON()` - JSON output
  - `toCSV()` - CSV output
  - `downloadData()` - File download

**To modify:** Add selectors or extraction logic here

### `src/content.ts`

**Purpose:** Runs on webpages
**Main Functions:**

- Listens for messages from popup
- Calls `DataExtractor.extractPageData()`
- Sends results back to popup

**To modify:** Add preprocessing or filtering

### `src/popup.ts`

**Purpose:** Handles UI interactions
**Main Class:**

- `PopupController` - Manages popup logic
  - `handleScrape()` - Scrape button handler
  - `handleDownload()` - Download button handler
  - `handleCopy()` - Copy button handler

**To modify:** Change UI behavior or export logic

### `src/background.ts`

**Purpose:** Service worker background tasks
**Main Functions:**

- Injects content script on page load
- Manages extension lifecycle

**To modify:** Add global event handlers

## Common Tasks

### Add New Data Field Extraction

1. Edit `src/utils.ts`
2. Find `DataExtractor.extractItemData()` method
3. Add new field:

```typescript
// Extract manufacturer if available
const manufacturer = this.findText(container, [
  ".manufacturer",
  "[data-manufacturer]",
  ".brand",
]);
if (manufacturer) item.manufacturer = manufacturer;
```

4. Run build:

```bash
bun run build
```

### Change UI Layout

1. Edit `popup.html`:
   - Modify HTML structure
   - Add/remove buttons or sections
   - Change styling

2. Update `src/popup.ts`:
   - Add event listeners for new elements
   - Update element IDs/selectors

Example: Add new button

```html
<button id="filterBtn" class="btn-primary">Filter Data</button>
```

```typescript
document.getElementById('filterBtn')?.addEventListener('click', () => {
    this.handleFilter();
});

private handleFilter(): void {
    // Your filtering logic
}
```

### Support New Data Fields

1. Add CSV columns in `src/popup.ts`:

```typescript
private convertToCSV(data: ScrapedData): string {
    // Get all keys from data items
    const allKeys = new Set<string>();
    data.items.forEach(item => {
        Object.keys(item).forEach(key => allKeys.add(key));
    });
    // ... rest of CSV generation
}
```

### Debug Scraping Issues

**Check what data is being found:**

1. Add logging in `src/utils.ts`:

```typescript
static findProductContainers(): Element[] {
    for (const selector of this.PRODUCT_SELECTORS) {
        const elements = Array.from(document.querySelectorAll(selector));
        console.log(`Selector "${selector}": found ${elements.length}`);
        if (elements.length > 0) {
            return elements;
        }
    }
    return [];
}
```

2. Open page DevTools: `F12`
3. Reload page with extension loaded
4. Check Console for logging output

**Test selector manually in DevTools:**

```javascript
// In DevTools Console:
document.querySelectorAll(".product").length;
// Shows how many products found
```

## Testing Checklist

- [ ] Extension loads without errors
- [ ] Popup opens and displays buttons
- [ ] Scrape button works on target page
- [ ] Data extraction finds items
- [ ] JSON export contains correct data
- [ ] CSV export has proper formatting
- [ ] Copy to clipboard works
- [ ] Browser console shows no errors
- [ ] Test on at least 3 different websites

## Performance Tips

1. **Limit data extraction:**
   - Don't scrape huge pages (10,000+ items)
   - Consider pagination

2. **Optimize selectors:**
   - More specific selectors = faster
   - Avoid wildcard selectors

3. **Enable minification:**
   - Already enabled in bundle.js
   - Reduces file size by ~60%

## Debugging Tips

### View Extension Logs

1. `chrome://extensions/`
2. Click extension ID
3. Scroll to see:
   - Service worker logs
   - Errors/warnings
   - Recent activity

### Use Source Maps (Optional)

For better debugging, enable source maps:

1. Edit `scripts/bundle.js`:

```javascript
esbuild.buildSync({
  // ...
  sourcemap: true, // Enable source maps
});
```

2. Edit `tsconfig.json`:

```json
{
  "compilerOptions": {
    "sourceMap": true
  }
}
```

3. Rebuild and reload extension

### Test in Different Browsers

Since it's a Chromium extension:

- Chrome ✓
- Edge ✓
- Brave ✓
- Vivaldi ✓

All use same installation method.

## Distribution

### Create Release Package

```bash
bun run zip
```

Creates `page-scraper-extension.zip`

### Manual Distribution

1. Users download zip
2. Extract folder
3. Open `chrome://extensions/`
4. Enable Developer mode
5. Click "Load unpacked"
6. Select extracted folder

### Chrome Web Store

For official store distribution:

1. Get a developer account
2. Upload dist/ folder
3. Set icon images (128x128 PNG)
4. Complete store listing
5. Submit for review

## Troubleshooting Development

**Problem:** Changes not showing up

- Solution: Click reload button in `chrome://extensions/`

**Problem:** "Cannot find module" error

```bash
# Ensure dependencies installed
bun install

# Rebuild
bun run build
```

**Problem:** TypeScript compilation errors

```bash
# Check syntax
bun run tsc --noEmit

# Recompile
bun run tsc
```

**Problem:** Popup doesn't load

- Check popup.js exists in dist/
- Check popup.html path in manifest
- Clear browser cache (Settings > Clear browsing data)

---

## Next Steps

1. Build the project: `bun run build`
2. Load in Chrome: see QUICKSTART.md
3. Test on your target website
4. Customize selectors in utils.ts
5. Deploy!

Happy coding! 🚀
