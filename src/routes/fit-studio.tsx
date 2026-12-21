import { createFileRoute, Link } from "@tanstack/react-router";
import { cmToFeetInches, estimateSize, type FitVibe } from "@/data/mockStore";
import { macroFrames } from "@/data/mediaLibrary";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/fit-studio")({
  head: () => ({
    meta: [{ title: "Fit & Fabric Craft Lab — LAYMON®" }],
  }),
  component: FitStudioPage,
});

const SILHOUETTES = [
  { name: "Boxy Oversized", gsm: "420 GSM", note: "Wide dropped shoulder, cropped waist rib. Signature LAYMON fit." },
  { name: "Cropped Snug", gsm: "380–400 GSM", note: "Tailored 40–60kg silhouette hitting high above wide cargos." },
  { name: "Relaxed Drop", gsm: "190–220 GSM", note: "Breathable everyday drape across our 333 Cotton Tees." },
  { name: "Wide-Leg", gsm: "380–410 GSM", note: "Clean puddle hem built to carry chunky studio sneakers." },
];

function FitStudioPage() {
  const { fitPref, setFitPref } = useFlagship();

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <header className="mb-14 max-w-2xl">
          <p className="meta-label text-muted-foreground mb-2">LAYMON / FIT &amp; CRAFT LAB</p>
          <h1 className="text-[clamp(2.5rem,5.4vw,4.8rem)] font-medium tracking-[-0.04em] leading-none">
            Precision <span className="serif-italic font-normal">Fit Dial</span>
          </h1>
          <p className="mt-4 text-[14px] text-muted-foreground leading-relaxed">
            Dial in your height, weight, and silhouette vibe once—it automatically attaches to your bag and checkout receipt so you never guess sizes.
          </p>
        </header>

        {/* Full-Page Interactive Fit Dial */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center pb-20 border-b border-border">
          <div className="bg-[#F7F4EF] dark:bg-[#111115] p-8 sm:p-12 space-y-8">
            <div>
              <div className="flex justify-between mono text-xs mb-3">
                <span className="text-muted-foreground">HEIGHT</span>
                <span>{cmToFeetInches(fitPref.heightCm)} · {fitPref.heightCm} cm</span>
              </div>
              <input
                type="range"
                min={147}
                max={193}
                value={fitPref.heightCm}
                onChange={(e) => {
                  const heightCm = Number(e.target.value);
                  const recommendedSize = estimateSize(heightCm, fitPref.weightKg, fitPref.vibe) ?? "M";
                  setFitPref({ ...fitPref, heightCm, recommendedSize, attached: true });
                }}
                className="fit-slider"
              />
            </div>

            <div>
              <div className="flex justify-between mono text-xs mb-3">
                <span className="text-muted-foreground">WEIGHT</span>
                <span>{fitPref.weightKg} kg</span>
              </div>
              <input
                type="range"
                min={40}
                max={95}
                value={fitPref.weightKg}
                onChange={(e) => {
                  const weightKg = Number(e.target.value);
                  const recommendedSize = estimateSize(fitPref.heightCm, weightKg, fitPref.vibe) ?? "M";
                  setFitPref({ ...fitPref, weightKg, recommendedSize, attached: true });
                }}
                className="fit-slider"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(["Cropped Snug", "Boxy Oversized"] as FitVibe[]).map((vibe) => (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => {
                    uiSound.playTick();
                    const recommendedSize = estimateSize(fitPref.heightCm, fitPref.weightKg, vibe) ?? "M";
                    setFitPref({ ...fitPref, vibe, recommendedSize, attached: true });
                  }}
                  className={`h-11 mono text-[10px] border transition-colors ${
                    fitPref.vibe === vibe
                      ? "bg-foreground text-background border-foreground"
                      : "border-border hover:border-foreground"
                  }`}
                >
                  {vibe}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <span className="meta-label text-muted-foreground">RECOMMENDED LAYMON SIZE</span>
            <div className="flex items-baseline gap-6">
              <span className="font-extrabold text-[clamp(5rem,11vw,9.5rem)] leading-none tracking-[-0.06em]">
                {fitPref.recommendedSize}
              </span>
              <div>
                <p className="text-lg font-medium">{fitPref.vibe}</p>
                <p className="mono text-[10.5px] text-muted-foreground mt-1">
                  SYNCED TO BAG · {cmToFeetInches(fitPref.heightCm)} / {fitPref.weightKg} KG
                </p>
              </div>
            </div>

            <div className="pt-4 grid grid-cols-2 gap-4">
              {SILHOUETTES.map((s) => (
                <div key={s.name} className="p-4 border border-border">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="mono text-[9.5px] text-muted-foreground mt-0.5">{s.gsm}</p>
                  <p className="text-[12px] text-muted-foreground mt-2 leading-relaxed">{s.note}</p>
                </div>
              ))}
            </div>

            <Link to="/shop" className="btn-obsidian">
              Shop Your Size ({fitPref.recommendedSize}) →
            </Link>
          </div>
        </div>

        {/* Macro Craft Gallery */}
        <div className="mt-20">
          <div className="mb-10">
            <p className="meta-label text-muted-foreground mb-2">MATERIAL DETAIL</p>
            <h2 className="text-3xl font-medium tracking-[-0.03em]">
              Macro <span className="serif-italic font-normal">Craft</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {macroFrames.map((m) => (
              <div key={m.id} className="space-y-2">
                <div className="aspect-square overflow-hidden bg-secondary">
                  <EditorialImage src={m.url} alt={m.title} loading="lazy" wrapperClassName="w-full h-full" />
                </div>
                <p className="mono text-[8.5px] text-muted-foreground truncate">{m.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
