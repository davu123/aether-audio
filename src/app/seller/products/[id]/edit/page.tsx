import { notFound } from "next/navigation";
import { ProductForm } from "@/components/product-form";
import { requireSeller } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canEditProduct } from "@/lib/domain/permissions";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSeller();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } })
  ]);

  if (!product || !canEditProduct(user, product)) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-cyan">Produto</p>
        <h1 className="mt-3 text-4xl font-black">Editar produto</h1>
      </div>
      <ProductForm categories={categories} product={product} />
    </div>
  );
}
