import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { fallbackEditorialImage } from "@/data/mockStore";

type BoundaryProps = { children: ReactNode };
type BoundaryState = { hasError: boolean; message: string };

export class ErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  override state: BoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, message: error.message || "Unexpected rendering error." };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("LAYMON ErrorBoundary:", error, info);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground px-6">
          <div className="max-w-md w-full border border-border p-8 text-center bg-card">
            <span className="eyebrow justify-center mb-4">LAYMON / RECOVERY</span>
            <h1 className="display-font text-5xl font-bold tracking-tight mb-3">
              Frame Interrupted.
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: "" })}
              className="btn-obsidian w-full"
            >
              <RefreshCw size={15} /> Reload Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export type EditorialImageProps = {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  objectFit?: "cover" | "contain";
  objectPosition?: string;
  loading?: "lazy" | "eager";
  priority?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  fallbackSrc?: string;
  fallbackLabel?: string;
  draggable?: boolean;
};

export function EditorialImage({
  src,
  alt,
  className = "",
  wrapperClassName = "",
  objectFit = "cover",
  objectPosition = "50% 50%",
  loading,
  priority = false,
  fetchPriority,
  fallbackSrc = fallbackEditorialImage,
  fallbackLabel = "LAYMON®",
  draggable = false,
}: EditorialImageProps) {
  const effectiveLoading = loading ?? (priority ? "eager" : "lazy");
  const effectiveFetchPriority = fetchPriority ?? (priority ? "high" : undefined);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const prevSrcRef = useRef(src);
  const [currentSrc, setCurrentSrc] = useState(src);
  const [loaded, setLoaded] = useState(priority);
  const [failed, setFailed] = useState(false);
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    if (prevSrcRef.current !== src) {
      prevSrcRef.current = src;
      setCurrentSrc(src);
      setLoaded(priority);
      setFailed(false);
      setTriedFallback(false);
    }
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src, priority]);

  return (
    <div className={`relative overflow-hidden bg-secondary ${wrapperClassName}`}>
      {!loaded && !failed && <div className="media-skeleton absolute inset-0" aria-hidden="true" />}
      {failed ? (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center border border-border bg-secondary"
          role="img"
          aria-label={alt}
        >
          <span className="display-font text-2xl font-bold tracking-tight text-foreground/80">
            {fallbackLabel}
          </span>
          <span className="mono text-[9px] text-muted-foreground mt-2 inline-flex items-center gap-1">
            STUDIO ARCHIVE <ArrowUpRight size={10} />
          </span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={currentSrc}
          alt={alt}
          loading={effectiveLoading}
          fetchPriority={effectiveFetchPriority}
          draggable={draggable}
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (fallbackSrc && !triedFallback && currentSrc !== fallbackSrc) {
              setTriedFallback(true);
              setCurrentSrc(fallbackSrc);
            } else {
              setFailed(true);
            }
          }}
          style={{ objectFit, objectPosition }}
          className={`w-full h-full transition-all duration-700 ease-out ${
            loaded ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-md scale-[1.03]"
          } ${className}`}
        />
      )}
    </div>
  );
}
