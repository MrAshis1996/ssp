import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";

const ARTIFACT_DIR =
  "C:\\Users\\hp\\.gemini\\antigravity\\brain\\918425fd-0553-4e5e-ae8d-cae8648db0a1";

/**
 * Strict static allowlist of the 13 bespoke SSP HOTEL photographs.
 * Checks `public/images/<name>` first for production portability, then falls
 * back to the generated session artifact JPEG on local dev.
 */
const MEDIA_ALLOWLIST: Record<string, string> = {
  "hero-hotel.jpg": "hero_hotel_1798442071238.jpg",
  "hero-dish.jpg": "hero_dish_1798442074837.jpg",
  "gallery-interior.jpg": "gallery_interior_1798442066789.jpg",
  "gallery-suite.jpg": "gallery_suite_1798442075253.jpg",
  "gallery-restaurant.jpg": "gallery_restaurant_1798442070519.jpg",
  "gallery-family.jpg": "gallery_family_1798442068602.jpg",
  "gallery-events.jpg": "luxury_banquet_hall_wedding_1798442189691.jpg",
  "food-breakfast.jpg": "masala_dosa_editorial_1798442189549.jpg",
  "food-starters.jpg": "michelin_tandoori_platter_1798442199785.jpg",
  "food-main-course.jpg": "butter_chicken_dal_makhani_editorial_1798442193086.jpg",
  "food-chinese.jpg": "schezwan_noodles_honey_chilli_paneer_1798442191713.jpg",
  "food-beverage.jpg": "luxury_bar_cocktails_editorial_1798442193876.jpg",
  "food-dessert.jpg": "gulab_jamun_cheesecake_kulfi_1798442199450.jpg",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const artifactFile = MEDIA_ALLOWLIST[name];

  if (!artifactFile) {
    return Response.json({ error: "Image not found." }, { status: 404 });
  }

  const publicPath = path.join(process.cwd(), "public", "images", name);
  const artifactPath = path.join(ARTIFACT_DIR, artifactFile);

  let data: Buffer | null = null;
  try {
    data = await readFile(publicPath);
  } catch {
    try {
      data = await readFile(artifactPath);
    } catch {
      return Response.json({ error: "Image file unavailable." }, { status: 404 });
    }
  }

  return new Response(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
