import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Eye, Layers, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  SectionHeader,
} from "@/components/admin/AdminUI";

export const Route = createFileRoute("/admin/cms")({
  component: AdminCmsPage,
});

function AdminCmsPage() {
  const { state, products, updateCmsSection } = useLaymonStore();
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    state.cmsSections.find((s) => s.sectionKey === "ChromeRack")?.id ?? state.cmsSections[0]?.id ?? "",
  );

  const activeSection =
    state.cmsSections.find((s) => s.id === selectedSectionId) ?? state.cmsSections[0];

  const toggleProductInSection = async (productId: string) => {
    if (!activeSection) return;
    const exists = activeSection.featuredProductIds.includes(productId);
    const nextIds = exists
      ? activeSection.featuredProductIds.filter((id) => id !== productId)
      : [...activeSection.featuredProductIds, productId];
    await updateCmsSection({
      ...activeSection,
      featuredProductIds: nextIds,
      summary: `${nextIds.length} garments curated in ${activeSection.name}`,
    });
    toast.success(
      exists
        ? `Removed piece from ${activeSection.name}`
        : `Curated piece into ${activeSection.name}`,
    );
  };

  return (
    <div>
      <AdminTopbar
        title="Storefront Curation & CMS Controls"
        subtitle="Manage drops, ChromeRack hanging rail garments, CatwalkRunway, RadialOrbitBundle, FannedDeck, HeroDuality, & 333 Prism"
      />

      <div className="p-3.5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--admin-text-secondary))]">
            <Sparkles className="h-4 w-4 text-[hsl(var(--admin-accent))]" />
            Changes to <strong className="text-[hsl(var(--admin-text))]">ChromeRack</strong> sync live to the `/` hanging rail immediately.
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] px-3.5 py-2 text-xs font-medium text-[hsl(var(--admin-text))] hover:border-[hsl(var(--admin-accent))]"
          >
            <Eye className="h-3.5 w-3.5" /> Preview Live Storefront
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Sections List */}
          <div className="space-y-2.5 lg:col-span-5">
            {state.cmsSections.map((sec) => {
              const selected = sec.id === activeSection?.id;
              return (
                <AdminCard
                  key={sec.id}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`cursor-pointer p-4 transition-colors ${
                    selected
                      ? "border-[hsl(var(--admin-accent))] bg-[hsl(var(--admin-accent-soft))]"
                      : "hover:border-[hsl(var(--admin-border-hover))]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Layers className="h-4 w-4 text-[hsl(var(--admin-accent))]" />
                      <div>
                        <p className="text-sm font-semibold text-[hsl(var(--admin-text))]">
                          {sec.name}
                        </p>
                        <p className="font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                          {sec.sectionKey} · {sec.featuredProductIds.length} pinned pieces
                        </p>
                      </div>
                    </div>
                    <AdminButton
                      variant="secondary"
                      className="px-2 py-1 text-[10px]"
                      onClick={async (e) => {
                        e?.stopPropagation();
                        await updateCmsSection({
                          ...sec,
                          status: sec.status === "published" ? "draft" : "published",
                        });
                        toast.success(`${sec.name} set to ${sec.status === "published" ? "draft" : "published"}`);
                      }}
                    >
                      <AdminBadge variant={sec.status === "published" ? "success" : "neutral"}>
                        {sec.status}
                      </AdminBadge>
                    </AdminButton>
                  </div>
                  <p className="mt-2 text-xs text-[hsl(var(--admin-text-secondary))]">
                    {sec.summary}
                  </p>
                </AdminCard>
              );
            })}
          </div>

          {/* Curated Product Picker */}
          <div className="lg:col-span-7">
            {activeSection && (
              <AdminCard className="p-5">
                <SectionHeader
                  title={`Curate ${activeSection.name}`}
                  subtitle={`Select which LAYMON garments are pinned to ${activeSection.sectionKey}`}
                  action={
                    <AdminBadge variant="accent">
                      {activeSection.featuredProductIds.length} Selected
                    </AdminBadge>
                  }
                />

                <div className="mt-4 grid max-h-[540px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {products.map((p) => {
                    const checked = activeSection.featuredProductIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => void toggleProductInSection(p.id)}
                        className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                          checked
                            ? "border-[hsl(var(--admin-accent))] bg-[hsl(var(--admin-accent-soft))]"
                            : "border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] hover:border-[hsl(var(--admin-border-hover))]"
                        }`}
                      >
                        <img
                          src={p.image}
                          alt={p.shortName}
                          className="h-11 w-10 shrink-0 rounded bg-white object-contain p-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[hsl(var(--admin-text))]">
                            {p.shortName}
                          </p>
                          <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                            {p.color} · {p.category}
                          </p>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            checked
                              ? "border-[hsl(var(--admin-accent))] bg-[hsl(var(--admin-accent))] text-[hsl(var(--admin-accent-fg))]"
                              : "border-[hsl(var(--admin-border))]"
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </AdminCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
