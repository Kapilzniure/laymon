import { createFileRoute } from "@tanstack/react-router";
import { Activity, Shield, UserCog } from "lucide-react";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminCard,
  Avatar,
  SectionHeader,
  TableHeader,
  Td,
  Th,
  Tr,
} from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/staff")({
  component: AdminStaffPage,
});

const ROLE_CARDS = [
  { name: "Owner", desc: "Full access to financials, staff, RLS settings & drops" },
  { name: "Admin", desc: "Manage orders, QR verification, products, CMS & coupons" },
  { name: "Staff", desc: "Fulfillment pipeline, inventory restock, & POS sales" },
];

function AdminStaffPage() {
  const { state } = useLaymonStore();

  return (
    <div>
      <AdminTopbar
        title="Staff, Roles & Activity Logs"
        subtitle={`${state.staff.length} team members · Protected by LAYMON Role Guard & Supabase RLS`}
      />

      <div className="p-3.5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {ROLE_CARDS.map((r) => (
            <AdminCard key={r.name} className="p-4">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-[hsl(var(--admin-accent))]" />
                <span className="text-sm font-semibold text-[hsl(var(--admin-text))]">{r.name}</span>
              </div>
              <p className="mt-2 text-xs text-[hsl(var(--admin-text-secondary))]">{r.desc}</p>
            </AdminCard>
          ))}
        </div>

        <AdminCard className="overflow-hidden">
          <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
            <SectionHeader title="LAYMON Team Roster" />
          </div>
          <div className="admin-scroll overflow-x-auto">
            <table className="w-full">
              <TableHeader>
                <Th>Member</Th>
                <Th>Role</Th>
                <Th>Shift / Location</Th>
                <Th>Status</Th>
                <Th>Permissions</Th>
              </TableHeader>
              <tbody>
                {state.staff.map((m) => (
                  <Tr key={m.id}>
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={m.name} size={32} />
                        <div>
                          <p className="font-medium text-[hsl(var(--admin-text))]">{m.name}</p>
                          <p className="font-mono text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                            {m.email}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <AdminBadge variant={m.role === "owner" ? "accent" : "info"}>
                        {m.role}
                      </AdminBadge>
                    </Td>
                    <Td className="text-xs">{m.shift ?? "Flexible"}</Td>
                    <Td>
                      <AdminBadge variant={m.status === "active" ? "success" : "neutral"}>
                        {m.status}
                      </AdminBadge>
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        {m.permissions.slice(0, 4).map((p) => (
                          <span
                            key={p}
                            className="rounded bg-[hsl(var(--admin-surface-2))] px-1.5 py-0.5 text-[10px]"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>

        <AdminCard className="overflow-hidden">
          <div className="border-b border-[hsl(var(--admin-border))] p-4 sm:p-5">
            <SectionHeader
              title="Operations Audit Trail"
              action={
                <AdminBadge variant="neutral">
                  <Activity className="h-3 w-3" /> Live
                </AdminBadge>
              }
            />
          </div>
          <div className="divide-y divide-[hsl(var(--admin-border)/0.5)]">
            {state.activityLogs.slice(0, 12).map((log) => (
              <div key={log.id} className="flex items-center gap-3 px-5 py-3">
                <UserCog className="h-4 w-4 shrink-0 text-[hsl(var(--admin-text-tertiary))]" />
                <div className="flex-1 text-xs">
                  <span className="font-semibold text-[hsl(var(--admin-text))]">{log.user}</span>{" "}
                  <span className="text-[hsl(var(--admin-text-tertiary))]">{log.action}</span>{" "}
                  <span className="font-mono font-medium text-[hsl(var(--admin-text))]">
                    {log.target}
                  </span>
                </div>
                <span className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">{log.time}</span>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
