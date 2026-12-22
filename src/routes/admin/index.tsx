import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  MessageCircle,
  Package,
  QrCode,
  ShoppingBag,
  Sparkles,
  Terminal,
  TrendingUp,
  Users,
  Warehouse,
} from "lucide-react";
import { toast } from "sonner";
import { npr, sizes } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  SectionHeader,
  Sparkline,
  StatusDot,
  type BadgeVariant,
} from "@/components/admin/AdminUI";
import type { OrderStatus } from "@/services/laymonTypes";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboardPage,
});

const STATUS_VARIANTS: Record<OrderStatus, BadgeVariant> = {
  pending: "warning",
  qr_verification: "accent",
  confirmed: "info",
  packed: "info",
  shipped: "info",
  delivered: "success",
  returned: "danger",
  cancelled: "neutral",
};

function AdminDashboardPage() {
  const navigate = useNavigate();
  const { state, adjustVariantStock } = useLaymonStore();
  const { session } = useAdminAuth();

  const validOrders = state.orders.filter(
    (o) => o.status !== "cancelled" && o.status !== "returned",
  );
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const aov = validOrders.length ? Math.round(totalRevenue / validOrders.length) : 0;
  const pendingQrCount = state.orders.filter(
    (o) => o.paymentStatus === "pending_verification",
  ).length;
  const totalStockUnits = state.products.reduce(
    (sum, p) => sum + sizes.reduce((acc, sz) => acc + (p.stock[sz] ?? 0), 0),
    0,
  );

  // Compute low-stock variants dynamically
  const lowStockAlerts = state.products
    .flatMap((p) =>
      sizes
        .filter((sz) => (p.stock[sz] ?? 0) <= 3)
        .map((sz) => ({
          productId: p.id,
          name: `${p.shortName} (${p.color})`,
          size: sz,
          sku: `LYM-${p.id.slice(0, 8).toUpperCase()}-${sz}`,
          qty: p.stock[sz] ?? 0,
          status: (p.stock[sz] ?? 0) === 0 ? ("out" as const) : ("low" as const),
        })),
    )
    .slice(0, 6);

  // Top silhouettes by sales (falls back to flagship drop items)
  const soldByProduct = new Map<string, { qty: number; revenue: number }>();
  for (const ord of validOrders) {
    for (const item of ord.items) {
      const prev = soldByProduct.get(item.productId) ?? { qty: 0, revenue: 0 };
      soldByProduct.set(item.productId, {
        qty: prev.qty + item.quantity,
        revenue: prev.revenue + item.lineTotal,
      });
    }
  }
  const topProducts = state.products
    .map((p) => ({
      product: p,
      sold: soldByProduct.get(p.id)?.qty ?? 0,
      revenue: soldByProduct.get(p.id)?.revenue ?? 0,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.product.price - a.product.price)
    .slice(0, 5);

  const pipelineStages: Array<{ status: OrderStatus; label: string; color: string }> = [
    { status: "pending", label: "Pending", color: "hsl(var(--admin-warning))" },
    { status: "qr_verification", label: "QR Verify", color: "hsl(var(--admin-accent))" },
    { status: "confirmed", label: "Confirmed", color: "hsl(var(--admin-info))" },
    { status: "packed", label: "Packed", color: "hsl(var(--admin-info))" },
    { status: "shipped", label: "Shipped", color: "hsl(var(--admin-info))" },
    { status: "delivered", label: "Delivered", color: "hsl(var(--admin-success))" },
  ];

  const kpiCards = [
    {
      label: "Gross Revenue (NPR)",
      value: npr(totalRevenue),
      delta: `${validOrders.length} active orders`,
      icon: TrendingUp,
      color: "hsl(var(--admin-accent))",
      spark: [12, 18, 22, 19, 28, 34, Math.max(36, Math.round(totalRevenue / 400))],
    },
    {
      label: "Total Orders",
      value: String(state.orders.length),
      delta: `${state.orders.filter((o) => o.channel === "pos").length} POS / DM`,
      icon: ShoppingBag,
      color: "hsl(var(--admin-info))",
      spark: [3, 5, 4, 7, 9, 11, Math.max(12, state.orders.length * 3)],
    },
    {
      label: "Pending QR Verify",
      value: String(pendingQrCount),
      delta: pendingQrCount > 0 ? "Needs review" : "All verified",
      icon: QrCode,
      color: "hsl(var(--admin-warning))",
      spark: [2, 1, 3, 2, 1, 2, pendingQrCount + 1],
    },
    {
      label: "Avg Order Value",
      value: npr(aov),
      delta: "NPR / order",
      icon: Package,
      color: "hsl(var(--admin-success))",
      spark: [1800, 2100, 2050, 2300, 2400, 2550, Math.max(2200, aov)],
    },
    {
      label: "Stock On Hand",
      value: `${totalStockUnits.toLocaleString()} pcs`,
      delta: `${state.products.length} active SKUs`,
      icon: Boxes,
      color: "hsl(var(--admin-info))",
      spark: [320, 340, 310, 360, 355, 390, totalStockUnits],
    },
    {
      label: "CRM & Insider List",
      value: `${state.customers.length} / ${state.subscribers.length}`,
      delta: "Customers / List",
      icon: Users,
      color: "hsl(var(--admin-accent))",
      spark: [8, 12, 14, 19, 22, 26, state.customers.length + state.subscribers.length + 25],
    },
  ];

  const channels = [
    { key: "web", label: "Web Storefront", color: "#f4f2ec" },
    { key: "instagram", label: "Instagram DM (@laymon.clo)", color: "#d7cab3" },
    { key: "tiktok", label: "TikTok DM", color: "#b2b5bc" },
    { key: "whatsapp", label: "WhatsApp Concierge", color: "#7c907f" },
    { key: "pos", label: "Kathmandu Studio POS", color: "#8c877e" },
  ].map((ch) => {
    const count = state.orders.filter((o) => o.channel === ch.key).length;
    const pct = state.orders.length ? Math.round((count / state.orders.length) * 100) : 0;
    return { ...ch, count, pct };
  });

  return (
    <div>
      <AdminTopbar
        title="LAYMON Executive Dashboard"
        subtitle={`Welcome back, ${session?.name ?? "Owner"} — Omnichannel Retail OS (@laymon.clo, Made in Nepal).`}
        action={{
          label: "New Product",
          onClick: () => void navigate({ to: "/admin/products" }),
        }}
      />

      <div className="p-3.5 sm:p-6">
        {/* Sleek single-row mobile quick actions */}
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-0.5 lg:hidden">
          <Link
            to="/admin/pos"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border-hover))] bg-[hsl(var(--admin-surface-3))] px-3.5 text-[12px] font-semibold text-[hsl(var(--admin-text))]"
          >
            <Terminal className="h-3.5 w-3.5 text-[hsl(var(--admin-accent))]" /> POS / DM
          </Link>
          <Link
            to="/admin/orders"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-3.5 text-[12px] font-medium text-[hsl(var(--admin-text))]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[hsl(var(--admin-text-secondary))]" /> Orders ({state.orders.length})
          </Link>
          <Link
            to="/admin/inventory"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-3.5 text-[12px] font-medium text-[hsl(var(--admin-text))]"
          >
            <Warehouse className="h-3.5 w-3.5 text-[hsl(var(--admin-text-secondary))]" /> Stock
          </Link>
          <Link
            to="/admin/products"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-3.5 text-[12px] font-medium text-[hsl(var(--admin-text))]"
          >
            <Package className="h-3.5 w-3.5 text-[hsl(var(--admin-text-secondary))]" /> Catalog
          </Link>
        </div>

        {/* Executive Pulse Briefing */}
        <div className="mb-5 rounded-xl border border-[hsl(var(--admin-accent)/0.3)] bg-gradient-to-r from-[hsl(var(--admin-surface))] via-[hsl(var(--admin-surface-2))] to-[hsl(var(--admin-accent)/0.08)] p-4 sm:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--admin-accent))] text-[hsl(var(--admin-accent-fg))]">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[hsl(var(--admin-accent-soft))] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-accent))]">
                    LAYMON Live Operations Pulse
                  </span>
                  <span className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                    Drop 04 &amp; Drop 05 Active
                  </span>
                </div>
                <h2 className="mt-1.5 text-sm sm:text-[15px] font-semibold text-[hsl(var(--admin-text))]">
                  {pendingQrCount > 0
                    ? `${pendingQrCount} QR payment verification(s) waiting for confirmation • ${lowStockAlerts.length} variants need restock.`
                    : `All QR payments verified • ${totalStockUnits.toLocaleString()} units ready across Kathmandu Studio & Patan Hub.`}
                </h2>
                <p className="mt-1 text-[12px] text-[hsl(var(--admin-text-secondary))]">
                  Orders placed on the public storefront immediately deduct live stock and sync here.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/admin/pos"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-3.5 py-2 text-xs font-medium text-[hsl(var(--admin-text))] hover:bg-[hsl(var(--admin-surface-3))]"
              >
                <Terminal className="h-3.5 w-3.5" /> Log DM / POS Sale
              </Link>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[hsl(var(--admin-accent-soft))] px-3.5 py-2 text-xs font-medium text-[hsl(var(--admin-accent))] hover:bg-[hsl(var(--admin-accent)/0.2)]"
              >
                Review Orders ({state.orders.length})
              </Link>
            </div>
          </div>
        </div>

        {/* KPI Cards — Clean compact 2-col on mobile (no cramped sparklines), full 6-col on wide desktop */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3 xl:grid-cols-6">
          {kpiCards.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <AdminCard key={kpi.label} className="p-3.5 sm:p-4">
                <div className="flex items-start justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--admin-surface-2))]">
                    <Icon className="h-4 w-4" style={{ color: kpi.color }} strokeWidth={1.8} />
                  </div>
                  <span className="flex items-center gap-0.5 text-[10.5px] font-semibold text-[hsl(var(--admin-success))]">
                    <ArrowUpRight className="h-3 w-3" />
                    Live
                  </span>
                </div>
                <div className="mt-2.5 sm:mt-3">
                  <p className="truncate text-[17px] font-bold tracking-tight text-[hsl(var(--admin-text))] sm:text-[21px]">
                    {kpi.value}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] font-medium text-[hsl(var(--admin-text-secondary))]">
                    {kpi.label}
                  </p>
                  <p className="mt-0.5 truncate text-[10.5px] text-[hsl(var(--admin-text-tertiary))]">
                    {kpi.delta}
                  </p>
                </div>
                <div className="mt-2 hidden sm:block">
                  <Sparkline data={kpi.spark} color={kpi.color} width={96} height={20} />
                </div>
              </AdminCard>
            );
          })}
        </div>

        {/* Pipeline */}
        <AdminCard className="mt-5 p-4 sm:p-5">
          <SectionHeader
            title="Live Order Fulfillment Pipeline"
            subtitle="Real-time order counts across storefront, Instagram/TikTok DM, and Studio POS"
            action={
              <Link
                to="/admin/orders"
                className="text-xs font-medium text-[hsl(var(--admin-accent))] hover:underline"
              >
                Open Fulfillment Queue →
              </Link>
            }
          />
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
            {pipelineStages.map((stage) => {
              const count = state.orders.filter((o) => o.status === stage.status).length;
              return (
                <Link
                  key={stage.status}
                  to="/admin/orders"
                  className="rounded-lg border border-[hsl(var(--admin-border))] p-3 text-center transition-colors hover:border-[hsl(var(--admin-accent))]"
                >
                  <div
                    className="mx-auto mb-2 h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  <p className="text-[20px] font-semibold text-[hsl(var(--admin-text))]">{count}</p>
                  <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">{stage.label}</p>
                </Link>
              );
            })}
          </div>
        </AdminCard>

        {/* Recent Orders + Channel Mix */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <AdminCard className="overflow-hidden lg:col-span-2">
            <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
              <SectionHeader
                title="Recent Orders"
                action={
                  <Link
                    to="/admin/orders"
                    className="text-xs font-medium text-[hsl(var(--admin-accent))] hover:underline"
                  >
                    View All
                  </Link>
                }
              />
            </div>
            <div className="divide-y divide-[hsl(var(--admin-border)/0.5)]">
              {state.orders.slice(0, 6).map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-2 px-4 py-3 transition-colors hover:bg-[hsl(var(--admin-surface-2))] sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={order.items[0]?.image || state.products[0]?.image}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain p-0.5"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[hsl(var(--admin-text))]">
                          {order.id}
                        </span>
                        <AdminBadge variant={STATUS_VARIANTS[order.status]}>
                          {order.status.replace("_", " ")}
                        </AdminBadge>
                        {order.paymentMethod === "qr" && (
                          <AdminBadge
                            variant={
                              order.paymentStatus === "verified" ? "success" : "warning"
                            }
                          >
                            QR: {order.paymentStatus.replace("_", " ")}
                          </AdminBadge>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[12px] text-[hsl(var(--admin-text-tertiary))]">
                        {order.customerName} ({order.city}) · {order.items.length} item(s)
                        {order.fitDial?.attached
                          ? ` · Fit ${order.fitDial.recommendedSize}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs font-bold text-[hsl(var(--admin-text))]">
                      {npr(order.total)}
                    </p>
                    <p className="text-[10px] uppercase text-[hsl(var(--admin-text-tertiary))]">
                      {order.channel} • {order.paymentMethod}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard className="p-4 sm:p-5">
            <SectionHeader title="Omnichannel Mix" subtitle="Orders by acquisition channel" />
            <div className="mt-5 space-y-4">
              {channels.map((ch) => (
                <div key={ch.key}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[hsl(var(--admin-text-secondary))]">{ch.label}</span>
                    <span className="font-mono text-[hsl(var(--admin-text-tertiary))]">
                      {ch.count} ({ch.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[hsl(var(--admin-surface-3))]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(4, ch.pct)}%`, backgroundColor: ch.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-lg bg-[hsl(var(--admin-surface-2))] p-3">
              <p className="text-xs text-[hsl(var(--admin-text-secondary))]">
                <MessageCircle className="mr-1 inline h-3.5 w-3.5 text-[hsl(var(--admin-accent))]" />
                Log Instagram &amp; TikTok DM orders directly in{" "}
                <Link to="/admin/pos" className="font-semibold text-[hsl(var(--admin-text))] underline">
                  POS / Quick Order
                </Link>{" "}
                to keep stock synced automatically.
              </p>
            </div>
          </AdminCard>
        </div>

        {/* Top Products + Low Stock Alerts */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <AdminCard className="overflow-hidden">
            <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
              <SectionHeader title="Top-Selling Silhouettes" />
            </div>
            <div className="divide-y divide-[hsl(var(--admin-border)/0.5)]">
              {topProducts.map((entry, idx) => (
                <div key={entry.product.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <span className="w-5 font-mono text-sm font-semibold text-[hsl(var(--admin-text-tertiary))]">
                    0{idx + 1}
                  </span>
                  <img
                    src={entry.product.image}
                    alt={entry.product.shortName}
                    className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain p-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[hsl(var(--admin-text))]">
                      {entry.product.shortName}
                    </p>
                    <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                      {entry.product.color} · {npr(entry.product.price)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs font-semibold text-[hsl(var(--admin-text))]">
                      {entry.revenue > 0 ? npr(entry.revenue) : npr(entry.product.price)}
                    </p>
                    <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                      {entry.sold} units sold
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard className="overflow-hidden">
            <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
              <SectionHeader
                title="Low Stock Alerts"
                action={
                  <AdminBadge variant="warning">
                    <AlertTriangle className="h-3 w-3" /> {lowStockAlerts.length} variants
                  </AdminBadge>
                }
              />
            </div>
            <div className="divide-y divide-[hsl(var(--admin-border)/0.5)]">
              {lowStockAlerts.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <StatusDot
                      color={item.status === "out" ? "danger" : "warning"}
                      pulse={item.status === "out"}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[hsl(var(--admin-text))]">
                        {item.name} — Size {item.size}
                      </p>
                      <p className="font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                        {item.sku} · {item.qty} left
                      </p>
                    </div>
                  </div>
                  <AdminButton
                    variant="secondary"
                    className="px-2.5 py-1 text-[11px]"
                    onClick={async () => {
                      await adjustVariantStock({
                        productId: item.productId,
                        size: item.size,
                        warehouseDelta: 10,
                        storeDelta: 0,
                        note: "Quick +10 restock from Dashboard",
                        type: "restock",
                        actor: session?.name ?? "Owner",
                      });
                      toast.success(`Restocked +10 units of ${item.name} (${item.size})`);
                    }}
                  >
                    +10 Restock
                  </AdminButton>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
