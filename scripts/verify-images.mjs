import fs from "fs";

const c = fs.readFileSync("lib/data/products.ts", "utf8");
const m = [...c.matchAll(/"images":\s*\[([^\]]+)\]/g)];
const urls = [];
m.forEach(b => {
  const u = [...b[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  urls.push(...u);
});
const unique = new Set(urls);
const shopify = urls.filter(u => u.includes("cdn.shopify.com"));
console.log("Total:", urls.length, "Unique:", unique.size, "Shopify CDN:", shopify.length);
const samples = urls.slice(0, 6);
samples.forEach((u, i) => console.log(`  ${i}: ${u.substring(0, 80)}`));
