import { ProductForm } from "@/components/product-form";
import { requireSeller } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireSeller();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-cyan">Produto</p>
        <h1 className="mt-3 text-4xl font-black">Novo produto</h1>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
