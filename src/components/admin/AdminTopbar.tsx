import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Bell, Database, Moon, Plus, Sparkles, Store, Sun } from "lucide-react";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useAdminTheme } from "./AdminThemeContext";
import { Avatar } from "./AdminUI";

interface AdminTopbarProps {
  title: string;
  subtitle?: string;
  action?: { label: string; onClick?: () => void };
}

export function AdminTopbar({ title, subtitle, action }: AdminTopbarProps) {
  const { state, backendMode } = useLaymonStore();
  const { session } = useAdminAuth();
  const { lightMode, toggleTheme } = useAdminTheme();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <header className="static z-30 flex items-center justify-between gap-3 border-b border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-bg)/0.92)] px-4 py-3 backdrop-blur-xl sm:px-6 lg:sticky lg:top-0 lg:min-h-16">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[15.5px] font-semibold leading-snug tracking-tight text-[hsl(var(--admin-text))] sm:text-[18px]">
            {title}
          </h1>
          <div className="hidden items-center gap-1.5 rounded-full border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] px-2.5 py-0.5 text-[11px] font-medium text-[hsl(var(--admin-text-secondary))] xl:flex">
            <span
              className={`h-2 w-2 rounded-full ${
                backendMode === "supabase"
                  ? "bg-[hsl(var(--admin-success))]"
                  : "bg-[hsl(var(--admin-warning))]"
              }`}
            />
            <Database className="h-3 w-3 opacity-75" />
            {backendMode === "supabase" ? "Supabase Live" : "Local Studio"}
          </div>
        </div>
        {subtitle && (
          <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[hsl(var(--admin-text-secondary))] sm:text-[12.5px]">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* Desktop Daylight / Obsidian Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="hidden h-10 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] px-3 text-[12.5px] font-semibold text-[hsl(var(--admin-text))] transition-colors hover:border-[hsl(var(--admin-border-hover))] lg:inline-flex"
          title={lightMode ? "Switch to Obsidian Dark Mode" : "Switch to Studio Daylight Mode"}
        >
          {lightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          <span>{lightMode ? "Dark" : "Light"}</span>
        </button>

        <Link
          to="/"
          className="hidden h-10 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] px-3 text-[12.5px] font-semibold text-[hsl(var(--admin-text))] transition-colors hover:border-[hsl(var(--admin-border-hover))] lg:inline-flex"
          title="Return to LAYMON Storefront"
        >
          <Store className="h-4 w-4" strokeWidth={1.8} />
          <span>Store</span>
        </Link>

        <Link
          to="/admin/ai-assistant"
          className="hidden h-10 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-accent)/0.3)] bg-[hsl(var(--admin-accent-soft))] px-3 text-[12.5px] font-semibold text-[hsl(var(--admin-accent))] transition-colors hover:border-[hsl(var(--admin-accent))] xl:inline-flex"
        >
          <Sparkles className="h-4 w-4" strokeWidth={1.8} />
          <span>AI Copilot</span>
        </Link>

        {/* Desktop Notifications Popover (Mobile uses header bell) */}
        <div className="relative hidden lg:block">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text))] transition-colors hover:border-[hsl(var(--admin-border-hover))]"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={1.8} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[hsl(var(--admin-accent))] px-1 text-[9.5px] font-bold text-[hsl(var(--admin-accent-fg))]">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-3.5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[hsl(var(--admin-border))] pb-2.5">
                <span className="text-[13.5px] font-semibold text-[hsl(var(--admin-text))]">
                  LAYMON Alert Feed
                </span>
                <Link
                  to="/admin/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="text-[12px] font-medium text-[hsl(var(--admin-accent))] hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="mt-2.5 max-h-72 space-y-2 overflow-y-auto pr-1">
                {state.notifications.slice(0, 4).map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] p-2.5 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-accent))]">
                        {n.category}
                      </span>
                      <span className="text-[10.5px] text-[hsl(var(--admin-text-tertiary))]">
                        {n.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] font-semibold text-[hsl(var(--admin-text))]">
                      {n.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11.5px] text-[hsl(var(--admin-text-secondary))]">
                      {n.description}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 border-t border-[hsl(var(--admin-border))] pt-2.5 text-center">
                <Link
                  to="/admin/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[hsl(var(--admin-text))] hover:underline"
                >
                  Open Notifications Center <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="hidden items-center gap-2 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] px-2.5 py-1.5 xl:flex">
          <Avatar name={session?.name ?? "LAYMON"} size={26} />
          <div className="leading-tight">
            <span className="block text-[12.5px] font-semibold text-[hsl(var(--admin-text))]">
              {session?.name ?? "LAYMON Owner"}
            </span>
            <span className="block text-[10.5px] capitalize text-[hsl(var(--admin-text-secondary))]">
              {session?.role ?? "owner"}
            </span>
          </div>
        </div>

        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[hsl(var(--admin-accent))] px-3 text-[12px] font-semibold text-[hsl(var(--admin-accent-fg))] shadow-sm transition-colors hover:bg-[hsl(var(--admin-accent-hover))] sm:h-10 sm:px-4 sm:text-[13px]"
          >
            <Plus className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={2.2} />
            <span className="whitespace-nowrap">{action.label}</span>
          </button>
        )}
      </div>
    </header>
  );
}
