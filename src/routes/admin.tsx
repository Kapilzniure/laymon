import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminThemeProvider, useAdminTheme } from "@/components/admin/AdminThemeContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "LAYMON® OS — Admin Operations" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayoutRoute,
});

function AdminShellInner() {
  const { lightMode } = useAdminTheme();

  return (
    <div
      className={cn(
        "admin-root flex h-[100dvh] w-full flex-col overflow-hidden lg:flex-row",
        lightMode && "admin-light",
      )}
    >
      <AdminSidebar />
      <main className="admin-scroll flex-1 overflow-y-auto pb-24 lg:pb-6">
        <Outlet />
      </main>
    </div>
  );
}

function AdminLayoutRoute() {
  return (
    <AdminThemeProvider>
      <AdminAuthGate>
        <AdminShellInner />
      </AdminAuthGate>
    </AdminThemeProvider>
  );
}
