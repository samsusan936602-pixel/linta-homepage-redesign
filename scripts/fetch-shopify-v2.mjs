import https from "https";
import fs from "fs";
import path from "path";

// Category-matched Shopify stores - these sell the EXACT types of products we need
const storeCategories = [
  // Shoe care - sneaker cleaning brands
  { store: "jasonmarkk.com", cat: "shoe-care" },
  { store: "sneakerlab.com", cat: "shoe-care" },
  { store: "reshoevn8r.com", cat: "shoe-care" },
  { store: "crepprotect.com", cat: "shoe-care" },
  { store: "pinkmiracle.com", cat: "shoe-care" },
  { store: "angelusdirect.com", cat: "shoe-care" },
  { store: "slamjam.com", cat: "shoe-care" },
  { store: "sneakercare.com", cat: "shoe-care" },
  // Laundry / household
  { store: "nelliesclean.com", cat: "sorting-bags" },
  { store: "kindlaundry.com", cat: "wash-bags" },
  { store: "mollyssuds.com", cat: "sorting-bags" },
  { store: "dropps.com", cat: "travel-kits" },
  { store: "earthbreeze.com", cat: "travel-kits" },
  { store: "blueland.com", cat: "sorting-bags" },
  { store: "cleancult.com", cat: "sorting-bags" },
  { store: "tru.earth", cat: "travel-kits" },
  // Baby / mesh bags / wash bags
  { store: "bumkins.com", cat: "wash-bags" },
  { store: "planetwise.com", cat: "wash-bags" },
  // Pet hair / lint removers
  { store: "chomchomroller.com", cat: "lint-removers" },
  { store: "furzapper.com", cat: "lint-removers" },
  // Home organization / drying / folding
  { store: "oxo.com", cat: "folding-boards" },
  { store: "fullcirclehome.com", cat: "drying-racks" },
  { store: "polder.com", cat: "drying-racks" },
  { store: "whitmor.com", cat: "sorting-bags" },
  { store: "interdesign.com", cat: "sorting-bags" },
  { store: "simplehuman.com", cat: "drying-racks" },
  { store: "sensoriaworld.com", cat: "drying-racks" },
  // Travel accessories
  { store: "scrubba.com", cat: "travel-kits" },
  { store: "peakdesign.com", cat: "travel-kits" },
  // Lint / fabric care
  { store: "gleener.com", cat: "sweater-defuzzers" },
  { store: "lintbug.com", cat: "sweater-defuzzers" },
  { store: "depiller.com", cat: "sweater-defuzzers" },
  // Eco cleaning
  { store: "ecloth.com", cat: "lint-removers" },
  { store: "norwex.com", cat: "lint-removers" },
  // General home
  { store: "containerstore.com", cat: "folding-boards" },
  { store: "organize-everything.com", cat: "sorting-bags" },
  { store: "onlyhangers.com", cat: "drying-racks" },
];

function fetchURL(url, retries = 2) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/json,text/html;q=0.9",
        "Accept-Language": "en-US,en;q=0.9",
        "Cache-Control": "no-cache",
      },
      timeout: 25000,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const loc = res.headers.location;
        const next = loc.startsWith("http") ? loc : `https://${new URL(url).hostname}${loc}`;
        fetchURL(next, retries).then(resolve).catch(reject);
        return;
      }
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        if (res.statusCode !== 200) { reject(new Error(`HTTP ${res.statusCode}`)); return; }
        try { resolve(JSON.parse(data)); }
        catch { reject(new Error("JSON parse fail")); }
      });
    });
    req.on("error", (e) => {
      if (retries > 0) {
        setTimeout(() => fetchURL(url, retries - 1).then(resolve).catch(reject), 5000);
      } else {
        reject(e);
      }
    });
    req.on("timeout", () => {
      req.destroy();
      if (retries > 0) {
        setTimeout(() => fetchURL(url, retries - 1).then(resolve).catch(reject), 5000);
      } else {
        reject(new Error("timeout"));
      }
    });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Category keywords for matching products to our categories
const catKeywords = {
  "sweater-defuzzers": ["defuzzer","pilling","lint shaver","fabric shaver","sweater comb","fuzz remover","pill remover","depiller","depill","fabric shaver","lint remover"],
  "folding-boards": ["folding board","shirt folder","laundry folder","clothes folder","folding organizer","fold board","folding tool"],
  "sorting-bags": ["sorting hamper","laundry sorter","laundry bag","divided sorter","laundry basket","hamper","pop-up hamper","laundry cart","sorter"],
  "wash-bags": ["mesh wash bag","lingerie bag","delicates bag","laundry wash bag","bra bag","mesh laundry","mesh bag","wash bag"],
  "shoe-care": ["shoe cleaner","sneaker cleaner","shoe brush","shoe care","sneaker wash","shoe cleaning","suede brush","leather cleaner","shoe kit"],
  "lint-removers": ["lint roller","pet hair remover","lint remover","hair catcher","fur remover","lint brush","hair remover","furzapper"],
  "drying-racks": ["drying rack","clothes drying","airer","clothesline","drying stand","hanging dryer","foldable drying","laundry rack"],
  "travel-kits": ["travel laundry","portable wash","travel detergent","travel wash","mini laundry","travel clothesline","travel kit","scrubba"],
};

function matchCategory(title, productType, tags, tagsStr) {
  const text = `${title} ${productType || ""} ${tagsStr || ""}`.toLowerCase();
  for (const [cat, kws] of Object.entries(catKeywords)) {
    for (const kw of kws) {
      if (text.includes(kw)) return cat;
    }
  }
  return null;
}

async function main() {
  const categoryImages = {};
  const usedImages = new Set();
  let storeCount = 0;

  console.log("Fetching from Shopify stores with 10s delays...\n");

  for (const { store, cat } of storeCategories) {
    if (!categoryImages[cat]) categoryImages[cat] = [];

    // Try both /products.json and /collections/all/products.json
    const urls = [
      `https://${store}/products.json?limit=250&page=1`,
      `https://${store}/collections/all/products.json?limit=250&page=1`,
    ];

    let success = false;
    for (const url of urls) {
      if (success) break;
      try {
        process.stdout.write(`  ${store}...`);
        const data = await fetchURL(url);
        const products = data.products || [];
        let added = 0;

        for (const p of products) {
          const tagsStr = Array.isArray(p.tags) ? p.tags.join(" ") : String(p.tags || "");
          // First try keyword matching
          let matchedCat = matchCategory(p.title, p.product_type, p.tags, tagsStr);
          
          // If no keyword match, use the store's assigned category
          if (!matchedCat) matchedCat = cat;
          
          if (!categoryImages[matchedCat]) categoryImages[matchedCat] = [];

          const images = (p.images || [])
            .map(img => typeof img === "string" ? img : (img.src || img.url || ""))
            .filter(Boolean)
            .filter(url => url.includes("cdn.shopify.com"))
            .filter(url => !usedImages.has(url))
            // Filter out tiny icons/logos (Shopify CDN URLs with _32x32 or _64x64)
            .filter(url => !url.match(/_\d+x\d+\./))
            // Prefer larger images
            .slice(0, 4); // Max 4 images per product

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

        if (added > 0) {
          console.log(` OK: ${products.length} products, +${added} images for ${matchedCat} (total: ${categoryImages[matchedCat].length})`);
          success = true;
          storeCount++;
        } else {
          console.log(` 0 images (from ${products.length} products)`);
        }
      } catch (e) {
        console.log(` ${e.message}`);
      }
    }

    // 10 second delay between stores to avoid 429
    await sleep(10000);
  }

  console.log(`\n=== Successfully fetched from ${storeCount} stores ===`);
  console.log("\nImages by category:");
  let totalImages = 0;
  Object.entries(categoryImages).forEach(([cat, imgs]) => {
    console.log(`  ${cat}: ${imgs.length} images`);
    totalImages += imgs.length;
  });
  console.log(`Total unique images: ${totalImages}`);

  // If we have enough images, assign to products
  if (totalImages >= 100) {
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
          imgs.push(catImgs[catIdx[prod.cat]]);
          catIdx[prod.cat]++;
        }
      }
      productImages.push(imgs);
    }

    // Fill remaining with any available images from the pool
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
    const shopifyCount = allUrls.filter(u => u.includes("cdn.shopify.com")).length;

    console.log(`\n=== Verification ===`);
    console.log(`Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
    console.log(`Shopify CDN: ${shopifyCount}/${allUrls.length}`);

    console.log("\nSample per category:");
    const catSeen = {};
    products.forEach((p, i) => {
      if (!catSeen[p.cat] && productImages[i][0]) {
        catSeen[p.cat] = true;
        console.log(`  ${p.cat}: ${productImages[i][0].substring(0, 120)}`);
      }
    });
  } else {
    console.log("\nNot enough images collected. Need at least 100, got " + totalImages);
  }
}

main().catch(console.error);
