import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BatteryCharging, QrCode, Smartphone, TrendingUp, Wifi } from "lucide-react";
import { npr } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminBadge, AdminCard } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/mobile")({
  component: AdminMobileViewPage,
});

function AdminMobileViewPage() {
  const { state } = useLaymonStore();
  const [tab, setTab] = useState<"pulse" | "qr">("pulse");
  const totalRevenue = state.orders
    .filter((o) => o.status !== "cancelled" && o.status !== "returned")
    .reduce((s, o) => s + o.total, 0);

  return (
    <div>
      <AdminTopbar
        title="LAYMON Pocket OS Companion"
        subtitle="Mobile founder dashboard preview synced to live LAYMON orders"
      />

      <div className="flex flex-col items-center p-6">
        <div className="mb-5 flex gap-2">
          <button
            type="button"
            onClick={() => setTab("pulse")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
              tab === "pulse"
                ? "bg-[hsl(var(--admin-accent))] text-[hsl(var(--admin-accent-fg))]"
                : "border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))]"
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" /> Owner Pulse
          </button>
          <button
            type="button"
            onClick={() => setTab("qr")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
              tab === "qr"
                ? "bg-[hsl(var(--admin-accent))] text-[hsl(var(--admin-accent-fg))]"
                : "border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))]"
            }`}
          >
            <QrCode className="h-3.5 w-3.5" /> QR Verification Queue
          </button>
        </div>

        <div className="w-[330px] rounded-[40px] border-[8px] border-[hsl(var(--admin-surface-3))] bg-[hsl(var(--admin-bg))] p-3 shadow-2xl">
          <div className="mb-2 flex items-center justify-between px-3 text-[10px] text-[hsl(var(--admin-text-secondary))]">
            <span>KTM</span>
            <div className="flex items-center gap-1.5">
              <Wifi className="h-3 w-3" />
              <BatteryCharging className="h-3.5 w-3.5 text-[hsl(var(--admin-success))]" />
            </div>
          </div>

          <div className="min-h-[480px] rounded-[26px] border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-[hsl(var(--admin-accent))]">
                  LAYMON Pocket OS
                </span>
                <p className="text-sm font-bold text-[hsl(var(--admin-text))]">@laymon.clo</p>
              </div>
              <Smartphone className="h-4 w-4 text-[hsl(var(--admin-text-tertiary))]" />
            </div>

            {tab === "pulse" ? (
              <>
                <AdminCard className="p-3.5 bg-[hsl(var(--admin-surface-2))]">
                  <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">Live Revenue</p>
                  <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
                    {npr(totalRevenue)}
                  </p>
                  <p className="mt-1 text-[10px] text-[hsl(var(--admin-success))]">
                    {state.orders.length} total orders · {state.subscribers.length} subscribers
                  </p>
                </AdminCard>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase text-[hsl(var(--admin-text-tertiary))]">
                    Latest Orders
                  </span>
                  {state.orders.slice(0, 4).map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between rounded-lg bg-[hsl(var(--admin-surface-2))] p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-mono font-semibold text-[hsl(var(--admin-text))]">
                          {o.id}
                        </p>
                        <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                          {o.customerName}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-[hsl(var(--admin-accent))]">
                        {npr(o.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-2">
                {state.orders
                  .filter((o) => o.paymentMethod === "qr")
                  .map((o) => (
                    <div
                      key={o.id}
                      className="rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[hsl(var(--admin-text))]">
                          {o.id}
                        </span>
                        <AdminBadge
                          variant={o.paymentStatus === "verified" ? "success" : "warning"}
                        >
                          {o.paymentStatus.replace("_", " ")}
                        </AdminBadge>
                      </div>
                      <p className="mt-1 text-[11px] text-[hsl(var(--admin-text-secondary))]">
                        {o.customerName} · {npr(o.total)}
                      </p>
                      <p className="font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                        Ref: {o.qrReference ?? "—"}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
