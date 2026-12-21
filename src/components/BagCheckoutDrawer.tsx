import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  Minus,
  Plus,
  Ruler,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  cmToFeetInches,
  estimateSize,
  matchesCategory,
  npr,
  productById,
  rackCategoryPills,
  sizes,
  skuFor,
  validNepalPhone,
  type BagItem,
  type FitPreference,
  type FitVibe,
  type Product,
  type Size,
} from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { calculateDeliveryFee, evaluateCoupon } from "@/services/laymonApi";
import type { DeliveryZone } from "@/services/laymonTypes";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "./EditorialImage";

/* =====================================================================
 * Slide-Over "Your Lineup." Bag + Saved Fits + Zero-Friction Nepal Checkout
 * ===================================================================== */
export function BagCheckoutDrawer({
  open,
  onClose,
  bag,
  setBag,
  savedIds,
  onToggleSave,
  onInspect,
  checkout,
  setCheckout,
  fitPref,
  onChangeFit,
  onEditFit,
}: {
  open: boolean;
  onClose: () => void;
  bag: BagItem[];
  setBag: (bag: BagItem[]) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onInspect: (p: Product) => void;
  checkout: boolean;
  setCheckout: (val: boolean) => void;
  fitPref: FitPreference;
  onChangeFit?: (next: FitPreference) => void;
  onEditFit?: () => void;
}) {
  const { state, getProductById, createOrder, uploadMedia, backendMode } = useLaymonStore();
  const [tab, setTab] = useState<"bag" | "saved">("bag");
  const [fitDrawerOpen, setFitDrawerOpen] = useState(true);
  const [payment, setPayment] = useState<"cod" | "qr">("cod");
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("inside_valley");
  const [couponCode, setCouponCode] = useState("");
  const [proofName, setProofName] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);
  const [copied, setCopied] = useState(false);
  const [receipt, setReceipt] = useState<{
    id: string;
    name: string;
    total: number;
    method: string;
    fitTag: string;
    summary: string;
  } | null>(null);

  const savedProducts = savedIds.map(getProductById).filter((p): p is Product => !!p);
  const bagSubtotal = bag.reduce(
    (sum, item) => sum + (getProductById(item.productId)?.price ?? 0) * item.quantity,
    0,
  );
  const baseDeliveryFee = calculateDeliveryFee(bagSubtotal, deliveryZone, state.settings);
  const couponPreview = evaluateCoupon(couponCode, bagSubtotal, baseDeliveryFee, state.coupons);
  const appliedDeliveryFee =
    couponPreview.shippingOverride !== undefined ? couponPreview.shippingOverride : baseDeliveryFee;
  const orderTotal = Math.max(0, bagSubtotal - couponPreview.discount + appliedDeliveryFee);

  const inBagSet = new Set(bag.map((i) => i.productId));
  const upsells = ["black-pants", "shield-sunglasses", "knit-beanie", "tee333-rani-pink"]
    .filter((id) => !inBagSet.has(id))
    .map(getProductById)
    .filter((p): p is Product => !!p)
    .slice(0, 2);
  const totalCount = bag.reduce((n, i) => n + i.quantity, 0);

  const fitTagString = fitPref.attached
    ? `${cmToFeetInches(fitPref.heightCm)} • ${fitPref.weightKg}kg • ${fitPref.vibe} → ${fitPref.recommendedSize}`
    : "Not attached";

  const updateQty = (item: BagItem, delta: number) => {
    uiSound.playClick();
    const stock = getProductById(item.productId)?.stock[item.size] ?? 0;
    setBag(
      bag.map((i) =>
        i === item ? { ...i, quantity: Math.max(1, Math.min(stock, i.quantity + delta)) } : i,
      ),
    );
  };

  const handleConfirm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitLock.current || submitting) return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const city = String(data.get("city") ?? "").trim();
    const landmark = String(data.get("street") ?? "").trim();
    const deliveryNotes = String(data.get("notes") ?? "").trim();
    const reference = String(data.get("reference") ?? "").trim();

    if (!validNepalPhone(phone)) {
      setError("Enter a valid Nepal mobile number including +977 (e.g. +977 98XXXXXXXX).");
      return;
    }
    if (payment === "qr" && reference.length < 4 && !proofName && !proofUrl) {
      setError("Enter your QR transaction reference or attach a payment screenshot.");
      return;
    }
    if (!bag.length) {
      setError("Add a garment to your lineup first.");
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setError("");

    try {
      const created = await createOrder({
        customerName: name,
        customerPhone: phone,
        city,
        landmark,
        deliveryZone,
        deliveryNotes: deliveryNotes || undefined,
        channel: "web",
        paymentMethod: payment,
        qrReference: payment === "qr" ? reference || undefined : undefined,
        qrProofUrl: payment === "qr" ? proofUrl || undefined : undefined,
        qrProofName: payment === "qr" ? proofName || undefined : undefined,
        couponCode: couponCode.trim() || undefined,
        fitDial: fitPref,
        colorLockConfirmed: true,
        items: bag.map((i) => ({
          productId: i.productId,
          size: i.size,
          quantity: i.quantity,
        })),
      });

      const methodLabel =
        payment === "cod"
          ? "Cash on Delivery (Nepal)"
          : `QR Payment (${reference || proofName || "Pending Verification"})`;

      uiSound.playSuccess();
      setReceipt({
        id: created.id,
        name: created.customerName,
        total: created.total,
        method: methodLabel,
        fitTag: fitTagString,
        summary: [
          `LAYMON® ORDER RECEIPT — ${created.id}`,
          `Customer: ${created.customerName} (${created.customerPhone})`,
          `Delivery: ${created.landmark}, ${created.city} (${created.deliveryZone.replace("_", " ")})`,
          ...(created.deliveryNotes ? [`Notes: ${created.deliveryNotes}`] : []),
          `Fit Dial Profile: ${fitTagString}`,
          ...created.items.map(
            (i) =>
              `- ${i.shortName} [COLOR: ${i.color}] / SIZE ${i.size} × ${i.quantity} (${npr(i.lineTotal)})`,
          ),
          `Subtotal: ${npr(created.subtotal)}`,
          ...(created.discountAmount > 0 ? [`Discount (${created.couponCode}): -${npr(created.discountAmount)}`] : []),
          `Delivery: ${created.deliveryFee === 0 ? "FREE" : npr(created.deliveryFee)}`,
          `Total: ${npr(created.total)}`,
          `Payment: ${methodLabel}`,
          `Status: ${created.status.replace("_", " ").toUpperCase()}`,
        ].join("\n"),
      });
      setBag([]);
      setProofName("");
      setProofUrl("");
      setCouponCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not confirm order. Please try again.");
    } finally {
      setSubmitting(false);
      submitLock.current = false;
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) {
          onClose();
          setReceipt(null);
          setCopied(false);
          setError("");
          setSubmitting(false);
          submitLock.current = false;
        }
      }}
    >
      <DialogContent className="store-drawer !top-0 !bottom-0 !right-0 !left-auto !translate-x-0 !translate-y-0 max-sm:!top-auto max-sm:!left-0 backdrop-blur-2xl">
        {/* Drawer Header */}
        <div className="px-6 pt-7 pb-4 border-b border-border shrink-0">
          <span className="eyebrow mb-2">LAYMON // STUDIO BAG</span>
          <DialogTitle className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {receipt
              ? "Order Confirmed."
              : checkout
                ? "Nepal Checkout."
                : tab === "saved"
                  ? "Saved Fits."
                  : "Your lineup."}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-1">
            {receipt
              ? backendMode === "supabase"
                ? "Order logged to LAYMON Studio OS & stock reserved."
                : "Order saved to LAYMON Studio OS & stock reserved."
              : checkout
                ? "COLORS LOCKED AUTOMATICALLY • +977 NEPAL DELIVERY"
                : `${totalCount} items in lineup • ${savedProducts.length} saved fits`}
          </DialogDescription>

          {!receipt && !checkout && (
            <div className="mt-4 grid grid-cols-2 border border-border">
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setTab("bag");
                }}
                className={`mono text-[9.5px] py-2.5 transition-colors ${
                  tab === "bag"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                YOUR LINEUP ({totalCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setTab("saved");
                }}
                className={`mono text-[9.5px] py-2.5 border-l border-border transition-colors ${
                  tab === "saved"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                SAVED FITS ({savedProducts.length})
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Drawer Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {receipt ? (
            <div className="py-4 space-y-5">
              <div className="w-16 h-16 mx-auto rounded-full border border-foreground flex items-center justify-center">
                <Check size={28} />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-semibold tracking-tight">
                  Confirmed, {receipt.name.split(" ")[0]}.
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Your local LAYMON Order ID receipt is ready.
                </p>
              </div>
              <div className="border-y border-border py-4 space-y-3 mono text-[10px]">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ORDER ID</span>
                  <strong className="text-foreground">{receipt.id}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">TOTAL</span>
                  <strong>{npr(receipt.total)}</strong>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">FIT DIAL</span>
                  <strong className="text-right text-[9px]">{receipt.fitTag}</strong>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">PAYMENT</span>
                  <strong className="text-right">{receipt.method}</strong>
                </div>
              </div>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(receipt.summary);
                      setCopied(true);
                    } catch {
                      setError("Clipboard unavailable — copy from the summary below.");
                    }
                  }}
                  className="btn-obsidian w-full"
                >
                  {copied ? "Receipt Copied" : "Copy Order Receipt"} <Copy size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReceipt(null);
                    setCheckout(false);
                    onClose();
                  }}
                  className="btn-ghost w-full"
                >
                  Continue Exploring <ArrowUpRight size={14} />
                </button>
              </div>
              {error && (
                <pre className="p-3 border border-border bg-card text-[10px] whitespace-pre-wrap">
                  {receipt.summary}
                </pre>
              )}
            </div>
          ) : checkout ? (
            <form onSubmit={handleConfirm} className="space-y-4 pb-6">
              <button
                type="button"
                onClick={() => setCheckout(false)}
                className="mono text-[9px] text-muted-foreground hover:text-foreground underline underline-offset-4"
              >
                ← BACK TO YOUR LINEUP
              </button>

              {/* Visual Color-Lock Confirmation Chips */}
              <div className="p-3.5 border border-border bg-card space-y-2">
                <div className="flex items-center justify-between mono text-[8px] text-muted-foreground">
                  <span>VISUAL COLOR-LOCK ({totalCount} PCS)</span>
                  <span className="text-[#23864f] dark:text-[#58c982]">LOCKED ✓</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {bag.map((item) => {
                    const p = getProductById(item.productId);
                    if (!p) return null;
                    return (
                      <span
                        key={`${item.productId}-${item.size}`}
                        className="inline-flex items-center gap-1.5 px-2 py-1 border border-border bg-background mono text-[8px]"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-border shrink-0"
                          style={{ backgroundColor: p.colorCode }}
                        />
                        {p.color} • {item.size} ×{item.quantity}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Auto-attached Fit Dial Pill */}
              <div className="p-3 border border-border bg-card flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Ruler size={14} className="text-[#b8324a] shrink-0" />
                  <div className="min-w-0">
                    <span className="mono text-[8px] text-muted-foreground block">
                      FIT DIAL ATTACHED
                    </span>
                    <span className="mono text-[9px] truncate block">{fitTagString}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditFit?.();
                  }}
                  className="mono text-[8px] underline underline-offset-4 shrink-0"
                >
                  EDIT
                </button>
              </div>

              <label className="block">
                <span className="mono text-[8.5px] text-muted-foreground block mb-1.5">
                  FULL NAME
                </span>
                <input
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your full name"
                  className="w-full h-11 px-3 border border-border bg-card text-foreground text-xs"
                />
              </label>

              <label className="block">
                <span className="mono text-[8.5px] text-muted-foreground block mb-1.5">
                  NEPAL PHONE (+977)
                </span>
                <input
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="+977 98XXXXXXXX"
                  className="w-full h-11 px-3 border border-border bg-card text-foreground text-xs mono"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="mono text-[8.5px] text-muted-foreground block mb-1.5">
                    CITY / AREA
                  </span>
                  <input
                    name="city"
                    required
                    placeholder="Kathmandu / Pokhara"
                    className="w-full h-11 px-3 border border-border bg-card text-foreground text-xs"
                  />
                </label>
                <label className="block">
                  <span className="mono text-[8.5px] text-muted-foreground block mb-1.5">
                    LANDMARK
                  </span>
                  <input
                    name="street"
                    required
                    placeholder="Jhamsikhel / Thamel"
                    className="w-full h-11 px-3 border border-border bg-card text-foreground text-xs"
                  />
                </label>
              </div>

              <div>
                <span className="mono text-[8.5px] text-muted-foreground block mb-1.5">
                  DELIVERY ZONE
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "inside_valley", label: `VALLEY (${npr(state.settings.insideValleyFee)})` },
                      { id: "outside_valley", label: `OUTSIDE (${npr(state.settings.outsideValleyFee)})` },
                      { id: "pickup", label: "STUDIO PICKUP" },
                    ] as const
                  ).map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        uiSound.playClick();
                        setDeliveryZone(z.id);
                      }}
                      className={`py-2 px-1.5 border mono text-[8px] transition-colors ${
                        deliveryZone === z.id
                          ? "bg-foreground text-background border-foreground"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {z.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="mono text-[8.5px] text-muted-foreground block mb-1.5">
                    DELIVERY NOTES (OPTIONAL)
                  </span>
                  <input
                    name="notes"
                    placeholder="Call before arrival / gate code"
                    className="w-full h-10 px-3 border border-border bg-card text-foreground text-xs"
                  />
                </label>
                <label className="block">
                  <span className="mono text-[8.5px] text-muted-foreground block mb-1.5">
                    PROMO CODE (OPTIONAL)
                  </span>
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="e.g. LAYMON10"
                    className="w-full h-10 px-3 border border-border bg-card text-foreground text-xs mono uppercase"
                  />
                </label>
              </div>

              <div>
                <span className="mono text-[8.5px] text-muted-foreground block mb-2">
                  PAYMENT METHOD
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      setPayment("cod");
                    }}
                    className={`py-3 border mono text-[9.5px] transition-colors ${
                      payment === "cod"
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    CASH ON DELIVERY
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      setPayment("qr");
                    }}
                    className={`py-3 border mono text-[9.5px] transition-colors ${
                      payment === "qr"
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    QR PAYMENT
                  </button>
                </div>
              </div>

              {payment === "qr" && (
                <div className="p-4 border border-border bg-card space-y-3">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-20 h-20 border border-dashed border-border bg-background flex items-center justify-center text-3xl shrink-0"
                      aria-label="Demo QR card placeholder"
                    >
                      ▦
                    </div>
                    <div className="mono text-[8.5px] text-muted-foreground leading-relaxed">
                      <span className="text-foreground font-semibold block mb-1">
                        {state.settings.qrMerchantLabel}
                      </span>
                      SCAN &amp; ENTER TRANSACTION REFERENCE OR UPLOAD PAYMENT SCREENSHOT.
                    </div>
                  </div>
                  <label className="block">
                    <span className="mono text-[8.5px] text-muted-foreground block mb-1.5">
                      REFERENCE NUMBER
                    </span>
                    <input
                      name="reference"
                      placeholder="e.g. FP-981234"
                      className="w-full h-10 px-3 border border-border bg-background text-foreground text-xs mono"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 px-3 py-2.5 border border-dashed border-border bg-background cursor-pointer hover:border-foreground">
                    <span className="mono text-[8.5px] text-muted-foreground truncate">
                      {uploadingProof
                        ? "UPLOADING PROOF…"
                        : proofName
                          ? `PROOF: ${proofName}`
                          : "UPLOAD PAYMENT SCREENSHOT"}
                    </span>
                    <Upload size={13} className="shrink-0" />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingProof(true);
                        try {
                          const uploaded = await uploadMedia(file, "qr-proof");
                          setProofName(uploaded.fileName);
                          setProofUrl(uploaded.url);
                        } finally {
                          setUploadingProof(false);
                        }
                      }}
                    />
                  </label>
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs text-[#b8324a] border border-[#b8324a]/35 p-2.5">
                  {error}
                </p>
              )}

              <div className="pt-3 border-t border-border space-y-1.5 mono text-[10px]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">SUBTOTAL</span>
                  <span>{npr(bagSubtotal)}</span>
                </div>
                {couponPreview.discount > 0 && (
                  <div className="flex items-center justify-between text-[#23864f]">
                    <span>COUPON ({couponPreview.coupon?.code})</span>
                    <span>-{npr(couponPreview.discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">DELIVERY</span>
                  <span>{appliedDeliveryFee === 0 ? "FREE" : npr(appliedDeliveryFee)}</span>
                </div>
                <div className="flex items-center justify-between text-xs pt-1.5 border-t border-border">
                  <span className="text-muted-foreground">TOTAL</span>
                  <strong>{npr(orderTotal)}</strong>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingProof || !bag.length}
                className="btn-obsidian w-full"
              >
                {submitting ? "Confirming…" : "Confirm Order"} <ArrowUpRight size={15} />
              </button>
            </form>
          ) : tab === "saved" ? (
            savedProducts.length === 0 ? (
              <div className="py-16 text-center">
                <Bookmark size={30} strokeWidth={1.2} className="mx-auto text-muted-foreground" />
                <h3 className="text-base font-medium mt-4">No saved fits yet.</h3>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Tap the bookmark button on any piece to curate your moodboard.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {savedProducts.map((p) => (
                  <div key={p.id} className="py-3.5 flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspect(p);
                      }}
                      className="w-16 h-20 border border-border bg-white overflow-hidden shrink-0"
                    >
                      <EditorialImage
                        src={p.image}
                        alt={p.shortName}
                        objectFit="contain"
                        wrapperClassName="w-full h-full bg-white"
                        className="p-1"
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspect(p);
                        }}
                        className="text-sm font-medium truncate block hover:underline"
                      >
                        {p.shortName}
                      </button>
                      <p className="mono text-[9px] text-muted-foreground mt-0.5">
                        {p.color} / {npr(p.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${p.shortName} from saved fits`}
                      onClick={() => onToggleSave(p.id)}
                      className="p-2 text-muted-foreground hover:text-foreground"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : bag.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag size={30} strokeWidth={1.2} className="mx-auto text-muted-foreground" />
              <h3 className="text-base font-medium mt-4">Your lineup is empty.</h3>
              <p className="text-xs text-muted-foreground mt-1.5 mb-6">
                Explore the runway or pull a garment from the chrome rail.
              </p>
              <button type="button" onClick={onClose} className="btn-obsidian">
                Explore Studio <ArrowUpRight size={15} />
              </button>
            </div>
          ) : (
            <>
              <div className="divide-y divide-border">
                {bag.map((item) => {
                  const p = getProductById(item.productId);
                  if (!p) return null;
                  return (
                    <div key={`${item.productId}-${item.size}`} className="py-4 flex gap-3.5">
                      <div className="w-20 h-24 shrink-0 flex items-center justify-center">
                        <img
                          src={productById(p.id)?.image ?? p.image}
                          alt={p.shortName}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-medium leading-tight truncate">
                              {p.shortName}
                            </h3>
                            <span className="mono text-[10px] shrink-0">
                              {npr(p.price * item.quantity)}
                            </span>
                          </div>
                          <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 border border-border bg-card mono text-[8px]">
                            <span
                              className="w-2 h-2 rounded-full border border-border"
                              style={{ backgroundColor: p.colorCode }}
                            />
                            {p.color.toUpperCase()} / {item.size}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mt-3">
                          <button
                            type="button"
                            aria-label={`Decrease ${p.shortName} quantity`}
                            disabled={item.quantity === 1}
                            onClick={() => updateQty(item, -1)}
                            className="w-7 h-7 border border-border inline-flex items-center justify-center hover:border-foreground"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="mono text-[11px] w-6 text-center">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${p.shortName} quantity`}
                            disabled={item.quantity >= p.stock[item.size]}
                            onClick={() => updateQty(item, 1)}
                            className="w-7 h-7 border border-border inline-flex items-center justify-center hover:border-foreground"
                          >
                            <Plus size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setBag(bag.filter((i) => i !== item))}
                            className="ml-auto mono text-[8.5px] text-muted-foreground hover:text-foreground underline underline-offset-4"
                          >
                            REMOVE
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Embedded Interactive Height / Weight Fit Sliders */}
              {onChangeFit && (
                <div className="mt-5 pt-5 border-t border-border">
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playTick();
                      setFitDrawerOpen((v) => !v);
                    }}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <span className="inline-flex items-center gap-2 meta-label text-foreground">
                      <Ruler size={12} /> HEIGHT / WEIGHT FIT DIAL
                    </span>
                    <span className="mono text-[9.5px] text-muted-foreground">
                      {fitPref.recommendedSize} · {fitDrawerOpen ? "HIDE" : "TUNE"}
                    </span>
                  </button>

                  {fitDrawerOpen && (
                    <div className="mt-4 space-y-4 p-4 bg-card border border-border">
                      <div>
                        <div className="flex justify-between mono text-[9.5px] mb-2">
                          <span className="text-muted-foreground">HEIGHT</span>
                          <span>
                            {cmToFeetInches(fitPref.heightCm)} ({fitPref.heightCm} cm)
                          </span>
                        </div>
                        <input
                          type="range"
                          min={147}
                          max={193}
                          value={fitPref.heightCm}
                          onChange={(e) => {
                            const heightCm = Number(e.target.value);
                            const recommendedSize =
                              estimateSize(heightCm, fitPref.weightKg, fitPref.vibe) ?? "M";
                            onChangeFit({ ...fitPref, heightCm, recommendedSize, attached: true });
                          }}
                          className="fit-slider"
                          aria-label="Height in centimeters"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between mono text-[9.5px] mb-2">
                          <span className="text-muted-foreground">WEIGHT</span>
                          <span>{fitPref.weightKg} kg</span>
                        </div>
                        <input
                          type="range"
                          min={40}
                          max={95}
                          value={fitPref.weightKg}
                          onChange={(e) => {
                            const weightKg = Number(e.target.value);
                            const recommendedSize =
                              estimateSize(fitPref.heightCm, weightKg, fitPref.vibe) ?? "M";
                            onChangeFit({ ...fitPref, weightKg, recommendedSize, attached: true });
                          }}
                          className="fit-slider"
                          aria-label="Weight in kilograms"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        {(["Cropped Snug", "Boxy Oversized"] as FitVibe[]).map((vibe) => (
                          <button
                            key={vibe}
                            type="button"
                            onClick={() => {
                              uiSound.playTick();
                              const recommendedSize =
                                estimateSize(fitPref.heightCm, fitPref.weightKg, vibe) ?? "M";
                              onChangeFit({ ...fitPref, vibe, recommendedSize, attached: true });
                            }}
                            className={`py-2 mono text-[8.5px] border transition-colors ${
                              fitPref.vibe === vibe
                                ? "border-foreground bg-foreground text-background"
                                : "border-border text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {vibe}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Pair With It Upsell Row */}
              {upsells.length > 0 && (
                <div className="mt-6 pt-5 border-t border-border">
                  <span className="eyebrow mb-3">PAIR WITH IT</span>
                  <div className="space-y-2.5">
                    {upsells.map((up) => (
                      <button
                        key={up.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspect(up);
                        }}
                        className="w-full p-2.5 border border-border bg-card flex items-center gap-3 text-left hover:border-foreground transition-colors"
                      >
                        <div className="w-11 h-14 shrink-0 flex items-center justify-center">
                          <img
                            src={productById(up.id)?.image ?? up.image}
                            alt={up.shortName}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-medium block truncate">{up.shortName}</span>
                          <span className="mono text-[9px] text-muted-foreground">
                            {up.color} • {npr(up.price)}
                          </span>
                        </div>
                        <Plus size={14} className="shrink-0 mr-1" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Drawer Footer */}
        {!receipt && !checkout && tab === "bag" && bag.length > 0 && (
          <div className="px-6 py-5 border-t border-border bg-card shrink-0 space-y-3">
            {fitPref.attached && (
              <div className="flex items-center justify-between mono text-[8px] text-muted-foreground">
                <span>FIT DIAL ATTACHED</span>
                <span className="text-foreground">{fitTagString}</span>
              </div>
            )}
            <div className="flex items-center justify-between mono text-xs">
              <span className="text-muted-foreground">SUBTOTAL</span>
              <strong className="text-sm">{npr(bagSubtotal)}</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                setCheckout(true);
              }}
              className="btn-obsidian w-full justify-between"
            >
              <span>Checkout — Nepal Delivery</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* =====================================================================
 * General Product Inspector Modal (triggered from Grid / Carousel / Runway)
 * ===================================================================== */
export function ProductInspectorModal({
  product,
  onClose,
  onAdd,
  onBuy,
  savedIds,
  onToggleSave,
  recommendedSize,
}: {
  product: Product | null;
  onClose: () => void;
  onAdd: (p: Product, s: Size) => void;
  onBuy: (p: Product, s: Size) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  recommendedSize: Size;
}) {
  const { getProductById, swatchesForProduct } = useLaymonStore();
  const [selectedId, setSelectedId] = useState("");
  const [size, setSize] = useState<Size>(recommendedSize);
  const [view, setView] = useState<"On the hanger" | "On model" | "Macro zoom">("On the hanger");
  const [added, setAdded] = useState(false);
  const [pan, setPan] = useState({ x: 50, y: 50 });

  const candidate = getProductById(selectedId);
  const liveBase = product ? (getProductById(product.id) ?? product) : null;
  const p =
    liveBase && candidate && candidate.swatchGroup === liveBase.swatchGroup ? candidate : liveBase;

  const isSaved = p ? savedIds.includes(p.id) : false;

  return (
    <Dialog
      open={!!product}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          setSelectedId("");
          setAdded(false);
          setView("On the hanger");
        }
      }}
    >
      <DialogContent className="store-dialog max-w-[920px] grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        <DialogTitle className="sr-only">Product Inspector</DialogTitle>
        <DialogDescription className="sr-only">
          Switch between hanger, model, and macro zoom views, select size and color, and add to bag.
        </DialogDescription>

        {p && (
          <>
            <div
              className="relative bg-[#f7f5f0] dark:bg-[#111115] min-h-[340px] md:min-h-[580px] overflow-hidden border-b md:border-b-0 md:border-r border-border flex items-center justify-center"
              onPointerMove={(e) => {
                if (view !== "Macro zoom") return;
                const r = e.currentTarget.getBoundingClientRect();
                setPan({
                  x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)),
                  y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)),
                });
              }}
            >
              <div className="absolute top-4 left-4 z-20 inline-flex p-1 rounded-full bg-background/90 border border-border backdrop-blur-md">
                {(["On model", "On the hanger", "Macro zoom"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      setView(tab);
                    }}
                    className={`mono text-[8.5px] px-2.5 py-1 rounded-full transition-colors ${
                      view === tab
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {view === "On model" ? (
                <EditorialImage
                  src={p.modelImage}
                  alt={`${p.shortName} on model`}
                  objectPosition="50% 20%"
                  wrapperClassName="absolute inset-0 w-full h-full"
                />
              ) : (
                <img
                  src={view === "Macro zoom" ? p.macroImage : p.image}
                  alt={p.shortName}
                  style={{
                    objectFit: view === "Macro zoom" ? "cover" : "contain",
                    transform: view === "Macro zoom" ? "scale(2.1)" : "scale(1)",
                    transformOrigin: `${pan.x}% ${pan.y}%`,
                  }}
                  className={`w-full h-full max-h-[560px] transition-transform duration-200 ${
                    view === "On the hanger" ? "garment-blend p-8" : ""
                  }`}
                />
              )}
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between bg-background overflow-y-auto">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="eyebrow">
                    DROP 0{p.drop} / {p.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      onToggleSave(p.id);
                    }}
                    className={`mono text-[9px] inline-flex items-center gap-1.5 px-2.5 py-1 border ${
                      isSaved
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    <Bookmark size={11} fill={isSaved ? "currentColor" : "none"} />
                    {isSaved ? "SAVED" : "SAVE"}
                  </button>
                </div>

                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-3 leading-tight">
                  {p.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="mono text-base font-semibold">{npr(p.price)}</span>
                  {p.compareAt && (
                    <span className="mono text-xs text-muted-foreground line-through">
                      {npr(p.compareAt)}
                    </span>
                  )}
                </div>
                <p className="mt-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {p.description}
                </p>

                <div className="mt-5">
                  <div className="flex justify-between mono text-[9px] mb-2">
                    <span>COLOR</span>
                    <span>{p.color.toUpperCase()}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {swatchesForProduct(p).map((sw) => (
                      <button
                        key={sw.id}
                        type="button"
                        aria-label={`Choose ${sw.color}`}
                        onClick={() => {
                          uiSound.playDetent();
                          setSelectedId(sw.id);
                          setAdded(false);
                        }}
                        className={`w-6 h-6 rounded-full border-2 ${
                          sw.id === p.id
                            ? "border-foreground scale-110 ring-1 ring-foreground ring-offset-2 ring-offset-background"
                            : "border-background ring-1 ring-border"
                        }`}
                        style={{ backgroundColor: sw.colorCode }}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex justify-between mono text-[9px] mb-2">
                    <span>SIZE</span>
                    <span className="text-muted-foreground">
                      {p.stock[size] === 0
                        ? "SOLD OUT"
                        : p.stock[size] <= 3
                          ? `LOW: ${p.stock[size]} LEFT`
                          : "IN STOCK"}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={p.stock[s] === 0}
                        onClick={() => {
                          uiSound.playClick();
                          setSize(s);
                          setAdded(false);
                        }}
                        className={`h-10 border mono text-[10px] ${
                          size === s
                            ? "bg-foreground text-background border-foreground"
                            : "border-border hover:border-foreground"
                        } ${p.stock[s] === 0 ? "line-through" : ""}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="mono text-[8.5px] text-muted-foreground mt-2">{skuFor(p, size)}</p>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  disabled={p.stock[size] === 0}
                  onClick={() => {
                    onAdd(p, size);
                    setAdded(true);
                  }}
                  className="btn-obsidian w-full justify-between"
                >
                  {added ? (
                    <>
                      <span className="inline-flex items-center gap-2">
                        <Check size={15} /> Added to Lineup
                      </span>
                      <span className="mono text-[9px]">{size}</span>
                    </>
                  ) : (
                    <>
                      <span>Add to Bag</span>
                      <Plus size={15} />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={p.stock[size] === 0}
                  onClick={() => onBuy(p, size)}
                  className="btn-ghost w-full justify-between"
                >
                  <span>Buy Now</span>
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* =====================================================================
 * Instant Search & Filter Modal
 * ===================================================================== */
export function SearchModal({
  open,
  onClose,
  onOpenChange,
  query,
  setQuery,
  category,
  setCategory,
  onInspect,
}: {
  open: boolean;
  onClose?: () => void;
  onOpenChange?: (open: boolean) => void;
  query: string;
  setQuery: (q: string) => void;
  category: string;
  setCategory: (c: string) => void;
  onInspect: (p: Product) => void;
}) {
  const { products } = useLaymonStore();
  const [color, setColor] = useState("All");
  const uniqueColors = ["All", ...new Set(products.map((p) => p.color))];

  const q = query.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const catOk = matchesCategory(p, category);
    const colOk = color === "All" || p.color === color;
    const textOk =
      !q ||
      p.shortName.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.color.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return catOk && colOk && textOk;
  });

  const handleOpenChange = (val: boolean) => {
    if (onOpenChange) onOpenChange(val);
    if (!val && onClose) onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="store-dialog max-w-[580px] p-6 sm:p-8">
        <DialogTitle className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Search the studio.
        </DialogTitle>
        <DialogDescription className="text-xs text-muted-foreground mt-1">
          Find 420 GSM boxy hoodies, lint-free crops, atelier outerwear, or 333 shades.
        </DialogDescription>

        <label className="mt-5 flex items-center gap-3 border-b border-foreground pb-2.5">
          <Search size={17} className="text-muted-foreground shrink-0" />
          <input
            aria-label="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Butter yellow, moto jacket, pink zipper, 333…"
            className="w-full bg-transparent text-sm outline-none"
          />
        </label>

        <div className="mt-5">
          <span className="eyebrow mb-2">CATEGORY</span>
          <div className="flex flex-wrap gap-1.5">
            {rackCategoryPills.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`mono text-[9px] px-2.5 py-1.5 border ${
                  category === c
                    ? "bg-foreground text-background border-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <span className="eyebrow mb-2">COLORWAY</span>
          <div className="flex flex-wrap gap-1.5">
            {uniqueColors.slice(0, 12).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`mono text-[9px] px-2.5 py-1.5 border ${
                  color === c
                    ? "bg-foreground text-background border-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 divide-y divide-border border-t border-border max-h-56 overflow-y-auto">
          {filtered.slice(0, 6).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                handleOpenChange(false);
                onInspect(p);
              }}
              className="w-full py-2.5 flex items-center gap-3 text-left hover:bg-card"
            >
              <div className="w-10 h-12 shrink-0 flex items-center justify-center">
                <img
                  src={productById(p.id)?.image ?? p.image}
                  alt=""
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-medium block truncate">{p.shortName}</span>
                <span className="mono text-[9px] text-muted-foreground">
                  {p.color} / {npr(p.price)}
                </span>
              </div>
              <ArrowUpRight size={14} className="shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleOpenChange(false)}
          className="btn-obsidian w-full mt-5"
        >
          View {filtered.length} Matching Pieces <ArrowUpRight size={15} />
        </button>
      </DialogContent>
    </Dialog>
  );
}
