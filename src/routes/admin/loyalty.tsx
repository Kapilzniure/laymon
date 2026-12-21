import { createFileRoute } from "@tanstack/react-router";
import { Award, Crown, Zap } from "lucide-react";
import { toast } from "sonner";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminBadge, AdminCard, SectionHeader } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/loyalty")({
  component: AdminLoyaltyPage,
});

const TIERS = [
  {
    name: "Silver",
    minPoints: 0,
    multiplier: "1x pts / NPR 10",
    color: "#9a968e",
    perks: ["Early lookbook previews", "Free studio sticker pack"],
  },
  {
    name: "Gold",
    minPoints: 2500,
    multiplier: "1.5x pts / NPR 10",
    color: "#d7cab3",
    perks: ["20-min early Drop access", "Free Kathmandu Valley delivery"],
  },
  {
    name: "Platinum",
    minPoints: 10000,
    multiplier: "2x pts / NPR 10",
    color: "#b2b5bc",
    perks: ["Priority 333 shade restocks", "Private Jhamsikhel studio fitting"],
  },
  {
    name: "Black Card VIP",
    minPoints: 25000,
    multiplier: "3x pts / NPR 10",
    color: "#f4f2ec",
    perks: ["Atelier sample access", "Direct founder concierge"],
  },
] as const;

function AdminLoyaltyPage() {
  const { state } = useLaymonStore();

  return (
    <div>
      <AdminTopbar
        title="LAYMON Insider Loyalty Club"
        subtitle="Points accrue automatically on every confirmed storefront, DM, and POS order"
        action={{
          label: "Activate 2x Drop Weekend",
          onClick: () => toast.success("2x LAYMON Insider Points activated for Drop 05 weekend"),
        }}
      />

      <div className="p-3.5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TIERS.map((tier) => {
            const count = state.customers.filter((c) => c.loyaltyTier === tier.name).length;
            return (
              <AdminCard key={tier.name} className="p-5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-bold text-[hsl(var(--admin-text))]">
                    <Crown className="h-4 w-4" style={{ color: tier.color }} /> {tier.name}
                  </span>
                  <AdminBadge variant="accent">{count} members</AdminBadge>
                </div>
                <p className="mt-2 font-mono text-xs text-[hsl(var(--admin-text-tertiary))]">
                  {tier.minPoints.toLocaleString()}+ pts · {tier.multiplier}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-[hsl(var(--admin-text-secondary))]">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-1.5">
                      <Zap className="h-3 w-3 text-[hsl(var(--admin-accent))]" /> {perk}
                    </li>
                  ))}
                </ul>
              </AdminCard>
            );
          })}
        </div>

        <AdminCard className="p-5">
          <SectionHeader
            title="Top Insider Members"
            action={<Award className="h-4 w-4 text-[hsl(var(--admin-accent))]" />}
          />
          <div className="mt-4 divide-y divide-[hsl(var(--admin-border)/0.5)]">
            {[...state.customers]
              .sort((a, b) => b.loyaltyPoints - a.loyaltyPoints)
              .map((c) => (
                <div key={c.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-semibold text-[hsl(var(--admin-text))]">{c.name}</p>
                    <p className="font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                      {c.phone} · {c.ordersCount} orders
                    </p>
                  </div>
                  <div className="text-right">
                    <AdminBadge variant="accent">{c.loyaltyTier}</AdminBadge>
                    <p className="mt-1 font-mono font-bold text-[hsl(var(--admin-text))]">
                      {c.loyaltyPoints.toLocaleString()} pts
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
