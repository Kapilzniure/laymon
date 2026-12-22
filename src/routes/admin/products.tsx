import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Copy,
  Edit3,
  Grid3x3,
  Image as ImageIcon,
  List,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  npr,
  sizes,
  type Category,
  type FitProfile,
  type Product,
  type Size,
} from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import type { ProductUpsertInput } from "@/services/laymonApi";
import { generateLaymonSku } from "@/services/laymonSeed";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  StatusDot,
  TableHeader,
  Td,
  Th,
  Tr,
} from "@/components/admin/AdminUI";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/products")({
  component: AdminProductsPage,
});

const CATEGORIES: Category[] = [
  "Boxy Hoodies",
  "Crop Hoodies",
  "Zipper Crops",
  "Crop Full Sleeves",
  "Sweatpants",
  "Full Sleeves Tees",
  "333 Tees",
  "Atelier Outerwear",
  "Atelier Dresses & Tops",
  "Bottoms & Denim",
  "Accessories & Footwear",
];

const FITS: FitProfile[] = ["Boxy", "Cropped", "Relaxed", "Fitted", "Wide-Leg", "Tailored", "One Size"];

function AdminProductsPage() {
  const { products, upsertProduct, deleteProduct, uploadMedia } = useLaymonStore();
  const { session } = useAdminAuth();
  const [view, setView] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  const filtered = products.filter(
    (p) =>
      (categoryFilter === "All" || p.category === categoryFilter) &&
      `${p.name} ${p.shortName} ${p.color} ${p.category} ${p.id}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  const openNewProduct = () => {
    setEditing({
      name: "",
      shortName: "",
      category: "Boxy Hoodies",
      color: "Black",
      colorCode: "#141417",
      image: "/images/Charcoal_hoodie_hanging_on_hanger_12ec5bb4.jpg",
      railImage: "/images2/Black_hoodie_hanging_on_hook_80b62e3d.jpg",
      modelImage: "/images/Young_adult_wearing_dark_hoodie_eb15e1e5.jpg",
      macroImage: "/images/Embroidered_hoodie_fabric_close-up_0b4839cb.jpg",
      price: 2200,
      compareAt: 2700,
      gsm: 420,
      badge: "NEW",
      drop: 5,
      fit: "Boxy",
      fitNote: "420 GSM brushed winter fleece",
      description: "",
      swatchGroup: "drop-05-custom",
      onChromeRail: true,
      featuredInGrid: true,
      stock: { XS: 4, S: 8, M: 10, L: 8, XL: 4, XXL: 2 },
    });
  };

  return (
    <div>
      <AdminTopbar
        title="Products & Catalog Manager"
        subtitle={`${products.length} LAYMON SKUs (incl. 16 "333" Tee shades & Atelier capsules)`}
        action={{ label: "Add Product", onClick: openNewProduct }}
      />

      <div className="p-3.5 sm:p-6">
        {/* Toolbar */}
        <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--admin-text-tertiary))]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products, colors, SKUs..."
                className="admin-input pl-9"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="admin-input w-full sm:w-52"
            >
              <option value="All">All Categories ({products.length})</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden items-center gap-1 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-0.5 md:flex">
            <button
              type="button"
              onClick={() => setView("table")}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md",
                view === "table"
                  ? "bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))]"
                  : "text-[hsl(var(--admin-text-tertiary))]",
              )}
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("grid")}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md",
                view === "grid"
                  ? "bg-[hsl(var(--admin-surface-3))] text-[hsl(var(--admin-text))]"
                  : "text-[hsl(var(--admin-text-tertiary))]",
              )}
              aria-label="Grid view"
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Clean Cards (Always Card-First on Phones) */}
        <div className="space-y-3 md:hidden">
          {filtered.map((p) => {
            const totalStock = sizes.reduce((sum, s) => sum + (p.stock[s] ?? 0), 0);
            return (
              <AdminCard key={p.id} className="p-3.5">
                <div className="flex items-start gap-3">
                  <img
                    src={p.image}
                    alt={p.shortName}
                    className="h-16 w-14 shrink-0 rounded-lg bg-white object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14px] font-semibold leading-snug text-[hsl(var(--admin-text))]">
                        {p.shortName}
                      </p>
                      <AdminBadge
                        variant={
                          p.badge === "SOLD OUT"
                            ? "danger"
                            : p.badge === "LOW STOCK"
                              ? "warning"
                              : "accent"
                        }
                      >
                        {p.badge}
                      </AdminBadge>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[hsl(var(--admin-text-secondary))]">
                      {p.color} · {p.category}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-[14px] font-bold text-[hsl(var(--admin-text))]">
                          {npr(p.price)}
                        </span>
                        <span className="ml-2 font-mono text-[11.5px] text-[hsl(var(--admin-text-secondary))]">
                          {totalStock} pcs
                        </span>
                      </div>
                      <AdminButton
                        variant="secondary"
                        className="min-h-[36px] px-3 py-1 text-[12px]"
                        onClick={() => setEditing(p)}
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </AdminButton>
                    </div>
                  </div>
                </div>
              </AdminCard>
            );
          })}
        </div>

        {/* Desktop Table / Grid View */}
        {view === "table" ? (
          <AdminCard className="hidden overflow-hidden md:block">
            <div className="admin-scroll overflow-x-auto">
              <table className="w-full">
                <TableHeader>
                  <Th>Garment</Th>
                  <Th>Category / GSM</Th>
                  <Th>Price (NPR)</Th>
                  <Th>Total Stock</Th>
                  <Th>Placement</Th>
                  <Th>Flag</Th>
                  <Th className="text-right">Actions</Th>
                </TableHeader>
                <tbody>
                  {filtered.map((p) => {
                    const totalStock = sizes.reduce((sum, s) => sum + (p.stock[s] ?? 0), 0);
                    return (
                      <Tr key={p.id}>
                        <Td>
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.shortName}
                              className="h-11 w-10 shrink-0 rounded-lg bg-white object-contain p-0.5"
                            />
                            <div>
                              <p className="font-medium text-[hsl(var(--admin-text))]">{p.shortName}</p>
                              <p className="flex items-center gap-1.5 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-white/25"
                                  style={{ backgroundColor: p.colorCode }}
                                />
                                {p.color} · {generateLaymonSku(p, "M")}
                              </p>
                            </div>
                          </div>
                        </Td>
                        <Td>
                          <p className="text-xs text-[hsl(var(--admin-text))]">{p.category}</p>
                          <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                            {p.gsm > 0 ? `${p.gsm} GSM` : "Accessory"} · Drop 0{p.drop}
                          </p>
                        </Td>
                        <Td>
                          <span className="font-mono font-semibold text-[hsl(var(--admin-text))]">
                            {npr(p.price)}
                          </span>
                          {p.compareAt && (
                            <span className="ml-1.5 font-mono text-[11px] text-[hsl(var(--admin-text-tertiary))] line-through">
                              {npr(p.compareAt)}
                            </span>
                          )}
                        </Td>
                        <Td>
                          <div className="flex items-center gap-2">
                            <StatusDot
                              color={totalStock === 0 ? "danger" : totalStock <= 8 ? "warning" : "success"}
                            />
                            <span className="font-mono">{totalStock} pcs</span>
                          </div>
                        </Td>
                        <Td>
                          <div className="flex flex-wrap gap-1">
                            {p.onChromeRail && <AdminBadge variant="info">Rack</AdminBadge>}
                            {p.featuredInGrid && <AdminBadge variant="neutral">Grid</AdminBadge>}
                          </div>
                        </Td>
                        <Td>
                          <AdminBadge
                            variant={
                              p.badge === "SOLD OUT"
                                ? "danger"
                                : p.badge === "LOW STOCK"
                                  ? "warning"
                                  : "accent"
                            }
                          >
                            {p.badge}
                          </AdminBadge>
                        </Td>
                        <Td className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setEditing(p)}
                              className="flex h-7 w-7 items-center justify-center rounded-md text-[hsl(var(--admin-text-tertiary))] hover:bg-[hsl(var(--admin-surface-3))] hover:text-[hsl(var(--admin-text))]"
                              aria-label={`Edit ${p.shortName}`}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const { id: _old, ...rest } = p;
                                await upsertProduct(
                                  { ...rest, shortName: `${p.shortName} (Copy)`, badge: "NEW" },
                                  session?.name,
                                );
                                toast.success(`Duplicated ${p.shortName}`);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-md text-[hsl(var(--admin-text-tertiary))] hover:bg-[hsl(var(--admin-surface-3))] hover:text-[hsl(var(--admin-text))]"
                              aria-label={`Duplicate ${p.shortName}`}
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteProduct(p.id, session?.name);
                                toast.success(`Archived ${p.shortName}`);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-md text-[hsl(var(--admin-text-tertiary))] hover:bg-[hsl(var(--admin-danger-soft))] hover:text-[hsl(var(--admin-danger))]"
                              aria-label={`Archive ${p.shortName}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </Td>
                      </Tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </AdminCard>
        ) : (
          <div className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-4">
            {filtered.map((p) => (
              <AdminCard key={p.id} className="overflow-hidden">
                <div className="relative aspect-[4/5] bg-white p-4">
                  <img src={p.image} alt={p.shortName} className="h-full w-full object-contain" />
                  <div className="absolute left-2.5 top-2.5">
                    <AdminBadge variant="accent">{p.badge}</AdminBadge>
                  </div>
                </div>
                <div className="p-3.5">
                  <p className="truncate text-xs font-semibold text-[hsl(var(--admin-text))]">
                    {p.shortName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                    {p.color} · {p.category}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[hsl(var(--admin-text))]">
                      {npr(p.price)}
                    </span>
                    <AdminButton
                      variant="secondary"
                      className="px-2.5 py-1 text-[11px]"
                      onClick={() => setEditing(p)}
                    >
                      Edit
                    </AdminButton>
                  </div>
                </div>
              </AdminCard>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <ProductEditorDrawer
          initial={editing}
          uploadMedia={uploadMedia}
          onSave={async (prod) => {
            await upsertProduct(prod, session?.name ?? "LAYMON Admin");
            toast.success(`${prod.shortName} saved to LAYMON catalog`);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function ProductEditorDrawer({
  initial,
  uploadMedia,
  onSave,
  onClose,
}: {
  initial: Partial<Product>;
  uploadMedia: (file: File, kind: "product-media" | "qr-proof") => Promise<{ url: string; fileName: string }>;
  onSave: (product: ProductUpsertInput) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    id: initial.id,
    name: initial.name ?? "",
    shortName: initial.shortName ?? "",
    category: (initial.category ?? "Boxy Hoodies") as Category,
    color: initial.color ?? "Black",
    colorCode: initial.colorCode ?? "#141417",
    image: initial.image ?? "/images/Charcoal_hoodie_hanging_on_hanger_12ec5bb4.jpg",
    railImage: initial.railImage ?? "/images2/Black_hoodie_hanging_on_hook_80b62e3d.jpg",
    modelImage: initial.modelImage ?? "/images/Young_adult_wearing_dark_hoodie_eb15e1e5.jpg",
    macroImage: initial.macroImage ?? "/images/Embroidered_hoodie_fabric_close-up_0b4839cb.jpg",
    price: initial.price ?? 2200,
    compareAt: initial.compareAt,
    gsm: initial.gsm ?? 420,
    badge: initial.badge ?? "NEW",
    drop: initial.drop ?? 5,
    fit: (initial.fit ?? "Boxy") as FitProfile,
    fitNote: initial.fitNote ?? "",
    description: initial.description ?? "",
    swatchGroup: initial.swatchGroup ?? "custom-group",
    womenswear: !!initial.womenswear,
    onChromeRail: initial.onChromeRail ?? true,
    featuredInGrid: initial.featuredInGrid ?? true,
    stock: {
      XS: initial.stock?.XS ?? 4,
      S: initial.stock?.S ?? 8,
      M: initial.stock?.M ?? 10,
      L: initial.stock?.L ?? 8,
      XL: initial.stock?.XL ?? 4,
      XXL: initial.stock?.XXL ?? 2,
    } as Record<Size, number>,
  });
  const [saving, setSaving] = useState(false);

  const mediaSlots: Array<{
    key: "modelImage" | "image" | "railImage" | "macroImage";
    label: string;
    hint: string;
  }> = [
    { key: "modelImage", label: "On model", hint: "Full editorial on-model shot" },
    { key: "image", label: "On the hanger", hint: "Front pure-white hanger shot" },
    { key: "railImage", label: "3/4 angled rack", hint: "Side profile for ChromeRack" },
    { key: "macroImage", label: "Macro zoom", hint: "Fabric / stitching / hardware detail" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...form,
        compareAt: form.compareAt && form.compareAt > 0 ? form.compareAt : undefined,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative flex h-full w-full max-w-2xl flex-col border-l border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[hsl(var(--admin-border))] px-5 py-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[hsl(var(--admin-text))]">
              {form.id ? `Edit ${form.shortName}` : "Create LAYMON Product"}
            </h2>
            <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              NPR pricing, 4 editorial media slots, and XS–XXL stock matrix
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[hsl(var(--admin-surface-2))]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="admin-scroll flex-1 space-y-4 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Full Product Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Boxy Design Winter Hoodie w/ Embroidery"
                className="admin-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Short Card Name
              </label>
              <input
                required
                value={form.shortName}
                onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                placeholder="Obsidian Boxy Hoodie"
                className="admin-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Price (NPR)
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="admin-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Compare-At (NPR)
              </label>
              <input
                type="number"
                min={0}
                value={form.compareAt ?? ""}
                onChange={(e) =>
                  setForm({ ...form, compareAt: e.target.value ? Number(e.target.value) : undefined })
                }
                placeholder="2700"
                className="admin-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                GSM / Weight
              </label>
              <input
                type="number"
                min={0}
                value={form.gsm}
                onChange={(e) => setForm({ ...form, gsm: Number(e.target.value) })}
                className="admin-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Status Flag / Badge
              </label>
              <select
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className="admin-input"
              >
                {["NEW", "DROP 04", "DROP 05", "BESTSELLER", "LOW STOCK", "SOLD OUT", "ATELIER", "333 PRISM", "LINT-FREE"].map(
                  (b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                className="admin-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Colorway Name
              </label>
              <input
                required
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Color Swatch Hex
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.colorCode}
                  onChange={(e) => setForm({ ...form, colorCode: e.target.value })}
                  className="h-9 w-11 cursor-pointer rounded border border-[hsl(var(--admin-border))] bg-transparent"
                />
                <input
                  value={form.colorCode}
                  onChange={(e) => setForm({ ...form, colorCode: e.target.value })}
                  className="admin-input font-mono"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Fit Profile
              </label>
              <select
                value={form.fit}
                onChange={(e) => setForm({ ...form, fit: e.target.value as FitProfile })}
                className="admin-input"
              >
                {FITS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Swatch Group Key
              </label>
              <input
                required
                value={form.swatchGroup}
                onChange={(e) => setForm({ ...form, swatchGroup: e.target.value })}
                className="admin-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
                Drop #
              </label>
              <input
                type="number"
                min={1}
                value={form.drop}
                onChange={(e) => setForm({ ...form, drop: Number(e.target.value) })}
                className="admin-input font-mono"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
              Fabric / Fit Spec Note
            </label>
            <input
              value={form.fitNote}
              onChange={(e) => setForm({ ...form, fitNote: e.target.value })}
              className="admin-input"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-[hsl(var(--admin-text-secondary))]">
              Editorial Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="admin-input resize-none"
            />
          </div>

          {/* 4 LAYMON Media Slots */}
          <div className="rounded-xl border border-[hsl(var(--admin-border))] p-4">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--admin-text))]">
              <ImageIcon className="h-3.5 w-3.5 text-[hsl(var(--admin-accent))]" /> Editorial Media Slots
            </span>
            <p className="mt-0.5 text-[11px] text-[hsl(var(--admin-text-tertiary))]">
              Upload to Supabase Storage (or paste image URL) for each LAYMON viewer slot.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {mediaSlots.map((slot) => (
                <div
                  key={slot.key}
                  className="rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[hsl(var(--admin-text))]">
                      {slot.label}
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-[hsl(var(--admin-accent))] hover:underline">
                      <Upload className="h-3 w-3" /> Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const res = await uploadMedia(file, "product-media");
                          if (res.url) {
                            setForm((prev) => ({ ...prev, [slot.key]: res.url }));
                            toast.success(`Uploaded "${slot.label}" media`);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <p className="text-[10px] text-[hsl(var(--admin-text-tertiary))]">{slot.hint}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <img
                      src={form[slot.key]}
                      alt={slot.label}
                      className="h-11 w-10 shrink-0 rounded bg-white object-contain p-0.5"
                    />
                    <input
                      value={form[slot.key]}
                      onChange={(e) => setForm({ ...form, [slot.key]: e.target.value })}
                      placeholder="/images/..."
                      className="admin-input h-8 text-[11px] font-mono"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Size Stock Matrix */}
          <div className="rounded-xl border border-[hsl(var(--admin-border))] p-4">
            <span className="text-xs font-semibold text-[hsl(var(--admin-text))]">
              Initial Variant Stock (XS – XXL)
            </span>
            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {sizes.map((sz) => (
                <div key={sz}>
                  <label className="mb-1 block text-center font-mono text-[10px] text-[hsl(var(--admin-text-tertiary))]">
                    {sz}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock[sz]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        stock: { ...form.stock, [sz]: Math.max(0, Number(e.target.value)) },
                      })
                    }
                    className="admin-input text-center font-mono"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Storefront Placements */}
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.onChromeRail}
                onChange={(e) => setForm({ ...form, onChromeRail: e.target.checked })}
              />
              Show on ChromeRack Hanging Rail
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featuredInGrid}
                onChange={(e) => setForm({ ...form, featuredInGrid: e.target.checked })}
              />
              Show in Shop All Grid
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.womenswear}
                onChange={(e) => setForm({ ...form, womenswear: e.target.checked })}
              />
              Womenswear Capsule
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[hsl(var(--admin-border))] px-5 py-4">
          <AdminButton variant="secondary" onClick={onClose}>
            Cancel
          </AdminButton>
          <AdminButton variant="primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Product"}
          </AdminButton>
        </div>
      </form>
    </div>
  );
}
