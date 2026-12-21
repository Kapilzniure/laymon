import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRightLeft, Cpu, MapPin, PackageCheck } from "lucide-react";
import { toast } from "sonner";
import { npr, sizes, type Size } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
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

export const Route = createFileRoute("/admin/warehouse")({
  component: AdminWarehousePage,
});

function AdminWarehousePage() {
  const { state, products, adjustVariantStock } = useLaymonStore();
  const { session } = useAdminAuth();
  const [productId, setProductId] = useState(products[0]?.id ?? "black-hoodie");
  const [size, setSize] = useState<Size>("M");
  const [qty, setQty] = useState(5);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    await adjustVariantStock({
      productId,
      size,
      warehouseDelta: -qty,
      storeDelta: qty,
      note: `Transfer DC-01 → KTM-01 (${qty} pcs)`,
      type: "transfer",
      actor: session?.name ?? "Owner",
    });
    toast.success(`Transferred ${qty} × ${target.shortName} (${size}) to Kathmandu Studio Floor`);
  };

  return (
    <div>
      <AdminTopbar
        title="Warehouse & Supply Chain"
        subtitle="Multi-location stock control across Jhamsikhel Studio (KTM-01), Patan Hub (DC-01), & Atelier Vault"
      />

      <div className="p-3.5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {state.warehouses.map((w) => (
            <AdminCard key={w.id} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <AdminBadge variant={w.type === "Flagship Store" ? "success" : "info"}>
                    {w.code} · {w.type}
                  </AdminBadge>
                  <h3 className="mt-2 text-sm font-semibold text-[hsl(var(--admin-text))]">
                    {w.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                    <MapPin className="h-3 w-3" /> {w.city} · {w.manager}
                  </p>
                </div>
                <StatusDot color="success" pulse={w.rfidActive} />
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  <span>Capacity Utilization</span>
                  <span className="font-mono">{w.capacityPercentage}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[hsl(var(--admin-surface-2))]">
                  <div
                    className="h-full rounded-full bg-[hsl(var(--admin-accent))]"
                    style={{ width: `${w.capacityPercentage}%` }}
                  />
                </div>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                <Cpu className="h-3.5 w-3.5 text-[hsl(var(--admin-accent))]" />
                {w.rfidActive ? "Live Barcode / Stock Sync Active" : "Manual Archive Audit"}
              </p>
            </AdminCard>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <AdminCard className="p-5 lg:col-span-5">
            <SectionHeader
              title="Inter-Location Stock Transfer"
              subtitle="Move stock from Patan Hub (DC-01) to Kathmandu Studio (KTM-01)"
              action={<ArrowRightLeft className="h-4 w-4 text-[hsl(var(--admin-accent))]" />}
            />
            <form onSubmit={handleTransfer} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                  Garment
                </label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="admin-input"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName} ({p.color})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                    Size
                  </label>
                  <select
                    value={size}
                    onChange={(e) => setSize(e.target.value as Size)}
                    className="admin-input"
                  >
                    {sizes.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                    className="admin-input font-mono"
                  />
                </div>
              </div>
              <AdminButton variant="primary" type="submit" className="w-full">
                Execute Transfer DC-01 → KTM-01
              </AdminButton>
            </form>
          </AdminCard>

          <AdminCard className="overflow-hidden lg:col-span-7">
            <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
              <SectionHeader
                title="Nepal Production & Inbound Purchase Orders"
                subtitle="Patan fleece knitting, Bhaktapur dye house, & Kathmandu embroidery batches"
              />
            </div>
            <div className="admin-scroll overflow-x-auto">
              <table className="w-full">
                <TableHeader>
                  <Th>PO #</Th>
                  <Th>Mill / Supplier</Th>
                  <Th>Units &amp; Cost</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Action</Th>
                </TableHeader>
                <tbody>
                  {state.inboundShipments.map((s) => (
                    <Tr key={s.id}>
                      <Td className="font-mono font-bold text-[hsl(var(--admin-text))]">
                        {s.poNumber}
                      </Td>
                      <Td>
                        <p className="font-medium text-[hsl(var(--admin-text))]">{s.supplier}</p>
                        <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                          {s.origin} → {s.destination}
                        </p>
                      </Td>
                      <Td>
                        <p className="font-mono font-semibold text-[hsl(var(--admin-text))]">
                          {s.totalUnits} pcs
                        </p>
                        <p className="font-mono text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                          {npr(s.totalCost)}
                        </p>
                      </Td>
                      <Td>
                        <AdminBadge variant={s.status === "Received" ? "success" : "warning"}>
                          {s.status}
                        </AdminBadge>
                      </Td>
                      <Td className="text-right">
                        <AdminButton
                          variant="secondary"
                          className="px-2.5 py-1 text-[11px]"
                          onClick={() => toast.success(`QC Audit verified for ${s.poNumber}`)}
                        >
                          <PackageCheck className="h-3.5 w-3.5" /> QC
                        </AdminButton>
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
