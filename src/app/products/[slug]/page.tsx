import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Music2, Star, Tags } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPublishedProductBySlug } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { FavoriteButton } from "@/components/favorite-button";
import { createReviewAction } from "@/app/actions/market";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, user] = await Promise.all([getPublishedProductBySlug(slug), getCurrentUser()]);
  if (!product) notFound();

  const [favorite, owned, existingReview] = user
    ? await Promise.all([
        prisma.favorite.findUnique({
          where: { userId_productId: { userId: user.id, productId: product.id } }
        }),
        prisma.order.findFirst({
          where: {
            userId: user.id,
            status: "PAID",
            items: { some: { productId: product.id } }
          }
        }),
        prisma.review.findUnique({
          where: { userId_productId: { userId: user.id, productId: product.id } }
        })
      ])
    : [null, null, null];

  const average = product.reviews.length
    ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
    : null;

  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="aether-panel overflow-hidden rounded-lg">
          <div className="relative aspect-square">
            <Image src={product.coverUrl} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div className="border-t border-white/10 p-5">
            <div className="flex items-center gap-2 text-sm text-cyan">
              <Music2 className="h-4 w-4" />
              Demonstração
            </div>
            <audio controls preload="metadata" src={product.demoAudioUrl} className="mt-4" />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <Link
              href={`/sellers/${product.seller.sellerProfile?.slug}`}
              className="text-sm text-cyan hover:text-cyan/80"
            >
              {product.seller.sellerProfile?.brandName ?? product.seller.name}
            </Link>
            <h1 className="mt-3 text-4xl font-black">{product.title}</h1>
            <p className="mt-4 text-lg leading-8 text-slate-300">{product.shortDescription}</p>
          </div>

          <div className="aether-panel rounded-lg p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-slate-400">Preço</p>
                <p className="text-3xl font-black text-white">{formatMoney(product.priceCents)}</p>
              </div>
              <div className="flex items-center gap-2">
                <FavoriteButton productId={product.id} initial={Boolean(favorite)} />
                <AddToCartButton productId={product.id} />
              </div>
            </div>
            {owned ? (
              <a
                href={`/api/downloads/${product.id}`}
                className="mt-4 inline-flex items-center gap-2 rounded-md border border-cyan/30 px-4 py-2 text-sm font-semibold text-cyan"
              >
                <Download className="h-4 w-4" />
                Download protegido
              </a>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Categoria", product.category.name],
              ["Gênero", product.genre],
              ["BPM", product.bpm ? String(product.bpm) : "Livre"],
              ["Tonalidade", product.key ?? "Livre"],
              ["DAW", product.daw ?? "Multiplataforma"],
              ["Formato", product.format],
              ["Licença", product.license],
              ["Status", product.status]
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-white/10 bg-white/[0.05] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
                <p className="mt-2 font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_0.45fr]">
        <div className="aether-panel rounded-lg p-6">
          <h2 className="text-2xl font-bold">Descrição completa</h2>
          <p className="mt-4 whitespace-pre-line leading-8 text-slate-300">{product.description}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-white/[0.06] px-3 py-2 text-sm text-slate-300">
                <Tags className="h-3 w-3 text-cyan" />
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="aether-panel rounded-lg p-6">
          <h2 className="text-2xl font-bold">Avaliações</h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
            <Star className="h-4 w-4 fill-cyan text-cyan" />
            {average ? `${average.toFixed(1)} de 5` : "Sem Avaliações"}
          </p>
          <div className="mt-5 space-y-4">
            {product.reviews.map((review) => (
              <div key={review.id} className="rounded-md border border-white/10 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{review.user.name}</p>
                  <p className="text-sm text-cyan">{review.rating}/5</p>
                </div>
                <p className="mt-2 text-sm text-slate-400">{review.comment}</p>
              </div>
            ))}
          </div>
          {owned && !existingReview ? (
            <form action={createReviewAction} className="mt-5 grid gap-3">
              <input type="hidden" name="productId" value={product.id} />
              <select name="rating" className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} estrelas
                  </option>
                ))}
              </select>
              <textarea
                name="comment"
                rows={3}
                placeholder="Compartilhe sua experiência"
                className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm"
              />
              <button className="aether-focus rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink">
                Avaliar
              </button>
            </form>
          ) : null}
        </div>
      </section>
    </div>
  );
}
