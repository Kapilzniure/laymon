import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, Plus, Ticket, Trash2, TrendingUp, X } from "lucide-react";
import { toast } from "sonner";
import { npr } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import type { LaymonCoupon } from "@/services/laymonTypes";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  TableHeader,
  Td,
  Th,
  Tr,
} from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/coupons")({
  component: AdminCouponsPage,
});

function AdminCouponsPage() {
  const { state, upsertCoupon, deleteCoupon } = useLaymonStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [type, setType] = useState<LaymonCoupon["type"]>("percentage");
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrderAmount, setMinOrderAmount] = useState(1500);
  const [usageLimit, setUsageLimit] = useState(200);
  const [validUntil, setValidUntil] = useState("2026-12-31");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertCoupon({
        code: code.toUpperCase(),
        type,
        discountValue: type === "free-shipping" ? 0 : discountValue,
        minOrderAmount,
        usageLimit,
        status: "active",
        validFrom: new Date().toISOString().slice(0, 10),
        validUntil,
      });
      toast.success(`Coupon ${code.toUpperCase()} is now live on LAYMON checkout & POS`);
      setCode("");
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save coupon");
    }
  };

  return (
    <div>
      <AdminTopbar
        title="Coupons & Promo Codes"
        subtitle={`${state.coupons.length} codes · ${state.coupons.filter((c) => c.status === "active").length} active across storefront & POS`}
        action={{ label: "Create Coupon", onClick: () => setModalOpen(true) }}
      />

      <div className="p-3.5 sm:p-6">
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminCard className="p-4">
            <Ticket className="h-4 w-4 text-[hsl(var(--admin-success))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Active Codes</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.coupons.filter((c) => c.status === "active").length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <TrendingUp className="h-4 w-4 text-[hsl(var(--admin-info))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Total Redemptions</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.coupons.reduce((s, c) => s + c.used, 0)}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <Ticket className="h-4 w-4 text-[hsl(var(--admin-accent))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Free Shipping</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.coupons.filter((c) => c.type === "free-shipping").length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <Ticket className="h-4 w-4 text-[hsl(var(--admin-warning))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Disabled/Expired</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.coupons.filter((c) => c.status !== "active").length}
            </p>
          </AdminCard>
        </div>

        <AdminCard className="overflow-hidden">
          <div className="admin-scroll overflow-x-auto">
            <table className="w-full">
              <TableHeader>
                <Th>Code</Th>
                <Th>Type</Th>
                <Th>Discount</Th>
                <Th>Min Order</Th>
                <Th>Usage</Th>
                <Th>Valid Until</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </TableHeader>
              <tbody>
                {state.coupons.map((c) => (
                  <Tr key={c.id}>
                    <Td className="font-mono font-bold text-[hsl(var(--admin-accent))]">{c.code}</Td>
                    <Td className="capitalize">{c.type.replace("-", " ")}</Td>
                    <Td className="font-mono font-medium text-[hsl(var(--admin-text))]">
                      {c.type === "percentage"
                        ? `${c.discountValue}% off`
                        : c.type === "fixed"
                          ? `${npr(c.discountValue)} off`
                          : "Free Delivery"}
                    </Td>
                    <Td className="font-mono">{npr(c.minOrderAmount)}</Td>
                    <Td className="font-mono">
                      {c.used} / {c.usageLimit}
                    </Td>
                    <Td className="font-mono text-xs">{c.validUntil}</Td>
                    <Td>
                      <button
                        type="button"
                        onClick={async () => {
                          await upsertCoupon({
                            ...c,
                            status: c.status === "active" ? "disabled" : "active",
                          });
                          toast.success(`Toggled ${c.code}`);
                        }}
                      >
                        <AdminBadge variant={c.status === "active" ? "success" : "neutral"}>
                          {c.status}
                        </AdminBadge>
                      </button>
                    </Td>
                    <Td className="text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(c.code);
                            toast.success(`Copied ${c.code}`);
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-[hsl(var(--admin-surface-3))]"
                          aria-label="Copy code"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteCoupon(c.id);
                            toast.success(`Deleted ${c.code}`);
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded text-[hsl(var(--admin-danger))] hover:bg-[hsl(var(--admin-danger-soft))]"
                          aria-label="Delete coupon"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-5 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[hsl(var(--admin-text))]">
                New LAYMON Promo Code
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Code
              </label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="DROP05VIP"
                className="admin-input font-mono uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as LaymonCoupon["type"])}
                  className="admin-input"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed NPR</option>
                  <option value="free-shipping">Free Delivery</option>
                </select>
              </div>
              {type !== "free-shipping" && (
                <div>
                  <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                    Value ({type === "percentage" ? "%" : "NPR"})
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    className="admin-input font-mono"
                  />
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  Min Order (NPR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                  className="admin-input font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  Limit
                </label>
                <input
                  type="number"
                  min={1}
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(Number(e.target.value))}
                  className="admin-input font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  Valid Until
                </label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="admin-input font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <AdminButton variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </AdminButton>
              <AdminButton variant="primary" type="submit">
                <Plus className="h-3.5 w-3.5" /> Create Code
              </AdminButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
