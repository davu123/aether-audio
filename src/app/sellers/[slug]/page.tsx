import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";

export const dynamic = "force-dynamic";

export default async function SellerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seller = await prisma.user.findFirst({
    where: { sellerProfile: { slug } },
    include: {
      sellerProfile: true,
      products: {
        where: { status: "PUBLISHED" },
        include: { seller: { include: { sellerProfile: true } }, reviews: true },
        orderBy: { publishedAt: "desc" }
      }
    }
  });

  if (!seller?.sellerProfile) notFound();

  return (
    <div className="space-y-8">
      <section className="aether-panel overflow-hidden rounded-lg p-8">
        <div className="max-w-3xl">
          <p className="text-sm uppercase tracking-[0.28em] text-cyan">Vendedor</p>
          <h1 className="mt-4 text-4xl font-black">{seller.sellerProfile.brandName}</h1>
          <p className="mt-4 leading-8 text-slate-300">{seller.sellerProfile.bio}</p>
          {seller.sellerProfile.website ? (
            <a href={seller.sellerProfile.website} className="mt-4 inline-flex text-sm text-cyan">
              {seller.sellerProfile.website}
            </a>
          ) : null}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Produtos publicados</h2>
        {seller.products.length ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {seller.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState title="Vendedor sem Produtos publicados" body="Os próximos lançamentos aparecerão aqui." />
          </div>
        )}
      </section>
    </div>
  );
}
