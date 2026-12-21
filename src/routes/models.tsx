import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Grid3X3, LayoutGrid, X } from "lucide-react";
import {
  npr,
  productById,
  runwayLooks,
  type Product,
  type RunwayLook,
  type Size,
} from "@/data/mockStore";
import {
  afterHoursFrames,
  boulevardFrames,
  whiteCubeFrames,
} from "@/data/mediaLibrary";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/models")({
  head: () => ({
    meta: [
      { title: "The Cast & Runway Archive — LAYMON®" },
      {
        name: "description",
        content:
          "All 16 LAYMON runway models and extended campaign casting portraits — shoppable look-by-look.",
      },
    ],
  }),
  component: ModelsCastPage,
});

type CastTab = "all" | "runway" | "after-hours" | "studio" | "boulevard";
type CastCard = {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  image: string;
  objectPosition: string;
  group: Exclude<CastTab, "all">;
  isCutout?: boolean;
  runwayLook?: RunwayLook;
};

const INLINE_SIZES: Size[] = ["XS", "S", "M", "L", "XL"];

function ModelsCastPage() {
  const { addSingle, addFullLook, inspectProduct } = useFlagship();
  const [tab, setTab] = useState<CastTab>("all");
  const [density, setDensity] = useState<"gallery" | "sheet">("gallery");
  const [selectedLook, setSelectedLook] = useState<RunwayLook | null>(null);
  const [selectedPlate, setSelectedPlate] = useState<CastCard | null>(null);
  const [sizes, setSizes] = useState<Record<string, Size>>({});

  const allCards = useMemo<CastCard[]>(() => {
    const seen = new Set<string>();
    const list: CastCard[] = [];

    for (const look of runwayLooks) {
      seen.add(look.modelImage);
      list.push({
        id: look.id,
        num: look.num,
        title: look.name,
        subtitle: look.location ?? look.subtitle,
        image: look.modelImage,
        objectPosition: look.objectPosition,
        group: "runway",
        isCutout: look.kind !== "editorial",
        runwayLook: look,
      });
    }

    let idx = runwayLooks.length + 1;
    const pushExtra = (
      items: Array<{ id: string; url: string; title: string }>,
      group: Exclude<CastTab, "all">,
      subtitle: string,
      limit: number,
    ) => {
      let added = 0;
      for (const item of items) {
        if (seen.has(item.url)) continue;
        seen.add(item.url);
        list.push({
          id: `${group}-${item.id}`,
          num: String(idx++).padStart(2, "0"),
          title: item.title,
          subtitle,
          image: item.url,
          objectPosition: "50% 18%",
          group,
        });
        added++;
        if (added >= limit) break;
      }
    };

    pushExtra(afterHoursFrames, "after-hours", "AFTER HOURS · 35MM FLASH", 12);
    pushExtra(whiteCubeFrames, "studio", "WHITE STUDIO · CYCLORAMA", 12);
    pushExtra(boulevardFrames, "boulevard", "BOULEVARD · DAYLIGHT CAST", 12);

    return list;
  }, []);

  const filtered = useMemo(
    () => (tab === "all" ? allCards : allCards.filter((c) => c.group === tab)),
    [allCards, tab],
  );

  const selectedPieces = useMemo(() => {
    if (!selectedLook) return [];
    return selectedLook.hotspots
      .map((h) => productById(h.productId))
      .filter((p): p is Product => !!p);
  }, [selectedLook]);

  const sizeFor = (product: Product): Size => {
    const chosen = sizes[product.id];
    if (chosen && product.stock[chosen] > 0) return chosen;
    return INLINE_SIZES.find((s) => product.stock[s] > 0) ?? "M";
  };

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-14 sm:py-22">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-border mb-8">
          <div>
            <p className="meta-label text-muted-foreground mb-2.5">
              LAYMON / CASTING ARCHIVE · {allCards.length} LOOKS
            </p>
            <h1 className="text-[clamp(2.4rem,5.4vw,4.8rem)] font-medium tracking-[-0.04em] leading-[0.95]">
              The <span className="serif-italic font-normal">Cast.</span>
            </h1>
            <p className="mt-3 text-[13px] text-muted-foreground max-w-lg">
              Every face from Drop 04—all {runwayLooks.length} shoppable runway models plus our extended night, cyclorama, and street casting sheets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/runway"
              className="h-9 px-4 border border-border hover:border-foreground meta-label text-[9.5px] inline-flex items-center gap-2 transition-colors"
            >
              Open Runway Stage <ArrowRight size={11} />
            </Link>
            <Link
              to="/after-hours"
              className="h-9 px-4 bg-foreground text-background meta-label text-[9.5px] inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              After Hours Room <ArrowRight size={11} />
            </Link>
          </div>
        </div>

        {/* Filter Bar & View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: `All Cast (${allCards.length})` },
                { id: "runway", label: `Runway (${runwayLooks.length})` },
                { id: "after-hours", label: "After Hours" },
                { id: "studio", label: "White Studio" },
                { id: "boulevard", label: "Street Squad" },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    setTab(item.id);
                  }}
                  className={`h-8 px-3.5 meta-label text-[9.5px] border transition-colors ${
                    active
                      ? "bg-foreground text-background border-foreground"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/40"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex border border-border">
            <button
              type="button"
              onClick={() => setDensity("gallery")}
              aria-label="Gallery view"
              className={`h-8 px-3 inline-flex items-center gap-1.5 meta-label text-[9px] ${
                density === "gallery"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid size={12} /> Gallery
            </button>
            <button
              type="button"
              onClick={() => setDensity("sheet")}
              aria-label="Contact sheet view"
              className={`h-8 px-3 inline-flex items-center gap-1.5 meta-label text-[9px] ${
                density === "sheet"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Grid3X3 size={12} /> Sheet
            </button>
          </div>
        </div>

        {/* Casting Grid */}
        <div
          className={
            density === "gallery"
              ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
              : "grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3"
          }
        >
          {filtered.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                uiSound.playClick();
                if (card.runwayLook) {
                  setSelectedLook(card.runwayLook);
                  setSelectedPlate(null);
                } else {
                  setSelectedPlate(card);
                  setSelectedLook(null);
                }
              }}
              className="group text-left flex flex-col"
            >
              <div
                className={`relative aspect-[3/4] w-full overflow-hidden border border-border/70 ${
                  card.isCutout
                    ? "bg-[#f3f0ea] dark:bg-[#16161c]"
                    : "bg-[#111115]"
                }`}
              >
                {card.isCutout ? (
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="w-full h-full object-contain object-bottom p-2 group-hover:scale-[1.04] transition-transform duration-500"
                  />
                ) : (
                  <EditorialImage
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    objectPosition={card.objectPosition}
                    wrapperClassName="w-full h-full"
                    className="group-hover:scale-[1.04] transition-transform duration-700"
                  />
                )}

                <span className="absolute top-2.5 left-2.5 font-mono text-[9px] tracking-[0.14em] px-2 py-0.5 bg-[#070709]/65 text-[#f4f2ec] backdrop-blur-sm">
                  {card.num}
                </span>

                {card.runwayLook && (
                  <span className="absolute bottom-2.5 right-2.5 font-mono text-[8.5px] tracking-[0.14em] uppercase px-2 py-0.5 bg-[#f4f2ec] text-[#070709] opacity-0 group-hover:opacity-100 transition-opacity">
                    Shop Look +
                  </span>
                )}
              </div>

              {density === "gallery" && (
                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium truncate group-hover:underline">
                      {card.title}
                    </p>
                    <p className="mono text-[9px] text-muted-foreground uppercase truncate mt-0.5">
                      {card.subtitle}
                    </p>
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Shoppable Runway Casting Sheet Modal */}
      <AnimatePresence>
        {selectedLook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedLook(null)}
            className="fixed inset-0 z-[100] bg-[#070709]/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full max-h-[88svh] overflow-y-auto bg-background border border-border grid grid-cols-1 md:grid-cols-[1.05fr_1fr] shadow-2xl"
            >
              <div
                className={`relative min-h-[340px] md:min-h-[540px] flex items-end justify-center overflow-hidden ${
                  selectedLook.kind === "editorial"
                    ? "bg-[#111115]"
                    : "bg-[#f3f0ea] dark:bg-[#16161c]"
                }`}
              >
                <img
                  src={selectedLook.modelImage}
                  alt={selectedLook.name}
                  className={
                    selectedLook.kind === "editorial"
                      ? "w-full h-full object-cover object-top"
                      : "max-h-[520px] w-auto object-contain object-bottom p-4"
                  }
                />
                <span className="absolute top-4 left-4 font-mono text-[10px] tracking-[0.16em] px-2.5 py-1 bg-[#070709]/70 text-[#f4f2ec]">
                  LOOK {selectedLook.num}
                </span>
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
                    <div>
                      <p className="meta-label text-[9px] text-muted-foreground">
                        {selectedLook.location ?? "STUDIO RUNWAY CAST"}
                      </p>
                      <h2 className="text-2xl font-medium tracking-[-0.03em] mt-1">
                        {selectedLook.name}
                      </h2>
                      <p className="mono text-[9.5px] text-muted-foreground mt-1">
                        {selectedLook.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedLook(null)}
                      aria-label="Close casting sheet"
                      className="w-8 h-8 border border-border flex items-center justify-center hover:border-foreground shrink-0"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="divide-y divide-border mt-2">
                    {selectedPieces.map((piece, idx) => {
                      const chosen = sizeFor(piece);
                      return (
                        <div key={piece.id} className="py-4 flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedLook(null);
                              inspectProduct(piece);
                            }}
                            className="w-14 h-16 shrink-0 flex items-center justify-center bg-secondary/50"
                          >
                            <img
                              src={piece.image}
                              alt={piece.shortName}
                              className="max-w-full max-h-full object-contain"
                            />
                          </button>

                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium truncate">
                              <span className="mono text-[9.5px] text-muted-foreground mr-1.5">
                                0{idx + 1}
                              </span>
                              {piece.shortName}
                            </p>
                            <p className="mono text-[10.5px] text-muted-foreground mt-0.5">
                              {npr(piece.price)}
                            </p>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1">
                                {INLINE_SIZES.map((sz) => (
                                  <button
                                    key={sz}
                                    type="button"
                                    disabled={piece.stock[sz] === 0}
                                    onClick={() =>
                                      setSizes((prev) => ({ ...prev, [piece.id]: sz }))
                                    }
                                    className={`w-6 h-6 mono text-[9px] border ${
                                      chosen === sz
                                        ? "bg-foreground text-background border-foreground"
                                        : "border-border text-muted-foreground hover:text-foreground"
                                    }`}
                                  >
                                    {sz}
                                  </button>
                                ))}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  uiSound.playClick();
                                  addSingle(piece.id, chosen, e.currentTarget);
                                }}
                                className="meta-label text-[9px] hover:opacity-65"
                              >
                                Add +
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={(e) => {
                      uiSound.playClick();
                      addFullLook(
                        selectedPieces.map((p) => ({ productId: p.id, size: sizeFor(p) })),
                        e.currentTarget,
                      );
                    }}
                    className="w-full h-11 bg-foreground text-background meta-label text-[10px] flex items-center justify-between px-5 hover:opacity-90"
                  >
                    <span>Add Full Look</span>
                    <span className="mono">
                      {npr(selectedPieces.reduce((s, p) => s + p.price, 0))} →
                    </span>
                  </button>
                  <Link
                    to="/runway"
                    onClick={() => setSelectedLook(null)}
                    className="w-full h-10 border border-border hover:border-foreground meta-label text-[9.5px] flex items-center justify-center gap-2 transition-colors"
                  >
                    Open Interactive Runway <ArrowRight size={11} />
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editorial Plate Lightbox */}
      <AnimatePresence>
        {selectedPlate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPlate(null)}
            className="fixed inset-0 z-[100] bg-[#070709]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSelectedPlate(null)}
              aria-label="Close plate"
              className="absolute top-5 right-5 w-10 h-10 border border-[#f4f2ec]/25 text-[#f4f2ec] flex items-center justify-center hover:bg-[#f4f2ec] hover:text-[#070709]"
            >
              <X size={16} />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full flex flex-col items-center gap-4"
            >
              <img
                src={selectedPlate.image}
                alt={selectedPlate.title}
                className="max-h-[76svh] w-auto max-w-full object-contain"
              />
              <div className="w-full flex items-center justify-between text-[#f4f2ec] border-t border-[#f4f2ec]/15 pt-3">
                <div>
                  <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#f4f2ec]/60">
                    CAST {selectedPlate.num} · {selectedPlate.subtitle}
                  </p>
                  <p className="text-sm font-medium mt-0.5">{selectedPlate.title}</p>
                </div>
                <Link
                  to="/shop"
                  onClick={() => setSelectedPlate(null)}
                  className="meta-label text-[9.5px] inline-flex items-center gap-1.5"
                >
                  Shop Collection <ArrowRight size={11} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
