import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { npr, orbitAccessoryIds, productById, type Product, type Size } from "@/data/mockStore";
import { uiSound } from "@/lib/sound";

const ACCESSORY_SIZES: Size[] = ["S", "M", "L", "XL"];

type OrbitAccessoriesProps = {
  reduceMotion: boolean;
  onAddToBag: (productId: string, size: Size, originEl?: HTMLElement | null) => void;
};

export function OrbitAccessories({ reduceMotion, onAddToBag }: OrbitAccessoriesProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<Size>("M");
  const [isMobile, setIsMobile] = useState(false);
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const items = useMemo(
    () => orbitAccessoryIds.map(productById).filter((p): p is Product => !!p),
    [],
  );

  const count = items.length;
  const active = items[activeIdx] ?? items[0]!;

  const step = (dir: -1 | 1) => {
    uiSound.playTick();
    setActiveIdx((i) => (i + dir + count) % count);
  };

  return (
    <section
      id="orbit-accessories"
      aria-label="3D Floating Footwear and Accessories"
      className="relative bg-background py-24 sm:py-36 overflow-hidden border-b border-border"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        {/* Clean Minimal Header */}
        <div className="flex items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <p className="meta-label text-muted-foreground mb-2">05 / OBJECTS &amp; FOOTWEAR</p>
            <h2 className="text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.04em] leading-none">
              Studio <span className="serif-italic font-normal">Objects</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous object"
              className="w-9 h-9 rounded-full border border-border hover:border-foreground flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next object"
              className="w-9 h-9 rounded-full border border-border hover:border-foreground flex items-center justify-center transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Open Zero-Box 3D Elliptical Stage + Right Editorial Details */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-10 lg:gap-16 items-center">
          {/* LEFT: Pure-White Zero-Box Elliptical Arc Stage */}
          <div className="relative overflow-hidden">
            <div
              onPointerDown={(e) => {
                dragStartX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (dragStartX.current === null) return;
                const dx = e.clientX - dragStartX.current;
                dragStartX.current = null;
                if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
              }}
              className="relative h-[360px] sm:h-[450px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing overflow-hidden"
            >
              {/* Subtle Giant Background Watermark */}
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-x-0 text-center font-extrabold uppercase tracking-[-0.07em] text-[clamp(4.5rem,13vw,11rem)] leading-none text-foreground/[0.035]"
              >
                LAYMON
              </span>

              {/* Faint Subtle Elliptical Guide Track */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[86%] h-[160px] rounded-[100%] border border-foreground/[0.06] translate-y-12"
              />

              {items.map((item, idx) => {
                let diff = idx - activeIdx;
                if (diff > count / 2) diff -= count;
                if (diff < -count / 2) diff += count;

                const angle = (diff / count) * Math.PI * 2;
                const x = Math.sin(angle) * (isMobile ? 122 : 205);
                const y = (1 - Math.cos(angle)) * (isMobile ? -34 : -52) + 8;
                const depth = (Math.cos(angle) + 1) / 2; // 1 = front active, 0 = far back
                const scale = 0.42 + depth * 0.68;
                const opacity = diff === 0 ? 1 : 0.25 + depth * 0.55;
                const isFront = diff === 0;

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!isFront) {
                        uiSound.playTick();
                        setActiveIdx(idx);
                      }
                    }}
                    animate={{
                      x: reduceMotion ? (isFront ? 0 : diff * 180) : x,
                      y: reduceMotion ? 0 : y,
                      scale,
                      opacity,
                    }}
                    transition={{ type: "spring", stiffness: 210, damping: 26 }}
                    style={{ zIndex: Math.round(depth * 40) }}
                    aria-label={`Select ${item.shortName}`}
                    className={`absolute w-[220px] sm:w-[310px] h-[220px] sm:h-[310px] flex items-center justify-center focus-visible:outline-none ${
                      isFront ? "cursor-default" : "cursor-pointer"
                    }`}
                  >
                    {/* Soft Floating Floor Contact Shadow Only Under Active Front Piece */}
                    {isFront && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-[62%] h-5 rounded-full pointer-events-none"
                        style={{
                          background:
                            "radial-gradient(ellipse at center, rgba(17,17,17,0.16) 0%, transparent 72%)",
                        }}
                      />
                    )}

                    {/* True Transparent PNG Cutout — ZERO Container Box */}
                    <img
                      src={item.image}
                      alt={item.shortName}
                      draggable={false}
                      className="max-w-full max-h-full object-contain pointer-events-none select-none"
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Bottom-Left Tiny Variant Thumbnail Strip */}
            <div className="mt-8 flex items-center justify-center lg:justify-start gap-3 sm:gap-4">
              {items.map((item, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      uiSound.playTick();
                      setActiveIdx(idx);
                    }}
                    aria-label={`View ${item.shortName}`}
                    className={`w-12 h-12 sm:w-14 sm:h-14 pb-2 flex items-center justify-center border-b-2 transition-all ${
                      isSelected
                        ? "border-foreground opacity-100 scale-105"
                        : "border-transparent opacity-45 hover:opacity-80"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt=""
                      className="max-w-full max-h-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Clean Minimal Product Metadata & Solid Black ADD TO BAG */}
          <div className="flex flex-col max-w-sm">
            <span className="meta-label text-muted-foreground">
              {String(activeIdx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} — {active.badge}
            </span>
            <h3 className="mt-3 text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-foreground">
              {active.name}
            </h3>
            <p className="mt-2 mono text-base text-foreground">{npr(active.price)}</p>
            <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
              {active.description}
            </p>
            <p className="mt-2 mono text-[10px] text-muted-foreground">{active.fitNote}</p>

            {/* Size Pills */}
            <div className="mt-7">
              <span className="meta-label text-[9.5px] text-muted-foreground block mb-2.5">
                {active.fit === "One Size" ? "FIT / EDITION" : "SELECT SIZE"}
              </span>
              <div className="flex items-center gap-2">
                {active.fit === "One Size" ? (
                  <span className="px-4 h-9 inline-flex items-center border border-foreground mono text-[10px]">
                    ONE SIZE
                  </span>
                ) : (
                  ACCESSORY_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        uiSound.playTick();
                        setSelectedSize(sz);
                      }}
                      className={`w-10 h-10 mono text-[10px] border transition-colors ${
                        selectedSize === sz
                          ? "border-foreground bg-foreground text-background"
                          : "border-border hover:border-foreground"
                      }`}
                    >
                      {sz}
                    </button>
                  ))
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                uiSound.playClick();
                onAddToBag(active.id, active.fit === "One Size" ? "M" : selectedSize, e.currentTarget);
              }}
              className="mt-8 w-full h-12 bg-[#111111] dark:bg-foreground text-white dark:text-background meta-label text-[10px] hover:opacity-88 transition-opacity"
            >
              ADD TO BAG — {npr(active.price)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
