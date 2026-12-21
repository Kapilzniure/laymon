import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LaymonStoreProvider } from "../context/LaymonStoreContext";
import { AdminAuthProvider } from "../context/AdminAuthContext";
import { FlagshipProvider } from "../components/store/FlagshipContext";
import { campaignImage } from "../data/mockStore";
import { Toaster } from "sonner";

function NotFoundComponent() {
  return (
    <div className="min-h-screen bg-background text-foreground grid grid-cols-1 lg:grid-cols-2">
      <div className="flex flex-col justify-between p-8 sm:p-16">
        <Link to="/" className="font-extrabold text-xl tracking-[-0.06em] uppercase">
          LAYMON<sup className="text-[8px] ml-0.5">®</sup>
        </Link>

        <div className="my-16 max-w-md">
          <p className="meta-label text-muted-foreground mb-4">ERROR 404 / LOST FRAME</p>
          <h1 className="text-[clamp(2.8rem,6vw,5.4rem)] font-medium tracking-[-0.05em] leading-[0.95]">
            Off the <span className="serif-italic font-normal">Runway.</span>
          </h1>
          <p className="mt-5 text-[14px] leading-relaxed text-muted-foreground">
            The room or silhouette you requested moved off the rail. Step back into the main flagship or browse the infinite canvas.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/"
              className="h-11 px-7 bg-foreground text-background meta-label inline-flex items-center justify-center hover:opacity-85 transition-opacity"
            >
              Return to Store
            </Link>
            <Link
              to="/canvas"
              className="h-11 px-7 border border-foreground/30 hover:border-foreground meta-label inline-flex items-center justify-center transition-colors"
            >
              Infinite Canvas
            </Link>
          </div>
        </div>

        <p className="meta-label text-[9.5px] text-muted-foreground">
          MADE IN NEPAL • @LAYMON.CLO
        </p>
      </div>

      <div className="relative hidden lg:block bg-secondary overflow-hidden">
        <img
          src={campaignImage}
          alt="LAYMON off the runway"
          className="w-full h-full object-cover object-top"
        />
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "LAYMON® — The Streetwear Studio" },
      { name: "description", content: "Homegrown streetwear. Heavyweight comfort. Made in Nepal." },
      { name: "author", content: "CybiconZ" },
      { property: "og:title", content: "LAYMON® — The Streetwear Studio" },
      { property: "og:description", content: "Homegrown streetwear. Heavyweight comfort. Made in Nepal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@laymon.clo" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AdminAuthProvider>
        <LaymonStoreProvider>
          <FlagshipProvider>
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
            {mounted && <Toaster richColors position="top-right" />}
          </FlagshipProvider>
        </LaymonStoreProvider>
      </AdminAuthProvider>
    </QueryClientProvider>
  );
}
