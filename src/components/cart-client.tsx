"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Loader2, ShoppingBag, Trash2 } from "lucide-react";
import { formatMoney } from "@/lib/money";
import type { CartProductWithSeller } from "@/lib/queries";

type CartClientProps = {
  authenticated: boolean;
  initialItems: CartProductWithSeller[];
  initialTotalCents: number;
};

function readGuestCart() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem("aether_guest_cart") ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeGuestCart(ids: string[]) {
  window.localStorage.setItem("aether_guest_cart", JSON.stringify(ids));
}

function sellerName(item: CartProductWithSeller) {
  return item.seller?.sellerProfile?.brandName ?? item.seller?.name ?? "Vendedor";
}

export function CartClient({
  authenticated,
  initialItems,
  initialTotalCents
}: CartClientProps) {
  const [items, setItems] = useState<CartProductWithSeller[]>(initialItems);
  const [totalCents, setTotalCents] = useState(initialTotalCents);
  const [loading, setLoading] = useState(!authenticated);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    async function loadGuest() {
      if (authenticated) return;
      const ids = readGuestCart();
      if (!ids.length) {
        setLoading(false);
        return;
      }
      const response = await fetch(`/api/products/bulk?ids=${ids.join(",")}`);
      const data = (await response.json()) as { items: CartProductWithSeller[]; totalCents: number };
      setItems(data.items);
      setTotalCents(data.totalCents);
      setLoading(false);
    }

    async function syncGuestToUser() {
      if (!authenticated) return;
      const ids = readGuestCart();
      if (!ids.length) return;
      setSyncing(true);
      for (const productId of ids) {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId })
        });
      }
      writeGuestCart([]);
      window.location.reload();
    }

    void loadGuest();
    void syncGuestToUser();
  }, [authenticated]);

  const canCheckout = authenticated && items.length > 0;
  const calculatedTotal = useMemo(
    () => items.reduce((sum, item) => sum + item.priceCents, 0),
    [items]
  );
  const displayTotal = authenticated ? totalCents : calculatedTotal;

  async function remove(productId: string) {
    if (authenticated) {
      await fetch(`/api/cart/${productId}`, { method: "DELETE" });
    } else {
      writeGuestCart(readGuestCart().filter((id) => id !== productId));
    }
    const next = items.filter((item) => item.id !== productId);
    setItems(next);
    setTotalCents(next.reduce((sum, item) => sum + item.priceCents, 0));
  }

  if (loading) {
    return (
      <div className="aether-panel grid min-h-64 place-items-center rounded-lg p-8">
        <span className="inline-flex items-center gap-2 text-sm text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-cyan" />
          Carregando carrinho
        </span>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section className="space-y-3">
        {syncing ? (
          <div className="rounded-md border border-cyan/25 bg-cyan/10 px-4 py-3 text-sm text-cyan">
            Sincronizando carrinho local com sua conta.
          </div>
        ) : null}
        {items.length ? (
          items.map((item) => (
            <article key={item.id} className="aether-panel flex gap-4 rounded-lg p-4">
              <Link href={`/products/${item.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md">
                <Image src={item.coverUrl} alt="" fill sizes="96px" className="object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.slug}`} className="font-semibold hover:text-cyan">
                  {item.title}
                </Link>
                <p className="mt-1 line-clamp-2 text-sm text-slate-400">{item.shortDescription}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {item.genre} por {sellerName(item)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end justify-between">
                <p className="font-bold">{formatMoney(item.priceCents)}</p>
                <button
                  onClick={() => void remove(item.id)}
                  className="aether-focus grid h-9 w-9 place-items-center rounded-md border border-white/10 text-slate-400 hover:border-red-400/40 hover:text-red-200"
                  title="Remover"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="aether-panel rounded-lg p-8 text-center">
            <ShoppingBag className="mx-auto h-9 w-9 text-cyan" />
            <h2 className="mt-4 text-xl font-semibold">Carrinho vazio</h2>
            <p className="mt-2 text-sm text-slate-400">
              Explore o Catálogo e adicione produtos para concluir a compra demo.
            </p>
            <Link href="/discover" className="mt-5 inline-flex rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink">
              Explorar Catálogo
            </Link>
          </div>
        )}
      </section>

      <aside className="aether-panel h-fit rounded-lg p-5">
        <h2 className="text-lg font-semibold">Resumo</h2>
        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between text-slate-400">
            <span>Itens</span>
            <span>{items.length}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Subtotal</span>
            <span>{formatMoney(displayTotal)}</span>
          </div>
          <div className="border-t border-white/10 pt-3">
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span>{formatMoney(displayTotal)}</span>
            </div>
          </div>
        </div>
        {authenticated ? (
          <Link
            href="/checkout"
            aria-disabled={!canCheckout}
            className={`mt-6 flex w-full justify-center rounded-md px-4 py-3 text-sm font-semibold ${
              canCheckout ? "bg-cyan text-ink" : "pointer-events-none bg-white/10 text-slate-500"
            }`}
          >
            Finalizar compra
          </Link>
        ) : (
          <Link
            href="/login?next=/cart"
            className="mt-6 flex w-full justify-center rounded-md bg-cyan px-4 py-3 text-sm font-semibold text-ink"
          >
            Entrar para comprar
          </Link>
        )}
      </aside>
    </div>
  );
}
