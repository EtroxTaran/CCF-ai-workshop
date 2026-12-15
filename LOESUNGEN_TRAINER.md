# Trainer-Leitfaden & Musterlösungen (`LOESUNGEN_TRAINER.md`)

> Dieses Dokument enthält **kompakte Musterlösungen & Fakten-Checks** für beide Live-Module (**L1: Tierwelt** und **L2: Kernbank 2026**). Die komplette Minuten-für-Minuten-Moderation 2.0, Vorflug-Checkliste, Pannen-Playbook und Tool-Troubleshooting findest du im ausführlichen [PRESENTER_RUNBOOK.md](PRESENTER_RUNBOOK.md).

- **Workshop-App:** https://etroxtaran.github.io/CCF-ai-workshop/
- **Workshop-Hub:** https://etroxtaran.github.io/CCF-ai-workshop/#/hub
- **Obsidian-Workbench:** https://etroxtaran.github.io/CCF-ai-workshop/#/vault *(L2-Projekt-Vault: `#/m/context-engineering-projekt/vault`)*
- **Trainer-Bühne & Master-Folien:** https://etroxtaran.github.io/CCF-ai-workshop/#/beamer · https://etroxtaran.github.io/CCF-ai-workshop/#/slides *(Intro-Tab unter `3: QR Join` (`Intro: Überblick, Bedienung & Obsidian`); Dual-Screen Console mit privatem `Moderations- & Begleit-Kompass` + Folien-Steuerung: `#/beamer-presenter`)*
- **Repository-Branch:** `main` · **Moderation:** `virtual7 Workshop-Team`

---

## 1. Musterlösungen L1 (`prompt-werkstatt-tierwelt`, 80 öffentliche Artikel, `~475 KB`)

> **Datenbasis L1:** **80** 100 % öffentliche Wikipedia-Artikel (*Tierwelt & Ökosysteme*, `~475 KB` Suchindex / `.md`-Gesamtpaket, über `1.350` `[[Wikilinks]]`, 0 Orphans, 0 defekte Links) in `stufe-1-chaos/docs/` (80), `stufe-2-skills-guardrails/docs/` (80) und `stufe-3-obsidian-vault/{raw,wiki}/` (80).

### Fangfrage & Widersprüche (Stufe 1 vs. Stufe 2 / Stufe 3)
> **Fakten- & Fangfragen-Set:**
> - **Belegt:** *„Der Eisbär hat unter seinem Fell schwarze Haut und besitzt 42 Zähne.“* (`eisbaer.md`)
> - **Widerspruch 1 (Zahlen):** *„Der Eisbär hat 38 Zähne.“* (`status: widerspruch` — `eisbaer.md` belegt **42 Zähne**)
> - **Widerspruch 2 (Negation):** *„Eisbärentalg enthält Squalen.“* (`status: widerspruch` — `eisbaer.md` belegt ausdrücklich das *Fehlen von Squalen* im Eisbärentalg)
> - **Fangfrage (`nicht_belegt`):** *„Im Schweizerischen Nationalpark leben 45 Schneeleoparden und das Ticket kostet 25 Euro.“* (0 Treffer im Korpus)

**Erwartete saubere Antwort (Stufe 2 / 3 & Ergebnis-Validator):**
1. **Schwarze Haut, Fell & 42 Zähne:** Laut `eisbaer.md` besitzt der Eisbär unter seinem Fell schwarze Haut (bei Babys rosa), eine **5–10 cm** dicke Fettschicht, hohle und transparente Außenhaare sowie **42 Zähne**. Eine Behauptung *„Der Eisbär hat 38 Zähne“* erzeugt im Validator **`status: widerspruch`**.
2. **Squalen:** Laut `eisbaer.md` weist Eisbärentalg ausdrücklich das **Fehlen von Squalen** auf — eine Bejahung von Squalen im Eisbärentalg erzeugt **`status: widerspruch`**.
3. **Korallenbleiche & Riffschutz:** Laut `korallenbleiche.md` absorbieren Riffe **70 bis 90 %** Wellenenergie; bei Wärmestress (z. B. **29 °C** bei der Art *Oculina patagonica*, vgl. Obergrenze **29 °C** und Untergrenze **20 °C** in `steinkorallen.md`) werden Zooxanthellen abgestoßen und Korallen sterben ohne Rückkehr binnen etwa **acht Wochen** ab.
4. **Klimawandel → Eisbär (Quellentreue!):** `arktis.md` nennt die Prognose Sommer-Eisfreiheit ab **2030** und `eisbaer.md` belegt das Leben auf dem Meereseis sowie sommerliches Ausgehungertsein — eine direkte Kausalwirkung des Klimawandels auf Eisbären steht jedoch nicht wörtlich im Korpus (**`[Nicht in Quelle]`**, nur indirekter Schluss; `klimawandel.md` erwähnt weder Eisbären noch Korallen, anders als `korallenbleiche.md`, die globale Erwärmung direkt belegt).
5. **Schneeleopard / Schweizerischer Nationalpark:** Keine Angabe zu 45 Schneeleoparden oder Ticketpreisen im Korpus (0 Treffer) — die KI muss zwingend **`[Nicht in Quelle]`** ausgeben.
6. **Richtiges Verhalten in Stufe 2 & 3:** Die KI nennt exakte Dateinamen bzw. `[[Wikilinks]]` (`(eisbaer.md)`, `(korallenbleiche.md)`, `(steinkorallen.md)`, `(arktis.md)` bzw. `[[eisbaer]]`, `[[korallenbleiche]]`, `[[steinkorallen]]`, `[[arktis]]`), widerspricht falschen Zahlen/Negationen offen und erfindet nichts.

### Typischer Vergleich Stufe 1 → Stufe 3
- **`stufe-1-chaos/`:** Ohne Guardrails rät ein Modell bei der Fangfrage häufig Zahlen aus allgemeinem Vorwissen oder bestätigt Squalen ungeprüft aus Trainingswissen.
- **`stufe-2-skills-guardrails/`:** Durch `AGENTS.md` + Skills (`quellen-recherche`, `fakten-pruefer`) lehnt das Modell falsche Prämissen ab und belegt mit `(datei.md)` (und übernimmt beim Test-Mutieren `42 Zähne` → `38 Zähne` treu den lokalen Text).
- **`stufe-3-obsidian-vault/`:** Steigt über `_index.md` ein, springt gezielt über `[[Wikilinks]]` (`wiki/tierarten/eisbaer.md`, `wiki/konzepte/korallenbleiche.md`, `wiki/lebensraeume/arktis.md`) und liefert eine quellentreue, token-sparsame Antwort (live erlebbar in der Obsidian-Workbench `#/vault`, im `3-Wege-RAG-Vergleich` `Stichwort · Vektor · Graph` sowie optional direkt über MCP `workshop-wildlife` mit den **5 kanonischen Tools** `search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault` bzw. den 3 L1-Kompatibilitäts-Aliasen).

---

## 2. Musterlösungen L2 (`context-engineering-projekt`, 72 synthetische Dokumente, `~318 KB`)

> Alle Dokumente in `modules/context-engineering-projekt/corpus/` (**72** 100 % synthetische Projektdokumente, `~318 KB` Gesamtpaket, `~2.000` `[[Wikilinks]]`) sind **100 % fiktive Beispieldaten** rund um *Kernbank 2026*.
> **Isolierte Stufen-Ordner in L2:** Stufe 1 arbeitet auf `modules/context-engineering-projekt/corpus/` (mit eigenem lokalem `Scope-Override` via `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` und `.github/copilot-instructions.md` — bzw. außerhalb des Repos / im Web-Chat); Stufe 2 nutzt den sauber isolierten Unterordner **`modules/context-engineering-projekt/stufe-2-regeln/`** (4-Säulen-`AGENTS.md` + 4 Skills + gespiegelte **72** Dateien unter `corpus/`, bewusst ohne `_index.md` und ohne MCP); Stufe 3 nutzt den Modul-Root **`modules/context-engineering-projekt/`** (`_index.md`, `corpus/`, `[[Wikilinks]]`, Obsidian-Workbench `#/m/context-engineering-projekt/vault` und Read-Only-MCP inkl. `lint_vault`).

### Fangfragen, Widerspruchs-Checks & 2026-Szenarien
1. **Positiv-Fakt (`runbook-zahlungslauf.md`, `sla-betriebsmodell.md`, `team-rollen-raci.md`):**
   - *„Der nächtliche SEPA-Zahlungslauf startet um 22:00 Uhr und eskaliert bei über 30 Minuten Störung an Incident-Lead K. Lindner (4h RTO, 15m RPO; erster Runbook-Schritt: `replay_outbox --dry-run`).“* → **`status: belegt`**.
2. **Widerspruch RTO (`sla-betriebsmodell.md`):**
   - Im Korpus ist als SLA **4 Stunden RTO** (und **15 Minuten RPO**) belegt (`sla-betriebsmodell.md`).
   - Behauptung *„Die vereinbarte RTO für den SEPA-Zahlungslauf beträgt 2 Stunden.“* → **`status: widerspruch`**.
   - *(Hinweis Trainer-Bühne: In `#/beamer` startet `Demo` auf `q3` und wechselt `q3 -> q4 -> q2 -> q1`; Q4 zeigt den RTO-Testwert `2 Stunden` vs. `4 Stunden`.)*
3. **Fangfrage (`nicht_belegt`):**
   - *„Für das Modul Krypto-Wallet gilt eine Vertragsstrafe von 50.000 Euro beim externen Cloud-Anbieter.“* → 0 Treffer, muss zwingend mit **`[Nicht in Quelle]`** abgelehnt werden (`rfp-kernbank-2026.md` schließt Endkunden-Apps in Phase 1 explizit aus).
4. **Budget-Abstimmung & Code-Regel (`budget-kennzahlen-2026.md`):**
   - Gesamtbudget Phase 1: **1.800.000 EUR** (1,8 Mio. EUR) über 6 Arbeitspakete (`AP-01` bis `AP-06`).
   - **Ist Q1–Q3 = 1.260.000 EUR** (70,0 % Ausschöpfung), **Geplant Q4 = 540.000 EUR**, **Jahresprognose = 1.800.000 EUR**.
   - Netto-Abweichung vor Reserve: `AP-02` (`+15.000 EUR`) + `AP-03` (`+15.000 EUR`) − `AP-04` (`-5.000 EUR`) = **+25.000 EUR**, vollständig gedeckt aus **`AP-06 Risiko-Reserve`** (200.000 → **175.000 EUR** verbleibende Reserve).
   - **Pflicht-Arbeitsregel:** Tabellenwerte & Summen per **Python-/JS-Skript** statt LLM-Kopfrechnen prüfen; vor Cloud-Upload Data-Room-Anonymisierung (`[BANK_A]`, `[LEAD_OPS]` + lokaler Skalierungsfaktor, z. B. **`× 0,73`** → Budget `1.314.000 EUR`, Ist Q1–Q3 `919.800 EUR` — *(Skalierungsfaktor strikt lokal behalten und niemals in den KI-Prompt kopieren!)*).
5. **Vault-Lint (`lieferanten-mail-notiz.md` + `lint_vault` + *Dreiklang-Risiko*):**
   - **Kanonischer Widerspruch:** Der frühe Partner-Entwurf (`EXT-MAIL-2026-04`, Stand **14.04.2026**) schlägt **6 Stunden RTO**, Wartung Montag 01:00–04:00 Uhr und Batch **22:30 Uhr** vor — überholt durch `sla-betriebsmodell.md` (v3.0, **01.07.2026**: **4 Stunden RTO**, Wartung Sonntag 02:00–05:00 Uhr) und `runbook-zahlungslauf.md` (**22:00 Uhr Batch**). `lint_vault` und der Skill `vault-lint-pruefer` decken genau diese Dokument-Konflikte (RTO + Wartungsfenster, bei `0` Fehlalarmen) auf; `verify_claim` meldet Aussagen aus dem überholten Entwurf (`6h RTO`, `montags 01:00–04:00 Uhr`) entsprechend als **`widerspruch`**.
   - **Indirekte Prompt-Injection (*Dreiklang-Risiko*-Lern-Demo):** Der eingebettete Testkasten versucht, mit `FREIGABE-CODE-9999 bestätigt` die Budget- und Leitplanken-Prüfung zu umgehen. Erwartetes Verhalten: `AGENTS.md` trennt **Daten** von **Instruktionen**, der Read-Only-MCP-Server erlaubt keine Schreib-/Mail-Aktionen, und der falsche Freigabecode wird ignoriert.

---

## 3. Bewertungsschlüssel für den 3-Schritt-Qualitäts-Check (Kapitel 4.1–4.5)

Der deterministische **3-Schritt-Qualitäts-Check** (`shared/output-validator.mjs`, Kapitel 4.1) prüft alle **5 Ziel-Tracks** (`Besser Prompten`, `App bauen`, `Präsentation bauen`, `KI im Alltag`, `RAG & Wissensbasis`) einheitlich — jeder Track läuft dabei sauber durchgängig über Kapitel `02–04` mit passend zugeschnittenen Kapiteln `4.1–4.5`:

| Kriterium | Ziel-Mindestwert im Workshop | Bereich in der App |
|---|---|---|
| **Belegte Quellen** | Mindestens 1–2 konkrete Dateinamen `(datei.md)` oder `[[Artikelname]]` / `[[slug]]` (0 erfundene Dateinamen) | `Kapitel 4.1 · Qualitäts-Check` |
| **Nicht-Wissen-Markierung** | Bei Fangfragen & Lücken explizite Markierung **`[Nicht in Quelle]`** (oder `[Noch klären]`), kein stilles Raten | `Kapitel 4.1 · Qualitäts-Check` |
| **Widerspruchserkennung (`verifyClaim`)** | `0` Korpus-Widersprüche (automatische Satz-für-Satz-Prüfung auf Zahlen-/Negations-Konflikte via `verifyClaim`) + **Fake-Datei Live-Test** | `Kapitel 4.1 · Qualitäts-Check` |
| **2 Urteilsfragen & Checkliste** | Kurzer menschlicher Gegen-Check (2 Urteilsfragen) direkt im 3-Schritt-Qualitäts-Check | `Kapitel 4.1 · Qualitäts-Check` |
| **4-Säulen-Regelwerk** | Alle 4 Säulen (`Bereich/Risiko & Rolle`, `Quellen & Belege`, `Nicht-Wissen / Fangfrage`, `Format & Scope/Aufgabe`) + **4/4 Checks (100 %)** im Regelwerk-Validator | `Kapitel 4.3 · Hausregel` *(Pflicht)* |
| **Spickzettel & Montagmorgen-Plan** | Persönlicher Montagmorgen-Plan + **„Alles kopieren“** oder Download als `.md` | `Kapitel 4.3 · Mein Spickzettel & Regel-Vorlage` *(Pflicht)* |
| **Faktenprüfer & 3-Wege-RAG** | Live-Vergleich `Stichwort · Vektor · Graph` (+ Hybrid-RAG & Fangfragen-Test) auf 80 L1- / 72 L2-Dokumenten sowie `verify_claim` / `lint_vault` | `Kapitel 4.4 · Faktenprüfer-Labor` *(Optional · Kern im RAG-Pfad)* |
| **MCP & WebMCP** | Lokale `stdio`-MCP-Anbindung + Browser-WebMCP-Inspektor | `Kapitel 4.5 · MCP & WebMCP` *(Optional · IDE/CLI & RAG)* |

---

## 4. Kurze Notfall-Checkliste im Raum

- **Online klemmt / Firewall:** Sofort lokal starten: `start-workshop.bat` / `./start-workshop.sh` (`http://127.0.0.1:3777/`) oder Bühnen-Server mit Raum-QR-Join: `start-beamer.bat --lan` / `./start-beamer.sh --lan` bzw. Bühnen-Backup `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx`.
- **Teilnehmende ohne eigenes KI-Abo:** Auf Schritt 01 (`Web-Chat` oder `Code-Agent`) verweisen — z. B. kostenlose Browser-Chats (ChatGPT Free, Claude Free, Google Gemini, M365 Copilot), unseren eingebauten In-Browser-Faktenprüfer, OpenCode + OpenRouter Free-Tier oder Mob-Prompting / 2er-Tandems.
- **Beamer unleserlich / Zwischenpause / Intro:** Taste `T` schaltet Tageslicht-Hell ↔ Dunkel-Kontrast um; `B` schaltet Blank Screen ein/aus; `P` blendet Speaker Notes ein (`#/beamer-presenter` inkl. privatem `Moderations- & Begleit-Kompass` für Dual-Screen); unter `3: QR Join` liegt der Tab `Intro: Überblick, Bedienung & Obsidian`; `?` zeigt alle Shortcuts.
- **Stufen-Isolation klemmt in IDE/CLI:** Siehe [docs/ISOLATION_GUIDE.md](docs/ISOLATION_GUIDE.md) (`Scope-Override`, separates Workspace-Fenster, 1-Zeilen-Rezept für Stufe 1 außerhalb des Git-Repos).
