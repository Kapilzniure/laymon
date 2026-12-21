import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Grid2X2, LayoutGrid, List, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { matchesCategory, npr, rackCategoryPills, swatchesFor, type Product, type Size } from "@/data/mockStore";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [{ title: "Shop All — LAYMON® Studio Catalog" }],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { products, addSingle } = useFlagship();
  const [view, setView] = useState<"2col" | "4col" | "index">("4col");
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    if (window.innerWidth >= 1024) setFilterOpen(true);
  }, []);
  const [category, setCategory] = useState<string>("All");
  const [color, setColor] = useState<string>("All");
  const [dropFilter, setDropFilter] = useState<number | 0>(0);
  const [maxPrice, setMaxPrice] = useState<number>(7000);
  const [sortBy, setSortBy] = useState<"featured" | "low" | "newest">("featured");
  const [q, setQ] = useState("");
  const [hoverPreview, setHoverPreview] = useState<{ p: Product; x: number; y: number } | null>(null);

  const uniqueColors = useMemo(() => ["All", ...new Set(products.map((p) => p.color))], [products]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    let list = products.filter((p) => {
      if (!matchesCategory(p, category)) return false;
      if (color !== "All" && p.color !== color) return false;
      if (dropFilter !== 0 && p.drop !== dropFilter) return false;
      if (p.price > maxPrice) return false;
      if (
        query &&
        !p.shortName.toLowerCase().includes(query) &&
        !p.name.toLowerCase().includes(query) &&
        !p.color.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
    if (sortBy === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "newest") list = [...list].sort((a, b) => b.drop - a.drop);
    return list;
  }, [products, category, color, dropFilter, maxPrice, sortBy, q]);

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        {/* Header & 3-Way Density Switcher */}
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-border">
          <div>
            <p className="meta-label text-muted-foreground mb-2">LAYMON / FULL CATALOG</p>
            <h1 className="text-[clamp(2.4rem,5vw,4.5rem)] font-medium tracking-[-0.04em] leading-none">
              The <span className="serif-italic font-normal">Collection</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="mono text-[10px] text-muted-foreground">
              {String(filtered.length).padStart(2, "0")} PIECES
            </span>

            <div className="inline-flex items-center border border-border">
              {(
                [
                  { id: "2col", label: "2-Col", icon: Grid2X2 },
                  { id: "4col", label: "4-Col", icon: LayoutGrid },
                  { id: "index", label: "Index", icon: List },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    setView(id);
                  }}
                  className={`h-9 px-3.5 meta-label text-[9.5px] inline-flex items-center gap-1.5 transition-colors ${
                    view === id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon size={12} /> <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFilterOpen((v) => !v)}
              className="h-9 px-3.5 border border-border hover:border-foreground meta-label text-[9.5px] inline-flex items-center gap-2 transition-colors"
            >
              {filterOpen ? <X size={12} /> : <SlidersHorizontal size={12} />}
              Filters
            </button>
          </div>
        </div>

        {/* Expandable Hairline Filter Bar */}
        {filterOpen && (
          <div className="py-6 border-b border-border grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-4">
              <label className="meta-label text-[9px] text-muted-foreground block mb-2">SEARCH</label>
              <div className="flex items-center gap-2 border-b border-foreground/25 pb-2">
                <Search size={13} className="text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Hoodie, pink, moto, 333…"
                  className="w-full bg-transparent text-[13px] outline-none"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <span className="meta-label text-[9px] text-muted-foreground block mb-2">CATEGORY</span>
              <div className="flex flex-wrap gap-3">
                {rackCategoryPills.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`meta-label text-[9.5px] pb-0.5 border-b ${
                      category === cat ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 flex items-center justify-between gap-4">
              <div className="flex-1">
                <span className="meta-label text-[9px] text-muted-foreground block mb-2">
                  MAX PRICE · {npr(maxPrice)}
                </span>
                <input
                  type="range"
                  min={333}
                  max={7000}
                  step={100}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="fit-slider"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "featured" | "low" | "newest")}
                className="h-9 bg-transparent border-b border-border mono text-[9.5px] uppercase outline-none"
              >
                <option value="featured">Featured</option>
                <option value="low">Price Low–High</option>
                <option value="newest">Newest Drop</option>
              </select>
            </div>

            <div className="lg:col-span-12 flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="meta-label text-[9px] text-muted-foreground mr-2">COLOR</span>
                {uniqueColors.slice(0, 10).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`px-2.5 py-1 border mono text-[8.5px] ${
                      color === c ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="meta-label text-[9px] text-muted-foreground">DROP</span>
                {[0, 2, 3, 4, 5].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDropFilter(d)}
                    className={`px-2 py-1 mono text-[9px] border ${
                      dropFilter === d ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground"
                    }`}
                  >
                    {d === 0 ? "ALL" : `0${d}`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* View 1: 2-Col Editorial OR View 2: 4-Col Studio */}
        {view !== "index" ? (
          <div
            className={`mt-12 grid gap-x-6 gap-y-12 ${
              view === "2col" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 lg:grid-cols-4"
            }`}
          >
            {filtered.map((p) => {
              const defSize: Size = (["M", "L", "S", "XS", "XL"] as Size[]).find((s) => p.stock[s] > 0) ?? "M";
              const isCutout = p.image.startsWith("/cutouts/");
              return (
                <article key={p.id} className="group flex flex-col">
                  <div
                    className={`relative w-full overflow-hidden ${
                      view === "2col" ? "aspect-[4/5] bg-secondary" : "aspect-[3/4] bg-background"
                    }`}
                  >
                    <Link
                      to="/product/$slug"
                      params={{ slug: p.id }}
                      className="block w-full h-full relative"
                    >
                      {view === "2col" ? (
                        <EditorialImage
                          src={p.modelImage || p.image}
                          alt={p.shortName}
                          loading="lazy"
                          objectPosition="50% 18%"
                          wrapperClassName="w-full h-full"
                        />
                      ) : (
                        <>
                          <div className="w-full h-full p-5 flex items-center justify-center">
                            <img
                              src={p.image}
                              alt={p.shortName}
                              loading="lazy"
                              className={`max-w-full max-h-full transition-opacity duration-500 group-hover:opacity-0 ${
                                isCutout ? "object-contain" : "object-cover w-full h-full"
                              }`}
                            />
                          </div>
                          <img
                            src={p.modelImage || p.image}
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                          />
                        </>
                      )}
                    </Link>

                    <span className="absolute top-3 left-3 px-2 py-0.5 bg-background/90 backdrop-blur-sm mono text-[8px] text-foreground">
                      {p.badge}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => addSingle(p.id, defSize, e.currentTarget)}
                      aria-label={`Quick add ${p.shortName}`}
                      className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/95 text-[#111111] shadow-sm border border-black/10 hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <div className="mt-3.5 flex items-baseline justify-between gap-2">
                    <Link
                      to="/product/$slug"
                      params={{ slug: p.id }}
                      className="text-[13px] font-medium hover:underline truncate"
                    >
                      {p.shortName}
                    </Link>
                    <span className="mono text-[10.5px] text-muted-foreground shrink-0">
                      {npr(p.price)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="meta-label text-[8.5px] text-muted-foreground">{p.color}</span>
                    <div className="flex items-center gap-1">
                      {swatchesFor(p).slice(0, 4).map((sw) => (
                        <span
                          key={sw.id}
                          className="w-2.5 h-2.5 rounded-full border border-black/10"
                          style={{ backgroundColor: sw.colorCode }}
                        />
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* View 3: Minimal Hairline Index List w/ Cursor-Follow Floating Preview */
          <div className="mt-6 divide-y divide-border relative">
            {filtered.map((p, idx) => (
              <Link
                key={p.id}
                to="/product/$slug"
                params={{ slug: p.id }}
                onMouseMove={(e) => setHoverPreview({ p, x: e.clientX, y: e.clientY })}
                onMouseLeave={() => setHoverPreview(null)}
                className="py-4 grid grid-cols-[44px_1fr_auto_auto] sm:grid-cols-[54px_1.4fr_1fr_100px_110px_40px] gap-4 items-center hover:bg-secondary/50 px-2 transition-colors group"
              >
                <span className="mono text-[10px] text-muted-foreground">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-[13.5px] font-medium truncate">{p.shortName}</span>
                <span className="hidden sm:inline meta-label text-[9px] text-muted-foreground">
                  {p.category}
                </span>
                <span className="hidden sm:inline-flex items-center gap-2 mono text-[9.5px] text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.colorCode }} />
                  {p.color}
                </span>
                <span className="mono text-[11px] text-right">{npr(p.price)}</span>
                <ArrowUpRight size={14} className="justify-self-end text-muted-foreground group-hover:text-foreground" />
              </Link>
            ))}

            {hoverPreview && (
              <div
                className="hidden lg:block fixed z-50 w-44 aspect-[3/4] pointer-events-none shadow-2xl overflow-hidden bg-background"
                style={{ left: hoverPreview.x + 22, top: Math.max(80, hoverPreview.y - 120) }}
              >
                <img
                  src={hoverPreview.p.modelImage || hoverPreview.p.image}
                  alt=""
                  className="w-full h-full object-cover object-top"
                />
              </div>
            )}
          </div>
        )}
      </section>
    </PageShell>
  );
}
