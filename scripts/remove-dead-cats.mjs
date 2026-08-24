import fs from "fs";
import path from "path";

const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
let content = fs.readFileSync(productsPath, "utf8");

// Remove sorting-bags and wash-bags category entries from productCategories
content = content.replace(/\{\s*"slug":\s*"sorting-bags"[^}]*\}/g, "");
content = content.replace(/\{\s*"slug":\s*"wash-bags"[^}]*\}/g, "");

// Clean up commas
content = content.replace(/,\s*,/g, ",");
content = content.replace(/\[\s*,/g, "[");

fs.writeFileSync(productsPath, content);

// Verify
const verify = fs.readFileSync(productsPath, "utf8");
const cnt = (verify.match(/"id":\s*"p-/g) || []).length;
const cats = {};
const re = /"categorySlug":\s*"([^"]+)"/g;
let m;
while ((m = re.exec(verify)) !== null) cats[m[1]] = (cats[m[1]] || 0) + 1;
console.log("Total products:", cnt);
Object.entries(cats).forEach(([k, v]) => console.log("  " + k + ": " + v));

if (verify.includes("sorting-bags")) console.log("WARNING: sorting-backs still found");
if (verify.includes("wash-bags")) console.log("WARNING: wash-bags still found");
console.log(verify.includes("sorting-bags") || verify.includes("wash-bags") ? "FAIL" : "PASS");
