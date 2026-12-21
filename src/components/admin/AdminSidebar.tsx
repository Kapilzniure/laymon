import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Award,
  BarChart3,
  Bell,
  Boxes,
  ChevronRight,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Terminal,
  Ticket,
  TrendingUp,
  UserCog,
  Users,
  Wallet,
  Warehouse,
  X,
} from "lucide-react";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { cn } from "@/lib/utils";

export function AdminSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { state } = useLaymonStore();
  const { signOut } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);

  const pendingOrdersCount = state.orders.filter(
    (o) => o.status === "pending" || o.status === "qr_verification",
  ).length;
  const openReturnsCount = state.returns.filter((r) => r.status === "QC Inspection").length;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;
  const unreadDms = state.dmConversations.reduce((sum, c) => sum + c.unread, 0);

  const navGroups = [
    {
      label: "Overview",
      items: [
        { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
        { label: "Financials", href: "/admin/finance", icon: Wallet },
        { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
        { label: "AI Copilot", href: "/admin/ai-assistant", icon: Sparkles, badge: "AI" },
      ],
    },
    {
      label: "Operations & Retail",
      items: [
        { label: "POS & DM Order", href: "/admin/pos", icon: Terminal, badge: "LIVE" },
        { label: "Warehouse & Stock", href: "/admin/warehouse", icon: Warehouse },
        {
          label: "Returns & QC",
          href: "/admin/returns",
          icon: RefreshCw,
          badge: openReturnsCount > 0 ? String(openReturnsCount) : undefined,
        },
        { label: "Pocket OS View", href: "/admin/mobile", icon: Smartphone, badge: "App" },
      ],
    },
    {
      label: "Catalog",
      items: [
        { label: "Products", href: "/admin/products", icon: Package },
        { label: "Inventory Matrix", href: "/admin/inventory", icon: Boxes },
        { label: "Drops & Capsules", href: "/admin/collections", icon: FolderOpen },
      ],
    },
    {
      label: "Sales & CRM",
      items: [
        {
          label: "Orders & Fulfillment",
          href: "/admin/orders",
          icon: ShoppingBag,
          badge: pendingOrdersCount > 0 ? String(pendingOrdersCount) : undefined,
        },
        { label: "Customers CRM", href: "/admin/customers", icon: Users },
        {
          label: "DM & WhatsApp CRM",
          href: "/admin/whatsapp",
          icon: MessageCircle,
          badge: unreadDms > 0 ? String(unreadDms) : undefined,
        },
      ],
    },
    {
      label: "Growth & Curation",
      items: [
        { label: "Marketing & List", href: "/admin/marketing", icon: TrendingUp },
        { label: "Loyalty Club", href: "/admin/loyalty", icon: Award, badge: "VIP" },
        { label: "Coupons", href: "/admin/coupons", icon: Ticket },
        { label: "Storefront CMS", href: "/admin/cms", icon: FileText },
      ],
    },
    {
      label: "System & Team",
      items: [
        { label: "Staff & Roles", href: "/admin/staff", icon: UserCog },
        {
          label: "Notifications",
          href: "/admin/notifications",
          icon: Bell,
          badge: unreadNotifs > 0 ? String(unreadNotifs) : undefined,
        },
        { label: "Settings", href: "/admin/settings", icon: Settings },
      ],
    },
  ];

  useEffect(() => {
    setMounted(true);
    const handleOpen = () => setMobileOpen(true);
    window.addEventListener("open-admin-menu", handleOpen);
    return () => window.removeEventListener("open-admin-menu", handleOpen);
  }, []);

  const filteredGroups = navGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => i.label.toLowerCase().includes(searchQuery.toLowerCase())),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[hsl(var(--admin-border))] px-5">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--admin-accent))] text-[11px] font-extrabold text-[hsl(var(--admin-accent-fg))] shadow-sm">
              LM
            </span>
            <div className="leading-none">
              <span className="block text-sm font-bold tracking-tight text-[hsl(var(--admin-text))]">
                LAYMON® OS
              </span>
              <span className="block text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                @laymon.clo • Nepal
              </span>
            </div>
          </Link>
        </div>

        <nav className="admin-scroll flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-5">
              <span className="mb-2 block px-3 text-[10px] font-medium uppercase tracking-[0.15em] text-[hsl(var(--admin-text-tertiary))]">
                {group.label}
              </span>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-colors",
                        active
                          ? "bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))] font-medium"
                          : "text-[hsl(var(--admin-text-secondary))] hover:bg-[hsl(var(--admin-surface-2))] hover:text-[hsl(var(--admin-text))]",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active
                            ? "text-[hsl(var(--admin-accent))]"
                            : "text-[hsl(var(--admin-text-tertiary))] group-hover:text-[hsl(var(--admin-text-secondary))]",
                        )}
                        strokeWidth={1.6}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[hsl(var(--admin-accent-soft))] px-1.5 text-[10px] font-semibold text-[hsl(var(--admin-accent))]">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-1 border-t border-[hsl(var(--admin-border))] p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-[hsl(var(--admin-text-secondary))] transition-colors hover:bg-[hsl(var(--admin-surface-2))] hover:text-[hsl(var(--admin-text))]"
          >
            <Store className="h-4 w-4" strokeWidth={1.6} />
            View Storefront
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-[hsl(var(--admin-text-tertiary))] transition-colors hover:bg-[hsl(var(--admin-danger-soft))] hover:text-[hsl(var(--admin-danger))]"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.6} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MOBILE TOP HEADER */}
      <div className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-4 lg:hidden">
        <Link to="/admin" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[hsl(var(--admin-accent))] text-[10px] font-extrabold text-[hsl(var(--admin-accent-fg))]">
            LM
          </span>
          <div>
            <span className="block text-xs font-bold text-[hsl(var(--admin-text))]">LAYMON®</span>
            <span className="block text-[9px] font-medium text-[hsl(var(--admin-accent))]">
              RETAIL OS
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          <Link
            to="/"
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] px-2.5 text-xs font-medium text-[hsl(var(--admin-text))]"
          >
            <Store className="h-3.5 w-3.5 text-[hsl(var(--admin-accent))]" />
            <span>Store</span>
          </Link>
          <Link
            to="/admin/notifications"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text-secondary))]"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadNotifs > 0 && (
              <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[hsl(var(--admin-accent))] text-[9px] font-bold text-[hsl(var(--admin-accent-fg))]">
                {unreadNotifs}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex h-8 items-center gap-1.5 rounded-lg bg-[hsl(var(--admin-accent))] px-3 text-xs font-medium text-[hsl(var(--admin-accent-fg))]"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* MOBILE BOTTOM TAB BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-white/10 bg-black/95 px-2 backdrop-blur-xl lg:hidden">
        {[
          { to: "/admin", label: "Home", icon: LayoutDashboard },
          { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
          { to: "/admin/pos", label: "POS", icon: Terminal },
          { to: "/admin/inventory", label: "Stock", icon: Boxes },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-1.5 text-center transition-colors",
                active ? "text-white" : "text-neutral-400 hover:text-white",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center gap-1 px-3 py-1.5 text-center text-neutral-400 hover:text-white"
        >
          <Menu className="h-5 w-5" />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </div>

      {/* MOBILE DRAWER */}
      {mobileOpen &&
        mounted &&
        createPortal(
          <div className="admin-root fixed inset-0 z-[9999] flex bg-black/75 backdrop-blur-md lg:hidden">
            <div className="absolute inset-0" onClick={() => setMobileOpen(false)} />
            <div className="relative flex h-full w-[85%] max-w-[320px] flex-col border-r border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] shadow-2xl">
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-[hsl(var(--admin-border))] px-4">
                <span className="text-xs font-bold text-[hsl(var(--admin-text))]">
                  LAYMON® ADMIN OS
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--admin-border))]"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="shrink-0 border-b border-[hsl(var(--admin-border))] p-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--admin-text-tertiary))]" />
                  <input
                    type="text"
                    placeholder="Filter admin sections..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-9 w-full rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] pl-9 pr-3 text-xs text-[hsl(var(--admin-text))]"
                  />
                </div>
              </div>
              <div className="admin-scroll flex-1 space-y-5 overflow-y-auto p-4">
                {filteredGroups.map((g) => (
                  <div key={g.label}>
                    <span className="mb-2 block px-2 text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-text-tertiary))]">
                      {g.label}
                    </span>
                    <div className="space-y-1">
                      {g.items.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium",
                              active
                                ? "bg-[hsl(var(--admin-accent)/0.16)] text-[hsl(var(--admin-accent))] font-semibold"
                                : "text-[hsl(var(--admin-text))] hover:bg-[hsl(var(--admin-surface-2))]",
                            )}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="flex-1">{item.label}</span>
                            {item.badge && (
                              <span className="rounded-full bg-[hsl(var(--admin-accent-soft))] px-2 py-0.5 text-[10px] font-semibold text-[hsl(var(--admin-accent))]">
                                {item.badge}
                              </span>
                            )}
                            <ChevronRight className="h-4 w-4 text-[hsl(var(--admin-text-tertiary))]" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
