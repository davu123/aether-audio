import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(_: Request, context: { params: Promise<{ productId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Autenticação obrigatória" }, { status: 401 });

  const { productId } = await context.params;
  const existing = await prisma.favorite.findUnique({
    where: { userId_productId: { userId: user.id, productId } }
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ favorite: false });
  }

  await prisma.favorite.create({ data: { userId: user.id, productId } });
  return NextResponse.json({ favorite: true });
}
