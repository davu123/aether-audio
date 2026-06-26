export type CartProduct = {
  id: string;
  title: string;
  sellerId: string;
  priceCents: number;
  status: "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "REJECTED" | "ARCHIVED";
};

export type CartLine = {
  product: CartProduct;
};

export function calculateCart(items: CartLine[]) {
  const subtotalCents = items.reduce((sum, item) => sum + item.product.priceCents, 0);
  return {
    items: items.map((item) => ({
      productId: item.product.id,
      title: item.product.title,
      priceCents: item.product.priceCents
    })),
    subtotalCents,
    totalCents: subtotalCents
  };
}

export function assertCanAddToCart(input: {
  buyerId?: string | null;
  product: CartProduct;
  existingProductIds: string[];
}) {
  if (input.product.status !== "PUBLISHED") {
    throw new Error("Este Produto ainda não está publicado.");
  }

  if (input.buyerId && input.product.sellerId === input.buyerId) {
    throw new Error("Vendedores não podem comprar seus próprios produtos.");
  }

  if (input.existingProductIds.includes(input.product.id)) {
    throw new Error("Este Produto já está no Carrinho.");
  }
}
