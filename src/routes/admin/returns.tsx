import { createFileRoute } from "@tanstack/react-router";
import { ArrowRightLeft, CreditCard, PackageCheck } from "lucide-react";
import { toast } from "sonner";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  SectionHeader,
  TableHeader,
  Td,
  Th,
  Tr,
} from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/returns")({
  component: AdminReturnsPage,
});

function AdminReturnsPage() {
  const { state, resolveReturn } = useLaymonStore();

  return (
    <div>
      <AdminTopbar
        title="Returns & 7-Day Size Exchange (RMA)"
        subtitle="Inspect returned LAYMON garments and automatically restock pristine items back to studio floor"
      />

      <div className="p-3.5 sm:p-6 space-y-5">
        <AdminCard className="overflow-hidden">
          <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
            <SectionHeader title="Active RMA & Exchange Register" />
          </div>
          <div className="admin-scroll overflow-x-auto">
            <table className="w-full">
              <TableHeader>
                <Th>RMA / Order</Th>
                <Th>Customer</Th>
                <Th>Garment &amp; Size</Th>
                <Th>Reason</Th>
                <Th>Status</Th>
                <Th className="text-right">Resolution</Th>
              </TableHeader>
              <tbody>
                {state.returns.map((rma) => (
                  <Tr key={rma.id}>
                    <Td>
                      <span className="font-mono font-bold text-[hsl(var(--admin-text))]">
                        {rma.rmaNumber}
                      </span>
                      <span className="block font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                        {rma.orderId}
                      </span>
                    </Td>
                    <Td>
                      <p className="font-medium text-[hsl(var(--admin-text))]">{rma.customerName}</p>
                      <p className="font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                        {rma.customerPhone}
                      </p>
                    </Td>
                    <Td>
                      <p className="text-[hsl(var(--admin-text))]">{rma.itemName}</p>
                      <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                        Size {rma.itemSize} · {rma.condition}
                      </p>
                    </Td>
                    <Td className="text-xs">{rma.reason}</Td>
                    <Td>
                      <AdminBadge
                        variant={
                          rma.status === "Restocked" || rma.status === "Exchanged"
                            ? "success"
                            : rma.status === "Refunded"
                              ? "info"
                              : "warning"
                        }
                      >
                        {rma.status}
                      </AdminBadge>
                    </Td>
                    <Td className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <AdminButton
                          variant="secondary"
                          className="px-2.5 py-1 text-[11px]"
                          disabled={rma.status === "Restocked"}
                          onClick={async () => {
                            await resolveReturn(rma.id, "Restocked");
                            toast.success(`${rma.rmaNumber} approved & restocked (+1 studio floor)`);
                          }}
                        >
                          <PackageCheck className="h-3.5 w-3.5" /> Restock
                        </AdminButton>
                        <AdminButton
                          variant="primary"
                          className="px-2.5 py-1 text-[11px]"
                          disabled={rma.status === "Exchanged"}
                          onClick={async () => {
                            await resolveReturn(rma.id, "Exchanged");
                            toast.success(`Size exchange completed for ${rma.customerName}`);
                          }}
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5" /> Exchange
                        </AdminButton>
                        <AdminButton
                          variant="ghost"
                          className="px-2 py-1 text-[11px]"
                          disabled={rma.status === "Refunded"}
                          onClick={async () => {
                            await resolveReturn(rma.id, "Refunded");
                            toast.success(`Refund issued for ${rma.rmaNumber}`);
                          }}
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                        </AdminButton>
                      </div>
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
