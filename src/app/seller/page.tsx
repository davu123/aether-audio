import Link from "next/link";
import { BarChart3, DollarSign, PackageCheck, Star, Wallet } from "lucide-react";
import { requestPayoutAction } from "@/app/actions/market";
import { requireSeller } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function SellerDashboardPage() {
  const user = await requireSeller();

  const [products, orderItems, reviews, payouts] = await Promise.all([
    prisma.product.findMany({
      where: { sellerId: user.id },
      include: { _count: { select: { orderItems: true } } },
      orderBy: { createdAt: "desc" }
    }),
    prisma.orderItem.findMany({
      where: { sellerId: user.id, order: { status: "PAID" } },
      include: { order: true, product: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.review.findMany({
      where: { product: { sellerId: user.id } },
      include: { product: true, user: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.payoutRequest.findMany({
      where: { sellerId: user.id },
      orderBy: { createdAt: "desc" }
    })
  ]);

  const revenueCents = orderItems.reduce((sum, item) => sum + item.priceCentsSnapshot, 0);
  const requestedCents = payouts.reduce((sum, payout) => sum + payout.amountCents, 0);
  const balanceCents = Math.max(0, revenueCents - requestedCents);
  const published = products.filter((product) => product.status === "PUBLISHED");
  const topProducts = [...products].sort((a, b) => b._count.orderItems - a._count.orderItems).slice(0, 5);
  const recentOrders = orderItems.slice(0, 6);
  const chart = buildChart(orderItems);
  const maxChart = Math.max(1, ...chart.map((item) => item.total));

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-cyan">Dashboard do vendedor</p>
          <h1 className="mt-3 text-4xl font-black">Operação comercial</h1>
          <p className="mt-2 text-slate-400">Vendas, receita, Produtos, Avaliações e solicitações de saque.</p>
        </div>
        <Link href="/seller/products/new" className="rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink">
          Novo produto
        </Link>
      </section>

      <div className="grid gap-4 md:grid-cols-4">
        <Metric icon={<PackageCheck className="h-5 w-5" />} label="Produtos publicados" value={String(published.length)} />
        <Metric icon={<BarChart3 className="h-5 w-5" />} label="Total de vendas" value={String(orderItems.length)} />
        <Metric icon={<DollarSign className="h-5 w-5" />} label="Receita" value={formatMoney(revenueCents)} />
        <Metric icon={<Wallet className="h-5 w-5" />} label="Saldo" value={formatMoney(balanceCents)} />
      </div>

      <section className="aether-panel rounded-lg p-5">
        <h2 className="text-lg font-semibold">Gráfico de vendas</h2>
        <div className="mt-5 grid h-52 grid-cols-7 items-end gap-3">
          {chart.map((bar) => (
            <div key={bar.label} className="flex h-full flex-col justify-end gap-2">
              <div
                className="min-h-2 rounded-t-md bg-gradient-to-t from-azure to-cyan"
                style={{ height: `${Math.max(6, (bar.total / maxChart) * 100)}%` }}
                title={`${bar.count} vendas`}
              />
              <span className="text-center text-xs text-slate-500">{bar.label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="aether-panel rounded-lg p-5">
          <h2 className="text-lg font-semibold">Pedidos recentes</h2>
          <div className="mt-4 divide-y divide-white/10">
            {recentOrders.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{item.titleSnapshot}</p>
                  <p className="text-slate-500">{item.order.createdAt.toLocaleDateString("pt-BR")}</p>
                </div>
                <span className="text-cyan">{formatMoney(item.priceCentsSnapshot)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="aether-panel rounded-lg p-5">
          <h2 className="text-lg font-semibold">Produtos mais vendidos</h2>
          <div className="mt-4 divide-y divide-white/10">
            {topProducts.map((product) => (
              <Link key={product.id} href={`/seller/products/${product.id}/edit`} className="flex items-center justify-between gap-4 py-3 text-sm hover:text-cyan">
                <span>{product.title}</span>
                <span>{product._count.orderItems} vendas</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="aether-panel rounded-lg p-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-semibold">Produtos</h2>
            <p className="text-sm text-slate-400">Edite apenas Produtos da sua própria conta.</p>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.18em] text-slate-500">
              <tr>
                <th className="py-3">Produto</th>
                <th>Status</th>
                <th>Preço</th>
                <th>Vendas</th>
                <th></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="py-3 font-semibold">{product.title}</td>
                  <td>{product.status}</td>
                  <td>{formatMoney(product.priceCents)}</td>
                  <td>{product._count.orderItems}</td>
                  <td className="text-right">
                    <Link href={`/seller/products/${product.id}/edit`} className="text-cyan">
                      Editar
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="aether-panel rounded-lg p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Star className="h-5 w-5 text-cyan" />
            Avaliações
          </h2>
          <div className="mt-4 space-y-3">
            {reviews.slice(0, 5).map((review) => (
              <div key={review.id} className="rounded-md border border-white/10 p-3 text-sm">
                <div className="flex justify-between gap-4">
                  <p className="font-semibold">{review.product.title}</p>
                  <span className="text-cyan">{review.rating}/5</span>
                </div>
                <p className="mt-2 text-slate-400">{review.comment}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="aether-panel rounded-lg p-5">
          <h2 className="text-lg font-semibold">Solicitar saque</h2>
          <p className="mt-2 text-sm text-slate-400">Saldo disponível: {formatMoney(balanceCents)}</p>
          <form action={requestPayoutAction} className="mt-4 grid gap-3">
            <input
              name="amount"
              inputMode="decimal"
              placeholder="Valor em R$"
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm"
            />
            <textarea
              name="note"
              rows={3}
              placeholder="Observação"
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm"
            />
            <button className="rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink">Registrar saque</button>
          </form>
          <div className="mt-4 divide-y divide-white/10 text-sm">
            {payouts.slice(0, 4).map((payout) => (
              <div key={payout.id} className="flex justify-between py-2 text-slate-400">
                <span>{formatMoney(payout.amountCents)}</span>
                <span>{payout.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="aether-panel rounded-lg p-5">
      <span className="grid h-10 w-10 place-items-center rounded-md bg-cyan/10 text-cyan">{icon}</span>
      <p className="mt-4 text-2xl font-black">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{label}</p>
    </div>
  );
}

function buildChart(items: { createdAt: Date; priceCentsSnapshot: number }[]) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return {
      date,
      label: date.toLocaleDateString("pt-BR", { weekday: "short" }),
      total: 0,
      count: 0
    };
  });

  for (const item of items) {
    const target = days.find((day) => day.date.toDateString() === item.createdAt.toDateString());
    if (target) {
      target.total += item.priceCentsSnapshot;
      target.count += 1;
    }
  }

  return days;
}
