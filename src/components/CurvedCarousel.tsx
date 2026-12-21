import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { curvedCarouselFrames, productById, type Product } from "@/data/mockStore";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "@/components/EditorialImage";

type CurvedCarouselProps = {
  reduceMotion: boolean;
  onInspect: (product: Product) => void;
};

export function CurvedCarousel({ reduceMotion, onInspect }: CurvedCarouselProps) {
  const [activeIdx, setActiveIdx] = useState(2);
  const [isMobile, setIsMobile] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const frames = curvedCarouselFrames.slice(0, 7);
  const count = frames.length;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const step = (dir: -1 | 1) => {
    uiSound.playTick();
    setActiveIdx((i) => (i + dir + count) % count);
  };

  return (
    <section
      id="curved-carousel"
      aria-label="3D Concave Perspective Lookbook"
      className="relative bg-[#0B0B0E] text-[#F4F2EC] py-24 sm:py-36 overflow-hidden border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <div className="flex items-end justify-between gap-4 mb-12 sm:mb-16">
          <div>
            <p className="meta-label text-white/45 mb-2">07B / CAMPAIGN HORIZON</p>
            <h2 className="text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.04em] leading-none">
              The 2026 <span className="serif-italic font-normal">Archive</span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous campaign frame"
              className="w-9 h-9 rounded-full border border-white/20 hover:border-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next campaign frame"
              className="w-9 h-9 rounded-full border border-white/20 hover:border-white flex items-center justify-center transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* 3D Concave Perspective Arc Stage */}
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
          style={{ perspective: "1200px" }}
          className="relative h-[430px] sm:h-[520px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing"
        >
          {frames.map((frame, idx) => {
            let diff = idx - activeIdx;
            if (diff > count / 2) diff -= count;
            if (diff < -count / 2) diff += count;
            const abs = Math.abs(diff);
            if (abs > 2) return null;

            const isCenter = diff === 0;
            const x = diff * (isMobile ? 185 : 320);
            const rotateY = -diff * (isMobile ? 16 : 20);
            const z = -abs * (isMobile ? 65 : 90);
            const scale = isCenter ? 1 : abs === 1 ? 0.88 : 0.74;
            const opacity = isCenter ? 1 : abs === 1 ? 0.68 : 0.28;

            return (
              <motion.button
                key={frame.id}
                type="button"
                onClick={() => {
                  if (!isCenter) {
                    uiSound.playTick();
                    setActiveIdx(idx);
                    return;
                  }
                  const p = productById(frame.productId);
                  if (p) {
                    uiSound.playClick();
                    onInspect(p);
                  }
                }}
                animate={{
                  x: reduceMotion ? diff * 260 : x,
                  scale,
                  opacity,
                }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
                style={{
                  zIndex: 30 - abs * 8,
                  transformStyle: "preserve-3d",
                }}
                className="absolute w-[240px] sm:w-[305px] h-[355px] sm:h-[455px] text-left focus-visible:outline-none group"
              >
                <div
                  style={{
                    transform: reduceMotion
                      ? undefined
                      : `translateZ(${z}px) rotateY(${rotateY}deg)`,
                    transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="w-full h-full overflow-hidden relative bg-[#15151a] shadow-[0_30px_70px_rgba(0,0,0,0.55)]"
                >
                  <EditorialImage
                    src={frame.image}
                    alt={frame.title}
                    objectPosition="50% 22%"
                    wrapperClassName="w-full h-full"
                    className="group-hover:scale-[1.03] transition-transform duration-700"
                  />
                  {/* Show crisp caption ONLY on active center frame so side captions never clip */}
                  {isCenter && (
                    <div
                      className="absolute inset-x-0 bottom-0 p-5 pt-16"
                      style={{
                        background:
                          "linear-gradient(180deg, transparent 0%, rgba(6,6,8,0.84) 100%)",
                      }}
                    >
                      <p className="meta-label text-[9px] text-white/65">{frame.tag}</p>
                      <p className="mt-1 text-[14px] font-medium text-white">{frame.title}</p>
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
