import { access } from "node:fs/promises";
import path from "node:path";

/**
 * Checks whether a local hero video (`public/videos/hero-story.mp4`) exists
 * so the client never triggers a 404 resource error when no MP4 is installed.
 */
export async function GET() {
  const videoPath = path.join(process.cwd(), "public", "videos", "hero-story.mp4");
  try {
    await access(videoPath);
    return Response.json({ exists: true, url: "/videos/hero-story.mp4" });
  } catch {
    return Response.json({ exists: false, url: null });
  }
}
