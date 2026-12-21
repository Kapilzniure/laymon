import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import {
  bestSellingDeck,
  npr,
  productById,
  swatchesFor,
  type FannedCardItem,
  type Product,
  type Size,
} from "@/data/mockStore";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "@/components/EditorialImage";

const MODAL_SIZES: Size[] = ["S", "M", "L", "XL"];

const PASTEL_PILLS = [
  "bg-[#F3E5D8] text-[#111111]",
  "bg-[#E4ECE6] text-[#111111]",
  "bg-[#F4DDE3] text-[#111111]",
  "bg-[#E3E9F2] text-[#111111]",
  "bg-[#EFECE3] text-[#111111]",
];

type FannedDeckProps = {
  reduceMotion: boolean;
  onAddToBag: (productId: string, size: Size, originEl?: HTMLElement | null) => void;
};

export function FannedDeck({ reduceMotion, onAddToBag }: FannedDeckProps) {
  const [deckHovered, setDeckHovered] = useState(false);
  const [selectedCard, setSelectedCard] = useState<FannedCardItem | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<Size>("M");

  const activeProduct: Product | null = selectedCard
    ? productById(selectedVariantId || selectedCard.productId) ?? productById(selectedCard.productId) ?? null
    : null;

  useEffect(() => {
    if (!selectedCard) return;
    setSelectedVariantId(selectedCard.productId);
    const p = productById(selectedCard.productId);
    if (p) {
      const avail = MODAL_SIZES.find((s) => p.stock[s] > 0) ?? "M";
      setSelectedSize(avail);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedCard(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedCard]);

  return (
    <section
      id="collections"
      aria-label="Best Selling Pieces Of The Collection"
      className="bg-background py-24 sm:py-36 overflow-hidden border-b border-border"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        {/* Centered Editorial Title */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <p className="meta-label text-muted-foreground mb-3">06 / CURATED SIGNATURES</p>
          <h2 className="text-[clamp(2rem,4.4vw,3.9rem)] font-medium tracking-[-0.04em] leading-[1.02]">
            Best Selling Pieces Of The{" "}
            <span className="serif-italic font-normal">Collection</span>
          </h2>
          <p className="mt-3 text-[12px] text-muted-foreground">
            Select any silhouette card to open sizes, colorways, and quick add.
          </p>
        </div>

        {/* 5 Gently Fanned Rounded Editorial Cards (@UIUXZAID) */}
        <div
          onMouseEnter={() => setDeckHovered(true)}
          onMouseLeave={() => setDeckHovered(false)}
          className="flex items-center justify-start lg:justify-center overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pt-10 pb-12 px-5 sm:px-4"
        >
          <div className="flex items-center gap-4 sm:gap-5 lg:gap-4 pr-4 lg:pr-0">
            {bestSellingDeck.map((card, idx) => {
              const product = productById(card.productId);
              if (!product) return null;
              const centerDist = idx - 2;
              const restingRotate = centerDist * 3;
              const spreadX = deckHovered ? centerDist * 10 : 0;
              const spreadRotate = deckHovered ? centerDist * 1.2 : restingRotate;
              const arcY = Math.abs(centerDist) * 12;

              return (
                <motion.button
                  key={card.id}
                  type="button"
                  {...(reduceMotion ? {} : { layoutId: `deck-card-${card.id}` })}
                  onClick={() => {
                    uiSound.playClick();
                    setSelectedCard(card);
                  }}
                  animate={{
                    x: reduceMotion ? 0 : spreadX,
                    y: reduceMotion ? 0 : arcY,
                    rotate: reduceMotion ? 0 : spreadRotate,
                  }}
                  {...(reduceMotion
                    ? {}
                    : { whileHover: { y: arcY - 16, scale: 1.03, rotate: 0 } })}
                  transition={{ type: "spring", stiffness: 240, damping: 24 }}
                  style={{ zIndex: 10 + (3 - Math.abs(centerDist)) }}
                  className="relative w-[225px] sm:w-[230px] lg:w-[248px] aspect-[3/4] rounded-[24px] shrink-0 snap-center text-left group focus-visible:outline-none hover:!z-40"
                >
                  {/* Floating Angled Pastel Corner Pill Badge */}
                  <span
                    className={`absolute -top-3 ${
                      idx % 2 === 0 ? "-left-2 -rotate-6" : "-right-2 rotate-6"
                    } z-20 px-3 py-1 rounded-full meta-label text-[8.5px] font-semibold shadow-sm ${
                      PASTEL_PILLS[idx % PASTEL_PILLS.length]
                    }`}
                  >
                    {card.badge}
                  </span>

                  <div className="w-full h-full rounded-[24px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.1)] bg-secondary relative">
                    <EditorialImage
                      src={card.image}
                      alt={product.shortName}
                      objectPosition="50% 20%"
                      wrapperClassName="w-full h-full"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 p-4 pt-12 text-white"
                      style={{
                        background:
                          "linear-gradient(180deg, transparent 0%, rgba(10,10,12,0.72) 100%)",
                      }}
                    >
                      <p className="text-[12.5px] font-medium leading-tight">{product.shortName}</p>
                      <p className="mono text-[10px] text-white/75 mt-0.5">{npr(product.price)}</p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =====================================================================
          EXPANDED SPLIT-CARD MORPH MODAL (@UIUXZAID)
         ===================================================================== */}
      <AnimatePresence>
        {selectedCard && activeProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 z-[96] bg-black/45 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              {...(reduceMotion ? {} : { layoutId: `deck-card-${selectedCard.id}` })}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeProduct.shortName}
              className="relative w-full max-w-[880px] max-h-[90dvh] overflow-y-auto rounded-[24px] sm:rounded-[28px] bg-background text-foreground shadow-2xl grid grid-cols-1 md:grid-cols-2"
            >
              {/* Left: Big Rounded Editorial Photograph */}
              <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[520px] bg-secondary">
                <EditorialImage
                  src={selectedCard.image}
                  alt={activeProduct.shortName}
                  objectPosition="50% 20%"
                  wrapperClassName="w-full h-full"
                />
              </div>

              {/* Right: Clean Minimal Title, Price, Circular Sizes, Ringed Color Dots, Black Pill CTA */}
              <div className="p-7 sm:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="meta-label text-muted-foreground">{selectedCard.badge}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedCard(null)}
                      aria-label="Close modal"
                      className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <h3 className="mt-5 text-2xl sm:text-3xl font-medium tracking-[-0.03em] leading-tight">
                    {activeProduct.shortName}
                  </h3>
                  <p className="mt-2 mono text-base text-foreground">{npr(activeProduct.price)}</p>
                  <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
                    {activeProduct.description}
                  </p>

                  {/* Circular S M L XL Size Buttons */}
                  <div className="mt-7">
                    <span className="meta-label text-[9.5px] text-muted-foreground block mb-3">
                      SELECT SIZE
                    </span>
                    <div className="flex items-center gap-2.5">
                      {MODAL_SIZES.map((sz) => {
                        const soldOut = activeProduct.stock[sz] === 0;
                        const active = selectedSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            disabled={soldOut}
                            onClick={() => {
                              uiSound.playTick();
                              setSelectedSize(sz);
                            }}
                            className={`w-10 h-10 rounded-full mono text-[10.5px] border transition-colors ${
                              active
                                ? "border-foreground bg-foreground text-background"
                                : "border-border hover:border-foreground"
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Ringed Color Dots */}
                  {swatchesFor(activeProduct).length > 1 && (
                    <div className="mt-6">
                      <span className="meta-label text-[9.5px] text-muted-foreground block mb-3">
                        COLOR — {activeProduct.color}
                      </span>
                      <div className="flex items-center gap-3">
                        {swatchesFor(activeProduct)
                          .slice(0, 6)
                          .map((sw) => {
                            const isSelected = sw.id === activeProduct.id;
                            return (
                              <button
                                key={sw.id}
                                type="button"
                                onClick={() => {
                                  uiSound.playTick();
                                  setSelectedVariantId(sw.id);
                                }}
                                aria-label={`Choose ${sw.color}`}
                                className={`w-6 h-6 rounded-full transition-transform ${
                                  isSelected
                                    ? "ring-2 ring-foreground ring-offset-2 ring-offset-background scale-110"
                                    : "opacity-75 hover:opacity-100"
                                }`}
                                style={{ backgroundColor: sw.colorCode }}
                              />
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    uiSound.playClick();
                    onAddToBag(activeProduct.id, selectedSize, e.currentTarget);
                    setSelectedCard(null);
                  }}
                  className="mt-8 w-full h-12 rounded-full bg-[#111111] dark:bg-foreground text-white dark:text-background meta-label text-[10.5px] hover:opacity-88 transition-opacity"
                >
                  ADD TO CART — {npr(activeProduct.price)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
