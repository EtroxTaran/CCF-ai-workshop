import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WorkshopStepId } from "@/types/workshop";

export const ONBOARDING_STORAGE_KEY = "v7-ccf-tour-seen-v1";

export interface OnboardingTourProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectStep?: (step: WorkshopStepId) => void;
  autoOpen?: boolean;
}

const TOUR_STATIONS: {
  selectors: string[];
  title: string;
  body: string;
  stepHint?: WorkshopStepId;
}[] = [
  {
    selectors: [
      '[data-tour="goal-tool-matrix"]',
      '[data-testid="goal-tool-matrix"]',
      '[data-tour="tool-mode"]',
    ],
    title: "1 · Ziel & Werkzeug wählen",
    body: "Wähle dein Ziel (Prompting, App bauen, Präsentation oder KI im Arbeitsalltag) und dein Werkzeug (Web-Chat, Desktop & Projects, IDE oder Code-Agent) — umschalten geht jederzeit.",
    stepHint: "start",
  },
  {
    selectors: ['[data-tour="step-nav"]', '[data-tour="step-nav-mobile"]'],
    title: "2 · Workshop in 4 klaren Schritten",
    body: "Schritte 01–03 zeigen den Aha-Kern zu besseren Prompts, Leitplanken & Wissensnetzen. In Schritt 04 folgt dein gewähltes Ziel-Labor mit lokaler Output-Prüfung.",
  },
  {
    selectors: ['[data-tour="checklist-trigger"]'],
    title: "3 · Echte Ergebnis-Nachweise",
    body: "Hier siehst du deinen Fortschritt über echte Nachweise (Setup, Methoden-Vergleich, Debug-Test, Output-Validator, Ziel-Rubrik & Hausregel).",
  },
  {
    selectors: ['[data-tour="help-trigger"]'],
    title: "4 · Hilfe, Glossar & FAQ",
    body: "Unklare Begriffe wie „Markdown (.md)“, „SCQA“ oder „Halluzination“? Ein Klick auf Hilfe öffnet Erklärungen, Direkt-Links und die Tool-Matrix.",
  },
];

function findVisibleTarget(selectors: string[]): { el: HTMLElement; matchedSelector: string } | null {
  for (const sel of selectors) {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return { el, matchedSelector: sel };
  }
  return null;
}

export function OnboardingTour({
  open,
  onOpenChange,
  onSelectStep,
  autoOpen = false,
}: OnboardingTourProps) {
  const prefersReduced = useReducedMotion();
  const [idx, setIdx] = useState<number>(0);
  const [rect, setRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
    isBottomNav: boolean;
  } | null>(null);
  const [cardHeight, setCardHeight] = useState<number>(220);
  const dialogCardRef = useRef<HTMLDivElement | null>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);
  const attemptedStepHintRef = useRef<string | null>(null);

  const station = TOUR_STATIONS[idx] || TOUR_STATIONS[0];

  useEffect(() => {
    if (!autoOpen || typeof window === "undefined") return;
    try {
      if (localStorage.getItem(ONBOARDING_STORAGE_KEY) === "1") return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => onOpenChange(true), 450);
    return () => window.clearTimeout(timer);
  }, [autoOpen, onOpenChange]);

  function dismiss() {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    attemptedStepHintRef.current = null;
    onOpenChange(false);
    setIdx(0);
    window.setTimeout(() => prevFocusedRef.current?.focus?.(), 0);
  }

  useEffect(() => {
    if (!open) {
      attemptedStepHintRef.current = null;
      return;
    }
    prevFocusedRef.current = document.activeElement as HTMLElement | null;
    window.setTimeout(() => {
      const firstBtn = dialogCardRef.current?.querySelector("button") as HTMLElement | null;
      firstBtn?.focus();
    }, 20);

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        dismiss();
        return;
      }
      if (e.key === "Tab" && dialogCardRef.current) {
        const focusables = [...dialogCardRef.current.querySelectorAll<HTMLElement>("button, a[href], [tabindex]:not([tabindex='-1'])")];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let timerId: number | undefined;
    function updateRect() {
      const found = findVisibleTarget(station.selectors);
      if (!found) {
        setRect(null);
        return;
      }
      const r = found.el.getBoundingClientRect();
      setRect({
        top: r.top - 4,
        left: r.left - 4,
        width: r.width + 8,
        height: r.height + 8,
        isBottomNav: found.matchedSelector === '[data-tour="step-nav-mobile"]',
      });
    }
    function measure() {
      const found = findVisibleTarget(station.selectors);
      if (!found) {
        if (
          station.stepHint &&
          onSelectStep &&
          attemptedStepHintRef.current !== `${idx}:${station.stepHint}`
        ) {
          attemptedStepHintRef.current = `${idx}:${station.stepHint}`;
          onSelectStep(station.stepHint);
          timerId = window.setTimeout(() => {
            const retryFound = findVisibleTarget(station.selectors);
            if (!retryFound) {
              setRect(null);
              return;
            }
            retryFound.el.scrollIntoView({
              block: "nearest",
              behavior: prefersReduced ? "auto" : "smooth",
            });
            updateRect();
          }, 80);
          return;
        }
        setRect(null);
        return;
      }
      found.el.scrollIntoView({ block: "nearest", behavior: prefersReduced ? "auto" : "smooth" });
      updateRect();
      timerId = window.setTimeout(updateRect, prefersReduced ? 0 : 220);
    }
    measure();
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);
    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [open, idx, station, onSelectStep, prefersReduced]);

  useLayoutEffect(() => {
    if (!open || !dialogCardRef.current) return;
    const h = dialogCardRef.current.offsetHeight;
    if (h > 0 && h !== cardHeight) {
      setCardHeight(h);
    }
  }, [open, idx, rect, cardHeight]);

  if (!open) return null;

  const isLast = idx >= TOUR_STATIONS.length - 1;
  const margin = 16;
  const cardTop = (() => {
    if (!rect || typeof window === "undefined") return undefined;
    const spaceBelow = window.innerHeight - (rect.top + rect.height + 12);
    const shouldPlaceAbove =
      rect.isBottomNav || (spaceBelow < cardHeight + margin && rect.top - cardHeight - 12 >= margin);
    if (shouldPlaceAbove) {
      return Math.max(margin, rect.top - cardHeight - 12);
    }
    return Math.min(window.innerHeight - cardHeight - margin, Math.max(margin, rect.top + rect.height + 12));
  })();
  const cardLeft =
    rect && typeof window !== "undefined"
      ? Math.min(window.innerWidth - Math.min(328, window.innerWidth - 32) - margin, Math.max(margin, rect.left))
      : undefined;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="30-Sekunden-Orientierung"
    >
      {/* Clickable Full-Viewport Backdrop */}
      <div
        onClick={dismiss}
        aria-hidden="true"
        className={rect ? "fixed inset-0" : "fixed inset-0 bg-[#0B0F0A]/70 backdrop-blur-[1px]"}
      />

      {/* Spotlight Ring */}
      {rect && (
        <div
          aria-hidden="true"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 9999px rgba(11, 15, 10, 0.68)",
          }}
          className="pointer-events-none fixed rounded-xl border-2 border-[#A9C23F] transition-all duration-200"
        />
      )}

      {/* Clamped Tooltip Card */}
      <div
        ref={dialogCardRef}
        onClick={(e) => e.stopPropagation()}
        style={
          rect && cardTop !== undefined && cardLeft !== undefined
            ? { top: cardTop, left: cardLeft }
            : undefined
        }
        className={
          rect
            ? "fixed z-50 w-[min(328px,calc(100vw-2rem))] rounded-2xl border border-[#A9C23F]/60 bg-card p-4 text-card-foreground shadow-2xl"
            : "fixed left-1/2 top-1/2 z-50 w-[min(340px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#A9C23F]/60 bg-card p-4 text-card-foreground shadow-2xl"
        }
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-ink">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>
              30-Sekunden-Orientierung · {idx + 1} / {TOUR_STATIONS.length}
            </span>
          </span>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Tour schließen"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="font-display text-sm font-bold text-foreground">{station.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{station.body}</p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {TOUR_STATIONS.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === idx ? "w-4 bg-[#A9C23F]" : "w-1.5 bg-muted-foreground/35"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {idx > 0 ? (
              <Button type="button" size="sm" variant="ghost" onClick={() => setIdx((i) => i - 1)}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Zurück</span>
              </Button>
            ) : (
              <Button type="button" size="sm" variant="ghost" onClick={dismiss}>
                Überspringen
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (isLast) {
                  dismiss();
                } else {
                  const nextStation = TOUR_STATIONS[idx + 1];
                  if (nextStation?.stepHint) onSelectStep?.(nextStation.stepHint);
                  setIdx((i) => i + 1);
                }
              }}
            >
              <span>{isLast ? "Verstanden" : "Weiter"}</span>
              {!isLast && <ArrowRight className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
