import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import {
  npr,
  productById,
  radialOrbitLooks,
  swatchesFor,
  type Product,
  type Size,
} from "@/data/mockStore";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "./EditorialImage";

const SHEET_SIZES: Size[] = ["S", "M", "L", "XL"];

type RadialOrbitBundleProps = {
  onAdd: (p: Product, s: Size) => void;
  onAddBundle: (items: Array<{ product: Product; size: Size }>) => void;
  reduceMotion: boolean;
};

export function RadialOrbitBundle({
  onAdd,
  onAddBundle,
  reduceMotion,
}: RadialOrbitBundleProps) {
  const [centerIdx, setCenterIdx] = useState(2);
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);
  const [sheetSize, setSheetSize] = useState<Size>("M");

  const activeOrbit = radialOrbitLooks[centerIdx] ?? radialOrbitLooks[0]!;
  const bundleItems = activeOrbit.pins
    .map((pin) => ({ ...pin, product: productById(pin.productId) }))
    .filter((entry): entry is typeof entry & { product: Product } => !!entry.product);
  const bundleTotal = bundleItems.reduce((sum, item) => sum + item.product.price, 0);

  const rotate = (dir: number) => {
    uiSound.playDetent();
    setCenterIdx((prev) => (prev + dir + radialOrbitLooks.length) % radialOrbitLooks.length);
    setSheetProduct(null);
  };

  return (
    <section
      id="radial-orbit"
      className="relative py-16 sm:py-24 px-4 sm:px-8 section-rule bg-card overflow-hidden"
    >
      {/* Capsule Spotlight Heading */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="italic font-serif text-lg sm:text-xl text-muted-foreground block">
          New Collection
        </span>
        <h2 className="display-font text-4xl sm:text-6xl font-extrabold tracking-[-0.025em] mt-1">
          {activeOrbit.bundleTitle}
        </h2>
        <p className="mono text-xs text-muted-foreground mt-2">
          COMPLETE CAPSULE BUNDLE —{" "}
          <span className="text-foreground font-semibold">{npr(bundleTotal)}</span>
        </p>
      </div>

      {/* 5-Person Radial / Elliptical Depth Arc (@HANZIFE Style) */}
      <div className="relative max-w-6xl mx-auto min-h-[420px] sm:min-h-[530px] flex items-center justify-center">
        <div
          className="relative w-full flex items-center justify-center"
          style={{ perspective: "1300px" }}
        >
          {[-2, -1, 0, 1, 2].map((slot) => {
            const idx = (centerIdx + slot + radialOrbitLooks.length) % radialOrbitLooks.length;
            const look = radialOrbitLooks[idx]!;
            const isCenter = slot === 0;
            const abs = Math.abs(slot);

            // True elliptical depth curve positioning
            const translateX = slot * (abs === 2 ? 155 : 175);
            const translateY = abs === 0 ? 0 : abs === 1 ? 26 : 56;
            const scale = abs === 0 ? 1 : abs === 1 ? 0.8 : 0.62;
            const blurPx = abs === 0 ? 0 : abs === 1 ? 2 : 4;

            return (
              <motion.div
                key={`${look.id}-${slot}`}
                animate={{
                  x: reduceMotion ? slot * 160 : translateX,
                  y: reduceMotion ? 0 : translateY,
                  scale,
                  opacity: isCenter ? 1 : abs === 1 ? 0.68 : 0.36,
                }}
                transition={{ type: "spring", stiffness: 170, damping: 24 }}
                onClick={() => {
                  if (!isCenter) {
                    uiSound.playDetent();
                    setCenterIdx(idx);
                    setSheetProduct(null);
                  }
                }}
                style={{
                  zIndex: 30 - abs * 10,
                  filter: `blur(${blurPx}px)`,
                }}
                className={`${
                  abs === 2 ? "hidden md:block" : abs === 1 ? "hidden sm:block" : "block"
                } absolute w-[260px] sm:w-[300px] aspect-[3/4] overflow-hidden border ${
                  isCenter
                    ? "border-foreground/30 shadow-[0_30px_70px_-18px_rgba(0,0,0,0.32)]"
                    : "border-border cursor-pointer hover:opacity-85"
                }`}
              >
                <EditorialImage
                  src={look.image}
                  alt={look.bundleTitle}
                  objectPosition="50% 18%"
                  wrapperClassName="w-full h-full"
                />

                {/* Numbered Pins on Active Center Model */}
                {isCenter &&
                  bundleItems.map((entry, pIdx) => (
                    <button
                      key={entry.product.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        uiSound.playClick();
                        setSheetProduct(entry.product);
                        setSheetSize("M");
                      }}
                      style={{ top: `${entry.top}%`, left: `${entry.left}%` }}
                      aria-label={`Inspect ${entry.product.shortName}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full mono text-[10px] font-semibold flex items-center justify-center transition-transform ${
                        sheetProduct?.id === entry.product.id
                          ? "bg-[#111111] text-white scale-115 ring-4 ring-white/80"
                          : "bg-white/92 text-[#111111] border border-black/20 hotspot-pulse hover:scale-110"
                      }`}
                    >
                      {pIdx + 1}
                    </button>
                  ))}
              </motion.div>
            );
          })}
        </div>

        {/* Left / Right Orbit Controls */}
        <button
          type="button"
          aria-label="Rotate orbit left"
          onClick={() => rotate(-1)}
          className="absolute left-0 sm:left-4 z-40 w-10 h-10 rounded-full bg-background/90 border border-border inline-flex items-center justify-center hover:border-foreground shadow-sm"
        >
          <ChevronLeft size={17} />
        </button>
        <button
          type="button"
          aria-label="Rotate orbit right"
          onClick={() => rotate(1)}
          className="absolute right-0 sm:right-4 z-40 w-10 h-10 rounded-full bg-background/90 border border-border inline-flex items-center justify-center hover:border-foreground shadow-sm"
        >
          <ChevronRight size={17} />
        </button>

        {/* Frosted Translucent Bottom Sheet on Pin Tap (@HANZIFE) */}
        <AnimatePresence>
          {sheetProduct && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-2 left-1/2 -translate-x-1/2 z-50 w-[min(420px,94vw)] rounded-2xl border border-border bg-background/90 backdrop-blur-xl shadow-2xl p-4 sm:p-5"
            >
              <button
                type="button"
                aria-label="Close garment quick sheet"
                onClick={() => setSheetProduct(null)}
                className="absolute top-3 right-3 w-7 h-7 rounded-full border border-border inline-flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X size={13} />
              </button>

              <div className="flex gap-3.5 items-start">
                <div className="w-16 h-20 rounded-lg border border-border bg-white overflow-hidden shrink-0">
                  <EditorialImage
                    src={sheetProduct.image}
                    alt={sheetProduct.shortName}
                    objectFit="contain"
                    wrapperClassName="w-full h-full bg-white"
                    className="p-1.5"
                  />
                </div>
                <div className="flex-1 min-w-0 pr-6">
                  <span className="mono text-[8px] text-muted-foreground">
                    {sheetProduct.category}
                  </span>
                  <h4 className="text-sm font-semibold truncate">{sheetProduct.shortName}</h4>
                  <p className="mono text-xs font-medium mt-0.5">{npr(sheetProduct.price)}</p>

                  {/* Ringed Color Swatches */}
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="mono text-[8px] text-muted-foreground">Color:</span>
                    {swatchesFor(sheetProduct)
                      .slice(0, 5)
                      .map((sw) => (
                        <button
                          key={sw.id}
                          type="button"
                          aria-label={`Color ${sw.color}`}
                          onClick={() => {
                            uiSound.playDetent();
                            setSheetProduct(sw);
                          }}
                          className={`w-4 h-4 rounded-full border transition-transform ${
                            sw.id === sheetProduct.id
                              ? "border-foreground scale-110 ring-1 ring-foreground ring-offset-1 ring-offset-background"
                              : "border-border"
                          }`}
                          style={{ backgroundColor: sw.colorCode }}
                        />
                      ))}
                  </div>
                </div>
              </div>

              {/* Size Pills */}
              <div className="mt-3 flex items-center gap-2">
                <span className="mono text-[8px] text-muted-foreground">Size:</span>
                <div className="flex gap-1.5">
                  {SHEET_SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={sheetProduct.stock[s] === 0}
                      onClick={() => {
                        uiSound.playClick();
                        setSheetSize(s);
                      }}
                      className={`mono text-[9px] w-8 h-7 rounded-full border transition-colors ${
                        sheetSize === s
                          ? "bg-foreground text-background border-foreground"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAdd(sheetProduct, sheetSize);
                  setSheetProduct(null);
                }}
                className="mt-3.5 w-full h-11 rounded-full bg-[#111111] text-white dark:bg-[#f4f2ec] dark:text-[#070709] mono text-[10px] font-semibold tracking-[0.12em] hover:opacity-90 transition-opacity"
              >
                ADD TO BAG — {npr(sheetProduct.price)}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Horizontal "In this look" Bar & Total Checkout Pill */}
      <div className="mt-8 max-w-4xl mx-auto p-3 sm:p-4 rounded-2xl border border-border bg-background/95 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar max-w-full">
          <span className="mono text-[9px] text-muted-foreground shrink-0 mr-1">IN THIS LOOK:</span>
          {bundleItems.map((entry) => (
            <button
              key={entry.product.id}
              type="button"
              onClick={() => {
                uiSound.playClick();
                setSheetProduct(entry.product);
              }}
              className="flex items-center gap-2 pr-3 pl-1 py-1 rounded-full border border-border bg-card hover:border-foreground shrink-0 transition-colors"
            >
              <img
                src={entry.product.image}
                alt=""
                className="w-7 h-7 rounded-full object-contain bg-white p-0.5"
              />
              <span className="text-[11px] font-medium whitespace-nowrap">
                {entry.product.shortName}
              </span>
              <Plus size={11} className="text-muted-foreground" />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            onAddBundle(bundleItems.map((b) => ({ product: b.product, size: "M" as Size })))
          }
          className="w-full sm:w-auto shrink-0 px-5 h-11 rounded-full bg-foreground text-background mono text-[10px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          SHOP FULL LOOK • {npr(bundleTotal)} <ArrowUpRight size={14} />
        </button>
      </div>
    </section>
  );
}
