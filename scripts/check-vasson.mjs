import fs from "fs";
import path from "path";

const toolDir = "C:\\Users\\app\\.local\\share\\opencode\\tool-output";

// Check vasson.com data
const vassonFiles = fs.readdirSync(toolDir).filter(f => f.startsWith("tool_fcb77bd5"));
vassonFiles.forEach(f => {
  const c = fs.readFileSync(path.join(toolDir, f), "utf8");
  console.log(`${f}: ${c.length} bytes`);
  try {
    const d = JSON.parse(c);
    const products = d.products || [];
    console.log(`  Products: ${products.length}`);
    products.slice(0, 5).forEach(p => {
      const imgs = (p.images || []).map(img => typeof img === "string" ? img : (img.src || "")).filter(Boolean);
      console.log(`  "${p.title}" - ${imgs.length} imgs`);
      if (imgs[0]) console.log(`    ${imgs[0].substring(0, 100)}`);
    });
  } catch {
    console.log(`  Parse fail. First 300: ${c.substring(0, 300)}`);
  }
});

// Also check bymore
const bymoreFiles = fs.readdirSync(toolDir).filter(f => f.startsWith("tool_fcb77b"));
bymoreFiles.forEach(f => {
  const c = fs.readFileSync(path.join(toolDir, f), "utf8");
  if (c.length > 0) {
    console.log(`\n${f}: ${c.length} bytes`);
    try {
      const d = JSON.parse(c);
      console.log(`  Products: ${(d.products || []).length}`);
    } catch {
      console.log(`  Parse fail`);
    }
  }
});
