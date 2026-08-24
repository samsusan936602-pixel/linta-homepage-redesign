import fs from "fs";
import path from "path";

const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
const content = fs.readFileSync(productsPath, "utf8");

// Find p-62's closing and p-73's opening
// p-62 is the last lint-removers product, p-73 is first travel-kits
const p62Idx = content.indexOf('"id": "p-62"');
const p73Idx = content.indexOf('"id": "p-73"');

if (p62Idx === -1 || p73Idx === -1) {
  console.log("Cannot find p-62 or p-73");
  process.exit(1);
}

// Find the closing brace of p-62 product block (the "}" that ends it, followed by comma or end)
// Go from p62Idx forward to find the pattern: "source": "amazon"\n  },
let p62End = content.indexOf('"source": "amazon"', p62Idx);
if (p62End === -1) {
  console.log("Cannot find end of p-62");
  process.exit(1);
}
// Move past "source": "amazon"\n  },
p62End = content.indexOf("\n  },", p62End);
if (p62End === -1) {
  console.log("Cannot find closing brace of p-62");
  process.exit(1);
}
p62End += "\n  },".length;

// Find the opening of p-73 product block (go back to find "  {" before p-73)
let p73Start = p73Idx;
while (p73Start > 0 && content.substring(p73Start - 4, p73Start) !== "  {\n") {
  p73Start--;
}

const before = content.substring(0, p62End);
const after = content.substring(p73Start);
const newContent = before + "\n" + after;

fs.writeFileSync(productsPath, newContent);

// Verify
const verify = fs.readFileSync(productsPath, "utf8");
const productCount = (verify.match(/"id":\s*"p-/g) || []).length;
const catMatches = {};
const re = /"categorySlug":\s*"([^"]+)"/g;
let m;
while ((m = re.exec(verify)) !== null) {
  catMatches[m[1]] = (catMatches[m[1]] || 0) + 1;
}

console.log("Total products:", productCount);
console.log("Products by category:");
Object.entries(catMatches).forEach(([k, v]) => console.log("  " + k + ": " + v));

if (verify.includes("drying-racks")) {
  console.log("\nWARNING: drying-racks still found!");
  const lines = verify.split("\n");
  lines.forEach((line, i) => {
    if (line.includes("drying-racks")) {
      console.log("  Line " + (i+1) + ": " + line.trim().substring(0, 80));
    }
  });
} else {
  console.log("\nNo drying-racks references. OK");
}
