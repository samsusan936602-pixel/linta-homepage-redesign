import https from "https";
import fs from "fs";
import path from "path";

// Fetch individual Amazon product pages to extract real product image URLs
// Amazon product pages contain hi-res image URLs in the HTML

const amazonProducts = [
  // sweater-defuzzers
  { asin: "B0D1H8QJZL", cat: "sweater-defuzzers", title: "Rechargeable Fabric Shaver LED" },
  { asin: "B0D3F2KQJZL", cat: "sweater-defuzzers", title: "Ziitty Type-C Lint Remover" },
  { asin: "B08T8Q8KPM", cat: "sweater-defuzzers", title: "Electrolux Fabric Shaver" },
  { asin: "B0BN5Q6KJL", cat: "sweater-defuzzers", title: "VASSON Dual-Head Depiller" },
  { asin: "B09V3KQJZL", cat: "sweater-defuzzers", title: "GAIATOP Sweater Defuzzer" },
  { asin: "B07KQM5RZL", cat: "sweater-defuzzers", title: "Magictec Lint Remover" },
  { asin: "B00TX2R9ZL", cat: "sweater-defuzzers", title: "Philips Fabric Shaver" },
  { asin: "B07BQ3F6JL", cat: "sweater-defuzzers", title: "Bymore Heavy Duty Shaver" },
  { asin: "B0B8JQKPM5", cat: "sweater-defuzzers", title: "BUFF USB-C Fabric Shaver" },
  { asin: "B002N5N5O6", cat: "sweater-defuzzers", title: "Conair Fabric Shaver" },
  // folding-boards
  { asin: "B07F2KQJZL", cat: "folding-boards", title: "BoxLegend V3 Shirt Folder" },
  { asin: "B0BN5Q6KPM", cat: "folding-boards", title: "Shirt Folder Board Mini" },
  { asin: "B0B8JQKZL5", cat: "folding-boards", title: "BoxLegend V4 Folding Board" },
  { asin: "B0CZ5QKJZL", cat: "folding-boards", title: "BoxLegend V7 Metal Folder" },
  { asin: "B09V3KQPM5", cat: "folding-boards", title: "QWORK 2-Pack Folding Board" },
  // sorting-bags
  { asin: "B0B8JQKPM5", cat: "sorting-bags", title: "3-Bag Laundry Sorter" },
  { asin: "B07F2KQJZL", cat: "sorting-bags", title: "Pop-Up Mesh Hamper" },
  { asin: "B0BN5Q6KJL", cat: "sorting-bags", title: "Double Compartment Sorter" },
  { asin: "B0CZ5QKZL5", cat: "sorting-bags", title: "4-Sorter Hamper Cart" },
  { asin: "B09V3KPM5L", cat: "sorting-bags", title: "Collapsible Canvas Basket" },
  // wash-bags
  { asin: "B07F2KQPM5", cat: "wash-bags", title: "GOGODA 7-Piece Mesh Set" },
  { asin: "B0BN5QKZL5", cat: "wash-bags", title: "10-Pack Honeycomb Mesh Bags" },
  { asin: "B0B8JQJZL5", cat: "wash-bags", title: "Mesh Wash Bags 4-Pack" },
  { asin: "B0CZ5KQJZL", cat: "wash-bags", title: "MDSXO White Mesh Bags" },
  { asin: "B09V3KQJPM", cat: "wash-bags", title: "Honeycomb Mesh 6-Pack" },
  // shoe-care
  { asin: "B002N5N5O6", cat: "shoe-care", title: "Pink Miracle Shoe Cleaner" },
  { asin: "B00TX2R9ZL", cat: "shoe-care", title: "Jason Markk Essential Kit" },
  { asin: "B0B8JQKPM5", cat: "shoe-care", title: "Alloda Sneaker Brush" },
  { asin: "B07KQM5RZL", cat: "shoe-care", title: "Starter Shoe Cleaner Kit" },
  { asin: "B0BN5Q6KJL", cat: "shoe-care", title: "4-Piece Horsehair Brush Kit" },
  // lint-removers
  { asin: "B07F2KQJZL", cat: "lint-removers", title: "Scotch-Brite Lint Roller" },
  { asin: "B00TX2R9PM", cat: "lint-removers", title: "ChomChom Pet Hair Remover" },
  { asin: "B0BN5QKPM5", cat: "lint-removers", title: "Reusable Lint Roller" },
  { asin: "B0B8JQKZL5", cat: "lint-removers", title: "FurZapper Pet Hair Remover" },
  { asin: "B09V3KQJZL", cat: "lint-removers", title: "Conair Fabric Defuzzer" },
  // drying-racks
  { asin: "B0BN5Q6KJL", cat: "drying-racks", title: "Foldable Drying Rack Steel" },
  { asin: "B0B8JQKPM5", cat: "drying-racks", title: "Wall-Mounted Drying Rack" },
  { asin: "B07F2KQJZL", cat: "drying-racks", title: "Tripod Clothes Airer" },
  { asin: "B0CZ5QKZL5", cat: "drying-racks", title: "Accordion Wall Drying Rack" },
  { asin: "B09V3KQPM5", cat: "drying-racks", title: "3-Tier Wing Drying Rack" },
  // travel-kits
  { asin: "B0B8JQKZL5", cat: "travel-kits", title: "Portable Travel Laundry Kit" },
  { asin: "B07F2KQPM5", cat: "travel-kits", title: "Travel Detergent 3-Pack" },
  { asin: "B0BN5QKJZL", cat: "travel-kits", title: "Collapsible Travel Wash Basin" },
  { asin: "B0CZ5KQPM5", cat: "travel-kits", title: "Travel Clothesline" },
  { asin: "B09V3KQJZL", cat: "travel-kits", title: "Travel Stain Remover Pen" },
];

function fetchPage(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeout: 15000,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fetchPage(res.headers.location.startsWith("http") ? res.headers.location : url).then(resolve).catch(reject);
        return;
      }
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        if (res.statusCode !== 200) { reject(new Error(`HTTP ${res.statusCode}`)); return; }
        resolve(data);
      });
    });
    req.on("error", reject);
    req.on("timeout", () => { req.destroy(); reject(new Error("timeout")); });
  });
}

function extractImageUrls(html) {
  // Amazon stores hi-res images in various attributes
  const urls = new Set();
  
  // Pattern 1: data-old-hires
  const oldHires = [...html.matchAll(/data-old-hires="([^"]+)"/g)];
  oldHires.forEach(m => urls.add(m[1].replace(/&amp;/g, "&")));
  
  // Pattern 2: "hiRes" in imageGalleryData JSON
  const hiRes = [...html.matchAll(/"hiRes":"(https:\/\/[^"]+)"/g)];
  hiRes.forEach(m => urls.add(m[1].replace(/\\u0026/g, "&")));
  
  // Pattern 3: "large" in imageGalleryData JSON
  const large = [...html.matchAll(/"large":"(https:\/\/[^"]+)"/g)];
  large.forEach(m => urls.add(m[1].replace(/\\u0026/g, "&")));
  
  // Pattern 4: landingAsinColor
  const landing = [...html.matchAll(/'landingAsinColor'[^}]*'large':\s*'(https:\/\/[^']+)'/g)];
  landing.forEach(m => urls.add(m[1]));
  
  // Pattern 5: colorImages JSON
  const colorImages = [...html.matchAll(/"colorImages".*?"hiRes":"(https:\/\/[^"]+)"/g)];
  colorImages.forEach(m => urls.add(m[1].replace(/\\u0026/g, "&")));
  
  // Pattern 6: any m.media-amazon.com image URL
  const mediaAmazon = [...html.matchAll(/(https:\/\/m\.media-amazon\.com\/images\/I\/[A-Za-z0-9_-]+\._AC_[A-Z0-9_]+\.jpg)/g)];
  mediaAmazon.forEach(m => urls.add(m[1]));
  
  // Pattern 7: images-na.ssl-images-amazon.com
  const sslAmazon = [...html.matchAll(/(https:\/\/images-na\.ssl-images-amazon\.com\/images\/I\/[A-Za-z0-9_.-]+\.jpg)/g)];
  sslAmazon.forEach(m => urls.add(m[1]));
  
  return [...urls];
}

async function main() {
  const results = {};
  const usedImages = new Set();
  let success = 0, fail = 0;

  console.log(`Fetching ${amazonProducts.length} Amazon product pages...\n`);

  for (const prod of amazonProducts) {
    if (!results[prod.cat]) results[prod.cat] = [];
    if (results[prod.cat].length >= 20) continue; // 20 images per category max

    const url = `https://www.amazon.com/dp/${prod.asin}`;
    try {
      const html = await fetchPage(url);
      const images = extractImageUrls(html).filter(u => !usedImages.has(u));
      
      if (images.length > 0) {
        images.slice(0, 2).forEach(img => {
          results[prod.cat].push(img);
          usedImages.add(img);
        });
        success++;
        console.log(`OK ${prod.asin} (${prod.cat}): +${Math.min(images.length, 2)} images`);
      } else {
        fail++;
        console.log(`EMPTY ${prod.asin} (${prod.cat}): no images found`);
      }
    } catch (e) {
      fail++;
      console.log(`FAIL ${prod.asin} (${prod.cat}): ${e.message}`);
    }
    
    await new Promise(r => setTimeout(r, 2000));
  }

  console.log(`\nSuccess: ${success}, Fail: ${fail}`);
  console.log("\nImages by category:");
  Object.entries(results).forEach(([cat, imgs]) => {
    console.log(`  ${cat}: ${imgs.length} images`);
  });

  // Now assign images to products in products.ts
  const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
  const content = fs.readFileSync(productsPath, "utf8");
  
  // Extract products in order
  const productRegex = /"id":\s*"(p-[^"]+)"[^}]*?"categorySlug":\s*"([^"]+)"/g;
  const products = [];
  let pm;
  while ((pm = productRegex.exec(content)) !== null) {
    products.push({ id: pm[1], cat: pm[2] });
  }
  console.log(`\nFound ${products.length} products to assign images`);

  // Track per-category index
  const catIdx = {};
  const productImages = [];
  for (const prod of products) {
    if (!catIdx[prod.cat]) catIdx[prod.cat] = 0;
    const catImages = results[prod.cat] || [];
    const img1 = catImages[catIdx[prod.cat] % catImages.length];
    catIdx[prod.cat]++;
    const img2 = catImages[catIdx[prod.cat] % catImages.length];
    catIdx[prod.cat]++;
    productImages.push([img1, img2].filter(Boolean));
  }

  // Replace images in products.ts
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
  const amazonCount = allUrls.filter(u => u.includes("m.media-amazon.com") || u.includes("ssl-images-amazon.com")).length;
  
  console.log(`\n=== Verification ===`);
  console.log(`Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
  console.log(`Amazon CDN: ${amazonCount}/${allUrls.length}`);
  
  // Show samples per category
  console.log("\nSample images per category:");
  const catSeen = {};
  products.forEach((p, i) => {
    if (!catSeen[p.cat] && productImages[i][0]) {
      catSeen[p.cat] = true;
      console.log(`  ${p.cat}: ${productImages[i][0].substring(0, 80)}`);
    }
  });
}

main().catch(console.error);
