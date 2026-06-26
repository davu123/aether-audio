import Link from "next/link";
import { Menu, Search, ShoppingCart, Sparkles, UserRound } from "lucide-react";
import { MobileMenu } from "@/components/mobile-menu";
import { logoutAction } from "@/app/actions/auth";

type HeaderUser = {
  name: string;
  role: "BUYER" | "SELLER" | "ADMIN";
};

const links = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Catálogo" },
  { href: "/library", label: "Biblioteca" },
  { href: "/seller", label: "Vendedor" },
  { href: "/admin", label: "Admin" }
];

export function Header({ user }: { user: HeaderUser | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/82 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="aether-focus flex items-center gap-3 rounded-md">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-gradient-to-br from-cyan via-azure to-violet text-ink shadow-glow">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-base font-bold tracking-wide">Aether Audio</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="aether-focus rounded-md px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/discover"
            className="aether-focus grid h-10 w-10 place-items-center rounded-md border border-white/10 text-slate-300 transition hover:border-cyan/40 hover:text-cyan"
            title="Buscar"
          >
            <Search className="h-4 w-4" />
          </Link>
          <Link
            href="/cart"
            className="aether-focus grid h-10 w-10 place-items-center rounded-md border border-white/10 text-slate-300 transition hover:border-cyan/40 hover:text-cyan"
            title="Carrinho"
          >
            <ShoppingCart className="h-4 w-4" />
          </Link>
          {user ? (
            <form action={logoutAction} className="flex items-center gap-2">
              <Link
                href="/account"
                className="aether-focus flex items-center gap-2 rounded-md border border-white/10 px-3 py-2 text-sm text-slate-200"
              >
                <UserRound className="h-4 w-4 text-cyan" />
                {user.name}
              </Link>
              <button className="aether-focus rounded-md bg-white/8 px-3 py-2 text-sm text-slate-300 hover:bg-white/12">
                Sair
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="aether-focus rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="aether-focus rounded-md bg-cyan px-3 py-2 text-sm font-semibold text-ink"
              >
                Criar conta
              </Link>
            </div>
          )}
        </div>

        <div className="md:hidden">
          <MobileMenu user={user} links={links}>
            <Menu className="h-5 w-5" />
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
