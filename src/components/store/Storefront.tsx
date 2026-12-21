import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Menu,
  Moon,
  Pause,
  Play,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Inspector, BagDrawer } from "./ShoppingDrawers";
import campaignLoop from "@/assets/campaign-loop.asset.json";
import {
  campaignImage,
  lookbookImage,
  products,
  looks,
  chapters,
  journal,
  sizes,
  npr,
  addToBag,
  subtotal,
  productById,
  type Product,
  type BagItem,
  type Size,
} from "@/data/mockStore";
export function Storefront() {
  const [hydrated, setHydrated] = useState(false);
  const [dark, setDark] = useState(false);
  const [entry, setEntry] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [color, setColor] = useState("All");
  const [selected, setSelected] = useState<Product | null>(null);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [activeRack, setActiveRack] = useState(0);
  const [activeLook, setActiveLook] = useState(1);
  const [hotspot, setHotspot] = useState(0);
  const [lookSizes, setLookSizes] = useState<Record<string, Size>>({});
  const [chapter, setChapter] = useState(4);
  const [story, setStory] = useState<(typeof journal)[number] | null>(null);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [notice, setNotice] = useState("");
  const [videoMode, setVideoMode] = useState(false);
  const videoUrl = campaignLoop.url;
  const rack = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 80]);
  useEffect(() => {
    setHydrated(true);
    try {
      setDark(localStorage.getItem("laymon-studio") === "dark");
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    if (hydrated) {
      try {
        localStorage.setItem("laymon-studio", dark ? "dark" : "light");
      } catch {}
    }
  }, [dark, hydrated]);
  const scroll = (id: string) => {
    setEntry(false);
    setMobileMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  };
  const add = (p: Product, s: Size) => {
    setBag((current) => addToBag(current, p.id, s));
    setNotice(`${p.name} / ${s} added to your lineup`);
  };
  const inspect = (p: Product) => {
    setSelected(p);
    setSearchOpen(false);
  };
  const openBag = () => {
    setNotice("");
    setCheckout(false);
    setBagOpen(true);
  };
  const rackMove = (direction: number) => {
    const next = Math.max(0, Math.min(products.length - 1, activeRack + direction));
    setActiveRack(next);
    rack.current
      ?.querySelector(`[data-rack-index="${next}"]`)
      ?.scrollIntoView({
        behavior: reduce ? "instant" : "smooth",
        block: "nearest",
        inline: "center",
      });
  };
  const look = looks[activeLook] ?? looks[0]!;
  const lookProducts = look.items.map(productById).filter((p): p is Product => !!p);
  const filtered = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (color === "All" || p.color === color) &&
      (p.name + " " + p.color).toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="storefront" data-testid={hydrated ? "store-ready" : "store-loading"}>
        <div className="top-note mono">
          <span>MADE IN NEPAL. WORN EVERYWHERE.</span>
          <span>
            ESTD 2083/26 <span className="tiny-dot" /> DROP 04 IS LIVE
          </span>
        </div>
        <header className="header">
          <nav aria-label="Main navigation">
            {["Rack", "Lookbook", "Drops", "Journal"].map((link, i) => (
              <button
                onClick={() => scroll(["rack", "lookbook", "drops", "journal"][i] ?? "rack")}
                key={link}
              >
                {link}
              </button>
            ))}
          </nav>
          <button
            className="mobile-menu icon-button"
            aria-label="Open navigation"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            <Menu size={21} />
          </button>
          <button
            className="wordmark"
            onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" })}
            aria-label="LAYMON home"
          >
            LAYMON<span>®</span>
          </button>
          <div className="header-actions">
            <button
              className="icon-button theme-toggle"
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Switch to light studio" : "Switch to dark studio"}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="icon-button"
              aria-label="Search the collection"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={19} />
            </button>
            <button
              className="bag-trigger"
              aria-label={`Open bag, ${bag.reduce((n, i) => n + i.quantity, 0)} items`}
              onClick={openBag}
            >
              Bag{" "}
              <span className="bag-count mono">
                {String(bag.reduce((n, i) => n + i.quantity, 0)).padStart(2, "0")}
              </span>
              <span className="header-total mono">{npr(subtotal(bag))}</span>
              <ShoppingBag className="bag-icon" size={18} />
            </button>
          </div>
        </header>
        {mobileMenu && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {["Rack", "Lookbook", "Drops", "Journal"].map((link) => (
              <button key={link} onClick={() => scroll(link.toLowerCase())}>
                {link}
                <ArrowUpRight size={20} />
              </button>
            ))}
          </nav>
        )}
        <main>
          <div className="campaign-meta mono">
            <span>COLLECTION 04 — THE BOXY CHAPTER</span>
            <span>
              KATHMANDU, NEPAL <span>27°42′ N 85°19′ E</span>
            </span>
          </div>
          <section className="hero" ref={hero}>
            <motion.img
              style={{ y: heroY }}
              className="hero-image"
              src={campaignImage}
              alt="LAYMON black and burgundy streetwear on a Kathmandu concrete rooftop"
              width={1536}
              height={1024}
              fetchPriority="high"
            />
            {videoMode && videoUrl && (
              <video
                className="hero-image"
                src={videoUrl}
                poster={campaignImage}
                autoPlay
                muted
                loop
                playsInline
                aria-label="LAYMON silent campaign loop"
                onError={() => {
                  setVideoMode(false);
                  setNotice("Campaign video could not load. The photograph is still available.");
                }}
              />
            )}
            <div className="hero-shade" />
            <div className="hero-top mono">
              <span>
                <span className="live-dot" /> THE NEW UNIFORM
              </span>
              <span>01 / 04</span>
            </div>
            <div className="hero-content">
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
              >
                <span className="eyebrow hero-eyebrow">NOT LOUD. JUST LAYMON.</span>
                <h1>
                  BOXY FIT.
                  <br />
                  BUILT IN
                  <br />
                  <span>NEPAL.</span>
                </h1>
                <p>
                  Heavyweight comfort. Uncompromising shape.
                  <br />
                  For the streets you call home.
                </p>
                <div className="hero-ctas">
                  <button className="button hero-button" onClick={() => scroll("rack")}>
                    Explore the Rack <ArrowUpRight size={20} />
                  </button>
                  <button
                    className="hero-secondary"
                    onClick={() => {
                      setCategory("Hoodies");
                      setChapter(4);
                      scroll("drops");
                    }}
                  >
                    Shop Drop 04 <ArrowUpRight size={17} />
                  </button>
                </div>
              </motion.div>
            </div>
            <div className="hero-bottom mono">
              <span>420 GSM / EMBROIDERED / MADE HERE</span>
              <button onClick={() => scroll("rack")}>
                SCROLL TO DISCOVER <ArrowDown size={15} />
              </button>
            </div>
            {videoUrl && (
              <button className="campaign-toggle mono" onClick={() => setVideoMode(!videoMode)}>
                {videoMode ? <Pause size={13} /> : <Play size={13} />}{" "}
                {videoMode ? "STILL / PAUSE FILM" : "PLAY CAMPAIGN FILM"}
              </button>
            )}
          </section>
          <div className="marquee">
            <div className={marqueePaused ? "marquee-track paused" : "marquee-track"}>
              {[0, 1, 2, 3].map((n) => (
                <span key={n}>
                  DROP 04 LIVE <b>✳</b> EMBROIDERED HEAVYWEIGHT <b>✳</b> QR & CASH ON DELIVERY NEPAL{" "}
                  <b>✳</b>
                </span>
              ))}
            </div>
            <button
              aria-label={marqueePaused ? "Play announcement" : "Pause announcement"}
              onClick={() => setMarqueePaused(!marqueePaused)}
            >
              {marqueePaused ? <Play size={13} /> : <Pause size={13} />}
            </button>
          </div>
          <section id="rack" className="rack-section section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">01 / THE COLLECTION</span>
                <h2>Meet your new uniform.</h2>
              </div>
              <p>
                Good weight. Better shape.
                <br />
                Find your piece on the rack.
              </p>
            </div>
            <div className="rack-toolbar">
              <span className="mono">
                <span className="live-dot" /> THE RACK{" "}
                <span className="muted">/ DROP 04 + ESSENTIALS</span>
              </span>
              <div>
                <span className="mono muted drag-label">DRAG TO EXPLORE</span>
                <button
                  className="circle-button"
                  aria-label="Previous garment"
                  onClick={() => rackMove(-1)}
                  disabled={activeRack === 0}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  className="circle-button"
                  aria-label="Next garment"
                  onClick={() => rackMove(1)}
                  disabled={activeRack === products.length - 1}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
            <div className="rack-stage">
              <div className="chrome-rail" />
              <div
                ref={rack}
                className="rack-scroll"
                onScroll={() => {
                  const el = rack.current;
                  if (el) {
                    const width =
                      (el.querySelector("[data-rack-index]") as HTMLElement | null)?.offsetWidth ??
                      240;
                    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
                    setActiveRack(
                      Math.max(
                        0,
                        Math.min(products.length - 1, Math.round(el.scrollLeft / (width + gap))),
                      ),
                    );
                  }
                }}
                onPointerDown={(e) => {
                  if (e.pointerType === "mouse") {
                    const el = e.currentTarget;
                    const start = e.clientX,
                      left = el.scrollLeft;
                    const move = (event: PointerEvent) => {
                      el.scrollLeft = left - (event.clientX - start);
                    };
                    const up = () => {
                      window.removeEventListener("pointermove", move);
                      window.removeEventListener("pointerup", up);
                    };
                    window.addEventListener("pointermove", move);
                    window.addEventListener("pointerup", up);
                  }
                }}
              >
                {products.map((p, i) => (
                  <motion.button
                    className={i === activeRack ? "rack-garment is-active" : "rack-garment"}
                    data-rack-index={i}
                    key={p.id}
                    onClick={() => inspect(p)}
                    animate={{
                      opacity: i === activeRack ? 1 : 0.78,
                      scale: reduce || i !== activeRack ? 1 : 1.02,
                      rotate: reduce || i !== activeRack ? 0 : i % 2 ? 0.7 : -0.7,
                    }}
                    whileHover={reduce ? {} : { y: -7, rotate: i % 2 ? 1.5 : -1.5 }}
                    transition={{ type: "spring", stiffness: 160, damping: 20 }}
                    aria-label={`Inspect ${p.name} ${p.color}`}
                  >
                    <span className="rack-number mono">{String(i + 1).padStart(2, "0")}</span>
                    <img
                      src={p.image}
                      alt={p.name}
                      width={432}
                      height={720}
                      loading="lazy"
                      draggable={false}
                    />
                    <span className="garment-label">
                      <span>{p.name}</span>
                      <span className="mono">{npr(p.price)}</span>
                    </span>
                    <span className="rack-spec mono">
                      {p.color.toUpperCase()} / {p.gsm} GSM <Plus size={14} />
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
            <div className="rack-footer mono">
              <span>HANGING WITH INTENTION.</span>
              <span>
                {String(activeRack + 1).padStart(2, "0")} <span className="muted">/ 09 PIECES</span>
              </span>
              <button onClick={() => scroll("drops")}>
                VIEW ALL PIECES <ArrowUpRight size={15} />
              </button>
            </div>
          </section>
          <section className="manifesto">
            <span className="eyebrow">ROOTED HERE. GOING PLACES.</span>
            <h2>
              Not just what you wear.
              <br />
              <span>How you move through the world.</span>
            </h2>
            <p>
              Born in Nepal. Built with intention. LAYMON is an everyday
              <br className="desktop-break" /> uniform for a generation doing things their own way.
            </p>
            <div className="manifesto-signature mono">
              LAYMON® <span>ESTD 2083/26</span> <span>✳</span> MADE IN NEPAL
            </div>
          </section>
          <section id="lookbook" className="lookbook-section section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">02 / IN GOOD COMPANY</span>
                <h2>One look. Your way.</h2>
              </div>
              <p>
                The pieces work better together.
                <br />
                Tap a number. Make it yours.
              </p>
            </div>
            <div className="lookbook-grid">
              <div className="catwalk">
                <img
                  src={lookbookImage}
                  alt="Three complete LAYMON studio outfits"
                  width={1536}
                  height={1024}
                  loading="lazy"
                />
                <div className="model-highlight" style={{ left: `${activeLook * 33.33}%` }} />
                <div className="look-pins" style={{ left: `${16.66 + activeLook * 33.33}%` }}>
                  {[0, 1, 2].map((n) => (
                    <button
                      key={n}
                      style={{ top: `${32 + n * 16}%` }}
                      className={hotspot === n ? "pin active" : "pin"}
                      onClick={() => setHotspot(n)}
                      aria-label={`Shop outfit item ${n + 1}`}
                    >
                      {n + 1}
                    </button>
                  ))}
                </div>
                <div className="look-switcher">
                  {looks.map((l, i) => (
                    <button
                      className={activeLook === i ? "active" : ""}
                      onClick={() => {
                        setActiveLook(i);
                        setHotspot(0);
                      }}
                      key={l.id}
                    >
                      0{l.id}
                    </button>
                  ))}
                  <span className="mono">SELECT YOUR LOOK</span>
                </div>
                <span className="catwalk-caption mono">THE STUDIO LINEUP / 2026</span>
              </div>
              <div className="look-panel">
                <span className="eyebrow">IN THIS LOOK / 0{look.id}</span>
                <h3>{look.title}</h3>
                <p className="mono muted">{look.subtitle}</p>
                <div className="look-items">
                  {lookProducts.map((p, i) => (
                    <div className={hotspot === i ? "look-item focused" : "look-item"} key={p.id}>
                      <button
                        className="look-item-image"
                        onClick={() => inspect(p)}
                        aria-label={`Inspect look ${p.name}`}
                      >
                        <img src={p.image} alt={p.name} loading="lazy" />
                      </button>
                      <div>
                        <span className="mono muted">
                          0{i + 1} / {p.color.toUpperCase()}
                        </span>
                        <h4>{p.name}</h4>
                        <span className="mono">{npr(p.price)}</span>
                        <div className="look-size-row">
                          {sizes.map((s) => (
                            <button
                              key={s}
                              disabled={p.stock[s] === 0}
                              className={(lookSizes[p.id] ?? "M") === s ? "selected" : ""}
                              onClick={() => setLookSizes({ ...lookSizes, [p.id]: s })}
                            >
                              {s}
                            </button>
                          ))}
                          <button
                            className="look-add"
                            aria-label={`Add ${p.name} from look`}
                            onClick={() => add(p, lookSizes[p.id] ?? "M")}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  className="button primary full"
                  onClick={() => {
                    setBag((current) =>
                      lookProducts.reduce(
                        (acc, p) => addToBag(acc, p.id, lookSizes[p.id] ?? "M"),
                        current,
                      ),
                    );
                    setNotice("The complete look is in your lineup");
                    openBag();
                  }}
                >
                  Complete the Look{" "}
                  <span className="mono">{npr(lookProducts.reduce((n, p) => n + p.price, 0))}</span>
                  <ArrowUpRight size={17} />
                </button>
                <p className="mono look-note">THREE PIECES. ONE CONSIDERED UNIFORM.</p>
              </div>
            </div>
          </section>
          <section id="drops" className="drops-section section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">03 / AN EVOLVING STORY</span>
                <h2>Every drop, a new chapter.</h2>
              </div>
              <span className="mono muted">THE ARCHIVE → THE NOW</span>
            </div>
            <div className="chapters">
              {chapters.map((c, i) => (
                <button
                  className={chapter === c.drop ? "chapter-card active" : "chapter-card"}
                  key={c.drop}
                  onClick={() => {
                    setChapter(c.drop);
                    setCategory(c.category);
                    setColor("All");
                    setQuery("");
                    document
                      .getElementById("catalog")
                      ?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
                  }}
                >
                  <div className="chapter-meta mono">
                    <span>CHAPTER 0{c.drop}</span>
                    <span>{c.drop === 4 ? "LIVE NOW" : "THE ESSENTIALS"}</span>
                  </div>
                  <img src={c.image} alt={c.label} loading="lazy" />
                  <div className="chapter-bottom">
                    <span className="mono">{c.label}</span>
                    <h3>{c.title}</h3>
                    <ArrowUpRight size={23} />
                  </div>
                </button>
              ))}
            </div>
            <div id="catalog" className="catalog-toolbar">
              <div className="catalog-categories">
                {["All", "Hoodies", "Sweatpants", "Tees"].map((c) => (
                  <button
                    className={category === c ? "active" : ""}
                    onClick={() => setCategory(c)}
                    key={c}
                  >
                    {c === "All" ? "All Pieces" : c}{" "}
                    {c === "All" && <span className="mono">09</span>}
                  </button>
                ))}
              </div>
              <button className="filter-button mono" onClick={() => setSearchOpen(true)}>
                <SlidersHorizontal size={15} /> FILTER / SEARCH
              </button>
            </div>
            {(color !== "All" || query) && (
              <div className="filter-summary mono">
                {color !== "All" ? color : ""} {query && `SEARCH: ${query}`}
                <button
                  onClick={() => {
                    setColor("All");
                    setQuery("");
                  }}
                >
                  CLEAR <X size={12} />
                </button>
              </div>
            )}
            <div className="catalog-grid">
              {filtered.map((p) => (
                <article className="product-card" key={p.id}>
                  <button
                    className="product-image"
                    onClick={() => inspect(p)}
                    aria-label={`View ${p.name} ${p.color}`}
                  >
                    <span
                      className={
                        p.badge === "LOW STOCK" ? "product-badge low mono" : "product-badge mono"
                      }
                    >
                      {p.badge}
                    </span>
                    <img
                      src={p.image}
                      alt={`${p.name} in ${p.color}`}
                      width={432}
                      height={720}
                      loading="lazy"
                    />
                    <span className="product-inspect mono">
                      INSPECT PIECE <ArrowUpRight size={16} />
                    </span>
                  </button>
                  <div className="product-card-info">
                    <div>
                      <h3>{p.name}</h3>
                      <p className="mono muted">
                        {p.color.toUpperCase()} / {p.gsm} GSM
                      </p>
                      <span className="mono">{npr(p.price)}</span>
                    </div>
                    <button
                      className="quick-add"
                      aria-label={`Quick add ${p.name} ${p.color}`}
                      onClick={() => inspect(p)}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="no-results">
                No pieces in this edit.
                <button
                  className="text-button"
                  onClick={() => {
                    setCategory("All");
                    setColor("All");
                    setQuery("");
                  }}
                >
                  Reset filters
                </button>
              </div>
            )}
          </section>
          <section id="journal" className="journal-section section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">04 / NOTES FROM HERE</span>
                <h2>From the studio.</h2>
              </div>
              <span className="mono muted">THE PEOPLE. THE PROCESS. THE PLACES.</span>
            </div>
            <div className="journal-grid">
              {journal.map((j) => (
                <button
                  key={j.id}
                  className={`journal-card journal-${j.id}`}
                  onClick={() => setStory(j)}
                >
                  <div className="journal-image">
                    <img src={j.image} alt={j.title} loading="lazy" />
                    <span className="journal-number mono">{j.number}</span>
                  </div>
                  <div className="journal-meta mono">
                    <span>{j.tag}</span>
                    <span>
                      READ STORY <ArrowUpRight size={13} />
                    </span>
                  </div>
                  <h3>{j.title}</h3>
                </button>
              ))}
            </div>
          </section>
          <section className="closing">
            <span className="eyebrow">YOUR NEXT EVERYDAY STARTS HERE.</span>
            <button onClick={() => scroll("rack")}>
              Find your uniform.
              <ArrowUpRight />
            </button>
            <span className="mono">MADE WITH INTENTION. MADE IN NEPAL.</span>
          </section>
        </main>
        <footer>
          <div className="footer-grid">
            <div>
              <span className="footer-logo">LAYMON®</span>
              <p>
                An everyday uniform.
                <br />A homegrown point of view.
              </p>
              <span className="mono">MADE IN NEPAL / ESTD 2083/26</span>
            </div>
            <div>
              <span className="eyebrow">EXPLORE</span>
              {["Rack", "Lookbook", "Drops", "Journal"].map((l) => (
                <button key={l} onClick={() => scroll(l.toLowerCase())}>
                  {l}
                </button>
              ))}
            </div>
            <div>
              <span className="eyebrow">KEEP IN TOUCH</span>
              <a href="https://www.instagram.com/laymon.clo/" target="_blank" rel="noreferrer">
                @laymon.clo <ArrowUpRight size={15} />
              </a>
              <p>Follow the next chapter.</p>
            </div>
            <div>
              <span className="eyebrow">THE GOOD TO KNOW</span>
              <p>
                QR & Cash on Delivery in Nepal.
                <br />
                Delivery & return details coming soon.
              </p>
              <span className="mono muted">THIS IS A MOCK STOREFRONT.</span>
            </div>
          </div>
          <div className="footer-bottom mono">
            <span>© 2026 LAYMON. ALL INTENTIONS RESERVED.</span>
            <span>
              CRAFTED BY{" "}
              <a href="https://cybiconz.com" target="_blank" rel="noreferrer">
                CybiconZ <ArrowUpRight size={12} />
              </a>
            </span>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" })}
            >
              BACK TO TOP ↑
            </button>
          </div>
        </footer>
        {hydrated && entry && (
          <motion.div
            className="entry-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <button
              className="entry-close"
              aria-label="Dismiss studio entry"
              onClick={() => setEntry(false)}
            >
              <X size={14} />
            </button>
            <span className="eyebrow">WELCOME TO THE LAYMON STUDIO</span>
            <button onClick={() => scroll("rack")}>
              <span className="mono">01 /</span> Enter Store <ArrowUpRight size={17} />
            </button>
            <button onClick={() => scroll("lookbook")}>
              <span className="mono">02 /</span> Drop Story <ArrowUpRight size={17} />
            </button>
          </motion.div>
        )}
        {notice && !selected && !bagOpen && !searchOpen && !story && (
          <div className="toast" role="status">
            <Check size={17} />
            <span>{notice}</span>
            <button
              onClick={() => {
                setNotice("");
                openBag();
              }}
            >
              VIEW BAG
            </button>
            <button aria-label="Dismiss notification" onClick={() => setNotice("")}>
              <X size={14} />
            </button>
          </div>
        )}
        <Inspector
          product={selected}
          onClose={() => setSelected(null)}
          onAdd={add}
          onBuy={(p, s) => {
            add(p, s);
            setSelected(null);
            setCheckout(true);
            setBagOpen(true);
          }}
        />
        <BagDrawer
          open={bagOpen}
          onClose={() => setBagOpen(false)}
          bag={bag}
          setBag={setBag}
          onInspect={inspect}
          checkout={checkout}
          setCheckout={setCheckout}
        />
        <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
          <DialogContent className="store-modal search-modal">
            <DialogTitle>Find your piece.</DialogTitle>
            <DialogDescription>Search by name or color, or narrow your edit.</DialogDescription>
            <label className="search-field">
              <Search size={20} />
              <input
                aria-label="Search products"
                placeholder="Hoodie, forest green, heavyweight…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <span className="eyebrow">CATEGORY</span>
            <div className="filter-options">
              {["All", "Hoodies", "Sweatpants", "Tees"].map((c) => (
                <button
                  className={category === c ? "selected" : ""}
                  key={c}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <span className="eyebrow">COLOR</span>
            <div className="filter-options">
              {["All", ...new Set(products.map((p) => p.color))].map((c) => (
                <button
                  key={c}
                  className={color === c ? "selected" : ""}
                  onClick={() => setColor(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="search-results">
              {filtered.slice(0, 4).map((p) => (
                <button key={p.id} onClick={() => inspect(p)}>
                  <img src={p.image} alt="" />
                  <span>
                    {p.name}
                    <small className="mono">
                      {p.color} / {npr(p.price)}
                    </small>
                  </span>
                  <ArrowUpRight size={17} />
                </button>
              ))}
            </div>
            <button
              className="button primary full"
              onClick={() => {
                setSearchOpen(false);
                scroll("catalog");
              }}
            >
              View {filtered.length} Pieces <ArrowUpRight size={18} />
            </button>
          </DialogContent>
        </Dialog>
        <Dialog
          open={!!story}
          onOpenChange={(open) => {
            if (!open) setStory(null);
          }}
        >
          <DialogContent className="store-modal story-modal">
            {story && (
              <>
                <img src={story.image} alt={story.title} />
                <span className="eyebrow">FROM THE STUDIO / {story.tag}</span>
                <DialogTitle>{story.title}</DialogTitle>
                <DialogDescription>{story.body}</DialogDescription>
                <span className="mono muted">LAYMON / SAMPLE EDITORIAL</span>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MotionConfig>
  );
}
