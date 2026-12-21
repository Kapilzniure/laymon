import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { btsSplitMedia, journalCandidStrip } from "@/data/mockStore";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "@/components/EditorialImage";

type JournalEntry = (typeof journalCandidStrip)[number];

type EditorialJournalProps = {
  onNavigateRack: () => void;
};

export function EditorialJournal({ onNavigateRack }: EditorialJournalProps) {
  const [activeStory, setActiveStory] = useState<JournalEntry | null>(null);

  useEffect(() => {
    if (!activeStory) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveStory(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeStory]);

  return (
    <section
      id="journal"
      aria-label="From the Journal and Behind the Studio"
      className="bg-background py-24 sm:py-36 border-b border-border"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        {/* Top Editorial Lockup */}
        <div className="flex items-end justify-between gap-4 pb-6 border-b border-border mb-12 sm:mb-16">
          <div>
            <p className="meta-label text-muted-foreground mb-2">08 / EDITORIAL NOTES</p>
            <h2 className="text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.04em] leading-none">
              From the <span className="serif-italic font-normal">Journal</span>
            </h2>
          </div>
          <span className="meta-label text-muted-foreground hidden sm:inline">
            UNSCRIPTED • KATHMANDU &amp; ABROAD
          </span>
        </div>

        {/* 4-Column Unboxed Horizontal Candid Photo Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {journalCandidStrip.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => {
                uiSound.playClick();
                setActiveStory(entry);
              }}
              className="group text-left flex flex-col focus-visible:outline-none"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-secondary">
                <EditorialImage
                  src={entry.image}
                  alt={entry.title}
                  priority
                  objectPosition="50% 22%"
                  wrapperClassName="w-full h-full"
                  className="group-hover:scale-[1.04] transition-transform duration-700"
                />
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="meta-label text-[9px] text-muted-foreground">{entry.tag}</span>
                <span className="mono text-[9px] text-muted-foreground">{entry.readTime}</span>
              </div>
              <h3 className="mt-2 text-[15px] font-medium tracking-[-0.02em] text-foreground group-hover:underline underline-offset-4">
                {entry.title}
              </h3>
            </button>
          ))}
        </div>

        {/* Clean 50/50 Split Candid BTS Block ("A wardrobe. Your own way.") */}
        <div className="mt-28 sm:mt-36 pt-16 sm:pt-24 border-t border-border grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/4.6] w-full overflow-hidden bg-secondary">
            <EditorialImage
              src={btsSplitMedia.image}
              alt={btsSplitMedia.headline}
              priority
              objectPosition="50% 24%"
              wrapperClassName="w-full h-full"
            />
          </div>

          <div className="max-w-lg lg:pl-6">
            <p className="meta-label text-muted-foreground mb-4">{btsSplitMedia.eyebrow}</p>
            <h3 className="text-[clamp(2rem,4.2vw,3.6rem)] font-medium tracking-[-0.04em] leading-[1.02]">
              A wardrobe. <span className="serif-italic font-normal">Your own way.</span>
            </h3>
            <p className="mt-6 text-[14px] leading-relaxed text-muted-foreground">
              {btsSplitMedia.body}
            </p>
            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                onNavigateRack();
              }}
              className="mt-9 h-12 px-8 border border-foreground text-foreground hover:bg-foreground hover:text-background meta-label text-[10px] inline-flex items-center gap-3 transition-colors"
            >
              {btsSplitMedia.ctaLabel}
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Minimal Story Reader Modal */}
      {activeStory && (
        <div
          onClick={() => setActiveStory(null)}
          className="fixed inset-0 z-[95] bg-black/45 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.title}
            className="w-full max-w-[780px] bg-background text-foreground grid grid-cols-1 sm:grid-cols-2 overflow-hidden shadow-2xl"
          >
            <div className="aspect-[4/5] sm:aspect-auto bg-secondary">
              <EditorialImage
                src={activeStory.image}
                alt={activeStory.title}
                objectPosition="50% 22%"
                wrapperClassName="w-full h-full"
              />
            </div>
            <div className="p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="meta-label text-muted-foreground">{activeStory.tag}</span>
                  <button
                    type="button"
                    onClick={() => setActiveStory(null)}
                    aria-label="Close story"
                    className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground"
                  >
                    <X size={15} />
                  </button>
                </div>
                <h3 className="mt-5 text-2xl font-medium tracking-[-0.03em] leading-snug">
                  {activeStory.title}
                </h3>
                <p className="mt-4 text-[13.5px] leading-relaxed text-muted-foreground">
                  {activeStory.body}
                </p>
              </div>
              <p className="mt-8 meta-label text-[9px] text-muted-foreground pt-4 border-t border-border">
                LAYMON JOURNAL • MADE IN NEPAL
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
