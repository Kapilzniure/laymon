import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { npr, sizes } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminButton, AdminCard } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/ai-assistant")({
  component: AdminAiAssistantPage,
});

const QUICK_PROMPTS = [
  "Which LAYMON variants need restocking before the weekend?",
  "Summarize pending QR payment verifications and revenue today",
  "Draft an Instagram Drop 05 restock broadcast for Insider subscribers",
];

function AdminAiAssistantPage() {
  const { state, products } = useLaymonStore();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "ai" | "user"; text: string }>>([
    {
      role: "ai",
      text: "Hello from LAYMON Intelligence Copilot. Ask about live inventory alerts, pending QR verifications, NPR revenue, or draft an @laymon.clo drop campaign.",
    },
  ]);

  const answerFromLiveState = (prompt: string): string => {
    const q = prompt.toLowerCase();
    const lowItems = products.flatMap((p) =>
      sizes
        .filter((sz) => (p.stock[sz] ?? 0) <= 2)
        .map((sz) => `${p.shortName} (${sz}: ${p.stock[sz]} left)`),
    );
    const pendingQr = state.orders.filter((o) => o.paymentStatus === "pending_verification");
    const revenue = state.orders
      .filter((o) => o.status !== "cancelled" && o.status !== "returned")
      .reduce((s, o) => s + o.total, 0);

    if (q.includes("restock") || q.includes("stock") || q.includes("inventory")) {
      return lowItems.length
        ? `Found ${lowItems.length} low/out-of-stock variants. Top priorities: ${lowItems.slice(0, 5).join(", ")}. Head to Inventory Matrix to bulk-restock.`
        : "All LAYMON sizes are comfortably stocked above threshold right now.";
    }
    if (q.includes("qr") || q.includes("revenue") || q.includes("order")) {
      return `Live Gross Revenue is ${npr(revenue)} across ${state.orders.length} orders. There are currently ${pendingQr.length} order(s) awaiting QR verification${pendingQr[0] ? ` (latest: ${pendingQr[0].id} — ${pendingQr[0].customerName})` : ""}.`;
    }
    if (q.includes("instagram") || q.includes("broadcast") || q.includes("draft")) {
      return `Draft for ${state.subscribers.length} LAYMON Insider subscribers:\n"DROP 04/05 LIVE — 420 GSM boxy winter hoodies (NPR 2,200) & 16 shades of the 333 Tee (NPR 333) are locked on laymon.clo. Use code LAYMON10 for 10% off. Made in Nepal."`;
    }
    return `LAYMON live snapshot: ${products.length} active products, ${state.orders.length} total orders (${npr(revenue)}), ${state.customers.length} CRM customers, and ${state.subscribers.length} Insider subscribers.`;
  };

  const handleSend = (text?: string) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", text: q },
      { role: "ai", text: answerFromLiveState(q) },
    ]);
    setInput("");
  };

  return (
    <div>
      <AdminTopbar
        title="LAYMON Intelligence Copilot"
        subtitle="Real-time operational briefings computed directly from your live LAYMON catalog, stock, & order store"
      />

      <div className="mx-auto max-w-4xl p-3.5 sm:p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSend(p)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-3 py-1.5 text-xs text-[hsl(var(--admin-text-secondary))] hover:border-[hsl(var(--admin-accent))] hover:text-[hsl(var(--admin-text))]"
            >
              <Sparkles className="h-3 w-3 text-[hsl(var(--admin-accent))]" /> {p}
            </button>
          ))}
        </div>

        <AdminCard className="flex h-[520px] flex-col overflow-hidden">
          <div className="admin-scroll flex-1 space-y-3 overflow-y-auto p-5">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    m.role === "ai"
                      ? "bg-[hsl(var(--admin-accent-soft))] text-[hsl(var(--admin-accent))]"
                      : "bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))]"
                  }`}
                >
                  {m.role === "ai" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </span>
                <div
                  className={`max-w-xl whitespace-pre-wrap rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    m.role === "ai"
                      ? "bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text))]"
                      : "bg-[hsl(var(--admin-accent))] text-[hsl(var(--admin-accent-fg))]"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2 border-t border-[hsl(var(--admin-border))] p-3.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about LAYMON stock, QR orders, or drop copy..."
              className="admin-input flex-1"
            />
            <AdminButton variant="primary" type="submit">
              <Send className="h-3.5 w-3.5" /> Ask
            </AdminButton>
          </form>
        </AdminCard>
      </div>
    </div>
  );
}
