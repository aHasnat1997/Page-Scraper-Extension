# Getting Started - Step by Step

## 📋 Prerequisites

- Chrome, Edge, Brave, or other Chromium browser
- Bun installed (or Node.js + npm)
- ~5 minutes of time

## ✅ Step 1: Verify Installation

Check that Bun is installed:

```bash
bun --version
# Should show: bun 1.x.x
```

If not installed, install from [bun.sh](https://bun.sh)

## 🚀 Step 2: Install Dependencies

Navigate to the project and install packages:

```bash
cd "My Projects/Hasnat_Works/my-products/extention"
bun install
```

This installs:

- `typescript` - Compiler
- `@types/chrome` - Chrome API types
- `esbuild` - Bundler

## 🔨 Step 3: Build the Extension

```bash
bun run build
```

You should see:

```
🔨 Building extension...

✓ Built content.ts → dist/content.js
✓ Built popup.ts → dist/popup.js
✓ Built background.ts → dist/background.js
✓ Copied manifest.json
✓ Copied popup.html
✓ Created icons directory

✅ Build complete!
📁 Output: dist/
🚀 Ready to load in chrome://extensions/
```

## 🌐 Step 4: Load in Chrome

### 4.1: Open Extensions Page

```
Option 1: Type in address bar
chrome://extensions/

Option 2: Menu → More tools → Extensions
```

### 4.2: Enable Developer Mode

Look for toggle in **top-right corner** of the page:

```
Developer mode: [ON/OFF switch] ← Click to enable
```

### 4.3: Load Unpacked Extensions

1. Click **"Load unpacked"** button
2. Navigate to: `My Projects/Hasnat_Works/my-products/extention/dist/`
3. Select the **dist** folder
4. Click **"Select Folder"**

### 4.4: Verify Installation

You should see:

```
Page Scraper
Enabled ✓
ID: [long id code]
```

And the extension icon appears in Chrome toolbar.

## 🧪 Step 5: Test the Extension

### 5.1: Navigate to a Test Site

Go to any website with products or items:

- amazon.com
- ebay.com
- etsy.com
- Any e-commerce site
- Any listing page

### 5.2: Click Extension Icon

Look for the extension icon in the top-right toolbar.
Click it to open the popup.

### 5.3: Start Scraping

1. Click **"Start Scraping"** button
2. Wait a moment...
3. You should see:
   ```
   ✓ Successfully scraped 24 items from the page
   ```

### 5.4: Export Data

1. Check **"JSON Format"** and **"CSV Format"**
2. Click **"Download Data"**
3. Two files download:
   - `scraped-data-TIMESTAMP.json`
   - `scraped-data-TIMESTAMP.csv`

### 5.5: View the Data

**JSON file** (open in any text editor):

```json
{
  "items": [
    {
      "name": "Product Name",
      "price": "$29.99",
      "description": "...",
      ...
    },
    ...
  ],
  "pageTitle": "...",
  "pageUrl": "...",
  "scrapedAt": "2024-01-01T..."
}
```

**CSV file** (open in Excel or Google Sheets):

```
name,price,description,image,link,rating,availability
Product Name,$29.99,..,...,...,...,...
```

## 🎨 Step 6: Customize (Optional)

### 6.1: Add Custom Selector for Your Site

If the extension doesn't find items, add your site's selector:

**File:** `src/utils.ts` Line 15-25

```typescript
private static readonly PRODUCT_SELECTORS = [
    '[data-product-id]',
    '.product',
    '.product-item',
    // ↓ ADD YOUR SELECTOR HERE ↓
    '.custom-class-name',  // Your site's product class
    '[data-your-attr]',    // Any data attribute
];
```

Then rebuild:

```bash
bun run bundle
```

And reload the extension:

1. Go to `chrome://extensions/`
2. Find "Page Scraper"
3. Click the reload icon
4. Test again on your site

### 6.2: Change UI Colors (Optional)

**File:** `popup.html` Line 10

```css
body {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  /* Change to your colors:
       - #667eea = Purple
       - #764ba2 = Darker Purple
    */
}
```

Rebuild and reload to see changes.

## ⚠️ Troubleshooting

### Issue: Extension icon doesn't appear

**Solution:**

1. Go to `chrome://extensions/`
2. Find "Page Scraper"
3. If present and enabled ✓, icon should appear
4. Try restarting Chrome
5. Try reloading extension (click reload icon)

### Issue: "Extension loading failed"

**Solution:**

1. Verify `dist/` folder exists
2. Check `dist/manifest.json` exists
3. Check `dist/popup.html` exists
4. Run `bun run build` again
5. Reload page `chrome://extensions/`

### Issue: No data scraped on website

**Possible causes:**

1. Website isn't loaded yet - wait a moment
2. Selectors don't match this site
3. Page uses JavaScript to load items

**Solution:**

1. Open DevTools: `F12`
2. Click **Console** tab
3. Type: `document.querySelectorAll('.product').length`
4. If 0, this site doesn't use `.product` class
5. Try to find the right selector:
   ```javascript
   document.querySelectorAll("[data-item]").length;
   document.querySelectorAll(".listing").length;
   document.querySelectorAll(".card").length;
   ```
6. Once you find one that returns > 0, add it to `src/utils.ts`

### Issue: Build fails with errors

**Solution:**

1. Check errors: `bun run tsc --noEmit`
2. Verify dependencies: `bun install`
3. Delete dist folder: `rm -rf dist`
4. Rebuild: `bun run build`

## 📚 Next Steps

Now that you have it working:

1. **Read the docs:**
   - [README.md](README.md) - Full features
   - [DEVELOPMENT.md](DEVELOPMENT.md) - Dev guide
   - [ADVANCED.md](ADVANCED.md) - Advanced tips

2. **Customize it:**
   - Add selectors for your favorite sites
   - Change colors and styling
   - Add new export formats

3. **Use it:**
   - Scrape products for price comparison
   - Extract contact lists
   - Gather market research
   - Build datasets

4. **Share it:**
   - Package as `bun run zip`
   - Share with others
   - Contribute improvements

## 🔄 Development Workflow

For ongoing development:

**Terminal 1:** Watch for changes (auto-compile)

```bash
bun run watch
```

**Terminal 2:** Test

```bash
# Make edits to src/*.ts files
# They auto-compile to dist/
# Reload extension in chrome://extensions/
# Test again
```

This is much faster than manually rebuilding each time.

## 📊 Common First-Time Issues

| Issue                          | Quick Fix                                |
| ------------------------------ | ---------------------------------------- |
| "Load unpacked" button missing | Enable Developer mode (toggle top-right) |
| No icon in toolbar             | Reload `chrome://extensions/` page       |
| "Cannot read properties" error | Check browser console for specific error |
| No items found                 | Test selector in DevTools console first  |
| Build errors                   | Run `bun install` again                  |

## ✨ Success Checklist

- [ ] Bun installed and working
- [ ] Dependencies installed (`bun install`)
- [ ] Extension built (`bun run build`)
- [ ] dist/ folder created
- [ ] Extension loaded in Chrome
- [ ] Extension icon appears in toolbar
- [ ] Popup opens when icon clicked
- [ ] Successfully scraped first website
- [ ] Downloaded JSON and CSV files
- [ ] Viewed data in text editor/spreadsheet

If all checked, you're ready to go! 🎉

## 🆘 Still Need Help?

1. **Check the code:** Look at the comments in `src/utils.ts`
2. **Read docs:** Start with [README.md](README.md)
3. **Use DevTools:** F12 to debug selectors
4. **Check browser console:** Look for error messages
5. **Try simpler site:** Amazon/eBay usually work well

## 🎓 Learn More

- **TypeScript:** Makes JavaScript safer
- **Chrome Extensions:** Use Chrome APIs
- **Web Scraping:** Extract data from pages
- **CSS Selectors:** Find elements in HTML

All of these are explained in our documentation files!

---

**Congratulations! You now have a working web scraper! 🚀**

Next, try [DEVELOPMENT.md](DEVELOPMENT.md) to learn about customization.
