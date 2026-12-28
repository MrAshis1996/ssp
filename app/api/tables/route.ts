import { NextRequest } from "next/server";
import { listTables, updateTable } from "@/lib/store";

export async function GET() {
  return Response.json({ tables: listTables() });
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = String(body.id ?? "");
    if (!id) {
      return Response.json({ error: "Table id is required." }, { status: 400 });
    }
    const updated = updateTable(id, {
      status: body.status,
      seats: body.seats !== undefined ? Number(body.seats) : undefined,
      zone: body.zone,
    });
    if (!updated) {
      return Response.json({ error: "Table not found." }, { status: 404 });
    }
    return Response.json({ table: updated });
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
