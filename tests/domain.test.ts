import { describe, expect, it } from "vitest";
import { assertCanAddToCart, calculateCart } from "../src/lib/domain/cart";
import { approveDemoPayment, createOrderSnapshot } from "../src/lib/domain/checkout";
import { assertCanDownload, canEditProduct } from "../src/lib/domain/permissions";
import { assertCanReviewProduct } from "../src/lib/domain/reviews";

const product = {
  id: "product-1",
  title: "Nebula Drift",
  sellerId: "seller-1",
  priceCents: 7900,
  status: "PUBLISHED" as const,
  license: "Licenca pessoal",
  slug: "nebula-drift",
  coverUrl: "/cover.svg"
};

describe("cart", () => {
  it("calcula o total no servidor", () => {
    const result = calculateCart([
      { product },
      { product: { ...product, id: "product-2", title: "Atlantis Pulse", priceCents: 11900 } }
    ]);

    expect(result.totalCents).toBe(19800);
  });

  it("impede duplicidade e compra de produto proprio", () => {
    expect(() =>
      assertCanAddToCart({ buyerId: "seller-1", product, existingProductIds: [] })
    ).toThrow("proprios");
    expect(() =>
      assertCanAddToCart({ buyerId: "buyer-1", product, existingProductIds: ["product-1"] })
    ).toThrow("carrinho");
  });
});

describe("checkout", () => {
  it("cria snapshot do pedido com titulo, preco e licenca", () => {
    const order = createOrderSnapshot({
      buyerId: "buyer-1",
      idempotencyKey: "idem-1",
      products: [product]
    });

    expect(order.totalCents).toBe(7900);
    expect(order.items[0]).toMatchObject({
      titleSnapshot: "Nebula Drift",
      priceCentsSnapshot: 7900,
      licenseSnapshot: "Licenca pessoal"
    });
  });

  it("aprova pagamento demo e deixa o pedido pago", () => {
    expect(approveDemoPayment({ orderStatus: "PENDING" })).toEqual({
      orderStatus: "PAID",
      paymentStatus: "APPROVED"
    });
  });
});

describe("permissions", () => {
  it("valida autorizacao de download por compra paga", () => {
    const paidOrder = {
      id: "order-1",
      userId: "buyer-1",
      status: "PAID" as const,
      items: [{ productId: "product-1" }]
    };

    expect(
      assertCanDownload({ userId: "buyer-1", productId: "product-1", orders: [paidOrder] })
    ).toBe(paidOrder);
    expect(() =>
      assertCanDownload({ userId: "buyer-2", productId: "product-1", orders: [paidOrder] })
    ).toThrow("Download permitido");
  });

  it("permite edicao apenas para dono ou administrador", () => {
    expect(canEditProduct({ id: "seller-1", role: "SELLER" }, { sellerId: "seller-1" })).toBe(true);
    expect(canEditProduct({ id: "seller-2", role: "SELLER" }, { sellerId: "seller-1" })).toBe(false);
    expect(canEditProduct({ id: "admin-1", role: "ADMIN" }, { sellerId: "seller-1" })).toBe(true);
  });

  it("permite avaliacao apenas de produto comprado e uma vez por usuario", () => {
    const orders = [
      {
        id: "order-1",
        userId: "buyer-1",
        status: "PAID" as const,
        items: [{ productId: "product-1" }]
      }
    ];

    expect(assertCanReviewProduct({ userId: "buyer-1", productId: "product-1", orders })).toBe(true);
    expect(() =>
      assertCanReviewProduct({
        userId: "buyer-1",
        productId: "product-1",
        orders,
        existingReview: { userId: "buyer-1", productId: "product-1" }
      })
    ).toThrow("Avaliacao ja registrada");
    expect(() =>
      assertCanReviewProduct({ userId: "buyer-1", productId: "product-2", orders })
    ).toThrow("pedidos pagos");
  });
});
