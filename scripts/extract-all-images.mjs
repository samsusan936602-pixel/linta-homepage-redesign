import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// Get all tool output files
const allFiles = fs.readdirSync(toolDir).filter(f => f.startsWith("tool_fc7"));

// Map files to categories based on search keywords
const searchQueries = [
  { file: "tool_fc70dc4b90011mv8WhYsKxYPJ9", cat: "sweater-defuzzers" }, // fabric defuzzer sweater pilling
  { file: "tool_fc67b3ffb001B35vOqWNlaRi0g", cat: "sweater-defuzzers" }, // fabric defuzzer sweater
  { file: "tool_fc67b4249001ji5FTF3ssbYenq", cat: "folding-boards" }, // laundry folding board
  { file: "tool_fc70dc29a001VZsNRbe8Tc7gp9", cat: "sorting-bags" }, // laundry sorting hamper bag
  { file: "tool_fc67b40b3001mQ9T8h5wUMPiHx", cat: "wash-bags" }, // mesh wash bag lingerie
  { file: "tool_fc67b406900104PSirHMOX5jwy", cat: "shoe-care" }, // shoe cleaner brush sneaker
  { file: "tool_fc70dc179001iLj4ofKwMIe4Ls", cat: "lint-removers" }, // pet hair lint roller
  { file: "tool_fc70dc52b001PEzj7MVggfYOt0", cat: "drying-racks" }, // collapsible drying rack
  { file: "tool_fc70dc367001spWbC4FGq078pN", cat: "travel-kits" }, // travel laundry kit portable
  // Also earlier search results
  { file: "tool_fc778e312001OEq6J0htFlO2OM", cat: "sweater-defuzzers" }, // fabric shaver defuzzer (HTML)
];

// Broader regex to catch ALL Amazon image URL patterns
function extractAllAmazonImages(content) {
  const urls = new Set();
  
  // Pattern: src="https://m.media-amazon.com/images/I/XXXX._AC_*.jpg"
  const p1 = [...content.matchAll(/https?:\/\/m\.media-amazon\.com\/images\/I\/[A-Za-z0-9+_-]+\._[A-Za-z0-9_]+\.[a-z]+/gi)];
  p1.forEach(m => urls.add(m[0].replace(/&amp;/g, "&")));
  
  // Pattern: 'https://m.media-amazon.com/images/I/XXXX.jpg'
  const p2 = [...content.matchAll(/https?:\/\/m\.media-amazon\.com\/images\/I\/[A-Za-z0-9+_-]+\.[a-z]+/gi)];
  p2.forEach(m => urls.add(m[0].replace(/&amp;/g, "&")));
  
  // Pattern: images-na.ssl-images-amazon.com
  const p3 = [...content.matchAll(/https?:\/\/images-na\.ssl-images-amazon\.com\/images\/I\/[A-Za-z0-9+_.-]+\.[a-z]+/gi)];
  p3.forEach(m => urls.add(m[0]));
  
  return [...urls];
}

// Extract just the image IDs (without size suffix) so we can reconstruct at highest res
function extractImageIds(urls) {
  const ids = new Set();
  for (const url of urls) {
    const match = url.match(/\/images\/I\/([A-Za-z0-9+_-]+)/);
    if (match) ids.add(match[1]);
  }
  return [...ids];
}

const categoryImages = {};
const allUsedIds = new Set();

console.log("Extracting Amazon image URLs from ALL search result files...\n");

for (const { file, cat } of searchQueries) {
  const filePath = path.join(toolDir, file);
  if (!fs.existsSync(filePath)) {
    console.log(`MISSING: ${file} (${cat})`);
    continue;
  }
  
  const content = fs.readFileSync(filePath, "utf8");
  const urls = extractAllAmazonImages(content);
  const ids = extractImageIds(urls);
  
  // Filter unique
  const uniqueIds = ids.filter(id => !allUsedIds.has(id));
  uniqueIds.forEach(id => allUsedIds.add(id));
  
  if (!categoryImages[cat]) categoryImages[cat] = [];
  categoryImages[cat].push(...uniqueIds);
  
  console.log(`${cat}: ${uniqueIds.length} unique image IDs from ${file} (${urls.length} total URLs found)`);
  uniqueIds.slice(0, 5).forEach(id => {
    console.log(`  ${id}`);
  });
}

console.log("\n=== Total images by category ===");
let total = 0;
Object.entries(categoryImages).forEach(([cat, ids]) => {
  console.log(`  ${cat}: ${ids.length}`);
  total += ids.length;
});
console.log(`Total unique: ${total}`);

// Also gather all remaining IDs as fallback pool
const allIds = [...allUsedIds];

// Assign images to products
const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

const productRegex = /"id":\s*"(p-[^"]+)"[^}]*?"categorySlug":\s*"([^"]+)"/g;
const products = [];
let pm;
while ((pm = productRegex.exec(content)) !== null) {
  products.push({ id: pm[1], cat: pm[2] });
}
console.log(`\nFound ${products.length} products`);

// Assign 2 unique images per product
const catIdx = {};
const productImages = [];

for (const prod of products) {
  if (!catIdx[prod.cat]) catIdx[prod.cat] = 0;
  const catImgs = categoryImages[prod.cat] || [];
  const imgs = [];
  for (let j = 0; j < 2; j++) {
    if (catIdx[prod.cat] < catImgs.length) {
      const id = catImgs[catIdx[prod.cat]];
      imgs.push(`https://m.media-amazon.com/images/I/${id}._AC_UL1500_.jpg`);
      catIdx[prod.cat]++;
    }
  }
  productImages.push(imgs);
}

// Fill remaining with any available IDs from the pool
let poolIdx = 0;
const usedInAssignment = new Set();
for (let i = 0; i < productImages.length; i++) {
  while (productImages[i].length < 2 && poolIdx < allIds.length) {
    const id = allIds[poolIdx];
    const url = `https://m.media-amazon.com/images/I/${id}._AC_UL1500_.jpg`;
    if (!usedInAssignment.has(url)) {
      productImages[i].push(url);
      usedInAssignment.add(url);
    }
    poolIdx++;
  }
}

const withImages = productImages.filter(i => i.length >= 2).length;
console.log(`Products with 2+ images: ${withImages}/${products.length}`);

// Replace in products.ts
let newContent = content;
const imageBlocks = [...content.matchAll(/"images":\s*\[([^\]]+)\]/g)];
console.log(`Replacing ${imageBlocks.length} image blocks`);

for (let i = imageBlocks.length - 1; i >= 0; i--) {
  const match = imageBlocks[i];
  const imgs = productImages[i] || [];
  if (imgs.length === 0) continue;
  const newImages = imgs.map(img => `"${img}"`).join(", ");
  newContent = newContent.substring(0, match.index) +
    `"images": [` + newImages + `]` +
    newContent.substring(match.index + match[0].length);
}

fs.writeFileSync(productsPath, newContent);

// Verify
const verifyContent = fs.readFileSync(productsPath, "utf8");
const verifyMatches = [...verifyContent.matchAll(/"images":\s*\[([^\]]+)\]/g)];
const allUrls = [];
verifyMatches.forEach(m => {
  const urls = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  allUrls.push(...urls);
});
const unique = new Set(allUrls);
const amazonCount = allUrls.filter(u => u.includes("m.media-amazon.com")).length;
const shopifyCount = allUrls.filter(u => u.includes("cdn.shopify.com")).length;

console.log(`\n=== Verification ===`);
console.log(`Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
console.log(`Amazon CDN: ${amazonCount}, Shopify CDN: ${shopifyCount}`);

console.log("\nSample images per category:");
const catSeen = {};
products.forEach((p, i) => {
  if (!catSeen[p.cat] && productImages[i][0]) {
    catSeen[p.cat] = true;
    console.log(`  ${p.cat}: ${productImages[i][0]}`);
    if (productImages[i][1]) console.log(`  ${p.cat}: ${productImages[i][1]}`);
  }
});
