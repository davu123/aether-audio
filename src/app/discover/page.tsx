import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";

export const dynamic = "force-dynamic";

const pageSize = 8;

export default async function DiscoverPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = value(params.q);
  const category = value(params.category);
  const genre = value(params.genre);
  const bpmMin = toNumber(value(params.bpmMin));
  const bpmMax = toNumber(value(params.bpmMax));
  const key = value(params.key);
  const daw = value(params.daw);
  const license = value(params.license);
  const priceMax = toNumber(value(params.priceMax));
  const page = Math.max(1, toNumber(value(params.page)) ?? 1);

  const where = {
    status: "PUBLISHED" as const,
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { shortDescription: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
            { tags: { has: q } }
          ]
        }
      : {}),
    ...(category ? { category: { slug: category } } : {}),
    ...(genre ? { genre } : {}),
    ...(key ? { key } : {}),
    ...(daw ? { daw } : {}),
    ...(license ? { license: { contains: license, mode: "insensitive" as const } } : {}),
    ...(priceMax ? { priceCents: { lte: priceMax * 100 } } : {}),
    ...(bpmMin || bpmMax
      ? {
          bpm: {
            ...(bpmMin ? { gte: bpmMin } : {}),
            ...(bpmMax ? { lte: bpmMax } : {})
          }
        }
      : {})
  };

  const [products, total, categories, facets] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { seller: { include: { sellerProfile: true } }, reviews: true },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      select: { genre: true, daw: true, key: true, license: true },
      distinct: ["genre", "daw", "key", "license"]
    })
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-md border border-cyan/25 bg-cyan/10 px-3 py-2 text-xs uppercase tracking-[0.22em] text-cyan">
            <SlidersHorizontal className="h-4 w-4" />
            Catálogo
          </span>
          <h1 className="mt-4 text-4xl font-black">Descubra sons prontos para produzir</h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Filtre por categoria, gênero, BPM, tonalidade, DAW, licença e preço.
          </p>
        </div>
      </section>

      <form className="aether-panel grid gap-4 rounded-lg p-4 lg:grid-cols-6">
        <label className="grid gap-2 text-sm lg:col-span-2">
          Busca
          <input
            name="q"
            defaultValue={q}
            placeholder="Nebula, deep, Ableton..."
            className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
          />
        </label>
        <FilterSelect name="category" label="Categoria" value={category}>
          <option value="">Todas</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect name="genre" label="Gênero" value={genre}>
          <option value="">Todos</option>
          {[...new Set(facets.map((item) => item.genre).filter(Boolean))].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </FilterSelect>
        <label className="grid gap-2 text-sm">
          BPM min
          <input
            name="bpmMin"
            inputMode="numeric"
            defaultValue={bpmMin ?? ""}
            className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
          />
        </label>
        <label className="grid gap-2 text-sm">
          BPM max
          <input
            name="bpmMax"
            inputMode="numeric"
            defaultValue={bpmMax ?? ""}
            className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
          />
        </label>
        <FilterSelect name="key" label="Tonalidade" value={key}>
          <option value="">Todas</option>
          {[...new Set(facets.map((item) => item.key).filter(Boolean))].map((item) => (
            <option key={item} value={item ?? ""}>
              {item}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect name="daw" label="DAW" value={daw}>
          <option value="">Todas</option>
          {[...new Set(facets.map((item) => item.daw).filter(Boolean))].map((item) => (
            <option key={item} value={item ?? ""}>
              {item}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect name="license" label="Licença" value={license}>
          <option value="">Todas</option>
          {[...new Set(facets.map((item) => item.license).filter(Boolean))].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </FilterSelect>
        <label className="grid gap-2 text-sm">
          Preço até
          <input
            name="priceMax"
            inputMode="decimal"
            defaultValue={priceMax ?? ""}
            className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
          />
        </label>
        <div className="flex items-end gap-2">
          <button className="aether-focus h-10 flex-1 rounded-md bg-cyan px-4 text-sm font-semibold text-ink">
            Filtrar
          </button>
          <Link
            href="/discover"
            className="grid h-10 place-items-center rounded-md border border-white/10 px-3 text-sm text-slate-300"
          >
            Limpar
          </Link>
        </div>
      </form>

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{total} produtos encontrados</p>
        <p className="text-sm text-slate-400">
          Página {page} de {totalPages}
        </p>
      </div>

      {products.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <EmptyState title="Nenhum produto encontrado" body="Ajuste os filtros ou tente outra busca." />
      )}

      <div className="flex justify-center gap-2">
        {page > 1 ? <PageLink params={params} page={page - 1} label="Anterior" /> : null}
        {page < totalPages ? <PageLink params={params} page={page + 1} label="Próxima" /> : null}
      </div>
    </div>
  );
}

function value(input: string | string[] | undefined) {
  return Array.isArray(input) ? input[0] ?? "" : input ?? "";
}

function toNumber(input: string) {
  if (!input) return null;
  const parsed = Number(input);
  return Number.isFinite(parsed) ? parsed : null;
}

function FilterSelect({
  name,
  label,
  value,
  children
}: {
  name: string;
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm">
      {label}
      <select
        name={name}
        defaultValue={value}
        className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
      >
        {children}
      </select>
    </label>
  );
}

function PageLink({
  params,
  page,
  label
}: {
  params: Record<string, string | string[] | undefined>;
  page: number;
  label: string;
}) {
  const url = new URLSearchParams();
  Object.entries(params).forEach(([key, paramValue]) => {
    if (key !== "page" && typeof paramValue === "string" && paramValue) {
      url.set(key, paramValue);
    }
  });
  url.set("page", String(page));
  return (
    <Link href={`/discover?${url.toString()}`} className="rounded-md border border-white/10 px-4 py-2 text-sm">
      {label}
    </Link>
  );
}
