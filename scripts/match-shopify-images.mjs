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

// Category keywords for matching
const catKeywords = {
  "sweater-defuzzers": ["defuzzer","pilling","lint shaver","fabric shaver","sweater comb","fuzz remover","pill remover","depiller","depill"],
  "folding-boards": ["folding board","shirt folder","laundry folder","clothes folder","folding organizer","fold board","folding tool"],
  "sorting-bags": ["sorting hamper","laundry sorter","laundry bag","divided sorter","laundry basket","hamper","pop-up hamper","laundry cart","sorter"],
  "wash-bags": ["mesh wash bag","lingerie bag","delicates bag","laundry wash bag","bra bag","mesh laundry","mesh bag","wash bag"],
  "shoe-care": ["shoe cleaner","sneaker cleaner","shoe brush","shoe care","sneaker wash","shoe cleaning","suede brush","leather cleaner","shoe kit","repel","stain","wipe"],
  "lint-removers": ["lint roller","pet hair remover","lint remover","hair catcher","fur remover","lint brush","hair remover","furzapper"],
  "drying-racks": ["drying rack","clothes drying","airer","clothesline","drying stand","hanging dryer","foldable drying","laundry rack"],
  "travel-kits": ["travel laundry","portable wash","travel detergent","travel wash","mini laundry","travel clothesline","travel kit","scrubba","pod","detergent"],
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

// Extract product info: title, matched category, images
const allShopifyProducts = [];

console.log("=== Extracting Shopify products with titles ===\n");

for (const { file, cat, store } of shopifyFiles) {
  const filePath = path.join(toolDir, file);
  if (!fs.existsSync(filePath)) {
    console.log(`MISSING: ${file} (${store})`);
    continue;
  }

  let products = [];
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    products = data.products || [];
  } catch {
    console.log(`JSON parse fail: ${file} (${store})`);
    continue;
  }

  let matched = 0;
  let fallback = 0;
  for (const p of products) {
    const images = (p.images || [])
      .map(img => typeof img === "string" ? img : (img.src || img.url || ""))
      .filter(Boolean)
      .filter(url => url.includes("cdn.shopify.com"))
      .filter(url => !url.match(/_\d+x\d+\./))
      .slice(0, 3);

    if (images.length === 0) continue;

    let matchedCat = matchCategory(p.title, p.product_type, p.tags);
    if (matchedCat) matched++;
    else { matchedCat = cat; fallback++; }

    allShopifyProducts.push({
      title: p.title,
      cat: matchedCat,
      store,
      images,
      keywordMatched: matchedCat !== cat,
    });
  }

  console.log(`${store}: ${products.length} products, ${matched} keyword-matched, ${fallback} fallback to ${cat}`);
}

console.log(`\nTotal Shopify products with images: ${allShopifyProducts.length}`);

// Group by category
const byCategory = {};
for (const p of allShopifyProducts) {
  if (!byCategory[p.cat]) byCategory[p.cat] = [];
  byCategory[p.cat].push(p);
}

console.log("\n=== Products by category ===");
Object.entries(byCategory).forEach(([cat, prods]) => {
  const kwMatched = prods.filter(p => p.keywordMatched).length;
  console.log(`  ${cat}: ${prods.length} products (${kwMatched} keyword-matched)`);
  // Show titles of matched products
  prods.filter(p => p.keywordMatched).slice(0, 3).forEach(p => {
    console.log(`    [KW] "${p.title}" -> ${p.images.length} images`);
  });
});

// Read our products
const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

// Extract our products with titles
const productRegex = /"id":\s*"(p-[^"]+)"[^}]*?"title":\s*"([^"]+)"[^}]*?"categorySlug":\s*"([^"]+)"/g;
const ourProducts = [];
let pm;
while ((pm = productRegex.exec(content)) !== null) {
  ourProducts.push({ id: pm[1], title: pm[2], cat: pm[3] });
}
console.log(`\n=== Our ${ourProducts.length} products ===\n`);

// For each of our products, try to find a matching Shopify product by title similarity
function titleSimilarity(a, b) {
  const aWords = a.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const bWords = b.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const aSet = new Set(aWords);
  const bSet = new Set(bWords);
  let common = 0;
  for (const w of aSet) if (bSet.has(w)) common++;
  return common / Math.max(aWords.length, bWords.length);
}

const usedImages = new Set();
const productImages = [];
const matchReport = [];

for (const our of ourProducts) {
  const shopifyProds = byCategory[our.cat] || [];
  
  // Try title matching first
  let bestMatch = null;
  let bestScore = 0;
  for (const sp of shopifyProds) {
    // Skip if all images already used
    const availImgs = sp.images.filter(img => !usedImages.has(img));
    if (availImgs.length === 0) continue;
    
    const score = titleSimilarity(our.title, sp.title);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = { ...sp, images: availImgs };
    }
  }

  let imgs = [];
  let matchType = "none";
  let matchedTitle = "";

  if (bestMatch && bestScore > 0.15) {
    // Use matched product's images
    imgs = bestMatch.images.slice(0, 2);
    imgs.forEach(img => usedImages.add(img));
    matchType = bestScore > 0.3 ? "strong" : "weak";
    matchedTitle = bestMatch.title;
  } else {
    // Fallback: use any unused images from same category
    const catImgs = shopifyProds
      .flatMap(p => p.images)
      .filter(img => !usedImages.has(img));
    
    if (catImgs.length >= 2) {
      imgs = catImgs.slice(0, 2);
      imgs.forEach(img => usedImages.add(img));
      matchType = "category-fallback";
    } else {
      // Use any unused images from any category
      const allImgs = allShopifyProducts
        .flatMap(p => p.images)
        .filter(img => !usedImages.has(img));
      imgs = allImgs.slice(0, 2);
      imgs.forEach(img => usedImages.add(img));
      matchType = "pool-fallback";
    }
  }

  productImages.push(imgs);
  matchReport.push({
    ourTitle: our.title,
    cat: our.cat,
    matchType,
    matchedTitle,
    score: bestScore.toFixed(2),
    imgCount: imgs.length,
  });
}

// Print match report
console.log("=== Match Report ===\n");
const stats = { strong: 0, weak: 0, "category-fallback": 0, "pool-fallback": 0, none: 0 };
for (const r of matchReport) {
  stats[r.matchType] = (stats[r.matchType] || 0) + 1;
  const icon = r.matchType === "strong" ? "✓" : r.matchType === "weak" ? "~" : "✗";
  if (r.matchType === "strong" || r.matchType === "weak") {
    console.log(`[${icon}] "${r.ourTitle}"`);
    console.log(`    -> "${r.matchedTitle}" (score: ${r.score}, ${r.imgCount} imgs)`);
  }
}
console.log(`\n=== Match Stats ===`);
console.log(`  Strong title match: ${stats.strong}`);
console.log(`  Weak title match: ${stats.weak}`);
console.log(`  Category fallback: ${stats["category-fallback"]}`);
console.log(`  Pool fallback: ${stats["pool-fallback"]}`);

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
