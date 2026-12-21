import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Mail, MessageCircle, Plus, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { downloadCsv } from "@/services/laymonApi";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  SectionHeader,
  TableHeader,
  Td,
  Th,
  Tr,
} from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/marketing")({
  component: AdminMarketingPage,
});

function AdminMarketingPage() {
  const { state, addSubscriber } = useLaymonStore();
  const [newContact, setNewContact] = useState("");

  const handleExportSubscribers = () => {
    downloadCsv(
      `laymon-subscribers-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Contact", "Type", "Source", "Joined At"],
      state.subscribers.map((s) => [s.contact, s.contactType, s.source, s.createdAt]),
    );
    toast.success(`Exported ${state.subscribers.length} LAYMON Insider subscribers to CSV`);
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await addSubscriber(newContact, "admin");
      toast.success(
        res.duplicate ? "Subscriber already on list" : `Added ${res.subscriber.contact} to Insider List`,
      );
      setNewContact("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid contact");
    }
  };

  return (
    <div>
      <AdminTopbar
        title="Marketing & Insider Subscriber List"
        subtitle="Captured live from NewsletterSplitModal & Footer 'Join the community' forms"
        action={{ label: "Export Subscribers CSV", onClick: handleExportSubscribers }}
      />

      <div className="p-3.5 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminCard className="p-4">
            <TrendingUp className="h-4 w-4 text-[hsl(var(--admin-accent))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Total Subscribers</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.subscribers.length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <Mail className="h-4 w-4 text-[hsl(var(--admin-info))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Email Signups</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.subscribers.filter((s) => s.contactType === "email").length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <MessageCircle className="h-4 w-4 text-[hsl(var(--admin-success))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">WhatsApp (+977)</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.subscribers.filter((s) => s.contactType === "whatsapp").length}
            </p>
          </AdminCard>
          <AdminCard className="p-4">
            <Download className="h-4 w-4 text-[hsl(var(--admin-warning))]" />
            <p className="mt-2 text-[11px] text-[hsl(var(--admin-text-tertiary))]">Active Promo Codes</p>
            <p className="font-mono text-xl font-bold text-[hsl(var(--admin-text))]">
              {state.coupons.filter((c) => c.status === "active").length}
            </p>
          </AdminCard>
        </div>

        <AdminCard className="p-5">
          <SectionHeader
            title="LAYMON Insider & Community Subscribers"
            subtitle="Export directly for Drop 05/06 early-access broadcasts"
            action={
              <AdminButton variant="secondary" onClick={handleExportSubscribers}>
                <Download className="h-3.5 w-3.5" /> Export CSV
              </AdminButton>
            }
          />

          <form onSubmit={handleAddManual} className="mt-4 flex flex-wrap gap-2">
            <input
              value={newContact}
              onChange={(e) => setNewContact(e.target.value)}
              placeholder="Add email or +977 98XXXXXXXX manually..."
              className="admin-input max-w-sm"
            />
            <AdminButton variant="primary" type="submit">
              <Plus className="h-3.5 w-3.5" /> Add Contact
            </AdminButton>
          </form>

          <div className="mt-4 admin-scroll overflow-x-auto">
            <table className="w-full">
              <TableHeader>
                <Th>Email / WhatsApp</Th>
                <Th>Channel</Th>
                <Th>Capture Source</Th>
                <Th>Joined</Th>
              </TableHeader>
              <tbody>
                {state.subscribers.map((sub) => (
                  <Tr key={sub.id}>
                    <Td className="font-mono font-medium text-[hsl(var(--admin-text))]">
                      {sub.contact}
                    </Td>
                    <Td>
                      <AdminBadge variant={sub.contactType === "whatsapp" ? "success" : "info"}>
                        {sub.contactType}
                      </AdminBadge>
                    </Td>
                    <Td className="capitalize">{sub.source.replace("_", " ")}</Td>
                    <Td className="text-xs">{new Date(sub.createdAt).toLocaleString()}</Td>
                  </Tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
