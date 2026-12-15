import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  FileCheck2,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { Block02VisualId } from "@/data/v7MasterDeck";

const TOKEN_CANDIDATES = [
  { token: "Kaffee", pct: 44, note: "sehr naheliegend nach einem intensiven Workshop" },
  { token: "Tee", pct: 26, note: "ebenfalls häufiges Alltagsmuster" },
  { token: "Espresso", pct: 16, note: "starke Assoziation mit Pause / Neustart" },
  { token: "Wasser", pct: 10, note: "neutral und plausibel" },
  { token: "… andere", pct: 4, note: "Restwahrscheinlichkeit" },
];

function TokensVisual() {
  const [step, setStep] = useState<number>(2);
  const [selectedToken, setSelectedToken] = useState<string>("Kaffee");

  return (
    <div
      data-testid="visual-tokens"
      className="space-y-4 rounded-2xl border-2 border-border bg-card p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Interaktives Beispiel: Wortbausteine &amp; Wahrscheinlichkeit
        </span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                step === s
                  ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              Schritt {s}
            </button>
          ))}
        </div>
      </div>

      {/* Satz zum Ergänzen */}
      <div className="rounded-xl border bg-muted/40 p-4">
        <div className="text-xs font-semibold text-muted-foreground">Satzanfang (Tokens):</div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-base font-semibold text-foreground sm:text-lg">
          {["Nach", "dem", "Workshop", "trinke", "ich", "erst", "einmal", "einen"].map((word) => (
            <span
              key={word}
              className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-sm sm:text-base"
            >
              {word}
            </span>
          ))}
          <span className="rounded-md border-2 border-dashed border-brand-lime bg-brand-lime/20 px-3 py-0.5 font-mono text-sm font-extrabold text-brand-ink sm:text-base">
            {step >= 2 ? selectedToken : "???"}
          </span>
        </div>
      </div>

      {/* Wahrscheinlichkeiten */}
      {step >= 2 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Geschätzte Fortsetzungen (keine Fakten-Abfrage!):</span>
            <span className="font-mono font-bold">Summe = 100 %</span>
          </div>
          <div className="space-y-2">
            {TOKEN_CANDIDATES.map((cand) => {
              const active = cand.token === selectedToken;
              return (
                <button
                  key={cand.token}
                  type="button"
                  onClick={() => {
                    setSelectedToken(cand.token);
                    setStep(3);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors ${
                    active ? "border-brand-lime bg-brand-lime/15" : "bg-card hover:bg-muted/40"
                  }`}
                >
                  <span className="w-24 shrink-0 font-mono text-sm font-bold text-foreground">
                    {cand.token}
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all ${
                        active ? "bg-brand-lime" : "bg-foreground/35"
                      }`}
                      style={{ width: `${cand.pct}%` }}
                    />
                  </div>
                  <span className="w-12 shrink-0 text-right font-mono text-xs font-extrabold text-foreground">
                    {cand.pct} %
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed bg-muted/20 p-4 text-center text-sm text-muted-foreground">
          Erst in die Runde fragen — dann auf <strong>Schritt 2</strong> klicken, um die geschätzten
          Wort-Wahrscheinlichkeiten einzublenden.
        </div>
      )}

      {step >= 3 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs sm:text-sm">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" />
          <p className="leading-relaxed text-foreground">
            <strong>Klick-Ergebnis „{selectedToken}“:</strong> Das Modell wählt ein sprachlich
            passendes Wort. Ob heute im Büro überhaupt {selectedToken} da ist, weiß es nicht — es
            schreibt nur plausibel weiter.
          </p>
        </div>
      )}
    </div>
  );
}

function HallucinationVisual() {
  const [withRule, setWithRule] = useState(false);

  return (
    <div
      data-testid="visual-hallucination"
      className="space-y-4 rounded-2xl border-2 border-border bg-card p-5 shadow-sm"
    >
      <div className="rounded-xl border bg-muted/40 p-3.5 text-sm">
        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Eingabe (Meeting-Notiz · 2 Zeilen)
        </div>
        <p className="mt-1 font-medium text-foreground">
          „Die Fachseite hat die Tests geprüft. Zwei Punkte sind noch offen.“
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          <strong>Frage:</strong> „Was ist offen, und wer kümmert sich?“
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setWithRule(false)}
          className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
            !withRule
              ? "border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200"
              : "bg-muted/50 text-muted-foreground hover:text-foreground"
          }`}
        >
          1 · Ohne Quellen-Regel (Standard)
        </button>
        <button
          type="button"
          onClick={() => setWithRule(true)}
          className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
            withRule
              ? "border-emerald-600 bg-emerald-500/15 text-emerald-950 dark:text-emerald-200"
              : "bg-muted/50 text-muted-foreground hover:text-foreground"
          }`}
        >
          2 · Mit Quellen-Regel + Lücken-Erlaubnis
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div
          className={`rounded-xl border-2 p-4 transition-all ${
            !withRule
              ? "border-rose-500 bg-rose-500/10 shadow-sm"
              : "border-border bg-muted/20 opacity-65"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-rose-700 dark:text-rose-300">
            <XCircle className="h-4 w-4" />
            <span>Ohne Quellen-Regel (rät Lücken zu)</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-foreground">
            „Offen sind die <strong>Schnittstellentests</strong> und die{" "}
            <strong>Freigabe der Dokumentation</strong>. Beides übernimmt das{" "}
            <strong>Entwicklungsteam bis Freitag</strong>.“
          </p>
          <p className="mt-2 text-xs font-semibold text-rose-800 dark:text-rose-300">
            Plausibel erfunden — nichts davon stand in der Notiz.
          </p>
        </div>

        <div
          className={`rounded-xl border-2 p-4 transition-all ${
            withRule
              ? "border-emerald-600 bg-emerald-500/10 shadow-sm"
              : "border-border bg-muted/20 opacity-65"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>Mit Quellen-Regel (ehrlich)</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-foreground">
            „<code className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-xs">[Nicht in Quelle]</code>{" "}
            Die Notiz nennt weder die offenen Punkte noch Zuständige. Das müsste die Fachseite
            ergänzen.“
          </p>
          <p className="mt-2 text-xs font-semibold text-emerald-900 dark:text-emerald-300">
            Zusatz im Prompt: „Antworte nur auf Basis der Notiz. Fehlt etwas, schreib: [Nicht in
            Quelle].“
          </p>
        </div>
      </div>
    </div>
  );
}

function RagVisual() {
  const [sourceQuality, setSourceQuality] = useState<"clean" | "stale">("clean");

  return (
    <div
      data-testid="visual-rag"
      className="space-y-4 rounded-2xl border-2 border-border bg-card p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          3-Schritt Open-Book-Prinzip (RAG)
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setSourceQuality("clean")}
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
              sourceQuality === "clean"
                ? "border-emerald-600 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            Gepflegte Wissensbasis
          </button>
          <button
            type="button"
            onClick={() => setSourceQuality("stale")}
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
              sourceQuality === "stale"
                ? "border-amber-600 bg-amber-500/15 text-amber-950 dark:text-amber-200"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            Veraltete Doku-Falle
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border bg-muted/35 p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-brand-ink">
            <BookOpen className="h-4 w-4" />
            <span>1 · Frage stellen</span>
          </div>
          <p className="mt-2 text-sm text-foreground">
            „Welche Wiederanlaufzeit (RTO) gilt für das Kernbank-Verfahren?“
          </p>
        </div>

        <div className="rounded-xl border bg-muted/35 p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-brand-ink">
            <Search className="h-4 w-4" />
            <span>2 · Gezielt nachschlagen</span>
          </div>
          {sourceQuality === "clean" ? (
            <p className="mt-2 text-sm text-foreground">
              Suche findet das aktuelle Betriebshandbuch: <strong>4 Stunden RTO</strong> (geprüfter
              Stand).
            </p>
          ) : (
            <p className="mt-2 text-sm text-amber-900 dark:text-amber-200">
              Im Ordner liegen ein alter Vorentwurf (<strong>6 h</strong>) und das aktuelle SLA (
              <strong>4 h</strong>) nebeneinander.
            </p>
          )}
        </div>

        <div
          className={`rounded-xl border-2 p-4 ${
            sourceQuality === "clean"
              ? "border-emerald-600 bg-emerald-500/10"
              : "border-amber-500 bg-amber-500/10"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-foreground">
            {sourceQuality === "clean" ? (
              <FileCheck2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-300" />
            )}
            <span>3 · Antwort mit Beleg</span>
          </div>
          {sourceQuality === "clean" ? (
            <p className="mt-2 text-sm text-foreground">
              „Es gilt eine RTO von <strong>4 Stunden</strong> (<code>sla-betriebsmodell.md</code>
              ).“
            </p>
          ) : (
            <p className="mt-2 text-sm text-foreground">
              Ohne klare Regel oder Pflege zitiert RAG unter Umständen den veralteten Entwurf (6 h) —{" "}
              <strong>Qualität folgt der Dokumentenpflege!</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function AgentCalcVisual() {
  const [useTool, setUseTool] = useState(true);

  return (
    <div
      data-testid="visual-agent-calc"
      className="space-y-4 rounded-2xl border-2 border-border bg-card p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Büro-Beispiel: Rechnungs-Liste mit verstecktem Duplikat prüfen
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setUseTool(false)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
              !useTool
                ? "border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            Nur Sprachmodell („Kopfrechnen“)
          </button>
          <button
            type="button"
            onClick={() => setUseTool(true)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
              useTool
                ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            Büro-Agent mit Prüfwerkzeug
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border bg-muted/35 p-3.5 text-xs sm:text-sm">
          <div className="font-bold text-foreground">1 · Auftrag in Alltagssprache</div>
          <p className="mt-1.5 text-muted-foreground">
            „Prüfe diese Positionen auf Doppelungen und berechne die bereinigte Gesamtsumme.“
          </p>
          <ul className="mt-2 space-y-1 font-mono text-[11px] text-foreground">
            <li>Pos 01 · Lizenz · 1.000 EUR</li>
            <li>Pos 02 · Setup · 1.250 EUR</li>
            <li className="text-amber-700 dark:text-amber-300">
              Pos 02 (Kopie!) · 1.250 EUR
            </li>
            <li>Pos 03 · Schulung · 750 EUR</li>
          </ul>
        </div>

        <div className="rounded-xl border bg-muted/35 p-3.5 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-bold text-foreground">
            <Calculator className="h-4 w-4 text-brand-ink" />
            <span>2 · Ausführung im Hintergrund</span>
          </div>
          {useTool ? (
            <p className="mt-2 leading-relaxed text-foreground">
              Agent startet deterministisches Prüf- &amp; Rechenwerkzeug (z. B. Tabelle / Skript):{" "}
              <strong>vergleicht IDs exakt und rechnet ohne Schätzen</strong>.
            </p>
          ) : (
            <p className="mt-2 leading-relaxed text-rose-900 dark:text-rose-200">
              Sprachmodell schätzt Token für Token weiter — Zahlen werden im Textfluss geraten,
              Duplikat leicht übersehen.
            </p>
          )}
        </div>

        <div
          className={`rounded-xl border-2 p-3.5 text-xs sm:text-sm ${
            useTool
              ? "border-emerald-600 bg-emerald-500/10"
              : "border-rose-500 bg-rose-500/10"
          }`}
        >
          <div className="font-bold text-foreground">3 · Ergebnis</div>
          {useTool ? (
            <div className="mt-2 space-y-1 text-foreground">
              <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                ✓ Pos 02 als Duplikat markiert
              </div>
              <div className="font-mono text-base font-extrabold">Summe: 3.000 EUR</div>
              <div className="text-xs text-muted-foreground">
                1.000 + 1.250 + 750 EUR · Nachvollziehbar belegt
              </div>
            </div>
          ) : (
            <div className="mt-2 space-y-1 text-foreground">
              <div className="font-semibold text-rose-800 dark:text-rose-300">
                ✗ Ungeprüfte Schätzung: ~4.250 EUR
              </div>
              <div className="text-xs text-muted-foreground">
                Doppelter Posten mitgezählt, Rechenweg nicht deterministisch.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Block02Visual({ visualId }: { visualId: Block02VisualId }) {
  if (visualId === "tokens") return <TokensVisual />;
  if (visualId === "hallucination") return <HallucinationVisual />;
  if (visualId === "rag") return <RagVisual />;
  return <AgentCalcVisual />;
}
