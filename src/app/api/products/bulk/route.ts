import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { calculateCart } from "@/lib/domain/cart";
import { cartProductSelect } from "@/lib/queries";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = url.searchParams.get("ids")?.split(",").filter(Boolean) ?? [];

  const products = await prisma.product.findMany({
    where: { id: { in: ids }, status: "PUBLISHED" },
    select: cartProductSelect
  });

  const ordered = ids
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  const priced = calculateCart(ordered.map((product) => ({ product })));
  return NextResponse.json({ items: ordered, totalCents: priced.totalCents });
}
