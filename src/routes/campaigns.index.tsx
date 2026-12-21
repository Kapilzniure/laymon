import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { afterHoursFrames, boulevardFrames, rivieraFrames, whiteCubeFrames } from "@/data/mediaLibrary";
import { PageShell } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";

export const Route = createFileRoute("/campaigns/")({
  head: () => ({
    meta: [{ title: "Campaign Chapters — LAYMON®" }],
  }),
  component: CampaignsHubPage,
});

const CHAPTERS = [
  {
    slug: "riviera",
    num: "01",
    title: "Riviera",
    subtitle: "Sun-drenched coastal villa, pool terrace, golden lawn.",
    count: rivieraFrames.length,
    image: rivieraFrames[0]?.url ?? "/images2/Woman_turning_on_coastal_cliff_686cba08.jpg",
  },
  {
    slug: "boulevard",
    num: "02",
    title: "Boulevard",
    subtitle: "Paris, Milan & Seoul daylight streets, cafes, squads.",
    count: boulevardFrames.length,
    image: boulevardFrames[0]?.url ?? "/images2/Woman_walking_in_Milan_eb1542f1.jpg",
  },
  {
    slug: "white-cube",
    num: "03",
    title: "White Cube",
    subtitle: "Pure white cyclorama, warm peach glow, architectural sunbeams.",
    count: whiteCubeFrames.length,
    image: whiteCubeFrames[0]?.url ?? "/images2/Woman_posing_in_fashion_clothing_c9fef78d.jpg",
  },
  {
    slug: "after-hours",
    num: "04",
    title: "After Hours",
    subtitle: "Deliberate darkroom flash, velvet lounge, marble suite.",
    count: afterHoursFrames.length,
    image: afterHoursFrames[0]?.url ?? "/images2/Woman_sitting_in_velvet_armchair_f6d83297.jpg",
  },
] as const;

function CampaignsHubPage() {
  const [activeIdx, setActiveIdx] = useState(2);
  const [splitPct, setSplitPct] = useState(50);

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="mb-12 sm:mb-16">
          <p className="meta-label text-muted-foreground mb-2">LAYMON / CAMPAIGNS</p>
          <h1 className="text-[clamp(2.5rem,5.4vw,4.8rem)] font-medium tracking-[-0.04em] leading-none">
            Four <span className="serif-italic font-normal">Chapters</span>
          </h1>
          <p className="mt-3 text-[13.5px] text-muted-foreground max-w-md">
            Tap or hover any vertical strip to widen the chapter, then step inside its complete photo essay.
          </p>
        </div>

        {/* Expandable Vertical Accordion Strips */}
        <div className="flex flex-col lg:flex-row gap-3 h-auto lg:h-[620px]">
          {CHAPTERS.map((ch, idx) => {
            const expanded = activeIdx === idx;
            return (
              <div
                key={ch.slug}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className={`relative overflow-hidden cursor-pointer transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  expanded ? "h-[360px] lg:h-full lg:flex-[2.6]" : "h-[110px] lg:h-full lg:flex-[0.8]"
                }`}
              >
                <EditorialImage
                  src={ch.image}
                  alt={ch.title}
                  objectPosition="50% 20%"
                  wrapperClassName="w-full h-full"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.78) 100%)",
                  }}
                />
                <div className="absolute inset-0 p-6 flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between">
                    <span className="mono text-[10px] text-white/75">{ch.num}</span>
                    <span className="mono text-[9.5px] text-white/70">{ch.count} PLATES</span>
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em]">
                      {ch.title}
                    </h2>
                    {expanded && (
                      <>
                        <p className="mt-2 text-[13px] text-white/80 max-w-xs">{ch.subtitle}</p>
                        <Link
                          to="/campaigns/$chapter"
                          params={{ chapter: ch.slug }}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-5 h-10 px-6 bg-white text-[#111111] meta-label text-[9.5px] inline-flex items-center gap-2 hover:opacity-90"
                        >
                          Enter Chapter <ArrowRight size={12} />
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Daylight ↔ After-Hours Draggable Split Curtain Slider */}
        <div className="mt-28 pt-16 border-t border-border">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="meta-label text-muted-foreground mb-2">MOOD STUDY</p>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em]">
                Daylight <span className="serif-italic font-normal">vs</span> After-Hours
              </h2>
            </div>
            <span className="mono text-[10px] text-muted-foreground">DRAG SLIDER · {splitPct}%</span>
          </div>

          <div className="relative w-full aspect-[16/9] max-h-[600px] overflow-hidden bg-[#070709] select-none">
            {/* Underlying After-Hours Dark Layer */}
            <img
              src={afterHoursFrames[1]?.url ?? afterHoursFrames[0]?.url}
              alt="After Hours campaign"
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            {/* Clipped Daylight White Cube Layer */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              <img
                src={whiteCubeFrames[0]?.url}
                alt="Daylight White Cube campaign"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </div>

            {/* Vertical Divider Handle */}
            <div
              className="absolute inset-y-0 w-[2px] bg-white shadow-lg pointer-events-none"
              style={{ left: `${splitPct}%` }}
            >
              <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-[#111111] mono text-[9px] flex items-center justify-center shadow-xl">
                ↔
              </span>
            </div>

            <input
              type="range"
              min={5}
              max={95}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              aria-label="Compare daylight and after-hours campaign"
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
            />

            <span className="absolute top-4 left-4 px-3 py-1 bg-white/90 text-[#111111] meta-label text-[9px]">
              WHITE CUBE
            </span>
            <span className="absolute top-4 right-4 px-3 py-1 bg-black/80 text-white meta-label text-[9px]">
              AFTER HOURS
            </span>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
