import { z } from "zod";
import { sizes, validNepalPhone } from "@/data/mockStore";
import type { OrderStatus } from "@/services/laymonTypes";

export const sizeSchema = z.enum(sizes);

export const nepalPhoneSchema = z
  .string()
  .trim()
  .refine((v) => validNepalPhone(v), {
    message: "Enter a valid Nepal mobile number with +977 (e.g. +977 98XXXXXXXX).",
  });

export function normalizeNepalPhone(raw: string): string {
  return raw.trim().replace(/[\s-]/g, "");
}

export const fitDialSchema = z
  .object({
    heightCm: z.number().min(120).max(220),
    weightKg: z.number().min(30).max(180),
    vibe: z.enum(["Cropped Snug", "Boxy Oversized"]),
    recommendedSize: sizeSchema,
    attached: z.boolean(),
  })
  .optional();

export const orderItemInputSchema = z.object({
  productId: z.string().min(1),
  size: sizeSchema,
  quantity: z.number().int().min(1).max(50),
});

export const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, "Enter your full name.").max(120),
    customerPhone: nepalPhoneSchema,
    customerHandle: z.string().trim().max(64).optional(),
    city: z.string().trim().min(2, "Enter city or area.").max(80),
    landmark: z.string().trim().min(2, "Enter delivery landmark.").max(140),
    deliveryZone: z.enum(["inside_valley", "outside_valley", "pickup"]).default("inside_valley"),
    deliveryNotes: z.string().trim().max(300).optional(),
    channel: z.enum(["web", "instagram", "tiktok", "whatsapp", "pos"]).default("web"),
    paymentMethod: z.enum(["cod", "qr", "cash", "card", "split"]),
    qrReference: z.string().trim().max(120).optional(),
    qrProofUrl: z.string().trim().max(500).optional(),
    qrProofName: z.string().trim().max(180).optional(),
    couponCode: z.string().trim().max(40).optional(),
    fitDial: fitDialSchema,
    colorLockConfirmed: z.boolean().default(true),
    items: z.array(orderItemInputSchema).min(1, "Add at least one garment to your lineup."),
  })
  .superRefine((val, ctx) => {
    if (
      val.paymentMethod === "qr" &&
      val.channel === "web" &&
      (!val.qrReference || val.qrReference.length < 4) &&
      !val.qrProofName &&
      !val.qrProofUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["qrReference"],
        message: "Enter a QR transaction reference (4+ chars) or attach payment screenshot.",
      });
    }
  });

export const productInputSchema = z
  .object({
    id: z.string().trim().min(2).max(80).optional(),
    name: z.string().trim().min(2, "Product name is required.").max(140),
    shortName: z.string().trim().min(2, "Short name is required.").max(80),
    category: z.enum([
      "Boxy Hoodies",
      "Crop Hoodies",
      "Zipper Crops",
      "Crop Full Sleeves",
      "Sweatpants",
      "Full Sleeves Tees",
      "333 Tees",
      "Atelier Outerwear",
      "Atelier Dresses & Tops",
      "Bottoms & Denim",
      "Accessories & Footwear",
    ]),
    color: z.string().trim().min(1).max(60),
    colorCode: z.string().regex(/^#[0-9a-fA-F]{3,8}$/, "Use a valid hex color code."),
    image: z.string().trim().min(1, "On-hanger product image is required."),
    railImage: z.string().trim().min(1),
    modelImage: z.string().trim().min(1),
    macroImage: z.string().trim().min(1),
    price: z.number().int().positive("Price must be greater than 0 NPR."),
    compareAt: z.number().int().positive().optional(),
    gsm: z.number().int().min(0).max(900).default(420),
    badge: z.string().trim().min(1).max(32).default("NEW"),
    drop: z.number().int().min(1).max(99).default(4),
    fit: z.enum(["Boxy", "Cropped", "Relaxed", "Fitted", "Wide-Leg", "Tailored", "One Size"]),
    fitNote: z.string().trim().max(180).default(""),
    description: z.string().trim().max(800).default(""),
    swatchGroup: z.string().trim().min(1).max(60),
    womenswear: z.boolean().optional(),
    onChromeRail: z.boolean().optional(),
    featuredInGrid: z.boolean().optional(),
    stock: z.record(sizeSchema, z.number().int().min(0, "Stock cannot be negative.")),
  })
  .superRefine((val, ctx) => {
    if (val.compareAt !== undefined && val.compareAt < val.price) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["compareAt"],
        message: "Compare-at price must be greater than or equal to selling price.",
      });
    }
  });

export const subscriberSchema = z.object({
  contact: z
    .string()
    .trim()
    .min(5, "Enter a valid email address or +977 WhatsApp number.")
    .refine(
      (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || validNepalPhone(v),
      "Enter a valid email address or Nepal +977 WhatsApp number.",
    ),
  source: z.enum(["insider_modal", "footer", "checkout", "admin"]).default("footer"),
});

export const couponInputSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, "Code must be at least 3 characters.")
    .max(32)
    .regex(/^[A-Z0-9_-]+$/, "Letters, numbers, dashes, and underscores only."),
  type: z.enum(["percentage", "fixed", "free-shipping"]),
  discountValue: z.number().int().min(0),
  minOrderAmount: z.number().int().min(0).default(0),
  usageLimit: z.number().int().min(1).default(100),
  status: z.enum(["active", "scheduled", "expired", "disabled"]).default("active"),
  validFrom: z.string().min(4),
  validUntil: z.string().min(4),
});

export const VALID_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["qr_verification", "confirmed", "packed", "cancelled"],
  qr_verification: ["confirmed", "cancelled"],
  confirmed: ["packed", "shipped", "cancelled"],
  packed: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export function isValidStatusTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return true;
  return VALID_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}
