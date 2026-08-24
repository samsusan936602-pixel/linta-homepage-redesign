import fs from "fs";
import path from "path";

// Extract unique Shopify CDN image URLs from saved webfetch results
const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";
const files = fs.readdirSync(toolDir).filter(f => f.startsWith("tool_fc66"));

const shopifyImages = new Set();
for (const f of files) {
  const content = fs.readFileSync(path.join(toolDir, f), "utf8");
  const imgMatches = [...content.matchAll(/cdn\.shopify\.com\/[^"'\s\\]+/g)];
  imgMatches.forEach(m => shopifyImages.add("https://" + m[0]));
}

const shopifyArr = [...shopifyImages];
console.log(`Found ${shopifyArr.length} unique Shopify CDN images`);

// Also use Amazon image URLs from search results
const amazonFiles = fs.readdirSync(toolDir).filter(f => f.startsWith("tool_fc67"));
const amazonImages = new Set();
for (const f of amazonFiles) {
  const content = fs.readFileSync(path.join(toolDir, f), "utf8");
  const imgMatches = [...content.matchAll(/m\.media-amazon\.com\/images\/I\/[^"'\s\\]+/g)];
  imgMatches.forEach(m => amazonImages.add("https://" + m[0]));
}

const amazonArr = [...amazonImages];
console.log(`Found ${amazonArr.length} unique Amazon images`);

// Read current products
const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

// Parse products from the file
const productMatches = [...content.matchAll(/\{[^{]*"id":\s*"(p-[^"]+)"[^}]*"images":\s*\[([^\]]+)\][^}]*\}/g)];

// Assign unique images: Shopify first, then Amazon, then fallback
const allAvailableImages = [...shopifyArr, ...amazonArr];
let imgIdx = 0;

// Replace images in the content
let newContent = content;
const imageBlockMatches = [...content.matchAll(/"images":\s*\[([^\]]+)\]/g)];

for (let i = imageBlockMatches.length - 1; i >= 0; i--) {
  const match = imageBlockMatches[i];
  const oldImages = match[1];
  
  // Get 1-2 unique images for this product
  const img1 = allAvailableImages[imgIdx % allAvailableImages.length];
  imgIdx++;
  const img2 = allAvailableImages[imgIdx % allAvailableImages.length];
  imgIdx++;
  
  const newImages = `"${img1}", "${img2}"`;
  
  newContent = newContent.substring(0, match.index) + 
    `"images": [` + newImages + `]` + 
    newContent.substring(match.index + match[0].length);
}

fs.writeFileSync(productsPath, newContent);
console.log(`Updated ${imageBlockMatches.length} product image arrays with unique images`);

// Verify dedup
const newFileContent = fs.readFileSync(productsPath, "utf8");
const newImgMatches = [...newFileContent.matchAll(/"images":\s*\[([^\]]+)\]/g)];
const allUrls = [];
newImgMatches.forEach(m => {
  const urls = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  allUrls.push(...urls);
});
const unique = new Set(allUrls);
console.log(`\nVerification: Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
