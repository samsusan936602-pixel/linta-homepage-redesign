import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const projectRoot = process.cwd();
const productsPath = path.join(projectRoot, "lib", "data", "products.ts");
const imageDirectory = path.join(projectRoot, "public", "images", "products");
const manifestPath = path.join(imageDirectory, "manifest.json");
const source = await readFile(productsPath, "utf8");
const urls = [...new Set([...source.matchAll(/https:\/\/cdn\.shopify\.com\/[^"'\s]+/g)].map(([url]) => url))];

if (urls.length !== 130) {
  throw new Error(`Expected 130 Shopify product images, found ${urls.length}.`);
}

await mkdir(imageDirectory, { recursive: true });

function extensionFor(url, contentType) {
  const fromPath = path.extname(new URL(url).pathname).toLowerCase();
  if ([".avif", ".gif", ".jpg", ".jpeg", ".png", ".webp"].includes(fromPath)) return fromPath;
  if (contentType?.includes("png")) return ".png";
  if (contentType?.includes("webp")) return ".webp";
  if (contentType?.includes("avif")) return ".avif";
  return ".jpg";
}

async function fileExists(filePath) {
  try {
    return (await stat(filePath)).size > 0;
  } catch {
    return false;
  }
}

async function fetchImage(url, attempt = 1) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "LINTA product asset cache/1.0" },
      signal: AbortSignal.timeout(45_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) throw new Error(`Unexpected content type ${contentType}`);
    return { bytes: Buffer.from(await response.arrayBuffer()), contentType };
  } catch (error) {
    if (attempt >= 5) throw new Error(`${url}: ${error.message}`);
    await new Promise((resolve) => setTimeout(resolve, attempt * 1_500));
    return fetchImage(url, attempt + 1);
  }
}

const manifest = {};
let completed = 0;

async function cacheImage(url) {
  const key = createHash("sha256").update(url).digest("hex").slice(0, 20);
  let extension = extensionFor(url, "");
  let filename = `${key}${extension}`;
  let filePath = path.join(imageDirectory, filename);

  if (!(await fileExists(filePath))) {
    const { bytes, contentType } = await fetchImage(url);
    extension = extensionFor(url, contentType);
    filename = `${key}${extension}`;
    filePath = path.join(imageDirectory, filename);
    await writeFile(filePath, bytes);
  }

  manifest[url] = `/images/products/${filename}`;
  completed += 1;
  console.log(`[${completed}/${urls.length}] ${filename}`);
}

const pendingUrls = [...urls];
const workerCount = Math.min(4, pendingUrls.length);
await Promise.all(
  Array.from({ length: workerCount }, async () => {
    while (pendingUrls.length > 0) {
      const url = pendingUrls.shift();
      if (url) await cacheImage(url);
    }
  })
);

let updatedSource = source;
for (const [remoteUrl, localPath] of Object.entries(manifest)) {
  updatedSource = updatedSource.replaceAll(remoteUrl, localPath);
}

if (updatedSource === source) {
  throw new Error("No Shopify image URLs were replaced in products.ts.");
}

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
await writeFile(productsPath, updatedSource);
console.log(`Cached ${urls.length} verified Shopify images in public/images/products.`);
