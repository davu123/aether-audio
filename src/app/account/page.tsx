import Link from "next/link";
import { Heart, ShieldCheck, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await requireUser();
  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: {
      product: {
        include: { seller: { include: { sellerProfile: true } }, reviews: true }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-8">
      <section className="aether-panel rounded-lg p-6">
        <UserRound className="h-9 w-9 text-cyan" />
        <h1 className="mt-4 text-3xl font-black">{user.name}</h1>
        <p className="mt-2 text-slate-400">{user.email}</p>
        <div className="mt-5 flex flex-wrap gap-2 text-sm">
          <span className="inline-flex items-center gap-2 rounded-md border border-white/10 px-3 py-2">
            <ShieldCheck className="h-4 w-4 text-cyan" />
            {user.role}
          </span>
          <Link href="/library" className="rounded-md border border-white/10 px-3 py-2 text-slate-300">
            Biblioteca
          </Link>
          <Link href="/cart" className="rounded-md border border-white/10 px-3 py-2 text-slate-300">
            Carrinho
          </Link>
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <Heart className="h-5 w-5 text-cyan" />
          Favoritos
        </h2>
        {favorites.length ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {favorites.map((favorite) => (
              <ProductCard key={favorite.id} product={favorite.product} isFavorite />
            ))}
          </div>
        ) : (
          <div className="aether-panel mt-5 rounded-lg p-6 text-sm text-slate-400">
            Seus produtos favoritos aparecerão aqui.
          </div>
        )}
      </section>
    </div>
  );
}
