import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[55vh] place-items-center">
      <div className="aether-panel max-w-md rounded-lg p-6 text-center">
        <p className="text-sm uppercase tracking-[0.35em] text-cyan">404</p>
        <h1 className="mt-3 text-2xl font-semibold">Página não encontrada</h1>
        <p className="mt-2 text-sm text-slate-400">
          Esse link não existe ou saiu do Catálogo.
        </p>
        <Link
          href="/discover"
          className="aether-focus mt-5 inline-flex rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink"
        >
          Explorar Catálogo
        </Link>
      </div>
    </div>
  );
}
