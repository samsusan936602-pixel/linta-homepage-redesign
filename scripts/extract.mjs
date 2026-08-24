import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";
const files = fs.readdirSync(toolDir).filter(f => f.startsWith("tool_fc66"));

const categories = [
  { slug: "sweater-defuzzers", keywords: ["defuzzer","pilling","lint shaver","fabric shaver","sweater comb","fuzz remover","bobble remover","pill remover","fabric defuzzer","depiller"] },
  { slug: "folding-boards", keywords: ["folding board","shirt folder","laundry folder","clothes folder","folding organizer","fold board","folding tool"] },
  { slug: "sorting-bags", keywords: ["sorting hamper","laundry sorter","laundry bag","divided sorter","laundry basket","hamper sorter","pop-up hamper","laundry bin","clothes basket"] },
  { slug: "wash-bags", keywords: ["mesh wash bag","lingerie bag","delicates bag","laundry wash bag","bra bag","hosiery bag","mesh laundry bag","delicate wash","mesh bag"] },
  { slug: "shoe-care", keywords: ["shoe cleaner","sneaker cleaner","shoe brush","shoe care kit","sneaker wash","shoe cleaning","suede brush","leather cleaner","shoe whitener","shoe wash"] },
  { slug: "lint-removers", keywords: ["lint roller","pet hair remover","lint remover","fabric hair remover","reusable lint","hair catcher","pet hair brush","fur remover","lint brush"] },
  { slug: "drying-racks", keywords: ["drying rack","clothes drying","airer","clothesline","drying stand","hanging dryer","foldable drying","rack drying","wall mounted drying"] },
  { slug: "travel-kits", keywords: ["travel laundry","portable wash","travel detergent","laundry travel","travel wash kit","mini laundry","travel clothesline","laundry pods travel","travel stain","travel kit"] },
];

const catCounts = {};
const allProducts = [];
const usedImages = new Set();
const usedSlugs = new Set();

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

// Read each file and try to extract JSON
for (const f of files) {
  const filePath = path.join(toolDir, f);
  const content = fs.readFileSync(filePath, "utf8");
  
  // Find the JSON in the content - it should contain {"products":[...]}
  // The webfetch output may have markdown wrapper
  let jsonStr = content;
  
  // Try to find JSON start
  const jsonStart = jsonStr.indexOf('{"products"');
  if (jsonStart === -1) {
    console.log(`${f}: No products JSON found`);
    continue;
  }
  jsonStr = jsonStr.substring(jsonStart);
  
  // Try to parse - may fail due to truncation
  // Try to fix truncated JSON by finding last complete product
  let products = [];
  try {
    const data = JSON.parse(jsonStr);
    products = data.products || [];
  } catch (e) {
    // Try to extract partial JSON - find all complete product objects
    console.log(`${f}: JSON parse failed, trying partial extraction...`);
    
    // Find all complete title/image/price patterns
    const productRegex = /"id":\s*(\d+)[^}]*?"title":\s*"([^"]+)"[^}]*?"handle":\s*"([^"]+)"/g;
    let match;
    let partialCount = 0;
    while ((match = productRegex.exec(jsonStr)) !== null) {
      partialCount++;
    }
    console.log(`  Found ${partialCount} partial product patterns`);
    
    // Try to reconstruct products from regex
    const imgRegex = /"src":\s*"(https:\/\/[^"]+)"/g;
    const priceRegex = /"price":\s*"([^"]+)"/g;
    
    // Better approach: find all complete product blocks
    // A product block starts with {"id" and ends with } before next {"id"
    const blocks = jsonStr.split(/(?=\{"id":\d+)/);
    for (const block of blocks) {
      try {
        // Try to parse as individual product
        let cleaned = block.trim();
        if (!cleaned.startsWith("{")) continue;
        if (!cleaned.endsWith("}")) cleaned = cleaned + "}";
        if (!cleaned.endsWith("}}")) cleaned = cleaned.replace(/}$/, "}}");
        
        const idMatch = cleaned.match(/"id":\s*(\d+)/);
        const titleMatch = cleaned.match(/"title":\s*"([^"]+)"/);
        const handleMatch = cleaned.match(/"handle":\s*"([^"]+)"/);
        const typeMatch = cleaned.match(/"product_type":\s*"([^"]*)"/);
        const priceMatch = cleaned.match(/"price":\s*"([^"]+)"/);
        
        if (titleMatch && handleMatch) {
          const imgs = [];
          const imgMatches = [...cleaned.matchAll(/"src":\s*"(https:\/\/[^"]+)"/g)];
          for (const im of imgMatches) imgs.push(im[1]);
          
          const tagsMatch = cleaned.match(/"tags":\s*"([^"]*)"/);
          const tags = tagsMatch ? tagsMatch[1].split(",").map(t => t.trim()) : [];
          
          const raw = {
            id: idMatch ? idMatch[1] : Math.random().toString(),
            title: titleMatch[1],
            handle: handleMatch[1],
            product_type: typeMatch ? typeMatch[1] : "",
            tags,
            images: imgs.map(src => ({ src })),
            variants: [{ id: "1", title: "One Size", price: priceMatch ? priceMatch[1] : "9.99", available: true }],
            body_html: "",
          };
          
          const processed = processProduct(raw, f);
          if (processed) {
            allProducts.push(processed);
          }
        }
      } catch (e2) {
        // skip
      }
    }
    continue;
  }
  
  console.log(`${f}: ${products.length} products parsed`);
  for (const raw of products) {
    const processed = processProduct(raw, f);
    if (processed) allProducts.push(processed);
  }
}

console.log(`\nTotal extracted: ${allProducts.length}`);
console.log("\n=== Summary ===");
for (const cat of categories) console.log(`${cat.slug}: ${catCounts[cat.slug] || 0}`);
