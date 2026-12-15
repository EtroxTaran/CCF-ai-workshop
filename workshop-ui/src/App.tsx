import { Suspense, lazy, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DEFAULT_MODULE_ID } from "@/lib/moduleLoader";

const BeamerApp = lazy(() => import("@/pages/BeamerApp").then((m) => ({ default: m.BeamerApp })));
const BeamerPresenterPage = lazy(() =>
  import("@/pages/BeamerPresenterPage").then((m) => ({ default: m.BeamerPresenterPage }))
);
const ParticipantApp = lazy(() =>
  import("@/pages/ParticipantApp").then((m) => ({ default: m.ParticipantApp }))
);
const ModuleHubPage = lazy(() =>
  import("@/pages/ModuleHubPage").then((m) => ({ default: m.ModuleHubPage }))
);
const VaultReaderPage = lazy(() =>
  import("@/pages/VaultReaderPage").then((m) => ({ default: m.VaultReaderPage }))
);
const SlidesDeckPage = lazy(() =>
  import("@/pages/SlidesDeckPage").then((m) => ({ default: m.SlidesDeckPage }))
);

type AppRoute =
  | { kind: "hub" }
  | { kind: "slides"; moduleId: string }
  | { kind: "vault"; moduleId: string; initialDoc?: string }
  | { kind: "beamer"; moduleId: string }
  | { kind: "beamer-presenter"; moduleId: string }
  | { kind: "participant"; moduleId: string };

const STATIC_PATH_DIRS = new Set(["assets", "modules", "icons", "guides", "audio"]);

function safeDecodeSegment(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function parseHashDocParam(hash: string): string | undefined {
  const qIdx = hash.indexOf("?");
  if (qIdx < 0) return undefined;
  const doc = new URLSearchParams(hash.slice(qIdx + 1)).get("doc");
  return doc ? doc.trim() : undefined;
}

function parseAppRoute(): AppRoute {
  if (typeof window === "undefined") {
    return { kind: "participant", moduleId: DEFAULT_MODULE_ID };
  }
  const hash = window.location.hash;
  if (/^#\/hub(?:[/?#]|$)/.test(hash)) {
    return { kind: "hub" };
  }
  const modVault = hash.match(/^#\/m\/([^/?#]+)\/vault(?:[/?#]|$)/);
  if (modVault) {
    return {
      kind: "vault",
      moduleId: safeDecodeSegment(modVault[1]),
      initialDoc: parseHashDocParam(hash),
    };
  }
  if (/^#\/vault(?:[/?#]|$)/.test(hash)) {
    return {
      kind: "vault",
      moduleId: DEFAULT_MODULE_ID,
      initialDoc: parseHashDocParam(hash),
    };
  }
  const modPresenter = hash.match(/^#\/m\/([^/?#]+)\/beamer-presenter(?:[/?#]|$)/);
  if (modPresenter) {
    return { kind: "beamer-presenter", moduleId: safeDecodeSegment(modPresenter[1]) };
  }
  const modBeamer = hash.match(/^#\/m\/([^/?#]+)\/beamer(?:[/?#]|$)/);
  if (modBeamer) {
    return { kind: "beamer", moduleId: safeDecodeSegment(modBeamer[1]) };
  }
  const modSlides = hash.match(/^#\/m\/([^/?#]+)\/slides(?:[/?#]|$)/);
  if (modSlides) {
    return { kind: "slides", moduleId: safeDecodeSegment(modSlides[1]) };
  }
  if (/^#\/m\/[^/?#]+\/hub(?:[/?#]|$)/.test(hash)) {
    return { kind: "hub" };
  }
  const modPart = hash.match(/^#\/m\/([^/?#]+)/);
  if (modPart) {
    return { kind: "participant", moduleId: safeDecodeSegment(modPart[1]) };
  }
  if (/^#\/slides(?:[/?#]|$)/.test(hash)) {
    return { kind: "slides", moduleId: DEFAULT_MODULE_ID };
  }
  if (/^#\/beamer-presenter(?:[/?#]|$)/.test(hash)) {
    return { kind: "beamer-presenter", moduleId: DEFAULT_MODULE_ID };
  }
  if (/^#\/beamer(?:[/?#]|$)/.test(hash)) {
    return { kind: "beamer", moduleId: DEFAULT_MODULE_ID };
  }
  if (!hash || hash === "#") {
    const pathname = window.location.pathname;
    const segments = pathname.split("/").filter(Boolean);
    const hasStaticDir = segments.some((seg) => STATIC_PATH_DIRS.has(seg));
    if (!hasStaticDir) {
      const searchDoc =
        new URLSearchParams(window.location.search).get("doc")?.trim() || undefined;
      const modVaultPath = pathname.match(/(?:^|\/)m\/([^/?#]+)\/vault(?:\/|$)/);
      if (modVaultPath && !STATIC_PATH_DIRS.has(modVaultPath[1])) {
        return {
          kind: "vault",
          moduleId: safeDecodeSegment(modVaultPath[1]),
          initialDoc: searchDoc,
        };
      }
      if (/(?:^|\/)vault(?:\/|$)/.test(pathname)) {
        return { kind: "vault", moduleId: DEFAULT_MODULE_ID, initialDoc: searchDoc };
      }
      const modPresenterPath = pathname.match(/(?:^|\/)m\/([^/?#]+)\/beamer-presenter(?:\/|$)/);
      if (modPresenterPath && !STATIC_PATH_DIRS.has(modPresenterPath[1])) {
        return { kind: "beamer-presenter", moduleId: safeDecodeSegment(modPresenterPath[1]) };
      }
      const modBeamerPath = pathname.match(/(?:^|\/)m\/([^/?#]+)\/beamer(?:\/|$)/);
      if (modBeamerPath && !STATIC_PATH_DIRS.has(modBeamerPath[1])) {
        return { kind: "beamer", moduleId: safeDecodeSegment(modBeamerPath[1]) };
      }
      const modSlidesPath = pathname.match(/(?:^|\/)m\/([^/?#]+)\/slides(?:\/|$)/);
      if (modSlidesPath && !STATIC_PATH_DIRS.has(modSlidesPath[1])) {
        return { kind: "slides", moduleId: safeDecodeSegment(modSlidesPath[1]) };
      }
      if (/(?:^|\/)m\/[^/?#]+\/hub(?:\/|$)/.test(pathname)) {
        return { kind: "hub" };
      }
      const modPartPath = pathname.match(/(?:^|\/)m\/([^/?#]+)(?:\/|$)/);
      if (modPartPath && !STATIC_PATH_DIRS.has(modPartPath[1])) {
        return { kind: "participant", moduleId: safeDecodeSegment(modPartPath[1]) };
      }
      if (/(?:^|\/)slides(?:\/|$)/.test(pathname)) {
        return { kind: "slides", moduleId: DEFAULT_MODULE_ID };
      }
      if (/(?:^|\/)beamer-presenter(?:\/|$)/.test(pathname)) {
        return { kind: "beamer-presenter", moduleId: DEFAULT_MODULE_ID };
      }
      if (/(?:^|\/)beamer(?:\/|$)/.test(pathname)) {
        return { kind: "beamer", moduleId: DEFAULT_MODULE_ID };
      }
      if (/(?:^|\/)hub(?:\/|$)/.test(pathname)) {
        return { kind: "hub" };
      }
    }
  }
  return { kind: "participant", moduleId: DEFAULT_MODULE_ID };
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(parseAppRoute);

  useEffect(() => {
    const sync = () => setRoute(parseAppRoute());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  return (
    <TooltipProvider delayDuration={200}>
      <Suspense
        fallback={
          <div className="flex min-h-dvh items-center justify-center bg-background p-6 text-sm text-muted-foreground">
            Prompt-Werkstatt wird geladen…
          </div>
        }
      >
        {route.kind === "hub" ? (
          <ModuleHubPage />
        ) : route.kind === "slides" ? (
          <SlidesDeckPage key={`slides-${route.moduleId}`} moduleId={route.moduleId} />
        ) : route.kind === "vault" ? (
          <VaultReaderPage
            key={`vault-${route.moduleId}`}
            moduleId={route.moduleId}
            initialDoc={route.initialDoc}
          />
        ) : route.kind === "beamer-presenter" ? (
          <BeamerPresenterPage
            key={`beamer-presenter-${route.moduleId}`}
            moduleId={route.moduleId}
          />
        ) : route.kind === "beamer" ? (
          <BeamerApp key={`beamer-${route.moduleId}`} moduleId={route.moduleId} />
        ) : (
          <ParticipantApp key={`part-${route.moduleId}`} moduleId={route.moduleId} />
        )}
      </Suspense>
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{ className: "font-sans mb-16 lg:mb-0" }}
      />
    </TooltipProvider>
  );
}

export default App;
