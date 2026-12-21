import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Plus, X } from "lucide-react";
import { prismShowcaseImages, spectrum333, type Size } from "@/data/mockStore";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";
import { uiSound } from "@/lib/sound";

export const Route = createFileRoute("/333")({
  head: () => ({
    meta: [{ title: "The 333 Color Lab — LAYMON®" }],
  }),
  component: ColorLab333Page,
});

const PACK_SIZES: Size[] = ["XS", "S", "M", "L", "XL"];

function ColorLab333Page() {
  const { addFullLook, fitPref } = useFlagship();
  const [activeShade, setActiveShade] = useState(spectrum333[2]!);
  const [pack, setPack] = useState<Array<{ id: string; color: string; hex: string; size: Size }>>([]);

  const toggleInPack = (shade: (typeof spectrum333)[number]) => {
    uiSound.playTick();
    setActiveShade(shade);
    setPack((cur) => {
      const exists = cur.find((x) => x.id === shade.id);
      if (exists) return cur.filter((x) => x.id !== shade.id);
      if (cur.length >= 3) return [...cur.slice(1), { id: shade.id, color: shade.color, hex: shade.hex, size: fitPref.recommendedSize }];
      return [...cur, { id: shade.id, color: shade.color, hex: shade.hex, size: fitPref.recommendedSize }];
    });
  };

  return (
    <PageShell>
      <section
        style={{
          backgroundColor: `${activeShade.hex}22`,
          transition: "background-color 0.55s ease",
        }}
        className="min-h-[calc(100svh-56px)] py-16 sm:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
          <header className="flex flex-wrap items-end justify-between gap-6 mb-14">
            <div>
              <p className="meta-label text-muted-foreground mb-2">LAYMON / 190 GSM COMBED COTTON</p>
              <h1 className="text-[clamp(2.8rem,6.4vw,5.8rem)] font-medium tracking-[-0.05em] leading-[0.94]">
                The <span className="serif-italic font-normal">“333”</span> Color Lab
              </h1>
              <p className="mt-3 text-[14px] text-muted-foreground max-w-md">
                Pick any three of our 16 daily pigments to build your NPR 999 studio pack.
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="meta-label text-[9px] text-muted-foreground block">ACTIVE PIGMENT</span>
              <p className="text-xl font-medium">{activeShade.color}</p>
              <p className="mono text-[10px] text-muted-foreground">{activeShade.vibeNote}</p>
            </div>
          </header>

          {/* Kinetic 16-Shade Spectrum Bar */}
          <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-16 gap-2 mb-14">
            {spectrum333.map((shade) => {
              const selected = pack.some((p) => p.id === shade.id);
              return (
                <button
                  key={shade.id}
                  type="button"
                  onMouseEnter={() => setActiveShade(shade)}
                  onClick={() => toggleInPack(shade)}
                  className={`group relative h-28 sm:h-36 flex flex-col justify-between p-2 transition-transform hover:-translate-y-1.5 border ${
                    selected ? "ring-2 ring-foreground border-foreground" : "border-black/10"
                  }`}
                  style={{ backgroundColor: shade.hex, color: shade.accentText }}
                >
                  <span className="self-end">
                    {selected ? <Check size={12} /> : <Plus size={12} className="opacity-50 group-hover:opacity-100" />}
                  </span>
                  <span className="mono text-[7.5px] leading-tight text-left uppercase break-words">
                    {shade.color}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive 3-Pack Builder */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 items-start">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="aspect-[4/5] overflow-hidden bg-background">
                <EditorialImage src={prismShowcaseImages.rainbow} alt="333 rainbow stack" wrapperClassName="w-full h-full" />
              </div>
              <div className="aspect-[4/5] overflow-hidden bg-background">
                <EditorialImage src={prismShowcaseImages.diagonal} alt="333 tee lineup" wrapperClassName="w-full h-full" />
              </div>
            </div>

            <div className="bg-background p-7 sm:p-10 shadow-xl border border-border">
              <div className="flex items-baseline justify-between pb-5 border-b border-border">
                <h2 className="text-2xl font-medium tracking-[-0.03em]">
                  Build Your <span className="serif-italic font-normal">3-Pack</span>
                </h2>
                <span className="mono text-sm">NPR 999</span>
              </div>

              <div className="my-6 space-y-3">
                {[0, 1, 2].map((slot) => {
                  const chosen = pack[slot];
                  return (
                    <div
                      key={slot}
                      className="p-3.5 border border-border flex items-center justify-between gap-3"
                    >
                      {chosen ? (
                        <>
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="w-9 h-9 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: chosen.hex }}
                            />
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium truncate">{chosen.color}</p>
                              <div className="flex gap-1 mt-1">
                                {PACK_SIZES.map((sz) => (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() =>
                                      setPack((cur) =>
                                        cur.map((x) => (x.id === chosen.id ? { ...x, size: sz } : x)),
                                      )
                                    }
                                    className={`w-6 h-5 mono text-[8px] ${
                                      chosen.size === sz
                                        ? "bg-foreground text-background"
                                        : "border border-border text-muted-foreground"
                                    }`}
                                  >
                                    {sz}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPack((cur) => cur.filter((x) => x.id !== chosen.id))}
                            aria-label="Remove shade"
                          >
                            <X size={14} className="text-muted-foreground hover:text-foreground" />
                          </button>
                        </>
                      ) : (
                        <span className="mono text-[10px] text-muted-foreground py-2">
                          SLOT 0{slot + 1} — TAP ANY COLOR ABOVE
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={pack.length === 0}
                onClick={(e) => {
                  addFullLook(
                    pack.map((x) => ({ productId: x.id, size: x.size })),
                    e.currentTarget,
                  );
                }}
                className="btn-obsidian w-full"
              >
                {pack.length === 3
                  ? "Add 3-Pack to Bag — NPR 999"
                  : `Add ${pack.length} Selected — NPR ${pack.length * 333}`}
              </button>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
