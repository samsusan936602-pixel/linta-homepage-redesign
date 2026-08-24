import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// Check flipfold.com data
const flipfoldFile = "tool_fcb74c544001fgP1IwkjG2KmFO";
const flipfoldPath = path.join(toolDir, flipfoldFile);

if (fs.existsSync(flipfoldPath)) {
  const content = fs.readFileSync(flipfoldPath, "utf8");
  console.log(`flipfold.com: ${content.length} bytes`);

  // Count shopify images
  const imgMatches = [...content.matchAll(/cdn\.shopify\.com\/s\/files\/[^"\\]+/g)];
  console.log(`Shopify image URLs found: ${imgMatches.length}`);

  try {
    const data = JSON.parse(content);
    const products = data.products || [];
    console.log(`Products: ${products.length}`);
    products.slice(0, 10).forEach(p => {
      const imgs = (p.images || []).map(img => typeof img === "string" ? img : (img.src || "")).filter(Boolean);
      console.log(`  "${p.title}" - ${imgs.length} images`);
      if (imgs[0]) console.log(`    ${imgs[0].substring(0, 100)}`);
    });
  } catch {
    console.log("JSON parse failed - checking first 500 chars:");
    console.log(content.substring(0, 500));
  }
} else {
  console.log("flipfold file not found");
}

// Also check boxlegend result
console.log("\n--- Checking boxlegend ---");
const boxFiles = fs.readdirSync(toolDir).filter(f => f.startsWith("tool_fcb74c4"));
boxFiles.forEach(f => {
  const c = fs.readFileSync(path.join(toolDir, f), "utf8");
  console.log(`${f}: ${c.length} bytes`);
  if (c.length > 0) {
    try {
      const d = JSON.parse(c);
      console.log(`  Products: ${(d.products || []).length}`);
    } catch {
      console.log(`  First 200: ${c.substring(0, 200)}`);
    }
  }
});
