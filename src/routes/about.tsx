import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { whiteCubeFrames } from "@/data/mediaLibrary";
import { PageShell } from "@/components/store/FlagshipContext";
import { EditorialImage } from "@/components/EditorialImage";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [{ title: "House of LAYMON — Made in Nepal" }],
  }),
  component: AboutPage,
});

const FAQS = [
  {
    q: "Where is LAYMON made?",
    a: "Every hoodie, crop, tee, and wide-leg silhouette is designed, cut, sewn, and embroidered in small batches in Nepal. LAYMON is a legally registered Nepali streetwear studio.",
  },
  {
    q: "How does Cash on Delivery & QR Payment work?",
    a: "Orders inside Kathmandu Valley and across Nepal support both Cash on Delivery (COD) and QR payment verification with an optional proof screenshot or transaction reference inside the Bag Drawer.",
  },
  {
    q: "Can I exchange sizes if the fit isn't exact?",
    a: "Yes — we offer a 7-day size exchange on unworn garments with original tags. Use our Fit Craft Lab first to lock in your recommended size automatically.",
  },
  {
    q: "How do I reach LAYMON directly?",
    a: "Message us anytime on Instagram or TikTok at @laymon.clo, or attach your delivery landmark directly in checkout notes.",
  },
];

function AboutPage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <PageShell>
      <article className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <header className="max-w-3xl mb-16">
          <p className="meta-label text-muted-foreground mb-3">ESTD 2083/26 · KATHMANDU, NEPAL</p>
          <h1 className="text-[clamp(2.8rem,6.6vw,6rem)] font-medium tracking-[-0.05em] leading-[0.94]">
            House of <span className="serif-italic font-normal">LAYMON</span>
          </h1>
          <p className="mt-6 text-[16px] sm:text-[18px] leading-relaxed text-foreground/80">
            Born in Kathmandu to prove homegrown streetwear carries international weight. Heavyweight winter fleece, quiet studio restraint, and everyday pigments crafted to live close.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 mono text-[10px] text-[#23864f] dark:text-[#58c982]">
            <ShieldCheck size={14} /> MADE IN NEPAL • LEGALLY REGISTERED BUSINESS
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-24">
          <div className="aspect-[4/5] overflow-hidden bg-secondary">
            <EditorialImage
              src={whiteCubeFrames[1]?.url ?? "/images2/Woman_posing_near_white_doorframe_7645ab62.jpg"}
              alt="LAYMON studio"
              objectPosition="50% 18%"
              wrapperClassName="w-full h-full"
            />
          </div>
          <div className="aspect-[4/5] overflow-hidden bg-secondary">
            <EditorialImage
              src={whiteCubeFrames[2]?.url ?? "/images2/Woman_standing_in_luxury_lobby_f3bca69d.jpg"}
              alt="LAYMON architecture"
              objectPosition="50% 18%"
              wrapperClassName="w-full h-full"
            />
          </div>
        </div>

        {/* FAQ & Client Care */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-16 border-t border-border">
          <div className="lg:col-span-4">
            <p className="meta-label text-muted-foreground mb-2">CLIENT CARE</p>
            <h2 className="text-3xl font-medium tracking-[-0.03em]">Questions &amp; Policy</h2>
            <p className="mt-4 text-[13px] text-muted-foreground leading-relaxed">
              Follow @laymon.clo on Instagram &amp; TikTok for daily studio restocks and drop countdowns.
            </p>
            <p className="mt-8 meta-label text-[9.5px] text-foreground/75">
              DIGITAL FLAGSHIP BY CYBICONZ
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-border border-y border-border">
            {FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="w-full py-5 flex items-center justify-between text-left"
                  >
                    <span className="text-[15px] font-medium">{faq.q}</span>
                    <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <p className="pb-5 text-[13.5px] leading-relaxed text-muted-foreground">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </article>
    </PageShell>
  );
}
