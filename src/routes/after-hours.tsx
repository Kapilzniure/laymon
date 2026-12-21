import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { npr, productById } from "@/data/mockStore";
import { afterHoursFrames } from "@/data/mediaLibrary";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/after-hours")({
  head: () => ({
    meta: [
      { title: "After Hours — Nocturne Exhibition — LAYMON®" },
      {
        name: "description",
        content:
          "LAYMON After Hours: direct 35mm night flash portraits, velvet lounges, rooftop satin, and Milan midnight tailoring.",
      },
    ],
  }),
  component: AfterHoursExhibitionPage,
});

type ExhibitionPlate = {
  id: string;
  num: string;
  title: string;
  timeStamp: string;
  note: string;
  image: string;
  productId: string;
  objectPosition?: string;
};

const SIGNATURE_PLATES: ExhibitionPlate[] = [
  {
    id: "noct-01",
    num: "01",
    title: "Rooftop Infinity Satin",
    timeStamp: "23:48 KTM",
    note: "Open-back metallic halter overlooking the midnight skyline.",
    image: "/images2/Woman_standing_by_rooftop_pool_9e76ab34.jpg",
    productId: "satin-halter-top",
    objectPosition: "50% 20%",
  },
  {
    id: "noct-02",
    num: "02",
    title: "Oxblood Velvet Lounge",
    timeStamp: "00:36 KTM",
    note: "Off-shoulder rib knit paired with knee-high black leather boots.",
    image: "/images2/Woman_sitting_in_velvet_armchair_f6d83297.jpg",
    productId: "off-shoulder-knit",
    objectPosition: "50% 18%",
  },
  {
    id: "noct-03",
    num: "03",
    title: "Monochrome Bustier Study",
    timeStamp: "01:08 KTM",
    note: "Wind-whipped silhouette with dropped heavyweight wool overcoat.",
    image: "/images2/Woman_tossing_hair_in_coat_cd16651d.jpg",
    productId: "camel-wool-overcoat",
    objectPosition: "52% 18%",
  },
  {
    id: "noct-04",
    num: "04",
    title: "Backseat Shimmer Flash",
    timeStamp: "01:42 KTM",
    note: "Direct 35mm flash across wet sedan glass and micro-shield frames.",
    image: "/images2/Woman_turning_head_in_car_b804508a.jpg",
    productId: "shield-sunglasses",
    objectPosition: "48% 28%",
  },
  {
    id: "noct-05",
    num: "05",
    title: "Parisian Balcony Dusk",
    timeStamp: "02:14 KTM",
    note: "Slate satin open-back tailoring framed against ironwork and city glow.",
    image: "/images2/Woman_posing_on_hotel_balcony_18f52bca.jpg",
    productId: "satin-halter-top",
    objectPosition: "42% 20%",
  },
  {
    id: "noct-06",
    num: "06",
    title: "Milan Oxblood Trench",
    timeStamp: "02:39 KTM",
    note: "Belted leather trench striding under rain-slick stone arcades.",
    image: "/images2/Woman_walking_in_Milan_eb1542f1.jpg",
    productId: "leather-moto-jacket",
    objectPosition: "50% 18%",
  },
  {
    id: "noct-07",
    num: "07",
    title: "Wet Sedan Nocturne",
    timeStamp: "03:05 KTM",
    note: "Deep plum lips, faux obsidian fur, and soft cabin amber.",
    image: "/images2/Woman_resting_in_luxury_car_cd69d34c.jpg",
    productId: "studio-bomber-edition",
    objectPosition: "48% 28%",
  },
  {
    id: "noct-08",
    num: "08",
    title: "Overhead Beam Finale",
    timeStamp: "03:41 KTM",
    note: "Mini black knit dress under a sweeping charcoal wool trench.",
    image: "/images2/Woman_in_charcoal_trench_coat_23d1f6e8.jpg",
    productId: "blazer-mini-dress",
    objectPosition: "52% 18%",
  },
  {
    id: "noct-09",
    num: "09",
    title: "Backstage Vanity Corset",
    timeStamp: "04:02 KTM",
    note: "Warm dressing-room bulbs reflecting off raw-hem denim corset halter.",
    image: "/images2/Woman_applying_lip_gloss_459afb3b.jpg",
    productId: "black-layered-crop",
    objectPosition: "50% 20%",
  },
  {
    id: "noct-10",
    num: "10",
    title: "Shield Flash Portrait",
    timeStamp: "04:28 KTM",
    note: "Silver wrap-around eyewear catching raw strobe against pitch obsidian.",
    image: "/images2/Woman_wearing_sunglasses_and_jacket_c486215d.jpg",
    productId: "shield-sunglasses",
    objectPosition: "50% 20%",
  },
];

function AfterHoursExhibitionPage() {
  const { addSingle, inspectProduct } = useFlagship();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const plates = useMemo<ExhibitionPlate[]>(() => {
    const seen = new Set(SIGNATURE_PLATES.map((p) => p.image));
    const extras: ExhibitionPlate[] = [];
    let num = SIGNATURE_PLATES.length + 1;
    for (const f of afterHoursFrames) {
      if (seen.has(f.url)) continue;
      seen.add(f.url);
      extras.push({
        id: f.id,
        num: String(num++).padStart(2, "0"),
        title: f.title,
        timeStamp: "AFTER HRS",
        note: "From the unfiltered LAYMON After Hours 35mm darkroom roll.",
        image: f.url,
        productId: f.productId,
        objectPosition: "50% 20%",
      });
      if (extras.length >= 10) break;
    }
    return [...SIGNATURE_PLATES, ...extras];
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % plates.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + plates.length) % plates.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, plates.length]);

  const activePlate = lightboxIdx !== null ? plates[lightboxIdx] : null;
  const activeProduct = activePlate ? productById(activePlate.productId) : null;

  return (
    <PageShell>
      <div className="bg-[#070709] text-[#f4f2ec] min-h-screen">
        {/* Dramatic Nocturne Opening */}
        <section className="relative overflow-hidden border-b border-[#f4f2ec]/10">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-20 sm:pt-28 pb-14 sm:pb-20">
            <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] tracking-[0.2em] uppercase text-[#f4f2ec]/60 mb-10">
              <span>EXHIBITION 04 / DARKROOM ARCHIVE</span>
              <span>{plates.length} PLATES · 35MM DIRECT FLASH</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-end">
              <div>
                <h1 className="leading-[0.84] tracking-[-0.055em]">
                  <span className="block font-extrabold uppercase text-[clamp(3.2rem,9.2vw,7.8rem)]">
                    After
                  </span>
                  <span className="serif-italic block lowercase font-normal text-[clamp(3rem,8.4vw,7rem)] text-[#d7cab3] -mt-2 sm:-mt-4">
                    hours
                  </span>
                </h1>
                <p className="mt-6 text-[13.5px] text-[#f4f2ec]/70 max-w-md leading-relaxed">
                  Unfiltered midnight portraits captured across Kathmandu rooftops, oxblood lounges, rain-soaked Milan arcades, and backstage mirrors.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    to="/models"
                    className="h-10 px-6 bg-[#f4f2ec] text-[#070709] meta-label text-[9.5px] font-semibold inline-flex items-center gap-2 hover:bg-[#d7cab3] transition-colors"
                  >
                    All 16+ Cast <ArrowRight size={12} />
                  </Link>
                  <Link
                    to="/runway"
                    className="h-10 px-5 border border-[#f4f2ec]/28 text-[#f4f2ec] meta-label text-[9.5px] inline-flex items-center gap-2 hover:bg-[#f4f2ec]/10 transition-colors"
                  >
                    Interactive Runway <ArrowUpRight size={12} />
                  </Link>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setLightboxIdx(0);
                }}
                className="relative group aspect-[4/5] w-full max-w-md lg:ml-auto overflow-hidden border border-[#f4f2ec]/14"
              >
                <EditorialImage
                  src={plates[0]!.image}
                  alt={plates[0]!.title}
                  priority
                  objectPosition="50% 20%"
                  wrapperClassName="w-full h-full bg-[#111115]"
                  className="group-hover:scale-[1.03] transition-transform duration-700"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 0%, rgba(7,7,9,0.82) 100%)",
                  }}
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] uppercase">
                  <span>{plates[0]!.num} / {plates[0]!.title}</span>
                  <span className="text-[#f4f2ec]/65">{plates[0]!.timeStamp}</span>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* Alternating Editorial Plates */}
        <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {plates.slice(1).map((plate, i) => {
              const paired = productById(plate.productId);
              const isFeatureSpan = i === 0 || i === 5 || i === 10;
              return (
                <article
                  key={plate.id}
                  className={`group flex flex-col ${
                    isFeatureSpan ? "md:col-span-2 lg:col-span-2" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      setLightboxIdx(i + 1);
                    }}
                    className={`relative w-full overflow-hidden border border-[#f4f2ec]/12 bg-[#111115] ${
                      isFeatureSpan ? "aspect-[16/11] lg:h-[540px] lg:aspect-auto" : "aspect-[3/4] lg:h-[540px] lg:aspect-auto"
                    }`}
                  >
                    <EditorialImage
                      src={plate.image}
                      alt={plate.title}
                      loading="lazy"
                      objectPosition={plate.objectPosition ?? "50% 20%"}
                      wrapperClassName="w-full h-full bg-[#111115]"
                      className="group-hover:scale-[1.03] transition-transform duration-700"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(7,7,9,0.2) 0%, transparent 38%, rgba(7,7,9,0.72) 100%)",
                      }}
                    />
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#f4f2ec]/80">
                      <span>{plate.num}</span>
                      <span>{plate.timeStamp}</span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 text-left">
                      <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.025em] text-[#f4f2ec]">
                        {plate.title}
                      </h2>
                      <p className="text-[12px] text-[#f4f2ec]/70 mt-1 line-clamp-1">
                        {plate.note}
                      </p>
                    </div>
                  </button>

                  {paired && (
                    <div className="mt-3 flex items-center justify-between gap-3 border-b border-[#f4f2ec]/10 pb-3">
                      <button
                        type="button"
                        onClick={() => inspectProduct(paired)}
                        className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-75 transition-opacity"
                      >
                        <img
                          src={paired.image}
                          alt={paired.shortName}
                          className="w-8 h-10 object-contain bg-[#f4f2ec]/90 p-0.5 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[12px] font-medium truncate">{paired.shortName}</p>
                          <p className="font-mono text-[9.5px] text-[#f4f2ec]/55">
                            {npr(paired.price)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          uiSound.playClick();
                          addSingle(paired.id, "M", e.currentTarget);
                        }}
                        className="meta-label text-[9px] text-[#f4f2ec]/85 hover:text-[#f4f2ec] shrink-0"
                      >
                        Add M +
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* Darkroom Keyboard Lightbox */}
      <AnimatePresence>
        {activePlate && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[100] bg-[#050507]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close exhibition lightbox"
              className="absolute top-5 right-5 w-10 h-10 border border-[#f4f2ec]/25 text-[#f4f2ec] flex items-center justify-center hover:bg-[#f4f2ec] hover:text-[#070709]"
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
              className="absolute left-3 sm:left-6 w-10 h-10 border border-[#f4f2ec]/25 text-[#f4f2ec] flex items-center justify-center hover:bg-[#f4f2ec] hover:text-[#070709]"
            >
              <ChevronLeft size={16} />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full flex flex-col items-center gap-4"
            >
              <img
                src={activePlate.image}
                alt={activePlate.title}
                className="max-h-[72svh] w-auto max-w-full object-contain"
              />
              <div className="w-full flex flex-wrap items-center justify-between gap-4 text-[#f4f2ec] border-t border-[#f4f2ec]/15 pt-3">
                <div>
                  <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#f4f2ec]/60">
                    PLATE {activePlate.num} / {plates.length} · {activePlate.timeStamp}
                  </p>
                  <p className="text-sm font-medium mt-0.5">{activePlate.title}</p>
                </div>
                {activeProduct && (
                  <button
                    type="button"
                    onClick={(e) => {
                      uiSound.playClick();
                      addSingle(activeProduct.id, "M", e.currentTarget);
                    }}
                    className="h-9 px-5 bg-[#f4f2ec] text-[#070709] meta-label text-[9.5px] hover:bg-[#d7cab3] transition-colors"
                  >
                    Add {activeProduct.shortName} ({npr(activeProduct.price)})
                  </button>
                )}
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
              className="absolute right-3 sm:right-6 w-10 h-10 border border-[#f4f2ec]/25 text-[#f4f2ec] flex items-center justify-center hover:bg-[#f4f2ec] hover:text-[#070709]"
            >
              <ChevronRight size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
