import { access } from "node:fs/promises";
import path from "node:path";

const CANDIDATES = [
  "hero-custom.png",
  "hero-custom.jpg",
  "hero-custom.jpeg",
  "hero-custom.webp",
];

/**
 * Checks whether the user has saved a custom hero image in `public/images/hero-custom.*`
 * so the hero displays it automatically without triggering any 404 console errors.
 * Falls back cleanly to our bespoke generated `/api/media/hero-hotel.jpg`.
 */
export async function GET() {
  const dir = path.join(process.cwd(), "public", "images");
  for (const filename of CANDIDATES) {
    try {
      await access(path.join(dir, filename));
      return Response.json({ url: `/images/${filename}`, isCustom: true });
    } catch {
      // try next extension
    }
  }
  return Response.json({ url: "/api/media/hero-hotel.jpg", isCustom: false });
}
