import { access } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";

const FALLBACK_IMAGES: Record<string, string> = {
  "1": "gallery-restaurant.jpg",
  "2": "gallery-family.jpg",
  "3": "gallery-events.jpg",
  "4": "gallery-interior.jpg",
};

/**
 * Checks for custom guest photos in `public/images/guest-<slot>.(jpg|jpeg|png|webp)`.
 * Redirects cleanly to the static `/images/<fallback>` URL so production servers
 * (Vercel, Netlify, VPS) serve the file from their static CDN edge.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slot: string }> }
) {
  const { slot } = await params;
  const fallback = FALLBACK_IMAGES[slot];
  if (!fallback) {
    return Response.json({ error: "Invalid guest slot." }, { status: 404 });
  }

  const dir = path.join(process.cwd(), "public", "images");
  for (const ext of [".jpg", ".jpeg", ".png", ".webp"]) {
    const filename = `guest-${slot}${ext}`;
    try {
      await access(path.join(dir, filename));
      return Response.redirect(new URL(`/images/${filename}`, request.url), 307);
    } catch {
      // try next extension
    }
  }

  // Fallback to static /images/<fallback> when available on server, else /api/media
  try {
    await access(path.join(dir, fallback));
    return Response.redirect(new URL(`/images/${fallback}`, request.url), 307);
  } catch {
    return Response.redirect(new URL(`/api/media/${fallback}`, request.url), 307);
  }
}
