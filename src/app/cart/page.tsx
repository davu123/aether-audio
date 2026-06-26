import { getCurrentUser } from "@/lib/auth";
import { getOrCreateCart } from "@/lib/queries";
import { calculateCart } from "@/lib/domain/cart";
import { CartClient } from "@/components/cart-client";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-cyan">Carrinho</p>
          <h1 className="mt-3 text-4xl font-black">Sua seleção</h1>
        </div>
        <CartClient authenticated={false} initialItems={[]} initialTotalCents={0} />
      </div>
    );
  }

  const cart = await getOrCreateCart(user.id);
  const priced = calculateCart(cart.items.map((item) => ({ product: item.product })));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-cyan">Carrinho</p>
        <h1 className="mt-3 text-4xl font-black">Sua seleção</h1>
      </div>
      <CartClient
        authenticated
        initialItems={cart.items.map((item) => item.product)}
        initialTotalCents={priced.totalCents}
      />
    </div>
  );
}
