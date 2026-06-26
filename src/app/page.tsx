import Link from "next/link";
import { ArrowRight, Flame, Search, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, featured, trending, sellers] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } }
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      take: 4,
      orderBy: { publishedAt: "desc" },
      include: { seller: { include: { sellerProfile: true } }, reviews: true }
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      take: 4,
      orderBy: [{ orderItems: { _count: "desc" } }, { createdAt: "desc" }],
      include: { seller: { include: { sellerProfile: true } }, reviews: true }
    }),
    prisma.user.findMany({
      where: { role: "SELLER", sellerProfile: { isNot: null } },
      take: 3,
      include: {
        sellerProfile: true,
        products: { where: { status: "PUBLISHED" }, take: 3 }
      }
    })
  ]);

  return (
    <div className="space-y-14">
      <section className="grid min-h-[72vh] items-center gap-10 py-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-md border border-cyan/25 bg-cyan/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan">
            <Sparkles className="h-4 w-4" />
            Samples, presets e templates
          </span>
          <h1 className="mt-6 max-w-4xl text-5xl font-black leading-tight sm:text-6xl lg:text-7xl">
            Encontre sons digitais para produções{" "}
            <span className="aether-gradient-text">mais cinematográficas</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Marketplace premium para produtores comprarem packs, loops, presets, stems e templates
            com curadoria, demo de áudio e downloads protegidos.
          </p>
          <form action="/discover" className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-md border border-white/10 bg-white/[0.06] px-4">
              <Search className="h-5 w-5 text-cyan" />
              <input
                name="q"
                placeholder="Buscar por Nebula, Atlantis, techno, Ableton..."
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
              />
            </div>
            <button className="aether-focus inline-flex h-12 items-center justify-center gap-2 rounded-md bg-cyan px-5 font-bold text-ink">
              Buscar
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              ["Produtos publicados", featured.length + trending.length],
              ["Categorias", categories.length],
              ["Compra demo", "Aprovada"]
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-white/10 bg-white/[0.05] p-4">
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="aether-panel relative overflow-hidden rounded-lg p-5">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan/10 via-azure/10 to-violet/15" />
          <div className="relative space-y-4">
            {featured.slice(0, 3).map((product, index) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="flex items-center gap-4 rounded-lg border border-white/10 bg-ink/68 p-3 transition hover:border-cyan/35"
              >
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-md bg-gradient-to-br from-cyan via-azure to-violet text-xl font-black text-ink">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{product.title}</p>
                  <p className="mt-1 truncate text-sm text-slate-400">{product.shortDescription}</p>
                </div>
                <span className="text-sm font-semibold text-cyan">{formatMoney(product.priceCents)}</span>
              </Link>
            ))}
            <div className="grid grid-cols-3 gap-3 pt-2 text-center text-xs text-slate-300">
              <span className="rounded-md bg-white/[0.06] px-3 py-3">
                <ShieldCheck className="mx-auto mb-1 h-4 w-4 text-cyan" />
                Licença
              </span>
              <span className="rounded-md bg-white/[0.06] px-3 py-3">
                <Flame className="mx-auto mb-1 h-4 w-4 text-cyan" />
                Curadoria
              </span>
              <span className="rounded-md bg-white/[0.06] px-3 py-3">
                <SlidersHorizontal className="mx-auto mb-1 h-4 w-4 text-cyan" />
                Filtros
              </span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Categorias</h2>
            <p className="mt-1 text-sm text-slate-400">Acelere a busca por tipo de produto.</p>
          </div>
          <Link href="/discover" className="hidden text-sm text-cyan sm:block">
            Ver Catálogo
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/discover?category=${category.slug}`}
              className="aether-panel rounded-lg p-5 transition hover:border-cyan/35"
            >
              <p className="font-semibold">{category.name}</p>
              <p className="mt-2 line-clamp-2 text-sm text-slate-400">{category.description}</p>
              <p className="mt-4 text-xs text-cyan">{category._count.products} produtos</p>
            </Link>
          ))}
        </div>
      </section>

      <ProductSection title="Produtos em destaque" products={featured} />

      <section>
        <h2 className="text-2xl font-bold">Vendedores</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {sellers.map((seller) => (
            <Link
              key={seller.id}
              href={`/sellers/${seller.sellerProfile?.slug}`}
              className="aether-panel rounded-lg p-5 transition hover:border-cyan/35"
            >
              <p className="text-lg font-semibold">{seller.sellerProfile?.brandName}</p>
              <p className="mt-2 line-clamp-3 text-sm text-slate-400">{seller.sellerProfile?.bio}</p>
              <p className="mt-4 text-sm text-cyan">{seller.products.length} produtos publicados</p>
            </Link>
          ))}
        </div>
      </section>

      <ProductSection title="Produtos em alta" products={trending} />
    </div>
  );
}

function ProductSection({
  title,
  products
}: {
  title: string;
  products: ProductCardProduct[];
}) {
  return (
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href="/discover" className="text-sm text-cyan">
          Explorar
        </Link>
      </div>
      {products.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <EmptyState title="Catálogo aguardando produtos" body="Publique e aprove produtos para preencher esta vitrine." />
      )}
    </section>
  );
}
