import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  matchesCategory,
  npr,
  type Product,
  type Size,
} from "@/data/mockStore";
import { uiSound } from "@/lib/sound";

const RACK_FILTERS = [
  { label: "All", key: "All" },
  { label: "Hoodies", key: "Boxy Hoodies" },
  { label: "Crops", key: "Crops & Zippers" },
  { label: "Outerwear", key: "Atelier" },
] as const;

const SIZES: Size[] = ["XS", "S", "M", "L", "XL"];

type ChromeRackProps = {
  products: Product[];
  reduceMotion: boolean;
  onAddToBag: (productId: string, size: Size, originEl?: HTMLElement | null) => void;
  onBuyNow: (productId: string, size: Size) => void;
  onOpenShopAll: () => void;
};

export function ChromeRack({
  products,
  reduceMotion,
  onAddToBag,
  onBuyNow,
  onOpenShopAll,
}: ChromeRackProps) {
  const [filterKey, setFilterKey] = useState<string>("All");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"hanger" | "model">("hanger");
  const [selectedSize, setSelectedSize] = useState<Size>("M");

  const railItems = useMemo(() => {
    const base = products.filter(
      (p) =>
        p.onChromeRail &&
        p.railImage.startsWith("/cutouts/") &&
        p.image.startsWith("/cutouts/"),
    );
    if (filterKey === "All") return base;
    const filtered = base.filter((p) => matchesCategory(p, filterKey));
    return filtered.length > 0 ? filtered : base;
  }, [products, filterKey]);

  const hoveredIndex = useMemo(
    () => (hoveredId ? railItems.findIndex((p) => p.id === hoveredId) : -1),
    [hoveredId, railItems],
  );

  const activeProduct = hoveredIndex >= 0 ? railItems[hoveredIndex] : null;
  const lightboxProduct = lightboxIdx !== null ? railItems[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % railItems.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + railItems.length) % railItems.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, railItems.length]);

  useEffect(() => {
    if (!lightboxProduct) return;
    const avail = SIZES.find((s) => lightboxProduct.stock[s] > 0) ?? "M";
    setSelectedSize(avail);
    setViewMode("hanger");
  }, [lightboxProduct?.id]);

  return (
    <section
      id="rack"
      aria-label="LAYMON Hanging Rail"
      className="relative min-h-[86svh] pt-24 sm:pt-32 pb-0 overflow-hidden bg-[#EFECE6] dark:bg-[#141418] border-b border-border flex flex-col justify-between"
    >
      {/* Top Minimal Studio Lockup */}
      <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="meta-label text-muted-foreground mb-2">03 / THE STUDIO RAIL</p>
          <h2 className="text-[clamp(1.7rem,3.4vw,2.9rem)] font-bold tracking-[-0.04em] leading-none uppercase text-foreground">
            GO OUT. LOG OFF.
          </h2>
        </div>

        {/* Ultra-minimal text filter tabs */}
        <div className="flex items-center gap-6">
          {RACK_FILTERS.map((f) => {
            const active = filterKey === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  uiSound.playTick();
                  setFilterKey(f.key);
                  setHoveredId(null);
                }}
                className={`meta-label pb-1 border-b transition-colors ${
                  active
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          OPEN FLOATING BRUSHED-CHROME PIPE RAIL (@DANVORASTUDIO)
          Zero boxes, zero frames — garments hang straight from the steel pipe
         ===================================================================== */}
      <div className="relative w-full max-w-[1440px] mx-auto px-4 sm:px-10 my-12 sm:my-16">
        {/* Continuous Brushed-Chrome Pipe Rail + Wall Brackets */}
        <div className="relative w-full h-3 flex items-center">
          {/* Left Wall Mounting Bracket */}
          <span
            aria-hidden="true"
            className="w-3.5 h-6 rounded-sm bg-gradient-to-b from-[#d8dade] via-[#8c9098] to-[#565a62] shadow-md shrink-0 z-20"
          />
          {/* Steel Pipe */}
          <div className="chrome-pipe-rail flex-1 -mx-1 z-10" />
          {/* Right Wall Mounting Bracket */}
          <span
            aria-hidden="true"
            className="w-3.5 h-6 rounded-sm bg-gradient-to-b from-[#d8dade] via-[#8c9098] to-[#565a62] shadow-md shrink-0 z-20"
          />
        </div>

        {/* 9 Transparent PNG Garments Hanging Tightly From the Pipe */}
        <div
          onMouseLeave={() => setHoveredId(null)}
          className="relative -mt-[7px] flex items-start justify-start lg:justify-center overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pt-0 pb-10 px-6 sm:px-10 min-h-[300px] sm:min-h-[430px]"
        >
          <div className="flex items-start justify-start lg:justify-center -space-x-6 sm:-space-x-14 lg:-space-x-16 pr-6 lg:pr-0">
            {railItems.map((product, idx) => {
              const isHovered = hoveredIndex === idx;
              // Physical outward parting of neighboring hangers when garment `i` opens straight-on!
              let pushX = 0;
              if (hoveredIndex >= 0 && idx !== hoveredIndex) {
                const dist = idx - hoveredIndex;
                pushX = dist < 0 ? -48 : 48;
                if (Math.abs(dist) > 1) pushX = dist < 0 ? -34 : 34;
              }

              return (
                <motion.button
                  key={product.id}
                  type="button"
                  onMouseEnter={() => {
                    uiSound.playTick();
                    setHoveredId(product.id);
                  }}
                  onFocus={() => setHoveredId(product.id)}
                  onClick={() => {
                    const isTouch = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;
                    if (isTouch && hoveredId !== product.id) {
                      uiSound.playTick();
                      setHoveredId(product.id);
                      return;
                    }
                    uiSound.playClick();
                    setLightboxIdx(idx);
                  }}
                  animate={{
                    x: reduceMotion ? 0 : pushX,
                    scale: isHovered ? (reduceMotion ? 1 : 1.12) : 1,
                    y: isHovered ? (reduceMotion ? 0 : 4) : 0,
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 26, mass: 0.85 }}
                  style={{
                    zIndex: isHovered ? 40 : 10 + idx,
                    transformOrigin: "top center",
                  }}
                  aria-label={`Inspect ${product.shortName}, ${npr(product.price)}`}
                  className="relative w-[155px] sm:w-[205px] lg:w-[225px] h-[270px] sm:h-[360px] lg:h-[395px] shrink-0 flex flex-col items-center focus-visible:outline-none group"
                >
                  {/* Angled 3/4 Resting PNG Cutout (fades smoothly out when hovered) */}
                  <img
                    src={product.railImage}
                    alt={product.shortName}
                    draggable={false}
                    className={`absolute inset-0 w-full h-full object-contain object-top transition-opacity duration-300 pointer-events-none select-none drop-shadow-[0_18px_16px_rgba(0,0,0,0.12)] ${
                      isHovered ? "opacity-0" : "opacity-100"
                    }`}
                  />

                  {/* Matching Straight-On Front PNG Cutout (fades smoothly in when hovered) */}
                  <img
                    src={product.image}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className={`absolute inset-0 w-full h-full object-contain object-top transition-opacity duration-300 pointer-events-none select-none drop-shadow-[0_26px_24px_rgba(0,0,0,0.18)] ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Clean Active Hover Caption + Centered SEE AVAILABILITY Pill */}
        <div className="flex flex-col items-center text-center min-h-[78px] justify-between">
          <div className="h-10 flex flex-col items-center justify-center">
            {activeProduct ? (
              <>
                <p className="text-[13px] font-medium tracking-[-0.01em] text-foreground">
                  {activeProduct.shortName}
                </p>
                <p className="mono text-[10px] text-muted-foreground mt-0.5">
                  {npr(activeProduct.price)} — {activeProduct.color}
                </p>
              </>
            ) : (
              <p className="meta-label text-[10px] text-muted-foreground">
                HOVER OR TAP TO TURN • CLICK TO INSPECT
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              uiSound.playClick();
              if (activeProduct) {
                setLightboxIdx(hoveredIndex);
              } else {
                onOpenShopAll();
              }
            }}
            className="mt-4 h-9 px-6 rounded-full border border-foreground/25 bg-background/80 backdrop-blur-sm hover:bg-foreground hover:text-background meta-label text-[10px] transition-colors"
          >
            SEE AVAILABILITY
          </button>
        </div>
      </div>

      {/* Thin Dark Continuous Bottom Marquee Strip (@DANVORASTUDIO) */}
      <div className="w-full bg-[#111111] text-white/90 py-2.5 overflow-hidden marquee-wrap mt-8">
        <div className="marquee-track items-center gap-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="meta-label text-[9.5px] whitespace-nowrap">
              NEW DESIGNS DAILY &nbsp;•&nbsp; MADE IN NEPAL &nbsp;•&nbsp; 420 GSM HEAVYWEIGHT FLEECE &nbsp;•&nbsp; QR &amp; CASH ON DELIVERY &nbsp;•&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* =====================================================================
          BLURRED-RAIL FULL-SCREEN LIGHTBOX INSPECTOR (@DANVORASTUDIO × @ONLINE.BY.ANNIE)
         ===================================================================== */}
      <AnimatePresence>
        {lightboxProduct && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxProduct.shortName}
            className="fixed inset-0 z-[95] backdrop-blur-md bg-[#EFECE6]/82 dark:bg-[#070709]/85 flex flex-col justify-between p-5 sm:p-10"
          >
            {/* Top Bar: Counter + CLOSE */}
            <div className="max-w-[1360px] w-full mx-auto flex items-center justify-between">
              <span className="mono text-[11px] text-foreground/70">
                {String(lightboxIdx + 1).padStart(2, "0")} / {String(railItems.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setLightboxIdx(null);
                }}
                className="meta-label text-foreground inline-flex items-center gap-2 hover:opacity-65 transition-opacity"
              >
                CLOSE <X size={14} />
              </button>
            </div>

            {/* Center Stage: Circular < > Arrows + Huge Crisp Cutout or On-Model Portrait */}
            <div className="relative flex-1 max-w-[1200px] w-full mx-auto flex items-center justify-center my-4 min-h-0">
              <button
                type="button"
                onClick={() => {
                  uiSound.playTick();
                  setLightboxIdx((lightboxIdx - 1 + railItems.length) % railItems.length);
                }}
                aria-label="Previous piece"
                className="w-11 h-11 rounded-full border border-foreground/20 bg-background/80 hover:bg-foreground hover:text-background flex items-center justify-center transition-colors shrink-0 z-20"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="relative flex-1 h-full max-h-[58vh] flex items-center justify-center px-6 sm:px-14">
                <motion.img
                  key={`${lightboxProduct.id}-${viewMode}`}
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.28 }}
                  src={viewMode === "hanger" ? lightboxProduct.image : lightboxProduct.modelImage}
                  alt={lightboxProduct.shortName}
                  className={
                    viewMode === "hanger"
                      ? "max-h-full max-w-full object-contain drop-shadow-[0_28px_36px_rgba(0,0,0,0.16)]"
                      : "max-h-full max-w-[420px] w-auto object-cover shadow-2xl"
                  }
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  uiSound.playTick();
                  setLightboxIdx((lightboxIdx + 1) % railItems.length);
                }}
                aria-label="Next piece"
                className="w-11 h-11 rounded-full border border-foreground/20 bg-background/80 hover:bg-foreground hover:text-background flex items-center justify-center transition-colors shrink-0 z-20"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Bottom Controls: On model | On the hanger Toggle + Sizes + Add to Bag */}
            <div className="max-w-[760px] w-full mx-auto flex flex-col items-center gap-4 text-center">
              {/* @ONLINE.BY.ANNIE Crisp Pill Toggle */}
              <div className="inline-flex items-center p-1 rounded-full bg-white/95 dark:bg-[#18181f] border border-foreground/20 shadow-sm">
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    setViewMode("model");
                  }}
                  className={`px-4 py-1.5 rounded-full meta-label text-[9.5px] transition-colors ${
                    viewMode === "model"
                      ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]"
                      : "text-foreground/60 hover:text-foreground"
                  }`}
                >
                  On model
                </button>
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    setViewMode("hanger");
                  }}
                  className={`px-4 py-1.5 rounded-full meta-label text-[9.5px] transition-colors ${
                    viewMode === "hanger"
                      ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]"
                      : "text-foreground/60 hover:text-foreground"
                  }`}
                >
                  On the hanger
                </button>
              </div>

              <div>
                <h3 className="text-lg sm:text-xl font-medium tracking-[-0.02em]">
                  {lightboxProduct.shortName}
                </h3>
                <p className="mono text-[11px] text-muted-foreground mt-0.5">
                  {npr(lightboxProduct.price)} · {lightboxProduct.gsm} GSM · {lightboxProduct.color}
                </p>
              </div>

              {/* Sizes & Actions */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="flex items-center gap-1.5">
                  {SIZES.map((sz) => {
                    const soldOut = lightboxProduct.stock[sz] === 0;
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={soldOut}
                        onClick={() => {
                          uiSound.playTick();
                          setSelectedSize(sz);
                        }}
                        className={`w-9 h-9 rounded-full mono text-[10px] border transition-colors ${
                          selectedSize === sz
                            ? "border-foreground bg-foreground text-background"
                            : "border-foreground/20 bg-background/70 hover:border-foreground"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    uiSound.playClick();
                    onAddToBag(lightboxProduct.id, selectedSize, e.currentTarget);
                    setLightboxIdx(null);
                  }}
                  className="h-10 px-6 rounded-full bg-foreground text-background meta-label text-[10px] hover:opacity-85 transition-opacity"
                >
                  Add to Bag
                </button>

                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    onBuyNow(lightboxProduct.id, selectedSize);
                    setLightboxIdx(null);
                  }}
                  className="h-10 px-6 rounded-full border border-foreground bg-transparent hover:bg-foreground hover:text-background meta-label text-[10px] transition-colors"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
