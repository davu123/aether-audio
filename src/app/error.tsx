"use client";

import { AlertTriangle } from "lucide-react";

export default function Error({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="grid min-h-[55vh] place-items-center">
      <div className="aether-panel max-w-md rounded-lg p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-cyan" />
        <h2 className="mt-4 text-xl font-semibold">Algo saiu fora do compasso</h2>
        <p className="mt-2 text-sm text-slate-400">
          A página encontrou um erro inesperado. Tente novamente.
        </p>
        <button
          onClick={reset}
          className="aether-focus mt-5 rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
