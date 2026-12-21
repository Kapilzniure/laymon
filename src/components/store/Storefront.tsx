import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ErrorBoundary } from "@/components/EditorialImage";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { HeroDuality } from "@/components/HeroDuality";
import { CatwalkRunway } from "@/components/CatwalkRunway";
import { ChromeRack } from "@/components/ChromeRack";
import { ShopGrid } from "@/components/ShopGrid";
import { OrbitAccessories } from "@/components/OrbitAccessories";
import { FannedDeck } from "@/components/FannedDeck";
import { LookbookAtlas } from "@/components/LookbookAtlas";
import { SpotlightWall } from "@/components/SpotlightWall";
import { CurvedCarousel } from "@/components/CurvedCarousel";
import { EditorialJournal } from "@/components/EditorialJournal";

function StorefrontInner() {
  const {
    products,
    reduceMotion,
    addSingle,
    addFullLook,
    buyNow,
    inspectProduct,
  } = useFlagship();
  const [category, setCategory] = useState("All");
  const navigate = useNavigate();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
  };

  return (
    <PageShell>
      {/* 1. 20-Slide Light-Theme / White-Studio Campaign Hero + NEW [strip] DROP */}
      <HeroDuality
        reduceMotion={reduceMotion}
        onExplore={(sectionId, targetCat) => {
          if (targetCat && targetCat !== "All") setCategory(targetCat);
          scrollToSection(sectionId);
        }}
      />

      {/* 2. Seamless Real-People "Try the Look." Runway (Unified Facing Angle Toggle) */}
      <CatwalkRunway
        reduceMotion={reduceMotion}
        onAddPiece={addSingle}
        onAddFullLook={addFullLook}
        onInspect={inspectProduct}
      />

      {/* 3. Open Floating Chrome Hanging Rack */}
      <ChromeRack
        products={products}
        reduceMotion={reduceMotion}
        onAddToBag={addSingle}
        onBuyNow={buyNow}
        onOpenShopAll={() => navigate({ to: "/shop" })}
      />

      {/* 4. Pure-White 4-Column "New additions" Grid */}
      <ShopGrid
        products={products}
        category={category}
        onCategoryChange={setCategory}
        onInspect={inspectProduct}
        onQuickAdd={addSingle}
      />

      {/* Subtle Gateway Strip Linking to Dedicated Multi-Page Rooms */}
      <div className="border-b border-border bg-[#F7F4EF] dark:bg-[#111115] py-8 px-5 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <span className="meta-label text-[9.5px] text-muted-foreground">
            EXPLORE DEDICATED ROOMS
          </span>
          <div className="flex flex-wrap items-center gap-5 sm:gap-7">
            {[
              { label: "Full Catalog", to: "/shop" },
              { label: "All 16+ Models", to: "/models" },
              { label: "After Hours", to: "/after-hours" },
              { label: "4 Campaigns", to: "/campaigns" },
              { label: "Lookbook", to: "/lookbook" },
              { label: "Infinite Canvas", to: "/canvas" },
              { label: "333 Color Lab", to: "/333" },
              { label: "Backstage BTS", to: "/backstage" },
              { label: "Fit Craft Lab", to: "/fit-studio" },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="meta-label text-[10px] inline-flex items-center gap-1.5 hover:opacity-65 transition-opacity"
              >
                {item.label} <ArrowRight size={11} />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 5. 3D Floating Elliptical Sneaker & Accessory Arc */}
      <OrbitAccessories reduceMotion={reduceMotion} onAddToBag={addSingle} />

      {/* 6. Interactive Fanned Deck → Split Morph */}
      <FannedDeck reduceMotion={reduceMotion} onAddToBag={addSingle} />

      {/* 6B. Extended Editorial Worlds Atlas (After Hours, Studio, Riviera, Boulevard) */}
      <LookbookAtlas />

      {/* 7. Dark Contrast Interlude: Spotlight Wall + 3D Curved Carousel */}
      <SpotlightWall
        onSelectChapter={(sectionId, targetCat) => {
          if (targetCat && targetCat !== "All") setCategory(targetCat);
          scrollToSection(sectionId);
        }}
      />
      <CurvedCarousel reduceMotion={reduceMotion} onInspect={inspectProduct} />

      {/* 8. Editorial Journal + 50/50 BTS Split */}
      <EditorialJournal onNavigateRack={() => navigate({ to: "/rack" })} />
    </PageShell>
  );
}

export function Storefront() {
  return (
    <ErrorBoundary>
      <StorefrontInner />
    </ErrorBoundary>
  );
}
