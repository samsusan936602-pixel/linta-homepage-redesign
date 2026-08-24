import http from "http";
import fs from "fs";

const paths = [
  "/", "/shop", "/cart", "/checkout",
  "/auth/login", "/auth/register",
  "/about", "/contact", "/faq",
  "/policies/shipping", "/policies/returns", "/policies/refund",
  "/policies/privacy", "/policies/terms", "/policies/warranty",
  "/policies/cookie", "/policies/prop65", "/policies/accessibility",
  "/api/products", "/api/categories", "/api/cart",
  "/api/auth/login", "/api/auth/register", "/api/checkout",
];

function checkPath(p) {
  return new Promise((resolve) => {
    const req = http.get({ hostname: "127.0.0.1", port: 3232, path: p, timeout: 30000 }, (res) => {
      let d = "";
      res.on("data", (c) => (d += c));
      res.on("end", () => {
        const hasErr = d.includes("Application error") || d.includes("Internal Server Error") || d.includes("Unhandled");
        resolve({ path: p, status: res.statusCode, len: d.length, err: hasErr });
      });
    });
    req.on("timeout", () => { req.destroy(); resolve({ path: p, status: "TIMEOUT", len: 0, err: true }); });
    req.on("error", (e) => { resolve({ path: p, status: "ERR:" + e.message, len: 0, err: true }); });
  });
}

async function main() {
  console.log("Checking all routes...\n");
  let pass = 0, fail = 0;
  for (const p of paths) {
    const r = await checkPath(p);
    const icon = r.err ? "FAIL" : "OK";
    if (r.err) fail++; else pass++;
    console.log(`[${icon}] ${r.path}: ${r.status} (${r.len} bytes)`);
  }

  // Check product detail pages - extract slugs from file
  console.log("\nChecking product detail pages...");
  const content = fs.readFileSync("lib/data/products.ts", "utf8");
  const slugMatches = [...content.matchAll(/"slug":\s*"([^"]+)"/g)];
  const sampleSlugs = slugMatches.slice(0, 8).map(m => m[1]);

  for (const slug of sampleSlugs) {
    const r = await checkPath(`/product/${slug}`);
    const icon = r.err ? "FAIL" : "OK";
    if (r.err) fail++; else pass++;
    console.log(`[${icon}] /product/${slug}: ${r.status} (${r.len} bytes)`);
  }

  console.log(`\nFinal: ${pass} passed, ${fail} failed`);
}

main().catch(console.error);
