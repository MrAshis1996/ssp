import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const SOURCE_DIR =
  "C:\\Users\\hp\\.gemini\\antigravity\\brain\\918425fd-0553-4e5e-ae8d-cae8648db0a1";
const TARGET_DIR = path.join(process.cwd(), "public", "images");

const FILES = [
  ["hero_hotel_1798442071238.jpg", "hero-hotel.jpg"],
  ["hero_dish_1798442074837.jpg", "hero-dish.jpg"],
  ["gallery_interior_1798442066789.jpg", "gallery-interior.jpg"],
  ["gallery_suite_1798442075253.jpg", "gallery-suite.jpg"],
  ["gallery_restaurant_1798442070519.jpg", "gallery-restaurant.jpg"],
  ["gallery_family_1798442068602.jpg", "gallery-family.jpg"],
  ["luxury_banquet_hall_wedding_1798442189691.jpg", "gallery-events.jpg"],
  ["masala_dosa_editorial_1798442189549.jpg", "food-breakfast.jpg"],
  ["michelin_tandoori_platter_1798442199785.jpg", "food-starters.jpg"],
  ["butter_chicken_dal_makhani_editorial_1798442193086.jpg", "food-main-course.jpg"],
  ["schezwan_noodles_honey_chilli_paneer_1798442191713.jpg", "food-chinese.jpg"],
  ["luxury_bar_cocktails_editorial_1798442193876.jpg", "food-beverage.jpg"],
  ["gulab_jamun_cheesecake_kulfi_1798442199450.jpg", "food-dessert.jpg"],
];

if (!existsSync(SOURCE_DIR)) {
  // Running on Vercel / remote server where local artifact folder does not exist.
  process.exit(0);
}

mkdirSync(TARGET_DIR, { recursive: true });

let copied = 0;
for (const [srcName, dstName] of FILES) {
  const srcPath = path.join(SOURCE_DIR, srcName);
  const dstPath = path.join(TARGET_DIR, dstName);
  if (existsSync(srcPath) && !existsSync(dstPath)) {
    copyFileSync(srcPath, dstPath);
    copied += 1;
  }
}

if (copied > 0) {
  console.log(`[SSP HOTEL] Copied ${copied} image(s) into public/images/`);
}
