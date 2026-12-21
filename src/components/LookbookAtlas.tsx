import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  afterHoursFrames,
  boulevardFrames,
  rivieraFrames,
  whiteCubeFrames,
  type MediaAsset,
} from "@/data/mediaLibrary";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

type WorldId = "after-hours" | "white-cube" | "riviera" | "boulevard";

const WORLDS: Array<{
  id: WorldId;
  num: string;
  label: string;
  headline: string;
  caption: string;
  route: string;
  routeLabel: string;
  frames: MediaAsset[];
}> = [
  {
    id: "after-hours",
    num: "01",
    label: "After Hours",
    headline: "Midnight Flash & Velvet",
    caption: "Direct 35mm flash, rooftop infinity satin, oxblood lounges, and backseat shadows.",
    route: "/after-hours",
    routeLabel: "Enter After Hours",
    frames: [
      {
        id: "ah-cur-1",
        path: "/images2/Woman_standing_by_rooftop_pool_9e76ab34.jpg",
        url: "/images2/Woman_standing_by_rooftop_pool_9e76ab34.jpg",
        folder: "images2",
        title: "Rooftop Infinity Satin",
        category: "afterHours",
        moodColor: "Obsidian",
        productId: "satin-halter-top",
      },
      {
        id: "ah-cur-2",
        path: "/images2/Woman_sitting_in_velvet_armchair_f6d83297.jpg",
        url: "/images2/Woman_sitting_in_velvet_armchair_f6d83297.jpg",
        folder: "images2",
        title: "Oxblood Velvet Lounge",
        category: "afterHours",
        moodColor: "Obsidian",
        productId: "off-shoulder-knit",
      },
      {
        id: "ah-cur-3",
        path: "/images2/Woman_turning_head_in_car_b804508a.jpg",
        url: "/images2/Woman_turning_head_in_car_b804508a.jpg",
        folder: "images2",
        title: "Backseat 35mm Flash",
        category: "afterHours",
        moodColor: "Obsidian",
        productId: "shield-sunglasses",
      },
      {
        id: "ah-cur-4",
        path: "/images2/Woman_tossing_hair_in_coat_cd16651d.jpg",
        url: "/images2/Woman_tossing_hair_in_coat_cd16651d.jpg",
        folder: "images2",
        title: "Monochrome Bustier Study",
        category: "afterHours",
        moodColor: "Obsidian",
        productId: "camel-wool-overcoat",
      },
      {
        id: "ah-cur-5",
        path: "/images2/Woman_posing_on_hotel_balcony_18f52bca.jpg",
        url: "/images2/Woman_posing_on_hotel_balcony_18f52bca.jpg",
        folder: "images2",
        title: "Parisian Balcony Dusk",
        category: "afterHours",
        moodColor: "Obsidian",
        productId: "satin-halter-top",
      },
      {
        id: "ah-cur-6",
        path: "/images2/Woman_resting_in_luxury_car_cd69d34c.jpg",
        url: "/images2/Woman_resting_in_luxury_car_cd69d34c.jpg",
        folder: "images2",
        title: "Wet Sedan Nocturne",
        category: "afterHours",
        moodColor: "Obsidian",
        productId: "studio-bomber-edition",
      },
      ...afterHoursFrames.slice(0, 4),
    ],
  },
  {
    id: "white-cube",
    num: "02",
    label: "White Studio",
    headline: "Cyclorama & Pure Form",
    caption: "Unobstructed daylight silhouettes, architectural plaster, and raw garment drape.",
    route: "/models",
    routeLabel: "Explore Full Cast",
    frames: whiteCubeFrames.slice(0, 8),
  },
  {
    id: "riviera",
    num: "03",
    label: "Riviera Coast",
    headline: "Salt Air & Soft Fleece",
    caption: "Sun-washed pastel hoodies, linen layering, and poolside editorial frames.",
    route: "/campaigns/$chapter",
    routeLabel: "Open Riviera Essay",
    frames: rivieraFrames.slice(0, 8),
  },
  {
    id: "boulevard",
    num: "04",
    label: "Boulevard Squad",
    headline: "City Walks & Collective",
    caption: "Unscripted street casts crossing avenues, cafes, galleries, and marble stairs.",
    route: "/canvas",
    routeLabel: "Open Infinite Canvas",
    frames: boulevardFrames.slice(0, 8),
  },
];

export function LookbookAtlas() {
  const [worldId, setWorldId] = useState<WorldId>("after-hours");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const activeWorld = useMemo(
    () => WORLDS.find((w) => w.id === worldId) ?? WORLDS[0]!,
    [worldId],
  );

  // Deduplicate frames by url so every plate in the grid is distinct
  const plates = useMemo(() => {
    const seen = new Set<string>();
    const out: MediaAsset[] = [];
    for (const f of activeWorld.frames) {
      if (seen.has(f.url)) continue;
      seen.add(f.url);
      out.push(f);
      if (out.length === 7) break;
    }
    return out;
  }, [activeWorld]);

  const activeLightbox = lightboxIdx !== null ? plates[lightboxIdx] : null;

  return (
    <section
      id="editorial-atlas"
      aria-label="LAYMON Editorial Worlds & Archive"
      className="relative py-24 sm:py-32 border-b border-border bg-background"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="meta-label text-muted-foreground mb-2.5">
              06 / VISUAL ATLAS · 240+ CAMPAIGN PLATES
            </p>
            <h2 className="text-[clamp(2rem,4.4vw,3.8rem)] font-medium tracking-[-0.04em] leading-[0.98]">
              Four <span className="serif-italic font-normal">Worlds.</span>
            </h2>
            <p className="mt-2.5 text-[12.5px] text-muted-foreground max-w-md">
              Browse our extended editorial shoots—more faces, more locations, and instant jumps into dedicated gallery rooms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {WORLDS.map((w) => {
              const active = w.id === worldId;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    setWorldId(w.id);
                    setLightboxIdx(null);
                  }}
                  className={`h-9 px-4 meta-label text-[9.5px] border transition-colors ${
                    active
                      ? "bg-foreground text-background border-foreground"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/40"
                  }`}
                >
                  <span className="mono mr-1.5 opacity-70">{w.num}</span>
                  {w.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Magazine Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeWorld.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4"
          >
            {/* Large Hero Plate */}
            {plates[0] && (
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setLightboxIdx(0);
                }}
                className="col-span-2 lg:col-span-5 relative group aspect-[4/5] lg:aspect-auto lg:h-[580px] overflow-hidden bg-secondary text-left"
              >
                <EditorialImage
                  src={plates[0].url}
                  alt={plates[0].title}
                  objectPosition="50% 20%"
                  wrapperClassName="w-full h-full"
                  className="group-hover:scale-[1.03] transition-transform duration-700"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(7,7,9,0.06) 0%, rgba(7,7,9,0.02) 55%, rgba(7,7,9,0.74) 100%)",
                  }}
                />
                <div className="absolute bottom-5 left-5 right-5 text-[#f4f2ec] flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#f4f2ec]/75">
                      {activeWorld.num} / {activeWorld.label}
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] mt-1">
                      {activeWorld.headline}
                    </h3>
                  </div>
                  <span className="w-9 h-9 rounded-full border border-[#f4f2ec]/40 flex items-center justify-center shrink-0 group-hover:bg-[#f4f2ec] group-hover:text-[#070709] transition-colors">
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </button>
            )}

            {/* Right Mosaic: 6 Distinct Editorial Frames */}
            <div className="col-span-2 lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {plates.slice(1, 7).map((plate, idx) => (
                <button
                  key={plate.id}
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    setLightboxIdx(idx + 1);
                  }}
                  className="relative group aspect-[3/4] lg:h-[282px] lg:aspect-auto overflow-hidden bg-secondary text-left"
                >
                  <EditorialImage
                    src={plate.url}
                    alt={plate.title}
                    loading="lazy"
                    objectPosition="50% 20%"
                    wrapperClassName="w-full h-full"
                    className="group-hover:scale-[1.04] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-[#070709]/0 group-hover:bg-[#070709]/28 transition-colors duration-300" />
                  <span className="absolute top-2.5 left-2.5 font-mono text-[9px] tracking-[0.14em] px-2 py-0.5 bg-[#070709]/55 text-[#f4f2ec] backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    {String(idx + 2).padStart(2, "0")}
                  </span>
                  <span className="absolute bottom-2.5 left-2.5 right-2.5 text-[11px] font-medium text-[#f4f2ec] truncate opacity-0 group-hover:opacity-100 transition-opacity">
                    {plate.title}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Caption & Dedicated Room CTAs */}
        <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
          <p className="text-[12.5px] text-muted-foreground max-w-lg">{activeWorld.caption}</p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/models"
              className="h-10 px-5 border border-border hover:border-foreground meta-label text-[9.5px] inline-flex items-center gap-2 transition-colors"
            >
              All 16+ Models <ArrowRight size={11} />
            </Link>
            <Link
              to="/after-hours"
              className="h-10 px-5 bg-[#070709] text-[#f4f2ec] dark:bg-[#f4f2ec] dark:text-[#070709] meta-label text-[9.5px] inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              After Hours Room <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      {/* Minimal Darkroom Lightbox */}
      <AnimatePresence>
        {activeLightbox && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[100] bg-[#070709]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute top-5 right-5 w-10 h-10 border border-[#f4f2ec]/25 text-[#f4f2ec] flex items-center justify-center hover:bg-[#f4f2ec] hover:text-[#070709] transition-colors"
            >
              <X size={16} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                uiSound.playTick();
                setLightboxIdx((lightboxIdx - 1 + plates.length) % plates.length);
              }}
              aria-label="Previous plate"
              className="absolute left-3 sm:left-6 w-10 h-10 border border-[#f4f2ec]/25 text-[#f4f2ec] flex items-center justify-center hover:bg-[#f4f2ec] hover:text-[#070709] transition-colors"
            >
              <ChevronLeft size={16} />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full max-h-[84svh] flex flex-col items-center gap-4"
            >
              <img
                src={activeLightbox.url}
                alt={activeLightbox.title}
                className="max-h-[74svh] w-auto max-w-full object-contain shadow-2xl"
              />
              <div className="w-full flex items-center justify-between text-[#f4f2ec] border-t border-[#f4f2ec]/15 pt-3">
                <div>
                  <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#f4f2ec]/60">
                    {activeWorld.label} · {String(lightboxIdx + 1).padStart(2, "0")} /{" "}
                    {String(plates.length).padStart(2, "0")}
                  </p>
                  <p className="text-sm font-medium mt-0.5">{activeLightbox.title}</p>
                </div>
                <Link
                  to="/after-hours"
                  onClick={() => setLightboxIdx(null)}
                  className="meta-label text-[9.5px] inline-flex items-center gap-1.5 text-[#f4f2ec] hover:opacity-70"
                >
                  Open Exhibition <ArrowRight size={11} />
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                uiSound.playTick();
                setLightboxIdx((lightboxIdx + 1) % plates.length);
              }}
              aria-label="Next plate"
              className="absolute right-3 sm:right-6 w-10 h-10 border border-[#f4f2ec]/25 text-[#f4f2ec] flex items-center justify-center hover:bg-[#f4f2ec] hover:text-[#070709] transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
