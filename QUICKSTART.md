# Quick Start Guide

## ⚡ Fast Setup with Bun

Since you prefer Bun, here's the quickest way to get running:

### 1. Install Dependencies

```bash
bun install
```

### 2. Compile TypeScript

```bash
bun run tsc
```

Or compile in watch mode:

```bash
bun run tsc --watch
```

### 3. Build the Extension

```bash
bun run bundle
```

### 4. Load in Chrome

1. Open `chrome://extensions/`
2. Enable "Developer mode" (top-right toggle)
3. Click "Load unpacked"
4. Navigate to the `dist/` folder
5. Done! Extension is loaded

## 📝 What Gets Built?

After running `bun run bundle`:

```
dist/
├── manifest.json
├── popup.html
├── content.js       (from content.ts)
├── popup.js         (from popup.ts)
├── background.js    (from background.ts)
└── icons/          (placeholder)
```

## 🔄 Development Workflow

1. **Edit TypeScript files** in `src/` folder
2. **Run compiler**: `bun run tsc`
3. **Test in Chrome**: Click the extension icon and scrape
4. **Repeat**

For faster iteration, use watch mode:

```bash
bun run tsc --watch
```

Then reload the extension in `chrome://extensions/` after changes.

## 🐛 Testing

### Test on Popular Sites

- **Amazon**: amazon.com (product listings)
- **eBay**: ebay.com (auction listings)
- **Target**: target.com (product grid)
- **Etsy**: etsy.com (shop listings)
- **GitHub**: github.com (repository listing)

### Check Console Logs

1. Open DevTools on the webpage: `F12`
2. Go to "Console" tab
3. Errors will show there if something fails

### Test Popup

1. Click extension icon
2. Open DevTools on the popup: Right-click popup → "Inspect"
3. Check Console tab for messages

## 📦 File Modifications

### To Add Custom Data Extraction

Edit `src/utils.ts` in the `DataExtractor` class:

```typescript
// Add your own selectors
private static readonly CUSTOM_SELECTORS = [
    '.your-class',
    '[data-attr]',
    '#specific-id'
];
```

### To Modify Popup Styling

Edit styles in `popup.html`'s `<style>` tag.

### To Change Export Behavior

Modify methods in `src/popup.ts` PopupController class.

## 🚀 Production Build

When ready to distribute:

```bash
bun run build
```

This:

1. Compiles TypeScript
2. Bundles files
3. Creates ready-to-load `dist/` folder
4. All files are minified

## 📋 Manifest Permissions

Current permissions requested:

- `scripting` - Execute scripts on pages
- `activeTab` - Access current tab
- `storage` - Store settings
- `clipboard-write` - Copy to clipboard
- `<all_urls>` - Work on any webpage

## 💡 Tips

✅ **Always reload extension after changes**:

- Go to `chrome://extensions/`
- Click reload button on extension card

✅ **Test in Incognito**:

- Some sites load differently in Incognito mode
- Extensions are disabled in Incognito by default
- Check extension settings to enable

✅ **Check site compatibility**:

- Some sites dynamically load products
- If nothing scrapes, check page source (Ctrl+U) for actual HTML

## ❓ FAQ

**Q: Extension won't scrape anything?**
A: Check browser console for errors. Some sites load content with JavaScript - try scrolling first.

**Q: How to test locally?**
A: Use `chrome://extensions/` to load unpacked dist/ folder, no need for zip/store.

**Q: Can I use this commercially?**
A: Yes, it's MIT licensed. Just respect website terms of service.

**Q: How to add more sites?**
A: No code changes needed - the extension auto-detects most patterns. Modify selectors in utils.ts for specific sites.

## 🔗 Useful Links

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Web Scraping Ethics](https://en.wikipedia.org/wiki/Web_scraping#Legal_and_ethical_issues)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)

---

**Ready to scrape? 🚀**

Just run:

```bash
bun install && bun run tsc && bun run bundle
```

Then load `dist/` folder in Chrome!
