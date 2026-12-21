import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Bookmark, ChevronDown, Ruler } from "lucide-react";
import { npr, sizes, skuFor, swatchesFor, type Size } from "@/data/mockStore";
import { mediaLibrary } from "@/data/mediaLibrary";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/product/$slug")({
  head: () => ({
    meta: [{ title: "Garment Detail — LAYMON®" }],
  }),
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { slug } = Route.useParams();
  const {
    products,
    getProductById,
    addSingle,
    buyNow,
    savedIds,
    toggleSaved,
    fitPref,
    recentIds,
    recordViewed,
  } = useFlagship();

  const product = getProductById(slug) ?? products[0]!;
  const [size, setSize] = useState<Size>(fitPref.recommendedSize);
  const [openAcc, setOpenAcc] = useState<string>("fabric");

  useEffect(() => {
    recordViewed(product.id);
    const avail = sizes.find((s) => product.stock[s] > 0) ?? "M";
    setSize(product.stock[fitPref.recommendedSize] > 0 ? fitPref.recommendedSize : avail);
  }, [product.id]);

  const gallery = useMemo(() => {
    const linked = mediaLibrary
      .filter((m) => !m.excluded && m.productId === product.id && m.category !== "rackFront")
      .slice(0, 2)
      .map((m) => ({ label: m.title, src: m.url, contain: false }));
    return [
      { label: "On Model", src: product.modelImage, contain: false },
      { label: "Studio Front", src: product.image, contain: product.image.startsWith("/cutouts/") },
      { label: "3/4 Angle", src: product.railImage, contain: product.railImage.startsWith("/cutouts/") },
      { label: "Macro Detail", src: product.macroImage, contain: false },
      ...linked,
    ];
  }, [product]);

  const styledWith = useMemo(
    () => products.filter((p) => p.id !== product.id && p.category !== product.category && p.featuredInGrid).slice(0, 4),
    [products, product],
  );

  const recentProducts = useMemo(
    () => recentIds.filter((id) => id !== product.id).map((id) => getProductById(id)).filter((p): p is NonNullable<typeof p> => !!p).slice(0, 4),
    [recentIds, product.id],
  );

  const isSaved = savedIds.includes(product.id);

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-10 sm:py-16">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link to="/shop" className="meta-label text-muted-foreground hover:text-foreground inline-flex items-center gap-2">
            <ArrowLeft size={12} /> Back to Shop
          </Link>
          <span className="mono text-[9.5px] text-muted-foreground">
            DROP 0{product.drop} / {skuFor(product, size)}
          </span>
        </div>

        {/* Sticky Gallery + Crisp Info Column */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-16 items-start">
          {/* LEFT: Swipeable Horizontal Gallery on Mobile / 2-Col Grid on Desktop */}
          <div className="space-y-4">
            <div className="flex sm:grid sm:grid-cols-2 gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
              {gallery.slice(0, 4).map((frame, i) => (
                <div
                  key={`${frame.label}-${i}`}
                  className={`relative w-[84vw] sm:w-auto shrink-0 snap-center aspect-[3/4] overflow-hidden ${
                    frame.contain ? "bg-[#F7F5F0] dark:bg-[#141418] p-6 flex items-center justify-center" : "bg-secondary"
                  }`}
                >
                  {frame.contain ? (
                    <img src={frame.src} alt={`${product.shortName} ${frame.label}`} className="max-w-full max-h-full object-contain" />
                  ) : (
                    <EditorialImage
                      src={frame.src}
                      alt={`${product.shortName} ${frame.label}`}
                      priority={i < 2}
                      objectPosition="50% 18%"
                      wrapperClassName="w-full h-full"
                    />
                  )}
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-background/85 backdrop-blur-sm mono text-[8.5px]">
                    0{i + 1} / {frame.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Sticky Purchase & Spec Rail */}
          <aside className="lg:sticky lg:top-24 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="meta-label text-muted-foreground">{product.category}</span>
                <span className="px-2 py-0.5 bg-foreground text-background mono text-[8.5px]">
                  {product.badge}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-tight">
                {product.shortName}
              </h1>
              <p className="text-[12.5px] text-muted-foreground mt-1">{product.name}</p>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="mono text-xl font-medium">{npr(product.price)}</span>
                {product.compareAt && (
                  <span className="mono text-sm line-through text-muted-foreground">
                    {npr(product.compareAt)}
                  </span>
                )}
              </div>
            </div>

            <p className="text-[13.5px] leading-relaxed text-muted-foreground">{product.description}</p>

            {/* Ringed Color Swatches */}
            <div>
              <span className="meta-label text-[9.5px] text-muted-foreground block mb-2.5">
                COLOR — {product.color}
              </span>
              <div className="flex flex-wrap gap-2.5">
                {swatchesFor(product).map((sw) => (
                  <Link
                    key={sw.id}
                    to="/product/$slug"
                    params={{ slug: sw.id }}
                    title={sw.color}
                    className={`w-7 h-7 rounded-full transition-transform ${
                      sw.id === product.id
                        ? "ring-2 ring-foreground ring-offset-2 ring-offset-background scale-110"
                        : "opacity-75 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: sw.colorCode }}
                  />
                ))}
              </div>
            </div>

            {/* Sizes + Fit Studio Link */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="meta-label text-[9.5px] text-muted-foreground">
                  SELECT SIZE · {product.stock[size] === 0 ? "SOLD OUT" : `${product.stock[size]} IN STOCK`}
                </span>
                <Link
                  to="/fit-studio"
                  className="inline-flex items-center gap-1.5 meta-label text-[9px] underline underline-offset-4 hover:opacity-70"
                >
                  <Ruler size={11} /> Fit Dial ({fitPref.recommendedSize})
                </Link>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {sizes.map((s) => {
                  const soldOut = product.stock[s] === 0;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={soldOut}
                      onClick={() => {
                        uiSound.playTick();
                        setSize(s);
                      }}
                      className={`h-11 mono text-[10.5px] border transition-colors ${
                        size === s
                          ? "bg-foreground text-background border-foreground"
                          : "border-border hover:border-foreground"
                      } ${soldOut ? "line-through opacity-35" : ""}`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2.5 pt-2">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={product.stock[size] === 0}
                  onClick={(e) => addSingle(product.id, size, e.currentTarget)}
                  className="btn-obsidian flex-1"
                >
                  Add to Bag — {npr(product.price)}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaved(product.id)}
                  aria-label="Save piece"
                  className={`w-12 h-12 border flex items-center justify-center transition-colors ${
                    isSaved ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"
                  }`}
                >
                  <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock[size] === 0}
                onClick={() => buyNow(product.id, size)}
                className="btn-ghost w-full justify-between"
              >
                <span>Buy Now — COD / QR</span>
                <ArrowUpRight size={15} />
              </button>
            </div>

            {/* Hairline Accordions */}
            <div className="border-t border-border divide-y divide-border pt-2">
              {[
                {
                  id: "fabric",
                  title: "Fabric & GSM",
                  body: `${product.gsm > 0 ? `${product.gsm} GSM` : "Atelier grade"} — ${product.fitNote}. Constructed in small batches inside Nepal.`,
                },
                {
                  id: "fit",
                  title: "Fit & Sizing",
                  body: `Cut profile: ${product.fit}. Recommended via your Fit Dial: ${fitPref.recommendedSize} (${fitPref.vibe}).`,
                },
                {
                  id: "delivery",
                  title: "Nepal Delivery & COD / QR",
                  body: "Same/next-day Kathmandu Valley express and nationwide courier across Nepal. Pay via Cash on Delivery or QR reference verification.",
                },
                {
                  id: "care",
                  title: "Garment Care",
                  body: "Cold wash inside-out with mild detergent. Dry flat in shade to maintain fleece structure and tonal embroidery.",
                },
              ].map((acc) => {
                const open = openAcc === acc.id;
                return (
                  <div key={acc.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAcc(open ? "" : acc.id)}
                      className="w-full py-4 flex items-center justify-between text-left"
                    >
                      <span className="meta-label text-[10px]">{acc.title}</span>
                      <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open && (
                      <p className="pb-4 text-[13px] leading-relaxed text-muted-foreground">{acc.body}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>

        {/* Styled With */}
        <div className="mt-24 pt-14 border-t border-border">
          <div className="flex items-end justify-between mb-10">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em]">
              Styled <span className="serif-italic font-normal">With</span>
            </h2>
            <Link to="/shop" className="meta-label text-[10px] underline underline-offset-4">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {styledWith.map((p) => (
              <Link key={p.id} to="/product/$slug" params={{ slug: p.id }} className="group">
                <div className="aspect-[3/4] bg-[#F7F5F0] dark:bg-[#141418] p-5 flex items-center justify-center overflow-hidden">
                  <img src={p.image} alt={p.shortName} className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform" />
                </div>
                <p className="mt-3 text-[12.5px] font-medium truncate">{p.shortName}</p>
                <p className="mono text-[10px] text-muted-foreground">{npr(p.price)}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <div className="mt-20 pt-14 border-t border-border">
            <h2 className="text-2xl font-medium tracking-[-0.03em] mb-8">
              Recently <span className="serif-italic font-normal">Viewed</span>
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {recentProducts.map((p) => (
                <Link key={p.id} to="/product/$slug" params={{ slug: p.id }} className="group">
                  <div className="aspect-[3/4] bg-secondary overflow-hidden">
                    <EditorialImage src={p.modelImage || p.image} alt={p.shortName} objectPosition="50% 18%" wrapperClassName="w-full h-full" />
                  </div>
                  <p className="mt-3 text-[12.5px] font-medium truncate">{p.shortName}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Sticky Mobile Bottom Add-to-Bag Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-4 pt-3 safe-pb bg-background/95 backdrop-blur-xl border-t border-border flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium truncate">{product.shortName}</p>
          <p className="mono text-[10px] text-muted-foreground">
            {npr(product.price)} · SIZE {size}
          </p>
        </div>
        <button
          type="button"
          disabled={product.stock[size] === 0}
          onClick={(e) => addSingle(product.id, size, e.currentTarget)}
          className="h-11 px-6 bg-foreground text-background meta-label text-[9.5px] shrink-0 active:scale-95 transition-transform"
        >
          Add to Bag
        </button>
      </div>
      <div className="lg:hidden h-20" />
    </PageShell>
  );
}
