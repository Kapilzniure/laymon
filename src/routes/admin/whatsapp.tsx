import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Send, Terminal } from "lucide-react";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminBadge, AdminButton, Avatar, StatusDot } from "@/components/admin/AdminUI";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/whatsapp")({
  component: AdminWhatsappPage,
});

function AdminWhatsappPage() {
  const { state, sendDmReply } = useLaymonStore();
  const [selectedId, setSelectedId] = useState(state.dmConversations[0]?.id ?? "");
  const [draft, setDraft] = useState("");

  const active =
    state.dmConversations.find((c) => c.id === selectedId) ?? state.dmConversations[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    sendDmReply(active.id, draft);
    setDraft("");
  };

  return (
    <div>
      <AdminTopbar
        title="DM & WhatsApp Concierge CRM"
        subtitle="Unified Instagram @laymon.clo, TikTok DM, & WhatsApp Nepal customer queue"
      />

      <div className="flex h-[calc(100dvh-4.5rem)] overflow-hidden">
        <div className="w-full shrink-0 border-r border-[hsl(var(--admin-border))] md:w-80 overflow-y-auto admin-scroll">
          {state.dmConversations.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => setSelectedId(conv.id)}
              className={cn(
                "flex w-full items-start gap-3 border-b border-[hsl(var(--admin-border)/0.5)] p-3.5 text-left transition-colors",
                active?.id === conv.id
                  ? "bg-[hsl(var(--admin-surface-2))]"
                  : "hover:bg-[hsl(var(--admin-surface-2)/0.5)]",
              )}
            >
              <Avatar name={conv.customer} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="truncate text-xs font-semibold text-[hsl(var(--admin-text))]">
                    {conv.customer}
                  </p>
                  <span className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                    {conv.time}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[hsl(var(--admin-text-secondary))]">
                  {conv.lastMessage}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <StatusDot color={conv.unread > 0 ? "accent" : "success"} pulse={conv.unread > 0} />
                  <span className="text-[10px] uppercase text-[hsl(var(--admin-text-tertiary))]">
                    {conv.channel}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {active && (
          <div className="hidden flex-1 flex-col md:flex">
            <div className="flex items-center justify-between border-b border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-5 py-3">
              <div className="flex items-center gap-3">
                <Avatar name={active.customer} size={34} />
                <div>
                  <p className="text-sm font-semibold text-[hsl(var(--admin-text))]">
                    {active.customer}
                  </p>
                  <p className="font-mono text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                    {active.phone} · <span className="uppercase">{active.channel}</span>
                  </p>
                </div>
              </div>
              <Link
                to="/admin/pos"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[hsl(var(--admin-accent))] px-3 py-1.5 text-xs font-semibold text-[hsl(var(--admin-accent-fg))]"
              >
                <Terminal className="h-3.5 w-3.5" /> Convert to Order
              </Link>
            </div>

            <div className="admin-scroll flex-1 space-y-3 overflow-y-auto p-5">
              {active.messages.map((m, idx) => (
                <div
                  key={idx}
                  className={cn("flex", m.from === "store" ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-md rounded-2xl px-4 py-2.5 text-xs leading-relaxed",
                      m.from === "store"
                        ? "bg-[hsl(var(--admin-accent))] text-[hsl(var(--admin-accent-fg))]"
                        : "bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text))]",
                    )}
                  >
                    <p>{m.text}</p>
                    <span className="mt-1 block text-[10px] opacity-70">{m.time}</span>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-3.5"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Reply to ${active.customer} (${active.channel})...`}
                className="admin-input flex-1"
              />
              <AdminButton variant="primary" type="submit">
                <Send className="h-3.5 w-3.5" /> Send
              </AdminButton>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
