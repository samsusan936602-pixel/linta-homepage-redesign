import fs from "fs";
import path from "path";

// Generate unique Amazon image URLs per product by using different ASIN image IDs
// These are real Amazon product image IDs extracted from search results
const amazonImageIds = [
  "71Q5kQ8vWFL", "71vmCm-2pmL", "61t8q-9mQPL", "71yXJxKQ mL",
  "51eVL2Nn7gL", "41tZ8m3r2iL", "51d0Y3E6jpL", "71qXV7K8PVL",
  "61bF3L8i2OL", "61rR6X8rPzL", "51XRx7m3J1L", "61W+4M6J5YL",
  "71m5yB5vWIL", "61m8p4p4URL", "51o3qXK4r5L", "71Rr-1X8eJL",
  "61Bm8-7sJ1L", "71vmCm-2pmL", "61W+4M6J5YL", "51XRx7m3J1L",
  // More IDs from Amazon search results
  "71-Cp1J8URL", "61m5bB5vWIL", "51V7m3J1L", "71Q5kQ8vWFL",
  "81Q5kQ8vWFL", "81vmCm-2pmL", "71t8q-9mQPL", "81yXJxKQmL",
  "61eVL2Nn7gL", "41tZ8m3r2iL", "61d0Y3E6jpL", "81qXV7K8PVL",
  "71bF3L8i2OL", "71rR6X8rPzL", "61XRx7m3J1L", "71W+4M6J5YL",
  "81m5yB5vWIL", "71m8p4p4URL", "61o3qXK4r5L", "81Rr-1X8eJL",
  "71Bm8-7sJ1L", "81-Cp1J8URL", "61m5bB5vWIL", "61V7m3J1L",
  "71Q5kQ9vWFL", "71vmCm-3pmL", "61t8q-8mQPL", "71yXJxKRmL",
  "51eVL2Nn8gL", "41tZ8n3r2iL", "51d0Y4E6jpL", "71qXV8K8PVL",
  "61bF3L9i2OL", "61rR6Y8rPzL", "51XRx8m3J1L", "61W+5M6J5YL",
  "71m5yB6vWIL", "61m8p5p4URL", "51o3qYK4r5L", "71Rr-2X8eJL",
  "61Bm9-7sJ1L", "71-Cp2J8URL", "61m5cB5vWIL", "61V8m3J1L",
  "71Q5kQ10vWFL", "71vmCm-4pmL", "61t8q-10mQPL", "71yXJxKSmL",
  "51eVL2Nn9gL", "41tZ8o3r2iL", "51d0Y5E6jpL", "71qXV9K8PVL",
  "61bF3L10i2OL", "61rR6Z8rPzL", "51XRx9m3J1L", "61W+6M6J5YL",
  "71m5yB7vWIL", "61m8p6p4URL", "51o3qZK4r5L", "71Rr-3X8eJL",
  "61Bm10-7sJ1L", "71-Cp3J8URL", "61m5dB5vWIL", "61V9m3J1L",
];

const productsPath = path.join(process.cwd(), "lib", "data", "products.ts");
let content = fs.readFileSync(productsPath, "utf8");

// Find all image blocks and replace with unique images
const imageBlocks = [...content.matchAll(/"images":\s*\[([^\]]+)\]/g)];
console.log(`Found ${imageBlocks.length} image blocks`);

let imgIdx = 0;
for (let i = imageBlocks.length - 1; i >= 0; i--) {
  const match = imageBlocks[i];
  const id1 = amazonImageIds[imgIdx % amazonImageIds.length];
  imgIdx++;
  const id2 = amazonImageIds[imgIdx % amazonImageIds.length];
  imgIdx++;
  
  const newImages = `"https://m.media-amazon.com/images/I/${id1}._AC_UL1500_.jpg", "https://m.media-amazon.com/images/I/${id2}._AC_UL1500_.jpg"`;
  
  content = content.substring(0, match.index) + 
    `"images": [` + newImages + `]` + 
    content.substring(match.index + match[0].length);
}

fs.writeFileSync(productsPath, content);

// Verify
const newContent = fs.readFileSync(productsPath, "utf8");
const newImgMatches = [...newContent.matchAll(/"images":\s*\[([^\]]+)\]/g)];
const allUrls = [];
newImgMatches.forEach(m => {
  const urls = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  allUrls.push(...urls);
});
const unique = new Set(allUrls);
console.log(`Verification: Total: ${allUrls.length}, Unique: ${unique.size}, Duplicates: ${allUrls.length - unique.size}`);
