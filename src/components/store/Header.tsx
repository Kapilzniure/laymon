import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Moon, Search, Sun, X } from "lucide-react";
import { menuHoverMedia } from "@/data/mockStore";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "@/components/EditorialImage";

const ROUTE_LINKS = [
  { num: "01", label: "Shop All", to: "/shop", media: "shop-grid", sub: "3-WAY DENSITY STUDIO" },
  { num: "02", label: "Campaigns", to: "/campaigns", media: "curved-carousel", sub: "4 THEMATIC CHAPTERS" },
  { num: "03", label: "Lookbook", to: "/lookbook", media: "runway", sub: "DIGITAL MAGAZINE" },
  { num: "04", label: "Infinite Canvas", to: "/canvas", media: "spotlight-wall", sub: "2D MOODBOARD UNIVERSE" },
  { num: "05", label: "Runway Room", to: "/runway", media: "runway", sub: "TRY THE LOOK STAGE" },
  { num: "06", label: "Hanging Rack", to: "/rack", media: "rack", sub: "CHROME PIPE RAIL" },
  { num: "07", label: "333 Color Lab", to: "/333", media: "prism-333", sub: "BUILD YOUR 3-PACK" },
  { num: "08", label: "Backstage BTS", to: "/backstage", media: "journal", sub: "35MM CONTACT SHEET" },
  { num: "09", label: "Archive Vault", to: "/archive", media: "collections", sub: "DROPS 01 → 04" },
  { num: "10", label: "Fit Craft Lab", to: "/fit-studio", media: "fit-studio", sub: "INTERACTIVE FIT DIAL" },
  { num: "11", label: "House of LAYMON", to: "/about", media: "journal", sub: "MADE IN NEPAL" },
] as const;

type HeaderProps = {
  dark: boolean;
  onToggleTheme: () => void;
  onNavigate: (id: string) => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
  onOpenInsider?: () => void;
  bagCount: number;
  bagTotal?: number;
  bagPulse: boolean;
  bagButtonRef: React.RefObject<HTMLButtonElement | null>;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  reduceMotion: boolean;
};

export function Header({
  dark,
  onToggleTheme,
  onOpenSearch,
  onOpenBag,
  bagCount,
  bagPulse,
  bagButtonRef,
  menuOpen,
  setMenuOpen,
}: HeaderProps) {
  const [hoveredMedia, setHoveredMedia] = useState("runway");
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenuOpen]);

  const activeMedia = menuHoverMedia[hoveredMedia] ?? menuHoverMedia["runway"]!;

  const primaryLinks = [
    { label: "Shop", to: "/shop" },
    { label: "Campaigns", to: "/campaigns" },
    { label: "Lookbook", to: "/lookbook" },
    { label: "Rack", to: "/rack" },
    { label: "Canvas", to: "/canvas" },
  ] as const;

  return (
    <>
      <header
        className="sticky top-0 z-50 h-14 px-4 sm:px-8 border-b border-border backdrop-blur-xl grid grid-cols-[1fr_auto_1fr] items-center"
        style={{ background: "var(--glass)" }}
      >
        {/* Left: Crisp Route Links */}
        <div className="flex items-center gap-5">
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5">
            {primaryLinks.map((link) => {
              const isActive = pathname === link.to || pathname.startsWith(`${link.to}/`);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => uiSound.playClick()}
                  className={`meta-label text-[10px] pb-0.5 border-b transition-colors ${
                    isActive
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              uiSound.playClick();
              setMenuOpen(!menuOpen);
            }}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open full menu"}
            className="meta-label text-[10px] text-foreground hover:opacity-65 transition-opacity"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        {/* Center: Crisp LAYMON Wordmark */}
        <Link
          to="/"
          onClick={() => uiSound.playClick()}
          aria-label="LAYMON home"
          className="font-extrabold text-[19px] sm:text-[21px] leading-none tracking-[-0.06em] uppercase select-none"
        >
          LAYMON<sup className="text-[8px] font-semibold tracking-normal relative -top-2 ml-0.5">®</sup>
        </Link>

        {/* Right: Minimal Icons (Search, Theme Toggle, Bag 0) */}
        <div className="flex items-center justify-end gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              uiSound.playClick();
              onOpenSearch();
            }}
            aria-label="Search collection"
            className="w-8 h-8 text-muted-foreground hover:text-foreground transition-colors inline-flex items-center justify-center"
          >
            <Search size={15} strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => {
              uiSound.playClick();
              onToggleTheme();
            }}
            aria-label={dark ? "Switch to bright studio mode" : "Switch to editorial dark mode"}
            className="w-8 h-8 text-muted-foreground hover:text-foreground transition-colors inline-flex items-center justify-center"
          >
            {dark ? <Sun size={15} strokeWidth={1.6} /> : <Moon size={15} strokeWidth={1.6} />}
          </button>

          <button
            ref={bagButtonRef}
            type="button"
            onClick={() => {
              uiSound.playClick();
              onOpenBag();
            }}
            aria-label={`Open bag, ${bagCount} items`}
            className={`meta-label text-[10px] h-8 inline-flex items-center gap-1 transition-transform duration-200 shrink-0 ${
              bagPulse ? "scale-110 text-foreground font-semibold" : "text-foreground hover:opacity-70"
            }`}
          >
            <span>Bag</span>
            <span className="mono text-[10px] tabular-nums">{bagCount}</span>
          </button>
        </div>
      </header>

      {/* Full-Screen Kinetic Takeover Menu (ALL 11 Flagship Routes) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[92] bg-[#070709] text-[#F4F2EC] overflow-hidden flex flex-col justify-between"
          role="dialog"
          aria-modal="true"
          aria-label="LAYMON flagship directory"
        >
          <div className="absolute inset-0 pointer-events-none hidden lg:flex items-center justify-end pr-[7%] opacity-60">
            <div className="w-[40vw] h-[76vh] relative overflow-hidden">
              <EditorialImage
                key={hoveredMedia}
                src={activeMedia.src}
                alt=""
                objectPosition="50% 20%"
                wrapperClassName="w-full h-full"
              />
            </div>
          </div>

          <div className="relative z-10 h-14 px-5 sm:px-8 border-b border-white/10 flex items-center justify-between">
            <span className="meta-label text-white/50">LAYMON DIRECTORY // 11 ROOMS</span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="meta-label text-white inline-flex items-center gap-1.5"
            >
              CLOSE <X size={13} />
            </button>
          </div>

          <div className="relative z-10 flex-1 overflow-y-auto px-6 sm:px-12 py-8 flex flex-col justify-center">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-x-8 max-w-2xl">
              {ROUTE_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onMouseEnter={() => setHoveredMedia(item.media)}
                  onFocus={() => setHoveredMedia(item.media)}
                  onClick={() => {
                    uiSound.playClick();
                    setMenuOpen(false);
                  }}
                  className="group text-left py-2 border-b border-white/10 flex items-baseline justify-between gap-4 hover:pl-2 transition-all"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="mono text-[9.5px] text-white/40">{item.num}</span>
                    <span className="text-xl sm:text-2xl font-light tracking-[-0.03em] text-white/85 group-hover:text-white truncate">
                      {item.label}
                    </span>
                    <span className="hidden sm:inline mono text-[8.5px] text-white/35">
                      {item.sub}
                    </span>
                  </div>
                  <ArrowUpRight size={14} className="text-white/30 group-hover:text-white shrink-0 transition-colors" />
                </Link>
              ))}
            </div>
          </div>

          <div className="relative z-10 px-6 sm:px-12 py-5 border-t border-white/10 flex items-center justify-between meta-label text-white/45">
            <span>MADE IN NEPAL • ESTD 2083/26</span>
            <span>@LAYMON.CLO</span>
          </div>
        </div>
      )}
    </>
  );
}
