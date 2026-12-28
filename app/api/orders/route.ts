import { NextRequest } from "next/server";
import { createOrder, listOrders } from "@/lib/store";
import type { DiningType, OrderItemRecord } from "@/lib/types";

export async function GET() {
  return Response.json({ orders: listOrders() });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const items: OrderItemRecord[] = Array.isArray(body.items) ? body.items : [];
    const customerName = String(body.customerName ?? "").trim();
    const customerPhone = String(body.customerPhone ?? "").trim();

    if (!customerName || !customerPhone || items.length === 0) {
      return Response.json(
        { error: "Customer details and at least one dish are required." },
        { status: 400 }
      );
    }

    const order = createOrder({
      customerName,
      customerPhone,
      customerEmail: body.customerEmail ? String(body.customerEmail) : undefined,
      diningType: (body.diningType as DiningType) || "Takeaway",
      reservationId: body.reservationId ? String(body.reservationId) : undefined,
      tableLabel: body.tableLabel ? String(body.tableLabel) : undefined,
      items,
      specialInstructions: body.specialInstructions
        ? String(body.specialInstructions)
        : undefined,
    });

    return Response.json({ order }, { status: 201 });
  } catch {
    return Response.json({ error: "Unable to create order." }, { status: 400 });
  }
}
