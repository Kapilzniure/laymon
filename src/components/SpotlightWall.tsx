import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { spotlightWallItems } from "@/data/mockStore";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "@/components/EditorialImage";

type SpotlightWallProps = {
  onSelectChapter: (sectionId: string, category: string) => void;
};

export function SpotlightWall({ onSelectChapter }: SpotlightWallProps) {
  const [activeId, setActiveId] = useState(spotlightWallItems[0]!.id);
  const active = spotlightWallItems.find((i) => i.id === activeId) ?? spotlightWallItems[0]!;

  return (
    <section
      id="spotlight-wall"
      aria-label="LAYMON Spotlight Index"
      className="relative min-h-[88svh] bg-[#060608] text-[#F4F2EC] overflow-hidden flex flex-col justify-between py-20 sm:py-28 px-5 sm:px-8"
    >
      {/* Dynamic Full-Bleed Dark Editorial Photo Swapping on Hover */}
      <div className="absolute inset-0 pointer-events-none">
        {spotlightWallItems.map((item) => (
          <div
            key={item.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              item.id === active.id ? "opacity-45" : "opacity-0"
            }`}
          >
            <EditorialImage
              src={item.image}
              alt=""
              objectPosition="50% 24%"
              wrapperClassName="w-full h-full"
            />
          </div>
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 60% at 50% 45%, rgba(6,6,8,0.28) 0%, rgba(6,6,8,0.88) 76%, #060608 100%)",
          }}
        />
        <div className="spotlight-cone absolute inset-0" />
      </div>

      {/* Top Subtle Index */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex items-center justify-between">
        <span className="meta-label text-white/50">07 / AFTER-HOURS ARCHIVE</span>
        <span className="meta-label text-white/50 hidden sm:inline">{active.spec}</span>
      </div>

      {/* Giant Centered Stacked Typography */}
      <div className="relative z-10 max-w-[1280px] w-full mx-auto my-12 flex flex-col items-center text-center gap-2 sm:gap-4">
        {spotlightWallItems.map((item) => {
          const isCurrent = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => {
                uiSound.playTick();
                setActiveId(item.id);
              }}
              onFocus={() => setActiveId(item.id)}
              onClick={() => {
                uiSound.playClick();
                onSelectChapter(item.targetSection, item.category);
              }}
              className="group relative inline-flex items-center gap-4 py-1 focus-visible:outline-none"
            >
              <span
                className={`font-extrabold uppercase tracking-[-0.05em] leading-[0.94] text-[clamp(2rem,7.6vw,7.4rem)] transition-all duration-300 ${
                  isCurrent
                    ? "text-white scale-[1.02]"
                    : "text-white/25 hover:text-white/65"
                }`}
              >
                {item.label}
              </span>
              <ArrowUpRight
                size={22}
                className={`transition-all duration-300 ${
                  isCurrent ? "opacity-90 translate-x-0" : "opacity-0 -translate-x-2"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Bottom Caption */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex items-center justify-between border-t border-white/10 pt-5">
        <span className="meta-label text-white/45">HOVER CHAPTER TO PREVIEW</span>
        <span className="meta-label text-white/45">CLICK TO ENTER</span>
      </div>
    </section>
  );
}
