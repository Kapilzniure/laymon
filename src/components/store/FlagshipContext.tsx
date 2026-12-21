import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import {
  productById as mockProductById,
  products as mockProducts,
  type BagItem,
  type FitPreference,
  type Product,
  type Size,
} from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { uiSound } from "@/lib/sound";
import { Header } from "@/components/store/Header";
import { Footer } from "@/components/Footer";
import {
  BagCheckoutDrawer,
  ProductInspectorModal,
  SearchModal,
} from "@/components/BagCheckoutDrawer";

const DEFAULT_FIT: FitPreference = {
  heightCm: 165,
  weightKg: 54,
  vibe: "Boxy Oversized",
  recommendedSize: "M",
  attached: true,
};

type FlyingToken = {
  id: number;
  image: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
};

type FlagshipContextValue = {
  products: Product[];
  getProductById: (id: string) => Product | undefined;
  dark: boolean;
  toggleTheme: () => void;
  bag: BagItem[];
  bagCount: number;
  bagTotal: number;
  savedIds: string[];
  toggleSaved: (id: string) => void;
  fitPref: FitPreference;
  setFitPref: (next: FitPreference) => void;
  recentIds: string[];
  recordViewed: (id: string) => void;
  addSingle: (productId: string, size: Size, originEl?: HTMLElement | null) => void;
  addFullLook: (entries: Array<{ productId: string; size: Size }>, originEl?: HTMLElement | null) => void;
  buyNow: (productId: string, size: Size) => void;
  inspectProduct: (p: Product) => void;
  openBag: () => void;
  openSearch: () => void;
  reduceMotion: boolean;
  bagButtonRef: React.RefObject<HTMLButtonElement | null>;
};

const FlagshipContext = createContext<FlagshipContextValue | null>(null);

export function useFlagship() {
  const ctx = useContext(FlagshipContext);
  if (!ctx) {
    throw new Error("useFlagship must be used inside FlagshipProvider");
  }
  return ctx;
}

export function FlagshipProvider({ children }: { children: ReactNode }) {
  const { products: contextProducts, syncSavedFits } = useLaymonStore();
  const [hydrated, setHydrated] = useState(false);
  const [dark, setDark] = useState(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [fitPref, setFitPref] = useState<FitPreference>(DEFAULT_FIT);
  const [selected, setSelected] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [bagOpen, setBagOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [notice, setNotice] = useState("");
  const [bagPulse, setBagPulse] = useState(false);
  const [flyingTokens, setFlyingTokens] = useState<FlyingToken[]>([]);
  const bagBtnRef = useRef<HTMLButtonElement | null>(null);
  const flyId = useRef(1);
  const reduceMotion = !!useReducedMotion();

  const products = useMemo<Product[]>(() => {
    const source = contextProducts.length > 0 ? contextProducts : mockProducts;
    return source.map((p) => {
      const fresh = mockProductById(p.id);
      if (!fresh) return p;
      return {
        ...p,
        image: fresh.image,
        railImage: fresh.railImage,
        modelImage: fresh.modelImage,
        macroImage: fresh.macroImage,
        shortName: fresh.shortName,
        color: fresh.color,
        colorCode: fresh.colorCode,
        onChromeRail: !!fresh.onChromeRail,
        featuredInGrid: !!fresh.featuredInGrid,
      };
    });
  }, [contextProducts]);

  const getProductById = (id: string) =>
    products.find((p) => p.id === id) ?? mockProductById(id);

  useEffect(() => {
    setHydrated(true);
    try {
      if (localStorage.getItem("laymon-theme-v3") === "dark") setDark(true);
      const sb = localStorage.getItem("laymon-bag-v3");
      if (sb) {
        const parsed = JSON.parse(sb);
        if (Array.isArray(parsed)) setBag(parsed);
      }
      const sm = localStorage.getItem("laymon-saved-v3");
      if (sm) {
        const parsed = JSON.parse(sm);
        if (Array.isArray(parsed)) setSavedIds(parsed);
      }
      const sf = localStorage.getItem("laymon-fit-v3");
      if (sf) {
        const parsed = JSON.parse(sf) as FitPreference;
        if (parsed && typeof parsed.heightCm === "number") setFitPref(parsed);
      }
      const rv = localStorage.getItem("laymon-recent-v1");
      if (rv) {
        const parsed = JSON.parse(rv);
        if (Array.isArray(parsed)) setRecentIds(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("laymon-theme-v3", dark ? "dark" : "light");
    } catch {
      // ignore
    }
  }, [dark, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("laymon-bag-v3", JSON.stringify(bag));
    } catch {
      // ignore
    }
  }, [bag, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("laymon-saved-v3", JSON.stringify(savedIds));
    } catch {
      // ignore
    }
    syncSavedFits(savedIds);
  }, [savedIds, hydrated, syncSavedFits]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("laymon-fit-v3", JSON.stringify(fitPref));
    } catch {
      // ignore
    }
  }, [fitPref, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("laymon-recent-v1", JSON.stringify(recentIds.slice(0, 8)));
    } catch {
      // ignore
    }
  }, [recentIds, hydrated]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(""), 2400);
    return () => window.clearTimeout(t);
  }, [notice]);

  const bagCount = useMemo(() => bag.reduce((n, item) => n + item.quantity, 0), [bag]);
  const bagTotal = useMemo(
    () =>
      bag.reduce(
        (sum, item) => sum + (getProductById(item.productId)?.price ?? 0) * item.quantity,
        0,
      ),
    [bag, products],
  );

  const triggerFlyToBag = (image: string, originEl?: HTMLElement | null) => {
    setBagPulse(true);
    window.setTimeout(() => setBagPulse(false), 520);
    if (reduceMotion || typeof window === "undefined") return;
    const bagRect = bagBtnRef.current?.getBoundingClientRect();
    if (!bagRect) return;
    const srcRect = originEl?.getBoundingClientRect();
    const fromX = srcRect ? srcRect.left + srcRect.width / 2 : window.innerWidth * 0.5;
    const fromY = srcRect ? srcRect.top + srcRect.height / 2 : window.innerHeight * 0.65;
    const id = flyId.current++;
    setFlyingTokens((prev) => [
      ...prev,
      { id, image, fromX, fromY, toX: bagRect.left + bagRect.width / 2, toY: bagRect.top + bagRect.height / 2 },
    ]);
    window.setTimeout(() => {
      setFlyingTokens((prev) => prev.filter((t) => t.id !== id));
    }, 760);
  };

  const addToBagInternal = (cur: BagItem[], productId: string, size: Size, qty = 1): BagItem[] => {
    const p = getProductById(productId);
    if (!p || p.stock[size] === 0) return cur;
    const existing = cur.find((i) => i.productId === productId && i.size === size);
    const maxQty = p.stock[size];
    if (existing) {
      return cur.map((i) =>
        i === existing ? { ...i, quantity: Math.min(maxQty, existing.quantity + qty) } : i,
      );
    }
    return [...cur, { productId, size, quantity: Math.min(maxQty, Math.max(1, qty)) }];
  };

  const addSingle = (productId: string, size: Size, originEl?: HTMLElement | null) => {
    const p = getProductById(productId);
    if (!p || p.stock[size] === 0) return;
    setBag((prev) => addToBagInternal(prev, productId, size, 1));
    uiSound.playSuccess();
    triggerFlyToBag(p.image, originEl);
    setNotice(`${p.shortName} · ${size} added`);
  };

  const addFullLook = (
    entries: Array<{ productId: string; size: Size }>,
    originEl?: HTMLElement | null,
  ) => {
    if (entries.length === 0) return;
    setBag((prev) => entries.reduce((acc, e) => addToBagInternal(acc, e.productId, e.size, 1), prev));
    const lead = getProductById(entries[0]!.productId);
    uiSound.playSuccess();
    if (lead) triggerFlyToBag(lead.image, originEl);
    setNotice(`${entries.length} pieces added to bag`);
  };

  const buyNow = (productId: string, size: Size) => {
    const p = getProductById(productId);
    if (!p || p.stock[size] === 0) return;
    setBag((prev) => addToBagInternal(prev, productId, size, 1));
    uiSound.playSuccess();
    setCheckout(true);
    setBagOpen(true);
  };

  const toggleSaved = (id: string) => {
    uiSound.playClick();
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const recordViewed = (id: string) => {
    setRecentIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 8));
  };

  const value: FlagshipContextValue = {
    products,
    getProductById,
    dark,
    toggleTheme: () => setDark((d) => !d),
    bag,
    bagCount,
    bagTotal,
    savedIds,
    toggleSaved,
    fitPref,
    setFitPref,
    recentIds,
    recordViewed,
    addSingle,
    addFullLook,
    buyNow,
    inspectProduct: (p) => {
      recordViewed(p.id);
      setSelected(p);
    },
    openBag: () => {
      setCheckout(false);
      setBagOpen(true);
    },
    openSearch: () => setSearchOpen(true),
    reduceMotion,
    bagButtonRef: bagBtnRef,
  };

  return (
    <FlagshipContext.Provider value={value}>
      <MotionConfig reducedMotion="user">
        {children}

        {/* Fly-to-Bag Thumbnail Layer */}
        <div className="fixed inset-0 z-[120] pointer-events-none overflow-hidden">
          <AnimatePresence>
            {flyingTokens.map((tok) => (
              <motion.div
                key={tok.id}
                initial={{ x: tok.fromX - 24, y: tok.fromY - 28, scale: 1, opacity: 0.96 }}
                animate={{ x: tok.toX - 14, y: tok.toY - 14, scale: 0.28, opacity: 0.15 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                className="fixed top-0 left-0 w-12 h-14 flex items-center justify-center"
              >
                <img src={tok.image} alt="" className="max-w-full max-h-full object-contain drop-shadow-md" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Minimal Toast */}
        <AnimatePresence>
          {notice && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] px-5 py-2.5 bg-[#111111] dark:bg-foreground text-white dark:text-background meta-label text-[10px] shadow-xl inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Check size={12} /> {notice}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Product Inspector, Search & Frosted Bag Drawer */}
        <ProductInspectorModal
          product={selected}
          onClose={() => setSelected(null)}
          onAdd={(p, size) => {
            addSingle(p.id, size);
            setSelected(null);
          }}
          onBuy={(p, size) => {
            buyNow(p.id, size);
            setSelected(null);
          }}
          savedIds={savedIds}
          onToggleSave={toggleSaved}
          recommendedSize={fitPref.recommendedSize}
        />

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onOpenChange={setSearchOpen}
          query={query}
          setQuery={setQuery}
          category={category}
          setCategory={setCategory}
          onInspect={(p) => {
            recordViewed(p.id);
            setSelected(p);
          }}
        />

        <BagCheckoutDrawer
          open={bagOpen}
          onClose={() => setBagOpen(false)}
          bag={bag}
          setBag={setBag}
          savedIds={savedIds}
          onToggleSave={toggleSaved}
          onInspect={(p) => {
            recordViewed(p.id);
            setSelected(p);
          }}
          checkout={checkout}
          setCheckout={setCheckout}
          fitPref={fitPref}
          onChangeFit={setFitPref}
        />
      </MotionConfig>
    </FlagshipContext.Provider>
  );
}

export function PageShell({
  children,
  hideFooter = false,
  darkPage = false,
}: {
  children: ReactNode;
  hideFooter?: boolean;
  darkPage?: boolean;
}) {
  const { dark, toggleTheme, openBag, openSearch, bagCount, bagTotal, bagButtonRef, reduceMotion } =
    useFlagship();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className={`min-h-screen flex flex-col relative ${
        darkPage ? "bg-[#060608] text-[#F4F2EC]" : "bg-background text-foreground"
      }`}
    >
      <Header
        dark={dark}
        onToggleTheme={toggleTheme}
        onNavigate={(id) => {
          const el = document.getElementById(id);
          el?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
        }}
        onOpenSearch={openSearch}
        onOpenBag={openBag}
        bagCount={bagCount}
        bagTotal={bagTotal}
        bagPulse={false}
        bagButtonRef={bagButtonRef}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        reduceMotion={reduceMotion}
      />

      <main className="flex-1">{children}</main>

      {!hideFooter && (
        <Footer
          onNavigate={(id) => {
            const el = document.getElementById(id);
            el?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
          }}
          reduceMotion={reduceMotion}
        />
      )}
    </div>
  );
}
