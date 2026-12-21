import { useState } from "react";
import { ArrowUpRight, Check, Copy, Minus, Plus, ShoppingBag } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  products,
  sizes,
  npr,
  productById,
  subtotal,
  validNepalPhone,
  lookbookImage,
  type Product,
  type Size,
  type BagItem,
} from "@/data/mockStore";
export function Inspector({
  product,
  onClose,
  onAdd,
  onBuy,
}: {
  product: Product | null;
  onClose: () => void;
  onAdd: (p: Product, s: Size) => void;
  onBuy: (p: Product, s: Size) => void;
}) {
  const [selectedId, setSelectedId] = useState("");
  const [size, setSize] = useState<Size>("M");
  const [view, setView] = useState("On Hanger");
  const [added, setAdded] = useState(false);
  const selected = productById(selectedId);
  const p = selected?.category === product?.category ? selected : product;
  return (
    <Dialog
      open={!!product}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          setSelectedId("");
          setAdded(false);
        }
      }}
    >
      <DialogContent className="store-modal inspector-modal">
        <DialogTitle className="sr-only">Garment Inspector</DialogTitle>
        <DialogDescription className="sr-only">
          Choose your color and size, then add this garment to your bag.
        </DialogDescription>
        {p && (
          <>
            <div className="inspector-visual">
              <div className="view-tabs">
                {["On Hanger", "On Model", "Zoom"].map((t) => (
                  <button className={view === t ? "active" : ""} key={t} onClick={() => setView(t)}>
                    {t}
                  </button>
                ))}
              </div>
              {view === "On Model" ? (
                <>
                  <img
                    className="inspector-model"
                    src={lookbookImage}
                    alt="Studio outfit styling reference"
                  />
                  <span className="model-note mono">STYLING REFERENCE / COLOR MAY VARY</span>
                </>
              ) : (
                <img
                  className={view === "Zoom" ? "garment-preview zoomed" : "garment-preview"}
                  src={p.image}
                  alt={p.name}
                />
              )}
              <span className="mono image-caption">LAYMON / GARMENT STUDY 0{p.drop}</span>
            </div>
            <div className="inspector-info">
              <span className="eyebrow">
                DROP 0{p.drop} / {p.category.toUpperCase()}
              </span>
              <h2>{p.name}</h2>
              <p className="price mono">{npr(p.price)}</p>
              <p className="product-description">
                A little more weight. A lot more room.
                <br />
                Made for your everyday, on your own terms.
              </p>
              <div className="spec-strip">
                <span>{p.gsm} GSM</span>
                <span>
                  {p.category === "Hoodies"
                    ? "BOXY / DROP SHOULDER"
                    : p.category === "Tees"
                      ? "RELAXED FIT"
                      : "WIDE LEG"}
                </span>
                <span>MADE IN NEPAL</span>
              </div>
              <div className="field-label">
                COLOR <span>{p.color.toUpperCase()}</span>
              </div>
              <div className="swatches">
                {products
                  .filter((v) => v.category === p.category)
                  .map((v) => (
                    <button
                      key={v.id}
                      aria-label={`Choose ${v.color}`}
                      title={v.color}
                      className={v.id === p.id ? "swatch selected" : "swatch"}
                      style={{ "--swatch": v.colorCode } as React.CSSProperties}
                      onClick={() => {
                        setSelectedId(v.id);
                        setAdded(false);
                      }}
                    />
                  ))}
              </div>
              <div className="field-label">
                SELECT SIZE{" "}
                <span>
                  {p.stock[size] === 0
                    ? "Sold Out"
                    : p.stock[size] <= 3
                      ? `Low: ${p.stock[size]} left`
                      : "In Stock"}
                </span>
              </div>
              <div className="size-row">
                {sizes.map((s) => (
                  <button
                    disabled={p.stock[s] === 0}
                    className={size === s ? "selected" : ""}
                    onClick={() => {
                      setSize(s);
                      setAdded(false);
                    }}
                    key={s}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="mono sku">
                SKU-LYM-{p.color.toUpperCase().replaceAll(" ", "-")}-{size}
              </p>
              <button
                className="button primary full"
                onClick={() => {
                  onAdd(p, size);
                  setAdded(true);
                }}
              >
                {added ? (
                  <>
                    <Check size={17} /> Added to your lineup
                  </>
                ) : (
                  <>
                    Add to Bag <Plus size={18} />
                  </>
                )}
              </button>
              <button className="button outline full" onClick={() => onBuy(p, size)}>
                Buy Now <ArrowUpRight size={17} />
              </button>
              <p className="mono checkout-note">
                QR & CASH ON DELIVERY / NEPAL
                <br />
                FRONTEND DEMO — NO REAL ORDERS
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
export function BagDrawer({
  open,
  onClose,
  bag,
  setBag,
  onInspect,
  checkout,
  setCheckout,
}: {
  open: boolean;
  onClose: () => void;
  bag: BagItem[];
  setBag: (bag: BagItem[]) => void;
  onInspect: (p: Product) => void;
  checkout: boolean;
  setCheckout: (value: boolean) => void;
}) {
  const [payment, setPayment] = useState("cod");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{
    id: string;
    name: string;
    total: number;
    summary: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const update = (item: BagItem, delta: number) => {
    const stock = productById(item.productId)?.stock[item.size] ?? 0;
    setBag(
      bag.map((i) =>
        i === item ? { ...i, quantity: Math.max(1, Math.min(stock, i.quantity + delta)) } : i,
      ),
    );
  };
  const confirm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const phone = String(data.get("phone") ?? "");
    if (!validNepalPhone(phone)) {
      setError("Enter a valid Nepal mobile number, including +977.");
      return;
    }
    if (!bag.length) {
      setError("Add a garment to your lineup first.");
      return;
    }
    const id = `LYM-${Date.now().toString(36).toUpperCase()}`;
    const name = String(data.get("name"));
    const total = subtotal(bag);
    setReceipt({
      id,
      name,
      total,
      summary: `LAYMON MOCK ORDER ${id}\n${name}\n${bag.map((i) => `${productById(i.productId)?.name} / ${i.size} × ${i.quantity}`).join("\n")}\n${npr(total)}\n${payment === "cod" ? "Cash on Delivery" : "QR Payment — unverified demo"}\nNo real order or payment has been submitted.`,
    });
    setBag([]);
    setError("");
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          onClose();
          setReceipt(null);
          setCopied(false);
        }
      }}
    >
      <DialogContent className="store-modal bag-modal">
        <div className="drawer-head">
          <span className="eyebrow">LAYMON / YOUR EDIT</span>
          <DialogTitle>
            {receipt ? "Order Confirmed" : checkout ? "Make it yours." : "Your Lineup"}
          </DialogTitle>
          <DialogDescription>
            {receipt
              ? "A mock receipt. No real order or payment was sent."
              : checkout
                ? "NEPAL DELIVERY / FRONTEND DEMO"
                : `${bag.reduce((n, i) => n + i.quantity, 0)} pieces. Endless possibilities.`}
          </DialogDescription>
        </div>
        {receipt ? (
          <div className="receipt">
            <div className="receipt-check">
              <Check size={35} />
            </div>
            <h3>Good choice, {receipt.name.split(" ")[0]}.</h3>
            <p>Your mock lineup is confirmed.</p>
            <div className="receipt-details mono">
              <span>ORDER ID</span>
              <strong>{receipt.id}</strong>
              <span>TOTAL</span>
              <strong>{npr(receipt.total)}</strong>
              <span>STATUS</span>
              <strong>DEMO ONLY</strong>
            </div>
            <p className="muted">
              This is a storefront preview. Nothing was charged, and no order will be delivered.
            </p>
            <button
              className="button primary full"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(receipt.summary);
                  setCopied(true);
                } catch {
                  setError("Copy is unavailable in this browser. Your summary is shown below.");
                }
              }}
            >
              {copied ? "Summary copied" : "Copy order summary"} <Copy size={16} />
            </button>
            {error && (
              <>
                <p role="alert">{error}</p>
                <pre>{receipt.summary}</pre>
              </>
            )}
            <button
              className="button outline full"
              onClick={() => {
                setReceipt(null);
                setCheckout(false);
                onClose();
              }}
            >
              Back to the Rack <ArrowUpRight size={17} />
            </button>
          </div>
        ) : checkout ? (
          <form className="checkout-form" onSubmit={confirm}>
            <button type="button" className="text-button" onClick={() => setCheckout(false)}>
              ← Back to your lineup
            </button>
            <label>
              Full Name
              <input name="name" autoComplete="name" required placeholder="Your full name" />
            </label>
            <label>
              Phone
              <input
                name="phone"
                autoComplete="tel"
                type="tel"
                required
                placeholder="+977 98XXXXXXXX"
              />
            </label>
            <label>
              City / District
              <input name="city" required autoComplete="address-level2" placeholder="Kathmandu" />
            </label>
            <label>
              Street / Landmark
              <input
                name="street"
                required
                autoComplete="street-address"
                placeholder="Help us find your door"
              />
            </label>
            <label>
              Delivery Note
              <textarea name="note" placeholder="Anything we should know? (optional)" />
            </label>
            <div className="field-label">PAYMENT METHOD</div>
            <div className="payment-options">
              <button
                type="button"
                className={payment === "cod" ? "selected" : ""}
                onClick={() => setPayment("cod")}
              >
                Cash on Delivery
              </button>
              <button
                type="button"
                className={payment === "qr" ? "selected" : ""}
                onClick={() => setPayment("qr")}
              >
                QR Payment
              </button>
            </div>
            {payment === "qr" && (
              <div className="qr-demo">
                <div className="qr-placeholder" aria-label="QR placeholder, not a payment code">
                  ▦
                </div>
                <p className="mono">
                  DEMO QR PLACEHOLDER
                  <br />
                  DO NOT SEND PAYMENT
                </p>
                <label>
                  Payment reference / proof
                  <input name="reference" required placeholder="Demo reference number" />
                </label>
              </div>
            )}
            <div className="bag-total">
              <span>Subtotal</span>
              <strong className="mono">{npr(subtotal(bag))}</strong>
            </div>
            <p className="checkout-note mono">MOCK CHECKOUT — NO REAL PAYMENT OR DELIVERY</p>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="button primary full" type="submit" disabled={!bag.length}>
              Confirm Mock Order <ArrowUpRight size={18} />
            </button>
          </form>
        ) : (
          <>
            <div className="bag-items">
              {bag.length === 0 ? (
                <div className="empty-bag">
                  <ShoppingBag size={40} strokeWidth={1} />
                  <h3>A little room for something good.</h3>
                  <p>Your lineup is waiting.</p>
                  <button className="button primary" onClick={onClose}>
                    Explore the Rack <ArrowUpRight size={17} />
                  </button>
                </div>
              ) : (
                bag.map((item) => {
                  const p = productById(item.productId);
                  return (
                    p && (
                      <div className="bag-item" key={`${item.productId}-${item.size}`}>
                        <img src={p.image} alt={p.name} />
                        <div>
                          <h3>{p.name}</h3>
                          <p className="mono">
                            {p.color} / {item.size}
                          </p>
                          <strong className="mono">{npr(p.price)}</strong>
                          <div className="quantity-row">
                            <button
                              aria-label={`Decrease ${p.name} quantity`}
                              onClick={() => update(item, -1)}
                              disabled={item.quantity === 1}
                            >
                              <Minus size={13} />
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              aria-label={`Increase ${p.name} quantity`}
                              onClick={() => update(item, 1)}
                              disabled={item.quantity >= p.stock[item.size]}
                            >
                              <Plus size={13} />
                            </button>
                            <button
                              className="remove"
                              onClick={() => setBag(bag.filter((i) => i !== item))}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  );
                })
              )}
            </div>
            {bag.length > 0 && (
              <>
                <div className="upsell">
                  <span className="eyebrow">PAIR WITH IT</span>
                  <button
                    onClick={() => {
                      const p = productById("black-pants");
                      if (p) {
                        onClose();
                        onInspect(p);
                      }
                    }}
                  >
                    <img src={productById("black-pants")?.image} alt="Matching black sweatpants" />
                    <span>
                      Heavyweight Sweatpants
                      <br />
                      <small className="mono">NPR 1,800</small>
                    </span>
                    <Plus size={18} />
                  </button>
                </div>
                <div className="bag-bottom">
                  <div className="bag-total">
                    <span>Subtotal</span>
                    <strong className="mono">{npr(subtotal(bag))}</strong>
                  </div>
                  <p className="mono checkout-note">DELIVERY TO NEPAL / MOCK CHECKOUT</p>
                  <button className="button primary full" onClick={() => setCheckout(true)}>
                    Continue to Checkout <ArrowUpRight size={18} />
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
