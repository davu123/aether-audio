import Link from "next/link";
import { Music2 } from "lucide-react";
import { loginAction } from "@/app/actions/auth";

export default function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <div className="aether-panel w-full max-w-md rounded-lg p-6">
        <Music2 className="h-8 w-8 text-cyan" />
        <h1 className="mt-5 text-2xl font-semibold">Entrar</h1>
        <p className="mt-2 text-sm text-slate-400">
          Acesse sua Biblioteca, Carrinho e painéis da Aether Audio.
        </p>
        <ErrorMessage searchParams={searchParams} />
        <LoginForm searchParams={searchParams} />
        <p className="mt-5 text-sm text-slate-400">
          Ainda não tem conta?{" "}
          <Link href="/register" className="text-cyan">
            Criar conta
          </Link>
        </p>
      </div>
    </div>
  );
}

async function LoginForm({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  return (
    <form action={loginAction} className="mt-6 grid gap-4">
      <input type="hidden" name="next" value={params.next ?? ""} />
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
          required
          className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2"
        />
      </label>
      <button className="aether-focus rounded-md bg-cyan px-4 py-3 font-semibold text-ink">
        Entrar
      </button>
    </form>
  );
}

async function ErrorMessage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  if (!params.error) return null;
  return (
    <p className="mt-4 rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
      E-mail, senha ou usuário bloqueado inválidos.
    </p>
  );
}
