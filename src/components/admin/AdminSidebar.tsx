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
  Moon,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Sun,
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
import { useAdminTheme } from "./AdminThemeContext";
import { cn } from "@/lib/utils";

export function AdminSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { state } = useLaymonStore();
  const { signOut } = useAdminAuth();
  const { lightMode, toggleTheme } = useAdminTheme();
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
      <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-[hsl(var(--admin-border))] px-5">
          <Link to="/admin" className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--admin-accent))] text-[11px] font-extrabold text-[hsl(var(--admin-accent-fg))] shadow-sm">
              LM
            </span>
            <div className="leading-tight">
              <span className="block text-[14.5px] font-bold tracking-tight text-[hsl(var(--admin-text))]">
                LAYMON® OS
              </span>
              <span className="block text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                @laymon.clo • Nepal
              </span>
            </div>
          </Link>
        </div>

        <nav className="admin-scroll flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-5">
              <span className="mb-2 block px-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--admin-text-tertiary))]">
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
                        "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors",
                        active
                          ? "bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))] font-semibold border border-[hsl(var(--admin-border-hover))]"
                          : "border border-transparent text-[hsl(var(--admin-text-secondary))] hover:bg-[hsl(var(--admin-surface-2))] hover:text-[hsl(var(--admin-text))]",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active
                            ? "text-[hsl(var(--admin-accent))]"
                            : "text-[hsl(var(--admin-text-tertiary))] group-hover:text-[hsl(var(--admin-text))]",
                        )}
                        strokeWidth={1.75}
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
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] text-[hsl(var(--admin-text-secondary))] transition-colors hover:bg-[hsl(var(--admin-surface-2))] hover:text-[hsl(var(--admin-text))]"
          >
            <Store className="h-4 w-4" strokeWidth={1.7} />
            View Storefront
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] text-[hsl(var(--admin-text-tertiary))] transition-colors hover:bg-[hsl(var(--admin-surface-2))] hover:text-[hsl(var(--admin-text))]"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.7} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* SLEEK MOBILE TOP HEADER */}
      <div className="sticky top-0 z-40 flex h-13 shrink-0 w-full items-center justify-between border-b border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface)/0.94)] px-3.5 backdrop-blur-xl lg:hidden">
        <Link to="/admin" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[hsl(var(--admin-accent))] text-[10px] font-extrabold text-[hsl(var(--admin-accent-fg))]">
            LM
          </span>
          <div className="leading-none">
            <span className="block text-[12.5px] font-bold tracking-tight text-[hsl(var(--admin-text))]">
              LAYMON®
            </span>
            <span className="mt-0.5 block text-[9px] font-medium tracking-[0.14em] text-[hsl(var(--admin-text-tertiary))]">
              RETAIL OS
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          <Link
            to="/"
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] px-2.5 text-[11.5px] font-medium text-[hsl(var(--admin-text))]"
          >
            <Store className="h-3.5 w-3.5" />
            <span>Store</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={lightMode ? "Switch to dark mode" : "Switch to light mode"}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text-secondary))] hover:text-[hsl(var(--admin-text))]"
          >
            {lightMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>

          <Link
            to="/admin/notifications"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text-secondary))] hover:text-[hsl(var(--admin-text))]"
            aria-label="Notifications"
          >
            <Bell className="h-3.5 w-3.5" />
            {unreadNotifs > 0 && (
              <span className="absolute -right-1 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[hsl(var(--admin-accent))] px-0.5 text-[8.5px] font-bold text-[hsl(var(--admin-accent-fg))]">
                {unreadNotifs}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex h-8 items-center gap-1 rounded-lg border border-[hsl(var(--admin-border-hover))] bg-[hsl(var(--admin-surface-3))] px-2.5 text-[11.5px] font-semibold text-[hsl(var(--admin-text))]"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* SLEEK MOBILE BOTTOM TAB BAR — NO glaring white active blocks; subtle hairline + crisp bright icon */}
      <nav
        aria-label="Mobile admin navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-bg)/0.95)] px-2 pt-1 pb-[max(0.45rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
      >
        <div className="grid grid-cols-5">
          {[
            { to: "/admin", label: "Home", icon: LayoutDashboard, count: 0 },
            { to: "/admin/orders", label: "Orders", icon: ShoppingBag, count: pendingOrdersCount },
            { to: "/admin/pos", label: "POS", icon: Terminal, count: 0 },
            { to: "/admin/inventory", label: "Stock", icon: Boxes, count: 0 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.to;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={cn(
                  "relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-lg py-1 text-center transition-colors",
                  active
                    ? "text-[hsl(var(--admin-text))] font-semibold"
                    : "text-[hsl(var(--admin-text-tertiary))] hover:text-[hsl(var(--admin-text-secondary))]",
                )}
              >
                {/* Crisp subtle top indicator bar when active */}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full bg-[hsl(var(--admin-accent))]"
                  />
                )}
                <div
                  className={cn(
                    "relative flex h-7 w-10 items-center justify-center rounded-full transition-colors",
                    active && "bg-[hsl(var(--admin-surface-2))]",
                  )}
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.1 : 1.65} />
                  {tab.count > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[hsl(var(--admin-accent))] px-1 text-[8.5px] font-bold text-[hsl(var(--admin-accent-fg))]">
                      {tab.count}
                    </span>
                  )}
                </div>
                <span className="text-[10px] leading-none tracking-tight">{tab.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-lg py-1 text-center text-[hsl(var(--admin-text-tertiary))] hover:text-[hsl(var(--admin-text-secondary))]"
          >
            <div className="flex h-7 w-10 items-center justify-center rounded-full">
              <Menu className="h-[19px] w-[19px]" strokeWidth={1.65} />
            </div>
            <span className="text-[10px] leading-none tracking-tight">More</span>
          </button>
        </div>
      </nav>

      {/* MOBILE DRAWER */}
      {mobileOpen &&
        mounted &&
        createPortal(
          <div
            className={cn(
              "admin-root fixed inset-0 z-[9999] flex bg-black/75 backdrop-blur-md lg:hidden",
              lightMode && "admin-light",
            )}
          >
            <div className="absolute inset-0" onClick={() => setMobileOpen(false)} />
            <div className="relative flex h-full w-[86%] max-w-[330px] flex-col border-r border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] shadow-2xl">
              <div className="flex h-13 shrink-0 items-center justify-between border-b border-[hsl(var(--admin-border))] px-4">
                <span className="text-[13px] font-bold tracking-tight text-[hsl(var(--admin-text))]">
                  LAYMON® ADMIN OS
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text))]"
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
                    className="admin-input pl-9"
                  />
                </div>
              </div>

              <div className="admin-scroll flex-1 space-y-5 overflow-y-auto p-3.5">
                {filteredGroups.map((g) => (
                  <div key={g.label}>
                    <span className="mb-1.5 block px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--admin-text-tertiary))]">
                      {g.label}
                    </span>
                    <div className="space-y-0.5">
                      {g.items.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              "flex min-h-[42px] items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-colors",
                              active
                                ? "bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))] font-semibold border border-[hsl(var(--admin-border-hover))]"
                                : "border border-transparent text-[hsl(var(--admin-text-secondary))] hover:bg-[hsl(var(--admin-surface-2))] hover:text-[hsl(var(--admin-text))]",
                            )}
                          >
                            <Icon
                              className={cn(
                                "h-4 w-4 shrink-0",
                                active
                                  ? "text-[hsl(var(--admin-accent))]"
                                  : "text-[hsl(var(--admin-text-tertiary))]",
                              )}
                            />
                            <span className="flex-1">{item.label}</span>
                            {item.badge && (
                              <span className="rounded-full bg-[hsl(var(--admin-accent-soft))] px-2 py-0.5 text-[10px] font-semibold text-[hsl(var(--admin-accent))]">
                                {item.badge}
                              </span>
                            )}
                            <ChevronRight className="h-3.5 w-3.5 text-[hsl(var(--admin-text-tertiary))]" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="shrink-0 grid grid-cols-2 gap-2 border-t border-[hsl(var(--admin-border))] p-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[12px] font-medium text-[hsl(var(--admin-text))]"
                >
                  <Store className="h-3.5 w-3.5" /> Storefront
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[12px] font-medium text-[hsl(var(--admin-text-secondary))]"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
