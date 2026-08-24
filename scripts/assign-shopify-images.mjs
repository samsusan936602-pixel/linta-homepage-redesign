import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// Map fetched Shopify product JSON files to categories
const shopifyFiles = [
  { file: "tool_fcb5e5204001CXRr1bvtct1ZBr", cat: "shoe-care", store: "jasonmarkk.com" },
  { file: "tool_fcb5e5232001ao5nt6Ze2CenzD", cat: "shoe-care", store: "sneakerlab.com" },
  { file: "tool_fcb5e54f3001X8Y2gasXdZYroi", cat: "shoe-care", store: "crepprotect.com" },
  { file: "tool_fcb5e5841001O1P8eX64vCUKuy", cat: "sorting-bags", store: "nelliesclean.com" },
  { file: "tool_fcb5e56b800103TG4YfSHbKnIo", cat: "wash-bags", store: "kindlaundry.com" },
  { file: "tool_fcb5e5f42001up0w8aXDo3zbvI", cat: "sorting-bags", store: "mollyssuds.com" },
  { file: "tool_fcb5e5e68001iH9cGVkoGiN2tC", cat: "travel-kits", store: "dropps.com" },
  { file: "tool_fcb5e607c001y7KSlEVbE2SJwy", cat: "travel-kits", store: "earthbreeze.com" },
];

// Category keywords for matching products to our categories
const catKeywords = {
  "sweater-defuzzers": ["defuzzer","pilling","lint shaver","fabric shaver","sweater comb","fuzz remover","pill remover","depiller","depill"],
  "folding-boards": ["folding board","shirt folder","laundry folder","clothes folder","folding organizer","fold board","folding tool"],
  "sorting-bags": ["sorting hamper","laundry sorter","laundry bag","divided sorter","laundry basket","hamper","pop-up hamper","laundry cart","sorter"],
  "wash-bags": ["mesh wash bag","lingerie bag","delicates bag","laundry wash bag","bra bag","mesh laundry","mesh bag","wash bag"],
  "shoe-care": ["shoe cleaner","sneaker cleaner","shoe brush","shoe care","sneaker wash","shoe cleaning","suede brush","leather cleaner","shoe kit"],
  "lint-removers": ["lint roller","pet hair remover","lint remover","hair catcher","fur remover","lint brush","hair remover","furzapper"],
  "drying-racks": ["drying rack","clothes drying","airer","clothesline","drying stand","hanging dryer","foldable drying","laundry rack"],
  "travel-kits": ["travel laundry","portable wash","travel detergent","travel wash","mini laundry","travel clothesline","travel kit","scrubba"],
};

function matchCategory(title, productType, tags) {
  const text = `${title} ${productType || ""} ${Array.isArray(tags) ? tags.join(" ") : String(tags || "")}`.toLowerCase();
  for (const [cat, kws] of Object.entries(catKeywords)) {
    for (const kw of kws) {
      if (text.includes(kw)) return cat;
    }
  }
  return null;
}

const categoryImages = {};
const usedImages = new Set();

console.log("=== Extracting Shopify product images ===\n");

for (const { file, cat, store } of shopifyFiles) {
  const filePath = path.join(toolDir, file);
  if (!fs.existsSync(filePath)) {
    console.log(`MISSING: ${file} (${store})`);
    continue;
  }

  const content = fs.readFileSync(filePath, "utf8");

  let products = [];
  try {
    const data = JSON.parse(content);
    products = data.products || [];
  } catch {
    console.log(`JSON parse fail: ${file} (${store})`);
    continue;
  }

  let added = 0;
  for (const p of products) {
    // Try keyword matching first
    let matchedCat = matchCategory(p.title, p.product_type, p.tags);
    // Fall back to store's assigned category
    if (!matchedCat) matchedCat = cat;

    if (!categoryImages[matchedCat]) categoryImages[matchedCat] = [];

    const images = (p.images || [])
      .map(img => typeof img === "string" ? img : (img.src || img.url || ""))
      .filter(Boolean)
      .filter(url => url.includes("cdn.shopify.com"))
      .filter(url => !usedImages.has(url))
      .filter(url => !url.match(/_\d+x\d+\./))
      .slice(0, 3);

    if (images.length > 0 && categoryImages[matchedCat].length < 40) {
      images.forEach(img => {
        if (categoryImages[matchedCat].length < 40) {
          categoryImages[matchedCat].push(img);
          usedImages.add(img);
          added++;
        }
      });
    }
  }

  console.log(`${store} (${cat}): ${products.length} products, +${added} images (keyword-matched + store-default)`);
}

console.log("\n=== Images by category ===");
let totalImages = 0;
Object.entries(categoryImages).forEach(([cat, imgs]) => {
  console.log(`  ${cat}: ${imgs.length} images`);
  totalImages += imgs.length;
});
console.log(`Total unique: ${totalImages}`);

// Show sample URLs per category
console.log("\n=== Sample URLs per category ===");
Object.entries(categoryImages).forEach(([cat, imgs]) => {
  if (imgs.length > 0) {
    console.log(`\n${cat} (${imgs.length} images):`);
    imgs.slice(0, 3).forEach((url, i) => {
      console.log(`  ${i}: ${url.substring(0, 120)}`);
    });
  }
});

// Now assign images to products
const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

const productRegex = /"id":\s*"(p-[^"]+)"[^}]*?"title":\s*"([^"]+)"[^}]*?"categorySlug":\s*"([^"]+)"/g;
const products = [];
let pm;
while ((pm = productRegex.exec(content)) !== null) {
  products.push({ id: pm[1], title: pm[2], cat: pm[3] });
}
console.log(`\n=== Found ${products.length} products ===`);

// Assign 2 unique images per product from its category
const catIdx = {};
const productImages = [];
for (const prod of products) {
  if (!catIdx[prod.cat]) catIdx[prod.cat] = 0;
  const catImgs = categoryImages[prod.cat] || [];
  const imgs = [];
  for (let j = 0; j < 2; j++) {
    if (catIdx[prod.cat] < catImgs.length) {
      imgs.push(catImgs[catIdx[prod.cat]]);
      catIdx[prod.cat]++;
    }
  }
  productImages.push(imgs);
}

// Fill remaining with any available images from pool
const allImgs = Object.values(categoryImages).flat();
let poolIdx = 0;
const usedInAssignment = new Set();
for (let i = 0; i < productImages.length; i++) {
  for (const img of productImages[i]) usedInAssignment.add(img);
  while (productImages[i].length < 2 && poolIdx < allImgs.length) {
    const img = allImgs[poolIdx];
    if (!usedInAssignment.has(img)) {
      productImages[i].push(img);
      usedInAssignment.add(img);
    }
    poolIdx++;
  }
}

const withImages = productImages.filter(i => i.length >= 2).length;
const withAny = productImages.filter(i => i.length >= 1).length;
console.log(`Products with 2+ images: ${withImages}/${products.length}`);
console.log(`Products with 1+ images: ${withAny}/${products.length}`);

// Show assignment per category
console.log("\n=== Assignment per category ===");
const catStats = {};
products.forEach((p, i) => {
  if (!catStats[p.cat]) catStats[p.cat] = { total: 0, with2: 0, with1: 0, with0: 0 };
  catStats[p.cat].total++;
  if (productImages[i].length >= 2) catStats[p.cat].with2++;
  else if (productImages[i].length >= 1) catStats[p.cat].with1++;
  else catStats[p.cat].with0++;
});
Object.entries(catStats).forEach(([cat, s]) => {
  console.log(`  ${cat}: ${s.total} products, ${s.with2} with 2 imgs, ${s.with1} with 1 img, ${s.with0} with 0 imgs`);
});

// Only write if we have enough images
if (totalImages >= 80) {
  // Replace in products.ts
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
  const shopifyCount = allUrls.filter(u => u.includes("cdn.shopify.com")).length;

  console.log(`\n=== Verification ===`);
  console.log(`Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
  console.log(`Shopify CDN: ${shopifyCount}/${allUrls.length}`);

  // Show sample per category
  console.log("\nSample per category:");
  const catSeen = {};
  products.forEach((p, i) => {
    if (!catSeen[p.cat] && productImages[i][0]) {
      catSeen[p.cat] = true;
      console.log(`  ${p.cat}: ${productImages[i][0].substring(0, 120)}`);
    }
  });
} else {
  console.log(`\nNot enough images (${totalImages} < 80). Not writing.`);
}
