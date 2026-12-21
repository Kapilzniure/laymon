import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  addToBag,
  bestSellingDeck,
  chromeRailProducts,
  cmToFeetInches,
  curvedCarouselFrames,
  editorialAuraGallery,
  estimateSize,
  heroSlides,
  journalCandidStrip,
  journalFeature,
  matchesCategory,
  menuHoverMedia,
  newsletterModalImage,
  orbitAccessoryIds,
  portalManifestoMedia,
  prismShowcaseImages,
  products,
  radialOrbitLooks,
  runwayLooks,
  shopGridProducts,
  skuFor,
  spectrum333,
  spotlightWallItems,
  subtotal,
  ultimateCollectionsDeck,
  upsellProducts,
  validNepalPhone,
} from "@/data/mockStore";

describe("LAYMON 2026 flagship catalog, shopping rules & local asset integrity", () => {
  it("uses LAYMON's exact Nepal NPR pricing across all core capsules", () => {
    expect(
      products.filter((p) => p.category === "Boxy Hoodies").every((p) => p.price === 2200),
    ).toBe(true);
    expect(
      products.filter((p) => p.category === "Crop Hoodies").every((p) => p.price === 1899),
    ).toBe(true);
    expect(
      products.filter((p) => p.category === "Zipper Crops").every((p) => p.price === 1750),
    ).toBe(true);
    expect(
      products.filter((p) => p.category === "Crop Full Sleeves").every((p) => p.price === 1350),
    ).toBe(true);
    expect(
      products.filter((p) => p.category === "Sweatpants").every((p) => p.price === 1800),
    ).toBe(true);
    expect(
      products.filter((p) => p.category === "Full Sleeves Tees").every((p) => p.price === 750),
    ).toBe(true);
    expect(products.filter((p) => p.category === "333 Tees").every((p) => p.price === 333)).toBe(
      true,
    );
    expect(spectrum333.length).toBeGreaterThanOrEqual(16);
  });

  it("merges identical color/size and computes live subtotal", () => {
    let bag = addToBag([], "black-hoodie", "M");
    bag = addToBag(bag, "black-hoodie", "M");
    bag = addToBag(bag, "grey-pants", "S");
    expect(bag).toHaveLength(2);
    expect(bag[0]?.quantity).toBe(2);
    expect(subtotal(bag)).toBe(6200);
  });

  it("blocks sold-out sizes and caps low stock at three", () => {
    expect(addToBag([], "black-hoodie", "XL")).toEqual([]);
    let bag = addToBag([], "black-hoodie", "L");
    for (let i = 0; i < 5; i++) bag = addToBag(bag, "black-hoodie", "L");
    expect(bag[0]?.quantity).toBe(3);
  });

  it("validates Nepal +977 mobile numbers", () => {
    expect(validNepalPhone("+977 9841234567")).toBe(true);
    expect(validNepalPhone("9841234567")).toBe(false);
    expect(validNepalPhone("+977123")).toBe(false);
  });

  it("calculates Fit Dial sizes and supports all category filters", () => {
    expect(cmToFeetInches(160)).toBe(`5'3"`);
    expect(estimateSize(158, 48, "Cropped Snug")).toBe("XS");
    expect(estimateSize(172, 66, "Boxy Oversized")).toBe("L");
    expect(estimateSize(90, 20)).toBeNull();
    expect(skuFor(products[0]!, "L")).toBe("SKU-LYM-BLACK-L");
    expect(products.filter((p) => matchesCategory(p, "Atelier")).length).toBeGreaterThan(8);
    expect(upsellProducts([{ productId: "black-hoodie", size: "M", quantity: 1 }]).length).toBe(2);
  });

  it("verifies EVERY local /images/ and /images2/ path exists on disk with zero broken links", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    const urls = new Set<string>();

    products.forEach((p) => {
      urls.add(p.image);
      urls.add(p.railImage);
      urls.add(p.modelImage);
      urls.add(p.macroImage);
    });
    heroSlides.forEach((s) => urls.add(s.image));
    runwayLooks.forEach((r) => urls.add(r.modelImage));
    radialOrbitLooks.forEach((o) => urls.add(o.image));
    ultimateCollectionsDeck.forEach((c) => urls.add(c.image));
    bestSellingDeck.forEach((c) => urls.add(c.image));
    curvedCarouselFrames.forEach((f) => urls.add(f.image));
    spotlightWallItems.forEach((w) => urls.add(w.image));
    journalCandidStrip.forEach((j) => urls.add(j.image));
    editorialAuraGallery.forEach((e) => urls.add(e.image));
    Object.values(menuHoverMedia).forEach((m) => urls.add(m.src));
    urls.add(journalFeature.image);
    urls.add(newsletterModalImage);
    urls.add(portalManifestoMedia.portalImage);
    urls.add(portalManifestoMedia.secondaryImage);
    urls.add(prismShowcaseImages.rainbow);
    urls.add(prismShowcaseImages.diagonal);

    const missing: string[] = [];
    for (const encodedUrl of urls) {
      if (!encodedUrl.startsWith("/images")) continue;
      const decodedRel = encodedUrl
        .slice(1)
        .split("/")
        .map(decodeURIComponent)
        .join(path.sep);
      const fullPath = path.join(publicDir, decodedRel);
      if (!fs.existsSync(fullPath)) {
        missing.push(decodedRel);
      }
    }

    expect(missing).toEqual([]);

    // Verify all active root public/ images (excluding images (5).jpg and images (7).jpg per art direction) are wired
    const excludedRoot = new Set([encodeURIComponent("images (5).jpg"), encodeURIComponent("images (7).jpg")]);
    const rootImages = fs
      .readdirSync(publicDir, { withFileTypes: true })
      .filter((d) => d.isFile() && /\.(jpg|jpeg|png|webp)$/i.test(d.name))
      .map((d) => `/${encodeURIComponent(d.name)}`)
      .filter((u) => !excludedRoot.has(u.slice(1)));
    expect(rootImages.length).toBeGreaterThanOrEqual(13);
    const unusedRoot = rootImages.filter((u) => !urls.has(u));
    expect(unusedRoot).toEqual([]);

    // Verify unique thumbnails across the Shop Grid, Runway, Radial Orbit, and Decks
    expect(new Set(shopGridProducts.map((p) => p.image)).size).toBe(shopGridProducts.length);
    expect(new Set(runwayLooks.map((r) => r.modelImage)).size).toBe(runwayLooks.length);
    expect(new Set(radialOrbitLooks.map((o) => o.image)).size).toBe(radialOrbitLooks.length);
    expect(chromeRailProducts.length).toBeGreaterThanOrEqual(8);
    expect(orbitAccessoryIds).toHaveLength(6);
  });
});
