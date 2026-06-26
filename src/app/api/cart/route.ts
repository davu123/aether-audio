import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { assertCanAddToCart, calculateCart } from "@/lib/domain/cart";
import { cartProductSelect, getOrCreateCart } from "@/lib/queries";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Autenticação obrigatória" }, { status: 401 });

  const cart = await getOrCreateCart(user.id);
  const priced = calculateCart(cart.items.map((item) => ({ product: item.product })));

  return NextResponse.json({ items: cart.items, totalCents: priced.totalCents });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Autenticação obrigatória" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { productId?: string } | null;
  if (!body?.productId) {
    return NextResponse.json({ error: "Produto obrigatório" }, { status: 400 });
  }

  const [cart, product] = await Promise.all([
    getOrCreateCart(user.id),
    prisma.product.findUnique({ where: { id: body.productId }, select: cartProductSelect })
  ]);

  if (!product) return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });

  try {
    assertCanAddToCart({
      buyerId: user.id,
      product,
      existingProductIds: cart.items.map((item) => item.productId)
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Não foi possível adicionar" },
      { status: 400 }
    );
  }

  await prisma.cartItem.create({
    data: { cartId: cart.id, productId: product.id }
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Autenticação obrigatória" }, { status: 401 });

  const cart = await prisma.cart.findFirst({ where: { userId: user.id } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
  return NextResponse.json({ ok: true });
}
