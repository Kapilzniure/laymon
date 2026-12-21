import { useMemo, useState } from "react";
import { Plus, SlidersHorizontal, X } from "lucide-react";
import {
  matchesCategory,
  npr,
  swatchesFor,
  type Product,
  type Size,
} from "@/data/mockStore";
import { uiSound } from "@/lib/sound";

const FILTER_CATS = [
  "All",
  "Boxy Hoodies",
  "Womenswear",
  "Crops & Zippers",
  "Bottoms",
  "Atelier",
] as const;

type ShopGridProps = {
  products: Product[];
  category: string;
  onCategoryChange: (cat: string) => void;
  onInspect: (product: Product) => void;
  onQuickAdd: (productId: string, size: Size, originEl?: HTMLElement | null) => void;
};

export function ShopGrid({
  products,
  category,
  onCategoryChange,
  onInspect,
  onQuickAdd,
}: ShopGridProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "low" | "high">("featured");
  const [activeSwatches, setActiveSwatches] = useState<Record<string, string>>({});

  const visibleProducts = useMemo(() => {
    const base = products.filter((p) => p.featuredInGrid && p.image.startsWith("/cutouts/"));
    let list = category === "All" ? base : base.filter((p) => matchesCategory(p, category));
    if (sortBy === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, category, sortBy]);

  return (
    <section
      id="shop-grid"
      aria-label="New additions product grid"
      className="bg-background py-24 sm:py-36 border-b border-border"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        {/* Minimal Gallery Toolbar */}
        <div className="flex items-end justify-between gap-4 pb-6 border-b border-border">
          <div>
            <p className="meta-label text-muted-foreground mb-2">04 / CATALOG</p>
            <h2 className="text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.04em] leading-none">
              New <span className="serif-italic font-normal">additions</span>
            </h2>
          </div>

          <div className="flex items-center gap-5">
            <span className="mono text-[10px] text-muted-foreground hidden sm:inline">
              {String(visibleProducts.length).padStart(2, "0")} ITEMS
            </span>
            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                setFilterOpen((v) => !v);
              }}
              aria-expanded={filterOpen}
              className="meta-label text-foreground inline-flex items-center gap-2 hover:opacity-65 transition-opacity"
            >
              {filterOpen ? <X size={12} /> : <SlidersHorizontal size={12} />}
              <span>+ FILTER / ITEMS</span>
            </button>
          </div>
        </div>

        {/* Clean Hairline Expandable Filter Bar */}
        {filterOpen && (
          <div className="py-5 border-b border-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5">
              {FILTER_CATS.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      uiSound.playTick();
                      onCategoryChange(cat);
                    }}
                    className={`meta-label pb-0.5 border-b transition-colors ${
                      active
                        ? "border-foreground text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              {(
                [
                  { id: "featured", label: "Featured" },
                  { id: "low", label: "Price ↑" },
                  { id: "high", label: "Price ↓" },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    setSortBy(s.id);
                  }}
                  className={`meta-label text-[9.5px] ${
                    sortBy === s.id ? "text-foreground underline underline-offset-4" : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4-Column Pure-White Borderless Cutout Grid (2-col Mobile) */}
        <div className="mt-12 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-8 gap-y-12 sm:gap-y-16">
          {visibleProducts.map((baseProduct) => {
            const groupSwatches = swatchesFor(baseProduct).filter((s) =>
              s.image.startsWith("/cutouts/"),
            );
            const activeVariantId = activeSwatches[baseProduct.id];
            const product =
              (activeVariantId ? products.find((p) => p.id === activeVariantId) : null) ??
              baseProduct;
            const defaultSize: Size =
              (["M", "L", "S", "XS", "XL"] as Size[]).find((sz) => product.stock[sz] > 0) ?? "M";

            return (
              <article key={baseProduct.id} className="group flex flex-col">
                {/* Borderless Open Pure-White Frame — Zero Visible Gray Box */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-background flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      onInspect(product);
                    }}
                    aria-label={`Inspect ${product.shortName}`}
                    className="relative w-full h-full p-4 sm:p-7 flex items-center justify-center"
                  >
                    {/* Front Hanger Transparent PNG Cutout */}
                    <img
                      src={product.image}
                      alt={product.shortName}
                      loading="lazy"
                      className="max-w-full max-h-full w-auto h-full object-contain transition-opacity duration-500 group-hover:opacity-0"
                    />

                    {/* Hover Swap: Editorial On-Model Look */}
                    <img
                      src={product.modelImage || product.image}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    />
                  </button>

                  {/* Tiny Corner + Quick-Add Button (High-Contrast on both light & dark photos) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      uiSound.playClick();
                      onQuickAdd(product.id, defaultSize, e.currentTarget);
                    }}
                    aria-label={`Quick add ${product.shortName}`}
                    className="absolute bottom-3 right-3 z-20 w-8 h-8 rounded-full bg-white/95 text-[#111111] shadow-sm border border-black/10 hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Plus size={13} strokeWidth={1.75} />
                  </button>
                </div>

                {/* Minimal Product Caption + Swatches */}
                <div className="mt-4 flex flex-col gap-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => onInspect(product)}
                      className="text-left text-[12.5px] font-medium tracking-[-0.01em] text-foreground leading-snug hover:underline"
                    >
                      {product.shortName}
                    </button>
                    <span className="mono text-[10.5px] text-muted-foreground shrink-0">
                      {npr(product.price)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="meta-label text-[9px] text-muted-foreground">
                      {product.color}
                    </span>

                    {groupSwatches.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        {groupSwatches.slice(0, 5).map((sw) => {
                          const isSelected = sw.id === product.id;
                          return (
                            <button
                              key={sw.id}
                              type="button"
                              onClick={() => {
                                uiSound.playTick();
                                setActiveSwatches((prev) => ({
                                  ...prev,
                                  [baseProduct.id]: sw.id,
                                }));
                              }}
                              aria-label={`Select ${sw.color}`}
                              title={sw.color}
                              className={`w-3 h-3 rounded-full transition-transform ${
                                isSelected
                                  ? "ring-1 ring-foreground ring-offset-2 ring-offset-background scale-110"
                                  : "opacity-70 hover:opacity-100"
                              }`}
                              style={{ backgroundColor: sw.colorCode }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
