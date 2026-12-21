import { createFileRoute } from "@tanstack/react-router";
import { Banknote, Download, QrCode, TrendingUp, Wallet } from "lucide-react";
import { toast } from "sonner";
import { npr } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { downloadCsv } from "@/services/laymonApi";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminBadge, AdminCard, SectionHeader, TableHeader, Td, Th, Tr } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/finance")({
  component: AdminFinancePage,
});

function AdminFinancePage() {
  const { state } = useLaymonStore();
  const activeOrders = state.orders.filter(
    (o) => o.status !== "cancelled" && o.status !== "returned",
  );
  const grossRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
  const qrVolume = activeOrders
    .filter((o) => o.paymentMethod === "qr")
    .reduce((s, o) => s + o.total, 0);
  const codVolume = activeOrders
    .filter((o) => o.paymentMethod === "cod")
    .reduce((s, o) => s + o.total, 0);
  const verifiedTotal = activeOrders
    .filter((o) => o.paymentStatus === "verified")
    .reduce((s, o) => s + o.total, 0);
  const estVat = Math.round(grossRevenue * 0.13);

  const exportLedger = () => {
    downloadCsv(
      `laymon-finance-ledger-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Order ID", "Customer", "Method", "Payment Status", "Subtotal", "Delivery", "Discount", "Total NPR"],
      activeOrders.map((o) => [
        o.id,
        o.customerName,
        o.paymentMethod,
        o.paymentStatus,
        o.subtotal,
        o.deliveryFee,
        o.discountAmount,
        o.total,
      ]),
    );
    toast.success("Exported LAYMON NPR Financial Ledger CSV");
  };

  return (
    <div>
      <AdminTopbar
        title="Financials & NPR Settlement Ledger"
        subtitle="Fonepay / eSewa QR reconciliation, Nepal COD receivables, and 13% VAT estimate"
        action={{ label: "Export Ledger CSV", onClick: exportLedger }}
      />

      <div className="p-3.5 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminCard className="p-4">
            <TrendingUp className="h-4 w-4 text-[hsl(var(--admin-accent))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Gross Sales</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {npr(grossRevenue)}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <QrCode className="h-4 w-4 text-[hsl(var(--admin-success))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">QR Volume</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">{npr(qrVolume)}</p>
          </AdminCard>
          <AdminCard className="p-4">
            <Banknote className="h-4 w-4 text-[hsl(var(--admin-info))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">COD Receivables</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">{npr(codVolume)}</p>
          </AdminCard>
          <AdminCard className="p-4">
            <Wallet className="h-4 w-4 text-[hsl(var(--admin-warning))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              Verified / Est. VAT (13%)
            </p>
            <p className="font-mono text-lg font-bold text-[hsl(var(--admin-text))]">
              {npr(verifiedTotal)}
            </p>
            <p className="font-mono text-[10px] text-[hsl(var(--admin-warning))]">
              VAT est: {npr(estVat)}
            </p>
          </AdminCard>
        </div>

        <AdminCard className="overflow-hidden">
          <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
            <SectionHeader
              title="Order Payment Reconciliation"
              action={
                <button
                  type="button"
                  onClick={exportLedger}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[hsl(var(--admin-accent))] hover:underline"
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </button>
              }
            />
          </div>
          <div className="admin-scroll overflow-x-auto">
            <table className="w-full">
              <TableHeader>
                <Th>Order ID</Th>
                <Th>Customer</Th>
                <Th>Method / Ref</Th>
                <Th>Payment Status</Th>
                <Th className="text-right">Total (NPR)</Th>
              </TableHeader>
              <tbody>
                {state.orders.map((o) => (
                  <Tr key={o.id}>
                    <Td className="font-mono font-semibold text-[hsl(var(--admin-text))]">{o.id}</Td>
                    <Td>{o.customerName}</Td>
                    <Td className="font-mono text-xs uppercase">
                      {o.paymentMethod} {o.qrReference ? `· ${o.qrReference}` : ""}
                    </Td>
                    <Td>
                      <AdminBadge
                        variant={
                          o.paymentStatus === "verified"
                            ? "success"
                            : o.paymentStatus === "pending_verification"
                              ? "warning"
                              : o.paymentStatus === "refunded"
                                ? "danger"
                                : "info"
                        }
                      >
                        {o.paymentStatus.replace("_", " ")}
                      </AdminBadge>
                    </Td>
                    <Td className="text-right font-mono font-bold text-[hsl(var(--admin-text))]">
                      {npr(o.total)}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
