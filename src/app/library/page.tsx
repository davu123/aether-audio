import Image from "next/image";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EmptyState } from "@/components/empty-state";

export const dynamic = "force-dynamic";

export default async function LibraryPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = value(params.q).toLowerCase();
  const license = value(params.license);
  const genre = value(params.genre);

  const orders = await prisma.order.findMany({
    where: { userId: user.id, status: "PAID" },
    include: {
      items: {
        include: {
          product: {
            include: { category: true }
          }
        }
      },
      downloads: true,
      payments: true
    },
    orderBy: { paidAt: "desc" }
  });

  const entries = orders.flatMap((order) =>
    order.items.map((item) => {
      const productDownloads = order.downloads.filter((download) => download.productId === item.productId);
      return { order, item, product: item.product, productDownloads };
    })
  );

  const filtered = entries.filter((entry) => {
    const matchesQuery =
      !q ||
      entry.item.titleSnapshot.toLowerCase().includes(q) ||
      entry.product.genre.toLowerCase().includes(q);
    const matchesLicense = !license || entry.item.licenseSnapshot === license;
    const matchesGenre = !genre || entry.product.genre === genre;
    return matchesQuery && matchesLicense && matchesGenre;
  });

  const licenses = [...new Set(entries.map((entry) => entry.item.licenseSnapshot))];
  const genres = [...new Set(entries.map((entry) => entry.product.genre))];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-cyan">Biblioteca</p>
        <h1 className="mt-3 text-4xl font-black">Produtos comprados</h1>
        <p className="mt-2 text-slate-400">
          Somente itens de pedidos pagos aparecem aqui.
        </p>
      </div>

      <form className="aether-panel grid gap-4 rounded-lg p-4 md:grid-cols-[1fr_12rem_12rem_auto]">
        <label className="flex items-center gap-3 rounded-md border border-white/10 bg-white/[0.06] px-3">
          <Search className="h-4 w-4 text-cyan" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar na biblioteca"
            className="h-10 w-full bg-transparent text-sm outline-none"
          />
        </label>
        <select name="license" defaultValue={license} className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm">
          <option value="">Licenças</option>
          {licenses.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <select name="genre" defaultValue={genre} className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm">
          <option value="">Gêneros</option>
          {genres.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <button className="aether-focus rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink">
          Filtrar
        </button>
      </form>

      {filtered.length ? (
        <div className="grid gap-4">
          {filtered.map((entry) => {
            const lastDownload = entry.productDownloads.at(-1);
            return (
              <article key={`${entry.order.id}-${entry.item.id}`} className="aether-panel grid gap-4 rounded-lg p-4 md:grid-cols-[5rem_1fr_auto] md:items-center">
                <div className="relative h-20 w-20 overflow-hidden rounded-md">
                  <Image src={entry.item.coverUrlSnapshot} alt="" fill sizes="80px" className="object-cover" />
                </div>
                <div>
                  <Link href={`/products/${entry.item.productSlugSnapshot}`} className="text-lg font-semibold hover:text-cyan">
                    {entry.item.titleSnapshot}
                  </Link>
                  <p className="mt-1 text-sm text-slate-400">
                    Comprado em {entry.order.paidAt?.toLocaleDateString("pt-BR")} - {entry.item.licenseSnapshot}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Último download: {lastDownload ? lastDownload.createdAt.toLocaleString("pt-BR") : "nenhum"}
                  </p>
                </div>
                <a
                  href={`/api/downloads/${entry.item.productId}`}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink"
                >
                  <Download className="h-4 w-4" />
                  Download
                </a>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState title="Biblioteca vazia" body="Finalize uma compra demo para liberar downloads protegidos." />
      )}

      <section className="aether-panel rounded-lg p-5">
        <h2 className="text-lg font-semibold">Histórico de pedidos</h2>
        <div className="mt-4 divide-y divide-white/10">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`} className="flex items-center justify-between gap-4 py-3 text-sm hover:text-cyan">
              <span>Pedido {order.id.slice(0, 8)}</span>
              <span>{order.status}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function value(input: string | string[] | undefined) {
  return Array.isArray(input) ? input[0] ?? "" : input ?? "";
}
