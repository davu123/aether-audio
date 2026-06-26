import { calculateCart, type CartLine } from "@/lib/domain/cart";

export type OrderSnapshotItem = {
  productId: string;
  sellerId: string;
  titleSnapshot: string;
  priceCentsSnapshot: number;
  licenseSnapshot: string;
  productSlugSnapshot: string;
  coverUrlSnapshot: string;
};

export type CheckoutProduct = CartLine["product"] & {
  license: string;
  slug: string;
  coverUrl: string;
};

export function createOrderSnapshot(input: {
  buyerId: string;
  idempotencyKey: string;
  products: CheckoutProduct[];
}) {
  if (!input.idempotencyKey) {
    throw new Error("Chave de idempotência obrigatória.");
  }

  const cart = calculateCart(input.products.map((product) => ({ product })));
  if (cart.items.length === 0) {
    throw new Error("Carrinho vazio.");
  }

  const itemIds = new Set<string>();
  for (const product of input.products) {
    if (product.sellerId === input.buyerId) {
      throw new Error("Vendedores não podem comprar seus próprios produtos.");
    }
    if (itemIds.has(product.id)) {
      throw new Error("Pedido contém Produto duplicado.");
    }
    itemIds.add(product.id);
  }

  const items: OrderSnapshotItem[] = input.products.map((product) => ({
    productId: product.id,
    sellerId: product.sellerId,
    titleSnapshot: product.title,
    priceCentsSnapshot: product.priceCents,
    licenseSnapshot: product.license,
    productSlugSnapshot: product.slug,
    coverUrlSnapshot: product.coverUrl
  }));

  return {
    userId: input.buyerId,
    status: "PENDING" as const,
    totalCents: cart.totalCents,
    idempotencyKey: input.idempotencyKey,
    items
  };
}

export function approveDemoPayment(input: {
  orderStatus: "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
  paymentStatus?: "PENDING" | "APPROVED" | "FAILED" | "REFUNDED";
}) {
  if (input.orderStatus === "PAID" && input.paymentStatus === "APPROVED") {
    return { orderStatus: "PAID" as const, paymentStatus: "APPROVED" as const };
  }

  if (input.orderStatus !== "PENDING") {
    throw new Error("Pedido não pode receber pagamento demo.");
  }

  return { orderStatus: "PAID" as const, paymentStatus: "APPROVED" as const };
}
