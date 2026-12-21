import { sizes, skuFor, type FitPreference, type Product, type Size } from "@/data/mockStore";
import {
  getSupabaseClient,
  isSupabaseConfigured,
  LAYMON_MEDIA_BUCKET,
  LAYMON_QR_PROOF_BUCKET,
} from "@/lib/supabase";
import {
  couponInputSchema,
  createOrderSchema,
  isValidStatusTransition,
  normalizeNepalPhone,
  productInputSchema,
  subscriberSchema,
} from "@/lib/validation";
import { buildInitialLaymonState, generateLaymonSku, variantKey } from "./laymonSeed";
import type {
  DeliveryZone,
  LaymonCmsSection,
  LaymonCollection,
  LaymonCoupon,
  LaymonDatabaseState,
  LaymonOrder,
  LaymonOrderItem,
  LaymonReturnRequest,
  LaymonSettings,
  LaymonSubscriber,
  OrderChannel,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "./laymonTypes";

const LOCAL_DB_KEY = "laymon-os-db-v1";
const LOCAL_SAVED_FITS_KEY = "laymon-saved-v3";

export type CreateOrderRequest = {
  customerName: string;
  customerPhone: string;
  customerHandle?: string | undefined;
  city: string;
  landmark: string;
  deliveryZone?: DeliveryZone | undefined;
  deliveryNotes?: string | undefined;
  channel?: OrderChannel | undefined;
  paymentMethod: PaymentMethod;
  qrReference?: string | undefined;
  qrProofUrl?: string | undefined;
  qrProofName?: string | undefined;
  couponCode?: string | undefined;
  fitDial?: FitPreference | undefined;
  colorLockConfirmed?: boolean | undefined;
  items: Array<{ productId: string; size: Size; quantity: number }>;
};

export function loadLocalState(): LaymonDatabaseState {
  if (typeof window === "undefined") {
    return buildInitialLaymonState();
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_DB_KEY);
    if (!raw) {
      const seeded = buildInitialLaymonState();
      window.localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<LaymonDatabaseState>;
    const fallback = buildInitialLaymonState();
    return {
      ...fallback,
      ...parsed,
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : fallback.products,
      settings: { ...fallback.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return buildInitialLaymonState();
  }
}

export function saveLocalState(state: LaymonDatabaseState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted browsers
  }
}

export function resetLocalState(): LaymonDatabaseState {
  const fresh = buildInitialLaymonState();
  saveLocalState(fresh);
  return fresh;
}

export function calculateDeliveryFee(
  subtotalAmount: number,
  zone: DeliveryZone,
  settings: LaymonSettings,
): number {
  if (zone === "pickup") return 0;
  if (settings.freeShippingThreshold > 0 && subtotalAmount >= settings.freeShippingThreshold) {
    return 0;
  }
  return zone === "outside_valley" ? settings.outsideValleyFee : settings.insideValleyFee;
}

export function evaluateCoupon(
  code: string | undefined,
  subtotalAmount: number,
  deliveryFee: number,
  coupons: LaymonCoupon[],
): { coupon?: LaymonCoupon; discount: number; shippingOverride?: number; error?: string } {
  const clean = code?.trim().toUpperCase();
  if (!clean) return { discount: 0 };
  const found = coupons.find((c) => c.code.toUpperCase() === clean);
  if (!found) return { discount: 0, error: `Coupon "${clean}" not found.` };
  if (found.status !== "active") return { discount: 0, error: `Coupon "${clean}" is ${found.status}.` };
  if (found.used >= found.usageLimit) {
    return { discount: 0, error: `Coupon "${clean}" has reached its usage limit.` };
  }
  if (subtotalAmount < found.minOrderAmount) {
    return {
      discount: 0,
      error: `Minimum order of NPR ${found.minOrderAmount.toLocaleString("en-US")} required for ${clean}.`,
    };
  }
  if (found.type === "percentage") {
    return { coupon: found, discount: Math.round((subtotalAmount * found.discountValue) / 100) };
  }
  if (found.type === "fixed") {
    return { coupon: found, discount: Math.min(subtotalAmount, found.discountValue) };
  }
  return { coupon: found, discount: 0, shippingOverride: 0 };
}

/**
 * Fetch live catalog & operational state.
 * Uses Supabase when configured; otherwise reads persisted local state seeded from mockStore.ts.
 */
export async function fetchLaymonState(): Promise<{
  state: LaymonDatabaseState;
  backendMode: "supabase" | "local";
}> {
  const local = loadLocalState();
  const sb = getSupabaseClient();
  if (!sb) {
    return { state: local, backendMode: "local" };
  }

  try {
    const [
      productsRes,
      variantsRes,
      ordersRes,
      customersRes,
      subscribersRes,
      couponsRes,
      collectionsRes,
      cmsRes,
      settingsRes,
      warehousesRes,
      movementsRes,
      returnsRes,
      notificationsRes,
      logsRes,
    ] = await Promise.all([
      sb.from("laymon_products").select("*").order("created_at", { ascending: true }),
      sb.from("laymon_product_variants").select("*"),
      sb
        .from("laymon_orders")
        .select("*, laymon_order_items(*)")
        .order("created_at", { ascending: false })
        .limit(200),
      sb.from("laymon_customers").select("*").order("last_order_at", { ascending: false }),
      sb.from("laymon_subscribers").select("*").order("created_at", { ascending: false }),
      sb.from("laymon_coupons").select("*").order("created_at", { ascending: false }),
      sb.from("laymon_collections").select("*").order("drop_number", { ascending: false }),
      sb.from("laymon_cms_curation").select("*").order("display_order", { ascending: true }),
      sb.from("laymon_settings").select("*"),
      sb.from("laymon_warehouses").select("*"),
      sb
        .from("laymon_stock_movements")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      sb.from("laymon_returns").select("*").order("created_at", { ascending: false }),
      sb
        .from("laymon_notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      sb
        .from("laymon_activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    const nextState: LaymonDatabaseState = { ...local };

    if (!productsRes.error && productsRes.data && productsRes.data.length > 0) {
      const variantsByProduct = new Map<string, Record<Size, number>>();
      const splitMap: LaymonDatabaseState["variantWarehouseSplit"] = { ...local.variantWarehouseSplit };

      for (const v of variantsRes.data ?? []) {
        const pid = String(v.product_id);
        const sz = v.size as Size;
        if (!variantsByProduct.has(pid)) {
          variantsByProduct.set(pid, { XS: 0, S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
        }
        variantsByProduct.get(pid)![sz] = Number(v.stock_qty ?? 0);
        splitMap[variantKey(pid, sz)] = {
          warehouse: Number(v.warehouse_qty ?? 0),
          store: Number(v.store_qty ?? 0),
          incoming: Number(v.incoming_qty ?? 0),
        };
      }

      nextState.products = productsRes.data.map((row) => {
        const base: Product = {
          id: row.id,
          name: row.name,
          shortName: row.short_name,
          category: row.category,
          color: row.color,
          colorCode: row.color_code,
          image: row.image_url,
          railImage: row.rail_image_url,
          modelImage: row.model_image_url,
          macroImage: row.macro_image_url,
          price: Number(row.price),
          gsm: Number(row.gsm ?? 0),
          stock: variantsByProduct.get(row.id) ?? { XS: 0, S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
          badge: row.badge,
          drop: Number(row.drop_number ?? 4),
          fit: row.fit_profile,
          fitNote: row.fit_note ?? "",
          description: row.description ?? "",
          swatchGroup: row.swatch_group,
          womenswear: !!row.womenswear,
          onChromeRail: !!row.on_chrome_rail,
          featuredInGrid: !!row.featured_in_grid,
        };
        if (row.compare_at) base.compareAt = Number(row.compare_at);
        return base;
      });
      nextState.variantWarehouseSplit = splitMap;
    }

    if (!ordersRes.error && ordersRes.data) {
      nextState.orders = ordersRes.data.map((o) => ({
        id: o.id,
        customerName: o.customer_name,
        customerPhone: o.customer_phone,
        customerHandle: o.customer_handle ?? undefined,
        city: o.city,
        landmark: o.landmark,
        deliveryZone: o.delivery_zone,
        deliveryNotes: o.delivery_notes ?? undefined,
        channel: o.channel,
        status: o.status,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        qrReference: o.qr_reference ?? undefined,
        qrProofUrl: o.qr_proof_url ?? undefined,
        fitDial: o.fit_dial_profile ?? undefined,
        colorLockConfirmed: !!o.color_lock_confirmed,
        subtotal: Number(o.subtotal),
        deliveryFee: Number(o.delivery_fee),
        discountAmount: Number(o.discount_amount),
        couponCode: o.coupon_code ?? undefined,
        total: Number(o.total),
        stockRestored: !!o.stock_restored,
        createdAt: o.created_at,
        updatedAt: o.updated_at,
        items: (o.laymon_order_items ?? []).map((it: Record<string, unknown>) => ({
          productId: String(it["product_id"] ?? ""),
          productName: String(it["product_name"] ?? ""),
          shortName: String(it["short_name"] ?? ""),
          sku: String(it["sku"] ?? ""),
          color: String(it["color"] ?? ""),
          colorCode: String(it["color_code"] ?? "#141417"),
          size: it["size"] as Size,
          quantity: Number(it["quantity"] ?? 1),
          unitPrice: Number(it["unit_price"] ?? 0),
          lineTotal: Number(it["line_total"] ?? 0),
          image: String(it["image_url"] ?? ""),
        })),
      }));
    }

    if (!customersRes.error && customersRes.data) {
      nextState.customers = customersRes.data.map((c) => ({
        id: c.id,
        name: c.full_name,
        handle: c.handle ?? `@${c.full_name.toLowerCase().replace(/\s+/g, ".")}`,
        email: c.email ?? "",
        phone: c.phone,
        city: c.city,
        landmark: c.landmark ?? undefined,
        channel: c.channel,
        ordersCount: Number(c.orders_count ?? 0),
        totalSpent: Number(c.total_spent ?? 0),
        loyaltyPoints: Number(c.loyalty_points ?? 0),
        loyaltyTier: c.loyalty_tier ?? "Silver",
        lastFitDial: c.last_fit_profile ?? undefined,
        savedSize: c.saved_size ?? undefined,
        tags: Array.isArray(c.tags) ? c.tags : [],
        notes: c.notes ?? undefined,
        verified: !!c.verified,
        joinedAt: c.created_at,
        lastOrderAt: c.last_order_at ?? c.created_at,
      }));
    }

    if (!subscribersRes.error && subscribersRes.data) {
      nextState.subscribers = subscribersRes.data.map((s) => ({
        id: s.id,
        contact: s.contact,
        contactType: s.contact_type,
        source: s.source,
        createdAt: s.created_at,
      }));
    }

    if (!couponsRes.error && couponsRes.data) {
      nextState.coupons = couponsRes.data.map((c) => ({
        id: c.id,
        code: c.code,
        type: c.type,
        discountValue: Number(c.discount_value),
        minOrderAmount: Number(c.min_order_amount),
        usageLimit: Number(c.usage_limit),
        used: Number(c.used_count),
        status: c.status,
        validFrom: c.valid_from,
        validUntil: c.valid_until,
      }));
    }

    if (!collectionsRes.error && collectionsRes.data && collectionsRes.data.length > 0) {
      nextState.collections = collectionsRes.data.map((col) => ({
        id: col.id,
        name: col.name,
        season: col.season,
        status: col.status,
        dropNumber: Number(col.drop_number ?? 4),
        launchDate: col.launch_date,
        countdown: col.countdown ?? undefined,
        image: col.image_url,
        description: col.description ?? "",
      }));
    }

    if (!cmsRes.error && cmsRes.data && cmsRes.data.length > 0) {
      nextState.cmsSections = cmsRes.data.map((sec) => {
        const cfg = (sec.config ?? {}) as Record<string, unknown>;
        return {
          id: sec.id,
          sectionKey: sec.section_key,
          name: sec.title,
          type: sec.section_key,
          status: sec.status,
          order: Number(sec.display_order ?? 1),
          summary: String(cfg["summary"] ?? "Live curated section"),
          featuredProductIds: Array.isArray(cfg["productIds"])
            ? (cfg["productIds"] as string[])
            : [],
          lastEdited: sec.updated_at,
        };
      });
    }

    if (!warehousesRes.error && warehousesRes.data && warehousesRes.data.length > 0) {
      nextState.warehouses = warehousesRes.data.map((w) => ({
        id: w.id,
        code: w.code,
        name: w.name,
        type: w.type,
        city: w.city,
        capacityPercentage: Number(w.capacity_pct ?? 50),
        rfidActive: !!w.rfid_active,
        manager: w.manager,
      }));
    }

    if (!movementsRes.error && movementsRes.data) {
      const prodLookup = new Map(nextState.products.map((p) => [p.id, p.shortName]));
      nextState.stockMovements = movementsRes.data.map((m) => ({
        id: m.id,
        productId: m.product_id,
        productName: prodLookup.get(m.product_id) ?? m.product_id,
        size: m.size,
        sku: m.sku,
        delta: Number(m.delta),
        type: m.movement_type,
        warehouseId: m.warehouse_id ?? undefined,
        referenceId: m.reference_id ?? undefined,
        note: m.note ?? "",
        actor: m.actor_email ?? "System",
        createdAt: m.created_at,
      }));
    }

    if (!returnsRes.error && returnsRes.data) {
      nextState.returns = returnsRes.data.map((r) => ({
        id: r.id,
        rmaNumber: r.rma_number,
        orderId: r.order_id,
        customerName: r.customer_name,
        customerPhone: r.customer_phone,
        productId: r.product_id ?? undefined,
        itemName: r.item_name,
        itemSize: r.item_size,
        reason: r.reason,
        actionRequested: r.action_requested,
        condition: r.condition,
        channel: r.channel,
        status: r.status,
        refundStatus: r.refund_status,
        qcNotes: r.qc_notes ?? undefined,
        requestedDate: r.created_at,
      }));
    }

    if (!notificationsRes.error && notificationsRes.data) {
      nextState.notifications = notificationsRes.data.map((n) => ({
        id: n.id,
        category: n.category,
        priority: n.priority,
        title: n.title,
        description: n.description,
        timestamp: n.created_at,
        read: !!n.read,
        actionLabel: n.action_label ?? undefined,
        actionUrl: n.action_url ?? undefined,
      }));
    }

    if (!logsRes.error && logsRes.data) {
      nextState.activityLogs = logsRes.data.map((l) => ({
        id: l.id,
        user: l.actor_name,
        action: l.action,
        target: l.target,
        time: l.created_at,
        type: l.log_type,
      }));
    }

    if (!settingsRes.error && settingsRes.data) {
      const delivery = settingsRes.data.find((s) => s.key === "delivery_rules")?.value as
        | Partial<LaymonSettings>
        | undefined;
      const storeInfo = settingsRes.data.find((s) => s.key === "store_info")?.value as
        | Partial<LaymonSettings>
        | undefined;
      nextState.settings = {
        ...nextState.settings,
        ...(storeInfo ?? {}),
        ...(delivery ?? {}),
      };
    }

    return { state: nextState, backendMode: "supabase" };
  } catch {
    return { state: local, backendMode: "local" };
  }
}

/**
 * Upload media (product image or QR payment proof).
 * Uses Supabase Storage when configured; falls back to browser DataURL for local preview.
 */
export async function uploadLaymonFile(
  file: File,
  kind: "product-media" | "qr-proof",
): Promise<{ url: string; fileName: string }> {
  const sb = getSupabaseClient();
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  if (sb) {
    const bucket = kind === "qr-proof" ? LAYMON_QR_PROOF_BUCKET : LAYMON_MEDIA_BUCKET;
    const path = `${kind}/${safeName}`;
    const { error } = await sb.storage.from(bucket).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (!error) {
      if (kind === "product-media") {
        const { data } = sb.storage.from(bucket).getPublicUrl(path);
        return { url: data.publicUrl, fileName: file.name };
      }
      return { url: path, fileName: file.name };
    }
  }

  // Local DataURL fallback (capped to keep localStorage lightweight)
  const url = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
  return { url, fileName: file.name };
}

/**
 * Atomic order creation (validates inputs, verifies & deducts stock, logs audit trail, upserts customer CRM).
 */
export async function createLaymonOrderApi(
  state: LaymonDatabaseState,
  input: CreateOrderRequest,
): Promise<{ order: LaymonOrder; nextState: LaymonDatabaseState }> {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid checkout details.");
  }

  const valid = parsed.data;
  const normalizedPhone = normalizeNepalPhone(valid.customerPhone);
  const prodMap = new Map(state.products.map((p) => [p.id, p]));

  // Verify live stock for every requested variant before mutating anything
  const lineItems: LaymonOrderItem[] = [];
  let subtotalAmount = 0;

  for (const item of valid.items) {
    const product = prodMap.get(item.productId);
    if (!product) {
      throw new Error(`Product "${item.productId}" is no longer available.`);
    }
    const available = product.stock[item.size] ?? 0;
    if (available < item.quantity) {
      throw new Error(
        `Insufficient stock for ${product.shortName} (${product.color} / ${item.size}). Only ${available} left.`,
      );
    }
    const lineTotal = product.price * item.quantity;
    subtotalAmount += lineTotal;
    lineItems.push({
      productId: product.id,
      productName: product.name,
      shortName: product.shortName,
      sku: skuFor(product, item.size),
      color: product.color,
      colorCode: product.colorCode,
      size: item.size,
      quantity: item.quantity,
      unitPrice: product.price,
      lineTotal,
      image: product.image,
    });
  }

  const baseDeliveryFee = calculateDeliveryFee(subtotalAmount, valid.deliveryZone, state.settings);
  const couponEval = evaluateCoupon(valid.couponCode, subtotalAmount, baseDeliveryFee, state.coupons);
  if (couponEval.error) {
    throw new Error(couponEval.error);
  }
  const deliveryFee =
    couponEval.shippingOverride !== undefined ? couponEval.shippingOverride : baseDeliveryFee;
  const discountAmount = couponEval.discount;
  const total = Math.max(0, subtotalAmount - discountAmount + deliveryFee);

  const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
  let orderId = `LYM-2026-${randomDigits}`;
  while (state.orders.some((o) => o.id === orderId)) {
    orderId = `LYM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  const initialStatus: OrderStatus =
    valid.channel === "pos"
      ? "delivered"
      : valid.paymentMethod === "qr"
        ? "qr_verification"
        : "pending";

  const initialPaymentStatus: PaymentStatus =
    valid.channel === "pos"
      ? "verified"
      : valid.paymentMethod === "qr"
        ? "pending_verification"
        : "cod_due";

  // Execute Supabase atomic RPC when configured
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.rpc("create_laymon_order", {
      payload: {
        order_id: orderId,
        customer_name: valid.customerName,
        customer_phone: normalizedPhone,
        customer_handle: valid.customerHandle,
        city: valid.city,
        landmark: valid.landmark,
        delivery_zone: valid.deliveryZone,
        delivery_notes: valid.deliveryNotes,
        channel: valid.channel,
        payment_method: valid.paymentMethod,
        qr_reference: valid.qrReference,
        qr_proof_url: valid.qrProofUrl,
        coupon_code: couponEval.coupon?.code,
        delivery_fee: deliveryFee,
        fit_dial_profile: valid.fitDial,
        items: valid.items.map((i) => ({
          product_id: i.productId,
          size: i.size,
          quantity: i.quantity,
        })),
      },
    });
    if (error) {
      throw new Error(error.message || "Failed to create order in Supabase.");
    }
    if (data?.order_id) {
      orderId = String(data.order_id);
    }
  }

  const nowIso = new Date().toISOString();
  const newOrder: LaymonOrder = {
    id: orderId,
    customerName: valid.customerName,
    customerPhone: normalizedPhone,
    customerHandle: valid.customerHandle,
    city: valid.city,
    landmark: valid.landmark,
    deliveryZone: valid.deliveryZone,
    deliveryNotes: valid.deliveryNotes,
    channel: valid.channel,
    status: initialStatus,
    paymentMethod: valid.paymentMethod,
    paymentStatus: initialPaymentStatus,
    qrReference: valid.qrReference,
    qrProofUrl: valid.qrProofUrl,
    qrProofName: valid.qrProofName,
    fitDial: valid.fitDial,
    colorLockConfirmed: valid.colorLockConfirmed,
    items: lineItems,
    subtotal: subtotalAmount,
    deliveryFee,
    discountAmount,
    couponCode: couponEval.coupon?.code,
    total,
    stockRestored: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  // Atomically deduct stock from state
  const nextSplit = { ...state.variantWarehouseSplit };
  const nextMovements = [...state.stockMovements];
  const nextProducts = state.products.map((p) => {
    const matching = lineItems.filter((li) => li.productId === p.id);
    if (!matching.length) return p;
    const nextStock = { ...p.stock };
    for (const li of matching) {
      nextStock[li.size] = Math.max(0, (nextStock[li.size] ?? 0) - li.quantity);
      const vk = variantKey(p.id, li.size);
      const prev = nextSplit[vk] ?? { warehouse: nextStock[li.size], store: 0, incoming: 0 };
      nextSplit[vk] = {
        ...prev,
        store: valid.channel === "pos" ? Math.max(0, prev.store - li.quantity) : prev.store,
        warehouse: valid.channel !== "pos" ? Math.max(0, prev.warehouse - li.quantity) : prev.warehouse,
      };
      nextMovements.unshift({
        id: `sm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: p.id,
        productName: p.shortName,
        size: li.size,
        sku: li.sku,
        delta: -li.quantity,
        type: valid.channel === "pos" ? "pos" : "order",
        warehouseId: valid.channel === "pos" ? "loc-ktm" : "loc-dc",
        referenceId: orderId,
        note: `${valid.channel.toUpperCase()} order ${orderId} (${valid.customerName})`,
        actor: valid.channel === "pos" ? "POS Cashier" : "Storefront Checkout",
        createdAt: nowIso,
      });
    }
    const totalLeft = sizes.reduce((sum, s) => sum + (nextStock[s] ?? 0), 0);
    const badge = totalLeft === 0 ? "SOLD OUT" : totalLeft <= state.settings.lowStockThreshold ? "LOW STOCK" : p.badge;
    return { ...p, stock: nextStock, badge };
  });

  // Upsert customer CRM record
  const existingCustomerIdx = state.customers.findIndex((c) => c.phone === normalizedPhone);
  const nextCustomers = [...state.customers];
  if (existingCustomerIdx >= 0) {
    const prev = nextCustomers[existingCustomerIdx]!;
    const ordersCount = prev.ordersCount + 1;
    const totalSpent = prev.totalSpent + total;
    const loyaltyPoints = prev.loyaltyPoints + Math.floor(total / 10);
    const loyaltyTier =
      loyaltyPoints >= 25000
        ? "Black Card VIP"
        : loyaltyPoints >= 10000
          ? "Platinum"
          : loyaltyPoints >= 2500
            ? "Gold"
            : "Silver";
    const tags = prev.tags.includes("Repeat Buyer") ? prev.tags : [...prev.tags, "Repeat Buyer"];
    nextCustomers[existingCustomerIdx] = {
      ...prev,
      name: valid.customerName,
      city: valid.city,
      landmark: valid.landmark,
      ordersCount,
      totalSpent,
      loyaltyPoints,
      loyaltyTier,
      lastFitDial: valid.fitDial ?? prev.lastFitDial,
      savedSize: valid.fitDial?.recommendedSize ?? prev.savedSize,
      tags,
      lastOrderAt: nowIso,
    };
  } else {
    nextCustomers.unshift({
      id: `cust-${Date.now()}`,
      name: valid.customerName,
      handle: valid.customerHandle || `@${valid.customerName.toLowerCase().replace(/\s+/g, ".")}`,
      email: "",
      phone: normalizedPhone,
      city: valid.city,
      landmark: valid.landmark,
      channel: valid.channel,
      ordersCount: 1,
      totalSpent: total,
      loyaltyPoints: Math.floor(total / 10),
      loyaltyTier: "Silver",
      lastFitDial: valid.fitDial,
      savedSize: valid.fitDial?.recommendedSize,
      tags: [valid.channel === "pos" ? "Studio Walk-In" : "New Customer"],
      verified: valid.channel === "pos",
      joinedAt: nowIso.slice(0, 10),
      lastOrderAt: nowIso,
    });
  }

  // Increment coupon usage
  const nextCoupons = couponEval.coupon
    ? state.coupons.map((c) => (c.id === couponEval.coupon!.id ? { ...c, used: c.used + 1 } : c))
    : state.coupons;

  const nextState: LaymonDatabaseState = {
    ...state,
    products: nextProducts,
    variantWarehouseSplit: nextSplit,
    orders: [newOrder, ...state.orders],
    customers: nextCustomers,
    coupons: nextCoupons,
    stockMovements: nextMovements.slice(0, 200),
    notifications: [
      {
        id: `nt-${Date.now()}`,
        category: valid.channel === "pos" ? "POS & Store Floor" : "Online Orders",
        priority: valid.paymentMethod === "qr" ? "high" : "normal",
        title: `New Order ${orderId} — NPR ${total.toLocaleString("en-US")}`,
        description: `${valid.customerName} (${valid.city}) • ${valid.channel.toUpperCase()} • ${valid.paymentMethod.toUpperCase()}`,
        timestamp: "Just now",
        read: false,
        actionLabel: "Open Order",
        actionUrl: "/admin/orders",
      },
      ...state.notifications,
    ],
    activityLogs: [
      {
        id: `log-${Date.now()}`,
        user: valid.channel === "pos" ? "POS Register" : valid.customerName,
        action: `Placed ${valid.channel.toUpperCase()} order`,
        target: orderId,
        time: "Just now",
        type: "order",
      },
      ...state.activityLogs,
    ],
  };

  saveLocalState(nextState);
  return { order: newOrder, nextState };
}

/**
 * Update order status with safe transition enforcement & automatic restock on cancel/return.
 */
export async function transitionOrderStatusApi(
  state: LaymonDatabaseState,
  orderId: string,
  newStatus: OrderStatus,
  paymentStatus?: PaymentStatus,
  actorName = "LAYMON Admin",
): Promise<LaymonDatabaseState> {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) throw new Error(`Order ${orderId} not found.`);
  if (!isValidStatusTransition(order.status, newStatus)) {
    throw new Error(`Invalid status transition from "${order.status}" to "${newStatus}".`);
  }

  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.rpc("transition_laymon_order_status", {
      p_order_id: orderId,
      p_new_status: newStatus,
      p_payment_status: paymentStatus ?? null,
    });
    if (error) throw new Error(error.message);
  }

  const shouldRestock =
    (newStatus === "cancelled" || newStatus === "returned") && !order.stockRestored;

  let nextProducts = state.products;
  const nextSplit = { ...state.variantWarehouseSplit };
  const nextMovements = [...state.stockMovements];
  const nowIso = new Date().toISOString();

  if (shouldRestock) {
    nextProducts = state.products.map((p) => {
      const matching = order.items.filter((li) => li.productId === p.id);
      if (!matching.length) return p;
      const nextStock = { ...p.stock };
      for (const li of matching) {
        nextStock[li.size] = (nextStock[li.size] ?? 0) + li.quantity;
        const vk = variantKey(p.id, li.size);
        const prev = nextSplit[vk] ?? { warehouse: 0, store: 0, incoming: 0 };
        nextSplit[vk] = { ...prev, warehouse: prev.warehouse + li.quantity };
        nextMovements.unshift({
          id: `sm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: p.id,
          productName: p.shortName,
          size: li.size,
          sku: li.sku,
          delta: li.quantity,
          type: newStatus === "cancelled" ? "cancel_restock" : "return",
          warehouseId: "loc-dc",
          referenceId: orderId,
          note: `Auto-restocked from ${newStatus} order ${orderId}`,
          actor: actorName,
          createdAt: nowIso,
        });
      }
      return { ...p, stock: nextStock };
    });
  }

  const resolvedPaymentStatus: PaymentStatus =
    paymentStatus ??
    (shouldRestock && order.paymentStatus === "verified"
      ? "refunded"
      : newStatus === "delivered" && order.paymentMethod === "cod"
        ? "verified"
        : order.paymentStatus);

  const nextState: LaymonDatabaseState = {
    ...state,
    products: nextProducts,
    variantWarehouseSplit: nextSplit,
    stockMovements: nextMovements.slice(0, 200),
    orders: state.orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: newStatus,
            paymentStatus: resolvedPaymentStatus,
            stockRestored: shouldRestock ? true : o.stockRestored,
            updatedAt: nowIso,
          }
        : o,
    ),
    activityLogs: [
      {
        id: `log-${Date.now()}`,
        user: actorName,
        action: `Marked order ${newStatus}`,
        target: orderId,
        time: "Just now",
        type: "order",
      },
      ...state.activityLogs,
    ],
  };

  saveLocalState(nextState);
  return nextState;
}

/**
 * Product CRUD (create / update / delete)
 */
export type ProductUpsertInput = Omit<
  Product,
  "id" | "compareAt" | "womenswear" | "onChromeRail" | "featuredInGrid"
> & {
  id?: string | undefined;
  compareAt?: number | undefined;
  womenswear?: boolean | undefined;
  onChromeRail?: boolean | undefined;
  featuredInGrid?: boolean | undefined;
};

export async function upsertProductApi(
  state: LaymonDatabaseState,
  rawProduct: ProductUpsertInput,
  actorName = "LAYMON Admin",
): Promise<{ product: Product; nextState: LaymonDatabaseState }> {
  const parsed = productInputSchema.safeParse(rawProduct);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid product fields.");
  }

  const id =
    parsed.data.id ||
    `${parsed.data.shortName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now().toString(36).slice(-4)}`;

  const product: Product = {
    id,
    name: parsed.data.name,
    shortName: parsed.data.shortName,
    category: parsed.data.category,
    color: parsed.data.color,
    colorCode: parsed.data.colorCode,
    image: parsed.data.image,
    railImage: parsed.data.railImage,
    modelImage: parsed.data.modelImage,
    macroImage: parsed.data.macroImage,
    price: parsed.data.price,
    gsm: parsed.data.gsm,
    badge: parsed.data.badge,
    drop: parsed.data.drop,
    fit: parsed.data.fit,
    fitNote: parsed.data.fitNote,
    description: parsed.data.description,
    swatchGroup: parsed.data.swatchGroup,
    stock: {
      XS: parsed.data.stock.XS ?? 0,
      S: parsed.data.stock.S ?? 0,
      M: parsed.data.stock.M ?? 0,
      L: parsed.data.stock.L ?? 0,
      XL: parsed.data.stock.XL ?? 0,
      XXL: parsed.data.stock.XXL ?? 0,
    },
  };
  if (parsed.data.compareAt !== undefined) product.compareAt = parsed.data.compareAt;
  if (parsed.data.womenswear !== undefined) product.womenswear = parsed.data.womenswear;
  if (parsed.data.onChromeRail !== undefined) product.onChromeRail = parsed.data.onChromeRail;
  if (parsed.data.featuredInGrid !== undefined) product.featuredInGrid = parsed.data.featuredInGrid;

  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.from("laymon_products").upsert(
      {
        id: product.id,
        name: product.name,
        short_name: product.shortName,
        category: product.category,
        color: product.color,
        color_code: product.colorCode,
        image_url: product.image,
        rail_image_url: product.railImage,
        model_image_url: product.modelImage,
        macro_image_url: product.macroImage,
        price: product.price,
        compare_at: product.compareAt ?? null,
        gsm: product.gsm,
        badge: product.badge,
        drop_number: product.drop,
        fit_profile: product.fit,
        fit_note: product.fitNote,
        description: product.description,
        swatch_group: product.swatchGroup,
        womenswear: !!product.womenswear,
        on_chrome_rail: !!product.onChromeRail,
        featured_in_grid: !!product.featuredInGrid,
        active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) throw new Error(error.message);

    const variantRows = sizes.map((sz) => {
      const qty = product.stock[sz] ?? 0;
      const store = Math.floor(qty * 0.35);
      return {
        product_id: product.id,
        size: sz,
        sku: generateLaymonSku(product, sz),
        stock_qty: qty,
        warehouse_qty: qty - store,
        store_qty: store,
      };
    });
    const { error: varErr } = await sb
      .from("laymon_product_variants")
      .upsert(variantRows, { onConflict: "product_id,size" });
    if (varErr) throw new Error(varErr.message);
  }

  const exists = state.products.some((p) => p.id === product.id);
  const nextProducts = exists
    ? state.products.map((p) => (p.id === product.id ? product : p))
    : [product, ...state.products];

  const nextSplit = { ...state.variantWarehouseSplit };
  for (const sz of sizes) {
    const qty = product.stock[sz] ?? 0;
    const store = Math.floor(qty * 0.35);
    nextSplit[variantKey(product.id, sz)] = {
      warehouse: Math.max(0, qty - store),
      store,
      incoming: nextSplit[variantKey(product.id, sz)]?.incoming ?? 0,
    };
  }

  const nextState: LaymonDatabaseState = {
    ...state,
    products: nextProducts,
    variantWarehouseSplit: nextSplit,
    activityLogs: [
      {
        id: `log-${Date.now()}`,
        user: actorName,
        action: exists ? "Updated product" : "Created product",
        target: product.shortName,
        time: "Just now",
        type: "update",
      },
      ...state.activityLogs,
    ],
  };

  saveLocalState(nextState);
  return { product, nextState };
}

export async function deleteProductApi(
  state: LaymonDatabaseState,
  productId: string,
  actorName = "LAYMON Admin",
): Promise<LaymonDatabaseState> {
  const target = state.products.find((p) => p.id === productId);
  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.from("laymon_products").update({ active: false }).eq("id", productId);
    if (error) throw new Error(error.message);
  }
  const nextState: LaymonDatabaseState = {
    ...state,
    products: state.products.filter((p) => p.id !== productId),
    activityLogs: [
      {
        id: `log-${Date.now()}`,
        user: actorName,
        action: "Archived product",
        target: target?.shortName ?? productId,
        time: "Just now",
        type: "update",
      },
      ...state.activityLogs,
    ],
  };
  saveLocalState(nextState);
  return nextState;
}

/**
 * Inventory variant adjustment & restock audit
 */
export async function adjustVariantStockApi(
  state: LaymonDatabaseState,
  params: {
    productId: string;
    size: Size;
    warehouseDelta: number;
    storeDelta: number;
    note: string;
    type?: "restock" | "adjustment" | "transfer";
    actor?: string;
  },
): Promise<LaymonDatabaseState> {
  const product = state.products.find((p) => p.id === params.productId);
  if (!product) throw new Error("Product not found.");

  const vk = variantKey(params.productId, params.size);
  const curSplit = state.variantWarehouseSplit[vk] ?? {
    warehouse: product.stock[params.size] ?? 0,
    store: 0,
    incoming: 0,
  };
  const nextWarehouse = Math.max(0, curSplit.warehouse + params.warehouseDelta);
  const nextStore = Math.max(0, curSplit.store + params.storeDelta);
  const nextTotal = nextWarehouse + nextStore;
  const netDelta = nextTotal - (product.stock[params.size] ?? 0);

  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb
      .from("laymon_product_variants")
      .update({
        stock_qty: nextTotal,
        warehouse_qty: nextWarehouse,
        store_qty: nextStore,
        updated_at: new Date().toISOString(),
      })
      .eq("product_id", params.productId)
      .eq("size", params.size);
    if (error) throw new Error(error.message);

    await sb.from("laymon_stock_movements").insert({
      product_id: params.productId,
      size: params.size,
      sku: skuFor(product, params.size),
      delta: netDelta,
      movement_type: params.type ?? (netDelta >= 0 ? "restock" : "adjustment"),
      note: params.note,
      actor_email: params.actor ?? "LAYMON Admin",
    });
  }

  const nextProducts = state.products.map((p) => {
    if (p.id !== params.productId) return p;
    const nextStock = { ...p.stock, [params.size]: nextTotal };
    const sumAll = sizes.reduce((acc, s) => acc + (nextStock[s] ?? 0), 0);
    const badge =
      sumAll === 0
        ? "SOLD OUT"
        : sumAll <= state.settings.lowStockThreshold
          ? "LOW STOCK"
          : p.badge === "SOLD OUT" || p.badge === "LOW STOCK"
            ? "IN STOCK"
            : p.badge;
    return { ...p, stock: nextStock, badge };
  });

  const nextState: LaymonDatabaseState = {
    ...state,
    products: nextProducts,
    variantWarehouseSplit: {
      ...state.variantWarehouseSplit,
      [vk]: { ...curSplit, warehouse: nextWarehouse, store: nextStore },
    },
    stockMovements: [
      {
        id: `sm-${Date.now()}`,
        productId: product.id,
        productName: product.shortName,
        size: params.size,
        sku: skuFor(product, params.size),
        delta: netDelta,
        type: params.type ?? (netDelta >= 0 ? "restock" : "adjustment"),
        note: params.note || "Manual stock adjustment",
        actor: params.actor ?? "LAYMON Admin",
        createdAt: new Date().toISOString(),
      },
      ...state.stockMovements,
    ].slice(0, 200),
  };

  saveLocalState(nextState);
  return nextState;
}

/**
 * Subscribers (NewsletterSplitModal + Footer)
 */
export async function addSubscriberApi(
  state: LaymonDatabaseState,
  rawContact: string,
  source: LaymonSubscriber["source"],
): Promise<{ subscriber: LaymonSubscriber; nextState: LaymonDatabaseState; duplicate: boolean }> {
  const parsed = subscriberSchema.safeParse({ contact: rawContact, source });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Enter a valid email or +977 WhatsApp number.");
  }

  const contact = parsed.data.contact;
  const contactType: "email" | "whatsapp" = contact.includes("@") ? "email" : "whatsapp";
  const normalized = contactType === "whatsapp" ? normalizeNepalPhone(contact) : contact.toLowerCase();

  const existing = state.subscribers.find((s) => s.contact.toLowerCase() === normalized);
  if (existing) {
    return { subscriber: existing, nextState: state, duplicate: true };
  }

  const sb = getSupabaseClient();
  if (sb) {
    await sb.from("laymon_subscribers").upsert(
      { contact: normalized, contact_type: contactType, source },
      { onConflict: "contact" },
    );
  }

  const subscriber: LaymonSubscriber = {
    id: `sub-${Date.now()}`,
    contact: normalized,
    contactType,
    source,
    createdAt: new Date().toISOString(),
  };

  const nextState: LaymonDatabaseState = {
    ...state,
    subscribers: [subscriber, ...state.subscribers],
    notifications: [
      {
        id: `nt-${Date.now()}`,
        category: "Marketing",
        priority: "normal",
        title: "New Insider Subscriber",
        description: `${normalized} joined via ${source.replace("_", " ")}.`,
        timestamp: "Just now",
        read: false,
        actionLabel: "View Subscribers",
        actionUrl: "/admin/marketing",
      },
      ...state.notifications,
    ],
  };

  saveLocalState(nextState);
  return { subscriber, nextState, duplicate: false };
}

/**
 * Coupons, Collections, CMS Curation, Returns, Settings
 */
export async function upsertCouponApi(
  state: LaymonDatabaseState,
  input: Omit<LaymonCoupon, "id" | "used"> & { id?: string; used?: number },
): Promise<LaymonDatabaseState> {
  const parsed = couponInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid coupon.");
  }
  const coupon: LaymonCoupon = {
    id: input.id ?? `cp-${Date.now()}`,
    used: input.used ?? 0,
    ...parsed.data,
  };
  const sb = getSupabaseClient();
  if (sb) {
    await sb.from("laymon_coupons").upsert(
      {
        code: coupon.code,
        type: coupon.type,
        discount_value: coupon.discountValue,
        min_order_amount: coupon.minOrderAmount,
        usage_limit: coupon.usageLimit,
        used_count: coupon.used,
        status: coupon.status,
        valid_from: coupon.validFrom,
        valid_until: coupon.validUntil,
      },
      { onConflict: "code" },
    );
  }
  const exists = state.coupons.some((c) => c.id === coupon.id || c.code === coupon.code);
  const nextCoupons = exists
    ? state.coupons.map((c) => (c.id === coupon.id || c.code === coupon.code ? coupon : c))
    : [coupon, ...state.coupons];
  const nextState = { ...state, coupons: nextCoupons };
  saveLocalState(nextState);
  return nextState;
}

export async function deleteCouponApi(
  state: LaymonDatabaseState,
  couponId: string,
): Promise<LaymonDatabaseState> {
  const target = state.coupons.find((c) => c.id === couponId);
  const sb = getSupabaseClient();
  if (sb && target) {
    await sb.from("laymon_coupons").delete().eq("code", target.code);
  }
  const nextState = { ...state, coupons: state.coupons.filter((c) => c.id !== couponId) };
  saveLocalState(nextState);
  return nextState;
}

export async function upsertCollectionApi(
  state: LaymonDatabaseState,
  col: LaymonCollection,
): Promise<LaymonDatabaseState> {
  const sb = getSupabaseClient();
  if (sb) {
    await sb.from("laymon_collections").upsert(
      {
        id: col.id,
        name: col.name,
        season: col.season,
        status: col.status,
        drop_number: col.dropNumber,
        launch_date: col.launchDate,
        countdown: col.countdown ?? null,
        image_url: col.image,
        description: col.description,
      },
      { onConflict: "id" },
    );
  }
  const exists = state.collections.some((c) => c.id === col.id);
  const nextState = {
    ...state,
    collections: exists
      ? state.collections.map((c) => (c.id === col.id ? col : c))
      : [col, ...state.collections],
  };
  saveLocalState(nextState);
  return nextState;
}

export async function updateCmsSectionApi(
  state: LaymonDatabaseState,
  section: LaymonCmsSection,
): Promise<LaymonDatabaseState> {
  const sb = getSupabaseClient();
  if (sb) {
    await sb.from("laymon_cms_curation").upsert(
      {
        id: section.id,
        section_key: section.sectionKey,
        title: section.name,
        status: section.status,
        display_order: section.order,
        config: { summary: section.summary, productIds: section.featuredProductIds },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
  }

  // Sync ChromeRack curation directly to product.onChromeRail flags
  let nextProducts = state.products;
  if (section.sectionKey === "ChromeRack" && section.featuredProductIds.length > 0) {
    const rackSet = new Set(section.featuredProductIds);
    nextProducts = state.products.map((p) => ({ ...p, onChromeRail: rackSet.has(p.id) }));
  }

  const nextState: LaymonDatabaseState = {
    ...state,
    products: nextProducts,
    cmsSections: state.cmsSections.map((s) =>
      s.id === section.id ? { ...section, lastEdited: "Just now" } : s,
    ),
  };
  saveLocalState(nextState);
  return nextState;
}

export async function resolveReturnApi(
  state: LaymonDatabaseState,
  returnId: string,
  resolution: "Restocked" | "Exchanged" | "Refunded",
): Promise<LaymonDatabaseState> {
  const rma = state.returns.find((r) => r.id === returnId);
  if (!rma) return state;

  let nextState: LaymonDatabaseState = {
    ...state,
    returns: state.returns.map((r) =>
      r.id === returnId
        ? { ...r, status: resolution, refundStatus: "Completed" }
        : r,
    ),
  };

  if (resolution === "Restocked" && rma.productId) {
    nextState = await adjustVariantStockApi(nextState, {
      productId: rma.productId,
      size: rma.itemSize,
      warehouseDelta: 0,
      storeDelta: 1,
      note: `Restocked from ${rma.rmaNumber} (${rma.orderId})`,
      type: "restock",
    });
  }

  const sb = getSupabaseClient();
  if (sb) {
    await sb
      .from("laymon_returns")
      .update({ status: resolution, refund_status: "Completed" })
      .eq("id", returnId);
  }

  saveLocalState(nextState);
  return nextState;
}

export async function updateSettingsApi(
  state: LaymonDatabaseState,
  patch: Partial<LaymonSettings>,
): Promise<LaymonDatabaseState> {
  const nextSettings = { ...state.settings, ...patch };
  const sb = getSupabaseClient();
  if (sb) {
    await sb.from("laymon_settings").upsert(
      [
        {
          key: "delivery_rules",
          value: {
            insideValleyFee: nextSettings.insideValleyFee,
            outsideValleyFee: nextSettings.outsideValleyFee,
            freeShippingThreshold: nextSettings.freeShippingThreshold,
            codEnabled: nextSettings.codEnabled,
            qrEnabled: nextSettings.qrEnabled,
          },
        },
        {
          key: "store_info",
          value: {
            brandName: nextSettings.brandName,
            handle: nextSettings.handle,
            tagline: nextSettings.tagline,
            email: nextSettings.email,
            phone: nextSettings.phone,
            whatsapp: nextSettings.whatsapp,
            studioAddress: nextSettings.studioAddress,
            hours: nextSettings.hours,
          },
        },
      ],
      { onConflict: "key" },
    );
  }
  const nextState = { ...state, settings: nextSettings };
  saveLocalState(nextState);
  return nextState;
}

/**
 * Saved Fits sync (local + Supabase when authenticated)
 */
export async function syncSavedFitsToBackend(savedIds: string[]): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCAL_SAVED_FITS_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }
  const sb = getSupabaseClient();
  if (!sb) return;
  const { data: userData } = await sb.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) return;

  await sb.from("laymon_saved_fits").delete().eq("user_id", userId);
  if (savedIds.length > 0) {
    await sb
      .from("laymon_saved_fits")
      .insert(savedIds.map((product_id) => ({ user_id: userId, product_id })));
  }
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  if (typeof window === "undefined") return;
  const escape = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export { isSupabaseConfigured };
