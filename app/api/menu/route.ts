import { NextRequest } from "next/server";
import { createMenuItem, listMenu } from "@/lib/store";
import { SSP_IMAGES } from "@/lib/images";
import type { MenuCategory } from "@/lib/types";

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category");
  const search = request.nextUrl.searchParams.get("search")?.trim().toLowerCase();
  const veg = request.nextUrl.searchParams.get("veg");

  let items = listMenu();
  if (category && category !== "All") {
    items = items.filter((i) => i.category === category);
  }
  if (veg === "true") items = items.filter((i) => i.isVeg);
  if (veg === "false") items = items.filter((i) => !i.isVeg);
  if (search) {
    items = items.filter(
      (i) =>
        i.name.toLowerCase().includes(search) ||
        i.description.toLowerCase().includes(search) ||
        i.category.toLowerCase().includes(search)
    );
  }

  return Response.json({ items });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const price = Number(body.price);

    if (!name || Number.isNaN(price) || price <= 0) {
      return Response.json(
        { error: "Valid food name and positive INR price are required." },
        { status: 400 }
      );
    }

    const created = createMenuItem({
      name,
      description:
        String(body.description ?? "").trim() ||
        "Crafted fresh to order by our SSP Hotel master culinary team.",
      category: (body.category as MenuCategory) || "Main Course",
      price,
      isVeg: Boolean(body.isVeg),
      image: String(body.image ?? SSP_IMAGES.curryMain),
      prepTime: String(body.prepTime ?? "20 mins"),
      spiceLevel: body.spiceLevel ?? "Medium",
      isChefSpecial: Boolean(body.isChefSpecial),
      isAvailable: body.isAvailable !== false,
      rating: Number(body.rating ?? 4.8),
    });

    return Response.json({ item: created }, { status: 201 });
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
