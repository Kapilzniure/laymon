import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CreditCard, Database, RotateCcw, Save, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminBadge, AdminButton, AdminCard, SectionHeader } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const { state, backendMode, updateSettings, resetDemoData } = useLaymonStore();
  const [form, setForm] = useState(state.settings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(form);
      toast.success("LAYMON settings & delivery rules saved");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminTopbar
        title="Store Settings & Delivery Rules"
        subtitle="Configure Inside Valley vs Outside Valley NPR fees, QR merchant label, and studio metadata"
      />

      <form onSubmit={handleSave} className="max-w-3xl space-y-5 p-3.5 sm:p-6">
        <AdminCard className="p-5 space-y-4">
          <SectionHeader
            title="Brand & Studio Identity"
            action={
              <AdminBadge variant={backendMode === "supabase" ? "success" : "warning"}>
                <Database className="h-3 w-3" /> {backendMode === "supabase" ? "Supabase Live" : "Local Store"}
              </AdminBadge>
            }
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                Brand Name
              </label>
              <input
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                Social Handle
              </label>
              <input
                value={form.handle}
                onChange={(e) => setForm({ ...form, handle: e.target.value })}
                className="admin-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                Studio Email
              </label>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                WhatsApp / Support (+977)
              </label>
              <input
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="admin-input font-mono"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
              Studio Address
            </label>
            <input
              value={form.studioAddress}
              onChange={(e) => setForm({ ...form, studioAddress: e.target.value })}
              className="admin-input"
            />
          </div>
        </AdminCard>

        <AdminCard className="p-5 space-y-4">
          <SectionHeader
            title="Nepal Delivery Fee Rules (Synced Live to Checkout)"
            subtitle="Applied automatically in BagCheckoutDrawer and POS"
            action={<Truck className="h-4 w-4 text-[hsl(var(--admin-accent))]" />}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                Inside Valley Fee (NPR)
              </label>
              <input
                type="number"
                min={0}
                value={form.insideValleyFee}
                onChange={(e) => setForm({ ...form, insideValleyFee: Math.max(0, Number(e.target.value)) })}
                className="admin-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                Outside Valley Fee (NPR)
              </label>
              <input
                type="number"
                min={0}
                value={form.outsideValleyFee}
                onChange={(e) => setForm({ ...form, outsideValleyFee: Math.max(0, Number(e.target.value)) })}
                className="admin-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
                Free Shipping Threshold (NPR)
              </label>
              <input
                type="number"
                min={0}
                value={form.freeShippingThreshold}
                onChange={(e) =>
                  setForm({ ...form, freeShippingThreshold: Math.max(0, Number(e.target.value)) })
                }
                className="admin-input font-mono"
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard className="p-5 space-y-4">
          <SectionHeader
            title="Payments (QR & Cash on Delivery)"
            action={<CreditCard className="h-4 w-4 text-[hsl(var(--admin-accent))]" />}
          />
          <div>
            <label className="mb-1 block text-xs text-[hsl(var(--admin-text-secondary))]">
              QR Merchant Card Heading
            </label>
            <input
              value={form.qrMerchantLabel}
              onChange={(e) => setForm({ ...form, qrMerchantLabel: e.target.value })}
              className="admin-input font-mono"
            />
          </div>
          <div className="flex flex-wrap gap-6 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.codEnabled}
                onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
              />
              Cash on Delivery (COD) Enabled
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.qrEnabled}
                onChange={(e) => setForm({ ...form, qrEnabled: e.target.checked })}
              />
              Fonepay / eSewa QR Payment Enabled
            </label>
          </div>
        </AdminCard>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <AdminButton variant="primary" type="submit" disabled={saving}>
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save Settings"}
          </AdminButton>

          {backendMode === "local" && (
            <AdminButton
              variant="danger"
              onClick={() => {
                resetDemoData();
                toast.success("Reset local LAYMON preview data to fresh mockStore seed");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Local Preview Store
            </AdminButton>
          )}
        </div>
      </form>
    </div>
  );
}
