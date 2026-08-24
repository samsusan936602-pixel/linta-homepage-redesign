import https from "https";
import fs from "fs";
import path from "path";

const stores = [
  "jasonmarkk.com","sneakerlab.com","reshoevn8r.com","crepprotect.com",
  "oxo.com","rubbermaid.com","polder.com","whitmor.com",
  "interdesign.com","fullcirclehome.com","ecloth.com","puracy.com",
  "cleancult.com","dropps.com","blueland.com","byhumankind.com",
  "earthbreeze.com","sheets.club","tru.earth","gallonshop.com",
  "cleanlogic.com","dollarshaveclub.com","breezymove.com","smartish.com",
  "madesmart.com","commonchemistry.com","unwrp.com","vejja.com",
  "thebentocompany.com","houseofclo.com","plasticplace.com",
  "organize-everything.com","shoporganize.com","containerstore.com",
];

function fetchURL(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/json,text/html;q=0.9",
      },
      timeout: 12000,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const loc = res.headers.location;
        const next = loc.startsWith("http") ? loc : `https://${new URL(url).hostname}${loc}`;
        fetchURL(next).then(resolve).catch(reject);
        return;
      }
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        if (res.statusCode !== 200) { reject(new Error(`HTTP ${res.statusCode}`)); return; }
        try { resolve(JSON.parse(data)); }
        catch { reject(new Error(`JSON parse fail (${data.length} bytes)`)); }
      });
    });
    req.on("error", reject);
    req.on("timeout", () => { req.destroy(); reject(new Error("timeout")); });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  console.log("Probing stores...\n");
  const results = [];
  for (const s of stores) {
    try {
      const d = await fetchURL(`https://${s}/products.json?limit=250&page=1`);
      const cnt = (d.products || []).length;
      if (cnt > 0) {
        const sample = d.products[0];
        const imgs = (sample.images || []).map(i => typeof i === "string" ? i : (i.src || "")).filter(Boolean);
        const host = imgs[0] ? new URL(imgs[0]).hostname : "no-image";
        console.log(`${s}: ${cnt} products, img host: ${host}`);
        results.push({ store: s, count: cnt, data: d });
      } else {
        console.log(`${s}: 0 products`);
      }
    } catch (e) {
      console.log(`${s}: ${e.message}`);
    }
    await sleep(1500);
  }
  
  // Save raw results for inspection
  const outPath = path.join(process.cwd(), "scripts", "store-probe-results.json");
  fs.writeFileSync(outPath, JSON.stringify(results.map(r => ({ store: r.store, count: r.count })), null, 2));
  console.log(`\n${results.length} stores with products. Saved to store-probe-results.json`);
}

main().catch(console.error);
