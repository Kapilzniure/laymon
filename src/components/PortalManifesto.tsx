import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { portalManifestoMedia } from "@/data/mockStore";
import { EditorialImage } from "./EditorialImage";

export function PortalManifesto({ reduceMotion }: { reduceMotion: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const portalY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [-36, 36]);
  const portalScale = useTransform(scrollYProgress, [0, 0.5, 1], reduceMotion ? [1, 1, 1] : [1.08, 1, 1.08]);

  return (
    <section
      ref={ref}
      className="relative py-20 sm:py-32 px-4 sm:px-8 section-rule bg-background overflow-hidden"
    >
      {/* Part 1: BUILT [SQUARE PORTAL] DIFFERENT */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mono text-[9px] text-muted-foreground mb-8">
          <span>06 / BRAND MANIFESTO — PURE AURA</span>
          <span>KATHMANDU TO GLOBAL // 2026</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-6 lg:gap-8">
          <div className="text-center lg:text-right select-none">
            <span className="display-font font-extrabold tracking-[-0.04em] leading-[0.84] text-[clamp(4rem,10vw,9rem)] block">
              BUILT
            </span>
          </div>

          {/* Glowing Centered Square Portal Aperture with Parallax Inside */}
          <div className="relative mx-auto w-[270px] h-[270px] sm:w-[340px] sm:h-[340px] md:w-[390px] md:h-[390px] p-2 border border-border-strong bg-card shadow-[0_0_80px_rgba(184,50,74,0.14)]">
            <div className="w-full h-full overflow-hidden relative">
              <motion.div
                style={{ y: portalY, scale: portalScale }}
                className="w-full h-[120%] -mt-[10%] will-change-transform"
              >
                <EditorialImage
                  src={portalManifestoMedia.portalImage}
                  alt="LAYMON sunlit yacht editorial portal"
                  objectPosition="50% 25%"
                  wrapperClassName="w-full h-full"
                />
              </motion.div>
              <span className="absolute bottom-3 left-3 mono text-[8px] px-2 py-0.5 bg-white/90 text-[#111111]">
                PORTAL 04 // COASTAL
              </span>
            </div>
          </div>

          <div className="text-center lg:text-left select-none">
            <span className="display-font font-extrabold tracking-[-0.04em] leading-[0.84] text-[clamp(4rem,10vw,9rem)] block">
              DIFFERENT
            </span>
          </div>
        </div>
      </div>

      {/* Part 2: Stacked Kinetic Fading Background Typography + Foreground Manifesto */}
      <div className="relative mt-20 sm:mt-28 py-14 sm:py-20 text-center overflow-hidden border-y border-border">
        <div
          aria-hidden="true"
          className="flex flex-col items-center justify-center select-none pointer-events-none leading-[0.82] display-font font-extrabold text-[clamp(2.4rem,8vw,6.8rem)]"
        >
          <span className="opacity-[0.05]">2026 UNISEX FLAGSHIP • KATHMANDU TO GLOBAL</span>
          <span className="opacity-[0.11]">2026 UNISEX FLAGSHIP • KATHMANDU TO GLOBAL</span>
          <span className="opacity-[0.05]">2026 UNISEX FLAGSHIP • KATHMANDU TO GLOBAL</span>
        </div>

        <div className="relative z-10 -mt-20 sm:-mt-28 max-w-2xl mx-auto px-4">
          <span className="eyebrow justify-center mb-3">ESTD 2083/26 • MADE IN NEPAL</span>
          <h3 className="text-2xl sm:text-4xl font-semibold tracking-tight leading-snug">
            Heavyweight cotton cut with calm restraint, sunlit proportion, and unmistakable presence.
          </h3>
        </div>
      </div>
    </section>
  );
}
