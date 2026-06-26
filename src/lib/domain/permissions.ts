export type DomainUser = {
  id: string;
  role: "BUYER" | "SELLER" | "ADMIN";
};

export type DomainProductOwner = {
  sellerId: string;
};

export function canEditProduct(user: DomainUser, product: DomainProductOwner) {
  return user.role === "ADMIN" || product.sellerId === user.id;
}

export type PaidOrderForAccess = {
  id: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
  userId: string;
  items: { productId: string }[];
};

export function findPaidOrderForProduct(input: {
  userId: string;
  productId: string;
  orders: PaidOrderForAccess[];
}) {
  return input.orders.find(
    (order) =>
      order.userId === input.userId &&
      order.status === "PAID" &&
      order.items.some((item) => item.productId === input.productId)
  );
}

export function assertCanDownload(input: {
  userId: string;
  productId: string;
  orders: PaidOrderForAccess[];
}) {
  const order = findPaidOrderForProduct(input);
  if (!order) {
    throw new Error("Download permitido apenas para compras pagas.");
  }
  return order;
}
