import Image from "next/image";
import Link from "next/link";
import { Headphones, Star } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { FavoriteButton } from "@/components/favorite-button";

export type ProductCardProduct = {
    id: string;
    title: string;
    slug: string;
    shortDescription: string;
    coverUrl: string;
    priceCents: number;
    genre: string;
    bpm: number | null;
    key: string | null;
    seller: { name: string; sellerProfile: { brandName: string; slug: string } | null };
    reviews?: { rating: number }[];
  };
type ProductCardProps = {
  product: ProductCardProduct;
  isFavorite?: boolean;
};

export function ProductCard({ product, isFavorite = false }: ProductCardProps) {
  const rating = product.reviews?.length
    ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
    : null;

  return (
    <article className="aether-panel group overflow-hidden rounded-lg">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3]">
        <Image
          src={product.coverUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-md border border-white/10 bg-ink/78 px-2 py-1 text-xs text-cyan backdrop-blur">
          {product.genre}
        </span>
      </Link>
      <div className="space-y-4 p-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link href={`/products/${product.slug}`} className="aether-focus rounded-md">
              <h3 className="line-clamp-1 font-semibold">{product.title}</h3>
            </Link>
            <FavoriteButton productId={product.id} initial={isFavorite} />
          </div>
          <Link
            href={`/sellers/${product.seller.sellerProfile?.slug ?? product.seller.name}`}
            className="mt-1 block text-xs text-slate-400 hover:text-cyan"
          >
            {product.seller.sellerProfile?.brandName ?? product.seller.name}
          </Link>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-400">
            {product.shortDescription}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-slate-300">
          {product.bpm ? (
            <span className="rounded-md bg-white/6 px-2 py-1">{product.bpm} BPM</span>
          ) : null}
          {product.key ? <span className="rounded-md bg-white/6 px-2 py-1">{product.key}</span> : null}
          {rating ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-white/6 px-2 py-1">
              <Star className="h-3 w-3 fill-cyan text-cyan" />
              {rating.toFixed(1)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-white/6 px-2 py-1">
              <Headphones className="h-3 w-3 text-cyan" />
              Demo
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-lg font-bold text-white">{formatMoney(product.priceCents)}</span>
          <AddToCartButton productId={product.id} compact />
        </div>
      </div>
    </article>
  );
}
