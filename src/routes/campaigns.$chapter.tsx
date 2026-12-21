import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { afterHoursFrames, boulevardFrames, rivieraFrames, whiteCubeFrames } from "@/data/mediaLibrary";
import { PageShell } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";

const CHAPTER_CONFIG = {
  riviera: {
    num: "01",
    title: "Riviera",
    quote: "Warm salt air, washed mineral fleece, unhurried movement.",
    description: "Coastal cliffs, pool terraces, and bright stone balconies styled with sunlit 420 GSM hoodies and silk layers.",
    dark: false,
    frames: rivieraFrames,
    prev: "after-hours",
    next: "boulevard",
  },
  boulevard: {
    num: "02",
    title: "Boulevard",
    quote: "Between cafes, marble steps, and wide avenue light.",
    description: "Paris, Milan, and Seoul street energy photographed on bright concrete and daylight glass.",
    dark: false,
    frames: boulevardFrames,
    prev: "riviera",
    next: "white-cube",
  },
  "white-cube": {
    num: "03",
    title: "White Cube",
    quote: "Zero noise. Pure silhouette against open cyclorama light.",
    description: "Our signature light-theme studio chapter—crisp tailoring, blush tweed, and butter-cream winter fleece.",
    dark: false,
    frames: whiteCubeFrames,
    prev: "boulevard",
    next: "after-hours",
  },
  "after-hours": {
    num: "04",
    title: "After Hours",
    quote: "Hard flash, deep shadow, quiet attitude past midnight.",
    description: "Deliberate obsidian darkroom study across penthouse corridors, velvet lounges, and chrome car silhouettes.",
    dark: true,
    frames: afterHoursFrames,
    prev: "white-cube",
    next: "riviera",
  },
} as const;

type ChapterKey = keyof typeof CHAPTER_CONFIG;

export const Route = createFileRoute("/campaigns/$chapter")({
  head: () => ({
    meta: [{ title: "Campaign Chapter — LAYMON®" }],
  }),
  component: CampaignChapterPage,
});

function CampaignChapterPage() {
  const { chapter } = Route.useParams();
  const key = (chapter in CHAPTER_CONFIG ? chapter : "white-cube") as ChapterKey;
  const cfg = CHAPTER_CONFIG[key];

  return (
    <PageShell darkPage={cfg.dark}>
      <article className="max-w-[1440px] mx-auto px-5 sm:px-8 py-14 sm:py-24">
        <div className="flex items-center justify-between mb-12">
          <Link
            to="/campaigns"
            className={`meta-label inline-flex items-center gap-2 ${
              cfg.dark ? "text-white/60 hover:text-white" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ArrowLeft size={12} /> All Chapters
          </Link>
          <span className={`mono text-[10px] ${cfg.dark ? "text-white/50" : "text-muted-foreground"}`}>
            CHAPTER {cfg.num} / {cfg.frames.length} PLATES
          </span>
        </div>

        <header className="max-w-3xl mb-16">
          <h1 className="text-[clamp(2.8rem,7vw,6.4rem)] font-medium tracking-[-0.05em] leading-[0.94]">
            {cfg.title}
          </h1>
          <p className={`mt-5 serif-italic text-2xl sm:text-3xl ${cfg.dark ? "text-white/80" : "text-foreground/75"}`}>
            “{cfg.quote}”
          </p>
          <p className={`mt-4 text-[14px] leading-relaxed max-w-xl ${cfg.dark ? "text-white/60" : "text-muted-foreground"}`}>
            {cfg.description}
          </p>
        </header>

        {/* Asymmetric Multi-Speed Editorial Collage */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {cfg.frames.map((frame, i) => (
            <div
              key={frame.id}
              className={`${i % 5 === 0 ? "sm:col-span-2 aspect-[16/10]" : "aspect-[3/4]"} overflow-hidden relative group ${
                cfg.dark ? "bg-[#121216]" : "bg-secondary"
              }`}
            >
              <EditorialImage
                src={frame.url}
                alt={frame.title}
                loading="lazy"
                objectPosition="50% 18%"
                wrapperClassName="w-full h-full"
              />
              <Link
                to="/product/$slug"
                params={{ slug: frame.productId }}
                className="absolute bottom-3 left-3 px-3 py-1 bg-background/85 text-foreground backdrop-blur-sm mono text-[8.5px] opacity-0 group-hover:opacity-100 transition-opacity"
              >
                {String(i + 1).padStart(2, "0")} / SHOP PIECE →
              </Link>
            </div>
          ))}
        </div>

        {/* Prev / Next Chapter Navigation */}
        <div
          className={`mt-24 pt-10 border-t flex items-center justify-between ${
            cfg.dark ? "border-white/15" : "border-border"
          }`}
        >
          <Link
            to="/campaigns/$chapter"
            params={{ chapter: cfg.prev }}
            className="meta-label inline-flex items-center gap-2 hover:opacity-65"
          >
            <ArrowLeft size={13} /> {CHAPTER_CONFIG[cfg.prev].title}
          </Link>
          <Link
            to="/campaigns/$chapter"
            params={{ chapter: cfg.next }}
            className="meta-label inline-flex items-center gap-2 hover:opacity-65"
          >
            {CHAPTER_CONFIG[cfg.next].title} <ArrowRight size={13} />
          </Link>
        </div>
      </article>
    </PageShell>
  );
}
