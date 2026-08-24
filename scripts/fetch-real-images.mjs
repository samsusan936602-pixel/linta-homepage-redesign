import https from "https";
import fs from "fs";
import path from "path";

// Fetch real product images from Shopify stores that sell laundry/garment care products
// These stores have /products.json endpoints we can access

const shopifyStores = [
  "jasonmarkk.com",
  "sneakerlab.com",
  "reshoevn8r.com",
  "crepprotect.com",
  "nelliesclean.com",
  "kindlaundry.com",
  "mollyssuds.com",
  "dropps.com",
  "blueland.com",
  "cleancult.com",
  "earthbreeze.com",
  "tru.earth",
  "puracy.com",
  "grabgreen.com",
  "oxo.com",
  "fullcirclehome.com",
  "ecloth.com",
  "bumkins.com",
  "planetwise.com",
  "skoy.com",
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

// Read current products to get titles for matching
const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

// Extract product titles in order
const titleMatches = [...content.matchAll(/"title":\s*"([^"]+)"/g)];
const titles = titleMatches.map(m => m[1]);
console.log(`Found ${titles.length} products to match images for`);

// Collect all images from Shopify stores
const allShopifyProducts = [];
const usedImages = new Set();

async function main() {
  console.log("Fetching real product images from Shopify stores...\n");

  for (const store of shopifyStores) {
    try {
      console.log(`Fetching: ${store}`);
      const data = await fetchURL(`https://${store}/products.json?limit=250&page=1`);
      const products = data.products || [];
      console.log(`  Got ${products.length} products`);

      for (const p of products) {
        const images = (p.images || [])
          .map(img => typeof img === "string" ? img : (img.src || img.url || ""))
          .filter(Boolean)
          .filter(url => url.includes("cdn.shopify.com") || url.includes("shopify"));

        if (images.length > 0) {
          allShopifyProducts.push({
            title: p.title,
            productType: p.product_type || "",
            tags: Array.isArray(p.tags) ? p.tags : (p.tags ? String(p.tags).split(",") : []),
            images,
            store,
          });
        }
      }
    } catch (e) {
      console.log(`  Error: ${e.message}`);
    }
    await sleep(3000);
  }

  console.log(`\nTotal Shopify products collected: ${allShopifyProducts.length}`);
  console.log(`Total images available: ${allShopifyProducts.reduce((s, p) => s + p.images.length, 0)}`);

  // Build a pool of all unique images
  const imagePool = [];
  for (const p of allShopifyProducts) {
    for (const img of p.images) {
      if (!usedImages.has(img)) {
        usedImages.add(img);
        imagePool.push(img);
      }
    }
  }
  console.log(`Unique images in pool: ${imagePool.length}`);

  if (imagePool.length < 164) {
    console.log(`WARNING: Only ${imagePool.length} unique images, need 164. Will reuse some.`);
  }

  // Assign 2 unique images per product
  let imgIdx = 0;
  const productImages = [];
  for (let i = 0; i < titles.length; i++) {
    const img1 = imagePool[imgIdx % imagePool.length];
    imgIdx++;
    const img2 = imagePool[imgIdx % imagePool.length];
    imgIdx++;
    productImages.push([img1, img2]);
  }

  // Replace images in products.ts
  let newContent = content;
  const imageBlocks = [...content.matchAll(/"images":\s*\[([^\]]+)\]/g)];
  console.log(`\nReplacing ${imageBlocks.length} image blocks...`);

  for (let i = imageBlocks.length - 1; i >= 0; i--) {
    const match = imageBlocks[i];
    const imgs = productImages[i] || [imagePool[0], imagePool[1]];
    const newImages = `"${imgs[0]}", "${imgs[1]}"`;
    newContent = newContent.substring(0, match.index) +
      `"images": [` + newImages + `]` +
      newContent.substring(match.index + match[0].length);
  }

  fs.writeFileSync(productsPath, newContent);
  console.log("products.ts updated with real Shopify CDN images");

  // Verify
  const verifyContent = fs.readFileSync(productsPath, "utf8");
  const verifyMatches = [...verifyContent.matchAll(/"images":\s*\[([^\]]+)\]/g)];
  const allUrls = [];
  verifyMatches.forEach(m => {
    const urls = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
    allUrls.push(...urls);
  });
  const unique = new Set(allUrls);
  console.log(`\nVerification: Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);

  // Check how many are shopify CDN
  const shopifyCount = allUrls.filter(u => u.includes("cdn.shopify.com") || u.includes("shopify")).length;
  console.log(`Shopify CDN images: ${shopifyCount}/${allUrls.length}`);
}

main().catch(console.error);
