import fs from "fs";
import path from "path";

const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

// Remove products with categorySlug "drying-racks"
// Each product is a block starting with { and ending with },
// We need to find blocks containing "categorySlug": "drying-racks"

const lines = content.split("\n");
const out = [];
let skip = false;
let braceDepth = 0;
let removed = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // Detect start of a product block that has drying-racks
  if (line.includes('"categorySlug": "drying-racks"')) {
    // We need to find the enclosing block and skip it
    // Go back to find the opening brace
    let startIdx = out.length - 1;
    while (startIdx >= 0 && !out[startIdx].trimStart().startsWith("{")) {
      startIdx--;
    }
    // Remove lines from startIdx to current
    out.splice(startIdx);
    skip = true;
    braceDepth = 0;
    // Check if this line has the closing brace
    if (line.includes("}")) {
      skip = false;
    }
    removed++;
    continue;
  }
  
  if (skip) {
    if (line.includes("}")) {
      skip = false;
    }
    continue;
  }
  
  out.push(line);
}

// Clean up: remove trailing comma after last product if needed
const result = out.join("\n");
// Fix double commas
let cleaned = result.replace(/,\s*,/g, ",");
// Fix trailing comma before ]
cleaned = cleaned.replace(/,(\s*[\]\)])/g, "$1");

fs.writeFileSync(productsPath, cleaned);

// Verify
const verifyContent = fs.readFileSync(productsPath, "utf8");
const productCount = (verifyContent.match(/"id":\s*"p-/g) || []).length;
const catMatches = {};
const re = /"categorySlug":\s*"([^"]+)"/g;
let m;
while ((m = re.exec(verifyContent)) !== null) {
  catMatches[m[1]] = (catMatches[m[1]] || 0) + 1;
}

console.log(`Removed ${removed} drying-racks products`);
console.log(`Total products remaining: ${productCount}`);
console.log("Products by category:");
Object.entries(catMatches).forEach(([k, v]) => console.log(`  ${k}: ${v}`));

// Check for drying-racks references
if (verifyContent.includes("drying-racks")) {
  console.log("\nWARNING: 'drying-racks' still found in file!");
  const lines = verifyContent.split("\n");
  lines.forEach((line, i) => {
    if (line.includes("drying-racks")) {
      console.log(`  Line ${i + 1}: ${line.trim()}`);
    }
  });
} else {
  console.log("\nNo 'drying-racks' references remaining.");
}
