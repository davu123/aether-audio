import { randomUUID } from "node:crypto";
import Image from "next/image";
import Link from "next/link";
import { CreditCard, LockKeyhole } from "lucide-react";
import { checkoutDemoAction } from "@/app/actions/market";
import { requireUser } from "@/lib/auth";
import { getOrCreateCart } from "@/lib/queries";
import { calculateCart } from "@/lib/domain/cart";
import { formatMoney } from "@/lib/money";
import { EmptyState } from "@/components/empty-state";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser();
  const cart = await getOrCreateCart(user.id);
  const priced = calculateCart(cart.items.map((item) => ({ product: item.product })));
  const idempotencyKey = randomUUID();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-cyan">Finalizar compra</p>
        <h1 className="mt-3 text-4xl font-black">Finalizar compra</h1>
        <p className="mt-2 text-slate-400">
          O pagamento desta etapa é demonstrativo e será aprovado automaticamente.
        </p>
      </div>

      {cart.items.length ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <section className="aether-panel rounded-lg p-5">
            <h2 className="text-lg font-semibold">Produtos</h2>
            <div className="mt-5 divide-y divide-white/10">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 py-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md">
                    <Image src={item.product.coverUrl} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.product.title}</p>
                    <p className="text-sm text-slate-400">{item.product.license}</p>
                  </div>
                  <p className="font-semibold">{formatMoney(item.product.priceCents)}</p>
                </div>
              ))}
            </div>
          </section>

          <aside className="aether-panel h-fit rounded-lg p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-md bg-cyan text-ink">
                <CreditCard className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold">Pagamento demo</h2>
                <p className="text-sm text-slate-400">Aprovação instantânea</p>
              </div>
            </div>
            <div className="mt-6 flex justify-between border-t border-white/10 pt-4 text-lg font-bold">
              <span>Total</span>
              <span>{formatMoney(priced.totalCents)}</span>
            </div>
            <form action={checkoutDemoAction} className="mt-6">
              <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
              <button className="aether-focus flex w-full items-center justify-center gap-2 rounded-md bg-cyan px-4 py-3 text-sm font-bold text-ink">
                <LockKeyhole className="h-4 w-4" />
                Finalizar compra
              </button>
            </form>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Os preços são recalculados no servidor e o pedido usa idempotência para evitar pagamento duplicado.
            </p>
          </aside>
        </div>
      ) : (
        <div>
          <EmptyState title="Carrinho vazio" body="Adicione produtos ao Carrinho antes de finalizar a compra." />
          <Link href="/discover" className="mt-5 inline-flex rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink">
            Explorar Catálogo
          </Link>
        </div>
      )}
    </div>
  );
}
