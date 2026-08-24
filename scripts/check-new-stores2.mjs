import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// Check cleanlogic and puracy for relevant products
const newFiles = [
  { file: "tool_fcbc9ec070016m95dHjBoxx7ko", store: "cleanlogic.com" },
  { file: "tool_fcbc9f2e2001LxXvmRcaLBpnZx", store: "puracy.com" },
];

const keywords = [
  "fabric shaver","defuzzer","lint shaver","sweater comb","fuzz remover","pill remover",
  "folding board","shirt folder","laundry folder","flipfold",
  "shoe cleaner","sneaker cleaner","shoe brush","shoe care","suede","leather cleaner","shoe kit",
  "lint roller","pet hair","lint remover","fur remover","lint brush","furzapper","grooming glove",
  "travel laundry","travel detergent","travel wash","travel kit","scrubba","travel size",
];

for (const { file, store } of newFiles) {
  const fp = path.join(toolDir, file);
  if (!fs.existsSync(fp)) { console.log(`${store}: MISSING`); continue; }
  try {
    const data = JSON.parse(fs.readFileSync(fp, "utf8"));
    const products = data.products || [];
    console.log(`\n${store}: ${products.length} products`);
    let matched = 0;
    for (const p of products) {
      const text = `${p.title} ${p.product_type || ""} ${Array.isArray(p.tags) ? p.tags.join(" ") : String(p.tags || "")}`.toLowerCase();
      for (const kw of keywords) {
        if (text.includes(kw)) {
          const imgs = (p.images || []).map(img => typeof img === "string" ? img : (img.src || "")).filter(Boolean).filter(u => u.includes("cdn.shopify.com")).slice(0, 2);
          const price = parseFloat(p.variants?.[0]?.price || "0");
          if (imgs.length > 0 && price > 0) {
            console.log(`  [${kw}] "${p.title}" ($${price}, ${imgs.length} imgs)`);
            matched++;
          }
          break;
        }
      }
    }
    console.log(`  Matched: ${matched}`);
  } catch(e) { console.log(`${store}: parse fail - ${e.message}`); }
}
