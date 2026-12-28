import { NextRequest } from "next/server";
import {
  deleteReservation,
  getReservation,
  updateReservationStatus,
} from "@/lib/store";
import type { ReservationStatus } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const reservation = getReservation(id);
  if (!reservation) {
    return Response.json({ error: "Reservation not found." }, { status: 404 });
  }
  return Response.json({ reservation });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const status = body.status as ReservationStatus;
    const updated = updateReservationStatus(id, status);
    if (!updated) {
      return Response.json({ error: "Reservation not found." }, { status: 404 });
    }
    return Response.json({ reservation: updated });
  } catch {
    return Response.json({ error: "Invalid update payload." }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = deleteReservation(id);
  if (!deleted) {
    return Response.json({ error: "Reservation not found." }, { status: 404 });
  }
  return Response.json({ deleted: true, id });
}
