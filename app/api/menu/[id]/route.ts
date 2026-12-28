import { NextRequest } from "next/server";
import { deleteMenuItem, getMenuItem, updateMenuItem } from "@/lib/store";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = getMenuItem(id);
  if (!item) {
    return Response.json({ error: "Menu item not found." }, { status: 404 });
  }
  return Response.json({ item });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = updateMenuItem(id, body);
    if (!updated) {
      return Response.json({ error: "Menu item not found." }, { status: 404 });
    }
    return Response.json({ item: updated });
  } catch {
    return Response.json({ error: "Invalid update payload." }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ok = deleteMenuItem(id);
  if (!ok) {
    return Response.json({ error: "Menu item not found." }, { status: 404 });
  }
  return Response.json({ deleted: true, id });
}
