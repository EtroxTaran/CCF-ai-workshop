import { useMemo, useState } from "react";
import { CheckCircle2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { Badge } from "@/components/ui/badge";

export interface AnonymizationDrillCardProps {
  isFinance: boolean;
}

const ANONYMIZATION_RULE = [
  "Anonymisierungs-Regel vor jedem Chat-Input (Scrubbing the Data Room):",
  "1. Ersetze reale Firmen-, Kunden- und Personennamen durch Platzhalter ([BANK_A], [KUNDE_1], [PERSON_A]).",
  "2. Entferne IBANs, Konto-, Vertrags- und Ticketnummern ([IBAN_1], [VERTRAG_X]).",
  "3. Skaliere sensible Euro-Beträge lokal mit deinem eigenen geheimen Faktor (im Drill hier z. B. × 0,73), damit Margen & YoY-Wachstum exakt erhalten bleiben — den Faktor und die Zuordnungstabelle strikt lokal halten und NIEMALS in den Prompt schreiben.",
].join("\n");

export function AnonymizationDrillCard({ isFinance }: AnonymizationDrillCardProps) {
  const [maskTokens, setMaskTokens] = useState(false);
  const [scaleNumbers, setScaleNumbers] = useState(false);

  const entityRaw = isFinance ? "Nordstern Bank AG" : "Alpenblick Logistik GmbH";
  const entityMasked = isFinance ? "[BANK_A]" : "[KUNDE_A]";
  const ibanRaw = isFinance ? "DE89 3704 0044 0532 0130 00" : "DE12 5001 0517 5407 3249 31";
  const metricLabel = isFinance ? "Segment-Ertrag" : "Projekt-Umsatz";

  const SCALE_FACTOR = 0.73;
  const rawRevenue = 1_800_000;
  const rawCost = 1_260_000;
  const rawPrev = 1_500_000;

  const activeScale = scaleNumbers ? SCALE_FACTOR : 1;
  const shownRevenue = Math.round(rawRevenue * activeScale);
  const shownCost = Math.round(rawCost * activeScale);
  const shownPrev = Math.round(rawPrev * activeScale);

  const marginPct = (((shownRevenue - shownCost) / shownRevenue) * 100).toFixed(1).replace(".", ",");
  const yoyPct = (((shownRevenue - shownPrev) / shownPrev) * 100).toFixed(1).replace(".", ",");

  const previewText = useMemo(() => {
    const name = maskTokens ? entityMasked : entityRaw;
    const iban = maskTokens ? "[IBAN_1]" : ibanRaw;
    const fmt = (n: number) => `${n.toLocaleString("de-DE")} EUR`;
    return [
      `Mandant / Institut: ${name}`,
      `Konto-Referenz: ${iban}`,
      `${metricLabel} (2026): ${fmt(shownRevenue)} (Vorjahr: ${fmt(shownPrev)})`,
      `Direkte Kosten (2026): ${fmt(shownCost)}${scaleNumbers ? "  (lokal verhältnis-erhaltend skaliert)" : ""}`,
    ].join("\n");
  }, [
    maskTokens,
    scaleNumbers,
    entityMasked,
    entityRaw,
    ibanRaw,
    metricLabel,
    shownRevenue,
    shownPrev,
    shownCost,
  ]);

  const isFullyScrubbed = maskTokens && scaleNumbers;

  return (
    <section
      data-testid="anonymization-drill-card"
      className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <Lock className="h-3.5 w-3.5" />
            <span>3-Min. Praxis-Drill · Scrubbing the Data Room</span>
            <GlossaryTip id="pii-anonymisierung" label="PII-Schutz?" />
          </div>
          <h3 className="font-display text-lg font-bold text-foreground">
            Daten anonymisieren, ohne Kennzahlen zu verfälschen
          </h3>
          <p className="text-xs text-muted-foreground">
            Aktiviere Token-Masking und Faktor-Skalierung — und prüfe live, dass Marge &amp;
            Vorjahres-Wachstum mathematisch identisch bleiben.
          </p>
        </div>

        <Badge variant={isFullyScrubbed ? "success" : "warning"} className="gap-1 text-xs">
          {isFullyScrubbed ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Sicher für Prompts</span>
            </>
          ) : (
            <span>Rohdaten sichtbar</span>
          )}
        </Badge>
      </div>

      {/* Interactive Toggle Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={maskTokens}
          onClick={() => setMaskTokens((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            maskTokens
              ? "border-brand-lime bg-brand-lime text-brand-obsidian"
              : "bg-muted/40 text-foreground hover:bg-muted"
          }`}
        >
          <span>{maskTokens ? "✓" : "1."} Token-Masking ({entityMasked} / [IBAN_1])</span>
        </button>

        <button
          type="button"
          aria-pressed={scaleNumbers}
          onClick={() => setScaleNumbers((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            scaleNumbers
              ? "border-brand-lime bg-brand-lime text-brand-obsidian"
              : "bg-muted/40 text-foreground hover:bg-muted"
          }`}
        >
          <span>
            {scaleNumbers ? "✓" : "2."} Ratio-Preserving Scaling (lokal · Faktor geheim)
          </span>
        </button>
      </div>

      {/* Live Snippet + Ratio Proof */}
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="space-y-1.5 rounded-xl border bg-muted/30 p-3.5 lg:col-span-7">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Prompt-Eingabe (Vorschau)</span>
            <span className="font-mono">{isFullyScrubbed ? "0 PII" : "Enthält Klardaten"}</span>
          </div>
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-foreground">
            {previewText}
          </pre>
          <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-900 dark:text-amber-200">
            <strong>Wichtig:</strong> Deinen eigenen Skalierungsfaktor und die Zuordnungstabelle
            strikt lokal behalten — <strong>niemals</strong> in die Prompt-Vorschau oder den Chat
            kopieren!
          </p>
        </div>

        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-brand-lime/40 bg-secondary/25 p-3.5 lg:col-span-5">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-ink">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ratio-Beweis (unverändert!)</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Auch mit lokalem Faktor{" "}
              <strong>{scaleNumbers ? "× 0,73 (Demo)" : "× 1,00"}</strong> bleiben alle Verhältnisse
              exakt gleich — wähle in der Praxis deinen eigenen Faktor und halte ihn strikt lokal:
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="rounded-lg border bg-card p-2">
              <div className="text-[10px] text-muted-foreground">Marge</div>
              <div className="num-tabular font-bold text-foreground">{marginPct} %</div>
            </div>
            <div className="rounded-lg border bg-card p-2">
              <div className="text-[10px] text-muted-foreground">YoY-Wachstum</div>
              <div className="num-tabular font-bold text-foreground">+{yoyPct} %</div>
            </div>
          </div>
        </div>
      </div>

      {/* Enterprise vs Consumer AI Quick-Matrix */}
      <div className="grid gap-3 text-xs sm:grid-cols-2">
        <div className="space-y-1 rounded-xl border bg-muted/20 p-3">
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Enterprise AI (Langdock EU / M365 EDP)</span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            EU-Hosting bzw. Tenant-Datenschutz ohne Modell-Training — trotzdem gilt{" "}
            <strong className="text-foreground">Data Minimization</strong>: keine unnötigen IBANs
            oder Klarnamen einfügen.
          </p>
        </div>

        <div className="space-y-1 rounded-xl border bg-muted/20 p-3">
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <Lock className="h-3.5 w-3.5 text-amber-600" />
            <span>Consumer AI (ChatGPT Free / privates Konto)</span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Eingaben können je nach Konto-Einstellung geprüft oder genutzt werden.{" "}
            <strong className="text-foreground">Strikte 0-PII-Pflicht:</strong> immer Token-Masking
            + Faktor-Skalierung anwenden.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-[11px] text-muted-foreground">
          Als wiederverwendbare Anonymisierungs-Regel für Projekte oder Team-Prompts kopieren:
        </span>
        <CopyButton text={ANONYMIZATION_RULE} label="Anonymisierungs-Regel kopieren" variant="outline" />
      </div>
    </section>
  );
}
