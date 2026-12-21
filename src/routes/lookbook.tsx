import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Grid3X3, Layers, X } from "lucide-react";
import { npr, productById } from "@/data/mockStore";
import { boulevardFrames, rivieraFrames, whiteCubeFrames } from "@/data/mediaLibrary";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/lookbook")({
  head: () => ({
    meta: [{ title: "Digital Lookbook — LAYMON®" }],
  }),
  component: LookbookPage,
});

const SPREADS = [
  {
    id: "sp-1",
    layout: "full",
    eyebrow: "PLATE 01 / WHITE CYCLORAMA",
    title: "Shared Silhouette",
    caption: "Asymmetric cotton jersey cut cleanly for daylight pairing.",
    image: whiteCubeFrames[0]?.url ?? "/images2/Woman_posing_in_fashion_clothing_c9fef78d.jpg",
    pins: [
      { top: 44, left: 42, productId: "black-layered-crop" },
      { top: 68, left: 48, productId: "wide-cargo-denim" },
    ],
  },
  {
    id: "sp-2",
    layout: "split",
    eyebrow: "PLATE 02 / TAILORED DAYLIGHT",
    title: "Blazer & Light",
    caption: "Double-breasted wool suiting photographed against quiet architecture.",
    image: "/images2/Woman_posing_near_white_doorframe_7645ab62.jpg",
    secondaryImage: "/images2/Woman_standing_in_luxury_lobby_f3bca69d.jpg",
    pins: [{ top: 46, left: 50, productId: "blazer-mini-dress" }],
  },
  {
    id: "sp-3",
    layout: "diptych",
    eyebrow: "PLATE 03 / FLEECE STUDY",
    title: "Butter & Mineral",
    caption: "420 GSM winter fleece caught between open sky and studio plaster.",
    image: "/images2/Woman_adjusting_butter-cream_hoodie_85e001b0.jpg",
    secondaryImage: "/images2/Woman_wearing_oversized_grey_hoodie_91a39d4a.jpg",
    pins: [{ top: 42, left: 48, productId: "yellow-hoodie" }],
  },
  {
    id: "sp-4",
    layout: "full",
    eyebrow: "PLATE 04 / COASTAL & STREET",
    title: "Off the Clock",
    caption: "Sun-washed layers moving effortlessly from terrace to avenue.",
    image: rivieraFrames[0]?.url ?? boulevardFrames[0]?.url ?? "/images2/Woman_turning_on_coastal_cliff_686cba08.jpg",
    pins: [
      { top: 40, left: 50, productId: "sage-hoodie" },
      { top: 70, left: 48, productId: "micro-pleated-skirt" },
    ],
  },
] as const;

function LookbookPage() {
  const { addSingle } = useFlagship();
  const [view, setView] = useState<"spread" | "index">("spread");
  const [openPinProductId, setOpenPinProductId] = useState<string | null>(null);

  const indexFrames = [...whiteCubeFrames.slice(0, 8), ...rivieraFrames.slice(0, 4), ...boulevardFrames.slice(0, 8)];
  const activePopover = openPinProductId ? productById(openPinProductId) : null;

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-border mb-14">
          <div>
            <p className="meta-label text-muted-foreground mb-2">LAYMON / DIGITAL MAGAZINE</p>
            <h1 className="text-[clamp(2.4rem,5vw,4.5rem)] font-medium tracking-[-0.04em] leading-none">
              Spring <span className="serif-italic font-normal">Lookbook</span>
            </h1>
          </div>

          <div className="inline-flex border border-border">
            <button
              type="button"
              onClick={() => setView("spread")}
              className={`h-9 px-4 meta-label text-[9.5px] inline-flex items-center gap-2 ${
                view === "spread" ? "bg-foreground text-background" : "text-muted-foreground"
              }`}
            >
              <Layers size={12} /> Spread View
            </button>
            <button
              type="button"
              onClick={() => setView("index")}
              className={`h-9 px-4 meta-label text-[9.5px] inline-flex items-center gap-2 ${
                view === "index" ? "bg-foreground text-background" : "text-muted-foreground"
              }`}
            >
              <Grid3X3 size={12} /> Thumbnail Index
            </button>
          </div>
        </div>

        {view === "spread" ? (
          <div className="space-y-24 sm:space-y-32">
            {SPREADS.map((sp) => (
              <div key={sp.id}>
                <div className="flex items-end justify-between gap-4 mb-5">
                  <div>
                    <p className="meta-label text-muted-foreground text-[9.5px]">{sp.eyebrow}</p>
                    <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] mt-1">
                      {sp.title}
                    </h2>
                  </div>
                  <p className="hidden sm:block text-[12.5px] text-muted-foreground max-w-xs text-right">
                    {sp.caption}
                  </p>
                </div>

                {sp.layout === "full" ? (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
                    <EditorialImage src={sp.image} alt={sp.title} objectPosition="50% 20%" wrapperClassName="w-full h-full" />
                    {sp.pins.map((pin, idx) => (
                      <button
                        key={`${sp.id}-${idx}`}
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          setOpenPinProductId(pin.productId);
                        }}
                        style={{ top: `${pin.top}%`, left: `${pin.left}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white text-[#111111] mono text-[10px] font-semibold shadow-lg hover:scale-110 transition-transform hotspot-pulse"
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className={`grid gap-4 ${sp.layout === "split" ? "grid-cols-1 lg:grid-cols-[1.4fr_0.6fr]" : "grid-cols-1 sm:grid-cols-2"}`}>
                    <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
                      <EditorialImage src={sp.image} alt={sp.title} objectPosition="50% 18%" wrapperClassName="w-full h-full" />
                      {sp.pins.map((pin, idx) => (
                        <button
                          key={`${sp.id}-${idx}`}
                          type="button"
                          onClick={() => setOpenPinProductId(pin.productId)}
                          style={{ top: `${pin.top}%`, left: `${pin.left}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white text-[#111111] mono text-[10px] font-semibold shadow-lg hover:scale-110 transition-transform"
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                    <div className="aspect-[4/5] overflow-hidden bg-secondary">
                      <EditorialImage
                        src={sp.secondaryImage}
                        alt=""
                        objectPosition="50% 18%"
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {indexFrames.map((f, i) => (
              <Link
                key={f.id}
                to="/product/$slug"
                params={{ slug: f.productId }}
                className="group"
              >
                <div className="aspect-[3/4] overflow-hidden bg-secondary">
                  <EditorialImage src={f.url} alt={f.title} loading="lazy" objectPosition="50% 18%" wrapperClassName="w-full h-full" />
                </div>
                <p className="mt-2 mono text-[9px] text-muted-foreground">
                  {String(i + 1).padStart(2, "0")} / {f.title}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Hotspot Frosted Quick-Shop Popover */}
      {activePopover && (
        <div
          onClick={() => setOpenPinProductId(null)}
          className="fixed inset-0 z-[95] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-background/95 backdrop-blur-xl p-5 shadow-2xl border border-border"
          >
            <div className="flex justify-between items-center mb-4">
              <span className="meta-label text-[9px] text-muted-foreground">IN THIS SPREAD</span>
              <button type="button" onClick={() => setOpenPinProductId(null)} aria-label="Close popover">
                <X size={14} />
              </button>
            </div>
            <div className="flex gap-4">
              <div className="w-20 h-24 bg-[#F7F5F0] p-2 flex items-center justify-center shrink-0">
                <img src={activePopover.image} alt={activePopover.shortName} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{activePopover.shortName}</p>
                <p className="mono text-[11px] text-muted-foreground mt-1">{npr(activePopover.price)}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addSingle(activePopover.id, "M");
                      setOpenPinProductId(null);
                    }}
                    className="h-9 px-4 bg-foreground text-background meta-label text-[9px]"
                  >
                    Add +
                  </button>
                  <Link
                    to="/product/$slug"
                    params={{ slug: activePopover.id }}
                    onClick={() => setOpenPinProductId(null)}
                    className="h-9 px-4 border border-border meta-label text-[9px] inline-flex items-center"
                  >
                    View PDP
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
