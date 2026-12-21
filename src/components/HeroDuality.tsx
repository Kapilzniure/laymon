import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { heroSlides, newDropApertureImage } from "@/data/mockStore";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "@/components/EditorialImage";

type HeroDualityProps = {
  reduceMotion: boolean;
  onExplore: (sectionId: string, category?: string) => void;
};

export function HeroDuality({ reduceMotion, onExplore }: HeroDualityProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const interludeRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const dragStartX = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: interludeRef,
    offset: ["start end", "end start"],
  });

  const leftShutterX = useTransform(scrollYProgress, [0.1, 0.48], ["0%", "-101%"]);
  const rightShutterX = useTransform(scrollYProgress, [0.1, 0.48], ["0%", "101%"]);
  const stripScaleImg = useTransform(scrollYProgress, [0.1, 0.56], [1.09, 1]);
  const newX = useTransform(scrollYProgress, [0.12, 0.52], [0, -20]);
  const dropX = useTransform(scrollYProgress, [0.12, 0.52], [0, 20]);

  const count = heroSlides.length;

  useEffect(() => {
    if (paused || reduceMotion) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % count);
    }, 4800);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion, count]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setSlideIdx((p) => (p + 1) % count);
      if (e.key === "ArrowLeft") setSlideIdx((p) => (p - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);

  const active = heroSlides[slideIdx] ?? heroSlides[0]!;
  const isLightSlide = active.layout === "portrait";

  const step = (dir: -1 | 1) => {
    uiSound.playTick();
    setSlideIdx((prev) => (prev + dir + count) % count);
  };

  return (
    <>
      {/* =====================================================================
          1A. 20-SLIDE LIGHT-THEME / WHITE-STUDIO CAMPAIGN HERO
         ===================================================================== */}
      <section
        aria-label="LAYMON Drop 04 campaign gallery"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onPointerDown={(e) => {
          dragStartX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (dragStartX.current === null) return;
          const dx = e.clientX - dragStartX.current;
          dragStartX.current = null;
          if (Math.abs(dx) > 55) step(dx < 0 ? 1 : -1);
        }}
        className={`relative w-full h-[90svh] min-h-[600px] max-h-[960px] overflow-hidden select-none transition-colors duration-500 border-b border-border ${
          isLightSlide ? "bg-[#FAF9F6] text-[#111111]" : "bg-[#0b0b0d] text-white"
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0.25, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {active.layout === "portrait" ? (
              /* LIGHT WHITE-STUDIO EDITORIAL SPLIT: Zero face cropping, pure gallery air */
              <div className="w-full h-full max-w-[1520px] mx-auto px-3 sm:px-10 pt-4 sm:pt-8 pb-24 sm:pb-28 grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-6 lg:gap-12 items-center">
                {/* Left Minimal Editorial Lockup on Pure Light Ivory */}
                <div className="hidden lg:flex flex-col justify-between h-full py-10 pr-6">
                  <div className="flex items-center gap-4">
                    <span className="meta-label text-[#111111]/55">{active.index}</span>
                    <span className="h-px w-8 bg-[#111111]/20" />
                    <span className="meta-label text-[#111111]/55">MADE IN NEPAL</span>
                  </div>

                  <div>
                    <p className="meta-label text-[#111111]/55 mb-4">{active.eyebrow}</p>
                    <h1 className="font-semibold tracking-[-0.05em] leading-[0.92] text-[#111111] text-[clamp(3.2rem,6.2vw,6.2rem)]">
                      {active.headline}
                    </h1>
                    <p className="mt-4 serif-italic text-2xl text-[#111111]/70">
                      {active.subline}
                    </p>
                    <p className="mt-5 text-[13.5px] leading-relaxed text-[#111111]/65 max-w-sm">
                      {active.caption}
                    </p>

                    <div className="mt-8 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onExplore("shop-grid", active.targetCategory);
                        }}
                        className="h-11 px-8 bg-[#111111] text-white meta-label hover:opacity-85 transition-opacity inline-flex items-center gap-3"
                      >
                        {active.ctaLabel}
                        <ArrowRight size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onExplore("runway");
                        }}
                        className="h-11 px-6 border border-[#111111]/25 text-[#111111] hover:border-[#111111] meta-label transition-colors"
                      >
                        Runway
                      </button>
                    </div>
                  </div>

                  <span className="mono text-[10px] text-[#111111]/45">
                    {String(slideIdx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} — USE ← → OR TAP THUMBNAILS
                  </span>
                </div>

                {/* Right: Crisp Dual / Multi White-Studio Portrait Plates (Visible on Mobile & Desktop) */}
                <div
                  className={`relative h-full grid gap-2 sm:gap-4 min-h-0 ${
                    active.thirdImage
                      ? "grid-cols-2 grid-rows-2 sm:grid-cols-3 sm:grid-rows-1"
                      : active.secondaryImage
                        ? "grid-cols-2"
                        : "grid-cols-1"
                  }`}
                >
                  <div
                    className={`relative h-full overflow-hidden bg-[#f1efe9] shadow-[0_24px_60px_rgba(0,0,0,0.06)] ${
                      active.thirdImage ? "row-span-2 sm:row-span-1" : ""
                    }`}
                  >
                    <div
                      style={active.zoom ? { transform: `scale(${active.zoom})` } : undefined}
                      className="w-full h-full"
                    >
                      <EditorialImage
                        src={active.image}
                        alt={active.headline}
                        priority
                        objectPosition={active.objectPosition}
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                  </div>

                  {active.secondaryImage && (
                    <div className="relative h-full overflow-hidden bg-[#f1efe9] sm:translate-y-4">
                      <EditorialImage
                        src={active.secondaryImage}
                        alt={`${active.headline} look 2`}
                        priority
                        objectPosition="50% 16%"
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                  )}
                  {active.thirdImage && (
                    <div className="relative h-full overflow-hidden bg-[#f1efe9] sm:translate-y-8">
                      <EditorialImage
                        src={active.thirdImage}
                        alt={`${active.headline} look 3`}
                        priority
                        objectPosition="50% 16%"
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                  )}

                  {/* Mobile Full Editorial Overlay Spanning Across All Photos */}
                  <div
                    className="lg:hidden absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6 pb-5 pt-24 text-white flex flex-col items-start pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 0%, rgba(10,10,12,0.48) 46%, rgba(10,10,12,0.84) 100%)",
                    }}
                  >
                    <p className="meta-label text-[9px] text-white/80">{active.eyebrow}</p>
                    <h1 className="mt-1.5 text-[clamp(2rem,9.5vw,3.4rem)] font-semibold tracking-[-0.045em] leading-[0.95]">
                      {active.headline}
                    </h1>
                    <p className="mt-1.5 serif-italic text-[16px] text-white/85">
                      {active.subline}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        uiSound.playClick();
                        onExplore("shop-grid", active.targetCategory);
                      }}
                      className="pointer-events-auto mt-3.5 h-10 px-6 bg-white text-[#111111] meta-label text-[9.5px] inline-flex items-center gap-2.5 active:scale-95 transition-transform"
                    >
                      {active.ctaLabel}
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ) : active.layout === "split" && active.secondaryImage ? (
              <div className="grid grid-cols-2 w-full h-full">
                <div className="relative h-full overflow-hidden">
                  <EditorialImage
                    src={active.image}
                    alt={`${active.headline} left`}
                    priority
                    objectPosition="50% 18%"
                    wrapperClassName="w-full h-full"
                  />
                </div>
                <div className="relative h-full overflow-hidden border-l border-white/10">
                  <EditorialImage
                    src={active.secondaryImage}
                    alt={`${active.headline} right`}
                    priority
                    objectPosition="50% 20%"
                    wrapperClassName="w-full h-full"
                  />
                </div>
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.22) 50%, rgba(0,0,0,0.52) 100%)",
                  }}
                />
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
                  <h1 className="font-extrabold uppercase tracking-[-0.06em] leading-[0.88] text-white text-[clamp(3.2rem,10vw,9.5rem)] select-none drop-shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                    {active.headline}
                  </h1>
                  <p className="mt-3 meta-label text-white/85">{active.subline}</p>
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      onExplore("shop-grid", active.targetCategory);
                    }}
                    className="pointer-events-auto mt-7 h-11 px-8 border border-white bg-black/25 backdrop-blur-sm text-white meta-label hover:bg-white hover:text-[#111111] transition-colors inline-flex items-center gap-3"
                  >
                    {active.ctaLabel}
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {active.secondaryImage ? (
                  <div className="absolute inset-0 grid grid-cols-2 sm:grid-cols-[1fr_28%]">
                    <EditorialImage
                      src={active.image}
                      alt={active.headline}
                      priority
                      objectPosition={active.objectPosition}
                      wrapperClassName="w-full h-full"
                    />
                    <div className="relative h-full border-l border-white/20">
                      <EditorialImage
                        src={active.secondaryImage}
                        alt={`${active.headline} look 2`}
                        priority
                        objectPosition="50% 18%"
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                  </div>
                ) : (
                  <EditorialImage
                    src={active.image}
                    alt={active.headline}
                    priority
                    objectPosition={active.objectPosition}
                    wrapperClassName="w-full h-full"
                  />
                )}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.04) 45%, rgba(0,0,0,0.62) 100%)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-28 sm:bottom-32 z-20 px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div className="max-w-xl">
                    <p className="meta-label text-white/75 mb-3">{active.eyebrow}</p>
                    <h1 className="font-semibold tracking-[-0.04em] leading-[0.95] text-white text-[clamp(2.6rem,6.4vw,5.6rem)]">
                      {active.headline}
                    </h1>
                    <p className="mt-3 text-[13px] text-white/80 max-w-md font-light">
                      {active.caption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      onExplore(slideIdx === count - 1 ? "rack" : "shop-grid", active.targetCategory);
                    }}
                    className="self-start sm:self-end h-11 px-7 border border-white/85 bg-white text-[#111111] meta-label hover:bg-transparent hover:text-white transition-colors inline-flex items-center gap-3"
                  >
                    {active.ctaLabel}
                    <ArrowRight size={13} />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Interactive Control Bar + 20-Slide Thumbnail Strip */}
        <div
          className={`absolute bottom-0 inset-x-0 z-30 px-3 sm:px-8 pt-2.5 safe-pb border-t backdrop-blur-md flex items-center gap-2.5 sm:gap-5 ${
            isLightSlide
              ? "bg-[#FAF9F6]/92 border-black/8 text-[#111111]"
              : "bg-black/55 border-white/15 text-white"
          }`}
        >
          {/* Prev / Play / Next */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous hero slide"
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                isLightSlide
                  ? "border-black/15 hover:border-black"
                  : "border-white/25 hover:border-white"
              }`}
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                isLightSlide
                  ? "border-black/15 hover:border-black"
                  : "border-white/25 hover:border-white"
              }`}
            >
              {paused ? <Play size={11} /> : <Pause size={11} />}
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next hero slide"
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                isLightSlide
                  ? "border-black/15 hover:border-black"
                  : "border-white/25 hover:border-white"
              }`}
            >
              <ChevronRight size={13} />
            </button>
            <span className="mono text-[10px] pl-1.5 tabular-nums opacity-75">
              {String(slideIdx + 1).padStart(2, "0")}/{String(count).padStart(2, "0")}
            </span>
          </div>

          {/* Scrollable 20-Thumbnail Contact Strip */}
          <div
            ref={thumbRef}
            className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
          >
            {heroSlides.map((slide, idx) => {
              const isCurrent = idx === slideIdx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    setSlideIdx(idx);
                  }}
                  aria-label={`Slide ${idx + 1}: ${slide.headline}`}
                  className={`relative w-9 h-12 shrink-0 overflow-hidden transition-all ${
                    isCurrent
                      ? isLightSlide
                        ? "ring-2 ring-[#111111] scale-105 opacity-100"
                        : "ring-2 ring-white scale-105 opacity-100"
                      : "opacity-45 hover:opacity-85"
                  }`}
                >
                  <img
                    src={slide.image}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          1B. KINETIC "NEW [vertical photo strip] DROP" SCROLL INTERLUDE
         ===================================================================== */}
      <section
        ref={interludeRef}
        aria-label="New Drop Interlude"
        className="relative bg-background py-24 sm:py-36 overflow-hidden border-b border-border"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between mb-10 sm:mb-14">
            <span className="meta-label text-muted-foreground">01 / COLLECTION 04</span>
            <span className="meta-label text-muted-foreground">SCROLL TO REVEAL</span>
          </div>

          <div className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:gap-6 lg:gap-8">
            <motion.span
              {...(reduceMotion ? {} : { style: { x: newX } })}
              className="font-extrabold tracking-[-0.06em] leading-none text-foreground text-[clamp(2rem,6.4vw,6.2rem)] select-none"
            >
              NEW
            </motion.span>

            {/* Distortion-free widescreen aperture reveal (sliding shutter curtains — zero aspect stretching!) */}
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[540px] flex items-center justify-center overflow-hidden bg-secondary">
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  onExplore("runway");
                }}
                aria-label="Explore Drop 04 runway"
                className="relative w-full h-full overflow-hidden bg-secondary group"
              >
                <motion.div
                  {...(reduceMotion ? {} : { style: { scale: stripScaleImg } })}
                  className="w-full h-full will-change-transform"
                >
                  <EditorialImage
                    src={newDropApertureImage}
                    alt="LAYMON Drop 04 poolside studio campaign"
                    priority
                    objectPosition="50% 24%"
                    wrapperClassName="w-full h-full"
                  />
                </motion.div>

                {!reduceMotion && (
                  <>
                    <motion.div
                      aria-hidden="true"
                      style={{ x: leftShutterX }}
                      className="absolute inset-y-0 left-0 w-[33%] bg-background pointer-events-none z-10 will-change-transform"
                    />
                    <motion.div
                      aria-hidden="true"
                      style={{ x: rightShutterX }}
                      className="absolute inset-y-0 right-0 w-[33%] bg-background pointer-events-none z-10 will-change-transform"
                    />
                  </>
                )}

                <span className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 meta-label text-white bg-black/60 backdrop-blur-sm px-4 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  VIEW DROP 04 →
                </span>
              </button>
            </div>

            <motion.span
              {...(reduceMotion ? {} : { style: { x: dropX } })}
              className="font-light tracking-[-0.05em] leading-none text-muted-foreground/45 text-[clamp(2rem,6.4vw,6.2rem)] select-none"
            >
              DROP
            </motion.span>
          </div>
        </div>
      </section>
    </>
  );
}
