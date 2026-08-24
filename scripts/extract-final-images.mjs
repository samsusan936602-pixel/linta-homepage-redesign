import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// Map newly fetched HTML files to categories
const searchFiles = [
  { file: "tool_fc778e312001OEq6J0htFlO2OM", cat: "sweater-defuzzers" },
  { file: "tool_fc7941178001dkiXgUAq3XuXZG", cat: "folding-boards" },
  { file: "tool_fc7941244001O1Wdm4QlH0iFmw", cat: "sorting-bags" },
  { file: "tool_fc7941e00001HurknJ4WMVR5l3", cat: "wash-bags" },
  { file: "tool_fc79415190018VMJ59BWr2N95D", cat: "shoe-care" },
  { file: "tool_fc7941808001kakVdXB21445jM", cat: "lint-removers" },
  { file: "tool_fc79419fc001AHpI9IxDutKlRG", cat: "drying-racks" },
  { file: "tool_fc794278a001OBJ8ZFDOZCJmPg", cat: "travel-kits" },
];

function extractAmazonImageIds(content) {
  const ids = new Set();
  // Match m.media-amazon.com/images/I/XXXXXXX._AC_*.jpg or similar
  const matches = [...content.matchAll(/m\.media-amazon\.com\/images\/I\/([A-Za-z0-9+_-]{6,16})\._/g)];
  matches.forEach(m => ids.add(m[1]));
  // Also match without underscore suffix
  const matches2 = [...content.matchAll(/m\.media-amazon\.com\/images\/I\/([A-Za-z0-9+_-]{6,16})\./g)];
  matches2.forEach(m => ids.add(m[1]));
  return [...ids];
}

const categoryImages = {};
const allUsedIds = new Set();

console.log("Extracting Amazon image IDs from HTML search pages...\n");

for (const { file, cat } of searchFiles) {
  const filePath = path.join(toolDir, file);
  if (!fs.existsSync(filePath)) {
    console.log(`MISSING: ${file} (${cat})`);
    continue;
  }
  const content = fs.readFileSync(filePath, "utf8");
  const ids = extractAmazonImageIds(content);
  const uniqueIds = ids.filter(id => !allUsedIds.has(id));
  uniqueIds.forEach(id => allUsedIds.add(id));

  if (!categoryImages[cat]) categoryImages[cat] = [];
  categoryImages[cat].push(...uniqueIds);
  console.log(`${cat}: ${uniqueIds.length} unique IDs (total: ${categoryImages[cat].length})`);
  uniqueIds.slice(0, 3).forEach(id => console.log(`  ${id}`));
}

console.log("\n=== Summary ===");
let total = 0;
Object.entries(categoryImages).forEach(([cat, ids]) => {
  console.log(`  ${cat}: ${ids.length}`);
  total += ids.length;
});
console.log(`Total unique: ${total}`);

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

// Fill any remaining with unused IDs from any category
const allIds = [...allUsedIds];
let poolIdx = 0;
const usedUrls = new Set();
for (let i = 0; i < productImages.length; i++) {
  for (const img of productImages[i]) usedUrls.add(img);
  while (productImages[i].length < 2 && poolIdx < allIds.length) {
    const id = allIds[poolIdx];
    const url = `https://m.media-amazon.com/images/I/${id}._AC_UL1500_.jpg`;
    if (!usedUrls.has(url)) {
      productImages[i].push(url);
      usedUrls.add(url);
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

console.log(`\n=== Verification ===`);
console.log(`Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
console.log(`Amazon CDN: ${amazonCount}/${allUrls.length}`);

console.log("\nSample per category:");
const catSeen = {};
products.forEach((p, i) => {
  if (!catSeen[p.cat] && productImages[i][0]) {
    catSeen[p.cat] = true;
    console.log(`  ${p.cat}: ${productImages[i][0]}`);
  }
});
