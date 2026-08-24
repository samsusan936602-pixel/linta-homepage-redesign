import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// All successfully fetched Shopify product JSON files
const shopifyFiles = [
  // Previous batch
  { file: "tool_fcb5e5204001CXRr1bvtct1ZBr", cat: "shoe-care", store: "jasonmarkk.com" },
  { file: "tool_fcb5e5232001ao5nt6Ze2CenzD", cat: "shoe-care", store: "sneakerlab.com" },
  { file: "tool_fcb5e54f3001X8Y2gasXdZYroi", cat: "shoe-care", store: "crepprotect.com" },
  { file: "tool_fcb5e5841001O1P8eX64vCUKuy", cat: "sorting-bags", store: "nelliesclean.com" },
  { file: "tool_fcb5e56b800103TG4YfSHbKnIo", cat: "wash-bags", store: "kindlaundry.com" },
  { file: "tool_fcb5e5f42001up0w8aXDo3zbvI", cat: "sorting-bags", store: "mollyssuds.com" },
  { file: "tool_fcb5e5e68001iH9cGVkoGiN2tC", cat: "travel-kits", store: "dropps.com" },
  { file: "tool_fcb5e607c001y7KSlEVbE2SJwy", cat: "travel-kits", store: "earthbreeze.com" },
  // New batch
  { file: "tool_fcb6b0709001fxf6tAqB12Bidc", cat: "sweater-defuzzers", store: "gleener.com" },
  { file: "tool_fcb6b0a90001m5G6QRdfXIs5FR", cat: "wash-bags", store: "thelaundress.com" },
  // furzapper.com returned inline JSON, not a file - handle separately
];

// Category keywords for product matching
const catKeywords = {
  "sweater-defuzzers": ["defuzzer","pilling","lint shaver","fabric shaver","sweater comb","fuzz remover","pill remover","depiller","depill","gleener","fabric comb","sweater stone","bobble remover"],
  "folding-boards": ["folding board","shirt folder","laundry folder","clothes folder","folding organizer","fold board","folding tool","flip fold"],
  "sorting-bags": ["sorting hamper","laundry sorter","laundry bag","divided sorter","laundry basket","hamper","pop-up hamper","laundry cart","sorter","laundry bin"],
  "wash-bags": ["mesh wash bag","lingerie bag","delicates bag","laundry wash bag","bra bag","mesh laundry","mesh bag","wash bag","delicate bag","hosiery bag"],
  "shoe-care": ["shoe cleaner","sneaker cleaner","shoe brush","shoe care","sneaker wash","shoe cleaning","suede brush","leather cleaner","shoe kit","repel","stain","wipe","sneaker"],
  "lint-removers": ["lint roller","pet hair remover","lint remover","hair catcher","fur remover","lint brush","hair remover","furzapper","fur zapper","lint sheet","pet hair"],
  "drying-racks": ["drying rack","clothes drying","airer","clothesline","drying stand","hanging dryer","foldable drying","laundry rack","clothes horse"],
  "travel-kits": ["travel laundry","portable wash","travel detergent","travel wash","mini laundry","travel clothesline","travel kit","scrubba","travel size","travel pack"],
};

function matchCategory(title, productType, tags) {
  const text = `${title} ${productType || ""} ${Array.isArray(tags) ? tags.join(" ") : String(tags || "")}`.toLowerCase();
  const matches = [];
  for (const [cat, kws] of Object.entries(catKeywords)) {
    for (const kw of kws) {
      if (text.includes(kw)) matches.push(cat);
    }
  }
  // Return the first matched category
  return matches.length > 0 ? matches[0] : null;
}

// Parse furzapper inline JSON
const furzapperProducts = [
  {
    title: "FurZapper Pet Hair Remover - Double Pack",
    cat: "lint-removers",
    store: "furzapper.com",
    images: [
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Furzapperheroimage-NG_2.png?v=1695993305",
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Furzapperheroimage-NG_1.png?v=1695993305",
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/InfoGraphic-01_7155d92c-a740-4b69-9e86-54941009126f.jpg?v=1695993305",
    ],
  },
  {
    title: "FurZapper Pet Grooming Glove",
    cat: "lint-removers",
    store: "furzapper.com",
    images: [
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/grooming-glove-main_3e460f7f-e12d-4ddf-95ed-47131f75deee.jpg?v=1695241997",
    ],
  },
  {
    title: "LintZapper Portable Lint Sheets 3 Pack",
    cat: "lint-removers",
    store: "furzapper.com",
    images: [
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/lintzapper.jpg?v=1695988944",
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/lintzapperlf_1.jpg?v=1695988766",
    ],
  },
  {
    title: "Single Pack FurZapper Pet Hair Remover",
    cat: "lint-removers",
    store: "furzapper.com",
    images: [
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/1PKFRONT.jpg?v=1651606710",
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/1PKFRONTANGLE319A8241.jpg?v=1651606710",
    ],
  },
  {
    title: "Ultimate Pet Owner Bundle - FurZappers + Grooming Glove + LintZapper",
    cat: "lint-removers",
    store: "furzapper.com",
    images: [
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/UltimatePetLoversPackage_f5eec822-bc25-4948-8972-f41d4a09857a.png?v=1695242036",
    ],
  },
  {
    title: "Special Edition Bundle - 4 FurZappers / 4 LintZappers",
    cat: "lint-removers",
    store: "furzapper.com",
    images: [
      "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Special4FZ4LZ_2188272e-9910-41b4-9509-195a25b2b5e5.png?v=1715885248",
    ],
  },
];

// Collect all Shopify products
const allShopifyProducts = [...furzapperProducts];

console.log("=== Loading Shopify products ===\n");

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

  let added = 0;
  for (const p of products) {
    const images = (p.images || [])
      .map(img => typeof img === "string" ? img : (img.src || img.url || ""))
      .filter(Boolean)
      .filter(url => url.includes("cdn.shopify.com"))
      .filter(url => !url.match(/_\d+x\d+\./))
      .slice(0, 5); // Keep up to 5 images per product

    if (images.length === 0) continue;

    let matchedCat = matchCategory(p.title, p.product_type, p.tags);
    if (!matchedCat) matchedCat = cat;

    allShopifyProducts.push({
      title: p.title,
      cat: matchedCat,
      store,
      images,
      keywordMatched: matchedCat !== cat,
    });
    added++;
  }
  console.log(`${store} (${cat}): ${products.length} products, ${added} with images`);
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
  // Show first 3 titles
  prods.slice(0, 3).forEach(p => {
    const icon = p.keywordMatched ? "[KW]" : "[FB]";
    console.log(`    ${icon} "${p.title}" (${p.store}, ${p.images.length} imgs)`);
  });
});

// Read our products
const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

const productRegex = /"id":\s*"(p-[^"]+)"[^}]*?"title":\s*"([^"]+)"[^}]*?"categorySlug":\s*"([^"]+)"/g;
const ourProducts = [];
let pm;
while ((pm = productRegex.exec(content)) !== null) {
  ourProducts.push({ id: pm[1], title: pm[2], cat: pm[3] });
}
console.log(`\n=== Our ${ourProducts.length} products ===`);

// Title similarity function
function titleSimilarity(a, b) {
  const stopWords = new Set(["the","a","an","and","or","for","with","to","of","in","on","at","by","from","up","is","it","this","that"]);
  const aWords = a.toLowerCase().split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));
  const bWords = b.toLowerCase().split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));
  if (aWords.length === 0 || bWords.length === 0) return 0;
  const aSet = new Set(aWords);
  const bSet = new Set(bWords);
  let common = 0;
  for (const w of aSet) if (bSet.has(w)) common++;
  return common / Math.max(aWords.length, bWords.length);
}

// Assign images
const usedImages = new Set();
const productImages = [];
const matchReport = [];

for (const our of ourProducts) {
  const shopifyProds = (byCategory[our.cat] || []);

  // Try title matching
  let bestMatch = null;
  let bestScore = 0;
  for (const sp of shopifyProds) {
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

  if (bestMatch && bestScore >= 0.15) {
    imgs = bestMatch.images.slice(0, 2);
    imgs.forEach(img => usedImages.add(img));
    matchType = bestScore >= 0.3 ? "strong" : "weak";
    matchedTitle = bestMatch.title;
  } else {
    // Category fallback: use unused images from same category
    const catImgs = shopifyProds
      .flatMap(p => p.images)
      .filter(img => !usedImages.has(img));
    if (catImgs.length >= 2) {
      imgs = catImgs.slice(0, 2);
      imgs.forEach(img => usedImages.add(img));
      matchType = "category-fallback";
    } else {
      // Pool fallback: any unused images
      const allImgs = allShopifyProducts.flatMap(p => p.images).filter(img => !usedImages.has(img));
      imgs = allImgs.slice(0, 2);
      imgs.forEach(img => usedImages.add(img));
      matchType = "pool-fallback";
    }
  }

  productImages.push(imgs);
  matchReport.push({ ourTitle: our.title, cat: our.cat, matchType, matchedTitle, score: bestScore.toFixed(2), imgCount: imgs.length, store: bestMatch?.store || "" });
}

// Print match report
console.log("\n=== Match Report ===\n");
const stats = { strong: 0, weak: 0, "category-fallback": 0, "pool-fallback": 0, none: 0 };
for (const r of matchReport) {
  stats[r.matchType] = (stats[r.matchType] || 0) + 1;
  const icon = r.matchType === "strong" ? "✓" : r.matchType === "weak" ? "~" : r.matchType === "category-fallback" ? "△" : "✗";
  if (r.matchType === "strong" || r.matchType === "weak") {
    console.log(`[${icon}] "${r.ourTitle}"`);
    console.log(`    -> "${r.matchedTitle}" (${r.store}, score: ${r.score}, ${r.imgCount} imgs)`);
  } else {
    console.log(`[${icon}] "${r.ourTitle}" -> ${r.matchType}`);
  }
}

console.log(`\n=== Match Stats ===`);
console.log(`  Strong title match (≥30%): ${stats.strong}`);
console.log(`  Weak title match (15-30%): ${stats.weak}`);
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

// Per-category coverage
console.log("\n=== Per-category coverage ===");
const catCov = {};
ourProducts.forEach((p, i) => {
  if (!catCov[p.cat]) catCov[p.cat] = { total: 0, strong: 0, weak: 0, catfb: 0, poolfb: 0 };
  catCov[p.cat].total++;
  const mt = matchReport[i].matchType;
  if (mt === "strong") catCov[p.cat].strong++;
  else if (mt === "weak") catCov[p.cat].weak++;
  else if (mt === "category-fallback") catCov[p.cat].catfb++;
  else catCov[p.cat].poolfb++;
});
Object.entries(catCov).forEach(([cat, s]) => {
  const matched = s.strong + s.weak;
  console.log(`  ${cat}: ${s.total} products | ${matched} matched (${s.strong} strong, ${s.weak} weak) | ${s.catfb} cat-fb | ${s.poolfb} pool-fb`);
});
