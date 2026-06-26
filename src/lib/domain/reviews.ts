import { findPaidOrderForProduct, type PaidOrderForAccess } from "@/lib/domain/permissions";

export function assertCanReviewProduct(input: {
  userId: string;
  productId: string;
  orders: PaidOrderForAccess[];
  existingReview?: { userId: string; productId: string } | null;
}) {
  if (input.existingReview) {
    throw new Error("Avaliação já registrada para este Produto.");
  }

  const paidOrder = findPaidOrderForProduct(input);
  if (!paidOrder) {
    throw new Error("Apenas compradores com pedidos pagos podem avaliar.");
  }

  return true;
}
