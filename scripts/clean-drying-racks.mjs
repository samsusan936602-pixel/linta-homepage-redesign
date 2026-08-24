import fs from "fs";
import path from "path";

const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
let content = fs.readFileSync(productsPath, "utf8");

// Remove the drying-racks category entry from productCategories array
// Pattern: { slug:"drying-racks", ... }, within productCategories
content = content.replace(/\{\s*"slug":\s*"drying-racks"[^}]*\}/g, "");

// Clean up any double commas left behind
content = content.replace(/,\s*,/g, ",");
// Clean up leading comma in array
content = content.replace(/\[\s*,/g, "[");
// Clean up trailing comma before ]
content = content.replace(/,(\s*[\]\}])/g, "$1");

fs.writeFileSync(productsPath, content);

// Verify
const verify = fs.readFileSync(productsPath, "utf8");
const productCount = (verify.match(/"id":\s*"p-/g) || []).length;
const catMatches = {};
const re = /"categorySlug":\s*"([^"]+)"/g;
let m;
while ((m = re.exec(verify)) !== null) {
  catMatches[m[1]] = (catMatches[m[1]] || 0) + 1;
}

console.log(`Total products: ${productCount}`);
console.log("Products by category:");
Object.entries(catMatches).forEach(([k, v]) => console.log(`  ${k}: ${v}`));

if (verify.includes("drying-racks")) {
  console.log("\nWARNING: 'drying-racks' still found!");
  const lines = verify.split("\n");
  lines.forEach((line, i) => {
    if (line.includes("drying-racks")) {
      console.log(`  Line ${i + 1}: ${line.trim().substring(0, 80)}`);
    }
  });
} else {
  console.log("\nNo 'drying-racks' references remaining. ✅");
}
