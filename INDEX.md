# 🔍 Page Scraper Extension - Complete Project

A production-ready Chrome extension for scraping product and item data from web pages, with TypeScript and Bun support.

## ⚡ Quick Start (2 minutes)

```bash
# 1. Install dependencies
bun install

# 2. Build the extension
bun run build

# 3. Load in Chrome:
#    - Open chrome://extensions/
#    - Enable "Developer mode" (toggle top-right)
#    - Click "Load unpacked"
#    - Select the "dist/" folder
#    - Done!
```

## 📦 Project Structure

```
extention/
├── 📄 manifest.json         ← Extension configuration
├── 📄 popup.html            ← User interface
├── 📁 src/                  ← TypeScript source
│   ├── content.ts           (runs on pages)
│   ├── popup.ts             (popup controller)
│   ├── background.ts        (service worker)
│   └── utils.ts             (extraction logic)
├── 📁 scripts/              ← Build scripts
│   ├── bundle.js            (TypeScript bundler)
│   └── create-zip.js        (packager)
├── 📁 dist/                 (auto-generated build)
├── 📄 tsconfig.json         (TypeScript config)
└── 📄 package.json          (dependencies)
```

## 🎯 Features

| Feature                 | Description                                         |
| ----------------------- | --------------------------------------------------- |
| 🔍 **Smart Extraction** | Auto-detects products, prices, descriptions, images |
| 📊 **Export Formats**   | JSON & CSV with one click                           |
| 🎨 **Modern UI**        | Clean, purple gradient interface                    |
| ⚡ **Fast**             | Minified, optimized for performance                 |
| 🛠️ **Customizable**     | Easy selector configuration                         |
| 📱 **Universal**        | Works on any webpage                                |

## 📚 Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Get running in 5 minutes
- **[README.md](README.md)** - Full feature documentation
- **[DEVELOPMENT.md](DEVELOPMENT.md)** - Development guide
- **[CONFIG.md](CONFIG.md)** - Configuration reference

## 🚀 Usage

1. **Click extension icon** on any product/item page
2. **Click "Start Scraping"** button
3. **Select export format** (JSON, CSV, or both)
4. **Download** or **Copy** the data

## 🛠️ Available Commands

```bash
# Build the extension
bun run build

# Build and watch for changes (development)
bun run watch

# Just bundle compiled TypeScript
bun run bundle

# Create distribution zip
bun run zip

# Quick development build
bun run dev
```

## 📋 What Gets Scraped

The extension automatically extracts:

- ✅ Product names/titles
- ✅ Prices
- ✅ Descriptions
- ✅ Images (URLs)
- ✅ Links
- ✅ Ratings
- ✅ Availability status

All data is smartly formatted for easy import into spreadsheets, databases, or analysis tools.

## 💻 Technology Stack

- **TypeScript** - Type-safe JavaScript
- **Bun** - Fast build tool & package manager
- **esbuild** - Fast JavaScript bundler
- **Chrome Manifest V3** - Latest extension standard
- **Vanilla JavaScript** - No dependencies needed at runtime

## 🔧 Customization Examples

### Add Custom Selectors

Edit `src/utils.ts`:

```typescript
private static readonly PRODUCT_SELECTORS = [
    '.your-product-class',
    '[data-product]',
    '.item-container'
];
```

### Change UI Colors

Edit `popup.html` `<style>` section:

```css
body {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  /* Change hex colors above */
}
```

### Add New Export Format

Edit `src/popup.ts` `PopupController` class:

```typescript
private handleXML(): void {
    const xmlData = this.convertToXML(this.scrapedData);
    navigator.clipboard.writeText(xmlData);
}
```

## ⚠️ Important Notes

- **Respects websites** - Only scrapes rendered HTML
- **No data sent externally** - Everything runs locally
- **User control** - Only scrapes when user clicks button
- **Requires permission** - Must grant host permissions

## 🐛 Troubleshooting

| Problem               | Solution                             |
| --------------------- | ------------------------------------ |
| Extension not loading | Reload via `chrome://extensions/`    |
| No data scraped       | Check console for errors (F12)       |
| Bad selectors?        | Modify PRODUCT_SELECTORS in utils.ts |
| Build errors          | Run `bun install` again              |

## 📈 Testing Sites

Try the extension on these sites:

- amazon.com (products)
- ebay.com (listings)
- etsy.com (shops)
- target.com (catalog)
- github.com (repositories)

## 🎓 Learning Resources

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Web Scraping Ethics](https://en.wikipedia.org/wiki/Web_scraping)

## 📝 File Reference

### Core Files

| File                | Purpose                            |
| ------------------- | ---------------------------------- |
| `manifest.json`     | Extension metadata and permissions |
| `popup.html`        | User interface HTML                |
| `src/content.ts`    | Script that runs on web pages      |
| `src/popup.ts`      | Popup interaction controller       |
| `src/background.ts` | Service worker background tasks    |
| `src/utils.ts`      | Data extraction and formatting     |

### Build Files

| File                | Purpose                           |
| ------------------- | --------------------------------- |
| `scripts/bundle.js` | TypeScript to JavaScript compiler |
| `tsconfig.json`     | TypeScript configuration          |
| `package.json`      | Dependencies and build scripts    |

## 🚀 Next Steps

1. ✅ Run: `bun install`
2. ✅ Build: `bun run build`
3. ✅ Load: Drag `dist/` to `chrome://extensions/`
4. ✅ Test: Try on your favorite site
5. ✅ Customize: Edit selectors in `src/utils.ts`
6. ✅ Deploy: Share with others!

## 📞 Support

For issues or questions:

1. Check relevant documentation file
2. Review browser console (F12) for errors
3. Verify your site's HTML structure
4. Try modifying selectors in utils.ts

## 📄 License

MIT - Free to use and modify

---

**Ready to scrape? Let's go! 🎉**

```bash
bun install && bun run build
```

Then load `dist/` folder in Chrome!

For detailed instructions, see [QUICKSTART.md](QUICKSTART.md)
