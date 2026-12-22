import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Download,
  Package,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { sizes, type Product, type Size } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { downloadCsv } from "@/services/laymonApi";
import { generateLaymonSku, variantKey } from "@/services/laymonSeed";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  SectionHeader,
  StatusDot,
  TableHeader,
  Td,
  Th,
  Tr,
} from "@/components/admin/AdminUI";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/inventory")({
  component: AdminInventoryPage,
});

function AdminInventoryPage() {
  const { state, products, adjustVariantStock } = useLaymonStore();
  const { session } = useAdminAuth();
  const [search, setSearch] = useState("");
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("all");
  const [editingCell, setEditingCell] = useState<{
    product: Product;
    size: Size;
  } | null>(null);
  const [warehouseDelta, setWarehouseDelta] = useState(10);
  const [storeDelta, setStoreDelta] = useState(0);
  const [note, setNote] = useState("Restock batch received");

  const filtered = products.filter((p) =>
    `${p.shortName} ${p.color} ${p.category} ${p.id}`.toLowerCase().includes(search.toLowerCase()),
  );

  let totalWarehouse = 0;
  let totalStore = 0;
  let lowVariantCount = 0;
  let outVariantCount = 0;

  for (const p of products) {
    for (const sz of sizes) {
      const split = state.variantWarehouseSplit[variantKey(p.id, sz)] ?? {
        warehouse: p.stock[sz] ?? 0,
        store: 0,
        incoming: 0,
      };
      totalWarehouse += split.warehouse;
      totalStore += split.store;
      const qty = p.stock[sz] ?? 0;
      if (qty === 0) outVariantCount++;
      else if (qty <= 3) lowVariantCount++;
    }
  }

  const handleExportCsv = () => {
    const rows: Array<Array<string | number>> = [];
    for (const p of filtered) {
      for (const sz of sizes) {
        const split = state.variantWarehouseSplit[variantKey(p.id, sz)] ?? {
          warehouse: p.stock[sz] ?? 0,
          store: 0,
          incoming: 0,
        };
        rows.push([
          p.shortName,
          p.color,
          sz,
          generateLaymonSku(p, sz),
          split.warehouse,
          split.store,
          p.stock[sz] ?? 0,
        ]);
      }
    }
    downloadCsv(
      `laymon-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Product", "Colorway", "Size", "SKU", "Warehouse DC-01", "Flagship KTM-01", "Total Stock"],
      rows,
    );
    toast.success("Exported Size × Color inventory matrix to CSV");
  };

  const handleBulkRestockLow = async () => {
    let count = 0;
    for (const p of products) {
      for (const sz of sizes) {
        if ((p.stock[sz] ?? 0) <= 2) {
          await adjustVariantStock({
            productId: p.id,
            size: sz,
            warehouseDelta: 6,
            storeDelta: 2,
            note: "Bulk low-stock replenishment (+8 pcs)",
            type: "restock",
            actor: session?.name ?? "Owner",
          });
          count++;
          if (count >= 12) break;
        }
      }
      if (count >= 12) break;
    }
    toast.success(`Bulk restocked ${count} critical/out-of-stock variants (+8 pcs each)`);
  };

  return (
    <div>
      <AdminTopbar
        title="Inventory & Variant Matrix"
        subtitle={`${products.length * sizes.length} Size × Colorway SKUs across Patan Hub & Kathmandu Studio`}
        action={{ label: "Bulk Restock Low SKUs", onClick: () => void handleBulkRestockLow() }}
      />

      <div className="p-3.5 sm:p-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminCard className="p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--admin-info-soft))]">
              <Package className="h-4 w-4 text-[hsl(var(--admin-info))]" />
            </div>
            <p className="mt-3 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              Patan Hub (DC-01)
            </p>
            <p className="font-mono text-[20px] font-semibold text-[hsl(var(--admin-text))]">
              {totalWarehouse.toLocaleString()}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--admin-success-soft))]">
              <Package className="h-4 w-4 text-[hsl(var(--admin-success))]" />
            </div>
            <p className="mt-3 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              Kathmandu Studio Floor
            </p>
            <p className="font-mono text-[20px] font-semibold text-[hsl(var(--admin-text))]">
              {totalStore.toLocaleString()}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--admin-warning-soft))]">
              <AlertTriangle className="h-4 w-4 text-[hsl(var(--admin-warning))]" />
            </div>
            <p className="mt-3 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              Low Stock Variants (≤3)
            </p>
            <p className="font-mono text-[20px] font-semibold text-[hsl(var(--admin-warning))]">
              {lowVariantCount}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--admin-danger-soft))]">
              <TrendingDown className="h-4 w-4 text-[hsl(var(--admin-danger))]" />
            </div>
            <p className="mt-3 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              Sold Out Variants
            </p>
            <p className="font-mono text-[20px] font-semibold text-[hsl(var(--admin-danger))]">
              {outVariantCount}
            </p>
          </AdminCard>
        </div>

        {/* Toolbar */}
        <div className="mt-5 mb-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--admin-text-tertiary))]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by product, color, 333..."
                className="admin-input pl-9"
              />
            </div>
            <select
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
              className="admin-input w-full sm:w-56"
            >
              <option value="all">All Locations (Combined)</option>
              {state.warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.code} — {w.name}
                </option>
              ))}
            </select>
          </div>
          <AdminButton variant="secondary" onClick={handleExportCsv}>
            <Download className="h-4 w-4" /> Export Matrix CSV
          </AdminButton>
        </div>

        {/* Mobile Tappable Variant Cards (Zero Horizontal Scroll) */}
        <div className="space-y-3 md:hidden">
          {filtered.map((p) => {
            const rowTotal = sizes.reduce((sum, sz) => sum + (p.stock[sz] ?? 0), 0);
            return (
              <AdminCard key={p.id} className="p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img
                      src={p.image}
                      alt={p.shortName}
                      className="h-11 w-10 shrink-0 rounded-lg bg-white object-contain p-0.5"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[hsl(var(--admin-text))]">
                        {p.shortName}
                      </p>
                      <p className="truncate text-[11.5px] text-[hsl(var(--admin-text-secondary))]">
                        {p.color} · {p.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 font-mono text-[13px] font-bold">
                    <StatusDot
                      color={rowTotal === 0 ? "danger" : rowTotal <= 8 ? "warning" : "success"}
                    />
                    {rowTotal}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {sizes.map((sz) => {
                    const split = state.variantWarehouseSplit[variantKey(p.id, sz)];
                    const displayQty =
                      selectedWarehouse === "loc-ktm"
                        ? (split?.store ?? 0)
                        : selectedWarehouse === "loc-dc"
                          ? (split?.warehouse ?? p.stock[sz] ?? 0)
                          : (p.stock[sz] ?? 0);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          setEditingCell({ product: p, size: sz });
                          setWarehouseDelta(5);
                          setStoreDelta(0);
                          setNote(`Restock ${p.shortName} (${sz})`);
                        }}
                        className={cn(
                          "flex min-h-[42px] items-center justify-between rounded-lg border px-3 font-mono text-[12.5px] font-semibold transition-colors active:scale-95",
                          displayQty === 0
                            ? "border-[hsl(var(--admin-danger)/0.45)] bg-[hsl(var(--admin-danger-soft))] text-[hsl(var(--admin-danger))]"
                            : displayQty <= 3
                              ? "border-[hsl(var(--admin-warning)/0.45)] bg-[hsl(var(--admin-warning-soft))] text-[hsl(var(--admin-warning))]"
                              : "border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text))]",
                        )}
                      >
                        <span className="opacity-75">{sz}</span>
                        <span>{displayQty}</span>
                      </button>
                    );
                  })}
                </div>
              </AdminCard>
            );
          })}
        </div>

        {/* Desktop Size × Color Matrix Table */}
        <AdminCard className="hidden overflow-hidden md:block">
          <div className="border-b border-[hsl(var(--admin-border))] p-4">
            <SectionHeader
              title="Variant Matrix Editor (Size XS–XXL × Colorway)"
              subtitle="Click any size cell to restock or adjust Warehouse vs Store Floor inventory"
            />
          </div>
          <div className="admin-scroll overflow-x-auto">
            <table className="w-full">
              <TableHeader>
                <Th>Product &amp; Colorway</Th>
                <Th>Base SKU</Th>
                {sizes.map((sz) => (
                  <Th key={sz} className="text-center">
                    {sz}
                  </Th>
                ))}
                <Th className="text-right">Total</Th>
              </TableHeader>
              <tbody>
                {filtered.map((p) => {
                  const rowTotal = sizes.reduce((sum, sz) => sum + (p.stock[sz] ?? 0), 0);
                  return (
                    <Tr key={p.id}>
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.image}
                            alt={p.shortName}
                            className="h-9 w-9 shrink-0 rounded bg-white object-contain p-0.5"
                          />
                          <div>
                            <p className="font-medium text-[hsl(var(--admin-text))]">
                              {p.shortName}
                            </p>
                            <p className="flex items-center gap-1.5 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                              <span
                                className="h-2 w-2 rounded-full border border-white/25"
                                style={{ backgroundColor: p.colorCode }}
                              />
                              {p.color} · {p.category}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td className="font-mono text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                        {generateLaymonSku(p, "M").replace(/-M$/, "")}
                      </Td>
                      {sizes.map((sz) => {
                        const split = state.variantWarehouseSplit[variantKey(p.id, sz)];
                        const displayQty =
                          selectedWarehouse === "loc-ktm"
                            ? (split?.store ?? 0)
                            : selectedWarehouse === "loc-dc"
                              ? (split?.warehouse ?? p.stock[sz] ?? 0)
                              : (p.stock[sz] ?? 0);
                        return (
                          <Td key={sz} className="text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCell({ product: p, size: sz });
                                setWarehouseDelta(5);
                                setStoreDelta(0);
                                setNote(`Restock ${p.shortName} (${sz})`);
                              }}
                              className={cn(
                                "inline-flex h-8 w-11 items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors hover:border-[hsl(var(--admin-accent))]",
                                displayQty === 0
                                  ? "border-[hsl(var(--admin-danger)/0.4)] bg-[hsl(var(--admin-danger-soft))] text-[hsl(var(--admin-danger))]"
                                  : displayQty <= 3
                                    ? "border-[hsl(var(--admin-warning)/0.4)] bg-[hsl(var(--admin-warning-soft))] text-[hsl(var(--admin-warning))]"
                                    : "border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text))]",
                              )}
                              title={`Click to adjust ${generateLaymonSku(p, sz)}`}
                            >
                              {displayQty}
                            </button>
                          </Td>
                        );
                      })}
                      <Td className="text-right font-mono font-semibold text-[hsl(var(--admin-text))]">
                        <div className="inline-flex items-center gap-1.5">
                          <StatusDot
                            color={rowTotal === 0 ? "danger" : rowTotal <= 8 ? "warning" : "success"}
                          />
                          {rowTotal}
                        </div>
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminCard>

        {/* Stock Movement Audit Log */}
        <AdminCard className="mt-6 overflow-hidden">
          <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
            <SectionHeader
              title="Stock Movement Audit Log"
              subtitle="Every storefront deduction, POS sale, cancel restock, and manual adjustment"
            />
          </div>
          <div className="divide-y divide-[hsl(var(--admin-border)/0.5)]">
            {state.stockMovements.slice(0, 15).map((m) => (
              <div key={m.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                    m.delta > 0
                      ? "bg-[hsl(var(--admin-success-soft))]"
                      : "bg-[hsl(var(--admin-surface-2))]",
                  )}
                >
                  {m.delta > 0 ? (
                    <TrendingUp className="h-3.5 w-3.5 text-[hsl(var(--admin-success))]" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 text-[hsl(var(--admin-text-tertiary))]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-[hsl(var(--admin-text))]">
                    <span className="font-semibold">{m.productName}</span> ({m.size}) ·{" "}
                    <span className="text-[hsl(var(--admin-text-secondary))]">{m.note}</span>
                  </p>
                  <p className="font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                    {m.sku} · {m.actor} · {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>
                <AdminBadge variant={m.delta > 0 ? "success" : "warning"}>
                  {m.delta > 0 ? `+${m.delta}` : m.delta}
                </AdminBadge>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      {/* Adjust Stock Modal */}
      {editingCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-5 shadow-2xl">
            <h3 className="text-sm font-semibold text-[hsl(var(--admin-text))]">
              Adjust Stock — {editingCell.product.shortName} ({editingCell.size})
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              SKU: {generateLaymonSku(editingCell.product, editingCell.size)} · Current Total:{" "}
              {editingCell.product.stock[editingCell.size]} pcs
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  Patan Hub DC-01 Delta
                </label>
                <input
                  type="number"
                  value={warehouseDelta}
                  onChange={(e) => setWarehouseDelta(Number(e.target.value))}
                  className="admin-input font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  KTM Studio Floor Delta
                </label>
                <input
                  type="number"
                  value={storeDelta}
                  onChange={(e) => setStoreDelta(Number(e.target.value))}
                  className="admin-input font-mono"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Audit Note
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <AdminButton variant="secondary" onClick={() => setEditingCell(null)}>
                Cancel
              </AdminButton>
              <AdminButton
                variant="primary"
                onClick={async () => {
                  await adjustVariantStock({
                    productId: editingCell.product.id,
                    size: editingCell.size,
                    warehouseDelta,
                    storeDelta,
                    note,
                    type: warehouseDelta + storeDelta >= 0 ? "restock" : "adjustment",
                    actor: session?.name ?? "LAYMON Admin",
                  });
                  toast.success(
                    `Updated ${editingCell.product.shortName} (${editingCell.size}) inventory`,
                  );
                  setEditingCell(null);
                }}
              >
                <Plus className="h-3.5 w-3.5" /> Apply Adjustment
              </AdminButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
