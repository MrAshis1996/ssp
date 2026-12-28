import { NextRequest } from "next/server";
import { createService, listServices, updateService } from "@/lib/store";
import { SSP_IMAGES } from "@/lib/images";

export async function GET() {
  return Response.json({ services: listServices() });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    if (!title) {
      return Response.json({ error: "Service title is required." }, { status: 400 });
    }
    const created = createService({
      title,
      subtitle: String(body.subtitle ?? "Signature Experience"),
      description: String(body.description ?? ""),
      icon: String(body.icon ?? "sparkles"),
      image: String(body.image ?? SSP_IMAGES.lobby),
      highlights: Array.isArray(body.highlights) ? body.highlights : [],
      isActive: body.isActive !== false,
    });
    return Response.json({ service: created }, { status: 201 });
  } catch {
    return Response.json({ error: "Invalid payload." }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = String(body.id ?? "");
    const updated = updateService(id, body);
    if (!updated) {
      return Response.json({ error: "Service not found." }, { status: 404 });
    }
    return Response.json({ service: updated });
  } catch {
    return Response.json({ error: "Invalid update payload." }, { status: 400 });
  }
}
