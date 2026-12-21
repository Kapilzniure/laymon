import { useState } from "react";
import { ArrowUpRight, Check, Plus, Sparkles } from "lucide-react";
import {
  npr,
  prismShowcaseImages,
  spectrum333,
  type Product,
  type Size,
  type SpectrumShade,
} from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "./EditorialImage";

const PRISM_SIZES: Size[] = ["S", "M", "L", "XL", "XXL"];

type ColorPrism333Props = {
  defaultSize: Size;
  onQuickAddMany: (items: Array<{ product: Product; size: Size }>) => void;
  onInspect: (p: Product) => void;
};

export function ColorPrism333({
  defaultSize,
  onQuickAddMany,
  onInspect,
}: ColorPrism333Props) {
  const { getProductById } = useLaymonStore();
  const [focused, setFocused] = useState<SpectrumShade>(spectrum333[2]!); // Butter Yellow sunlit default
  const [pickedIds, setPickedIds] = useState<string[]>([
    "tee333-butter-yellow",
    "tee333-rani-pink",
    "tee333-sage-green",
  ]);
  const [size, setSize] = useState<Size>(defaultSize === "XS" ? "S" : defaultSize);

  const toggleShade = (shade: SpectrumShade) => {
    setFocused(shade);
    uiSound.playDetent();
    setPickedIds((prev) =>
      prev.includes(shade.id) ? prev.filter((id) => id !== shade.id) : [...prev, shade.id],
    );
  };

  const handleAddMany = () => {
    const ids = pickedIds.length > 0 ? pickedIds : [focused.id];
    const bundle = ids
      .map(getProductById)
      .filter((p): p is Product => !!p)
      .map((product) => ({ product, size }));
    if (bundle.length > 0) {
      onQuickAddMany(bundle);
    }
  };

  const activeCount = pickedIds.length > 0 ? pickedIds.length : 1;

  return (
    <section
      id="prism-333"
      className="relative py-16 sm:py-24 px-4 sm:px-8 section-rule overflow-hidden bg-card"
    >
      {/* Dynamic pastel ambient wash driven by hovered/focused shade */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: `radial-gradient(680px circle at 50% 42%, ${focused.hex}42, transparent 68%)`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
          <div className="lg:col-span-7">
            <span className="eyebrow mb-2">11 / THE &ldquo;333&rdquo; INTERACTIVE COLOR-PRISM</span>
            <h2 className="display-font text-5xl sm:text-7xl font-bold tracking-[-0.03em] leading-[0.88]">
              16 SHADES. NPR 333.
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-3 max-w-lg leading-relaxed">
              LAYMON&apos;s iconic Nepali combed-cotton daily tee. Tap multiple colors below to
              build your custom color-locked stack in one click.
            </p>
          </div>

          {/* Real generated rainbow cotton tee visual preview */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="aspect-[16/10] border border-border overflow-hidden bg-background">
              <EditorialImage
                src={prismShowcaseImages.rainbow}
                alt="Folded 333 cotton tees in 16 shades"
                wrapperClassName="w-full h-full"
              />
            </div>
            <div className="aspect-[16/10] border border-border overflow-hidden bg-background">
              <EditorialImage
                src={prismShowcaseImages.diagonal}
                alt="Diagonal spectrum of LAYMON 333 cotton tees"
                wrapperClassName="w-full h-full"
              />
            </div>
          </div>
        </div>

        {/* 16-Shade Interactive Bar */}
        <div className="border border-border bg-background/85 backdrop-blur-md p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="inline-flex items-center gap-2.5">
              <span
                className="w-4 h-4 rounded-full border border-border"
                style={{ backgroundColor: focused.hex }}
              />
              <span className="mono text-[10px] font-semibold">
                {focused.color.toUpperCase()}
              </span>
              <span className="mono text-[9px] text-muted-foreground">— {focused.vibeNote}</span>
            </div>
            <span className="mono text-[9px] text-muted-foreground">
              {pickedIds.length} SELECTED FOR STACK
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-16 gap-2">
            {spectrum333.map((shade) => {
              const isPicked = pickedIds.includes(shade.id);
              return (
                <button
                  key={shade.id}
                  type="button"
                  onMouseEnter={() => setFocused(shade)}
                  onFocus={() => setFocused(shade)}
                  onClick={() => toggleShade(shade)}
                  aria-pressed={isPicked}
                  aria-label={`${isPicked ? "Deselect" : "Select"} 333 Tee ${shade.color}`}
                  style={{ backgroundColor: shade.hex, color: shade.accentText }}
                  className={`h-24 sm:h-32 p-2 flex flex-col justify-between border transition-all duration-200 ${
                    isPicked
                      ? "border-foreground ring-2 ring-foreground ring-offset-2 ring-offset-background -translate-y-1.5"
                      : "border-black/15 hover:-translate-y-1"
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-black/15 inline-flex items-center justify-center">
                    {isPicked ? <Check size={10} /> : <Plus size={9} />}
                  </span>
                  <span className="mono text-[7px] sm:text-[8px] font-semibold leading-tight text-left break-words">
                    {shade.color}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mono text-[9px] text-muted-foreground mr-1">SIZE:</span>
              {PRISM_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    setSize(s);
                  }}
                  className={`mono text-[10px] w-9 h-9 border transition-colors ${
                    size === s
                      ? "bg-foreground text-background border-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s}
                </button>
              ))}
              {pickedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPickedIds([])}
                  className="ml-2 mono text-[9px] text-muted-foreground hover:text-foreground underline underline-offset-4"
                >
                  CLEAR
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const p = getProductById(focused.id);
                  if (p) {
                    uiSound.playClick();
                    onInspect(p);
                  }
                }}
                className="btn-ghost min-h-[44px] px-4 text-[11px]"
              >
                Inspect {focused.color} <ArrowUpRight size={14} />
              </button>
              <button
                type="button"
                onClick={handleAddMany}
                className="btn-obsidian min-h-[44px] px-5"
              >
                <Sparkles size={14} /> Add {activeCount} {activeCount === 1 ? "Shade" : "Shades"} —{" "}
                <span className="mono text-[10px]">{npr(activeCount * 333)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
