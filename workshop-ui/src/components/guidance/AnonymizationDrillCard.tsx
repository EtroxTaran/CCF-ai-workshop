import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { Badge } from "@/components/ui/badge";

export interface AnonymizationDrillCardProps {
  isFinance: boolean;
  trackHint?: string;
}

const ANONYMIZATION_RULE = [
  "Checkliste: Daten anonymisieren (vor dem Upload):",
  "1. Ersetze reale Firmen-, Kunden- und Personennamen durch Platzhalter ([BANK_A], [ANSPRECHPARTNER], [KUNDE_1]).",
  "2. Entferne IBANs, Konto-, Vertrags- und Ticketnummern ([IBAN_1], [VERTRAG_X]).",
  "3. Multipliziere sensible Euro-Beträge vorab lokal mit deinem eigenen geheimen Faktor (z. B. × 0,73), damit Margen und Wachstum prozentual exakt gleich bleiben — den Faktor und die Zuordnungstabelle strikt lokal behalten und NIEMALS in den Chat schreiben.",
].join("\n");

export function AnonymizationDrillCard({ isFinance, trackHint }: AnonymizationDrillCardProps) {
  const [maskTokens, setMaskTokens] = useState(true);
  const [scaleFactor, setScaleFactor] = useState(0.73);

  const entityRaw = isFinance ? "Nordstern Bank AG" : "Alpenblick Logistik GmbH";
  const entityMasked = isFinance ? "[BANK_A]" : "[KUNDE_A]";
  const personRaw = isFinance ? "K. Lindner" : "M. Weber";
  const ibanRaw = isFinance ? "DE89 3704 0044 0532 0130 00" : "DE12 5001 0517 5407 3249 31";
  const metricLabel = isFinance ? "Segment-Ertrag" : "Projekt-Umsatz";

  const rawRevenue = 1_800_000;
  const rawCost = 1_260_000;
  const rawPrev = 1_500_000;

  const isUnscaled = Math.abs(scaleFactor - 1) < 0.005;
  const shownRevenue = Math.round(rawRevenue * scaleFactor);
  const shownCost = Math.round(rawCost * scaleFactor);
  const shownPrev = Math.round(rawPrev * scaleFactor);

  const marginPct = (((shownRevenue - shownCost) / shownRevenue) * 100).toFixed(1).replace(".", ",");
  const yoyPct = (((shownRevenue - shownPrev) / shownPrev) * 100).toFixed(1).replace(".", ",");

  const fmtEur = (n: number) => `${n.toLocaleString("de-DE")} EUR`;

  const beforeText = useMemo(
    () =>
      [
        `Mandant / Firma: ${entityRaw}`,
        `Ansprechpartner: ${personRaw}`,
        `Konto-Referenz: ${ibanRaw}`,
        `${metricLabel} (2026): ${fmtEur(rawRevenue)} (Vorjahr: ${fmtEur(rawPrev)})`,
        `Direkte Kosten (2026): ${fmtEur(rawCost)}`,
      ].join("\n"),
    [entityRaw, personRaw, ibanRaw, metricLabel]
  );

  const afterText = useMemo(() => {
    const name = maskTokens ? entityMasked : entityRaw;
    const person = maskTokens ? "[ANSPRECHPARTNER]" : personRaw;
    const iban = maskTokens ? "[IBAN_1]" : ibanRaw;
    return [
      `Mandant / Firma: ${name}`,
      `Ansprechpartner: ${person}`,
      `Konto-Referenz: ${iban}`,
      `${metricLabel} (2026): ${fmtEur(shownRevenue)} (Vorjahr: ${fmtEur(shownPrev)})`,
      `Direkte Kosten (2026): ${fmtEur(shownCost)}${
        !isUnscaled ? "  (lokal verhältnis-erhaltend skaliert)" : ""
      }`,
    ].join("\n");
  }, [
    maskTokens,
    entityMasked,
    entityRaw,
    personRaw,
    ibanRaw,
    metricLabel,
    shownRevenue,
    shownPrev,
    shownCost,
    isUnscaled,
  ]);

  const isFullyProtected = maskTokens && !isUnscaled;
  const formattedFactor = scaleFactor.toFixed(2).replace(".", ",");

  return (
    <section
      data-testid="anonymization-drill-card"
      className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <Lock className="h-3.5 w-3.5" />
            <span>Praxis-Übung (ca. 3 Min.) · Daten anonymisieren (vor dem Upload)</span>
            <GlossaryTip id="pii-anonymisierung" label="PII-Schutz?" />
          </div>
          <h3 className="font-display text-lg font-bold text-foreground">
            Daten anonymisieren, ohne Kennzahlen zu verfälschen
          </h3>
          <p className="text-xs text-muted-foreground">
            Probiere Platzhalter-Maskierung und den lokalen Skalierungsfaktor aus — und sieh sofort,
            dass Marge und Wachstum prozentual 100 % gleich bleiben.
          </p>
          {trackHint && (
            <div
              data-testid="anon-track-hint"
              className="mt-1.5 rounded-lg border border-brand-lime/40 bg-secondary/35 px-2.5 py-1.5 text-[11px] leading-snug text-foreground"
            >
              {trackHint}
            </div>
          )}
        </div>

        <Badge variant={isFullyProtected ? "success" : "warning"} className="gap-1 text-xs">
          {isFullyProtected ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Sicher für Prompts · 0 PII</span>
            </>
          ) : (
            <span>Rohdaten ungeschützt</span>
          )}
        </Badge>
      </div>

      {/* Interactive Controls: Placeholder Masking + Factor Slider (starts at 0.73) */}
      <div className="grid gap-3 rounded-xl border bg-muted/25 p-3.5 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-2">
          <div className="text-xs font-semibold text-foreground">
            1. Platzhalter-Maskierung (Namen, Person, IBAN)
          </div>
          <button
            type="button"
            aria-pressed={maskTokens}
            data-testid="anon-mask-toggle"
            onClick={() => setMaskTokens((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              maskTokens
                ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                : "bg-card text-foreground hover:bg-muted"
            }`}
          >
            <span>
              {maskTokens ? "✓ Aktiv:" : "Aktivieren:"} Platzhalter-Maskierung ({entityMasked} /
              [ANSPRECHPARTNER] / [IBAN_1])
            </span>
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="anon-scale-slider" className="font-semibold text-foreground">
              2. Verhältnis-erhaltende Faktor-Skalierung (lokal)
            </label>
            <span className="rounded bg-card px-2 py-0.5 font-mono text-xs font-bold text-brand-ink">
              × {formattedFactor}
            </span>
          </div>
          <input
            id="anon-scale-slider"
            data-testid="anon-scale-slider"
            type="range"
            min="0.25"
            max="1.50"
            step="0.01"
            value={scaleFactor}
            onChange={(e) => setScaleFactor(Number(e.target.value))}
            className="w-full accent-[#A9C23F]"
          />
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
            <span>× 0,25</span>
            <button
              type="button"
              onClick={() => setScaleFactor(0.73)}
              className="font-medium text-brand-ink hover:underline"
            >
              Empfohlen: × 0,73
            </button>
            <button
              type="button"
              onClick={() => setScaleFactor(1)}
              className="text-muted-foreground hover:text-foreground hover:underline"
            >
              Original (× 1,00)
            </button>
            <span>× 1,50</span>
          </div>
        </div>
      </div>

      {isUnscaled && (
        <div
          role="alert"
          data-testid="anon-unscaled-warning"
          className="flex items-center gap-2 rounded-xl border border-amber-500/50 bg-amber-500/15 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Bei × 1,00 sind deine echten Beträge noch ungeschützt — wähle einen anderen Faktor (z. B.
            × 0,73)!
          </span>
        </div>
      )}

      {/* Side-by-Side Before -> After */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1.5 rounded-xl border border-rose-500/40 bg-rose-500/5 p-3.5">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-rose-800 dark:text-rose-300">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Vorher (NICHT in den Chat!)</span>
            </span>
            <span className="font-mono">Klardaten</span>
          </div>
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-foreground">
            {beforeText}
          </pre>
        </div>

        <div
          className={`space-y-1.5 rounded-xl border p-3.5 ${
            isFullyProtected
              ? "border-emerald-500/45 bg-emerald-500/5"
              : "border-amber-500/45 bg-amber-500/5"
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-foreground">
            <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Nachher (Sicher für den Chat)</span>
            </span>
            <span className="font-mono text-muted-foreground">
              {isFullyProtected ? "0 PII" : "Noch nicht vollständig"}
            </span>
          </div>
          <pre
            data-testid="anon-after-preview"
            className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-foreground"
          >
            {afterText}
          </pre>
          <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-900 dark:text-amber-200">
            <strong>Wichtig:</strong> Deinen persönlichen Faktor und die Zuordnungstabelle strikt
            lokal behalten — <strong>niemals</strong> mit in den Chat kopieren!
          </p>
        </div>
      </div>

      {/* Why it works: Margins & Percentages stay 100% identical */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-brand-lime/40 bg-secondary/25 p-3.5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-ink">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Warum das funktioniert: Prozente &amp; Margen bleiben 100 % gleich!</span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Weil alle Beträge lokal mit demselben Faktor (<strong>× {formattedFactor}</strong>)
            multipliziert werden, rechnet die KI mit exakt derselben Marge und Wachstumsrate — ohne
            jemals echte Euro-Summen zu sehen.
          </p>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded-lg border bg-card px-3 py-2 text-center">
            <div className="text-[10px] text-muted-foreground">Marge</div>
            <div className="num-tabular font-bold text-foreground">{marginPct} %</div>
          </div>
          <div className="rounded-lg border bg-card px-3 py-2 text-center">
            <div className="text-[10px] text-muted-foreground">Wachstum</div>
            <div className="num-tabular font-bold text-foreground">+{yoyPct} %</div>
          </div>
        </div>
      </div>

      {/* Enterprise vs Consumer AI Quick-Matrix */}
      <div className="grid gap-3 text-xs sm:grid-cols-2">
        <div className="space-y-1 rounded-xl border bg-muted/20 p-3">
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Firmen-KI (M365 Copilot EDP)</span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            EU-Hosting bzw. Tenant-Datenschutz ohne Modell-Training — trotzdem gilt{" "}
            <strong className="text-foreground">Datensparsamkeit</strong>: keine unnötigen IBANs
            oder Klarnamen einfügen.
          </p>
        </div>

        <div className="space-y-1 rounded-xl border bg-muted/20 p-3">
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <Lock className="h-3.5 w-3.5 text-amber-600" />
            <span>Privat-Chat (ChatGPT Free / privates Konto)</span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Eingaben können je nach Konto-Einstellung geprüft oder genutzt werden.{" "}
            <strong className="text-foreground">Strikte 0-PII-Pflicht:</strong> immer
            Platzhalter-Maskierung + lokale Faktor-Skalierung anwenden.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-[11px] text-muted-foreground">
          Als wiederverwendbare Anonymisierungs-Checkliste für Projekte oder Team-Notizen kopieren:
        </span>
        <CopyButton
          text={ANONYMIZATION_RULE}
          label="Anonymisierungs-Checkliste kopieren"
          variant="outline"
        />
      </div>
    </section>
  );
}
