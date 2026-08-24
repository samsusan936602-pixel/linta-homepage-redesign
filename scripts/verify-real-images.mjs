import https from "https";
import fs from "fs";

const c = fs.readFileSync("lib/data/products.ts", "utf8");
const m = [...c.matchAll(/"images":\s*\[([^\]]+)\]/g)];
const urls = [];
m.forEach(b => {
  const u = [...b[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  urls.push(...u);
});

// Verify first 10 image URLs are accessible
async function checkURL(url) {
  return new Promise((resolve) => {
    const req = https.get(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      timeout: 10000,
    }, (res) => {
      resolve({ status: res.statusCode, type: res.headers["content-type"], len: res.headers["content-length"] });
      req.destroy();
    });
    req.on("error", (e) => resolve({ status: "ERR:" + e.message }));
    req.on("timeout", () => { req.destroy(); resolve({ status: "TIMEOUT" }); });
  });
}

async function main() {
  console.log("Checking first 10 image URLs...\n");
  for (let i = 0; i < 10 && i < urls.length; i++) {
    const r = await checkURL(urls[i]);
    console.log(`[${i}] ${r.status} | ${r.type || ""} | ${r.len || "?"} bytes`);
    console.log(`    ${urls[i].substring(0, 100)}`);
  }

  // Also check what stores the images come from
  const stores = {};
  urls.forEach(u => {
    const m = u.match(/cdn\.shopify\.com\/s\/files\/1\/(\d+)/);
    if (m) stores[m[1]] = (stores[m[1]] || 0) + 1;
  });
  console.log("\nImage source stores:");
  Object.entries(stores).forEach(([k, v]) => console.log(`  Store ${k}: ${v} images`));
}

main();
