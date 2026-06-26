"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingCart, X } from "lucide-react";

type MobileMenuProps = {
  user: { name: string; role: "BUYER" | "SELLER" | "ADMIN" } | null;
  links: { href: string; label: string }[];
  children: React.ReactNode;
};

export function MobileMenu({ user, links, children }: MobileMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="aether-focus grid h-10 w-10 place-items-center rounded-md border border-white/10 text-slate-200"
        aria-label="Abrir menu"
      >
        {children}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-ink/96 p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Aether Audio</span>
            <button
              onClick={() => setOpen(false)}
              className="aether-focus grid h-10 w-10 place-items-center rounded-md border border-white/10"
              aria-label="Fechar menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="mt-8 grid gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md border border-white/10 px-4 py-3 text-slate-200"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md border border-cyan/30 px-4 py-3 text-cyan"
            >
              <ShoppingCart className="h-4 w-4" />
              Carrinho
            </Link>
          </nav>
          <div className="mt-8 grid gap-2">
            {user ? (
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className="rounded-md bg-white/8 px-4 py-3 text-slate-100"
              >
                {user.name}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-md border border-white/10 px-4 py-3 text-slate-200"
                >
                  Entrar
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-md bg-cyan px-4 py-3 text-center font-semibold text-ink"
                >
                  Criar conta
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
