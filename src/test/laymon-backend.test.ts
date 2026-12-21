import { describe, expect, it } from "vitest";
import { buildInitialLaymonState } from "@/services/laymonSeed";
import {
  addSubscriberApi,
  adjustVariantStockApi,
  createLaymonOrderApi,
  transitionOrderStatusApi,
  upsertProductApi,
} from "@/services/laymonApi";

describe("LAYMON backend adapter, atomic stock deduction, and order lifecycle", () => {
  it("creates a validated order with Fit Dial + Color-Lock, deducts stock, and restocks on cancel", async () => {
    const initial = buildInitialLaymonState();
    const hoodieBefore = initial.products.find((p) => p.id === "black-hoodie")!;
    const startStockM = hoodieBefore.stock.M;

    const { order, nextState } = await createLaymonOrderApi(initial, {
      customerName: "Aarav Shrestha",
      customerPhone: "+977 9841223344",
      city: "Kathmandu",
      landmark: "Jhamsikhel",
      deliveryZone: "inside_valley",
      channel: "web",
      paymentMethod: "qr",
      qrReference: "FP-774411",
      couponCode: "LAYMON10",
      fitDial: {
        heightCm: 172,
        weightKg: 66,
        vibe: "Boxy Oversized",
        recommendedSize: "L",
        attached: true,
      },
      colorLockConfirmed: true,
      items: [{ productId: "black-hoodie", size: "M", quantity: 2 }],
    });

    expect(order.id).toMatch(/^LYM-2026-\d{4}$/);
    expect(order.status).toBe("qr_verification");
    expect(order.paymentStatus).toBe("pending_verification");
    expect(order.discountAmount).toBe(440); // 10% of 4400
    expect(order.deliveryFee).toBe(100);
    expect(order.total).toBe(4060);

    const hoodieAfter = nextState.products.find((p) => p.id === "black-hoodie")!;
    expect(hoodieAfter.stock.M).toBe(startStockM - 2);

    // Cancel order and confirm automatic restock
    const afterCancel = await transitionOrderStatusApi(nextState, order.id, "cancelled");
    const hoodieRestocked = afterCancel.products.find((p) => p.id === "black-hoodie")!;
    expect(hoodieRestocked.stock.M).toBe(startStockM);
    expect(afterCancel.orders.find((o) => o.id === order.id)?.stockRestored).toBe(true);
  });

  it("rejects invalid Nepal phone numbers and overselling sold-out sizes", async () => {
    const initial = buildInitialLaymonState();

    await expect(
      createLaymonOrderApi(initial, {
        customerName: "Bad Phone",
        customerPhone: "9841223344",
        city: "Kathmandu",
        landmark: "Thamel",
        paymentMethod: "cod",
        items: [{ productId: "black-hoodie", size: "M", quantity: 1 }],
      }),
    ).rejects.toThrow(/\+977/i);

    await expect(
      createLaymonOrderApi(initial, {
        customerName: "Sold Out Size",
        customerPhone: "+977 9841223344",
        city: "Kathmandu",
        landmark: "Thamel",
        paymentMethod: "cod",
        items: [{ productId: "black-hoodie", size: "XL", quantity: 1 }],
      }),
    ).rejects.toThrow(/Insufficient stock/i);
  });

  it("persists newsletter subscribers, product CRUD, and stock adjustments", async () => {
    const initial = buildInitialLaymonState();
    const subRes = await addSubscriberApi(initial, "fan@laymon.clo", "footer");
    expect(subRes.duplicate).toBe(false);
    expect(subRes.nextState.subscribers[0]?.contact).toBe("fan@laymon.clo");

    const { product, nextState } = await upsertProductApi(subRes.nextState, {
      name: "Monsoon Heavy Boxy Zip",
      shortName: "Monsoon Slate Zip",
      category: "Boxy Hoodies",
      color: "Slate",
      colorCode: "#4a525d",
      image: "/images/Charcoal_hoodie_hanging_on_hanger_12ec5bb4.jpg",
      railImage: "/images2/Black_hoodie_hanging_on_hook_80b62e3d.jpg",
      modelImage: "/images/Young_adult_wearing_dark_hoodie_eb15e1e5.jpg",
      macroImage: "/images/Embroidered_hoodie_fabric_close-up_0b4839cb.jpg",
      price: 2600,
      compareAt: 3100,
      gsm: 440,
      badge: "NEW",
      drop: 6,
      fit: "Boxy",
      fitNote: "440 GSM fleece",
      description: "Heavyweight slate zip hoodie.",
      swatchGroup: "monsoon-zip",
      stock: { XS: 2, S: 5, M: 6, L: 4, XL: 2, XXL: 1 },
    });
    expect(nextState.products[0]?.id).toBe(product.id);

    const restocked = await adjustVariantStockApi(nextState, {
      productId: product.id,
      size: "M",
      warehouseDelta: 10,
      storeDelta: 2,
      note: "Mill batch",
    });
    expect(restocked.products.find((p) => p.id === product.id)?.stock.M).toBe(18);
  });
});
