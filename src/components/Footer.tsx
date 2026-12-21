import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { uiSound } from "@/lib/sound";

type FooterProps = {
  onNavigate?: (id: string) => void;
  onOpenInsider?: () => void;
  reduceMotion?: boolean;
};

export function Footer(_props: FooterProps) {
  const { addSubscriber } = useLaymonStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subError, setSubError] = useState("");

  return (
    <footer
      id="site-footer"
      className="bg-background text-foreground overflow-hidden pt-24 sm:pt-32 border-t border-border"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-20 sm:pb-28 border-b border-border">
          {/* Left: Email Newsletter */}
          <div className="lg:col-span-4 space-y-5">
            <p className="meta-label text-muted-foreground">STAY IN THE LOOP</p>
            <p className="text-[14px] text-foreground/85 leading-relaxed max-w-xs">
              First access to small-run Kathmandu drops, heavyweight winter fleece, and archive vault pieces.
            </p>

            {subscribed ? (
              <div className="pt-2 inline-flex items-center gap-2 meta-label text-[#23864f]">
                <Check size={13} /> JOINED THE LIST
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!email.trim()) return;
                  setSubError("");
                  try {
                    await addSubscriber(email, "footer");
                    uiSound.playSuccess();
                    setSubscribed(true);
                  } catch (err) {
                    setSubError(err instanceof Error ? err.message : "Invalid email address.");
                  }
                }}
                className="max-w-xs"
              >
                <div className="flex items-center border-b border-foreground/30 focus-within:border-foreground transition-colors">
                  <input
                    id="footer-community"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="flex-1 h-11 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground/60"
                  />
                  <button
                    type="submit"
                    aria-label="Join community"
                    className="h-11 pl-3 inline-flex items-center justify-center text-foreground hover:opacity-60 transition-opacity"
                  >
                    <ArrowRight size={15} />
                  </button>
                </div>
                {subError && <p className="mt-2 text-[11px] text-[#b8324a]">{subError}</p>}
              </form>
            )}
          </div>

          {/* Right: 4-Column Full Multi-Page Directory */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <span className="meta-label text-muted-foreground block mb-4">SHOP &amp; ROOMS</span>
              <ul className="space-y-2.5 text-[12.5px] text-foreground/80">
                <li><Link to="/shop" className="hover:underline underline-offset-4">Shop All</Link></li>
                <li><Link to="/runway" className="hover:underline underline-offset-4">Runway Stage</Link></li>
                <li><Link to="/rack" className="hover:underline underline-offset-4">Hanging Rail</Link></li>
                <li><Link to="/333" className="hover:underline underline-offset-4">333 Color Lab</Link></li>
                <li><Link to="/fit-studio" className="hover:underline underline-offset-4">Fit Craft Lab</Link></li>
              </ul>
            </div>

            <div>
              <span className="meta-label text-muted-foreground block mb-4">EDITORIAL</span>
              <ul className="space-y-2.5 text-[12.5px] text-foreground/80">
                <li><Link to="/campaigns" className="hover:underline underline-offset-4">Campaigns</Link></li>
                <li><Link to="/lookbook" className="hover:underline underline-offset-4">Lookbook</Link></li>
                <li><Link to="/canvas" className="hover:underline underline-offset-4">Infinite Canvas</Link></li>
                <li><Link to="/backstage" className="hover:underline underline-offset-4">Backstage BTS</Link></li>
                <li><Link to="/archive" className="hover:underline underline-offset-4">Archive Vault</Link></li>
              </ul>
            </div>

            <div>
              <span className="meta-label text-muted-foreground block mb-4">HOUSE</span>
              <ul className="space-y-2.5 text-[12.5px] text-foreground/80">
                <li><Link to="/about" className="hover:underline underline-offset-4">About LAYMON</Link></li>
                <li>Made in Nepal</li>
                <li>Valley Express</li>
                <li>COD &amp; QR Proof</li>
                <li>7-Day Exchange</li>
              </ul>
            </div>

            <div>
              <span className="meta-label text-muted-foreground block mb-4">SOCIAL</span>
              <ul className="space-y-2.5 text-[12.5px] text-foreground/80">
                <li>
                  <a
                    href="https://instagram.com/laymon.clo"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline underline-offset-4"
                  >
                    Instagram ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://tiktok.com/@laymon.clo"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline underline-offset-4"
                  >
                    TikTok ↗
                  </a>
                </li>
                <li className="pt-2">
                  <Link
                    to="/admin"
                    className="meta-label text-[9.5px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    STUDIO OS →
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Wordmark */}
        <div className="pt-10 pb-6 sm:pt-14 sm:pb-8 select-none overflow-hidden">
          <div className="font-extrabold uppercase tracking-[-0.07em] leading-[0.82] text-center text-foreground text-[clamp(3.15rem,17.5vw,17rem)]">
            LAYMON<sup className="text-[0.22em] font-semibold tracking-normal align-super">®</sup>
          </div>
        </div>

        {/* Bottom Legal & Agency Credit Bar */}
        <div className="py-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 meta-label text-[9.5px] text-muted-foreground">
          <span>© 2026 LAYMON NEPAL. ALL RIGHTS RESERVED.</span>
          <span>@LAYMON.CLO</span>
          <span className="text-foreground/80">DIGITAL FLAGSHIP BY CYBICONZ</span>
        </div>
      </div>
    </footer>
  );
}
