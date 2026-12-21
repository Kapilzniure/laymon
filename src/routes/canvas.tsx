import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { canvasPool, type MediaCategory, type MoodColor } from "@/data/mediaLibrary";
import { PageShell } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/canvas")({
  head: () => ({
    meta: [{ title: "Infinite Moodboard Canvas — LAYMON®" }],
  }),
  component: CanvasPage,
});

const CAT_FILTERS: Array<{ label: string; value: "all" | MediaCategory }> = [
  { label: "All", value: "all" },
  { label: "Coastal", value: "coastal" },
  { label: "Boulevard", value: "boulevard" },
  { label: "White Studio", value: "whiteStudio" },
  { label: "After Hours", value: "afterHours" },
  { label: "BTS", value: "bts" },
  { label: "Macro", value: "macro" },
];

const MOOD_COLORS: Array<{ label: "All" | MoodColor; hex: string }> = [
  { label: "All", hex: "transparent" },
  { label: "Ivory", hex: "#f2eee6" },
  { label: "Blush", hex: "#e5a3b3" },
  { label: "Yellow", hex: "#ead487" },
  { label: "Sage", hex: "#7c907f" },
  { label: "Espresso", hex: "#5a3c2c" },
  { label: "Obsidian", hex: "#141417" },
];

function CanvasPage() {
  const [cat, setCat] = useState<"all" | MediaCategory>("all");
  const [mood, setMood] = useState<"All" | MoodColor>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; ox: number; oy: number; moved: boolean }>({
    active: false,
    sx: 0,
    sy: 0,
    ox: 0,
    oy: 0,
    moved: false,
  });

  const frames = useMemo(
    () =>
      canvasPool.filter((m) => {
        if (cat !== "all" && m.category !== cat) return false;
        if (mood !== "All" && m.moodColor !== mood) return false;
        return true;
      }),
    [cat, mood],
  );

  // Reset pan smoothly when filters change
  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [cat, mood]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % frames.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + frames.length) % frames.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, frames.length]);

  const activeFrame = lightboxIdx !== null ? frames[lightboxIdx] : null;

  return (
    <PageShell hideFooter>
      <section className="relative h-[calc(100svh-56px)] w-full overflow-hidden bg-background">
        {/* Top Subtle Title */}
        <div className="pointer-events-none fixed top-16 left-5 sm:left-8 right-5 sm:right-8 z-20 flex items-center justify-between pt-3">
          <div>
            <p className="meta-label text-[9px] text-muted-foreground">
              INFINITE MOODBOARD · {frames.length} PLATES
            </p>
            <h1 className="text-xl sm:text-2xl font-medium tracking-[-0.03em]">
              Spatial <span className="serif-italic font-normal">Universe</span>
            </h1>
          </div>
          <span className="hidden md:inline meta-label text-[9px] text-muted-foreground">
            DRAG OR SCROLL TO PAN · CLICK ANY PLATE
          </span>
        </div>

        {/* DESKTOP: Interactive Drag & Wheel 2D Spatial Canvas */}
        <div
          onPointerDown={(e) => {
            dragRef.current = {
              active: true,
              sx: e.clientX,
              sy: e.clientY,
              ox: pan.x,
              oy: pan.y,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.sx;
            const dy = e.clientY - dragRef.current.sy;
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragRef.current.moved = true;
            setPan({
              x: Math.max(-1800, Math.min(400, dragRef.current.ox + dx)),
              y: Math.max(-2400, Math.min(200, dragRef.current.oy + dy)),
            });
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onWheel={(e) => {
            setPan((p) => ({
              x: Math.max(-1800, Math.min(400, p.x - e.deltaX * 0.8)),
              y: Math.max(-2400, Math.min(200, p.y - e.deltaY * 0.8)),
            }));
          }}
          className="hidden md:block w-full h-full cursor-grab active:cursor-grabbing select-none overflow-hidden"
        >
          <div
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0)`,
              transition: dragRef.current.active ? "none" : "transform 0.25s cubic-bezier(0.22,1,0.36,1)",
            }}
            className="pt-28 pl-10 pr-24 pb-40 w-[2600px] columns-8 gap-8 space-y-8"
          >
            {frames.map((frame, idx) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => {
                  if (dragRef.current.moved) return;
                  uiSound.playClick();
                  setLightboxIdx(idx);
                }}
                className={`block w-full break-inside-avoid overflow-hidden bg-secondary hover:scale-[1.03] transition-transform duration-300 shadow-sm ${
                  idx % 3 === 0 ? "translate-y-4" : idx % 3 === 1 ? "-translate-y-2" : ""
                }`}
              >
                <div className={idx % 4 === 0 ? "aspect-[4/5]" : idx % 4 === 1 ? "aspect-[3/4]" : idx % 4 === 2 ? "aspect-square" : "aspect-[4/3]"}>
                  <EditorialImage
                    src={frame.url}
                    alt={frame.title}
                    loading="lazy"
                    objectPosition="50% 20%"
                    wrapperClassName="w-full h-full"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* MOBILE: Smooth Masonry Scroll Fallback */}
        <div className="md:hidden h-full overflow-y-auto px-4 pt-20 pb-36">
          <div className="columns-2 gap-3 space-y-3">
            {frames.slice(0, 60).map((frame, idx) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="block w-full break-inside-avoid overflow-hidden bg-secondary"
              >
                <EditorialImage
                  src={frame.url}
                  alt={frame.title}
                  loading="lazy"
                  objectPosition="50% 20%"
                  wrapperClassName="w-full aspect-[3/4]"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Floating Bottom Category & Mood Color Filter Dock */}
        <div
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
          className="fixed left-1/2 -translate-x-1/2 z-30 max-w-[94vw] px-3.5 py-2 rounded-full bg-background/92 backdrop-blur-xl border border-border shadow-xl flex items-center gap-2.5 overflow-x-auto no-scrollbar"
        >
          {CAT_FILTERS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => {
                uiSound.playTick();
                setCat(c.value);
              }}
              className={`meta-label text-[9px] whitespace-nowrap px-2.5 py-1 rounded-full transition-colors ${
                cat === c.value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}

          <span className="h-4 w-px bg-border shrink-0" />

          <div className="flex items-center gap-1.5 shrink-0">
            {MOOD_COLORS.map((mc) => (
              <button
                key={mc.label}
                type="button"
                onClick={() => {
                  uiSound.playTick();
                  setMood(mc.label);
                }}
                title={mc.label}
                aria-label={`Filter mood color ${mc.label}`}
                className={`w-4 h-4 rounded-full border transition-transform ${
                  mood === mc.label ? "ring-2 ring-foreground ring-offset-1 ring-offset-background scale-110" : "border-black/15"
                }`}
                style={
                  mc.label === "All"
                    ? { background: "conic-gradient(#f2eee6,#e5a3b3,#ead487,#7c907f,#5a3c2c,#141417)" }
                    : { backgroundColor: mc.hex }
                }
              />
            ))}
          </div>
        </div>

        {/* Lightbox */}
        {activeFrame && lightboxIdx !== null && (
          <div
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[96] bg-black/88 backdrop-blur-md text-white flex flex-col justify-between p-5 sm:p-10"
          >
            <div className="flex items-center justify-between">
              <span className="mono text-[10px] text-white/65">
                {String(lightboxIdx + 1).padStart(3, "0")} / {frames.length} · {activeFrame.category.toUpperCase()}
              </span>
              <button type="button" onClick={() => setLightboxIdx(null)} className="meta-label inline-flex items-center gap-1.5">
                CLOSE <X size={15} />
              </button>
            </div>

            <div onClick={(e) => e.stopPropagation()} className="flex-1 flex items-center justify-center gap-4 min-h-0 my-4">
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + frames.length) % frames.length)}
                className="w-10 h-10 rounded-full border border-white/25 hover:border-white flex items-center justify-center shrink-0"
              >
                <ChevronLeft size={16} />
              </button>
              <img
                src={activeFrame.url}
                alt={activeFrame.title}
                className="max-h-[70vh] max-w-[82vw] object-contain shadow-2xl"
              />
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % frames.length)}
                className="w-10 h-10 rounded-full border border-white/25 hover:border-white flex items-center justify-center shrink-0"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div onClick={(e) => e.stopPropagation()} className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm font-light text-white/85">{activeFrame.title}</p>
              <Link
                to="/product/$slug"
                params={{ slug: activeFrame.productId }}
                onClick={() => setLightboxIdx(null)}
                className="h-9 px-5 bg-white text-[#111111] meta-label text-[9.5px] inline-flex items-center"
              >
                View Related Piece →
              </Link>
            </div>
          </div>
        )}
      </section>
    </PageShell>
  );
}
