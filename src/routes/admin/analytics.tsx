import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Repeat, Ruler, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { npr, sizes } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminBadge, AdminCard, SectionHeader } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalyticsPage,
});

function AdminAnalyticsPage() {
  const { state } = useLaymonStore();
  const activeOrders = state.orders.filter(
    (o) => o.status !== "cancelled" && o.status !== "returned",
  );
  const revenue = activeOrders.reduce((s, o) => s + o.total, 0);
  const repeatCustomers = state.customers.filter((c) => c.ordersCount >= 2).length;
  const retentionPct = state.customers.length
    ? Math.round((repeatCustomers / state.customers.length) * 100)
    : 0;

  // Revenue by colorway
  const colorTotals = new Map<string, { color: string; hex: string; units: number; rev: number }>();
  const sizeCounts: Record<string, number> = Object.fromEntries(sizes.map((s) => [s, 0]));

  for (const ord of activeOrders) {
    for (const it of ord.items) {
      const cur = colorTotals.get(it.color) ?? {
        color: it.color,
        hex: it.colorCode,
        units: 0,
        rev: 0,
      };
      cur.units += it.quantity;
      cur.rev += it.lineTotal;
      colorTotals.set(it.color, cur);
      sizeCounts[it.size] = (sizeCounts[it.size] ?? 0) + it.quantity;
    }
  }

  const topColors = [...colorTotals.values()].sort((a, b) => b.rev - a.rev).slice(0, 6);
  const maxSizeCount = Math.max(1, ...Object.values(sizeCounts));

  return (
    <div>
      <AdminTopbar
        title="Omnichannel Analytics"
        subtitle="Real-time NPR revenue, colorway velocity, Fit Dial size curve, and customer retention"
      />

      <div className="p-3.5 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminCard className="p-4">
            <TrendingUp className="h-4 w-4 text-[hsl(var(--admin-accent))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Net Revenue</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">{npr(revenue)}</p>
          </AdminCard>
          <AdminCard className="p-4">
            <ShoppingBag className="h-4 w-4 text-[hsl(var(--admin-info))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Active Orders</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {activeOrders.length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <Users className="h-4 w-4 text-[hsl(var(--admin-success))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">CRM Profiles</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.customers.length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <Repeat className="h-4 w-4 text-[hsl(var(--admin-warning))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Repeat Rate</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {retentionPct}%
            </p>
          </AdminCard>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <AdminCard className="p-5">
            <SectionHeader
              title="Top-Selling Colorways"
              subtitle="Live revenue breakdown across hoodies, crops, and 333 shades"
              action={<BarChart3 className="h-4 w-4 text-[hsl(var(--admin-accent))]" />}
            />
            <div className="mt-5 space-y-3.5">
              {topColors.map((c) => {
                const pct = revenue ? Math.round((c.rev / revenue) * 100) : 0;
                return (
                  <div key={c.color}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-[hsl(var(--admin-text))]">
                        <span
                          className="h-3 w-3 rounded-full border border-white/25"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.color} ({c.units} pcs)
                      </span>
                      <span className="font-mono text-[hsl(var(--admin-text-secondary))]">
                        {npr(c.rev)}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[hsl(var(--admin-surface-3))]">
                      <div
                        className="h-full rounded-full bg-[hsl(var(--admin-accent))]"
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </AdminCard>

          <AdminCard className="p-5">
            <SectionHeader
              title="Size Demand Curve (XS – XXL)"
              subtitle="Units ordered per size — guides Patan mill cutting ratios"
              action={<AdminBadge variant="info"><Ruler className="h-3 w-3" /> Fit Dial Data</AdminBadge>}
            />
            <div className="mt-6 flex h-48 items-end gap-3">
              {sizes.map((sz) => {
                const val = sizeCounts[sz] ?? 0;
                return (
                  <div key={sz} className="flex flex-1 flex-col items-center gap-2">
                    <span className="font-mono text-xs text-[hsl(var(--admin-text))]">{val}</span>
                    <div className="flex h-36 w-full items-end">
                      <div
                        className="w-full rounded-t-md bg-[hsl(var(--admin-accent))]"
                        style={{ height: `${Math.max(8, (val / maxSizeCount) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold text-[hsl(var(--admin-text-secondary))]">
                      {sz}
                    </span>
                  </div>
                );
              })}
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
