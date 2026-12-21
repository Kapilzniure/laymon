#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const mod = await server.ssrLoadModule("/src/data/mockStore.ts");
  const out = {
    generatedAt: new Date().toISOString(),
    products: mod.products,
    spectrum333: mod.spectrum333,
    runwayLooks: mod.runwayLooks,
    radialOrbitLooks: mod.radialOrbitLooks,
    heroSlides: mod.heroSlides,
    orbitAccessoryIds: mod.orbitAccessoryIds,
  };
  const outPath = path.resolve(process.cwd(), "db/laymon-seed-data.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`✓ Exported ${out.products.length} LAYMON products to ${outPath}`);
} finally {
  await server.close();
}
