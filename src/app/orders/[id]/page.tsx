import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: {
      items: { include: { product: true } },
      payments: { orderBy: { createdAt: "desc" } }
    }
  });

  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="aether-panel rounded-lg p-6">
        <CheckCircle2 className="h-10 w-10 text-cyan" />
        <h1 className="mt-4 text-3xl font-black">
          {order.status === "PAID" ? "Compra aprovada" : "Pedido criado"}
        </h1>
        <p className="mt-2 text-slate-400">
          Pedido {order.id.slice(0, 8)} criado em {order.createdAt.toLocaleDateString("pt-BR")}.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Info label="Status" value={order.status} />
          <Info label="Pagamento" value={order.payments[0]?.status ?? "PENDING"} />
          <Info label="Total" value={formatMoney(order.totalCents)} />
        </div>
      </section>

      <section className="aether-panel rounded-lg p-6">
        <h2 className="text-lg font-semibold">Itens comprados</h2>
        <div className="mt-4 divide-y divide-white/10">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 py-4">
              <div>
                <Link href={`/products/${item.productSlugSnapshot}`} className="font-semibold hover:text-cyan">
                  {item.titleSnapshot}
                </Link>
                <p className="mt-1 text-sm text-slate-400">{item.licenseSnapshot}</p>
              </div>
              <span className="font-semibold">{formatMoney(item.priceCentsSnapshot)}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/library" className="rounded-md bg-cyan px-4 py-2 text-sm font-semibold text-ink">
          Abrir biblioteca
        </Link>
        <Link href="/discover" className="rounded-md border border-white/10 px-4 py-2 text-sm text-slate-300">
          Continuar explorando
        </Link>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.05] p-3">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}
