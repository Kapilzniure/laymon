#!/usr/bin/env node
/**
 * LAYMON (@laymon.clo) — Supabase Database Seed & Owner Bootstrap Script
 *
 * Usage:
 *   1. Run db/laymon-schema.sql in your Supabase SQL editor.
 *   2. Fill in VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, LAYMON_OWNER_EMAIL,
 *      and LAYMON_OWNER_PASSWORD in your local .env file.
 *   3. Execute:
 *        node --env-file=.env scripts/seed-laymon.mjs
 *        node --env-file=.env scripts/seed-laymon.mjs --create-owner
 */

import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "[LAYMON Seed] Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.",
  );
  console.error("Copy .env.example to .env and fill in your Supabase credentials first.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Load canonical LAYMON seed catalog from src/data/mockStore.ts via JSON export or dynamic parse
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

async function loadCatalogFromSource() {
  // Use tsx/vite or parse exported seed JSON snapshot maintained alongside the seed script
  const snapshotPath = path.resolve(process.cwd(), "db/laymon-seed-data.json");
  if (fs.existsSync(snapshotPath)) {
    return JSON.parse(fs.readFileSync(snapshotPath, "utf-8"));
  }
  throw new Error(
    "db/laymon-seed-data.json not found. Run `npm run seed:export` or verify repository files.",
  );
}

async function seed() {
  console.log("🚀 Seeding LAYMON (@laymon.clo) production data to Supabase...");
  const catalog = await loadCatalogFromSource();

  // 1. Warehouses
  const warehouses = [
    {
      id: "loc-ktm",
      code: "KTM-01",
      name: "Kathmandu Studio Flagship (Jhamsikhel)",
      type: "Flagship Store",
      city: "Kathmandu / Lalitpur",
      capacity_pct: 74,
      rfid_active: true,
      manager: "LAYMON Studio Lead",
    },
    {
      id: "loc-dc",
      code: "DC-01",
      name: "Patan Heavyweight Distribution Hub",
      type: "Distribution Center",
      city: "Lalitpur",
      capacity_pct: 62,
      rfid_active: true,
      manager: "Operations Lead",
    },
    {
      id: "loc-vault",
      code: "VAULT-01",
      name: "Atelier Drop Archive Vault",
      type: "Reserve Vault",
      city: "Kathmandu",
      capacity_pct: 38,
      rfid_active: false,
      manager: "Atelier Curator",
    },
  ];

  const { error: whErr } = await supabase
    .from("laymon_warehouses")
    .upsert(warehouses, { onConflict: "id" });
  if (whErr) throw whErr;
  console.log(`✓ Seeded ${warehouses.length} warehouses`);

  // 2. Products
  const productRows = catalog.products.map((p) => ({
    id: p.id,
    name: p.name,
    short_name: p.shortName,
    category: p.category,
    color: p.color,
    color_code: p.colorCode,
    image_url: p.image,
    rail_image_url: p.railImage,
    model_image_url: p.modelImage,
    macro_image_url: p.macroImage,
    price: p.price,
    compare_at: p.compareAt ?? null,
    gsm: p.gsm ?? 0,
    badge: p.badge,
    drop_number: p.drop ?? 4,
    fit_profile: p.fit ?? "Boxy",
    fit_note: p.fitNote ?? "",
    description: p.description ?? "",
    swatch_group: p.swatchGroup,
    womenswear: !!p.womenswear,
    on_chrome_rail: !!p.onChromeRail,
    featured_in_grid: !!p.featuredInGrid,
    active: true,
    low_stock_threshold: 5,
  }));

  const { error: prodErr } = await supabase
    .from("laymon_products")
    .upsert(productRows, { onConflict: "id" });
  if (prodErr) throw prodErr;
  console.log(`✓ Seeded ${productRows.length} LAYMON products (incl. 16 "333" tee shades)`);

  // 3. Variants (Size x Colorway SKUs: LYM-...)
  const variantRows = [];
  for (const p of catalog.products) {
    for (const sz of sizes) {
      const total = Number(p.stock?.[sz] ?? 0);
      const storeQty = Math.min(total, Math.max(0, Math.floor(total * 0.35)));
      const warehouseQty = Math.max(0, total - storeQty);
      const cleanId = p.id.toUpperCase().replace(/[^A-Z0-9]+/g, "-").slice(0, 14);
      variantRows.push({
        product_id: p.id,
        size: sz,
        sku: `LYM-${cleanId}-${sz}`,
        stock_qty: total,
        warehouse_qty: warehouseQty,
        store_qty: storeQty,
        incoming_qty: total <= 2 ? 12 : 0,
        low_stock_threshold: 3,
      });
    }
  }

  const { error: varErr } = await supabase
    .from("laymon_product_variants")
    .upsert(variantRows, { onConflict: "product_id,size" });
  if (varErr) throw varErr;
  console.log(`✓ Seeded ${variantRows.length} Size × Colorway SKU variants`);

  // 4. Collections / Drops
  const collections = [
    {
      id: "drop-04",
      name: "Drop 04 — The Boxy Chapter",
      season: "Winter / Spring 2026",
      status: "live",
      drop_number: 4,
      launch_date: "2026-02-15",
      image_url: catalog.products[0]?.modelImage || "/images/Young_adult_wearing_dark_hoodie_eb15e1e5.jpg",
      description: "420 GSM embroidered boxy hoodies and studio essentials made in Nepal.",
    },
    {
      id: "drop-05",
      name: "Drop 05 — Sunlit Crops & Atelier",
      season: "Spring / Summer 2026",
      status: "live",
      drop_number: 5,
      launch_date: "2026-04-01",
      image_url: "/images2/Woman_turning_on_coastal_cliff_686cba08.jpg",
      description: "Lint-free crop hoodies, 40–60kg zipper crops, leather moto & wool overcoats.",
    },
    {
      id: "drop-333",
      name: 'The "333" Color Prism Spectrum',
      season: "Core Daily Uniform",
      status: "live",
      drop_number: 3,
      launch_date: "2026-01-10",
      image_url: "/images2/Folded_cotton_tees_rainbow_arran%E2%80%A6_7bda468c.jpg",
      description: "16 sunlit shades of 190 GSM Nepali combed-cotton daily tees at NPR 333.",
    },
  ];
  const { error: colErr } = await supabase
    .from("laymon_collections")
    .upsert(collections, { onConflict: "id" });
  if (colErr) throw colErr;

  // 5. Coupons
  const coupons = [
    {
      code: "LAYMON10",
      type: "percentage",
      discount_value: 10,
      min_order_amount: 1500,
      usage_limit: 500,
      used_count: 0,
      status: "active",
      valid_from: "2026-01-01",
      valid_until: "2026-12-31",
    },
    {
      code: "VALLEYFREE",
      type: "free-shipping",
      discount_value: 0,
      min_order_amount: 2000,
      usage_limit: 1000,
      used_count: 0,
      status: "active",
      valid_from: "2026-01-01",
      valid_until: "2026-12-31",
    },
    {
      code: "DROP04-300",
      type: "fixed",
      discount_value: 300,
      min_order_amount: 3000,
      usage_limit: 200,
      used_count: 0,
      status: "active",
      valid_from: "2026-01-01",
      valid_until: "2026-12-31",
    },
  ];
  const { error: cpErr } = await supabase
    .from("laymon_coupons")
    .upsert(coupons, { onConflict: "code" });
  if (cpErr) throw cpErr;

  // 6. Storefront CMS Curation & Delivery Settings
  const cmsRows = [
    { id: "cms-hero", section_key: "HeroDuality", title: "Hero Duality Campaign", status: "published", display_order: 1, config: { activeSlides: 4 } },
    { id: "cms-runway", section_key: "CatwalkRunway", title: "Catwalk Runway (Try The Look)", status: "published", display_order: 2, config: { featuredLookCount: 8 } },
    { id: "cms-rack", section_key: "ChromeRack", title: "Chrome Hanging Rail", status: "published", display_order: 3, config: { productIds: catalog.products.filter((p) => p.onChromeRail).map((p) => p.id) } },
    { id: "cms-orbit", section_key: "RadialOrbitBundle", title: "Radial 3D Orbit Gallery", status: "published", display_order: 4, config: { activeSets: 5 } },
    { id: "cms-deck", section_key: "FannedDeck", title: "Fanned Collections Decks", status: "published", display_order: 5, config: { activeDecks: 2 } },
    { id: "cms-333", section_key: "ColorPrism333", title: "333 Interactive Color Prism", status: "published", display_order: 6, config: { activeShadeCount: 16 } },
  ];
  const { error: cmsErr } = await supabase
    .from("laymon_cms_curation")
    .upsert(cmsRows, { onConflict: "id" });
  if (cmsErr) throw cmsErr;

  const settingsRows = [
    {
      key: "delivery_rules",
      value: {
        insideValleyFee: 100,
        outsideValleyFee: 200,
        freeShippingThreshold: 4500,
        codEnabled: true,
        qrEnabled: true,
      },
    },
    {
      key: "store_info",
      value: {
        brandName: "LAYMON®",
        handle: "@laymon.clo",
        origin: "Made in Nepal",
        currency: "NPR",
        studioAddress: "Jhamsikhel, Lalitpur / Kathmandu Valley, Nepal",
        hours: "Sun–Fri 11:00–19:00 | Sat By Appointment",
      },
    },
  ];
  const { error: setErr } = await supabase
    .from("laymon_settings")
    .upsert(settingsRows, { onConflict: "key" });
  if (setErr) throw setErr;

  // 7. Optional: create/promote first Owner admin account
  if (process.argv.includes("--create-owner")) {
    const email = process.env.LAYMON_OWNER_EMAIL;
    const password = process.env.LAYMON_OWNER_PASSWORD;
    const fullName = process.env.LAYMON_OWNER_NAME || "LAYMON Founder";
    if (!email || !password) {
      console.error("Set LAYMON_OWNER_EMAIL and LAYMON_OWNER_PASSWORD in .env to use --create-owner");
      process.exit(1);
    }

    const { data: list } = await supabase.auth.admin.listUsers();
    let user = list?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());

    if (!user) {
      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, role: "owner" },
      });
      if (createErr) throw createErr;
      user = created.user;
      console.log(`✓ Created Supabase Auth owner account: ${email}`);
    } else {
      console.log(`ℹ Using existing auth user: ${email}`);
    }

    const { error: profErr } = await supabase.from("laymon_profiles").upsert(
      {
        id: user.id,
        email,
        full_name: fullName,
        role: "owner",
        status: "active",
        permissions: ["all"],
      },
      { onConflict: "id" },
    );
    if (profErr) throw profErr;
    console.log(`✓ Granted 'owner' role in laymon_profiles to ${email}`);
  }

  console.log("✅ LAYMON seed complete!");
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
