"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

export function FavoriteButton({
  productId,
  initial = false
}: {
  productId: string;
  initial?: boolean;
}) {
  const [favorite, setFavorite] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const response = await fetch(`/api/favorites/${productId}`, { method: "POST" });
    if (response.ok) {
      const data = (await response.json()) as { favorite: boolean };
      setFavorite(data.favorite);
    }
    setBusy(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className="aether-focus grid h-9 w-9 shrink-0 place-items-center rounded-md border border-white/10 text-slate-300 transition hover:border-cyan/40 hover:text-cyan disabled:opacity-60"
      title="Favoritar"
    >
      <Heart className={`h-4 w-4 ${favorite ? "fill-cyan text-cyan" : ""}`} />
    </button>
  );
}
