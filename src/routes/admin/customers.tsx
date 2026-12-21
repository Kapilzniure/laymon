import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  MapPin,
  Phone,
  Ruler,
  Search,
  ShoppingBag,
  StickyNote,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cmToFeetInches, npr } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { downloadCsv } from "@/services/laymonApi";
import type { LaymonCustomer } from "@/services/laymonTypes";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  Avatar,
  TableHeader,
  Td,
  Th,
  Tr,
} from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/customers")({
  component: AdminCustomersPage,
});

function AdminCustomersPage() {
  const { state, addCustomerNote } = useLaymonStore();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const filtered = state.customers.filter((c) =>
    `${c.name} ${c.phone} ${c.handle} ${c.city}`.toLowerCase().includes(search.toLowerCase()),
  );
  const selected = state.customers.find((c) => c.id === selectedId) ?? null;
  const totalLtv = state.customers.reduce((s, c) => s + c.totalSpent, 0);
  const repeatCount = state.customers.filter((c) => c.ordersCount >= 2).length;

  const openCustomer = (c: LaymonCustomer) => {
    setSelectedId(c.id);
    setNoteDraft(c.notes ?? "");
  };

  return (
    <div>
      <AdminTopbar
        title="Customer CRM"
        subtitle={`${state.customers.length} customers · ${repeatCount} repeat buyers · Total LTV ${npr(totalLtv)}`}
        action={{
          label: "Export CRM CSV",
          onClick: () => {
            downloadCsv(
              `laymon-customers-${new Date().toISOString().slice(0, 10)}.csv`,
              ["Name", "Phone", "Handle", "City", "Orders", "Total Spent NPR", "Saved Size", "Tier"],
              filtered.map((c) => [
                c.name,
                c.phone,
                c.handle,
                c.city,
                c.ordersCount,
                c.totalSpent,
                c.savedSize ?? "",
                c.loyaltyTier,
              ]),
            );
            toast.success("Exported LAYMON Customer CRM to CSV");
          },
        }}
      />

      <div className="p-3.5 sm:p-6">
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminCard className="p-4">
            <Users className="h-4 w-4 text-[hsl(var(--admin-info))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Total Customers</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.customers.length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <ShoppingBag className="h-4 w-4 text-[hsl(var(--admin-success))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Total Spend</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {npr(totalLtv)}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <Ruler className="h-4 w-4 text-[hsl(var(--admin-accent))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              With Fit Dial Saved
            </p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.customers.filter((c) => c.lastFitDial || c.savedSize).length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <Users className="h-4 w-4 text-[hsl(var(--admin-warning))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Repeat Buyers</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {repeatCount}
            </p>
          </AdminCard>
        </div>

        <div className="mb-4 max-w-sm relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--admin-text-tertiary))]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, +977 phone, city..."
            className="admin-input pl-9"
          />
        </div>

        <AdminCard className="overflow-hidden">
          <div className="admin-scroll overflow-x-auto">
            <table className="w-full">
              <TableHeader>
                <Th>Customer</Th>
                <Th>Phone (+977)</Th>
                <Th>Orders</Th>
                <Th>Total Spend</Th>
                <Th>Fit Dial / Size</Th>
                <Th>Tags</Th>
                <Th className="text-right">Profile</Th>
              </TableHeader>
              <tbody>
                {filtered.map((c) => (
                  <Tr key={c.id} onClick={() => openCustomer(c)}>
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.name} size={34} />
                        <div>
                          <p className="font-medium text-[hsl(var(--admin-text))]">{c.name}</p>
                          <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                            {c.handle} · {c.city}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td className="font-mono text-xs">{c.phone}</Td>
                    <Td className="font-mono font-semibold text-[hsl(var(--admin-text))]">
                      {c.ordersCount}
                    </Td>
                    <Td className="font-mono font-semibold text-[hsl(var(--admin-text))]">
                      {npr(c.totalSpent)}
                    </Td>
                    <Td>
                      {c.lastFitDial ? (
                        <span className="text-xs">
                          {cmToFeetInches(c.lastFitDial.heightCm)} · {c.lastFitDial.weightKg}kg →{" "}
                          <AdminBadge variant="accent">{c.lastFitDial.recommendedSize}</AdminBadge>
                        </span>
                      ) : c.savedSize ? (
                        <AdminBadge variant="accent">Size {c.savedSize}</AdminBadge>
                      ) : (
                        <span className="text-xs text-[hsl(var(--admin-text-tertiary))]">—</span>
                      )}
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        {c.tags.map((t) => (
                          <AdminBadge key={t} variant={t === "Repeat Buyer" ? "success" : "neutral"}>
                            {t}
                          </AdminBadge>
                        ))}
                      </div>
                    </Td>
                    <Td className="text-right">
                      <AdminButton
                        variant="secondary"
                        className="px-2.5 py-1 text-[11px]"
                        onClick={(e) => {
                          e?.stopPropagation();
                          openCustomer(c);
                        }}
                      >
                        Open
                      </AdminButton>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedId(null)} />
          <div className="relative flex h-full w-full max-w-lg flex-col border-l border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[hsl(var(--admin-border))] px-5 py-4">
              <h2 className="text-sm font-semibold text-[hsl(var(--admin-text))]">
                Customer Profile — {selected.name}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[hsl(var(--admin-surface-2))]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="admin-scroll flex-1 space-y-4 overflow-y-auto p-5">
              <div className="flex items-center gap-3">
                <Avatar name={selected.name} size={48} />
                <div>
                  <p className="text-base font-semibold text-[hsl(var(--admin-text))]">
                    {selected.name}
                  </p>
                  <p className="text-xs text-[hsl(var(--admin-text-tertiary))]">
                    {selected.handle} · {selected.loyaltyTier} ({selected.loyaltyPoints} pts)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[hsl(var(--admin-surface-2))] p-3">
                  <p className="font-mono text-lg font-bold text-[hsl(var(--admin-text))]">
                    {selected.ordersCount}
                  </p>
                  <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">Orders</p>
                </div>
                <div className="rounded-lg bg-[hsl(var(--admin-surface-2))] p-3">
                  <p className="font-mono text-lg font-bold text-[hsl(var(--admin-text))]">
                    {npr(selected.totalSpent)}
                  </p>
                  <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">Spend</p>
                </div>
                <div className="rounded-lg bg-[hsl(var(--admin-surface-2))] p-3">
                  <p className="font-mono text-lg font-bold text-[hsl(var(--admin-accent))]">
                    {selected.savedSize ?? "—"}
                  </p>
                  <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">Fit Size</p>
                </div>
              </div>

              <div className="space-y-1.5 rounded-lg border border-[hsl(var(--admin-border))] p-3.5 text-xs">
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[hsl(var(--admin-accent))]" /> {selected.phone}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[hsl(var(--admin-accent))]" />{" "}
                  {selected.landmark ? `${selected.landmark}, ` : ""}
                  {selected.city}, Nepal
                </p>
              </div>

              {/* Order History */}
              <div className="rounded-lg border border-[hsl(var(--admin-border))] p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-text-tertiary))]">
                  Order History
                </span>
                <div className="mt-2 space-y-2">
                  {state.orders
                    .filter((o) => o.customerPhone === selected.phone)
                    .map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between rounded bg-[hsl(var(--admin-surface-2))] px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-mono font-semibold text-[hsl(var(--admin-text))]">
                            {ord.id}
                          </span>
                          <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                            {ord.items.map((i) => `${i.shortName} (${i.size})`).join(", ")}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-[hsl(var(--admin-text))]">
                          {npr(ord.total)}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[hsl(var(--admin-text-secondary))]">
                  <StickyNote className="h-3.5 w-3.5" /> Stylist / Client Notes
                </label>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  className="admin-input resize-none"
                />
                <AdminButton
                  variant="primary"
                  className="mt-2 text-xs"
                  onClick={() => {
                    addCustomerNote(selected.id, noteDraft);
                    toast.success("Customer note saved");
                  }}
                >
                  Save Note
                </AdminButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
