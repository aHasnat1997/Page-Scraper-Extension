# Page Scraper Extension 🔍

A powerful Chrome extension that scrapes product and item data from any webpage and exports it as JSON or CSV.

## Features

✨ **Smart Data Extraction**

- Automatically detects product containers, names, prices, descriptions, images, and links
- Adapts to different page structures with multiple selector strategies
- Extracts ratings and availability information when available

📊 **Multiple Export Formats**

- Export data as JSON with full structure
- Export as CSV for spreadsheet applications
- Download multiple formats simultaneously
- Copy data to clipboard instantly

🎯 **User-Friendly Interface**

- Clean, modern popup UI
- Real-time scraping feedback
- Visual data preview
- One-click export

## Installation

### Method 1: Load from Source (Development)

1. **Clone or download this repository**

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Build the extension:**

   ```bash
   npm run build
   ```

4. **Load in Chrome:**
   - Open `chrome://extensions/` in your browser
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `dist/` folder from this project

### Method 2: Manual Testing

If you prefer not to use npm, you can still load the extension:

1. Compile TypeScript files manually (requires tsc):

   ```bash
   tsc
   ```

2. Follow the Chrome loading steps above, but select the root folder instead

## Usage

1. **Navigate to any webpage** (e-commerce sites, product listings, service directories, etc.)

2. **Click the extension icon** in your Chrome toolbar

3. **Click "Start Scraping"** button

4. **Wait for completion** - the extension will extract all data and show a preview

5. **Configure export options:**
   - Check/uncheck JSON and CSV formats
   - Select at least one format

6. **Export data:**
   - Click "Download Data" to save files
   - Click "Copy to Clipboard" to copy data

## File Structure

```
.
├── manifest.json           # Extension configuration
├── popup.html             # Extension popup UI
├── src/
│   ├── utils.ts           # Data extraction and formatting utilities
│   ├── content.ts         # Content script (runs on pages)
│   ├── popup.ts           # Popup interaction logic
│   └── background.ts      # Service worker
├── scripts/
│   ├── bundle.js          # Build bundler script
│   └── create-zip.js      # Create distribution zip
├── dist/                  # Compiled output (created after build)
├── package.json
├── tsconfig.json
└── README.md
```

## How It Works

### Content Script (`src/content.ts`)

- Runs on the webpage when user clicks "Scrape"
- Uses multiple selector strategies to find product containers
- Extracts data from matched elements

### Utilities (`src/utils.ts`)

- **DataExtractor**: Finds and extracts data from common e-commerce patterns
- **DataFormatter**: Converts extracted data to JSON and CSV formats

### Popup Controller (`src/popup.ts`)

- Handles user interactions
- Manages data processing and export
- Shows real-time feedback

### Background Service Worker (`src/background.ts`)

- Auto-injects content script on page load
- Manages extension lifecycle

## Supported Page Types

The extension works best on:

- **E-commerce:** Amazon, eBay, Shopify stores, etc.
- **Product catalogs:** Any site with product listings
- **Service directories:** Provider listings with details
- **Content aggregators:** News, reviews, listings
- **Custom websites:** Using standard HTML patterns

## Customization

### Adding More Data Fields

Edit `src/utils.ts` in the `DataExtractor` class:

```typescript
private static readonly CUSTOM_SELECTORS = [
    '.your-selector',
    '[data-custom]',
    '.another-pattern'
];
```

### Modifying Export Headers

Edit the CSV header generation in `DataFormatter.toCSV()` method.

### Styling Changes

Modify `popup.html` `<style>` section for UI customization.

## Development

### Watch Mode

Automatically rebuild on file changes:

```bash
npm run watch
```

### Build for Production

```bash
npm run build
```

### Create Distribution Package

```bash
npm run zip
```

Creates `page-scraper-extension.zip` for distribution.

## Troubleshooting

### Extension not scraping data?

- Check the browser console for errors
- Ensure you're on a regular webpage (not chrome://, chrome-extension://)
- Try refreshing the page and trying again

### Data looks incomplete?

- Some sites use JavaScript to load content - the extension captures rendered HTML only
- Check if the site requires scrolling or interaction to load items
- Some sites may block automated scraping

### Export not working?

- Select at least one format (JSON or CSV)
- Try copying to clipboard instead
- Check browser permissions allow downloads

## Browser Compatibility

- **Chrome**: Full support
- **Edge**: Full support (Chromium-based)
- **Brave**: Full support
- **Other Chromium browsers**: Full support

## Limitations

- Works with rendered HTML only (doesn't execute JavaScript that happens after initial load)
- Respects website robots.txt and terms of service
- Data extraction depends on page HTML structure
- Some heavily JavaScript-dependent sites may not work optimally

## Privacy & Security

- All processing happens locally in your browser
- No data is sent to external servers
- Extension only accesses pages you explicitly scrape
- Data is never stored permanently by the extension

## Future Enhancements

- [ ] Advanced filtering options
- [ ] Custom CSS selector input
- [ ] Scheduled scraping
- [ ] Database export (SQLite, etc.)
- [ ] Proxy support
- [ ] Rate limiting for bulk operations
- [ ] Templates for common websites

## License

MIT License - Feel free to use and modify

## Support

For issues or suggestions, please create an issue in the repository.

---

**Happy Scraping! 🚀**
