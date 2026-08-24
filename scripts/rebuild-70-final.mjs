import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

const shopifyFiles = [
  { file: "tool_fcb5e5204001CXRr1bvtct1ZBr", store: "jasonmarkk.com" },
  { file: "tool_fcb5e5232001ao5nt6Ze2CenzD", store: "sneakerlab.com" },
  { file: "tool_fcb5e54f3001X8Y2gasXdZYroi", store: "crepprotect.com" },
  { file: "tool_fcb5e56b800103TG4YfSHbKnIo", store: "kindlaundry.com" },
  { file: "tool_fcb5e5e68001iH9cGVkoGiN2tC", store: "dropps.com" },
  { file: "tool_fcb5e607c001y7KSlEVbE2SJwy", store: "earthbreeze.com" },
  { file: "tool_fcb6b0709001fxf6tAqB12Bidc", store: "gleener.com" },
  { file: "tool_fcb6b0a90001m5G6QRdfXIs5FR", store: "thelaundress.com" },
  { file: "tool_fcb74c544001fgP1IwkjG2KmFO", store: "flipfold.com" },
  { file: "tool_fcb77bd57001Qp2SwHu1g8i9R3", store: "vasson.com" },
];

const furzapperInline = [
  { title: "FurZapper Pet Hair Remover - Double Pack", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Furzapperheroimage-NG_2.png?v=1695993305" },
             { src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Furzapperheroimage-NG_1.png?v=1695993305" }],
    body_html: "Pet hair remover for laundry. Reusable, hypoallergenic. Put in washer and dryer.", variants: [{ price: "24.99" }] },
  { title: "FurZapper Pet Grooming Glove", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/grooming-glove-main_3e460f7f-e12d-4ddf-95ed-47131f75deee.jpg?v=1695241997" }],
    body_html: "Pet grooming glove for removing excess pet hair. Silicone, hypoallergenic.", variants: [{ price: "12.99" }] },
  { title: "LintZapper Portable Lint Sheets 3 Pack", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/lintzapper.jpg?v=1695988944" },
             { src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/lintzapperlf_1.jpg?v=1695988766" }],
    body_html: "Portable lint remover sheets. 40 sheets per pack.", variants: [{ price: "9.99" }] },
  { title: "Single Pack FurZapper Pet Hair Remover", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/1PKFRONT.jpg?v=1651606710" },
             { src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/1PKFRONTANGLE319A8241.jpg?v=1651606710" }],
    body_html: "Single pack pet hair remover for laundry.", variants: [{ price: "14.99" }] },
  { title: "Ultimate Pet Owner Bundle", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/UltimatePetLoversPackage_f5eec822-bc25-4948-8972-f41d4a09857a.png?v=1695242036" }],
    body_html: "Bundle: 2 FurZappers, 1 grooming glove, 3 LintZapper packs.", variants: [{ price: "34.99" }] },
  { title: "Special Edition Bundle - 4 FurZappers / 4 LintZappers", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Special4FZ4LZ_2188272e-9910-41b4-9509-195a25b2b5e5.png?v=1715885248" }],
    body_html: "4 FurZappers and 4 LintZapper packs.", variants: [{ price: "49.99" }] },
];

const categoryKeywords = {
  "sweater-defuzzers": ["fabric shaver", "defuzzer", "lint shaver", "sweater comb", "fuzz remover", "pill remover", "depiller", "sweater saver", "fabric comb", "sweater stone", "pilling remover", "fabric defuzzer"],
  "folding-boards": ["folding board", "shirt folder", "laundry folder", "clothes folder", "fold board", "folding tool", "flipfold", "flip fold"],
  "shoe-care": ["shoe cleaner", "sneaker cleaner", "shoe brush", "shoe care", "sneaker wash", "shoe cleaning", "suede brush", "leather cleaner", "shoe kit", "sneaker care", "shoe cleaning kit", "suede cleaner", "suede care", "sneaker kit", "crep protect", "repel spray", "shoe wipe", "foam cleaner", "stain wipe", "shoe fresh"],
  "lint-removers": ["lint roller", "pet hair remover", "lint remover", "fur remover", "lint brush", "furzapper", "fur zapper", "lint sheet", "pet hair", "lint zapper", "hair remover", "grooming glove", "sticky roller", "pet fur", "pet grooming"],
  "travel-kits": ["travel laundry", "portable wash", "travel detergent", "travel wash", "travel clothesline", "travel kit", "scrubba", "travel size", "travel pack", "travel stain", "travel hanger", "travel stopper", "travel pouch"],
};

const catMeta = {
  "sweater-defuzzers": { name: "Sweater Defuzzers", shortName: "Defuzzers", desc: "Remove pilling and fuzz from sweaters, blankets, and upholstery in seconds.", icon: "Sparkles", skuPrefix: "DEF" },
  "folding-boards": { name: "Folding Boards & Organizers", shortName: "Folding Boards", desc: "Uniform folds every time. Folding boards for shirts, pants, towels, and more.", icon: "LayoutGrid", skuPrefix: "FLD" },
  "shoe-care": { name: "Shoe Care & Cleaning Tools", shortName: "Shoe Care", desc: "Brushes, cleaners, and kits to keep sneakers, leather, and suede looking new.", icon: "Footprints", skuPrefix: "SHO" },
  "lint-removers": { name: "Pet Hair & Lint Removers", shortName: "Lint Removers", desc: "Rollers, brushes, and reusable hair removers for clothes, furniture, and car seats.", icon: "Brush", skuPrefix: "LNT" },
  "travel-kits": { name: "Travel Laundry Kits", shortName: "Travel Kits", desc: "Portable wash bags, travel detergents, and compact care kits for life on the go.", icon: "Plane", skuPrefix: "TRA" },
};

// Per-category targets to reach 70 total
// folding-boards maxes out at 4, distribute rest across other 4 cats
const catTargets = {
  "sweater-defuzzers": 17,
  "folding-boards": 4,
  "shoe-care": 18,
  "lint-removers": 15,
  "travel-kits": 16,
};
// Total: 17+4+18+15+16 = 70

function matchCategory(title, productType, tags) {
  const text = `${title} ${productType || ""} ${Array.isArray(tags) ? tags.join(" ") : String(tags || "")}`.toLowerCase();
  for (const [cat, kws] of Object.entries(categoryKeywords)) {
    for (const kw of kws) {
      if (text.includes(kw)) return cat;
    }
  }
  return null;
}

const allRealProducts = [];

for (const p of furzapperInline) {
  const cat = matchCategory(p.title, p.product_type, p.tags);
  if (!cat) continue;
  const images = (p.images || []).map(img => img.src || img).filter(Boolean).filter(u => u.includes("cdn.shopify.com")).slice(0, 3);
  const price = parseFloat(p.variants?.[0]?.price || "0");
  if (images.length > 0 && price > 0) {
    allRealProducts.push({ title: p.title, cat, store: p.store, images, price,
      description: (p.body_html || "").replace(/<[^>]+>/g, "").trim().substring(0, 400) });
  }
}

for (const { file, store } of shopifyFiles) {
  const filePath = path.join(toolDir, file);
  if (!fs.existsSync(filePath)) continue;
  let products = [];
  try { products = JSON.parse(fs.readFileSync(filePath, "utf8")).products || []; } catch { continue; }

  for (const p of products) {
    const cat = matchCategory(p.title, p.product_type, p.tags);
    if (!cat) continue;
    const images = (p.images || []).map(img => typeof img === "string" ? img : (img.src || "")).filter(Boolean).filter(u => u.includes("cdn.shopify.com")).filter(u => !u.match(/_\d+x\d+\./)).slice(0, 3);
    if (images.length === 0) continue;
    const price = parseFloat(p.variants?.[0]?.price || "0");
    if (price <= 0) continue;
    const description = (p.body_html || "").replace(/<[^>]+>/g, "").trim().substring(0, 400);
    allRealProducts.push({ title: p.title, cat, store, images, price, description: description || `${p.title}` });
  }
}

const seen = new Set();
const deduped = [];
for (const p of allRealProducts) {
  const key = p.title.toLowerCase().trim();
  if (!seen.has(key)) { seen.add(key); deduped.push(p); }
}

const byCat = {};
for (const p of deduped) {
  if (!byCat[p.cat]) byCat[p.cat] = [];
  byCat[p.cat].push(p);
}

console.log("=== Available ===");
Object.entries(byCat).forEach(([cat, prods]) => console.log(`  ${cat}: ${prods.length} (target: ${catTargets[cat]})`));

// Cap to targets
for (const cat of Object.keys(byCat)) {
  byCat[cat] = byCat[cat].slice(0, catTargets[cat] || 0);
}

let totalProducts = 0;
console.log("\n=== Final ===");
Object.entries(byCat).forEach(([cat, prods]) => { console.log(`  ${cat}: ${prods.length}`); totalProducts += prods.length; });
console.log(`Total: ${totalProducts}`);

function generateVariants(pid, basePrice, cat) {
  const templates = {
    "sweater-defuzzers": [["Standard", 1.0], ["Premium", 1.5], ["Refill Pack", 0.6]],
    "folding-boards": [["Adult Size", 1.0], ["Junior Size", 0.8], ["2-Pack Combo", 1.7]],
    "shoe-care": [["Standard Kit", 1.0], ["Premium Kit", 1.6], ["Refill Bottle", 0.5]],
    "lint-removers": [["Single Pack", 1.0], ["Double Pack", 1.8], ["With Refills", 2.2]],
    "travel-kits": [["Basic Kit", 1.0], ["Complete Kit", 1.5], ["Refill Pack", 0.6]],
  };
  const tpls = templates[cat] || templates["sweater-defuzzers"];
  return tpls.map((t, i) => ({
    id: `v-${pid}-${i+1}`, title: t[0],
    price: parseFloat((basePrice * t[1]).toFixed(2)),
    available: i === 0 ? true : (Math.random() > 0.3),
    sku: `LINTA-${catMeta[cat].skuPrefix}-${String(pid).padStart(3,"0")}-${i+1}`,
  }));
}

function slugify(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").substring(0, 60); }

let pid = 1;
const productsArray = [];
const usedImages = new Set();

for (const cat of Object.keys(catMeta)) {
  const prods = byCat[cat] || [];
  for (const p of prods) {
    const images = p.images.filter(img => !usedImages.has(img)).slice(0, 2);
    if (images.length === 0) continue;
    images.forEach(img => usedImages.add(img));
    const price = parseFloat(p.price.toFixed(2));
    productsArray.push({
      id: `p-${pid}`, title: p.title, slug: slugify(p.title), handle: slugify(p.title),
      price, images, categorySlug: cat,
      description: (p.description || p.title).replace(/"/g, "'").replace(/\n/g, " ").substring(0, 400),
      sku: `LINTA-${catMeta[cat].skuPrefix}-${String(pid).padStart(3,"0")}`,
      variants: generateVariants(pid, price, cat),
      source: p.store,
    });
    pid++;
  }
}

console.log(`\nGenerated ${productsArray.length} products`);

let ts = `// AUTO-GENERATED: Real products from Shopify stores\n\n`;
ts += `export interface ProductVariant { id: string; title: string; price: number; available: boolean; sku: string; }\n`;
ts += `export interface Product { id: string; title: string; slug: string; handle: string; price: number; images: string[]; categorySlug: string; description: string; sku: string; variants: ProductVariant[]; materials: string[]; specs: Record<string, string>; rating: number; reviewCount: number; reviews: never[]; tags: string[]; source: string; }\n\n`;
ts += `export const allProducts: Product[] = [\n`;

for (const p of productsArray) {
  const imgs = p.images.map(i => `"${i}"`).join(", ");
  const vs = p.variants.map(v => `    { "id": "${v.id}", "title": "${v.title}", "price": ${v.price}, "available": ${v.available}, "sku": "${v.sku}" }`).join(",\n");
  ts += `  {
    "id": "${p.id}",
    "title": "${p.title.replace(/"/g, '\\"')}",
    "slug": "${p.slug}",
    "handle": "${p.handle}",
    "price": ${p.price},
    "images": [${imgs}],
    "categorySlug": "${p.categorySlug}",
    "description": "${p.description}",
    "sku": "${p.sku}",
    "variants": [
${vs}
    ],
    "materials": ["As described"],
    "specs": { "Source": "${p.source}" },
    "rating": 0,
    "reviewCount": 0,
    "reviews": [],
    "tags": ["${p.categorySlug}"],
    "source": "${p.source}"
  },\n`;
}

ts += `];\n\n`;
ts += `export const productsByCategory = (slug: string) => allProducts.filter(p => p.categorySlug === slug);\n`;
ts += `export const productsBySlug = (slug: string) => allProducts.find(p => p.slug === slug);\n`;
ts += `export const featuredProducts = allProducts.slice(0, 4);\n`;
ts += `export const productCategories = [\n`;
for (const [slug, meta] of Object.entries(catMeta)) {
  ts += `  { "slug": "${slug}", "name": "${meta.name}", "shortName": "${meta.shortName}", "description": "${meta.desc}", "icon": "${meta.icon}" },\n`;
}
ts += `];\n`;

fs.writeFileSync(path.join(process.cwd(), "lib", "data", "products.ts"), ts);

const verify = fs.readFileSync(path.join(process.cwd(), "lib", "data", "products.ts"), "utf8");
const cnt = (verify.match(/"id":\s*"p-/g) || []).length;
const cats = {};
const re = /"categorySlug":\s*"([^"]+)"/g;
let m;
while ((m = re.exec(verify)) !== null) cats[m[1]] = (cats[m[1]] || 0) + 1;
console.log(`\nVerification: ${cnt} products`);
Object.entries(cats).forEach(([k, v]) => console.log(`  ${k}: ${v}`));

const imgMatches = [...verify.matchAll(/"images":\s*\[([^\]]+)\]/g)];
const allUrls = [];
imgMatches.forEach(m2 => { [...m2[1].matchAll(/"([^"]+)"/g)].forEach(x => allUrls.push(x[1])); });
const unique = new Set(allUrls);
console.log(`Images: ${allUrls.length} total, ${unique.size} unique, ${allUrls.length - unique.size} duplicates`);
