import fs from "fs";
import path from "path";

const root = process.cwd();
let issues = [];

function readFile(p) {
  try { return fs.readFileSync(path.join(root, p), "utf8"); }
  catch { return null; }
}

function exists(p) {
  return fs.existsSync(path.join(root, p));
}

// 1. Image dedup
const productsContent = readFile("lib/data/products.ts");
if (productsContent) {
  const imgMatches = [...productsContent.matchAll(/"images":\s*\[([^\]]+)\]/g)];
  const allUrls = [];
  imgMatches.forEach(m => {
    const urls = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
    allUrls.push(...urls);
  });
  const unique = new Set(allUrls);
  console.log(`\n[Images] Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
  const localImages = allUrls.filter((url) => url.startsWith("/images/products/"));
  const missingLocalImages = localImages.filter((url) => !exists(`public${url}`));
  console.log(`[Images] Local: ${localImages.length}, Missing local files: ${missingLocalImages.length}`);
  if (localImages.length !== allUrls.length) issues.push(`[IMAGES] ${allUrls.length - localImages.length} product images are not served locally`);
  if (missingLocalImages.length > 0) issues.push(`[IMAGES] ${missingLocalImages.length} referenced local product images are missing`);
  if (allUrls.length - unique.size > 0) {
    const dupes = {};
    allUrls.forEach(u => { dupes[u] = (dupes[u] || 0) + 1; });
    Object.entries(dupes).filter(([k, v]) => v > 1).forEach(([k, v]) => {
      issues.push(`[IMAGE DEDUP] URL ${k} appears ${v} times across products`);
      console.log(`  DUP: ${k} x${v}`);
    });
  }
}

// 2. Empty descriptions
if (productsContent) {
  const descMatches = [...productsContent.matchAll(/"description":\s*"([^"]*)"/g)];
  const empty = descMatches.filter(m => m[1].trim().length === 0);
  console.log(`\n[Descriptions] Total: ${descMatches.length}, Empty: ${empty.length}`);
  if (empty.length > 0) issues.push(`[DESCRIPTIONS] ${empty.length} products have empty descriptions`);
}

// 3. 30-day references
const allFiles = [
  "app/page.tsx", "app/about/page.tsx", "app/checkout/page.tsx",
  "app/cart/page.tsx", "app/contact/page.tsx", "app/faq/page.tsx",
  "app/product/[slug]/ProductDetail.tsx",
  "components/layout/Header.tsx", "components/layout/Footer.tsx",
  "components/cart/CartDrawer.tsx", "components/layout/CookieBanner.tsx",
  "config/site.ts",
  "app/policies/shipping/page.tsx", "app/policies/returns/page.tsx",
  "app/policies/refund/page.tsx", "app/policies/privacy/page.tsx",
  "app/policies/terms/page.tsx", "app/policies/warranty/page.tsx",
  "app/policies/cookie/page.tsx", "app/policies/prop65/page.tsx",
  "app/policies/accessibility/page.tsx",
];
console.log("\n[30-day references]");
allFiles.forEach(f => {
  const c = readFile(f);
  if (!c) { console.log(`  MISSING: ${f}`); issues.push(`[MISSING FILE] ${f}`); return; }
  const matches = c.match(/30[- ]?day/gi);
  if (matches) {
    console.log(`  ${f}: ${matches.join(", ")}`);
    issues.push(`[30-DAY REF] ${f} contains 30-day reference(s): ${matches.join(", ")}`);
  }
});

// 4. Review consistency
if (productsContent) {
  const rcMatches = [...productsContent.matchAll(/"reviewCount":\s*(\d+)/g)];
  const rvMatches = [...productsContent.matchAll(/"reviews":\s*\[\]/g)];
  const gt0 = rcMatches.filter(m => parseInt(m[1]) > 0).length;
  console.log(`\n[Reviews] reviewCount>0: ${gt0}, empty reviews arrays: ${rvMatches.length}`);
  if (gt0 > 0) issues.push(`[REVIEWS] ${gt0} products have reviewCount>0 but reviews array is empty`);
}

// 5. Header sticky
const headerContent = readFile("components/layout/Header.tsx");
if (headerContent) {
  const hasFixed = /position:\s*['"]?fixed/i.test(headerContent) || /className.*fixed/.test(headerContent);
  const hasSticky = /sticky/.test(headerContent);
  const hasSearch = /Search products/.test(headerContent);
  const hasAccount = /Account/.test(headerContent) && /auth\/login/.test(headerContent) && /auth\/register/.test(headerContent);
  console.log(`\n[Header] sticky: ${hasSticky}, fixed: ${hasFixed}`);
  console.log(`[Header] Search: ${hasSearch}, Account routes: ${hasAccount}`);
  if (hasFixed && !hasSticky) issues.push("[HEADER] Uses fixed instead of sticky");
  if (!hasSearch) issues.push("[HEADER] Missing product search action");
  if (!hasAccount) issues.push("[HEADER] Missing account action routes");
}

// 6. CartDrawer centered
const cartContent = readFile("components/cart/CartDrawer.tsx");
if (cartContent) {
  const centered = /items-center.*justify-center|flex.*items-center.*justify-center/.test(cartContent);
  console.log(`[CartDrawer] Centered modal: ${centered}`);
  if (!centered) issues.push("[CARTDRAWER] Not using centered modal");
}

// 7. CookieBanner
const cookieContent = readFile("components/layout/CookieBanner.tsx");
if (cookieContent) {
  const hasAcceptDecline = /Accept All|Decline/i.test(cookieContent);
  const hasGotIt = /Got it/i.test(cookieContent);
  console.log(`[CookieBanner] Accept/Decline: ${hasAcceptDecline}, Got it only: ${hasGotIt}`);
  if (hasAcceptDecline) issues.push("[COOKIE] Has Accept/Decline options (should be necessary-only)");
}

// 8. Checkout demo
const checkoutContent = readFile("app/checkout/page.tsx");
if (checkoutContent) {
  const hasDemo = /demo|development preview/i.test(checkoutContent);
  console.log(`[Checkout] Demo notice: ${hasDemo}`);
  if (hasDemo) issues.push("[CHECKOUT] Contains prohibited demo/development wording");
}

// 9. Payment icons
const paymentContent = readFile("components/payment/PaymentIcons.tsx");
if (paymentContent) {
  const hasSvg = /<svg/.test(paymentContent);
  const hasDangerously = /dangerouslySetInnerHTML/.test(paymentContent);
  console.log(`[PaymentIcons] Has SVG: ${hasSvg}, dangerouslySetInnerHTML: ${hasDangerously}`);
  if (hasDangerously) issues.push("[PAYMENT] Uses dangerouslySetInnerHTML");
  const count = (paymentContent.match(/name:\s*"/g) || []).length;
  console.log(`[PaymentIcons] Icon count (aria-label): ${count}`);
  if (count < 6) issues.push(`[PAYMENT] Only ${count} payment icons (expected 6)`);
}

// 10. ProductCard
const cardContent = readFile("components/product/ProductCard.tsx");
if (cardContent) {
  const hasHFull = /h-full/.test(cardContent);
  const hasFlexCol = /flex-col/.test(cardContent);
  const hasMtAuto = /mt-auto/.test(cardContent);
  const hasButtonInLink = /<Link[^>]*>(?:(?!<\/Link>)[\s\S])*?<button/.test(cardContent);
  const checksAvail = /v\.available|variant\.available|available/.test(cardContent);
  console.log(`[ProductCard] h-full: ${hasHFull}, flex-col: ${hasFlexCol}, mt-auto: ${hasMtAuto}, button-in-link: ${hasButtonInLink}, checks-avail: ${checksAvail}`);
  if (!hasHFull) issues.push("[PRODUCTCARD] Missing h-full");
  if (!hasFlexCol) issues.push("[PRODUCTCARD] Missing flex-col");
  if (!hasMtAuto) issues.push("[PRODUCTCARD] Missing mt-auto");
  if (hasButtonInLink) issues.push("[PRODUCTCARD] Button nested inside Link");
}

// 11. Product detail
const pdContent = readFile("app/product/[slug]/page.tsx");
const pdDetailContent = readFile("app/product/[slug]/ProductDetail.tsx");
if (pdContent) {
  const hasStaticParams = /generateStaticParams/.test(pdContent);
  const hasNotFound = /notFound/.test(pdContent);
  console.log(`[ProductPage] generateStaticParams: ${hasStaticParams}, notFound: ${hasNotFound}`);
  if (!hasStaticParams) issues.push("[PRODUCTPAGE] Missing generateStaticParams");
  if (!hasNotFound) issues.push("[PRODUCTPAGE] Missing notFound()");
}
if (pdDetailContent) {
  const hasFindIndex = /findIndex.*available/.test(pdDetailContent);
  console.log(`[ProductDetail] findIndex(v=>v.available): ${hasFindIndex}`);
  if (!hasFindIndex) issues.push("[PRODUCTDETAIL] Default variant not using findIndex(v=>v.available)");
}

// 12. Shop Suspense
const shopContent = readFile("app/shop/page.tsx");
if (shopContent) {
  const hasSuspense = /Suspense/.test(shopContent);
  console.log(`[Shop] Suspense: ${hasSuspense}`);
  if (!hasSuspense) issues.push("[SHOP] Missing Suspense wrapper for useSearchParams");
}

// 13. Config checks
const nextConfig = readFile("next.config.ts");
if (nextConfig) {
  const hasExport = /output:\s*['"]export['"]/.test(nextConfig);
  console.log(`[next.config] output:export: ${hasExport}`);
  if (hasExport) issues.push("[CONFIG] next.config.ts has output:export (should not)");
}
const postcssExists = exists("postcss.config.mjs");
console.log(`[postcss.config.mjs] exists: ${postcssExists}`);
if (!postcssExists) issues.push("[CONFIG] Missing postcss.config.mjs");

// 14. Policy pages
console.log("\n[Policy pages]");
const policyFiles = [
  "app/policies/shipping/page.tsx", "app/policies/returns/page.tsx",
  "app/policies/refund/page.tsx", "app/policies/privacy/page.tsx",
  "app/policies/terms/page.tsx", "app/policies/warranty/page.tsx",
  "app/policies/cookie/page.tsx", "app/policies/prop65/page.tsx",
  "app/policies/accessibility/page.tsx",
];
policyFiles.forEach(f => {
  const c = readFile(f);
  if (!c) { console.log(`  MISSING: ${f}`); issues.push(`[POLICY] Missing ${f}`); return; }
  const hasUpdated = /Last updated/i.test(c);
  const hasAddress = /3245 Ironwood|Wilmington.*DE.*19801/i.test(c);
  const has30day = /30[- ]?day/i.test(c);
  const hasCrossRef = /policies\/(shipping|returns|refund|privacy|terms|warranty|cookie|prop65|accessibility)/.test(c);
  console.log(`  ${f}: updated=${hasUpdated}, address=${hasAddress}, 30day=${has30day}, cross-ref=${hasCrossRef}`);
  if (!hasUpdated) issues.push(`[POLICY] ${f} missing 'Last updated'`);
  if (!hasAddress) issues.push(`[POLICY] ${f} missing company address`);
  if (has30day) issues.push(`[POLICY] ${f} has 30-day reference (should be 7)`);
  if (!hasCrossRef) issues.push(`[POLICY] ${f} missing cross-references`);
});

// 15. Favicon
const hasFavicon = exists("app/icon.svg") || exists("app/favicon.ico");
console.log(`\n[Favicon] exists: ${hasFavicon}`);
if (!hasFavicon) issues.push("[FAVICON] Missing app/icon.svg or app/favicon.ico");

// 16. Footer links
const footerContent = readFile("components/layout/Footer.tsx");
if (footerContent) {
  const hasDoNotSell = /Do Not Sell|donotsell|do-not-sell/i.test(footerContent);
  const hasProp65 = /prop65|prop-65|Prop 65/i.test(footerContent);
  const hasCookieLink = /policies\/cookie/i.test(footerContent);
  const hasAccessibility = /policies\/accessibility/i.test(footerContent);
  console.log(`[Footer] DoNotSell: ${hasDoNotSell}, Prop65: ${hasProp65}, Cookie: ${hasCookieLink}, Accessibility: ${hasAccessibility}`);
  if (!hasDoNotSell) issues.push("[FOOTER] Missing Do Not Sell link");
  if (!hasProp65) issues.push("[FOOTER] Missing Prop 65 link");
  if (!hasCookieLink) issues.push("[FOOTER] Missing Cookie Policy link");
  if (!hasAccessibility) issues.push("[FOOTER] Missing Accessibility link");
}

// 17. Unused imports
console.log("\n[Unused imports]");
const importCheckFiles = {
  "app/page.tsx": ["siteConfig"],
  "app/product/[slug]/page.tsx": ["siteConfig"],
  "app/product/[slug]/ProductDetail.tsx": ["Star", "siteConfig"],
  "components/cart/CartDrawer.tsx": ["siteConfig"],
  "app/checkout/page.tsx": ["clear", "setStep"],
};
Object.entries(importCheckFiles).forEach(([file, symbols]) => {
  const c = readFile(file);
  if (!c) return;
  symbols.forEach(s => {
    const importMatch = c.match(new RegExp(`import.*\\b${s}\\b.*from`));
    if (importMatch) {
      // Check if symbol is used beyond import line
      const lines = c.split("\n").filter(l => !l.startsWith("import"));
      const bodyUses = lines.some(l => new RegExp(`\\b${s}\\b`).test(l));
      if (!bodyUses) {
        console.log(`  ${file}: '${s}' imported but never used in body`);
        issues.push(`[UNUSED IMPORT] ${file}: '${s}' imported but never used`);
      }
    }
  });
});

// Summary
console.log("\n\n=== AUDIT SUMMARY ===");
console.log(`Total issues found: ${issues.length}`);
if (issues.length === 0) {
  console.log("ALL CHECKS PASSED!");
} else {
  console.log("\nIssues:");
  issues.forEach((iss, i) => console.log(`  ${i + 1}. ${iss}`));
}
