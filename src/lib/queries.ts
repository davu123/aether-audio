import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export const cartProductSelect = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  coverUrl: true,
  priceCents: true,
  genre: true,
  license: true,
  sellerId: true,
  status: true,
  seller: {
    select: {
      name: true,
      sellerProfile: {
        select: {
          brandName: true,
          slug: true
        }
      }
    }
  }
} satisfies Prisma.ProductSelect;

export type CartProductWithSeller = Prisma.ProductGetPayload<{
  select: typeof cartProductSelect;
}>;

export async function getPublishedProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: true,
      seller: { include: { sellerProfile: true } },
      reviews: { include: { user: true }, orderBy: { createdAt: "desc" } }
    }
  });
}

export async function getOrCreateCart(userId: string) {
  const existing = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { product: { select: cartProductSelect } },
        orderBy: { createdAt: "asc" }
      }
    }
  });
  if (existing) return existing;

  return prisma.cart.create({
    data: { userId },
    include: {
      items: {
        include: { product: { select: cartProductSelect } },
        orderBy: { createdAt: "asc" }
      }
    }
  });
}
