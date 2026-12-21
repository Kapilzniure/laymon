import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Bell, Database, Plus, Sparkles, Store } from "lucide-react";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { Avatar } from "./AdminUI";

interface AdminTopbarProps {
  title: string;
  subtitle?: string;
  action?: { label: string; onClick?: () => void };
}

export function AdminTopbar({ title, subtitle, action }: AdminTopbarProps) {
  const { state, backendMode } = useLaymonStore();
  const { session } = useAdminAuth();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 border-b border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-bg)/0.85)] px-4 py-2.5 backdrop-blur-xl sm:px-6 sm:py-0">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          <h1 className="truncate text-sm font-semibold leading-none text-[hsl(var(--admin-text))] sm:text-[17px]">
            {title}
          </h1>
          <div className="hidden items-center gap-1.5 rounded-full border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] px-2.5 py-0.5 text-[10px] text-[hsl(var(--admin-text-secondary))] md:flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                backendMode === "supabase"
                  ? "bg-[hsl(var(--admin-success))]"
                  : "bg-[hsl(var(--admin-warning))]"
              }`}
            />
            <Database className="h-3 w-3 opacity-70" />
            {backendMode === "supabase" ? "Supabase Live DB" : "Local Studio Store"}
          </div>
        </div>
        {subtitle && (
          <p className="mt-1 line-clamp-1 text-[11px] text-[hsl(var(--admin-text-tertiary))] sm:text-[12px]">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Link
          to="/"
          className="hidden h-9 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-3 text-[12px] font-medium text-[hsl(var(--admin-text))] transition-colors hover:border-[hsl(var(--admin-accent))] hover:text-[hsl(var(--admin-accent))] sm:flex"
          title="Return to LAYMON Storefront"
        >
          <Store className="h-3.5 w-3.5 text-[hsl(var(--admin-accent))]" strokeWidth={2} />
          <span>Storefront</span>
        </Link>

        <Link
          to="/admin/ai-assistant"
          className="hidden h-9 items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-accent)/0.3)] bg-[hsl(var(--admin-accent-soft))] px-3 text-[12px] font-medium text-[hsl(var(--admin-accent))] transition-colors hover:border-[hsl(var(--admin-accent))] md:flex"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
          <span>AI Copilot</span>
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] text-[hsl(var(--admin-text-secondary))] transition-colors hover:text-[hsl(var(--admin-text))]"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={1.6} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[hsl(var(--admin-accent))] text-[9px] font-bold text-[hsl(var(--admin-accent-fg))]">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-11 z-50 w-80 rounded-xl border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-3 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[hsl(var(--admin-border))] pb-2">
                <span className="text-[13px] font-semibold text-[hsl(var(--admin-text))]">
                  LAYMON Alert Feed
                </span>
                <Link
                  to="/admin/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] text-[hsl(var(--admin-accent))] hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="mt-2 max-h-72 space-y-2 overflow-y-auto pr-1">
                {state.notifications.slice(0, 4).map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg bg-[hsl(var(--admin-surface-2))] p-2.5 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--admin-accent))]">
                        {n.category}
                      </span>
                      <span className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                        {n.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] font-medium text-[hsl(var(--admin-text))]">
                      {n.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                      {n.description}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-2 border-t border-[hsl(var(--admin-border))] pt-2 text-center">
                <Link
                  to="/admin/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[hsl(var(--admin-text-secondary))] hover:text-[hsl(var(--admin-text))]"
                >
                  Open Notifications Center <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="hidden items-center gap-2 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-2.5 py-1.5 sm:flex">
          <Avatar name={session?.name ?? "LAYMON"} size={24} />
          <div className="leading-none">
            <span className="block text-[12px] font-medium text-[hsl(var(--admin-text))]">
              {session?.name ?? "LAYMON Owner"}
            </span>
            <span className="block text-[10px] capitalize text-[hsl(var(--admin-text-tertiary))]">
              {session?.role ?? "owner"}
            </span>
          </div>
        </div>

        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-[hsl(var(--admin-accent))] px-3.5 text-[12px] font-semibold text-[hsl(var(--admin-accent-fg))] transition-colors hover:bg-[hsl(var(--admin-accent-hover))]"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            <span>{action.label}</span>
          </button>
        )}
      </div>
    </header>
  );
}
