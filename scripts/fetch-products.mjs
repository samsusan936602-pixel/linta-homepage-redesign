import https from "https";
import http from "http";
import fs from "fs";
import path from "path";

const DELAY = 2000;

const categories = [
  { slug: "sweater-defuzzers", keywords: ["defuzzer","pilling","lint shaver","fabric shaver","sweater comb","depoiler","fuzz remover","bobble remover","pill remover"], count: 0, products: [] },
  { slug: "folding-boards", keywords: ["folding board","shirt folder","laundry folder","clothes folder","folding organizer","fold board"], count: 0, products: [] },
  { slug: "sorting-bags", keywords: ["sorting hamper","laundry sorter","laundry bag","divided sorter","laundry basket","hamper sorter","pop-up hamper","laundry bin"], count: 0, products: [] },
  { slug: "wash-bags", keywords: ["mesh wash bag","lingerie bag","delicates bag","laundry wash bag","bra bag","hosiery bag","mesh laundry bag","delicate wash"], count: 0, products: [] },
  { slug: "shoe-care", keywords: ["shoe cleaner","sneaker cleaner","shoe brush","shoe care kit","sneaker wash","shoe cleaning","suede brush","leather cleaner","shoe whitener"], count: 0, products: [] },
  { slug: "lint-removers", keywords: ["lint roller","pet hair remover","lint remover","fabric hair remover","reusable lint","hair catcher","pet hair brush","fur remover"], count: 0, products: [] },
  { slug: "drying-racks", keywords: ["drying rack","clothes drying","airer","clothesline","drying stand","hanging dryer","foldable drying","rack drying","wall mounted drying"], count: 0, products: [] },
  { slug: "travel-kits", keywords: ["travel laundry","portable wash","travel detergent","laundry travel","travel wash kit","mini laundry","travel clothesline","laundry pods travel","travel stain"], count: 0, products: [] },
];

const stores = [
  "whinkproducts.com","carbona.com","household-products.com","tide.com","downy.com",
  "woolite.com","shout.com","grabgreen.com","puracy.com","seventhgeneration.com",
  "methodhome.com","mrs-meyers.com","betterlife.com","honest.com","babyganics.com",
  "dapple.com","barkersdozen.com","hangers.com","onlyhangers.com","hangerworld.com",
  "tubularlaundry.com","laundry-supplies.com","webstaurantstore.com","cleanitsupply.com",
  "thecleancube.com","straightrazors.com","barbersupply.com","shoetreemarketplace.com",
  "reshoevn8r.com","crepprotect.com","sneakerlab.com","jasonmarkk.com","pink miracle.com",
  "angelusdirect.com","footwearclean.com","shoesncare.com","socleancares.com","lovingtheproducts.com",
  "modernclean.com","cleaningessential.com","stainmaster.com","gocleanco.com",
  "themediterraneandiet.com","kitchenniche.com","organize-everything.com","shoporganize.com",
  "plasticplace.com","brightroom.com","roomessentials.com","threshold.com","madesmart.com",
  "oxo.com","rubbermaid.com","interdesign.com","mdesign.com","mochithings.com",
  "muji.us","daiso.com","itsoh.com","containerstore.com","ikea.com",
  "delta-technologies.com","whitmor.com","houseworks.com","polder.com","spectrumbrands.com",
  "zoescorner.com","thelaundrybasket.com","basketsandbeyond.com","wickerempire.com",
  "avon.com","melaleuca.com","norwex.biz","enjo.com","ha-rah.com",
  "ecloth.com","skoy.com","twistclean.com","fullcirclehome.com","gdiapers.com",
  "bumkins.com","planetwise.com","kanga-care.com","nickytacon.com","sweetbottomsbaby.com",
  "store.luxurylifestyle.com","care-tex.com","thesleepjudge.com","tuck.com","slumberyard.com",
  "bedbathandbeyond.com","williams-sonoma.com","frontgate.com","garnethill.com","surlatable.com",
];

function fetchURL(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith("https") ? https : http;
    const req = mod.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/json,text/html;q=0.9",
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
      res.on("data", (c) => data += c);
      res.on("end", () => {
        if (res.statusCode !== 200) { reject(new Error(`HTTP ${res.statusCode}`)); return; }
        try { resolve(JSON.parse(data)); }
        catch { reject(new Error("JSON parse failed")); }
      });
    });
    req.on("error", reject);
    req.on("timeout", () => { req.destroy(); reject(new Error("Timeout")); });
  });
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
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
  if (!cat || cat.count >= 30) return null;

  const images = (raw.images || []).map(img => typeof img === "string" ? img : (img.src || img.url || "")).filter(Boolean);
  if (images.length === 0) return null;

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

  return {
    id: String(raw.id || `${source}-${titleToSlug(title)}`),
    title, slug: titleToSlug(title), handle: raw.handle || titleToSlug(title),
    price, compareAtPrice: compareAt && compareAt > price ? compareAt : undefined,
    images, categorySlug: cat.slug,
    description: truncateDescription(raw.body_html || raw.description || raw.body || ""),
    sku: variants[0]?.sku || `LINTA-${cat.slug.substring(0,3).toUpperCase()}-${String(cat.count+1).padStart(3,"0")}`,
    variants, materials: [], specs: {}, rating: 0, reviewCount: 0, reviews: [], tags, source,
  };
}

async function fetchStore(storeDomain) {
  for (let page = 1; page <= 3; page++) {
    const url = `https://${storeDomain}/products.json?limit=250&page=${page}`;
    try {
      const data = await fetchURL(url);
      const products = data.products || [];
      if (products.length === 0) return;
      let added = 0;
      for (const raw of products) {
        const processed = processProduct(raw, storeDomain);
        if (!processed) continue;
        const cat = categories.find(c => c.slug === processed.categorySlug);
        if (!cat || cat.count >= 30) continue;
        const allProducts = categories.flatMap(c => c.products);
        if (allProducts.some(p => p.slug === processed.slug)) continue;
        const allImages = allProducts.flatMap(p => p.images);
        if (processed.images.some(img => allImages.includes(img))) {
          processed.images = processed.images.filter(img => !allImages.includes(img));
          if (processed.images.length === 0) continue;
        }
        cat.products.push(processed);
        cat.count++;
        added++;
      }
      if (added > 0) console.log(`  ${storeDomain} page ${page}: +${added} (running total: ${categories.reduce((s,c)=>s+c.count,0)})`);
      if (products.length < 250) return;
      await sleep(DELAY);
    } catch (err) {
      return;
    }
  }
}

async function main() {
  console.log("Starting product fetch...\n");
  for (const store of stores) {
    const allFull = categories.every(c => c.count >= 25);
    if (allFull) break;
    const needMore = categories.filter(c => c.count < 25).map(c => c.slug);
    console.log(`Fetching: ${store} (need: ${needMore.join(",")})`);
    await fetchStore(store);
    await sleep(DELAY);
  }

  console.log("\n=== Summary ===");
  let total = 0;
  for (const cat of categories) {
    console.log(`${cat.slug}: ${cat.count}`);
    total += cat.count;
  }
  console.log(`Total: ${total}`);

  const allProducts = categories.flatMap(c => c.products);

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

  const output = `import type { Product } from "@/lib/types";\n\nexport const allProducts: Product[] = ${JSON.stringify(allProducts, null, 2)};\n\nexport const productsByCategory = (slug: string) => allProducts.filter(p => p.categorySlug === slug);\nexport const productsBySlug = (slug: string) => allProducts.find(p => p.slug === slug);\nexport const featuredProducts = allProducts.slice(0, 4);\nexport const productCategories = ${JSON.stringify(categories.map(c => ({ slug: c.slug, name: c.name, shortName: c.shortName, description: c.description, icon: c.icon })), null, 2)};\n`;

  const outPath = path.join(process.cwd(), "lib", "data", "products.ts");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, output);
  console.log(`\nSaved ${allProducts.length} products to lib/data/products.ts`);
}

main().catch(console.error);