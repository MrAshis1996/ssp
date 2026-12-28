import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import type { UserSession } from "@/lib/types";

const COOKIE_NAME = "ssp_session";

/**
 * Demo Authentication Session Handler
 * Production note: replace credential verification with bcrypt/argon2 password checks
 * against the `users` table (`lib/schema.sql`) and signed JWT/session tokens.
 */
export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) {
    return Response.json({ session: null });
  }
  try {
    const session = JSON.parse(Buffer.from(raw, "base64").toString("utf-8")) as UserSession;
    return Response.json({ session });
  } catch {
    return Response.json({ session: null });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (email === "admin@ssphotel.in" && password === "ssp2026") {
      const session: UserSession = {
        id: "usr-admin-1",
        name: "SSP Hotel Director",
        email,
        role: "admin",
      };
      const encoded = Buffer.from(JSON.stringify(session)).toString("base64");
      const cookieStore = await cookies();
      cookieStore.set(COOKIE_NAME, encoded, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      });
      return Response.json({ session });
    }

    if (email && password.length >= 4 && body.mode === "customer") {
      const session: UserSession = {
        id: `usr-${Date.now()}`,
        name: String(body.name ?? email.split("@")[0]),
        email,
        role: "customer",
        phone: String(body.phone ?? ""),
      };
      const encoded = Buffer.from(JSON.stringify(session)).toString("base64");
      const cookieStore = await cookies();
      cookieStore.set(COOKIE_NAME, encoded, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return Response.json({ session });
    }

    return Response.json(
      { error: "Invalid credentials. Demo admin: admin@ssphotel.in / ssp2026" },
      { status: 401 }
    );
  } catch {
    return Response.json({ error: "Authentication request failed." }, { status: 400 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  return Response.json({ signedOut: true });
}
