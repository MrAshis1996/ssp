import { NextRequest } from "next/server";
import { createReservation, listReservations } from "@/lib/store";
import type { OrderItemRecord, TableZone } from "@/lib/types";

export async function GET() {
  return Response.json({ reservations: listReservations() });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName ?? "").trim();
    const mobileNumber = String(body.mobileNumber ?? "").trim();
    const email = String(body.email ?? "").trim();
    const date = String(body.date ?? "").trim();
    const timeSlot = String(body.timeSlot ?? "").trim();
    const tableId = String(body.tableId ?? "").trim();

    if (!customerName || !mobileNumber || !email || !date || !timeSlot || !tableId) {
      return Response.json(
        { error: "Please complete all required reservation fields." },
        { status: 400 }
      );
    }

    const preOrderItems: OrderItemRecord[] | undefined = Array.isArray(body.preOrderItems)
      ? body.preOrderItems
      : undefined;

    const result = createReservation({
      customerName,
      mobileNumber,
      email,
      date,
      timeSlot,
      guests: Math.max(1, Number(body.guests ?? 2)),
      tableId,
      tablePreference: (body.tablePreference as TableZone) || "Royal Booth",
      specialRequests: String(body.specialRequests ?? "").trim() || undefined,
      preOrderItems,
    });

    return Response.json(result, { status: 201 });
  } catch {
    return Response.json({ error: "Could not process reservation." }, { status: 400 });
  }
}
