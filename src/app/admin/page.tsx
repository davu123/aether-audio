import { Archive, BadgeCheck, Ban, Boxes, ClipboardList, Shield, Users } from "lucide-react";
import {
  approveProductAction,
  archiveProductAction,
  deleteCategoryAction,
  rejectProductAction,
  saveCategoryAction,
  toggleUserBlockAction
} from "@/app/actions/market";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();

  const [products, categories, users, orders, logs] = await Promise.all([
    prisma.product.findMany({
      include: { seller: { include: { sellerProfile: true } }, category: true },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 40
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.order.findMany({
      include: { user: true, items: true, payments: true },
      orderBy: { createdAt: "desc" },
      take: 30
    }),
    prisma.adminAuditLog.findMany({
      include: { actor: true },
      orderBy: { createdAt: "desc" },
      take: 30
    })
  ]);

  const paidRevenue = orders
    .filter((order) => order.status === "PAID")
    .reduce((sum, order) => sum + order.totalCents, 0);
  const pendingProducts = products.filter((product) => product.status === "PENDING_REVIEW");

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm uppercase tracking-[0.28em] text-cyan">Administração</p>
        <h1 className="mt-3 text-4xl font-black">Painel administrativo</h1>
        <p className="mt-2 text-slate-400">Curadoria, categorias, usuários, pedidos e auditoria.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-4">
        <Metric icon={<Boxes className="h-5 w-5" />} label="Produtos em análise" value={String(pendingProducts.length)} />
        <Metric icon={<ClipboardList className="h-5 w-5" />} label="Pedidos" value={String(orders.length)} />
        <Metric icon={<Users className="h-5 w-5" />} label="Usuários" value={String(users.length)} />
        <Metric icon={<Shield className="h-5 w-5" />} label="Receita paga" value={formatMoney(paidRevenue)} />
      </div>

      <section className="aether-panel rounded-lg p-5">
        <h2 className="text-lg font-semibold">Curadoria de produtos</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.18em] text-slate-500">
              <tr>
                <th className="py-3">Produto</th>
                <th>Vendedor</th>
                <th>Categoria</th>
                <th>Status</th>
                <th>Preço</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="py-3">
                    <p className="font-semibold">{product.title}</p>
                    {product.rejectionReason ? (
                      <p className="mt-1 text-xs text-red-200">{product.rejectionReason}</p>
                    ) : null}
                  </td>
                  <td>{product.seller.sellerProfile?.brandName ?? product.seller.name}</td>
                  <td>{product.category.name}</td>
                  <td>{product.status}</td>
                  <td>{formatMoney(product.priceCents)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <form action={approveProductAction}>
                        <input type="hidden" name="productId" value={product.id} />
                        <button className="grid h-9 w-9 place-items-center rounded-md border border-cyan/30 text-cyan" title="Aprovar">
                          <BadgeCheck className="h-4 w-4" />
                        </button>
                      </form>
                      <form action={archiveProductAction}>
                        <input type="hidden" name="productId" value={product.id} />
                        <button className="grid h-9 w-9 place-items-center rounded-md border border-white/10 text-slate-300" title="Arquivar">
                          <Archive className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                    <form action={rejectProductAction} className="mt-2 flex gap-2">
                      <input type="hidden" name="productId" value={product.id} />
                      <input
                        name="reason"
                        placeholder="Justificativa"
                        className="aether-focus min-w-0 flex-1 rounded-md border border-white/10 bg-white/[0.06] px-2 py-1 text-xs"
                      />
                      <button className="rounded-md border border-red-400/30 px-2 py-1 text-xs text-red-100">
                        Rejeitar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="aether-panel rounded-lg p-5">
          <h2 className="text-lg font-semibold">Categorias</h2>
          <form action={saveCategoryAction} className="mt-4 grid gap-3">
            <input
              name="name"
              placeholder="Nome"
              required
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm"
            />
            <input
              name="slug"
              placeholder="Slug"
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm"
            />
            <textarea
              name="description"
              rows={3}
              placeholder="Descrição"
              className="aether-focus rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm"
            />
            <button className="rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink">
              Criar categoria
            </button>
          </form>
          <div className="mt-5 divide-y divide-white/10">
            {categories.map((category) => (
              <form key={category.id} action={saveCategoryAction} className="grid gap-2 py-3">
                <input type="hidden" name="categoryId" value={category.id} />
                <input name="name" defaultValue={category.name} className="aether-focus rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm" />
                <input name="slug" defaultValue={category.slug} className="aether-focus rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm" />
                <input name="description" defaultValue={category.description ?? ""} className="aether-focus rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm" />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">{category._count.products} produtos</span>
                  <button className="rounded-md border border-white/10 px-3 py-1 text-xs text-slate-300">
                    Salvar
                  </button>
                </div>
              </form>
            ))}
          </div>
          <div className="mt-3 divide-y divide-white/10">
            {categories.filter((category) => category._count.products === 0).map((category) => (
              <form key={`delete-${category.id}`} action={deleteCategoryAction} className="flex items-center justify-between gap-3 py-2 text-sm">
                <input type="hidden" name="categoryId" value={category.id} />
                <span className="text-slate-400">{category.name}</span>
                <button className="rounded-md border border-red-400/30 px-3 py-1 text-xs text-red-100">
                  Excluir
                </button>
              </form>
            ))}
          </div>
        </section>

        <section className="aether-panel rounded-lg p-5">
          <h2 className="text-lg font-semibold">Usuários</h2>
          <div className="mt-4 divide-y divide-white/10">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-slate-500">
                    {user.email} - {user.role}
                  </p>
                </div>
                <form action={toggleUserBlockAction}>
                  <input type="hidden" name="userId" value={user.id} />
                  <input type="hidden" name="blocked" value={String(user.isBlocked)} />
                  <button className="inline-flex items-center gap-2 rounded-md border border-white/10 px-3 py-2 text-xs text-slate-200">
                    <Ban className="h-3 w-3 text-cyan" />
                    {user.isBlocked ? "Desbloquear" : "Bloquear"}
                  </button>
                </form>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="aether-panel rounded-lg p-5">
        <h2 className="text-lg font-semibold">Pedidos</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.18em] text-slate-500">
              <tr>
                <th className="py-3">Pedido</th>
                <th>Comprador</th>
                <th>Status</th>
                <th>Pagamento</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3">{order.id.slice(0, 8)}</td>
                  <td>{order.user.email}</td>
                  <td>{order.status}</td>
                  <td>{order.payments[0]?.status ?? "PENDING"}</td>
                  <td>{formatMoney(order.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="aether-panel rounded-lg p-5">
        <h2 className="text-lg font-semibold">Log de auditoria</h2>
        <div className="mt-4 divide-y divide-white/10">
          {logs.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-semibold">{log.action}</p>
                <p className="text-slate-500">Alvo {log.targetId.slice(0, 10)} - {log.actor.email}</p>
              </div>
              <span className="text-slate-500">{log.createdAt.toLocaleString("pt-BR")}</span>
            </div>
          ))}
        </div>
      </section>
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
