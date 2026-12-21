import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminBadge, AdminCard, StatusDot } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/notifications")({
  component: AdminNotificationsPage,
});

function AdminNotificationsPage() {
  const { state, markAllNotificationsRead, toggleNotificationRead } = useLaymonStore();
  const unread = state.notifications.filter((n) => !n.read).length;

  return (
    <div>
      <AdminTopbar
        title="Notifications & Operations Alerts"
        subtitle={`${unread} unread alerts across storefront checkout, QR verifications, and stock thresholds`}
        action={{
          label: "Mark All Read",
          onClick: () => {
            markAllNotificationsRead();
            toast.success("All notifications marked as read");
          },
        }}
      />

      <div className="p-3.5 sm:p-6 space-y-3">
        {state.notifications.map((n) => (
          <AdminCard
            key={n.id}
            className={`p-4 transition-colors ${!n.read ? "border-l-4 border-l-[hsl(var(--admin-accent))]" : ""}`}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <StatusDot
                    color={
                      n.priority === "critical"
                        ? "danger"
                        : n.priority === "high"
                          ? "warning"
                          : "info"
                    }
                    pulse={!n.read}
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <AdminBadge variant="accent">{n.category}</AdminBadge>
                    <span className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                      {n.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[hsl(var(--admin-text))]">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[hsl(var(--admin-text-secondary))]">
                    {n.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {n.actionUrl && (
                  <Link
                    to={n.actionUrl}
                    className="rounded-lg bg-[hsl(var(--admin-surface-2))] px-3 py-1.5 text-xs font-medium text-[hsl(var(--admin-text))] hover:text-[hsl(var(--admin-accent))]"
                  >
                    {n.actionLabel ?? "Open"}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => toggleNotificationRead(n.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[hsl(var(--admin-border))] px-2.5 py-1.5 text-[11px] text-[hsl(var(--admin-text-secondary))]"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> {n.read ? "Unread" : "Read"}
                </button>
              </div>
            </div>
          </AdminCard>
        ))}

        {state.notifications.length === 0 && (
          <AdminCard className="py-14 text-center text-[hsl(var(--admin-text-tertiary))]">
            <Bell className="mx-auto mb-2 h-6 w-6 opacity-40" />
            <p className="text-xs">No operational alerts right now.</p>
          </AdminCard>
        )}
      </div>
    </div>
  );
}
