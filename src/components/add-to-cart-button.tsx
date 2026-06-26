"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";

type AddToCartButtonProps = {
  productId: string;
  compact?: boolean;
};

function readGuestCart() {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem("aether_guest_cart") ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeGuestCart(ids: string[]) {
  window.localStorage.setItem("aether_guest_cart", JSON.stringify(ids));
  window.dispatchEvent(new Event("aether-cart-updated"));
}

export function AddToCartButton({ productId, compact = false }: AddToCartButtonProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function add() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId })
      });

      if (response.status === 401) {
        const cart = readGuestCart();
        if (!cart.includes(productId)) writeGuestCart([...cart, productId]);
        setMessage(cart.includes(productId) ? "Já está no Carrinho" : "Adicionado");
        return;
      }

      const data = (await response.json()) as { ok?: boolean; error?: string };
      setMessage(data.ok ? "Adicionado" : data.error ?? "Não foi possível adicionar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={add}
        disabled={busy}
        className={`aether-focus inline-flex items-center justify-center gap-2 rounded-md font-semibold transition disabled:cursor-wait disabled:opacity-60 ${
          compact
            ? "h-9 w-9 bg-cyan text-ink"
            : "bg-cyan px-4 py-2 text-sm text-ink hover:bg-cyan/90"
        }`}
        title="Adicionar ao carrinho"
      >
        <ShoppingCart className="h-4 w-4" />
        {compact ? null : "Adicionar"}
      </button>
      {message ? (
        <span className="absolute right-0 top-[calc(100%+0.35rem)] z-10 whitespace-nowrap rounded-md border border-white/10 bg-ink px-2 py-1 text-xs text-slate-200">
          {message}
        </span>
      ) : null}
    </div>
  );
}
