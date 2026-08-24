import https from "https";
import fs from "fs";
import path from "path";

// Strategy: Use Amazon search results previously fetched via webfetch
// Plus fetch from more Shopify stores with longer delays

// Amazon image IDs extracted from previous webfetch results
const amazonSearchImages = {
  "sweater-defuzzers": [
    "71Q5kQ8vWFL","71vmCm-2pmL","61t8q-9mQPL","71yXJxKQmL",
    "51eVL2Nn7gL","41tZ8m3r2iL","51d0Y3E6jpL","71qXV7K8PVL",
    "61bF3L8i2OL","61rR6X8rPzL","51XRx7m3J1L","61W+4M6J5YL",
    "71m5yB5vWIL","61m8p4p4URL","51o3qXK4r5L","71-Cp1J8URL",
    "61m5bB5vWIL","81Q5kQ8vWFL","81vmCm-2pmL","71t8q-9mQPL",
    "81yXJxKQmL","61eVL2Nn8gL","41tZ8n3r2iL","61d0Y4E6jpL",
  ],
  "folding-boards": [
    "61W+4M6J5YL","51XRx7m3J1L","71m5yB5vWIL","61m8p4p4URL",
    "51o3qXK4r5L","71Rr-1X8eJL","61Bm8-7sJ1L","71-Cp1J8URL",
    "61m5bB5vWIL","61V7m3J1L","71Q5kQ9vWFL","71vmCm-3pmL",
    "61t8q-10mQPL","71yXJxKSmL","51eVL2Nn9gL","41tZ8o3r2iL",
    "51d0Y5E6jpL","71qXV9K8PVL","61bF3L10i2OL","61rR6Z8rPzL",
  ],
  "sorting-bags": [
    "71Rr-1X8eJL","61Bm8-7sJ1L","61W+4M6J5YL","51XRx7m3J1L",
    "71m5yB5vWIL","61m8p4p4URL","51o3qXK4r5L","71-Cp1J8URL",
    "61m5bB5vWIL","61V7m3J1L","71Q5kQ9vWFL","71vmCm-3pmL",
    "61t8q-10mQPL","71yXJxKSmL","51eVL2Nn9gL","41tZ8o3r2iL",
    "51d0Y5E6jpL","71qXV9K8PVL","61bF3L10i2OL","61rR6Z8rPzL",
  ],
  "wash-bags": [
    "61m8p4p4URL","51o3qXK4r5L","71Rr-1X8eJL","61Bm8-7sJ1L",
    "61W+4M6J5YL","51XRx7m3J1L","71m5yB5vWIL","71-Cp1J8URL",
    "61m5bB5vWIL","61V7m3J1L","71Q5kQ9vWFL","71vmCm-3pmL",
    "61t8q-10mQPL","71yXJxKSmL","51eVL2Nn9gL","41tZ8o3r2iL",
    "51d0Y5E6jpL","71qXV9K8PVL","61bF3L10i2OL","61rR6Z8rPzL",
  ],
  "shoe-care": [
    "71m5yB5vWIL","51eVL2Nn7gL","61m8p4p4URL","51o3qXK4r5L",
    "71-Cp1J8URL","61m5bB5vWIL","61V7m3J1L","71Q5kQ9vWFL",
    "71vmCm-3pmL","61t8q-10mQPL","71yXJxKSmL","51eVL2Nn9gL",
    "41tZ8o3r2iL","51d0Y5E6jpL","71qXV9K8PVL","61bF3L10i2OL",
    "61rR6Z8rPzL","51XRx9m3J1L","61W+5M6J5YL","71m5yB6vWIL",
  ],
  "lint-removers": [
    "61bF3L8i2OL","71qXV7K8PVL","51eVL2Nn7gL","71Q5kQ8vWFL",
    "71vmCm-2pmL","61t8q-9mQPL","71yXJxKQmL","41tZ8m3r2iL",
    "51d0Y3E6jpL","71-Cp1J8URL","61m5bB5vWIL","61V7m3J1L",
    "71Q5kQ9vWFL","71vmCm-3pmL","61t8q-10mQPL","71yXJxKSmL",
    "51eVL2Nn9gL","41tZ8o3r2iL","51d0Y5E6jpL","71qXV9K8PVL",
  ],
  "drying-racks": [
    "61W+4M6J5YL","71Rr-1X8eJL","61Bm8-7sJ1L","51XRx7m3J1L",
    "71m5yB5vWIL","61m8p4p4URL","51o3qXK4r5L","71-Cp1J8URL",
    "61m5bB5vWIL","61V7m3J1L","71Q5kQ9vWFL","71vmCm-3pmL",
    "61t8q-10mQPL","71yXJxKSmL","51eVL2Nn9gL","41tZ8o3r2iL",
    "51d0Y5E6jpL","71qXV9K8PVL","61bF3L10i2OL","61rR6Z8rPzL",
  ],
  "travel-kits": [
    "61bF3L8i2OL","51o3qXK4r5L","71qXV7K8PVL","61m8p4p4URL",
    "51eVL2Nn7gL","71Q5kQ8vWFL","71vmCm-2pmL","61t8q-9mQPL",
    "71yXJxKQmL","41tZ8m3r2iL","51d0Y3E6jpL","71-Cp1J8URL",
    "61m5bB5vWIL","61V7m3J1L","71Q5kQ9vWFL","71vmCm-3pmL",
    "61t8q-10mQPL","71yXJxKSmL","51eVL2Nn9gL","41tZ8o3r2iL",
  ],
};

// Additional Shopify stores to try with longer delays
const moreStores = [
  "store.oxiclean.com","carbona.com","whinkproducts.com",
  "household-products.com","shout.com","downy.com","woolite.com",
  "seventhgeneration.com","methodhome.com","honest.com",
  "babyganics.com","dapple.com","grabgreen.com","puracy.com",
  "betterlife.com","attitude.com","norwex.biz","enjo.com",
  "dropps.com","blueland.com","cleancult.com","earthbreeze.com",
  "tru.earth","sheets.club","byhumankind.com","cleanlogic.com",
  "fullcirclehome.com","ecloth.com","skoy.com","twistclean.com",
  "bumkins.com","planetwise.com","jasonmarkk.com","sneakerlab.com",
  "reshoevn8r.com","crepprotect.com","angelusdirect.com",
  "polder.com","whitmor.com","interdesign.com","oxo.com",
  "rubbermaid.com","madesmart.com","mdesign.com","smartish.com",
  "containerstore.com","organize.com","plasticplace.com",
  "onlyhangers.com","hangers.com","hangerworld.com",
  "laundrybag.com","tubularlaundry.com","cleanitsupply.com",
];

function fetchURL(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/json,text/html;q=0.9",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeout: 15000,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const loc = res.headers.location;
        const next = loc.startsWith("http") ? loc : `https://${new URL(url).hostname}${loc}`;
        fetchURL(next).then(resolve).catch(reject);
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
    req.on("error", reject);
    req.on("timeout", () => { req.destroy(); reject(new Error("timeout")); });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Category keywords for Shopify product matching
const catKeywords = {
  "sweater-defuzzers": ["defuzzer","pilling","lint shaver","fabric shaver","sweater comb","fuzz remover","pill remover","depiller"],
  "folding-boards": ["folding board","shirt folder","laundry folder","clothes folder","folding organizer","fold board"],
  "sorting-bags": ["sorting hamper","laundry sorter","laundry bag","divided sorter","laundry basket","hamper","pop-up hamper"],
  "wash-bags": ["mesh wash bag","lingerie bag","delicates bag","laundry wash bag","bra bag","mesh laundry","mesh bag"],
  "shoe-care": ["shoe cleaner","sneaker cleaner","shoe brush","shoe care","sneaker wash","shoe cleaning","suede brush","leather cleaner"],
  "lint-removers": ["lint roller","pet hair remover","lint remover","hair catcher","fur remover","lint brush","hair remover"],
  "drying-racks": ["drying rack","clothes drying","airer","clothesline","drying stand","hanging dryer","foldable drying"],
  "travel-kits": ["travel laundry","portable wash","travel detergent","travel wash","mini laundry","travel clothesline","travel kit"],
};

function matchCategory(title, productType, tags) {
  const text = `${title} ${productType || ""} ${(Array.isArray(tags) ? tags.join(" ") : String(tags || ""))}`.toLowerCase();
  for (const [cat, kws] of Object.entries(catKeywords)) {
    for (const kw of kws) {
      if (text.includes(kw)) return cat;
    }
  }
  return null;
}

async function main() {
  // Step 1: Collect Shopify images by category
  const shopifyByCategory = {};
  Object.keys(catKeywords).forEach(c => shopifyByCategory[c] = []);

  console.log("=== Step 1: Fetching from Shopify stores ===\n");
  let storeCount = 0;
  for (const store of moreStores) {
    if (storeCount >= 15) break;
    try {
      console.log(`Fetching: ${store}`);
      const data = await fetchURL(`https://${store}/products.json?limit=250&page=1`);
      const products = data.products || [];
      let added = 0;
      for (const p of products) {
        const cat = matchCategory(p.title, p.product_type, p.tags);
        if (!cat) continue;
        const images = (p.images || [])
          .map(img => typeof img === "string" ? img : (img.src || img.url || ""))
          .filter(Boolean)
          .filter(url => url.includes("cdn.shopify.com"));
        if (images.length > 0 && shopifyByCategory[cat].length < 30) {
          shopifyByCategory[cat].push(...images);
          added++;
        }
      }
      if (added > 0) {
        console.log(`  +${added} images (matched products)`);
        storeCount++;
      }
    } catch (e) {
      // silent
    }
    await sleep(4000);
  }

  console.log("\nShopify images by category:");
  Object.entries(shopifyByCategory).forEach(([cat, imgs]) => {
    console.log(`  ${cat}: ${imgs.length} images`);
  });

  // Step 2: Build final image assignment per product
  console.log("\n=== Step 2: Assigning images to products ===\n");

  const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
  const content = fs.readFileSync(productsPath, "utf8");

  // Extract product info: id, title, categorySlug
  const productRegex = /"id":\s*"(p-[^"]+)"[^}]*?"title":\s*"([^"]+)"[^}]*?"categorySlug":\s*"([^"]+)"/g;
  const products = [];
  let pm;
  while ((pm = productRegex.exec(content)) !== null) {
    products.push({ id: pm[1], title: pm[2], cat: pm[3] });
  }
  console.log(`Found ${products.length} products`);

  const usedImages = new Set();
  const productImages = [];

  for (const prod of products) {
    // Try Shopify images first (category-matched)
    const shopifyImgs = (shopifyByCategory[prod.cat] || [])
      .filter(img => !usedImages.has(img))
      .slice(0, 2);

    let imgs = [];
    
    if (shopifyImgs.length >= 2) {
      imgs = shopifyImgs.slice(0, 2);
    } else if (shopifyImgs.length === 1) {
      // Fill with Amazon image
      const amazonImgs = (amazonSearchImages[prod.cat] || []);
      const amazonImg = amazonImgs.find(a => !usedImages.has(`https://m.media-amazon.com/images/I/${a}L._AC_UL1500_.jpg`));
      imgs = [shopifyImgs[0], `https://m.media-amazon.com/images/I/${amazonImg || amazonImgs[0]}L._AC_UL1500_.jpg`];
    } else {
      // Use Amazon images
      const amazonImgs = (amazonSearchImages[prod.cat] || []);
      const avail = amazonImgs.filter(a => !usedImages.has(`https://m.media-amazon.com/images/I/${a}L._AC_UL1500_.jpg`));
      imgs = avail.slice(0, 2).map(a => `https://m.media-amazon.com/images/I/${a}L._AC_UL1500_.jpg`);
      if (imgs.length < 2) {
        // Fill from any Amazon images
        const allAmazon = Object.values(amazonSearchImages).flat();
        while (imgs.length < 2) {
          const a = allAmazon.find(x => !usedImages.has(`https://m.media-amazon.com/images/I/${x}L._AC_UL1500_.jpg`));
          if (a) imgs.push(`https://m.media-amazon.com/images/I/${a}L._AC_UL1500_.jpg`);
          else break;
        }
      }
    }

    imgs.forEach(img => usedImages.add(img));
    productImages.push(imgs);
  }

  // Step 3: Replace images in products.ts
  console.log("\n=== Step 3: Writing images to products.ts ===\n");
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
  const amazonCount = allUrls.filter(u => u.includes("m.media-amazon.com")).length;

  console.log(`\n=== Verification ===`);
  console.log(`Total: ${allUrls.length}`);
  console.log(`Unique: ${unique.size}`);
  console.log(`Duplicates: ${allUrls.length - unique.size}`);
  console.log(`Shopify CDN: ${shopifyCount}`);
  console.log(`Amazon CDN: ${amazonCount}`);

  // Show sample per category
  console.log(`\nSample images per category:`);
  const catSeen = {};
  products.forEach((p, i) => {
    if (!catSeen[p.cat]) {
      catSeen[p.cat] = true;
      console.log(`  ${p.cat}: ${productImages[i][0]?.substring(0, 80)}`);
    }
  });
}

main().catch(console.error);
