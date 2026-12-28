import { NextRequest } from "next/server";
import { getOrder, updateOrderStatus } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) {
    return Response.json({ error: "Order not found." }, { status: 404 });
  }
  return Response.json({ order });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = updateOrderStatus(id, body.status as OrderStatus);
    if (!updated) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }
    return Response.json({ order: updated });
  } catch {
    return Response.json({ error: "Invalid update payload." }, { status: 400 });
  }
}
