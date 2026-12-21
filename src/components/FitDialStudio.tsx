import { Check, Ruler, Sparkles } from "lucide-react";
import {
  cmToFeetInches,
  estimateSize,
  type FitPreference,
  type FitVibe,
} from "@/data/mockStore";
import { uiSound } from "@/lib/sound";

type FitDialStudioProps = {
  fitPref: FitPreference;
  onChangeFit: (next: FitPreference) => void;
};

export function FitDialStudio({ fitPref, onChangeFit }: FitDialStudioProps) {
  const { heightCm, weightKg, vibe, attached } = fitPref;
  const recommended = estimateSize(heightCm, weightKg, vibe) ?? "M";
  const inPinkZipperZone = weightKg >= 40 && weightKg <= 60;
  const isCropped = vibe === "Cropped Snug";
  const widthScale =
    recommended === "XS" || recommended === "S"
      ? 0.92
      : recommended === "M"
        ? 1
        : recommended === "L"
          ? 1.06
          : 1.12;

  const update = (partial: Partial<FitPreference>) => {
    const nh = partial.heightCm ?? heightCm;
    const nw = partial.weightKg ?? weightKg;
    const nv = partial.vibe ?? vibe;
    onChangeFit({
      heightCm: nh,
      weightKg: nw,
      vibe: nv,
      recommendedSize: estimateSize(nh, nw, nv) ?? "M",
      attached: partial.attached ?? attached,
    });
  };

  return (
    <section id="fit-studio" className="py-16 sm:py-24 px-4 sm:px-8 section-rule bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="eyebrow mb-2">12 / GENIUS HEIGHT &amp; WEIGHT FIT DIAL</span>
            <h2 className="display-font text-5xl sm:text-7xl font-bold tracking-[-0.03em] leading-[0.88]">
              SLIDE YOUR FIT.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-sm leading-relaxed">
            No more typing height and weight into checkout notes. Dial your exact build once and it
            attaches cleanly to your bag &amp; receipt.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 border border-border bg-card">
          {/* Sliders */}
          <div className="lg:col-span-7 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-border space-y-7">
            <div>
              <span className="mono text-[9px] text-muted-foreground block mb-2.5">
                01 // FIT VIBE
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(["Cropped Snug", "Boxy Oversized"] as FitVibe[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      uiSound.playDetent();
                      update({ vibe: opt });
                    }}
                    className={`py-3 px-4 border mono text-[10px] transition-colors ${
                      vibe === opt
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {opt.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-3">
                <label htmlFor="laymon-height" className="mono text-[9px] text-muted-foreground">
                  02 // HEIGHT (4&apos;10&quot; – 6&apos;3&quot;)
                </label>
                <span className="mono text-sm font-semibold">
                  {cmToFeetInches(heightCm)}{" "}
                  <span className="text-muted-foreground font-normal">/ {heightCm} CM</span>
                </span>
              </div>
              <input
                id="laymon-height"
                type="range"
                min={147}
                max={191}
                step={1}
                value={heightCm}
                onChange={(e) => update({ heightCm: Number(e.target.value) })}
                className="fit-slider"
              />
              <div className="flex justify-between mono text-[8px] text-muted-foreground mt-2">
                <span>4&apos;10&quot;</span>
                <span>5&apos;6&quot;</span>
                <span>6&apos;3&quot;</span>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-3">
                <label htmlFor="laymon-weight" className="mono text-[9px] text-muted-foreground">
                  03 // WEIGHT (40 – 95 KG)
                </label>
                <div className="flex items-center gap-2">
                  {inPinkZipperZone && (
                    <span className="mono text-[8px] px-2 py-0.5 bg-[#b8324a] text-white">
                      40–60KG PINK ZIPPER FIT
                    </span>
                  )}
                  <span className="mono text-sm font-semibold">{weightKg} KG</span>
                </div>
              </div>
              <input
                id="laymon-weight"
                type="range"
                min={40}
                max={95}
                step={1}
                value={weightKg}
                onChange={(e) => update({ weightKg: Number(e.target.value) })}
                className="fit-slider"
              />
              <div className="flex justify-between mono text-[8px] text-muted-foreground mt-2">
                <span>40 KG</span>
                <span>60 KG</span>
                <span>78 KG</span>
                <span>95 KG</span>
              </div>
            </div>
          </div>

          {/* Silhouette Preview + Auto-Attach Toggle */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-background gap-5">
            <div>
              <span className="eyebrow mb-3">
                <Ruler size={12} /> LIVE SILHOUETTE PREVIEW
              </span>

              <div className="relative h-44 border border-border bg-card flex items-center justify-center overflow-hidden">
                <svg
                  viewBox="0 0 160 140"
                  className="w-36 h-36 transition-transform duration-300"
                  style={{ transform: `scaleX(${widthScale})` }}
                >
                  {isCropped ? (
                    <>
                      <path
                        d="M46 24 L66 15 Q80 23 94 15 L114 24 L138 56 L122 66 L108 46 L108 82 L52 82 L52 46 L38 66 L22 56 Z"
                        className="fill-foreground/8 stroke-foreground"
                        strokeWidth="1.8"
                      />
                      <line
                        x1="50"
                        y1="82"
                        x2="110"
                        y2="82"
                        stroke="#b8324a"
                        strokeWidth="1.6"
                        strokeDasharray="4 3"
                      />
                    </>
                  ) : (
                    <>
                      <path
                        d="M40 22 L64 14 Q80 22 96 14 L120 22 L148 56 L132 68 L114 48 L114 114 L46 114 L46 48 L28 68 L12 56 Z"
                        className="fill-foreground/8 stroke-foreground"
                        strokeWidth="1.8"
                      />
                      <line
                        x1="46"
                        y1="104"
                        x2="114"
                        y2="104"
                        className="stroke-muted-foreground"
                        strokeDasharray="3 2"
                      />
                    </>
                  )}
                </svg>
                <span className="absolute top-2.5 left-3 mono text-[8px] text-muted-foreground">
                  {vibe}
                </span>
                <span className="absolute bottom-2.5 right-3 mono text-[8px] text-[#b8324a]">
                  SIZE {recommended}
                </span>
              </div>

              <div className="mt-4 p-4 border border-border bg-card flex items-center justify-between gap-4">
                <div>
                  <span className="mono text-[8px] text-muted-foreground block">
                    RECOMMENDED SIZE
                  </span>
                  <p className="text-xs font-medium mt-1">
                    {cmToFeetInches(heightCm)} • {weightKg} kg • {vibe}
                  </p>
                </div>
                <div className="w-14 h-14 bg-foreground text-background flex items-center justify-center display-font text-3xl font-extrabold shrink-0">
                  {recommended}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                uiSound.playSuccess();
                update({ attached: !attached });
              }}
              className={attached ? "btn-obsidian w-full" : "btn-ghost w-full"}
            >
              {attached ? (
                <>
                  <Check size={15} /> Attached to Bag &amp; Checkout
                </>
              ) : (
                <>
                  <Sparkles size={15} /> Attach Fit Profile to Bag
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
