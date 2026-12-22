import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Instagram,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  QrCode,
  Ruler,
  Search,
  Store,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cmToFeetInches, npr } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { downloadCsv } from "@/services/laymonApi";
import { VALID_STATUS_TRANSITIONS } from "@/lib/validation";
import type { LaymonOrder, OrderStatus } from "@/services/laymonTypes";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  TableHeader,
  Td,
  Th,
  Tr,
  type BadgeVariant,
} from "@/components/admin/AdminUI";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrdersPage,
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

const PIPELINE: Array<{ status: OrderStatus; label: string; color: string }> = [
  { status: "pending", label: "Pending", color: "hsl(var(--admin-warning))" },
  { status: "qr_verification", label: "QR Verify", color: "hsl(var(--admin-accent))" },
  { status: "confirmed", label: "Confirmed", color: "hsl(var(--admin-info))" },
  { status: "packed", label: "Packed", color: "hsl(var(--admin-info))" },
  { status: "shipped", label: "Shipped", color: "hsl(var(--admin-info))" },
  { status: "delivered", label: "Delivered", color: "hsl(var(--admin-success))" },
  { status: "cancelled", label: "Cancelled", color: "hsl(var(--admin-text-tertiary))" },
  { status: "returned", label: "Returned", color: "hsl(var(--admin-danger))" },
];

const TIMELINE_STEPS: Array<{ status: OrderStatus; label: string; icon: typeof Clock }> = [
  { status: "pending", label: "Placed", icon: Clock },
  { status: "qr_verification", label: "QR Check", icon: QrCode },
  { status: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { status: "packed", label: "Packed", icon: Package },
  { status: "shipped", label: "Shipped", icon: Truck },
  { status: "delivered", label: "Delivered", icon: CheckCircle2 },
];

function AdminOrdersPage() {
  const { state, transitionOrderStatus } = useLaymonStore();
  const { session } = useAdminAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = state.orders.find((o) => o.id === selectedId) ?? null;

  const filtered = state.orders.filter(
    (o) =>
      (statusFilter === "all" || o.status === statusFilter) &&
      (`${o.id} ${o.customerName} ${o.customerPhone} ${o.city} ${o.qrReference ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase())),
  );

  const handleExport = () => {
    downloadCsv(
      `laymon-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Order ID", "Customer", "Phone", "City", "Zone", "Channel", "Payment", "Payment Status", "Status", "Total NPR", "Fit Dial", "Created"],
      filtered.map((o) => [
        o.id,
        o.customerName,
        o.customerPhone,
        o.city,
        o.deliveryZone,
        o.channel,
        o.paymentMethod,
        o.paymentStatus,
        o.status,
        o.total,
        o.fitDial?.attached ? `${o.fitDial.heightCm}cm/${o.fitDial.weightKg}kg/${o.fitDial.recommendedSize}` : "",
        o.createdAt,
      ]),
    );
    toast.success(`Exported ${filtered.length} LAYMON orders to CSV`);
  };

  return (
    <div>
      <AdminTopbar
        title="Orders & Fulfillment Pipeline"
        subtitle={`${state.orders.length} total orders · ${state.orders.filter((o) => o.status === "qr_verification").length} pending QR verification`}
        action={{ label: "Export CSV", onClick: handleExport }}
      />

      <div className="p-3.5 sm:p-6">
        {/* Pipeline Filters — Sleek Horizontal Strip on Mobile, 9-Col Grid on Desktop */}
        <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-9 lg:overflow-visible">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={cn(
              "min-w-[78px] shrink-0 rounded-xl border px-3 py-2 text-center transition-colors lg:min-w-0",
              statusFilter === "all"
                ? "border-[hsl(var(--admin-accent))] bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))]"
                : "border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] text-[hsl(var(--admin-text-secondary))]",
            )}
          >
            <p className="text-[17px] font-bold leading-tight text-[hsl(var(--admin-text))]">
              {state.orders.length}
            </p>
            <p className="mt-0.5 text-[10.5px] font-medium text-[hsl(var(--admin-text-secondary))]">
              All
            </p>
          </button>
          {PIPELINE.map((stage) => {
            const count = state.orders.filter((o) => o.status === stage.status).length;
            const active = statusFilter === stage.status;
            return (
              <button
                key={stage.status}
                type="button"
                onClick={() => setStatusFilter(stage.status)}
                className={cn(
                  "min-w-[82px] shrink-0 rounded-xl border px-3 py-2 text-center transition-colors lg:min-w-0",
                  active
                    ? "border-[hsl(var(--admin-accent))] bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))]"
                    : "border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] text-[hsl(var(--admin-text-secondary))]",
                )}
              >
                <div
                  className="mx-auto mb-1 h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: stage.color }}
                />
                <p className="text-[17px] font-bold leading-tight text-[hsl(var(--admin-text))]">
                  {count}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[10.5px] font-medium text-[hsl(var(--admin-text-secondary))]">
                  {stage.label}
                </p>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--admin-text-tertiary))]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search LYM-2026-..., customer, +977, QR ref..."
              className="admin-input pl-9"
            />
          </div>
          <AdminButton variant="secondary" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> CSV
          </AdminButton>
        </div>

        {/* Desktop Table */}
        <AdminCard className="hidden overflow-hidden md:block">
          <div className="admin-scroll overflow-x-auto">
            <table className="w-full">
              <TableHeader>
                <Th>Order ID</Th>
                <Th>Customer (+977)</Th>
                <Th>Items &amp; Color-Lock</Th>
                <Th>Payment / QR</Th>
                <Th>Channel</Th>
                <Th>Total</Th>
                <Th>Status</Th>
                <Th className="text-right">Action</Th>
              </TableHeader>
              <tbody>
                {filtered.map((order) => (
                  <Tr key={order.id} onClick={() => setSelectedId(order.id)}>
                    <Td>
                      <span className="font-mono font-semibold text-[hsl(var(--admin-text))]">
                        {order.id}
                      </span>
                      <span className="block text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </Td>
                    <Td>
                      <p className="font-medium text-[hsl(var(--admin-text))]">{order.customerName}</p>
                      <p className="font-mono text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                        {order.customerPhone} · {order.city}
                      </p>
                    </Td>
                    <Td>
                      <p className="text-[hsl(var(--admin-text))]">
                        {order.items[0]?.shortName}
                        {order.items.length > 1 ? ` +${order.items.length - 1} more` : ""}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        {order.items.slice(0, 3).map((it, idx) => (
                          <span
                            key={`${it.sku}-${idx}`}
                            className="inline-flex items-center gap-1 rounded bg-[hsl(var(--admin-surface-2))] px-1.5 py-0.5 text-[10px]"
                          >
                            <span
                              className="h-2 w-2 rounded-full border border-white/20"
                              style={{ backgroundColor: it.colorCode }}
                            />
                            {it.color} / {it.size} ×{it.quantity}
                          </span>
                        ))}
                      </div>
                    </Td>
                    <Td>
                      <AdminBadge
                        variant={
                          order.paymentStatus === "verified"
                            ? "success"
                            : order.paymentStatus === "pending_verification"
                              ? "warning"
                              : order.paymentStatus === "refunded"
                                ? "danger"
                                : "neutral"
                        }
                      >
                        {order.paymentMethod.toUpperCase()} • {order.paymentStatus.replace("_", " ")}
                      </AdminBadge>
                      {order.qrReference && (
                        <p className="mt-0.5 font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                          Ref: {order.qrReference}
                        </p>
                      )}
                    </Td>
                    <Td className="capitalize">{order.channel}</Td>
                    <Td className="font-mono font-semibold text-[hsl(var(--admin-text))]">
                      {npr(order.total)}
                    </Td>
                    <Td>
                      <AdminBadge variant={STATUS_VARIANTS[order.status]}>
                        {order.status.replace("_", " ")}
                      </AdminBadge>
                    </Td>
                    <Td className="text-right">
                      <AdminButton
                        variant="secondary"
                        className="px-2.5 py-1 text-[11px]"
                        onClick={(e) => {
                          e?.stopPropagation();
                          setSelectedId(order.id);
                        }}
                      >
                        Inspect
                      </AdminButton>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>

        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {filtered.map((order) => (
            <AdminCard
              key={order.id}
              className="p-4 cursor-pointer"
              onClick={() => setSelectedId(order.id)}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[hsl(var(--admin-text))]">
                  {order.id}
                </span>
                <AdminBadge variant={STATUS_VARIANTS[order.status]}>
                  {order.status.replace("_", " ")}
                </AdminBadge>
              </div>
              <p className="mt-2 text-sm font-semibold text-[hsl(var(--admin-text))]">
                {order.customerName}
              </p>
              <p className="font-mono text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                {order.customerPhone} · {order.city}
              </p>
              <div className="mt-2.5 flex items-center justify-between border-t border-[hsl(var(--admin-border)/0.5)] pt-2 text-xs">
                <span className="text-[hsl(var(--admin-text-secondary))]">
                  {order.items.length} item(s) · {order.paymentMethod.toUpperCase()}
                </span>
                <span className="font-mono font-bold text-[hsl(var(--admin-text))]">
                  {npr(order.total)}
                </span>
              </div>
            </AdminCard>
          ))}
        </div>
      </div>

      {selected && (
        <OrderDetailDrawer
          order={selected}
          actorName={session?.name ?? "LAYMON Admin"}
          onTransition={async (nextStatus, paymentStatus) => {
            try {
              await transitionOrderStatus(
                selected.id,
                nextStatus,
                paymentStatus,
                session?.name ?? "LAYMON Admin",
              );
              toast.success(
                nextStatus === "cancelled" || nextStatus === "returned"
                  ? `${selected.id} marked ${nextStatus} — stock automatically restocked!`
                  : `${selected.id} updated to ${nextStatus.replace("_", " ")}`,
              );
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Status update failed");
            }
          }}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

function OrderDetailDrawer({
  order,
  onTransition,
  onClose,
}: {
  order: LaymonOrder;
  actorName: string;
  onTransition: (status: OrderStatus, paymentStatus?: LaymonOrder["paymentStatus"]) => Promise<void>;
  onClose: () => void;
}) {
  const allowedNext = VALID_STATUS_TRANSITIONS[order.status] ?? [];
  const stepIdx = TIMELINE_STEPS.findIndex((s) => s.status === order.status);

  const printPackingSlip = () => {
    const win = window.open("", "_blank", "width=760,height=900");
    if (!win) {
      toast.error("Popup blocked — allow popups to print packing slip.");
      return;
    }
    const fitLine = order.fitDial?.attached
      ? `${cmToFeetInches(order.fitDial.heightCm)} • ${order.fitDial.weightKg}kg • ${order.fitDial.vibe} → Recommended ${order.fitDial.recommendedSize}`
      : "Not attached";
    win.document.write(`<!doctype html><html><head><title>LAYMON Packing Slip — ${order.id}</title>
      <style>body{font-family:system-ui,sans-serif;padding:32px;color:#111;max-width:680px;margin:0 auto;}
      h1{margin:0;letter-spacing:-0.04em;} .mono{font-family:monospace;font-size:12px;}
      table{width:100%;border-collapse:collapse;margin:20px 0;} th,td{border-bottom:1px solid #ddd;padding:10px 6px;text-align:left;font-size:13px;}
      .box{border:1px solid #111;padding:12px;margin:14px 0;font-size:12px;}
      .swatch{display:inline-block;width:10px;height:10px;border-radius:50%;border:1px solid #444;margin-right:6px;vertical-align:middle;}
      </style></head><body>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111;padding-bottom:12px;">
        <div><h1>LAYMON®</h1><div class="mono">@laymon.clo • MADE IN NEPAL</div></div>
        <div style="text-align:right"><div class="mono"><strong>${order.id}</strong></div><div class="mono">${new Date(order.createdAt).toLocaleString()}</div></div>
      </div>
      <div class="box">
        <strong>DELIVER TO:</strong> ${order.customerName} (${order.customerPhone})<br/>
        ${order.landmark}, ${order.city} — Zone: ${order.deliveryZone.replace("_", " ").toUpperCase()}<br/>
        ${order.deliveryNotes ? `Notes: ${order.deliveryNotes}<br/>` : ""}
        <strong>FIT DIAL PROFILE:</strong> ${fitLine}<br/>
        <strong>COLOR-LOCK:</strong> ${order.colorLockConfirmed ? "VERIFIED ✓" : "PENDING"}
      </div>
      <table><thead><tr><th>SKU</th><th>Garment & Color-Lock</th><th>Size</th><th>Qty</th><th>Total</th></tr></thead><tbody>
        ${order.items
          .map(
            (i) =>
              `<tr><td class="mono">${i.sku}</td><td><span class="swatch" style="background:${i.colorCode}"></span>${i.shortName} (${i.color})</td><td>${i.size}</td><td>${i.quantity}</td><td class="mono">${npr(i.lineTotal)}</td></tr>`,
          )
          .join("")}
      </tbody></table>
      <div style="text-align:right;font-size:14px;">
        <div>Subtotal: ${npr(order.subtotal)}</div>
        ${order.discountAmount > 0 ? `<div>Discount (${order.couponCode}): -${npr(order.discountAmount)}</div>` : ""}
        <div>Delivery: ${order.deliveryFee === 0 ? "FREE" : npr(order.deliveryFee)}</div>
        <div style="font-size:18px;font-weight:700;margin-top:6px;">TOTAL: ${npr(order.total)}</div>
        <div class="mono" style="margin-top:6px;">PAYMENT: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus.replace("_", " ").toUpperCase()})${order.qrReference ? ` • REF: ${order.qrReference}` : ""}</div>
      </div>
      <script>window.print();</script></body></html>`);
    win.document.close();
  };

  const copyShareableReceipt = async () => {
    const text = [
      `LAYMON® (@laymon.clo) — ORDER ${order.id}`,
      `Customer: ${order.customerName} (${order.customerPhone})`,
      `Address: ${order.landmark}, ${order.city}`,
      ...order.items.map((i) => `• ${i.shortName} [${i.color} / ${i.size}] ×${i.quantity} — ${npr(i.lineTotal)}`),
      `Total: ${npr(order.total)} (${order.paymentMethod.toUpperCase()} — ${order.paymentStatus.replace("_", " ")})`,
    ].join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("Shareable invoice copied to clipboard");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-xl flex-col border-l border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[hsl(var(--admin-border))] px-5 py-4">
          <div>
            <h2 className="font-mono text-[15px] font-bold text-[hsl(var(--admin-text))]">{order.id}</h2>
            <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              {new Date(order.createdAt).toLocaleString()} · Channel: {order.channel.toUpperCase()}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <AdminButton variant="secondary" className="px-2.5 py-1.5 text-[11px]" onClick={copyShareableReceipt}>
              <Copy className="h-3 w-3" /> Copy
            </AdminButton>
            <AdminButton variant="secondary" className="px-2.5 py-1.5 text-[11px]" onClick={printPackingSlip}>
              <Printer className="h-3 w-3" /> Packing Slip
            </AdminButton>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[hsl(var(--admin-text-tertiary))] hover:bg-[hsl(var(--admin-surface-2))]"
              aria-label="Close drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="admin-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {/* Timeline */}
          <div className="rounded-lg border border-[hsl(var(--admin-border))] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[hsl(var(--admin-text))]">Fulfillment Status</span>
              <AdminBadge variant={STATUS_VARIANTS[order.status]}>{order.status.replace("_", " ")}</AdminBadge>
            </div>
            <div className="grid grid-cols-6 gap-1 text-center">
              {TIMELINE_STEPS.map((st, idx) => {
                const Icon = st.icon;
                const done = stepIdx >= 0 && idx <= stepIdx;
                return (
                  <div key={st.status} className="flex flex-col items-center">
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full border",
                        done
                          ? "border-[hsl(var(--admin-accent))] bg-[hsl(var(--admin-accent))] text-[hsl(var(--admin-accent-fg))]"
                          : "border-[hsl(var(--admin-border))] text-[hsl(var(--admin-text-tertiary))]",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="mt-1 text-[9px] text-[hsl(var(--admin-text-tertiary))]">{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* QR Payment Verification Box */}
          {order.paymentMethod === "qr" && (
            <div className="rounded-lg border border-[hsl(var(--admin-accent)/0.4)] bg-[hsl(var(--admin-accent-soft))] p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--admin-text))]">
                  <QrCode className="h-4 w-4 text-[hsl(var(--admin-accent))]" /> QR Payment Verification
                </span>
                <AdminBadge variant={order.paymentStatus === "verified" ? "success" : "warning"}>
                  {order.paymentStatus.replace("_", " ")}
                </AdminBadge>
              </div>
              <p className="mt-1.5 font-mono text-xs text-[hsl(var(--admin-text-secondary))]">
                Reference: {order.qrReference || "Not provided"} {order.qrProofName ? `· Proof: ${order.qrProofName}` : ""}
              </p>
              {order.qrProofUrl && order.qrProofUrl.startsWith("data:image") && (
                <img
                  src={order.qrProofUrl}
                  alt="Uploaded QR payment proof"
                  className="mt-2 max-h-40 rounded-lg border border-[hsl(var(--admin-border))] object-contain"
                />
              )}
              {order.paymentStatus !== "verified" && order.status !== "cancelled" && (
                <AdminButton
                  variant="primary"
                  className="mt-3 w-full text-xs"
                  onClick={() => void onTransition("confirmed", "verified")}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verify QR Payment &amp; Confirm Order
                </AdminButton>
              )}
            </div>
          )}

          {/* Customer & Shipping + Fit Dial */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[hsl(var(--admin-border))] p-3.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-text-tertiary))]">
                Customer &amp; Delivery
              </span>
              <p className="mt-1.5 text-sm font-semibold text-[hsl(var(--admin-text))]">{order.customerName}</p>
              <p className="font-mono text-xs text-[hsl(var(--admin-text-secondary))]">{order.customerPhone}</p>
              <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[hsl(var(--admin-text-secondary))]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[hsl(var(--admin-accent))]" />
                <span>
                  {order.landmark}, {order.city} ({order.deliveryZone.replace("_", " ")})
                </span>
              </p>
              {order.deliveryNotes && (
                <p className="mt-1.5 rounded bg-[hsl(var(--admin-surface-2))] p-2 text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  Note: {order.deliveryNotes}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-[hsl(var(--admin-border))] p-3.5">
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-text-tertiary))]">
                <Ruler className="h-3 w-3 text-[hsl(var(--admin-accent))]" /> Fit Dial &amp; Color-Lock
              </span>
              {order.fitDial?.attached ? (
                <div className="mt-2 space-y-1 text-xs">
                  <p className="text-[hsl(var(--admin-text))]">
                    Height: <strong>{cmToFeetInches(order.fitDial.heightCm)}</strong> ({order.fitDial.heightCm} cm)
                  </p>
                  <p className="text-[hsl(var(--admin-text))]">
                    Weight: <strong>{order.fitDial.weightKg} kg</strong>
                  </p>
                  <p className="text-[hsl(var(--admin-text))]">
                    Vibe: <strong>{order.fitDial.vibe}</strong> → Rec{" "}
                    <AdminBadge variant="accent">{order.fitDial.recommendedSize}</AdminBadge>
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-xs text-[hsl(var(--admin-text-tertiary))]">No Fit Dial attached</p>
              )}
              <div className="mt-2.5 border-t border-[hsl(var(--admin-border))] pt-2 text-[11px] text-[hsl(var(--admin-success))]">
                Visual Color-Lock: {order.colorLockConfirmed ? "Confirmed ✓" : "Unverified"}
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="rounded-lg border border-[hsl(var(--admin-border))] p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-text-tertiary))]">
              Line Items ({order.items.length})
            </span>
            <div className="mt-3 space-y-2.5">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.sku}-${idx}`}
                  className="flex items-center gap-3 rounded-lg bg-[hsl(var(--admin-surface-2))] p-2.5"
                >
                  <img
                    src={item.image}
                    alt={item.shortName}
                    className="h-12 w-12 rounded bg-white object-contain p-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[hsl(var(--admin-text))]">
                      {item.shortName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[hsl(var(--admin-text-secondary))]">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/25"
                        style={{ backgroundColor: item.colorCode }}
                      />
                      {item.color} · Size {item.size} · Qty {item.quantity}
                    </p>
                    <p className="font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                      {item.sku}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[hsl(var(--admin-text))]">
                    {npr(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[hsl(var(--admin-border))] pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[hsl(var(--admin-text-tertiary))]">Subtotal</span>
                <span className="font-mono">{npr(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-[hsl(var(--admin-success))]">
                  <span>Coupon ({order.couponCode})</span>
                  <span className="font-mono">-{npr(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[hsl(var(--admin-text-tertiary))]">Delivery Fee</span>
                <span className="font-mono">
                  {order.deliveryFee === 0 ? "Free" : npr(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[hsl(var(--admin-border))] pt-2 text-sm font-bold text-[hsl(var(--admin-text))]">
                <span>Total</span>
                <span className="font-mono">{npr(order.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Transition Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[hsl(var(--admin-border))] px-5 py-4">
          <div className="flex gap-2">
            {allowedNext.includes("cancelled") && (
              <AdminButton
                variant="danger"
                className="text-xs"
                onClick={() => void onTransition("cancelled")}
              >
                Cancel &amp; Restock
              </AdminButton>
            )}
            {allowedNext.includes("returned") && (
              <AdminButton
                variant="danger"
                className="text-xs"
                onClick={() => void onTransition("returned")}
              >
                Mark Returned
              </AdminButton>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {allowedNext
              .filter((s) => s !== "cancelled" && s !== "returned")
              .slice(0, 2)
              .map((next) => (
                <AdminButton
                  key={next}
                  variant="primary"
                  className="text-xs capitalize"
                  onClick={() => void onTransition(next)}
                >
                  Move → {next.replace("_", " ")}
                </AdminButton>
              ))}
            {allowedNext.length === 0 && (
              <span className="text-xs text-[hsl(var(--admin-text-tertiary))]">
                Order finalized {order.stockRestored ? "(stock restored)" : ""}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
