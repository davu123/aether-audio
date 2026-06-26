"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import type { AdminAction, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin, requireSeller, requireUser } from "@/lib/auth";
import { approveDemoPayment, createOrderSnapshot } from "@/lib/domain/checkout";
import { assertCanReviewProduct } from "@/lib/domain/reviews";
import { canEditProduct } from "@/lib/domain/permissions";
import { cartProductSelect } from "@/lib/queries";
import { slugify } from "@/lib/slug";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function intValue(formData: FormData, key: string) {
  const raw = text(formData, key);
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function tagList(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export async function saveProductAction(formData: FormData) {
  const user = await requireSeller();
  const productId = text(formData, "productId");
  const title = text(formData, "title");
  const baseSlug = slugify(text(formData, "slug") || title);
  const categoryId = text(formData, "categoryId");
  const intent = text(formData, "intent");

  const data = {
    title,
    slug: productId ? baseSlug : `${baseSlug}-${Date.now().toString(36)}`,
    shortDescription: text(formData, "shortDescription"),
    description: text(formData, "description"),
    genre: text(formData, "genre"),
    bpm: intValue(formData, "bpm"),
    key: text(formData, "key") || null,
    daw: text(formData, "daw") || null,
    format: text(formData, "format") || "WAV",
    priceCents: Math.max(0, Math.round(Number.parseFloat(text(formData, "price") || "0") * 100)),
    license: text(formData, "license") || "Licença pessoal",
    tags: tagList(text(formData, "tags")),
    coverUrl: text(formData, "coverUrl") || `/api/media/cover/${baseSlug}`,
    demoAudioUrl: text(formData, "demoAudioUrl") || `/api/media/demo/${baseSlug}`,
    privateFileKey: text(formData, "privateFileKey") || `private/products/${baseSlug}.zip`,
    categoryId,
    status: intent === "review" ? ("PENDING_REVIEW" as const) : ("DRAFT" as const),
    rejectionReason: null
  };

  if (!title || !categoryId || !data.shortDescription || !data.description) {
    redirect(productId ? `/seller/products/${productId}/edit?error=invalid` : "/seller/products/new?error=invalid");
  }

  if (productId) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !canEditProduct(user, product)) redirect("/seller");

    await prisma.product.update({
      where: { id: productId },
      data
    });
    revalidatePath(`/products/${data.slug}`);
    redirect("/seller?updated=1");
  }

  await prisma.product.create({
    data: {
      ...data,
      sellerId: user.id,
      media: {
        create: [
          { type: "cover", url: data.coverUrl },
          { type: "demo", url: data.demoAudioUrl },
          { type: "source", url: data.privateFileKey, isPrivate: true }
        ]
      }
    }
  });
  redirect("/seller?created=1");
}

export async function checkoutDemoAction(formData: FormData) {
  const user = await requireUser();
  const idempotencyKey = text(formData, "idempotencyKey") || randomUUID();

  const orderId = await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({ where: { idempotencyKey } });
    if (existing) {
      if (existing.status === "PENDING") {
        const result = approveDemoPayment({ orderStatus: existing.status });
        await tx.payment.upsert({
          where: { idempotencyKey },
          update: { status: result.paymentStatus },
          create: {
            orderId: existing.id,
            amountCents: existing.totalCents,
            idempotencyKey,
            status: result.paymentStatus,
            metadata: { mode: "demo", idempotent: true }
          }
        });
        await tx.order.update({
          where: { id: existing.id },
          data: { status: result.orderStatus, paidAt: new Date() }
        });
      }
      return existing.id;
    }

    const cart = await tx.cart.findFirst({
      where: { userId: user.id },
      include: {
        items: {
          include: { product: { select: cartProductSelect } },
          orderBy: { createdAt: "asc" }
        }
      }
    });

    const products =
      cart?.items
        .map((item) => item.product)
        .filter((product) => product.status === "PUBLISHED") ?? [];

    const snapshot = createOrderSnapshot({
      buyerId: user.id,
      idempotencyKey,
      products
    });

    const order = await tx.order.create({
      data: {
        userId: snapshot.userId,
        status: snapshot.status,
        totalCents: snapshot.totalCents,
        idempotencyKey,
        items: {
          create: snapshot.items
        }
      }
    });

    const result = approveDemoPayment({ orderStatus: "PENDING" });
    await tx.payment.create({
      data: {
        orderId: order.id,
        amountCents: snapshot.totalCents,
        idempotencyKey,
        status: result.paymentStatus,
        metadata: { mode: "demo" }
      }
    });

    await tx.order.update({
      where: { id: order.id },
      data: { status: result.orderStatus, paidAt: new Date() }
    });

    if (cart) {
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    }

    return order.id;
  });

  revalidatePath("/library");
  revalidatePath("/cart");
  redirect(`/orders/${orderId}?paid=1`);
}

export async function createReviewAction(formData: FormData) {
  const user = await requireUser();
  const productId = text(formData, "productId");
  const rating = Math.max(1, Math.min(5, intValue(formData, "rating") ?? 5));
  const comment = text(formData, "comment");

  const [orders, existingReview, product] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      include: { items: { select: { productId: true } } }
    }),
    prisma.review.findUnique({ where: { userId_productId: { userId: user.id, productId } } }),
    prisma.product.findUnique({ where: { id: productId } })
  ]);

  assertCanReviewProduct({ userId: user.id, productId, orders, existingReview });

  await prisma.review.create({
    data: { userId: user.id, productId, rating, comment: comment || "Produto excelente." }
  });

  if (product) revalidatePath(`/products/${product.slug}`);
}

export async function requestPayoutAction(formData: FormData) {
  const user = await requireSeller();
  const amountCents = Math.max(0, Math.round(Number.parseFloat(text(formData, "amount") || "0") * 100));
  if (amountCents <= 0) redirect("/seller?error=payout");

  await prisma.payoutRequest.create({
    data: {
      sellerId: user.id,
      amountCents,
      note: text(formData, "note") || null
    }
  });

  revalidatePath("/seller");
  redirect("/seller?payout=1");
}

async function audit(actorId: string, action: AdminAction, targetId: string, metadata?: Prisma.InputJsonValue) {
  await prisma.adminAuditLog.create({
    data: { actorId, action, targetId, metadata: metadata ?? undefined }
  });
}

export async function approveProductAction(formData: FormData) {
  const admin = await requireAdmin();
  const productId = text(formData, "productId");
  await prisma.product.update({
    where: { id: productId },
    data: { status: "PUBLISHED", rejectionReason: null, publishedAt: new Date() }
  });
  await audit(admin.id, "PRODUCT_APPROVED", productId);
  revalidatePath("/admin");
  revalidatePath("/discover");
}

export async function rejectProductAction(formData: FormData) {
  const admin = await requireAdmin();
  const productId = text(formData, "productId");
  const reason = text(formData, "reason") || "Ajustes solicitados pelo time de curadoria.";
  await prisma.product.update({
    where: { id: productId },
    data: { status: "REJECTED", rejectionReason: reason }
  });
  await audit(admin.id, "PRODUCT_REJECTED", productId, { reason });
  revalidatePath("/admin");
}

export async function archiveProductAction(formData: FormData) {
  const admin = await requireAdmin();
  const productId = text(formData, "productId");
  await prisma.product.update({ where: { id: productId }, data: { status: "ARCHIVED" } });
  await audit(admin.id, "PRODUCT_ARCHIVED", productId);
  revalidatePath("/admin");
  revalidatePath("/discover");
}

export async function saveCategoryAction(formData: FormData) {
  const admin = await requireAdmin();
  const categoryId = text(formData, "categoryId");
  const name = text(formData, "name");
  const slug = slugify(text(formData, "slug") || name);
  const description = text(formData, "description");

  if (categoryId) {
    await prisma.category.update({
      where: { id: categoryId },
      data: { name, slug, description }
    });
    await audit(admin.id, "CATEGORY_UPDATED", categoryId);
  } else {
    const category = await prisma.category.create({
      data: { name, slug, description }
    });
    await audit(admin.id, "CATEGORY_CREATED", category.id);
  }
  revalidatePath("/admin");
  revalidatePath("/discover");
}

export async function deleteCategoryAction(formData: FormData) {
  const admin = await requireAdmin();
  const categoryId = text(formData, "categoryId");
  const products = await prisma.product.count({ where: { categoryId } });
  if (products > 0) {
    redirect("/admin?error=category-in-use");
  }

  await prisma.category.delete({ where: { id: categoryId } });
  await audit(admin.id, "CATEGORY_DELETED", categoryId);
  revalidatePath("/admin");
  revalidatePath("/discover");
}

export async function toggleUserBlockAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = text(formData, "userId");
  if (userId === admin.id) {
    redirect("/admin?error=self-block");
  }
  const blocked = text(formData, "blocked") === "true";
  await prisma.user.update({ where: { id: userId }, data: { isBlocked: !blocked } });
  await audit(admin.id, blocked ? "USER_UNBLOCKED" : "USER_BLOCKED", userId);
  revalidatePath("/admin");
}
