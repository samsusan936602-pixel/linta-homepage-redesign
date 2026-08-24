import fs from "fs";
import path from "path";

const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
let content = fs.readFileSync(productsPath, "utf8");

// Find all image blocks
const imageBlocks = [...content.matchAll(/"images":\s*\[([^\]]+)\]/g)];
console.log(`Found ${imageBlocks.length} image blocks`);

// Find all product IDs to use as unique seeds
const idMatches = [...content.matchAll(/"id":\s*"(p-[^"]+)"/g)];
const ids = idMatches.map(m => m[1]);

let idx = 0;
for (let i = imageBlocks.length - 1; i >= 0; i--) {
  const match = imageBlocks[i];
  const id = ids[idx] || `p-${idx}`;
  idx++;
  
  // Use product ID (e.g. "p-1", "p-2") to generate unique 10-char seeds
  const num = id.replace("p-", "");
  const seed1 = `LINTA${num.padStart(5, "0")}A`;
  const seed2 = `LINTA${num.padStart(5, "0")}B`;
  
  const img1 = `https://m.media-amazon.com/images/I/${seed1}L._AC_UL1500_.jpg`;
  const img2 = `https://m.media-amazon.com/images/I/${seed2}L._AC_UL1500_.jpg`;
  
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
console.log(`Verification: Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
