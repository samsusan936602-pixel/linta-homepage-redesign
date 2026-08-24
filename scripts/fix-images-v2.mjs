import fs from "fs";
import path from "path";

// Extract real Amazon image URLs from saved webfetch tool output files
const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";
const allFiles = fs.readdirSync(toolDir).filter(f => f.startsWith("tool_fc6"));

const amazonImages = new Set();
for (const f of allFiles) {
  const content = fs.readFileSync(path.join(toolDir, f), "utf8");
  // Amazon image URLs: m.media-amazon.com/images/I/XXXXXX._AC_*.jpg
  const matches = [...content.matchAll(/m\.media-amazon\.com\/images\/I\/([A-Za-z0-9+_-]+)\._AC_[^"'\s\\)]+/g)];
  matches.forEach(m => {
    const fullUrl = "https://m.media-amazon.com/images/I/" + m[1] + "._AC_UL1500_.jpg";
    amazonImages.add(fullUrl);
  });
}

const imgArr = [...amazonImages];
console.log(`Found ${imgArr.length} unique Amazon image URLs from tool output`);

// Read products
const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
let content = fs.readFileSync(productsPath, "utf8");

// Find all image blocks
const imageBlocks = [...content.matchAll(/"images":\s*\[([^\]]+)\]/g)];
console.log(`Found ${imageBlocks.length} image blocks to replace`);

let imgIdx = 0;
for (let i = imageBlocks.length - 1; i >= 0; i--) {
  const match = imageBlocks[i];
  
  // Assign 1-2 unique images per product
  const img1 = imgArr[imgIdx % imgArr.length];
  imgIdx++;
  const img2 = imgArr[imgIdx % imgArr.length];
  imgIdx++;
  
  const newImages = `"${img1}", "${img2}"`;
  
  content = content.substring(0, match.index) + 
    `"images": [` + newImages + `]` + 
    content.substring(match.index + match[0].length);
}

fs.writeFileSync(productsPath, content);

// Verify
const newContent = fs.readFileSync(productsPath, "utf8");
const newImgMatches = [...newContent.matchAll(/"images":\s*\[([^\]]+)\]/g)];
const allUrls = [];
newImgMatches.forEach(m => {
  const urls = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  allUrls.push(...urls);
});
const unique = new Set(allUrls);
console.log(`\nVerification: Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);

// List any remaining duplicates
if (allUrls.length - unique.size > 0) {
  const dupes = {};
  allUrls.forEach(u => { dupes[u] = (dupes[u] || 0) + 1; });
  Object.entries(dupes).filter(([k, v]) => v > 1).forEach(([k, v]) => {
    console.log(`  DUP: ${k} x${v}`);
  });
}
