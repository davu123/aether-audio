import Link from "next/link";
import { UserPlus } from "lucide-react";
import { registerAction } from "@/app/actions/auth";

export default function RegisterPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <div className="aether-panel w-full max-w-lg rounded-lg p-6">
        <UserPlus className="h-8 w-8 text-cyan" />
        <h1 className="mt-5 text-2xl font-semibold">Criar conta</h1>
        <p className="mt-2 text-sm text-slate-400">
          Entre como comprador ou vendedor para publicar produtos digitais.
        </p>
        <ErrorMessage searchParams={searchParams} />
        <form action={registerAction} className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm">
            Nome
            <input
              name="name"
              required
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Email
            <input
              name="email"
              type="email"
              required
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Senha
            <input
              name="password"
              type="password"
              minLength={8}
              required
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Perfil
            <select
              name="role"
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
            >
              <option value="BUYER">Comprador</option>
              <option value="SELLER">Vendedor</option>
            </select>
          </label>
          <button className="aether-focus rounded-md bg-cyan px-4 py-3 font-semibold text-ink">
            Criar conta
          </button>
        </form>
        <p className="mt-5 text-sm text-slate-400">
          Já tem conta?{" "}
          <Link href="/login" className="text-cyan">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}

async function ErrorMessage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  if (!params.error) return null;
  const message =
    params.error === "exists" ? "Este e-mail já está cadastrado." : "Confira os dados informados.";
  return (
    <p className="mt-4 rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
      {message}
    </p>
  );
}
