import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Instagram,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  Receipt,
  Search,
  ShoppingCart,
  Store,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { npr, sizes, type Product, type Size } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { calculateDeliveryFee, evaluateCoupon } from "@/services/laymonApi";
import type { DeliveryZone, OrderChannel, PaymentMethod } from "@/services/laymonTypes";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminCard,
  SectionHeader,
  TableHeader,
  Td,
  Th,
  Tr,
} from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/pos")({
  component: AdminPosPage,
});

interface PosCartItem {
  product: Product;
  size: Size;
  qty: number;
}

function AdminPosPage() {
  const { state, products, createOrder } = useLaymonStore();
  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState<OrderChannel>("pos");
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("pickup");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("+977 98");
  const [customerHandle, setCustomerHandle] = useState("");
  const [city, setCity] = useState("Kathmandu");
  const [landmark, setLandmark] = useState("Jhamsikhel Studio Counter");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qr");
  const [qrReference, setQrReference] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [mobilePane, setMobilePane] = useState<"catalog" | "checkout">("catalog");

  const cartItemCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const filteredProducts = products.filter((p) =>
    `${p.shortName} ${p.color} ${p.category}`.toLowerCase().includes(search.toLowerCase()),
  );

  const subtotalAmount = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const baseDelivery = calculateDeliveryFee(subtotalAmount, deliveryZone, state.settings);
  const couponEval = evaluateCoupon(couponCode, subtotalAmount, baseDelivery, state.coupons);
  const deliveryFee =
    couponEval.shippingOverride !== undefined ? couponEval.shippingOverride : baseDelivery;
  const totalAmount = Math.max(0, subtotalAmount - couponEval.discount + deliveryFee);

  const addItem = (product: Product, size: Size) => {
    const avail = product.stock[size] ?? 0;
    if (avail <= 0) {
      toast.error(`${product.shortName} (${size}) is sold out.`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id && i.size === size);
      if (idx >= 0) {
        const nextQty = Math.min(avail, prev[idx]!.qty + 1);
        return prev.map((item, i) => (i === idx ? { ...item, qty: nextQty } : item));
      }
      return [...prev, { product, size, qty: 1 }];
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length || submitting) return;
    setSubmitting(true);
    try {
      const created = await createOrder({
        customerName: customerName.trim() || "Studio Walk-In",
        customerPhone,
        customerHandle: customerHandle.trim() || undefined,
        city,
        landmark,
        deliveryZone,
        channel,
        paymentMethod,
        qrReference: paymentMethod === "qr" ? qrReference.trim() || `POS-${Date.now().toString().slice(-4)}` : undefined,
        couponCode: couponCode.trim() || undefined,
        colorLockConfirmed: true,
        items: cart.map((c) => ({
          productId: c.product.id,
          size: c.size,
          quantity: c.qty,
        })),
      });
      toast.success(`Order ${created.id} Logged — ${npr(created.total)}`, {
        description: `Stock atomically deducted & CRM updated (${channel.toUpperCase()}).`,
      });
      setCart([]);
      setCustomerName("");
      setCustomerHandle("");
      setQrReference("");
      setCouponCode("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to complete POS/DM order");
    } finally {
      setSubmitting(false);
    }
  };

  const posAndDmOrders = state.orders.filter(
    (o) => o.channel === "pos" || o.channel === "instagram" || o.channel === "tiktok" || o.channel === "whatsapp",
  );

  return (
    <div>
      <AdminTopbar
        title="POS & Quick Manual DM Order Entry"
        subtitle="Log Kathmandu studio walk-ins, Instagram DM, TikTok DM, & WhatsApp orders using the exact live stock deduction pipeline"
      />

      <div className="p-3.5 sm:p-6">
        {/* Sleek Segmented Mobile Catalog ↔ Checkout Switcher */}
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-1 xl:hidden">
          <button
            type="button"
            onClick={() => setMobilePane("catalog")}
            className={`h-9 rounded-lg text-[12.5px] font-semibold transition-colors ${
              mobilePane === "catalog"
                ? "bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))] border border-[hsl(var(--admin-border-hover))]"
                : "text-[hsl(var(--admin-text-secondary))]"
            }`}
          >
            Pick Items ({filteredProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setMobilePane("checkout")}
            className={`h-9 rounded-lg text-[12.5px] font-semibold transition-colors ${
              mobilePane === "checkout"
                ? "bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))] border border-[hsl(var(--admin-border-hover))]"
                : "text-[hsl(var(--admin-text-secondary))]"
            }`}
          >
            Checkout Cart ({cartItemCount})
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left Catalog Picker */}
          <div className={`space-y-4 xl:col-span-7 ${mobilePane === "checkout" ? "hidden xl:block" : "block"}`}>
            <AdminCard className="p-3.5 sm:p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--admin-text-tertiary))]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search hoodies, zipper crops, 333 shades, accessories..."
                  className="admin-input pl-9"
                />
              </div>
            </AdminCard>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.slice(0, 18).map((p) => (
                <AdminCard key={p.id} className="overflow-hidden p-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.image}
                      alt={p.shortName}
                      className="h-14 w-12 shrink-0 rounded-lg bg-white object-contain p-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-[hsl(var(--admin-text))]">
                        {p.shortName}
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-[hsl(var(--admin-text-secondary))]">
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/25"
                          style={{ backgroundColor: p.colorCode }}
                        />
                        {p.color}
                      </p>
                      <p className="mt-0.5 font-mono text-[13px] font-bold text-[hsl(var(--admin-accent))]">
                        {npr(p.price)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-6 gap-1.5">
                    {sizes.map((sz) => {
                      const stock = p.stock[sz] ?? 0;
                      return (
                        <button
                          key={sz}
                          type="button"
                          disabled={stock === 0}
                          onClick={() => {
                            addItem(p, sz);
                            toast.success(`Added ${p.shortName} (${sz})`);
                          }}
                          className="min-h-[34px] rounded-md border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] font-mono text-[11px] font-semibold text-[hsl(var(--admin-text))] hover:border-[hsl(var(--admin-accent))] hover:bg-[hsl(var(--admin-surface-3))] active:scale-95 disabled:opacity-25"
                          title={`${stock} left`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </AdminCard>
              ))}
            </div>

            {/* Sticky Mobile Cart Jump Bar when items are in cart */}
            {cartItemCount > 0 && (
              <div className="sticky bottom-2 z-20 xl:hidden">
                <button
                  type="button"
                  onClick={() => setMobilePane("checkout")}
                  className="flex min-h-[52px] w-full items-center justify-between rounded-xl bg-[hsl(var(--admin-accent))] px-4 text-[13.5px] font-bold text-[hsl(var(--admin-accent-fg))] shadow-xl"
                >
                  <span>
                    {cartItemCount} item{cartItemCount > 1 ? "s" : ""} · {npr(totalAmount)}
                  </span>
                  <span>Review &amp; Checkout →</span>
                </button>
              </div>
            )}
          </div>

          {/* Right POS / DM Order Console */}
          <div className={`xl:col-span-5 ${mobilePane === "catalog" ? "hidden xl:block" : "block"}`}>
            <AdminCard className="p-5">
              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-text-tertiary))]">
                    Order Channel
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: "pos", label: "Walk-In", icon: Store },
                        { id: "instagram", label: "IG DM", icon: Instagram },
                        { id: "tiktok", label: "TikTok", icon: MessageCircle },
                        { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
                      ] as const
                    ).map((ch) => {
                      const Icon = ch.icon;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => {
                            setChannel(ch.id);
                            setDeliveryZone(ch.id === "pos" ? "pickup" : "inside_valley");
                            if (ch.id !== "pos" && landmark === "Jhamsikhel Studio Counter") {
                              setLandmark("");
                            }
                          }}
                          className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-[10px] font-medium ${
                            channel === ch.id
                              ? "border-[hsl(var(--admin-accent))] bg-[hsl(var(--admin-accent-soft))] text-[hsl(var(--admin-accent))]"
                              : "border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text-secondary))]"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {ch.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Customer Fields */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Customer Full Name *"
                    className="admin-input"
                  />
                  <input
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+977 98XXXXXXXX *"
                    className="admin-input font-mono"
                  />
                  <input
                    value={customerHandle}
                    onChange={(e) => setCustomerHandle(e.target.value)}
                    placeholder="@instagram / @tiktok"
                    className="admin-input"
                  />
                  <select
                    value={deliveryZone}
                    onChange={(e) => setDeliveryZone(e.target.value as DeliveryZone)}
                    className="admin-input"
                  >
                    <option value="pickup">Studio Pickup (Free)</option>
                    <option value="inside_valley">Inside Valley ({npr(state.settings.insideValleyFee)})</option>
                    <option value="outside_valley">Outside Valley ({npr(state.settings.outsideValleyFee)})</option>
                  </select>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City (Kathmandu / Pokhara)"
                    className="admin-input"
                  />
                  <input
                    required
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Landmark / Address"
                    className="admin-input"
                  />
                </div>

                {/* Active Cart */}
                <div className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] p-3">
                  {cart.length === 0 ? (
                    <div className="py-8 text-center text-[hsl(var(--admin-text-tertiary))]">
                      <ShoppingCart className="mx-auto mb-1.5 h-6 w-6 opacity-40" />
                      <p className="text-xs">Tap any product size on the left to add</p>
                    </div>
                  ) : (
                    cart.map((item, idx) => (
                      <div
                        key={`${item.product.id}-${item.size}`}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[hsl(var(--admin-surface))] p-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[hsl(var(--admin-text))]">
                            {item.product.shortName}
                          </p>
                          <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                            {item.product.color} · Size {item.size} · {npr(item.product.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) =>
                                prev.map((c, i) =>
                                  i === idx ? { ...c, qty: Math.max(1, c.qty - 1) } : c,
                                ),
                              )
                            }
                            className="flex h-6 w-6 items-center justify-center rounded border border-[hsl(var(--admin-border))]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center font-mono text-xs">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => addItem(item.product, item.size)}
                            className="flex h-6 w-6 items-center justify-center rounded border border-[hsl(var(--admin-border))]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                            className="ml-1 text-[hsl(var(--admin-danger))]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Coupon + Payment Method */}
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon (LAYMON10)"
                    className="admin-input font-mono uppercase"
                  />
                  {paymentMethod === "qr" && (
                    <input
                      value={qrReference}
                      onChange={(e) => setQrReference(e.target.value)}
                      placeholder="QR Ref (optional)"
                      className="admin-input font-mono"
                    />
                  )}
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {(
                    [
                      { id: "qr", label: "QR", icon: QrCode },
                      { id: "cod", label: "COD", icon: Receipt },
                      { id: "cash", label: "Cash", icon: Banknote },
                      { id: "card", label: "Card", icon: CreditCard },
                      { id: "split", label: "Split", icon: Receipt },
                    ] as const
                  ).map((pm) => {
                    const Icon = pm.icon;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-[10px] font-medium ${
                          paymentMethod === pm.id
                            ? "border-[hsl(var(--admin-accent))] bg-[hsl(var(--admin-accent-soft))] text-[hsl(var(--admin-accent))]"
                            : "border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text-secondary))]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {pm.label}
                      </button>
                    );
                  })}
                </div>

                {/* Totals */}
                <div className="space-y-1 border-t border-[hsl(var(--admin-border))] pt-3 text-xs">
                  <div className="flex justify-between text-[hsl(var(--admin-text-secondary))]">
                    <span>Subtotal</span>
                    <span className="font-mono">{npr(subtotalAmount)}</span>
                  </div>
                  {couponEval.discount > 0 && (
                    <div className="flex justify-between text-[hsl(var(--admin-success))]">
                      <span>Discount ({couponEval.coupon?.code})</span>
                      <span className="font-mono">-{npr(couponEval.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[hsl(var(--admin-text-secondary))]">
                    <span>Delivery</span>
                    <span className="font-mono">{deliveryFee === 0 ? "Free" : npr(deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[hsl(var(--admin-border))] pt-2 text-base font-bold text-[hsl(var(--admin-text))]">
                    <span>Total Due</span>
                    <span className="font-mono text-[hsl(var(--admin-accent))]">
                      {npr(totalAmount)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!cart.length || submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[hsl(var(--admin-accent))] py-3 text-sm font-bold text-[hsl(var(--admin-accent-fg))] transition-colors hover:bg-[hsl(var(--admin-accent-hover))] disabled:opacity-40"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {submitting ? "Logging Order…" : `Complete ${channel.toUpperCase()} Sale • ${npr(totalAmount)}`}
                </button>
              </form>
            </AdminCard>
          </div>
        </div>

        {/* Recent POS & DM Register */}
        <div className="mt-7">
          <SectionHeader
            title="Recent POS, Instagram DM & TikTok DM Ledger"
            action={
              <AdminBadge variant="success">
                {npr(posAndDmOrders.reduce((s, o) => s + o.total, 0))} Logged
              </AdminBadge>
            }
          />
          <AdminCard className="mt-3 overflow-hidden">
            <div className="admin-scroll overflow-x-auto">
              <table className="w-full">
                <TableHeader>
                  <Th>Order ID</Th>
                  <Th>Customer</Th>
                  <Th>Channel</Th>
                  <Th>Items</Th>
                  <Th>Payment</Th>
                  <Th className="text-right">Total</Th>
                </TableHeader>
                <tbody>
                  {posAndDmOrders.slice(0, 10).map((ord) => (
                    <Tr key={ord.id}>
                      <Td className="font-mono font-bold text-[hsl(var(--admin-text))]">{ord.id}</Td>
                      <Td>
                        <p className="font-medium text-[hsl(var(--admin-text))]">{ord.customerName}</p>
                        <p className="font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                          {ord.customerPhone}
                        </p>
                      </Td>
                      <Td className="uppercase text-[11px]">{ord.channel}</Td>
                      <Td>{ord.items.reduce((s, i) => s + i.quantity, 0)} pcs</Td>
                      <Td className="uppercase text-[11px]">{ord.paymentMethod}</Td>
                      <Td className="text-right font-mono font-bold text-[hsl(var(--admin-text))]">
                        {npr(ord.total)}
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
