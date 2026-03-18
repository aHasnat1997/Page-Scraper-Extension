# 🚀 Quick Reference Cheat Sheet

## Installation & Build

```bash
# One-liner setup
bun install && bun run build

# Load in Chrome
# 1. chrome://extensions/
# 2. Developer mode ON
# 3. Load unpacked → select dist/ folder
```

## Directory Structure

```
src/
├── utils.ts          ← Extraction logic [EDIT HERE for selectors]
├── content.ts        ← Runs on pages
├── popup.ts          ← UI controller
└── background.ts     ← Service worker

dist/                 ← Compiled output [LOAD THIS IN CHROME]
```

## Build Commands

| Command          | What it does                     |
| ---------------- | -------------------------------- |
| `bun run build`  | Full build (TypeScript + bundle) |
| `bun run bundle` | Just bundle compiled code        |
| `bun run watch`  | Auto-compile on file changes     |
| `bun run dev`    | Quick build with feedback        |
| `bun run zip`    | Create distribution package      |

## Common Tasks

### Add Custom Selector

**File:** `src/utils.ts` (line ~15)

```typescript
private static readonly PRODUCT_SELECTORS = [
    '.your-class',      // ← Add your selectors
    '[data-item]',
    '.product-container'
];
```

### Change UI Color

**File:** `popup.html` (line ~10)

```css
body {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  /* Change these colors ↑ */
}
```

### Add New Export Field

**File:** `src/utils.ts` (line ~90)

```typescript
// In extractItemData() method:
const warranty = this.findText(container, [".warranty", "[data-warranty]"]);
if (warranty) item.warranty = warranty;
```

### Test Selector in Chrome

Open DevTools (F12) on any page:

```javascript
// Count matches
document.querySelectorAll(".your-class").length;

// See first match text
document.querySelector(".your-class")?.innerText;

// Get attribute value
document.querySelector("[data-id]")?.getAttribute("data-id");
```

## File Quick Links

| File                | Use case                         |
| ------------------- | -------------------------------- |
| `manifest.json`     | Extension config, permissions    |
| `popup.html`        | Popup interface, buttons         |
| `src/utils.ts`      | **EDIT**: Selectors & extraction |
| `src/popup.ts`      | Button handlers, export logic    |
| `src/content.ts`    | Page script (rarely edit)        |
| `src/background.ts` | Service worker (rarely edit)     |

## Data Extracted

```json
{
  "items": [
    {
      "name": "Product Name",
      "price": "$29.99",
      "description": "...",
      "image": "https://...",
      "link": "https://...",
      "rating": "4.5",
      "availability": "In Stock"
    }
  ],
  "pageTitle": "...",
  "pageUrl": "https://...",
  "scrapedAt": "2024-01-01T..."
}
```

## Export Formats

**JSON:** Raw data structure

```json
{
    "items": [...],
    "pageTitle": "...",
    ...
}
```

**CSV:** Spreadsheet-ready

```
name,price,description,image,link,rating,availability
Product Name,$29.99,Description,https://...,https://...,4.5,In Stock
```

## Debugging

```bash
# Check browser console
F12 on webpage → Console tab

# View extension logs
chrome://extensions/ → Click extension ID → see logs

# Test selector
F12 → Console → document.querySelectorAll('.class').length
```

## Reload After Changes

1. Edit `src/*.ts` files
2. Run: `bun run bundle`
3. Go to `chrome://extensions/`
4. Click reload icon on extension
5. Test!

## Performance Tips

- Use specific selectors (not just `.item`)
- Limit extraction to 500+ items max
- Test on small pages first
- Use `bun run watch` during development

## Common Errors

| Error                | Fix                                        |
| -------------------- | ------------------------------------------ |
| "Cannot find module" | Run `bun install`                          |
| Extension won't load | Clear cache, reload `chrome://extensions/` |
| No data scraped      | Check selector in DevTools first           |
| Build fails          | Run `bun run tsc --noEmit` to see errors   |

## Useful APIs

```typescript
// In utils.ts - Extract text
this.findText(container, [".selector1", ".selector2"]);

// Extract attribute
this.findAttribute(container, ["selector"], "attr-name");

// Make URLs absolute
this.makeAbsoluteUrl("relative/path");

// In popup.ts - Show message
this.showStatus("Your message", "success|error|info");
```

## Extension Testing Sites

- ✅ amazon.com - products
- ✅ ebay.com - auctions
- ✅ etsy.com - shops
- ✅ target.com - items
- ✅ github.com - repos

## Documentation Files

| File              | Content                     |
| ----------------- | --------------------------- |
| INDEX.md          | Overview & quick start      |
| QUICKSTART.md     | 5-minute setup guide        |
| README.md         | Full documentation          |
| DEVELOPMENT.md    | Dev workflow & architecture |
| CONFIG.md         | Configuration reference     |
| ADVANCED.md       | Advanced techniques         |
| **CHEATSHEET.md** | This file                   |

## One-Time Setup

```bash
cd /path/to/extention
bun install
bun run build
# Then open dist/ in chrome://extensions/
```

## Daily Workflow

```bash
# Terminal 1: Watch for changes
bun run watch

# Terminal 2: Test/Make changes
# Edit src/*.ts files
# Reload extension in Chrome (Ctrl+R or click reload)
```

## Selector Examples

```typescript
// By class
".product";
".item-card";
".listing-item";

// By attribute
"[data-product-id]";
"[data-sku]";
'[itemprop="name"]';

// By ID
"#product-list";

// Combination
"div.product[data-id]";

// Child selector
".product > h2"[
  // Multiple (tries in order)
  (".primary", "[data-main]", ".fallback")
];
```

## Data Type Conversions

```typescript
// String to number
parseFloat("29.99");
parseInt("123");

// Remove whitespace
text.trim().replace(/\s+/g, " ");

// Extract number from string
"Price: $29.99".match(/\d+\.\d+/)[0];

// Validate URL
new URL(url).href;
```

## CSV Formatting

```typescript
// Numbers (no quotes)
123,45.67

// Text with commas (quoted)
"Smith, John"

// Text with quotes (escaped)
"He said ""Hello"""

// Dates
2024-01-15
```

## Quick Deploy

```bash
# 1. Test locally
# Edit → Save → Reload extension → Test

# 2. Create distribution
bun run zip

# 3. Share page-scraper-extension.zip with users
# Users: Extract → Chrome://extensions/ → Load unpacked
```

## Need Help?

1. Check [QUICKSTART.md](QUICKSTART.md) - fast setup
2. Check [README.md](README.md) - features & usage
3. Check [DEVELOPMENT.md](DEVELOPMENT.md) - technical details
4. Check browser console (F12) - error messages
5. Check selector with DevTools - verify extraction

---

**Pro Tip:** Keep this cheat sheet handy! 📌

Print it or save as bookmark:
📄 CHEATSHEET.md
