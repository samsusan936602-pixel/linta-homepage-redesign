import https from "https";
import fs from "fs";
import path from "path";

// Sites confirmed working via webfetch
const stores = [
  "nelliesclean.com",
  "kindlaundry.com",
  "mollyssuds.com",
  "publicgoods.com",
  "tushy.com",
  "drsquatch.com",
  "grovecollaborative.com",
  "earthbreeze.com",
  "cleancult.com",
  "dropps.com",
  "blueland.com",
  "byhumankind.com",
  "tru.earth",
  "puracy.com",
  "seventhgeneration.com",
  "methodhome.com",
  "mrs-meyers.com",
  "honest.com",
  "babyganics.com",
  "grabgreen.com",
  "oxo.com",
  "rubbermaid.com",
  "interdesign.com",
  "fullcirclehome.com",
  "ecloth.com",
  "cleanlogic.com",
  "skoy.com",
  "twistclean.com",
  "bumkins.com",
  "planetwise.com",
  "jasonmarkk.com",
  "sneakerlab.com",
  "reshoevn8r.com",
  "crepprotect.com",
  "angelusdirect.com",
  "polder.com",
  "whitmor.com",
];

const categories = [
  { slug: "sweater-defuzzers", keywords: ["defuzzer","pilling","lint shaver","fabric shaver","sweater comb","fuzz remover","bobble remover","pill remover","fabric defuzzer","depiller"] },
  { slug: "folding-boards", keywords: ["folding board","shirt folder","laundry folder","clothes folder","folding organizer","fold board","folding tool"] },
  { slug: "sorting-bags", keywords: ["sorting hamper","laundry sorter","laundry bag","divided sorter","laundry basket","hamper sorter","pop-up hamper","laundry bin","clothes basket"] },
  { slug: "wash-bags", keywords: ["mesh wash bag","lingerie bag","delicates bag","laundry wash bag","bra bag","hosiery bag","mesh laundry bag","delicate wash","mesh bag"] },
  { slug: "shoe-care", keywords: ["shoe cleaner","sneaker cleaner","shoe brush","shoe care kit","sneaker wash","shoe cleaning","suede brush","leather cleaner","shoe whitener","shoe wash"] },
  { slug: "lint-removers", keywords: ["lint roller","pet hair remover","lint remover","fabric hair remover","reusable lint","hair catcher","pet hair brush","fur remover","lint brush"] },
  { slug: "drying-racks", keywords: ["drying rack","clothes drying","airer","clothesline","drying stand","hanging dryer","foldable drying","rack drying","wall mounted drying","drying tree"] },
  { slug: "travel-kits", keywords: ["travel laundry","portable wash","travel detergent","laundry travel","travel wash kit","mini laundry","travel clothesline","laundry pods travel","travel stain","travel kit"] },
];

const catCounts = {};
const allProducts = [];
const usedImages = new Set();
const usedSlugs = new Set();

function fetchURL(url, retries = 3) {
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
    req.on("error", reject);
    req.on("timeout", () => { req.destroy(); reject(new Error("timeout")); });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const titleToSlug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function truncateDescription(desc, maxLen = 500) {
  if (!desc) return "";
  const s = desc.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
  if (s.length <= maxLen) return s;
  const cut = s.substring(0, maxLen);
  const lastSentence = cut.lastIndexOf(". ");
  if (lastSentence > maxLen * 0.5) return cut.substring(0, lastSentence + 1);
  return cut.substring(0, cut.lastIndexOf(" ")) + "...";
}

function matchCategory(title, productType, tags) {
  const text = `${title} ${productType || ""} ${(Array.isArray(tags) ? tags.join(" ") : String(tags || ""))}`.toLowerCase();
  let best = null, bestScore = 0;
  for (const cat of categories) {
    let score = 0;
    for (const kw of cat.keywords) if (text.includes(kw)) score += kw.split(" ").length;
    if (score > bestScore) { bestScore = score; best = cat; }
  }
  return bestScore > 0 ? best : null;
}

function processProduct(raw, source) {
  const title = raw.title || raw.name;
  if (!title || title === "Default Title" || title.length < 5) return null;
  const productType = raw.product_type || raw.type || "";
  const tags = Array.isArray(raw.tags) ? raw.tags : (raw.tags ? String(raw.tags).split(",").map(t => t.trim()) : []);
  const cat = matchCategory(title, productType, tags);
  if (!cat) return null;
  if ((catCounts[cat.slug] || 0) >= 25) return null;

  const images = (raw.images || []).map(img => typeof img === "string" ? img : (img.src || img.url || "")).filter(Boolean);
  if (images.length === 0) return null;

  const uniqueImgs = images.filter(img => !usedImages.has(img));
  if (uniqueImgs.length === 0) return null;

  const variants = (raw.variants || []).map((v, i) => ({
    id: String(v.id || i),
    title: v.title === "Default Title" ? "One Size" : (v.title || "One Size"),
    price: parseFloat(v.price || raw.price || "0"),
    available: v.available !== false,
    sku: v.sku || "",
  }));
  if (variants.length === 0) {
    variants.push({ id: "1", title: "One Size", price: parseFloat(raw.price || "0"), available: true, sku: "" });
  }

  const price = variants[0]?.price || parseFloat(raw.price || "0");
  if (price <= 0) return null;
  const compareAt = variants[0]?.compare_at_price ? parseFloat(variants[0].compare_at_price) : null;

  const slug = titleToSlug(title);
  if (usedSlugs.has(slug)) return null;
  usedSlugs.add(slug);
  uniqueImgs.forEach(img => usedImages.add(img));
  catCounts[cat.slug] = (catCounts[cat.slug] || 0) + 1;

  return {
    id: String(raw.id || `${source}-${slug}`),
    title, slug, handle: raw.handle || slug,
    price, compareAtPrice: compareAt && compareAt > price ? compareAt : undefined,
    images: uniqueImgs, categorySlug: cat.slug,
    description: truncateDescription(raw.body_html || raw.description || raw.body || ""),
    sku: variants[0]?.sku || `LINTA-${cat.slug.substring(0,3).toUpperCase()}-${String(catCounts[cat.slug]).padStart(3,"0")}`,
    variants, materials: [], specs: {}, rating: 0, reviewCount: 0, reviews: [], tags, source,
  };
}

async function fetchWithRetry(store, page, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const d = await fetchURL(`https://${store}/products.json?limit=250&page=${page}`);
      return d;
    } catch (e) {
      if (e.message.includes("429") && i < maxRetries - 1) {
        console.log(`  429 on ${store}, retry ${i+1} after 5s...`);
        await sleep(5000 * (i + 1));
        continue;
      }
      throw e;
    }
  }
}

async function main() {
  console.log("Starting product fetch v4...\n");
  const sleepMs = 4000;

  for (const store of stores) {
    const needMore = categories.filter(c => (catCounts[c.slug] || 0) < 20).map(c => c.slug);
    if (needMore.length === 0) { console.log("All categories have 20+!"); break; }
    console.log(`Fetching: ${store} (need: ${needMore.join(",")})`);
    
    for (let page = 1; page <= 2; page++) {
      try {
        const d = await fetchWithRetry(store, page);
        const products = d.products || [];
        if (products.length === 0) break;
        let added = 0;
        for (const raw of products) {
          const processed = processProduct(raw, store);
          if (processed) { allProducts.push(processed); added++; }
        }
        if (added > 0) console.log(`  +${added} from page ${page} (total: ${allProducts.length})`);
        if (products.length < 250) break;
        await sleep(sleepMs);
      } catch (e) {
        console.log(`  ${e.message}`);
        break;
      }
    }
    await sleep(sleepMs);
  }

  console.log("\n=== Summary ===");
  for (const cat of categories) console.log(`${cat.slug}: ${catCounts[cat.slug] || 0}`);
  console.log(`Total: ${allProducts.length}`);

  if (allProducts.length < 80) {
    console.log("\nWARNING: Less than 80 products. Need more sources.");
  }

  const materialMap = {
    "sweater-defuzzers": ["Stainless steel blade","ABS plastic body","Battery operated"],
    "folding-boards": ["Polypropylene","MDF board","Nylon hinge"],
    "sorting-bags": ["Polyester","Mesh fabric","Steel frame","Oxford cloth"],
    "wash-bags": ["Polyester mesh","Zipper closure","Reinforced seams"],
    "shoe-care": ["Horsehair brush","Natural soap","Microfiber cloth","Suede eraser"],
    "lint-removers": ["Reusable adhesive","ABS handle","Stainless steel edge"],
    "drying-racks": ["Stainless steel","Powder-coated steel","Folding mechanism"],
    "travel-kits": ["Silicone","BPA-free plastic","Compact design"],
  };
  const specMap = {
    "sweater-defuzzers": { "Power Source": "Battery / Manual", "Blade Type": "Stainless Steel", "Safety": "Built-in guard" },
    "folding-boards": { "Material": "Polypropylene", "Fold Size": "Standard", "Dishwasher Safe": "Yes" },
    "sorting-bags": { "Capacity": "2-4 sections", "Material": "Polyester", "Collapsible": "Yes" },
    "wash-bags": { "Mesh Size": "Fine", "Closure": "Zipper", "Machine Washable": "Yes" },
    "shoe-care": { "Kit Includes": "Brush + Cleaner + Cloth", "Shoe Types": "All", "Scent": "Unscented" },
    "lint-removers": { "Type": "Roller / Brush", "Reusable": "Yes", "Refill Available": "Yes" },
    "drying-racks": { "Drying Space": "Multiple tiers", "Foldable": "Yes", "Weight Capacity": "Up to 30 lbs" },
    "travel-kits": { "Pieces": "3-5", "TSA Friendly": "Yes", "Material": "Silicone / Plastic" },
  };
  for (const p of allProducts) {
    p.materials = materialMap[p.categorySlug] || [];
    p.specs = specMap[p.categorySlug] || {};
  }

  const catData = categories.map(c => ({ slug: c.slug, name: c.name || c.slug, shortName: c.slug, description: "", icon: "Package" }));
  const output = `import type { Product } from "@/lib/types";\n\nexport const allProducts: Product[] = ${JSON.stringify(allProducts, null, 2)};\n\nexport const productsByCategory = (slug: string) => allProducts.filter(p => p.categorySlug === slug);\nexport const productsBySlug = (slug: string) => allProducts.find(p => p.slug === slug);\nexport const featuredProducts = allProducts.slice(0, 4);\nexport const productCategories = ${JSON.stringify(catData, null, 2)};\n`;
  const outPath = path.join(process.cwd(), "lib", "data", "products.ts");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, output);
  console.log(`\nSaved ${allProducts.length} products to lib/data/products.ts`);
}

main().catch(console.error);
