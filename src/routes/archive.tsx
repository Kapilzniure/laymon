import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Check, X } from "lucide-react";
import { afterHoursFrames, boulevardFrames, rivieraFrames, whiteCubeFrames } from "@/data/mediaLibrary";
import { PageShell } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/archive")({
  head: () => ({
    meta: [{ title: "Past Drops Vault — LAYMON® Archive" }],
  }),
  component: ArchivePage,
});

const VAULT_DROPS = [
  {
    num: "01",
    name: "First Boxy Run",
    season: "WINTER 2082",
    status: "SOLD OUT",
    spec: "380 GSM · 45 UNITS MADE",
    image: afterHoursFrames[0]?.url ?? "/images/Young_adult_wearing_dark_hoodie_eb15e1e5.jpg",
    gallery: afterHoursFrames.slice(0, 4),
    note: "Our debut embroidered boxy hoodie cut in Kathmandu—numbered inside the hem.",
  },
  {
    num: "02",
    name: "Concrete Heavy",
    season: "SPRING 2083",
    status: "LIMITED VAULT",
    spec: "400 GSM · WIDE SWEATPANTS",
    image: boulevardFrames[0]?.url ?? "/images/Young_adults_on_concrete_stairs_4f5a2b17.jpg",
    gallery: boulevardFrames.slice(0, 4),
    note: "Monolith ash, charcoal, and obsidian fleece uniforms engineered for heavy stacking.",
  },
  {
    num: "03",
    name: "333 Spectrum Launch",
    season: "SUMMER 2083",
    status: "RESTOCKING",
    spec: "190 GSM · 16 DAILY SHADES",
    image: rivieraFrames[0]?.url ?? "/images2/Folded_cotton_tees_rainbow_arran…_7bda468c.jpg",
    gallery: rivieraFrames.slice(0, 4),
    note: "Everyday Nepali combed cotton tees launched at NPR 333 across 16 pigments.",
  },
  {
    num: "04",
    name: "Sunlit Flagship",
    season: "CURRENT DROP",
    status: "LIVE NOW",
    spec: "420 GSM · EMBROIDERED & ATELIER",
    image: whiteCubeFrames[0]?.url ?? "/images2/Woman_posing_in_fashion_clothing_c9fef78d.jpg",
    gallery: whiteCubeFrames.slice(0, 4),
    note: "White-cube studio edition combining winter boxy fleece with tailored atelier pieces.",
  },
] as const;

function ArchivePage() {
  const [hoverDrop, setHoverDrop] = useState<{ img: string; x: number; y: number } | null>(null);
  const [activeVault, setActiveVault] = useState<(typeof VAULT_DROPS)[number] | null>(null);
  const [alertInput, setAlertInput] = useState("");
  const [alertSaved, setAlertSaved] = useState(false);

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <header className="mb-14">
          <p className="meta-label text-muted-foreground mb-2">LAYMON / VAULT INDEX</p>
          <h1 className="text-[clamp(2.5rem,5.4vw,4.8rem)] font-medium tracking-[-0.04em] leading-none">
            Drop <span className="serif-italic font-normal">Archive</span>
          </h1>
          <p className="mt-3 text-[13.5px] text-muted-foreground max-w-md">
            Hover any past release to preview its signature plate. Click to enter the vault or join a restock alert.
          </p>
        </header>

        <div className="divide-y divide-border border-y border-border">
          {VAULT_DROPS.map((drop) => (
            <button
              key={drop.num}
              type="button"
              onMouseMove={(e) => setHoverDrop({ img: drop.image, x: e.clientX, y: e.clientY })}
              onMouseLeave={() => setHoverDrop(null)}
              onClick={() => {
                uiSound.playClick();
                setAlertSaved(false);
                setActiveVault(drop);
              }}
              className="w-full py-7 sm:py-9 px-2 grid grid-cols-[44px_1fr_auto] sm:grid-cols-[70px_1.4fr_1fr_140px_40px] gap-4 items-center text-left hover:bg-secondary/45 transition-colors group"
            >
              <span className="mono text-xs text-muted-foreground">{drop.num}</span>
              <span className="text-xl sm:text-3xl font-medium tracking-[-0.03em]">{drop.name}</span>
              <span className="hidden sm:inline mono text-[10px] text-muted-foreground">{drop.spec}</span>
              <span className="mono text-[9.5px] px-2.5 py-1 border border-border justify-self-end sm:justify-self-start">
                {drop.status}
              </span>
              <ArrowUpRight size={16} className="hidden sm:block text-muted-foreground group-hover:text-foreground justify-self-end" />
            </button>
          ))}
        </div>

        {hoverDrop && (
          <div
            className="hidden lg:block fixed z-50 w-52 aspect-[3/4] pointer-events-none shadow-2xl overflow-hidden bg-secondary"
            style={{ left: hoverDrop.x + 24, top: Math.max(80, hoverDrop.y - 130) }}
          >
            <img src={hoverDrop.img} alt="" className="w-full h-full object-cover object-top" />
          </div>
        )}
      </section>

      {activeVault && (
        <div
          onClick={() => setActiveVault(null)}
          className="fixed inset-0 z-[95] bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-background p-7 sm:p-10 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="meta-label text-muted-foreground">
                  DROP {activeVault.num} · {activeVault.season}
                </p>
                <h2 className="text-3xl font-medium mt-1">{activeVault.name}</h2>
              </div>
              <button type="button" onClick={() => setActiveVault(null)} aria-label="Close vault">
                <X size={16} />
              </button>
            </div>

            <p className="text-[13.5px] text-muted-foreground mb-6">{activeVault.note}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {activeVault.gallery.map((g) => (
                <div key={g.id} className="aspect-[3/4] bg-secondary overflow-hidden">
                  <EditorialImage src={g.url} alt={g.title} objectPosition="50% 20%" wrapperClassName="w-full h-full" />
                </div>
              ))}
            </div>

            {alertSaved ? (
              <p className="inline-flex items-center gap-2 meta-label text-[#23864f]">
                <Check size={14} /> Restock alert saved locally for {alertInput}
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!alertInput.trim()) return;
                  try {
                    const prev = JSON.parse(localStorage.getItem("laymon-restock-alerts") || "[]");
                    localStorage.setItem(
                      "laymon-restock-alerts",
                      JSON.stringify([...prev, { drop: activeVault.num, contact: alertInput.trim() }]),
                    );
                  } catch {
                    // ignore
                  }
                  setAlertSaved(true);
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  required
                  value={alertInput}
                  onChange={(e) => setAlertInput(e.target.value)}
                  placeholder="Email or +977 WhatsApp for restock alert"
                  className="flex-1 h-11 px-4 border border-border bg-transparent text-[13px] outline-none focus:border-foreground"
                />
                <button type="submit" className="btn-obsidian shrink-0">
                  Notify Me
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
