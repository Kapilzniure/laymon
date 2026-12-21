import { createFileRoute } from "@tanstack/react-router";
import { Calendar, Clock } from "lucide-react";
import { toast } from "sonner";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminBadge, AdminButton, AdminCard } from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/collections")({
  component: AdminCollectionsPage,
});

function AdminCollectionsPage() {
  const { state, products, upsertCollection } = useLaymonStore();

  return (
    <div>
      <AdminTopbar
        title="Drops & Capsules"
        subtitle={`${state.collections.length} LAYMON drops · ${state.collections.filter((c) => c.status === "live").length} live`}
      />

      <div className="p-3.5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {state.collections.map((col) => {
            const count = products.filter((p) => p.drop === col.dropNumber).length;
            return (
              <AdminCard key={col.id} className="overflow-hidden">
                <div className="relative aspect-[16/10] bg-[hsl(var(--admin-surface-2))]">
                  <img src={col.image} alt={col.name} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <AdminBadge
                      variant={
                        col.status === "live"
                          ? "success"
                          : col.status === "scheduled"
                            ? "info"
                            : "neutral"
                      }
                    >
                      {col.status}
                    </AdminBadge>
                    {col.countdown && (
                      <AdminBadge variant="accent">
                        <Clock className="h-3 w-3" /> {col.countdown}
                      </AdminBadge>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-[10px] uppercase tracking-wider text-white/70">{col.season}</p>
                    <h3 className="text-base font-bold text-white">{col.name}</h3>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs text-[hsl(var(--admin-text-secondary))]">{col.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-[hsl(var(--admin-border))] pt-3 text-xs">
                    <span className="flex items-center gap-1.5 text-[hsl(var(--admin-text-tertiary))]">
                      <Calendar className="h-3.5 w-3.5" /> {col.launchDate} · {count} SKUs
                    </span>
                    <AdminButton
                      variant="secondary"
                      className="px-2.5 py-1 text-[11px]"
                      onClick={async () => {
                        const nextStatus = col.status === "live" ? "archived" : "live";
                        await upsertCollection({ ...col, status: nextStatus });
                        toast.success(`${col.name} marked ${nextStatus}`);
                      }}
                    >
                      {col.status === "live" ? "Archive" : "Publish Live"}
                    </AdminButton>
                  </div>
                </div>
              </AdminCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
