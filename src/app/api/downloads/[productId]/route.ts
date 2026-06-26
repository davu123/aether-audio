import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { assertCanDownload } from "@/lib/domain/permissions";

export async function GET(request: Request, context: { params: Promise<{ productId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Autenticação obrigatória" }, { status: 401 });

  const { productId } = await context.params;
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { select: { productId: true } } }
  });

  let order;
  try {
    order = assertCanDownload({ userId: user.id, productId, orders });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Download negado" },
      { status: 403 }
    );
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });

  await prisma.download.create({
    data: {
      userId: user.id,
      orderId: order.id,
      productId,
      ipAddress: request.headers.get("x-forwarded-for") ?? null
    }
  });

  const body = [
    `Aether Audio private download`,
    `Product: ${product.title}`,
    `Private key: ${product.privateFileKey}`,
    `User: ${user.email}`,
    `Issued: ${new Date().toISOString()}`
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${product.slug}.txt"`,
      "Cache-Control": "no-store"
    }
  });
}
