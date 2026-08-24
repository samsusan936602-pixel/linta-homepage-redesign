import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// Map tool output files to categories based on search queries
const fileCategoryMap = {
  // sweater-defuzzers - fabric defuzzer search
  "tool_fc70dc4b90011mv8WhYsKxYPJ9": "sweater-defuzzers",
  // Also check earlier fabric defuzzer search
  "tool_fc67b3ffb001B35vOqWNlaRi0g": "sweater-defuzzers",
  // sorting-bags - laundry sorting hamper
  "tool_fc70dc29a001VZsNRbe8Tc7gp9": "sorting-bags",
  // wash-bags - mesh wash bag lingerie
  "tool_fc67b40b3001mQ9T8h5wUMPiHx": "wash-bags",
  // shoe-care - shoe cleaner brush sneaker
  "tool_fc67b406900104PSirHMOX5jwy": "shoe-care",
  // lint-removers - pet hair lint roller
  "tool_fc70dc179001iLj4ofKwMIe4Ls": "lint-removers",
  // drying-racks - collapsible drying rack
  "tool_fc70dc52b001PEzj7MVggfYOt0": "drying-racks",
  // travel-kits - travel laundry kit portable wash
  "tool_fc70dc367001spWbC4FGq078pN": "travel-kits",
  // folding-boards - laundry folding board
  "tool_fc67b4249001ji5FTF3ssbYenq": "folding-boards",
};

// Extract unique Amazon image IDs from HTML content
function extractAmazonImageIds(content) {
  const ids = new Set();
  // Match patterns like m.media-amazon.com/images/I/71Q5kQ8vWFL._AC_UL1500_.jpg
  // or m.media-amazon.com/images/I/71Q5kQ8vWFL._SX425_.jpg etc
  const matches = [...content.matchAll(/m\.media-amazon\.com\/images\/I\/([A-Za-z0-9+_-]{8,15})\._AC_[A-Za-z0-9_]+\./g)];
  matches.forEach(m => ids.add(m[1]));
  // Also try without _AC_ prefix
  const matches2 = [...content.matchAll(/m\.media-amazon\.com\/images\/I\/([A-Za-z0-9+_-]{8,15})\./g)];
  matches2.forEach(m => ids.add(m[1]));
  return [...ids];
}

const categoryImages = {};
const allUsedIds = new Set();

// Read each file and extract images
console.log("Extracting Amazon image IDs from search result pages...\n");
for (const [filename, cat] of Object.entries(fileCategoryMap)) {
  const filePath = path.join(toolDir, filename);
  if (!fs.existsSync(filePath)) {
    console.log(`MISSING: ${filename} (${cat})`);
    continue;
  }
  const content = fs.readFileSync(filePath, "utf8");
  const ids = extractAmazonImageIds(content);
  
  // Filter out already-used IDs and keep only unique ones
  const uniqueIds = ids.filter(id => !allUsedIds.has(id));
  uniqueIds.forEach(id => allUsedIds.add(id));
  
  if (!categoryImages[cat]) categoryImages[cat] = [];
  categoryImages[cat].push(...uniqueIds);
  
  console.log(`${cat}: ${uniqueIds.length} unique image IDs from ${filename}`);
  // Show samples
  uniqueIds.slice(0, 3).forEach(id => {
    console.log(`  ${id} -> https://m.media-amazon.com/images/I/${id}._AC_UL1500_.jpg`);
  });
}

console.log("\nTotal images by category:");
Object.entries(categoryImages).forEach(([cat, ids]) => {
  console.log(`  ${cat}: ${ids.length} images`);
});

// Now assign images to products
const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

// Extract products in order with their categories
const productRegex = /"id":\s*"(p-[^"]+)"[^}]*?"categorySlug":\s*"([^"]+)"/g;
const products = [];
let pm;
while ((pm = productRegex.exec(content)) !== null) {
  products.push({ id: pm[1], cat: pm[2] });
}
console.log(`\nFound ${products.length} products to assign images`);

// Assign 2 unique images per product from its category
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

// Count how many products got images
const withImages = productImages.filter(i => i.length > 0).length;
console.log(`Products with images: ${withImages}/${products.length}`);

// For products without category images, try to use any available images
const allRemainingIds = [];
for (const [cat, ids] of Object.entries(categoryImages)) {
  for (let i = catIdx[cat]; i < ids.length; i++) {
    allRemainingIds.push(ids[i]);
  }
}
console.log(`Remaining unused image IDs: ${allRemainingIds.length}`);

let remainingIdx = 0;
for (let i = 0; i < productImages.length; i++) {
  while (productImages[i].length < 2 && remainingIdx < allRemainingIds.length) {
    const id = allRemainingIds[remainingIdx];
    productImages[i].push(`https://m.media-amazon.com/images/I/${id}._AC_UL1500_.jpg`);
    remainingIdx++;
  }
}

const finalWithImages = productImages.filter(i => i.length > 0).length;
console.log(`Products with images after fill: ${finalWithImages}/${products.length}`);

// Replace images in products.ts
let newContent = content;
const imageBlocks = [...content.matchAll(/"images":\s*\[([^\]]+)\]/g)];
console.log(`\nReplacing ${imageBlocks.length} image blocks`);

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

console.log(`\n=== Verification ===`);
console.log(`Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
console.log(`Amazon CDN: ${amazonCount}/${allUrls.length}`);

// Show samples per category
console.log("\nSample images per category:");
const catSeen = {};
products.forEach((p, i) => {
  if (!catSeen[p.cat] && productImages[i][0]) {
    catSeen[p.cat] = true;
    console.log(`  ${p.cat}: ${productImages[i][0]}`);
    if (productImages[i][1]) console.log(`  ${p.cat}: ${productImages[i][1]}`);
  }
});
