import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { backstageFrames } from "@/data/mediaLibrary";
import { journalCandidStrip } from "@/data/mockStore";
import { PageShell } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";

export const Route = createFileRoute("/backstage")({
  head: () => ({
    meta: [{ title: "Backstage & 35mm Contact Sheet — LAYMON®" }],
  }),
  component: BackstagePage,
});

function BackstagePage() {
  const [story, setStory] = useState<(typeof journalCandidStrip)[number] | null>(null);
  const polaroids = backstageFrames.slice(0, 6);

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <header className="mb-14">
          <p className="meta-label text-muted-foreground mb-2">LAYMON / RAW UNFILTERED</p>
          <h1 className="text-[clamp(2.5rem,5.4vw,4.8rem)] font-medium tracking-[-0.04em] leading-none">
            Backstage <span className="serif-italic font-normal">Contact Sheet</span>
          </h1>
          <p className="mt-3 mono text-[10px] text-muted-foreground">
            KODAK PORTRA 400 // CONTAX T2 // UNSCRIPTED STUDIO ARCHIVE
          </p>
        </header>

        {/* Section A — 35mm Numbered Analog Film Contact Sheet */}
        <div className="bg-[#0e0e10] text-white/75 p-5 sm:p-8">
          <div className="flex items-center justify-between mono text-[9px] pb-4 border-b border-white/10 mb-6">
            <span>ROLL 04 // KATHMANDU → PARIS</span>
            <span>{backstageFrames.length} FRAMES</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {backstageFrames.map((f, idx) => (
              <div key={f.id} className="space-y-2">
                <div className="flex items-center justify-between mono text-[8.5px] text-amber-200/75">
                  <span>{String(idx + 1).padStart(2, "0")}A</span>
                  <span>PORTRA 400</span>
                </div>
                <div className="aspect-[4/5] overflow-hidden bg-black">
                  <EditorialImage src={f.url} alt={f.title} loading="lazy" objectPosition="50% 20%" wrapperClassName="w-full h-full" />
                </div>
                <p className="mono text-[8.5px] text-white/45 truncate">{f.title}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section B — Interactive Draggable Polaroid Pin-Wall */}
        <div className="mt-28 pt-16 border-t border-border">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="meta-label text-muted-foreground mb-2">PIN-WALL</p>
              <h2 className="text-3xl font-medium tracking-[-0.03em]">
                Drag the <span className="serif-italic font-normal">Polaroids</span>
              </h2>
            </div>
            <span className="hidden sm:inline mono text-[9.5px] text-muted-foreground">GRAB &amp; REARRANGE</span>
          </div>

          <div className="flex lg:grid lg:grid-cols-6 gap-4 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-4 lg:pb-0 -mx-5 px-5 lg:mx-0 lg:px-0">
            {polaroids.map((p, i) => (
              <motion.div
                key={p.id}
                drag
                dragMomentum={false}
                whileDrag={{ scale: 1.06, zIndex: 40 }}
                style={{ rotate: i % 2 === 0 ? -3 + i * 0.6 : 2.5 - i * 0.4 }}
                className="w-[62vw] sm:w-[220px] lg:w-auto shrink-0 snap-center bg-white p-2.5 pb-7 shadow-[0_14px_34px_rgba(0,0,0,0.12)] lg:cursor-grab lg:active:cursor-grabbing text-[#111111]"
              >
                <div className="aspect-[4/5] overflow-hidden bg-[#eee]">
                  <img src={p.url} alt={p.title} draggable={false} className="w-full h-full object-cover object-top pointer-events-none" />
                </div>
                <p className="mt-2 mono text-[8px] text-black/60 truncate">
                  #{String(i + 1).padStart(2, "0")} {p.title}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Section C — Journal Stories */}
        <div className="mt-28 pt-16 border-t border-border">
          <h2 className="text-3xl font-medium tracking-[-0.03em] mb-10">
            Studio <span className="serif-italic font-normal">Stories</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {journalCandidStrip.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setStory(entry)}
                className="text-left group"
              >
                <div className="aspect-[4/5] overflow-hidden bg-secondary">
                  <EditorialImage src={entry.image} alt={entry.title} objectPosition="50% 20%" wrapperClassName="w-full h-full" />
                </div>
                <p className="mt-3 meta-label text-[9px] text-muted-foreground">{entry.tag}</p>
                <h3 className="mt-1 text-[15px] font-medium group-hover:underline">{entry.title}</h3>
              </button>
            ))}
          </div>
        </div>
      </section>

      {story && (
        <div onClick={() => setStory(null)} className="fixed inset-0 z-[95] bg-black/50 backdrop-blur-md flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-w-2xl w-full bg-background grid grid-cols-1 sm:grid-cols-2 overflow-hidden shadow-2xl">
            <img src={story.image} alt={story.title} className="w-full h-full object-cover object-top" />
            <div className="p-7 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center">
                  <span className="meta-label text-muted-foreground">{story.tag}</span>
                  <button type="button" onClick={() => setStory(null)}><X size={15} /></button>
                </div>
                <h3 className="mt-4 text-2xl font-medium">{story.title}</h3>
                <p className="mt-4 text-[13.5px] leading-relaxed text-muted-foreground">{story.body}</p>
              </div>
              <span className="mt-8 mono text-[9px] text-muted-foreground">LAYMON JOURNAL</span>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
