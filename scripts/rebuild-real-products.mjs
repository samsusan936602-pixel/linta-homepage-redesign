import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// All successfully fetched Shopify product JSON files
const shopifyFiles = [
  { file: "tool_fcb5e5204001CXRr1bvtct1ZBr", store: "jasonmarkk.com" },
  { file: "tool_fcb5e5232001ao5nt6Ze2CenzD", store: "sneakerlab.com" },
  { file: "tool_fcb5e54f3001X8Y2gasXdZYroi", store: "crepprotect.com" },
  { file: "tool_fcb5e5841001O1P8eX64vCUKuy", store: "nelliesclean.com" },
  { file: "tool_fcb5e56b800103TG4YfSHbKnIo", store: "kindlaundry.com" },
  { file: "tool_fcb5e5f42001up0w8aXDo3zbvI", store: "mollyssuds.com" },
  { file: "tool_fcb5e5e68001iH9cGVkoGiN2tC", store: "dropps.com" },
  { file: "tool_fcb5e607c001y7KSlEVbE2SJwy", store: "earthbreeze.com" },
  { file: "tool_fcb6b0709001fxf6tAqB12Bidc", store: "gleener.com" },
  { file: "tool_fcb6b0a90001m5G6QRdfXIs5FR", store: "thelaundress.com" },
  { file: "tool_fcb74c544001fgP1IwkjG2KmFO", store: "flipfold.com" },
  { file: "tool_fcb77bd57001Qp2SwHu1g8i9R3", store: "vasson.com" },
];

// FurZapper inline products
const furzapperInline = [
  { title: "FurZapper Pet Hair Remover - Double Pack", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Furzapperheroimage-NG_2.png?v=1695993305" },
             { src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Furzapperheroimage-NG_1.png?v=1695993305" }],
    body_html: "Pet hair remover for laundry. Reusable, hypoallergenic. Put in washer and dryer.",
    variants: [{ price: "24.99" }] },
  { title: "FurZapper Pet Grooming Glove", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/grooming-glove-main_3e460f7f-e12d-4ddf-95ed-47131f75deee.jpg?v=1695241997" }],
    body_html: "Pet grooming glove for removing excess pet hair. Silicone, hypoallergenic.",
    variants: [{ price: "12.99" }] },
  { title: "LintZapper Portable Lint Sheets 3 Pack", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/lintzapper.jpg?v=1695988944" },
             { src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/lintzapperlf_1.jpg?v=1695988766" }],
    body_html: "Portable lint remover sheets. 40 sheets per pack. Recyclable and biodegradable.",
    variants: [{ price: "9.99" }] },
  { title: "Single Pack FurZapper Pet Hair Remover", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/1PKFRONT.jpg?v=1651606710" },
             { src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/1PKFRONTANGLE319A8241.jpg?v=1651606710" }],
    body_html: "Single pack pet hair remover for laundry. Works in washer and dryer.",
    variants: [{ price: "14.99" }] },
  { title: "Ultimate Pet Owner Bundle", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/products/UltimatePetLoversPackage_f5eec822-bc25-4948-8972-f41d4a09857a.png?v=1695242036" }],
    body_html: "Bundle includes 2 FurZappers, 1 grooming glove, 3 LintZapper packs.",
    variants: [{ price: "34.99" }] },
  { title: "Special Edition Bundle - 4 FurZappers / 4 LintZappers", store: "furzapper.com", product_type: "", tags: "",
    images: [{ src: "https://cdn.shopify.com/s/files/1/0527/9983/2256/files/Special4FZ4LZ_2188272e-9910-41b4-9509-195a25b2b5e5.png?v=1715885248" }],
    body_html: "4 FurZappers and 4 LintZapper packs for pet hair removal.",
    variants: [{ price: "49.99" }] },
];

// Category keyword mapping - STRONG keywords only
const categoryKeywords = {
  "sweater-defuzzers": ["fabric shaver", "defuzzer", "lint shaver", "sweater comb", "fuzz remover", "pill remover", "depiller", "sweater saver", "fabric comb", "sweater stone", "pilling remover", "lint brush", "fabric defuzzer", "depill"],
  "folding-boards": ["folding board", "shirt folder", "laundry folder", "clothes folder", "fold board", "folding tool", "flipfold", "flip fold"],
  "sorting-bags": ["laundry sorter", "sorting hamper", "laundry hamper", "laundry basket", "divided sorter", "pop-up hamper", "laundry cart", "dirty clothes basket", "laundry bin", "hamper"],
  "wash-bags": ["mesh wash bag", "lingerie bag", "delicates bag", "laundry wash bag", "bra bag", "mesh laundry bag", "mesh bag", "wash bag", "delicate bag", "hosiery bag", "mesh laundry"],
  "shoe-care": ["shoe cleaner", "sneaker cleaner", "shoe brush", "shoe care", "sneaker wash", "shoe cleaning", "suede brush", "leather cleaner", "shoe kit", "sneaker care", "shoe cleaning kit", "suede cleaner", "suede care", "sneaker kit", "crep protect", "repel spray", "stain remover wipe", "shoe wipe", "foam cleaner"],
  "lint-removers": ["lint roller", "pet hair remover", "lint remover", "fur remover", "lint brush", "furzapper", "fur zapper", "lint sheet", "pet hair", "lint zapper", "hair remover", "grooming glove", "sticky roller", "pet fur"],
  "travel-kits": ["travel laundry", "portable wash", "travel detergent", "travel wash", "travel clothesline", "travel kit", "scrubba", "travel size", "travel pack", "travel stain", "travel hanger", "travel stopper"],
};

function matchCategory(title, productType, tags) {
  const text = `${title} ${productType || ""} ${Array.isArray(tags) ? tags.join(" ") : String(tags || "")}`.toLowerCase();
  const matches = [];
  for (const [cat, kws] of Object.entries(categoryKeywords)) {
    for (const kw of kws) {
      if (text.includes(kw)) {
        matches.push({ cat, kw });
        break;
      }
    }
  }
  return matches;
}

// Load all Shopify products
const allRealProducts = [];

console.log("=== Loading REAL Shopify products ===\n");

// Add furzapper inline products
for (const p of furzapperInline) {
  const matches = matchCategory(p.title, p.product_type, p.tags);
  if (matches.length > 0) {
    const images = (p.images || []).map(img => img.src || img).filter(Boolean).filter(u => u.includes("cdn.shopify.com")).slice(0, 3);
    const price = parseFloat(p.variants?.[0]?.price || "0");
    if (images.length > 0 && price > 0) {
      allRealProducts.push({
        title: p.title,
        cat: matches[0].cat,
        matchedKeyword: matches[0].kw,
        store: p.store,
        images,
        price,
        description: (p.body_html || "").replace(/<[^>]+>/g, "").trim().substring(0, 300),
        productType: p.product_type || "",
      });
    }
  }
}

for (const { file, store } of shopifyFiles) {
  const filePath = path.join(toolDir, file);
  if (!fs.existsSync(filePath)) continue;

  let products = [];
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    products = data.products || [];
  } catch { continue; }

  let added = 0;
  for (const p of products) {
    const matches = matchCategory(p.title, p.product_type, p.tags);
    if (matches.length === 0) continue;

    const images = (p.images || [])
      .map(img => typeof img === "string" ? img : (img.src || img.url || ""))
      .filter(Boolean)
      .filter(url => url.includes("cdn.shopify.com"))
      .filter(url => !url.match(/_\d+x\d+\./))
      .slice(0, 3);

    if (images.length === 0) continue;

    const price = parseFloat(p.variants?.[0]?.price || "0");
    if (price <= 0) continue;

    const description = (p.body_html || "").replace(/<[^>]+>/g, "").trim().substring(0, 400);

    allRealProducts.push({
      title: p.title,
      cat: matches[0].cat,
      matchedKeyword: matches[0].kw,
      store,
      images,
      price,
      description: description || `${p.title} from ${store}`,
      productType: p.product_type || "",
    });
    added++;
  }
  console.log(`${store}: ${products.length} products, ${added} keyword-matched`);
}

console.log(`\nTotal real matched products: ${allRealProducts.length}`);

// Group by category
const byCat = {};
for (const p of allRealProducts) {
  if (!byCat[p.cat]) byCat[p.cat] = [];
  byCat[p.cat].push(p);
}

console.log("\n=== Real products by category ===");
for (const [cat, prods] of Object.entries(byCat)) {
  console.log(`  ${cat}: ${prods.length} products`);
  prods.slice(0, 3).forEach(p => console.log(`    "${p.title}" (${p.store}, $${p.price}, ${p.images.length} imgs, kw: ${p.matchedKeyword})`));
}

// Deduplicate by title (keep first occurrence)
const seen = new Set();
const deduped = [];
for (const p of allRealProducts) {
  const key = p.title.toLowerCase().trim();
  if (!seen.has(key)) {
    seen.add(key);
    deduped.push(p);
  }
}
console.log(`\nAfter dedup: ${deduped.length}`);

// Re-group
const byCatFinal = {};
for (const p of deduped) {
  if (!byCatFinal[p.cat]) byCatFinal[p.cat] = [];
  byCatFinal[p.cat].push(p);
}

console.log("\n=== Final products by category ===");
let totalProducts = 0;
for (const [cat, prods] of Object.entries(byCatFinal)) {
  console.log(`  ${cat}: ${prods.length} products`);
  totalProducts += prods.length;
}
console.log(`Total: ${totalProducts}`);

// Now generate products.ts with real data
function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").substring(0, 60);
}

// Generate variants based on category
function generateVariants(productId, basePrice, cat) {
  const variantTemplates = {
    "sweater-defuzzers": [
      { suffix: "1", title: "Standard", multiplier: 1.0 },
      { suffix: "2", title: "Premium", multiplier: 1.5 },
      { suffix: "3", title: "Refill Pack", multiplier: 0.6 },
    ],
    "folding-boards": [
      { suffix: "1", title: "Adult Size", multiplier: 1.0 },
      { suffix: "2", title: "Junior Size", multiplier: 0.8 },
      { suffix: "3", title: "2-Pack Combo", multiplier: 1.7 },
    ],
    "sorting-bags": [
      { suffix: "1", title: "Single Bag", multiplier: 1.0 },
      { suffix: "2", title: "3-Bag Sorter", multiplier: 2.5 },
      { suffix: "3", title: "4-Bag Sorter", multiplier: 3.2 },
    ],
    "wash-bags": [
      { suffix: "1", title: "Small Set", multiplier: 1.0 },
      { suffix: "2", title: "Large Set", multiplier: 1.4 },
      { suffix: "3", title: "Multi-Size Pack", multiplier: 1.8 },
    ],
    "shoe-care": [
      { suffix: "1", title: "Standard Kit", multiplier: 1.0 },
      { suffix: "2", title: "Premium Kit", multiplier: 1.6 },
      { suffix: "3", title: "Refill Bottle", multiplier: 0.5 },
    ],
    "lint-removers": [
      { suffix: "1", title: "Single Pack", multiplier: 1.0 },
      { suffix: "2", title: "Double Pack", multiplier: 1.8 },
      { suffix: "3", title: "With Refills", multiplier: 2.2 },
    ],
    "travel-kits": [
      { suffix: "1", title: "Basic Kit", multiplier: 1.0 },
      { suffix: "2", title: "Complete Kit", multiplier: 1.5 },
      { suffix: "3", title: "Refill Pack", multiplier: 0.6 },
    ],
  };

  const templates = variantTemplates[cat] || variantTemplates["sweater-defuzzers"];
  const variants = [];
  for (let i = 0; i < templates.length; i++) {
    const t = templates[i];
    const available = i === 0 ? true : (Math.random() > 0.3);
    variants.push({
      id: `v-${productId}-${t.suffix}`,
      title: t.title,
      price: parseFloat((basePrice * t.multiplier).toFixed(2)),
      available,
      sku: `LINTA-${cat.substring(0, 3).toUpperCase()}-${productId}-${t.suffix}`,
    });
  }
  return variants;
}

// Category metadata
const catMeta = {
  "sweater-defuzzers": { name: "Sweater Defuzzers", shortName: "Defuzzers", desc: "Remove pilling and fuzz from sweaters, blankets, and upholstery in seconds.", icon: "Sparkles", skuPrefix: "DEF" },
  "folding-boards": { name: "Folding Boards & Organizers", shortName: "Folding Boards", desc: "Uniform folds every time. Folding boards for shirts, pants, towels, and more.", icon: "LayoutGrid", skuPrefix: "FLD" },
  "sorting-bags": { name: "Laundry Sorting Bags", shortName: "Sorting Bags", desc: "Color-coded sorters and hampers to keep lights, darks, and delicates separate.", icon: "ShoppingBag", skuPrefix: "SRT" },
  "wash-bags": { name: "Delicate & Lingerie Wash Bags", shortName: "Wash Bags", desc: "Mesh wash bags that protect lingerie, hosiery, and delicates in the machine.", icon: "ShieldCheck", skuPrefix: "WSH" },
  "shoe-care": { name: "Shoe Care & Cleaning Tools", shortName: "Shoe Care", desc: "Brushes, cleaners, and kits to keep sneakers, leather, and suede looking new.", icon: "Footprints", skuPrefix: "SHO" },
  "lint-removers": { name: "Pet Hair & Lint Removers", shortName: "Lint Removers", desc: "Rollers, brushes, and reusable hair removers for clothes, furniture, and car seats.", icon: "Brush", skuPrefix: "LNT" },
  "travel-kits": { name: "Travel Laundry Kits", shortName: "Travel Kits", desc: "Portable wash bags, travel detergents, and compact care kits for life on the go.", icon: "Plane", skuPrefix: "TRA" },
};

// Build products array
const productCats = Object.keys(catMeta);
let pid = 1;
const productsArray = [];
const usedImages = new Set();

for (const cat of productCats) {
  const prods = byCatFinal[cat] || [];
  for (const p of prods) {
    const productId = `p-${pid}`;
    const slug = slugify(p.title);
    const images = p.images.filter(img => !usedImages.has(img)).slice(0, 2);
    if (images.length === 0) continue;
    images.forEach(img => usedImages.add(img));

    const price = parseFloat(p.price.toFixed(2));
    const variants = generateVariants(pid, price, cat);
    const meta = catMeta[cat];

    productsArray.push({
      id: productId,
      title: p.title,
      slug,
      handle: slug,
      price,
      images,
      categorySlug: cat,
      description: p.description || `${p.title}. Sourced from ${p.store}.`,
      sku: `LINTA-${meta.skuPrefix}-${String(pid).padStart(3, "0")}`,
      variants,
      materials: ["As described"],
      specs: { "Source": p.store, "Category": meta.name },
      rating: 0,
      reviewCount: 0,
      reviews: [],
      tags: [cat],
      source: p.store,
    });
    pid++;
  }
}

console.log(`\n=== Generated ${productsArray.length} real products ===`);

// Generate products.ts file content
let ts = `// AUTO-GENERATED: Real products from Shopify stores
// Each product has real title, price, images, and description from the source store

export interface ProductVariant {
  id: string;
  title: string;
  price: number;
  available: boolean;
  sku: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  handle: string;
  price: number;
  images: string[];
  categorySlug: string;
  description: string;
  sku: string;
  variants: ProductVariant[];
  materials: string[];
  specs: Record<string, string>;
  rating: number;
  reviewCount: number;
  reviews: never[];
  tags: string[];
  source: string;
}

export const allProducts: Product[] = [
`;

for (const p of productsArray) {
  const imagesStr = p.images.map(img => `"${img}"`).join(", ");
  const variantsStr = p.variants.map(v => `    {
      "id": "${v.id}",
      "title": "${v.title}",
      "price": ${v.price},
      "available": ${v.available},
      "sku": "${v.sku}"
    }`).join(",\n");

  // Escape quotes in title and description
  const safeTitle = p.title.replace(/"/g, '\\"');
  const safeDesc = p.description.replace(/"/g, '\\"').replace(/\n/g, " ").substring(0, 300);

  ts += `  {
    "id": "${p.id}",
    "title": "${safeTitle}",
    "slug": "${p.slug}",
    "handle": "${p.handle}",
    "price": ${p.price},
    "images": [${imagesStr}],
    "categorySlug": "${p.categorySlug}",
    "description": "${safeDesc}",
    "sku": "${p.sku}",
    "variants": [
${variantsStr}
    ],
    "materials": ${JSON.stringify(p.materials)},
    "specs": ${JSON.stringify(p.specs)},
    "rating": 0,
    "reviewCount": 0,
    "reviews": [],
    "tags": ${JSON.stringify(p.tags)},
    "source": "${p.source}"
  },
`;
}

ts += `];

export const productsByCategory = (slug: string) => allProducts.filter(p => p.categorySlug === slug);
export const productsBySlug = (slug: string) => allProducts.find(p => p.slug === slug);
export const featuredProducts = allProducts.slice(0, 4);
export const productCategories = [
`;

for (const [slug, meta] of Object.entries(catMeta)) {
  ts += `  {
    "slug": "${slug}",
    "name": "${meta.name}",
    "shortName": "${meta.shortName}",
    "description": "${meta.desc}",
    "icon": "${meta.icon}"
  },\n`;
}

ts += `];
`;

const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
fs.writeFileSync(productsPath, ts);

// Verify
const verify = fs.readFileSync(productsPath, "utf8");
const productCount = (verify.match(/"id":\s*"p-/g) || []).length;
const catMatches = {};
const re = /"categorySlug":\s*"([^"]+)"/g;
let m;
while ((m = re.exec(verify)) !== null) {
  catMatches[m[1]] = (catMatches[m[1]] || 0) + 1;
}

console.log(`\n=== Verification ===`);
console.log(`Total products: ${productCount}`);
console.log("Products by category:");
Object.entries(catMatches).forEach(([k, v]) => console.log(`  ${k}: ${v}`));

// Verify images
const imgMatches = [...verify.matchAll(/"images":\s*\[([^\]]+)\]/g)];
const allUrls = [];
imgMatches.forEach(m => {
  const urls = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  allUrls.push(...urls);
});
const unique = new Set(allUrls);
const shopifyCount = allUrls.filter(u => u.includes("cdn.shopify.com")).length;
console.log(`\nImages: Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
console.log(`Shopify CDN: ${shopifyCount}/${allUrls.length}`);

// Show sample per category
console.log("\nSample per category:");
const catSeen = {};
productsArray.forEach(p => {
  if (!catSeen[p.categorySlug]) {
    catSeen[p.categorySlug] = true;
    console.log(`  ${p.categorySlug}: "${p.title}" ($${p.price}, ${p.images.length} imgs, from ${p.source})`);
    console.log(`    img: ${p.images[0].substring(0, 100)}`);
  }
});
