import { useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { newsletterModalImage } from "@/data/mockStore";
import { useLaymonStore } from "@/context/LaymonStoreContext";
import { uiSound } from "@/lib/sound";
import { EditorialImage } from "./EditorialImage";

type NewsletterSplitModalProps = {
  open: boolean;
  onClose: () => void;
};

export function NewsletterSplitModal({ open, onClose }: NewsletterSplitModalProps) {
  const { addSubscriber } = useLaymonStore();
  const [contact, setContact] = useState("");
  const [joined, setJoined] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim() || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await addSubscriber(contact, "insider_modal");
      uiSound.playSuccess();
      setJoined(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to subscribe right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) onClose();
      }}
    >
      <DialogContent className="store-dialog max-w-[780px] p-0 overflow-hidden grid grid-cols-1 sm:grid-cols-2 border border-border">
        {/* Left: Candid Flash Lifestyle Photo */}
        <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[460px] bg-secondary">
          <EditorialImage
            src={newsletterModalImage}
            alt="LAYMON insider campaign portrait"
            objectPosition="50% 25%"
            wrapperClassName="w-full h-full"
          />
          <span className="absolute bottom-3 left-3 mono text-[8px] px-2 py-1 bg-white/90 text-[#111111]">
            DROP 04 // FIRST ACCESS
          </span>
        </div>

        {/* Right: Clean White Editorial Form */}
        <div className="relative p-7 sm:p-10 bg-background text-foreground flex flex-col justify-between">
          <button
            type="button"
            aria-label="Close insider list popup"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 inline-flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X size={16} />
          </button>

          <div className="my-auto py-4">
            <span className="mono text-[9px] text-muted-foreground tracking-[0.16em] block mb-3">
              THE INSIDER LIST
            </span>
            <DialogTitle className="text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.06]">
              A little closer.
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-3 leading-relaxed">
              Private links to 420 GSM boxy drops, secret 333 shade restocks, and Kathmandu studio
              pop-ups—twenty minutes before public release.
            </DialogDescription>

            {joined ? (
              <div className="mt-7 p-4 border border-border bg-card flex items-start gap-3">
                <Check size={16} className="mt-0.5 shrink-0 text-[#23864f]" />
                <div>
                  <p className="text-xs font-medium">You&apos;re on the Insider List.</p>
                  <p className="mono text-[9px] text-muted-foreground mt-1">
                    CONFIRMED ON LAYMON LIST: {contact}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-3">
                <label className="block">
                  <span className="mono text-[8px] text-muted-foreground block mb-1.5">
                    EMAIL OR WHATSAPP (+977)
                  </span>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="you@domain.com or +977 98XXXXXXXX"
                    className="w-full h-11 px-3.5 border border-border-strong bg-background text-foreground text-xs focus:border-foreground focus:outline-none"
                  />
                </label>
                {error && (
                  <p role="alert" className="text-[11px] text-[#b8324a]">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-obsidian w-full justify-between"
                >
                  <span>{submitting ? "Joining…" : "Join the list"}</span>
                  <ArrowRight size={15} />
                </button>
              </form>
            )}
          </div>

          <div className="pt-4 border-t border-border flex items-center justify-between">
            <span className="mono text-[8px] text-muted-foreground">NO SPAM • @LAYMON.CLO</span>
            <button
              type="button"
              onClick={onClose}
              className="mono text-[9px] text-muted-foreground hover:text-foreground underline underline-offset-4"
            >
              Maybe later
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
