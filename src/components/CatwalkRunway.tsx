import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Plus, X } from "lucide-react";
import {
  npr,
  productById,
  runwayLooks,
  type Product,
  type Size,
} from "@/data/mockStore";
import { uiSound } from "@/lib/sound";

const INLINE_SIZES: Size[] = ["XS", "S", "M", "L", "XL"];
type CastFilter = "all" | "outerwear" | "hoodies" | "street";

const OUTERWEAR_IDS = new Set([
  "runway-01",
  "runway-04",
  "runway-05",
  "runway-06",
  "runway-08",
  "runway-12",
  "runway-14",
]);
const HOODIE_IDS = new Set([
  "runway-03",
  "runway-09",
  "runway-10",
  "runway-11",
  "runway-13",
  "runway-15",
  "runway-16",
]);

type CatwalkRunwayProps = {
  reduceMotion: boolean;
  onAddPiece: (productId: string, size: Size, originEl?: HTMLElement | null) => void;
  onAddFullLook: (
    entries: Array<{ productId: string; size: Size }>,
    originEl?: HTMLElement | null,
  ) => void;
  onInspect: (product: Product) => void;
};

export function CatwalkRunway({
  reduceMotion,
  onAddPiece,
  onAddFullLook,
  onInspect,
}: CatwalkRunwayProps) {
  const [castFilter, setCastFilter] = useState<CastFilter>("all");
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [focusedMode, setFocusedMode] = useState(false);
  const [unifyDirection, setUnifyDirection] = useState(true);
  const [highlightedPin, setHighlightedPin] = useState(0);
  const [mobilePieceIdx, setMobilePieceIdx] = useState(0);
  const [pieceSizes, setPieceSizes] = useState<Record<string, Size>>({});
  const [excludedIds, setExcludedIds] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const wheelLock = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const stripRef = useRef<HTMLDivElement | null>(null);

  const visibleLooks = useMemo(() => {
    if (castFilter === "outerwear") return runwayLooks.filter((l) => OUTERWEAR_IDS.has(l.id));
    if (castFilter === "hoodies") return runwayLooks.filter((l) => HOODIE_IDS.has(l.id));
    if (castFilter === "street")
      return runwayLooks.filter((l) => !OUTERWEAR_IDS.has(l.id) && !HOODIE_IDS.has(l.id));
    return runwayLooks;
  }, [castFilter]);

  const outerwearCount = useMemo(
    () => runwayLooks.filter((l) => OUTERWEAR_IDS.has(l.id)).length,
    [],
  );
  const hoodieCount = useMemo(
    () => runwayLooks.filter((l) => HOODIE_IDS.has(l.id)).length,
    [],
  );
  const streetCount = runwayLooks.length - outerwearCount - hoodieCount;

  const count = visibleLooks.length;
  const safeIdx = activeIdx >= count ? 0 : activeIdx;
  const activeLook = visibleLooks[safeIdx] ?? visibleLooks[0]!;

  useEffect(() => {
    setActiveIdx(0);
  }, [castFilter]);

  useEffect(() => {
    setHighlightedPin(0);
    setMobilePieceIdx(0);
    setExcludedIds({});
    const activeChip = stripRef.current?.querySelector<HTMLButtonElement>(
      `[data-cast-idx="${safeIdx}"]`,
    );
    activeChip?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [safeIdx]);

  useEffect(() => {
    if (!autoPlay || reduceMotion || count < 2) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, 4200);
    return () => window.clearInterval(id);
  }, [autoPlay, count, reduceMotion]);

  const lookPieces = useMemo(
    () =>
      activeLook.hotspots
        .map((h, idx) => ({
          idx,
          hotspot: h,
          product: productById(h.productId),
        }))
        .filter(
          (
            entry,
          ): entry is {
            idx: number;
            hotspot: (typeof activeLook.hotspots)[number];
            product: Product;
          } => !!entry.product,
        ),
    [activeLook],
  );

  const sizeFor = (product: Product): Size => {
    const chosen = pieceSizes[product.id];
    if (chosen && product.stock[chosen] > 0) return chosen;
    return INLINE_SIZES.find((s) => product.stock[s] > 0) ?? "M";
  };

  const includedPieces = lookPieces.filter((p) => !excludedIds[p.product.id]);
  const bundleTotal = includedPieces.reduce((sum, p) => sum + p.product.price, 0);

  const step = (dir: -1 | 1) => {
    uiSound.playTick();
    setActiveIdx((prev) => (prev + dir + count) % count);
  };

  const circularOffset = (idx: number) => {
    let diff = idx - safeIdx;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  const activeMobilePiece = lookPieces[mobilePieceIdx] ?? lookPieces[0];

  return (
    <section
      id="runway"
      aria-label="Try the Look Studio Runway"
      className="relative py-24 sm:py-32 overflow-hidden border-b border-border bg-[#F7F4EF] dark:bg-[#111115]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        {/* Clean Gallery Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <p className="meta-label text-muted-foreground mb-2.5">
              02 / STUDIO RUNWAY · {runwayLooks.length} MODELS
            </p>
            <h2 className="text-[clamp(2rem,4.4vw,3.8rem)] font-medium tracking-[-0.04em] leading-[0.98] text-foreground">
              Try the <span className="serif-italic font-normal">Look.</span>
            </h2>
            <p className="mt-2.5 text-[12px] text-muted-foreground max-w-md">
              Walk all {runwayLooks.length} seamless studio cutouts—drag, click any silhouette, or tap a numbered pin to build the fit directly from the floor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                setUnifyDirection((u) => !u);
              }}
              title="Mirror angled cutouts so all models align forward/right together"
              className={`meta-label pb-1 border-b transition-colors ${
                unifyDirection
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {unifyDirection ? "Aligned Angle ✓" : "Original Angle"}
            </button>

            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                setFocusedMode((f) => !f);
              }}
              className={`meta-label pb-1 border-b transition-colors ${
                focusedMode
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {focusedMode ? "Exit Focus" : "Isolate Look"}
            </button>

            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                setAutoPlay((p) => !p);
              }}
              aria-label={autoPlay ? "Pause auto-catwalk" : "Play auto-catwalk"}
              className="meta-label inline-flex items-center gap-2 text-foreground hover:opacity-70 transition-opacity"
            >
              {autoPlay ? <Pause size={12} /> : <Play size={12} />}
              <span>{autoPlay ? "Pause" : "Auto-Walk"}</span>
            </button>
          </div>
        </div>

        {/* Cast Mode Filter Tabs + All Models Directory Link */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-border mb-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {(
              [
                { id: "all", label: `All Cast (${runwayLooks.length})` },
                { id: "outerwear", label: `Outerwear & Moto (${outerwearCount})` },
                { id: "hoodies", label: `Hoodies & Sets (${hoodieCount})` },
                { id: "street", label: `Cargo & Street (${streetCount})` },
              ] as const
            ).map((tab) => {
              const active = castFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    setCastFilter(tab.id);
                  }}
                  className={`h-8 px-3.5 meta-label text-[9.5px] border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-foreground text-background border-foreground"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/40"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Link
            to="/models"
            className="meta-label text-[9.5px] inline-flex items-center gap-1.5 text-foreground hover:opacity-65 transition-opacity"
          >
            View Full Cast Directory <ArrowRight size={11} />
          </Link>
        </div>

        {/* Open Seamless Studio Stage + Floating Borderless Right Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 lg:gap-12 items-center">
          {/* LEFT: Open Seamless Floor Canvas */}
          <div className="relative">
            <div
              onPointerDown={(e) => {
                dragStartX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (dragStartX.current === null) return;
                const dx = e.clientX - dragStartX.current;
                dragStartX.current = null;
                if (Math.abs(dx) > 42) {
                  step(dx < 0 ? 1 : -1);
                }
              }}
              onWheel={(e) => {
                if (Math.abs(e.deltaX) > 26 && Date.now() - wheelLock.current > 360) {
                  wheelLock.current = Date.now();
                  step(e.deltaX > 0 ? 1 : -1);
                }
              }}
              className="relative h-[500px] sm:h-[610px] flex items-end justify-center select-none touch-pan-y cursor-grab active:cursor-grabbing overflow-visible"
            >
              {/* Subtle continuous studio horizon line */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-[38px] h-px bg-foreground/[0.06] pointer-events-none"
              />

              {visibleLooks.map((look, idx) => {
                const off = circularOffset(idx);
                const abs = Math.abs(off);
                if (abs > 2) return null;
                const isCenter = off === 0;
                const isEditorial = look.kind === "editorial";

                const xShift = off * (isMobile ? 128 : 225);
                const scale = isCenter ? (isMobile ? 1.0 : 1.04) : abs === 1 ? (isMobile ? 0.78 : 0.84) : 0.65;
                const opacity = isCenter
                  ? 1
                  : focusedMode
                    ? abs === 1
                      ? 0.12
                      : 0.04
                    : abs === 1
                      ? 0.42
                      : 0.18;
                const blurPx = isCenter
                  ? 0
                  : focusedMode
                    ? abs === 1
                      ? 4
                      : 6
                    : abs === 1
                      ? 1.2
                      : 2.6;

                return (
                  <motion.div
                    key={look.id}
                    animate={{
                      x: xShift,
                      scale,
                      opacity,
                    }}
                    transition={
                      reduceMotion
                        ? { duration: 0.01 }
                        : { type: "spring", stiffness: 220, damping: 28, mass: 0.9 }
                    }
                    onClick={() => {
                      if (!isCenter) {
                        uiSound.playTick();
                        setActiveIdx(idx);
                      }
                    }}
                    style={{
                      zIndex: isCenter ? 30 : 20 - abs * 5,
                      filter: blurPx > 0 ? `blur(${blurPx}px)` : "none",
                      transition: "filter 0.4s ease",
                      transformOrigin: "bottom center",
                    }}
                    className={`absolute bottom-[32px] w-[270px] sm:w-[345px] h-[440px] sm:h-[550px] flex items-end justify-center ${
                      isCenter ? "cursor-default" : "cursor-pointer"
                    }`}
                  >
                    {/* Realistic Soft Oval Floor Contact Shadow Under Shoes / Monolith Plate */}
                    <div
                      aria-hidden="true"
                      className={`absolute bottom-[2px] left-1/2 -translate-x-1/2 h-[22px] rounded-full pointer-events-none ${
                        isEditorial ? "w-[82%]" : "w-[54%]"
                      }`}
                      style={{
                        background:
                          "radial-gradient(ellipse at center, rgba(17,17,17,0.22) 0%, rgba(17,17,17,0.08) 48%, transparent 74%)",
                      }}
                    />

                    {isEditorial ? (
                      <div className="relative z-10 w-full h-full overflow-hidden bg-[#141418] shadow-[0_26px_60px_rgba(17,17,17,0.18)] border border-foreground/10">
                        <img
                          src={look.modelImage}
                          alt={look.name}
                          draggable={false}
                          style={{ objectPosition: look.objectPosition }}
                          className="w-full h-full object-cover pointer-events-none select-none"
                        />
                        <div
                          className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
                          style={{
                            background:
                              "linear-gradient(180deg, transparent 0%, rgba(7,7,9,0.72) 100%)",
                          }}
                        />
                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[#f4f2ec] pointer-events-none">
                          <span className="font-mono text-[9px] tracking-[0.16em] uppercase">
                            {look.num} / EDITORIAL
                          </span>
                          {look.location && (
                            <span className="font-mono text-[8.5px] tracking-[0.14em] uppercase text-[#f4f2ec]/75 truncate ml-2">
                              {look.location}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <img
                        src={look.modelImage}
                        alt={look.name}
                        draggable={false}
                        style={{
                          transform: unifyDirection && look.flipX ? "scaleX(-1)" : undefined,
                          transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                        className="relative z-10 max-h-full max-w-full w-auto h-full object-contain object-bottom pointer-events-none select-none"
                      />
                    )}

                    {/* Crisp Numbered White Circular Hotspot Pins on Active Center Model */}
                    {isCenter &&
                      look.hotspots.map((spot, pIdx) => {
                        const isHot = highlightedPin === pIdx;
                        const spotProduct = productById(spot.productId);
                        return (
                          <button
                            key={`${look.id}-pin-${pIdx}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              uiSound.playClick();
                              setHighlightedPin(pIdx);
                              setMobilePieceIdx(pIdx);
                            }}
                            aria-label={`Highlight ${spotProduct?.shortName ?? `piece ${pIdx + 1}`}`}
                            style={{ top: `${spot.top}%`, left: `${spot.left}%` }}
                            className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full mono text-[10px] font-semibold flex items-center justify-center transition-transform duration-200 ${
                              isHot
                                ? "bg-[#111111] text-white ring-2 ring-white/80 scale-115 shadow-md"
                                : "bg-white text-[#111111] ring-1 ring-black/20 shadow-md hover:scale-110 hotspot-pulse"
                            }`}
                          >
                            {pIdx + 1}
                          </button>
                        );
                      })}
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom Controls + Active Look Title */}
            <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous look"
                  className="w-8 h-8 rounded-full border border-border hover:border-foreground flex items-center justify-center transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next look"
                  className="w-8 h-8 rounded-full border border-border hover:border-foreground flex items-center justify-center transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
                <span className="mono text-[10px] text-muted-foreground">
                  {activeLook.num} — {String(runwayLooks.length).padStart(2, "0")}
                </span>
              </div>

              <div className="text-right min-w-0">
                <p className="text-[12px] font-medium tracking-[-0.01em] text-foreground truncate">
                  {activeLook.name}
                </p>
                <p className="meta-label text-[9px] text-muted-foreground hidden sm:block truncate">
                  {activeLook.subtitle}
                </p>
              </div>
            </div>

            {/* Full Cast Thumbnail Contact-Sheet Strip (01 .. 14) */}
            <div
              ref={stripRef}
              aria-label="Runway cast quick jump"
              className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {visibleLooks.map((look, idx) => {
                const isCurrent = idx === safeIdx;
                return (
                  <button
                    key={look.id}
                    type="button"
                    data-cast-idx={idx}
                    onClick={() => {
                      uiSound.playTick();
                      setActiveIdx(idx);
                    }}
                    className={`relative shrink-0 w-12 h-16 overflow-hidden transition-all border ${
                      isCurrent
                        ? "border-foreground opacity-100 scale-[1.03]"
                        : "border-border opacity-55 hover:opacity-90"
                    } ${look.kind === "editorial" ? "bg-[#141418]" : "bg-[#efece6] dark:bg-[#1a1a20]"}`}
                  >
                    <img
                      src={look.modelImage}
                      alt={look.name}
                      className={`w-full h-full ${
                        look.kind === "editorial" ? "object-cover object-top" : "object-contain object-bottom"
                      }`}
                    />
                    <span
                      className={`absolute bottom-0 inset-x-0 font-mono text-[8px] text-center leading-tight py-0.5 ${
                        isCurrent
                          ? "bg-foreground text-background"
                          : "bg-black/60 text-white"
                      }`}
                    >
                      {look.num}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT RAIL (Desktop): Floating Borderless Pure-White `In this look` Card */}
          <aside className="hidden lg:flex flex-col bg-background p-6 shadow-[0_24px_60px_rgba(0,0,0,0.05)]">
            <div className="flex items-baseline justify-between pb-4 border-b border-border">
              <h3 className="text-[15px] font-medium tracking-[-0.02em]">In this look</h3>
              <span className="mono text-[10px] text-muted-foreground">
                {includedPieces.length} / {lookPieces.length} PIECES
              </span>
            </div>

            <div className="divide-y divide-border my-1">
              {lookPieces.map(({ idx, product }) => {
                const isHighlighted = highlightedPin === idx;
                const isExcluded = !!excludedIds[product.id];
                const chosenSize = sizeFor(product);

                return (
                  <div
                    key={product.id}
                    onMouseEnter={() => setHighlightedPin(idx)}
                    className={`py-4 transition-opacity ${isExcluded ? "opacity-40" : "opacity-100"}`}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onInspect(product);
                        }}
                        className="w-14 h-[68px] shrink-0 flex items-center justify-center group"
                      >
                        <img
                          src={product.image}
                          alt={product.shortName}
                          className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform"
                        />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onInspect(product)}
                            className={`text-left text-[12px] leading-snug font-medium truncate hover:underline ${
                              isHighlighted ? "text-foreground" : "text-foreground/85"
                            }`}
                          >
                            <span className="mono text-[9px] text-muted-foreground mr-1.5">
                              0{idx + 1}
                            </span>
                            {product.shortName}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              uiSound.playTick();
                              setExcludedIds((prev) => ({
                                ...prev,
                                [product.id]: !prev[product.id],
                              }));
                            }}
                            aria-label={
                              isExcluded
                                ? `Include ${product.shortName}`
                                : `Exclude ${product.shortName}`
                            }
                            className="w-6 h-6 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0"
                          >
                            {isExcluded ? <Plus size={12} /> : <X size={12} />}
                          </button>
                        </div>

                        <p className="mono text-[10px] text-muted-foreground mt-0.5">
                          {npr(product.price)}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {INLINE_SIZES.map((sz) => {
                              const soldOut = product.stock[sz] === 0;
                              const selected = chosenSize === sz;
                              return (
                                <button
                                  key={sz}
                                  type="button"
                                  disabled={soldOut || isExcluded}
                                  onClick={() => {
                                    uiSound.playTick();
                                    setPieceSizes((prev) => ({ ...prev, [product.id]: sz }));
                                  }}
                                  className={`w-6 h-6 mono text-[9px] transition-colors ${
                                    selected
                                      ? "bg-foreground text-background"
                                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                                  }`}
                                >
                                  {sz}
                                </button>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            disabled={isExcluded}
                            onClick={(e) => {
                              uiSound.playClick();
                              onAddPiece(product.id, chosenSize, e.currentTarget);
                            }}
                            className="meta-label text-[9px] text-foreground hover:opacity-65 transition-opacity"
                          >
                            Add +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={includedPieces.length === 0}
              onClick={(e) => {
                uiSound.playClick();
                onAddFullLook(
                  includedPieces.map((p) => ({
                    productId: p.product.id,
                    size: sizeFor(p.product),
                  })),
                  e.currentTarget,
                );
              }}
              className="mt-4 w-full h-12 bg-[#111111] dark:bg-foreground text-white dark:text-background meta-label text-[10px] flex items-center justify-between px-5 hover:opacity-90 transition-opacity"
            >
              <span>Add full look to bag</span>
              <span className="inline-flex items-center gap-2 mono">
                {npr(bundleTotal)} <ArrowRight size={13} />
              </span>
            </button>
          </aside>

          {/* MOBILE: Rich Interactive Bottom Piece Switcher + Inline Sizes */}
          {activeMobilePiece && (
            <div className="lg:hidden bg-background p-4 shadow-sm border border-border/60">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setMobilePieceIdx((i) => (i - 1 + lookPieces.length) % lookPieces.length)
                  }
                  aria-label="Previous garment"
                  className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground shrink-0"
                >
                  <ChevronLeft size={14} />
                </button>

                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onInspect(activeMobilePiece.product)}
                    className="w-12 h-14 shrink-0 flex items-center justify-center"
                  >
                    <img
                      src={activeMobilePiece.product.image}
                      alt={activeMobilePiece.product.shortName}
                      className="max-w-full max-h-full object-contain"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-medium truncate">
                      {String(mobilePieceIdx + 1).padStart(2, "0")} · {activeMobilePiece.product.shortName}
                    </p>
                    <p className="mono text-[10px] text-muted-foreground">
                      {npr(activeMobilePiece.product.price)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobilePieceIdx((i) => (i + 1) % lookPieces.length)}
                  aria-label="Next garment"
                  className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground shrink-0"
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              {/* Inline Size Picker + Quick Add Single Piece */}
              <div className="mt-3 pt-3 border-t border-border/70 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {INLINE_SIZES.map((sz) => {
                    const soldOut = activeMobilePiece.product.stock[sz] === 0;
                    const active = sizeFor(activeMobilePiece.product) === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={soldOut}
                        onClick={() => {
                          uiSound.playTick();
                          setPieceSizes((prev) => ({
                            ...prev,
                            [activeMobilePiece.product.id]: sz,
                          }));
                        }}
                        className={`w-7 h-7 mono text-[9px] border transition-colors ${
                          active
                            ? "bg-foreground text-background border-foreground"
                            : "border-border text-muted-foreground"
                        } ${soldOut ? "opacity-30 line-through" : ""}`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={(e) =>
                    onAddPiece(
                      activeMobilePiece.product.id,
                      sizeFor(activeMobilePiece.product),
                      e.currentTarget,
                    )
                  }
                  className="h-7 px-3 border border-foreground meta-label text-[9px]"
                >
                  Add +
                </button>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  uiSound.playClick();
                  onAddFullLook(
                    includedPieces.map((p) => ({
                      productId: p.product.id,
                      size: sizeFor(p.product),
                    })),
                    e.currentTarget,
                  );
                }}
                className="mt-3 w-full h-11 bg-[#111111] dark:bg-foreground text-white dark:text-background meta-label text-[10px] flex items-center justify-between px-4"
              >
                <span>Add full look ({includedPieces.length})</span>
                <span className="mono">{npr(bundleTotal)} →</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
