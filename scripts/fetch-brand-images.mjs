import https from "https";
import fs from "fs";
import path from "path";

// Fetch from ACTUAL brand Shopify stores whose products we list
// These brands sell exactly the categories we need
const brandStores = [
  // Shoe care brands
  { store: "jasonmarkk.com", cat: "shoe-care" },
  { store: "pinkmiracle.com", cat: "shoe-care" },
  { store: "sneakerlab.com", cat: "shoe-care" },
  { store: "reshoevn8r.com", cat: "shoe-care" },
  { store: "crepprotect.com", cat: "shoe-care" },
  { store: "angelusdirect.com", cat: "shoe-care" },
  // Laundry / garment care
  { store: "nelliesclean.com", cat: "sorting-bags" },
  { store: "kindlaundry.com", cat: "wash-bags" },
  { store: "mollyssuds.com", cat: "sorting-bags" },
  { store: "dropps.com", cat: "travel-kits" },
  { store: "earthbreeze.com", cat: "travel-kits" },
  { store: "tru.earth", cat: "travel-kits" },
  { store: "blueland.com", cat: "sorting-bags" },
  { store: "cleancult.com", cat: "sorting-bags" },
  // Organization / storage
  { store: "organize-everything.com", cat: "sorting-bags" },
  { store: "shoporganize.com", cat: "folding-boards" },
  { store: "containerstore.com", cat: "drying-racks" },
  { store: "onlyhangers.com", cat: "drying-racks" },
  { store: "hangers.com", cat: "drying-racks" },
  // Lint removers
  { store: "chomchomroller.com", cat: "lint-removers" },
  // Baby / mesh bags
  { store: "bumkins.com", cat: "wash-bags" },
  { store: "planetwise.com", cat: "wash-bags" },
  // Cleaning tools
  { store: "fullcirclehome.com", cat: "lint-removers" },
  { store: "ecloth.com", cat: "lint-removers" },
  { store: "oxo.com", cat: "folding-boards" },
  { store: "polder.com", cat: "drying-racks" },
  { store: "whitmor.com", cat: "sorting-bags" },
  { store: "interdesign.com", cat: "sorting-bags" },
];

function fetchURL(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/json,text/html;q=0.9",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeout: 20000,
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

async function main() {
  const categoryImages = {};
  const usedImages = new Set();

  console.log("Fetching brand store product images...\n");

  for (const { store, cat } of brandStores) {
    if (!categoryImages[cat]) categoryImages[cat] = [];
    if (categoryImages[cat].length >= 30) continue;

    try {
      console.log(`Fetching: ${store} (${cat})`);
      const data = await fetchURL(`https://${store}/products.json?limit=250&page=1`);
      const products = data.products || [];
      let added = 0;

      for (const p of products) {
        const images = (p.images || [])
          .map(img => typeof img === "string" ? img : (img.src || img.url || ""))
          .filter(Boolean)
          .filter(url => url.includes("cdn.shopify.com"))
          .filter(url => !usedImages.has(url));

        if (images.length > 0 && categoryImages[cat].length < 30) {
          images.forEach(img => {
            if (categoryImages[cat].length < 30) {
              categoryImages[cat].push(img);
              usedImages.add(img);
              added++;
            }
          });
        }
      }
      console.log(`  Got ${products.length} products, +${added} images for ${cat} (total: ${categoryImages[cat].length})`);
    } catch (e) {
      console.log(`  Error: ${e.message}`);
    }
    await sleep(6000); // 6 second delay to avoid 429
  }

  console.log("\n=== Images by category ===");
  let totalImages = 0;
  Object.entries(categoryImages).forEach(([cat, imgs]) => {
    console.log(`  ${cat}: ${imgs.length} images`);
    totalImages += imgs.length;
  });
  console.log(`Total unique images: ${totalImages}`);

  // Also collect any unused images as a pool
  const allImages = Object.values(categoryImages).flat();
  const imagePool = [...usedImages];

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
        imgs.push(catImgs[catIdx[prod.cat]]);
        catIdx[prod.cat]++;
      }
    }
    productImages.push(imgs);
  }

  // For products without enough category images, fill from the general pool
  let poolIdx = 0;
  for (let i = 0; i < productImages.length; i++) {
    while (productImages[i].length < 2 && poolIdx < imagePool.length) {
      const img = imagePool[poolIdx];
      if (!productImages[i].includes(img)) {
        productImages[i].push(img);
      }
      poolIdx++;
    }
  }

  const withImages = productImages.filter(i => i.length >= 2).length;
  console.log(`Products with 2+ images: ${withImages}/${products.length}`);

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
  const shopifyCount = allUrls.filter(u => u.includes("cdn.shopify.com")).length;

  console.log(`\n=== Verification ===`);
  console.log(`Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
  console.log(`Shopify CDN: ${shopifyCount}/${allUrls.length}`);

  // Show samples per category
  console.log("\nSample images per category:");
  const catSeen = {};
  products.forEach((p, i) => {
    if (!catSeen[p.cat] && productImages[i][0]) {
      catSeen[p.cat] = true;
      console.log(`  ${p.cat}: ${productImages[i][0].substring(0, 100)}`);
    }
  });
}

main().catch(console.error);
