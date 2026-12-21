import { useState } from "react";
import { ChevronUp, Sparkles } from "lucide-react";
import { uiSound } from "@/lib/sound";

type FloatingDockProps = {
  visible: boolean;
  onNavigate: (id: string) => void;
  onOpenInsider: () => void;
};

const DOCK_ITEMS = [
  { label: "Runway", id: "runway" },
  { label: "Rack", id: "rack" },
  { label: "333", id: "prism-333" },
  { label: "Fit Dial", id: "fit-studio" },
];

export function FloatingDock({ visible, onNavigate, onOpenInsider }: FloatingDockProps) {
  const [expanded, setExpanded] = useState(false);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)]">
      {expanded && (
        <div className="mb-2 px-4 py-2.5 rounded-2xl border border-border bg-background/92 backdrop-blur-xl shadow-xl flex items-center justify-between gap-4 mono text-[9px]">
          <span className="inline-flex items-center gap-2">
            <span className="live-dot" />
            DROP 04 LIVE • KTM NEPAL
          </span>
          <button
            type="button"
            onClick={() => {
              uiSound.playClick();
              setExpanded(false);
              onOpenInsider();
            }}
            className="text-foreground font-semibold underline underline-offset-4 inline-flex items-center gap-1"
          >
            <Sparkles size={10} /> EARLY ACCESS
          </button>
        </div>
      )}

      <div className="flex items-center gap-1 px-2 py-1.5 rounded-full border border-border bg-background/88 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.16)]">
        {DOCK_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              uiSound.playClick();
              onNavigate(item.id);
            }}
            className="mono text-[9px] px-3 py-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors whitespace-nowrap"
          >
            {item.label}
          </button>
        ))}

        <span className="w-px h-4 bg-border mx-0.5" aria-hidden="true" />

        <button
          type="button"
          aria-expanded={expanded}
          aria-label="Toggle live drop status"
          onClick={() => {
            uiSound.playDetent();
            setExpanded(!expanded);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full mono text-[8.5px] bg-foreground text-background whitespace-nowrap"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#58c982]" />
          <span className="hidden sm:inline">DROP 04</span>
          <ChevronUp
            size={11}
            className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>
    </div>
  );
}
