// Build script to bundle TypeScript files using esbuild
// Works with both Node and Bun

const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

const srcDir = "src";
const distDir = "dist";

// Ensure dist directory exists
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

const files = ["content.ts", "popup.ts", "background.ts"];

console.log("🔨 Building extension...\n");

files.forEach((file) => {
  const inputPath = path.join(srcDir, file);
  const outputPath = path.join(distDir, file.replace(".ts", ".js"));

  try {
    esbuild.buildSync({
      entryPoints: [inputPath],
      outfile: outputPath,
      bundle: true,
      minify: true,
      target: "es2020",
      format: "iife",
      sourcemap: false,
    });

    console.log(`✓ Built ${file} → ${outputPath}`);
  } catch (error) {
    console.error(`✗ Error building ${file}:`, error.message);
    process.exit(1);
  }
});

// Copy static files
const staticFiles = ["manifest.json", "popup.html"];
staticFiles.forEach((file) => {
  try {
    fs.copyFileSync(file, path.join(distDir, file));
    console.log(`✓ Copied ${file}`);
  } catch (error) {
    console.error(`✗ Error copying ${file}:`, error.message);
  }
});

// Copy public assets
const publicDir = "public";
if (fs.existsSync(publicDir)) {
  try {
    fs.cpSync(publicDir, path.join(distDir, publicDir), {
      recursive: true,
      force: true,
    });
    console.log("✓ Copied public assets");
  } catch (error) {
    console.error("✗ Error copying public assets:", error.message);
  }
}

// Create icons directory
const iconsDir = path.join(distDir, "icons");
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
  console.log("✓ Created icons directory");
}

console.log("\n✅ Build complete!");
console.log("📁 Output: dist/");
console.log("🚀 Ready to load in chrome://extensions/\n");
