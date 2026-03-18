// Script to create a zip file of the extension for distribution
// Note: This requires the 'zip' command to be available on your system

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const distDir = "dist";
const outputZip = "page-scraper-extension.zip";

if (!fs.existsSync(distDir)) {
  console.error('❌ dist/ directory not found. Run "bun run build" first.');
  process.exit(1);
}

try {
  // Try using the zip command
  execSync(`cd dist && zip -r ../${outputZip} . && cd ..`, {
    stdio: "inherit",
  });

  const stats = fs.statSync(outputZip);
  console.log(
    `\n✓ Extension packaged: ${outputZip} (${(stats.size / 1024).toFixed(2)} KB)`,
  );
  console.log("\n📦 Distribution package ready!");
  console.log("You can now:");
  console.log("1. Upload to Chrome Web Store");
  console.log("2. Distribute to users for manual installation");
  console.log("   (Users extract and load unpacked folder)\n");
} catch (error) {
  console.error("❌ Error creating zip:", error.message);
  console.log('\n💡 Tip: Make sure you have the "zip" command installed');
  if (process.platform === "win32") {
    console.log("   On Windows, you can use: PowerShell Compress-Archive");
  }
  process.exit(1);
}
