import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "LAYMON® OS — Admin Operations" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayoutRoute,
});

function AdminLayoutRoute() {
  return (
    <AdminAuthGate>
      <div className="admin-root flex h-[100dvh] w-full flex-col overflow-hidden lg:flex-row">
        <AdminSidebar />
        <div className="admin-scroll flex-1 overflow-y-auto pb-20 lg:pb-0">
          <Outlet />
        </div>
      </div>
    </AdminAuthGate>
  );
}
