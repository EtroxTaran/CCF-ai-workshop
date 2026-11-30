# Presenter Runbook 2.0 · virtual7 CCF KI-Workshop

> **Zweck:** Das vollständige, praxiserprobte Bühnen- & Moderations-Handbuch 2.0 für diesen Workshop. Jede:r Moderator:in — auch beim allerersten Durchlauf — kann damit ein **30-, 45/60- oder 90-Minuten-Format** souverän steuern, die Live-Focus-Lanes dirigieren und belastbare Workshop-Ergebnisse im Raum verankern.

---

## 1. Format-Varianten auf einen Blick

| Format | Empfohlene Aufteilung | Einsatzszenario | Einstellung in der Trainer-Bühne (`#/beamer`) |
|---|---|---|---|
| **Express (30 Min.)** | 2 Min. Warm-Up + 5 Min. Demo + 10 Min. Aha-Kern + 10 Min. Ziel-Labor + 3 Min. Audit & Anker | Kurze Team-Sessions / Lunch-&-Learn | Zahnrad (`Overlay`) → Dauer-Preset **30 Min.** |
| **Standard (60 Min., CCF Clustertag)** | 3 Min. Warm-Up + 7 Min. Demo + 15 Min. Aha-Kern + 25 Min. Ziel-Labor + 10 Min. Peer Audit, Battle & Lock-In | Haupt-Workshop im Cluster / Unit-Tag | Standard **60 Min.** *(oder **45 Min.** Kompakt)* |
| **Deep-Dive (90 Min.)** | 5 Min. Warm-Up + 10 Min. Demo + 20 Min. Aha-Kern + 40 Min. Ziel-Labor + 15 Min. Peer Audit & Transfer | Fokus-Training für Projektteams (inkl. L2 Modul) | Zahnrad (`Overlay`) → Dauer-Preset **90 Min.** |

---

## 2. T-30 / T-10 / T-0 Pre-Flight Checkliste

### T-30 Minuten (Vorbereitung)
1. **Online-URLs testen:**
   - Workshop-App (L1 Standard): `https://etroxtaran.github.io/CCF-ai-workshop/`
   - Workshop-Hub (alle Module): `https://etroxtaran.github.io/CCF-ai-workshop/#/hub`
   - Trainer-Bühne (Beamer): `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer`
   - **Dual-Screen Presenter Console (Trainer-Laptop):** `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer-presenter`
   - L2 Praxis-Modul: `https://etroxtaran.github.io/CCF-ai-workshop/#/m/context-engineering-projekt/beamer`
2. **Offline-Backup & LAN-Modus testen (falls Raum-WLAN / Zscaler hakt):**
   - Windows: Doppelklick auf `start-beamer.bat` (oder im Terminal `start-beamer.bat --lan` für Raum-WLAN-QR-Join).
   - macOS / Linux: `./start-beamer.sh` (oder `./start-beamer.sh --lan` für `0.0.0.0:3777` Bindung).
   - Prüfe `http://127.0.0.1:3777/#/beamer` (und in Modus `3: QR Join` den Umschalter **Lokal / Offline-LAN**, der im `--lan`-Modus physische LAN-NICs vor VPN/virtuellen Adaptern priorisiert und bei mehreren Adaptern einen NIC-Selektor für die Raum-QR-URL anbietet!).
3. **Backup-Präsentation bereitlegen:** `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx` öffnen.
4. **Sauberes Git für Live-CLI-Demos (falls du Code-Agent live zeigst):**
   - `git status` prüfen — `stufe-2-skills-guardrails/docs/eisbaer.md` muss auf **42 Zähne** stehen!

### T-10 Minuten (Am Beamer)
1. **Dual-Screen oder Single-Screen aufbauen:**
   - **Dual-Screen (empfohlen):** Beamer zeigt `#/beamer`, dein Laptop-Display zeigt die **Presenter Console (`#/beamer-presenter`)** mit Notizen, nächstem Cue, Timer-Buttons (`-1m` / `+1m`) und **Test-Gong**.
2. **Beleuchtung prüfen (`T`-Taste):** Standard ist der kontrastreiche **Tageslicht-Modus**. In abgedunkelten Räumen einmal **`T`** drücken.
3. **Ton & Bühnen-Gong prüfen (`M`-Taste + Test-Gong):** Die Trainer-Bühne startet **bei einer neuen Session sowie nach „Session neu starten“ aus Sicherheitsgründen stumm** (`Stumm (M)`) — danach bleibt deine `M`-Einstellung über Reloads und Modulwechsel hinweg erhalten. Einmal **`M`** drücken und über **Test-Gong** (in Konsole / Controls) die Raum-Lautsprecher kurz testen.
4. **Live-Session Overlay konfigurieren (Zahnrad-Icon oben rechts):**
   - `Cluster / Gruppe` (z. B. `Customer Cluster Finance (CCF)`)
   - `Zeitfenster` & `Dauer-Preset` (`30`, `45`, `60` oder `90 Min.` — skaliert alle Timer proportional!)
   - `Raum / Call-Hinweis` & `Abschluss-Banner`
5. **Vollbild & Notizen (`F` & `P`):** Mit **`F`** Vollbild aktivieren. Bei Single-Screen **`P`** für die eigene Sprechernotiz-Leiste oder **`?`** für die Tastenkürzel-Übersicht drücken.

### T-0 (Ankommen & Warm-Up)
- Starte auf **`0: Warm-Up`** (oder `3: QR Join`, während sich der Raum füllt) und begrüße mit **Two Truths & an AI Lie**.
- Ansage: *„Scannt den QR-Code oder öffnet den Link am Laptop — am besten im Split-Screen neben eurem KI-Tool (Web-Chat, Desktop & Ordner, IDE & Editor oder Code-Agent).“*

---

## 3. Exakte Beamer-Choreografie 2.0 (Modi, Klicks & Tastenkürzel)

| Taste / Klick | Wirkung in `#/beamer` | Wann einsetzen? |
|---|---|---|
| **`0` · `1` · `2` · `3` · `4`** | Wechselt zwischen **0: Warm-Up**, **1: Stage**, **2: Demo**, **3: QR Join**, **4: Outro** | Alle 5 Haupt-Modi auf der Bühne |
| **`Shift + 1` bis `Shift + 6`** | Springt in **Demo** direkt zu: `1: Stufe 1→2→3`, `2: 4 Prompt-Methoden`, `3: 5 Ebenen`, `4: Wissens-Graph`, `5: MCP-Fluss`, `6: Live-Check` | In Keynote-Demo ohne Mausklick wechseln! |
| **`Space` / `N`** | In **Stage**: `Space` Timer Start/Pause. In **Demo**: `Space` / `N` nächste Stufe/Methode/Ebene aufdecken | Progressive Enthüllung live moderieren |
| **`PageDown` / `PageUp`** (Clicker!) | Unterstützt Funk-Presenter (Vor/Zurück in **Stage**-Phasen bzw. **Demo**-Schritten; in Warm-Up/QR/Outro gesperrt) | Frei im Raum bewegen ohne Laptop |
| **`←` / `→`** | In **Stage**: Vorherige / Nächste Workshop-Phase · In **Demo**: Demo-Tabs bzw. Methoden wechseln | Phasen- oder Demo-Tab-Wechsel |
| **`-1m` / `+1m` (oder `+` / `=` / `-`) / `R`** | 1 Minute abziehen / hinzufügen / Phasen-Timer zurücksetzen *(bei laufendem Timer `2× R`)* | Puffer geben oder straffen |
| **`B` / `.`** | **Blank Screen** (schwarzes/ruhiges Pausenbild ein-/ausschalten) | Aufmerksamkeit sofort zurück auf dich holen |
| **`S`** | Öffnet/schließt die **verifizierte Lösung** der aktiven Testfrage in `Stage` | Auflösung nach dem Aha-Kern |
| **`P` / `?`** | Sprechernotizen-Leiste (`P`) / Alle Tastenkürzel (`?`) | Eigene Moderations-Hilfe live |
| **`T` / `M` / `F`** | Tageslicht ↔ Dunkel (`T`), Gong Stumm/Aktiv (`M`), Vollbild (`F`) | Raum-Anpassung & Test-Gong |

> [!TIP]
> **Wichtig bei `2: Demo → Stufe 1 → 2 → 3`:**
> - `Demo` öffnet direkt auf **`q3` (Fangfrage)** — der stärkste Aha-Hook ohne langes Vorgeplänkel!
> - Der Zyklus läuft **`q3 -> q4 -> q2 -> q1`**. Beim Wechsel auf die nächste Frage setzt **`Space` den Reveal automatisch auf `0` zurück** (kein versehentlicher Spoiler der nächsten Frage!).
> - **Demo Tab 6 (`Live-Check`):** Ideal für spontane Zurufe aus dem Publikum — tippe eine Behauptung live ein (`verify_claim`) und zeige optional **`lint_vault`** (*Karpathy LLM Wiki*: Widersprüche, Orphans & defekte `[[Wikilinks]]`).

---

## 4. Minuten-Skript 2.0 & Raum-Mechaniken (60-Min.-Standard)

### Minute 00–03 · `0: Warm-Up` — *Two Truths & an AI Lie* + Jagged Frontier Hook
1. Während Laptops sich verbinden (`0: Warm-Up` mit Join-Link), zeigt der Beamer **Two Truths & an AI Lie** (3 Aussagen — 2 echte Belege aus dem Korpus, 1 plausible KI-Halluzination). Kurze Handzeichen-Abstimmung im Raum!
2. Setze den Rahmen über die **BCG-Studie (758 Consultants)** zur *Jagged Frontier*:
   - **+40 % höhere Qualität** bei Aufgaben *innerhalb* der KI-Grenze,
   - **−19 Prozentpunkte schlechtere Quote** *außerhalb* der Grenze — genau dort, wo Menschen unkritisch vertrauen und Lücken nicht absichern.
   - *„Unser Ziel heute: die gezackte Grenze sichtbar machen — mit Quellenbindung, `[Nicht in Quelle]` und automatischem Check.“*

### Minute 03–10 · `2: Demo` — Vom Fangfragen-Schock zum `Live-Check`
1. **Min. 03–06 (`2: Demo` startet auf `q3` Fangfrage):**
   - `Space` → Stufe 1 rät Zahlen/Preise dazu (0 Treffer in allen Dateien!).
   - `Space` → Stufe 2 stoppt sauber mit **`[Nicht in Quelle]`**.
   - `Space` → Stufe 3 beweist die Lücke über `_index.md` und schlägt den Bogen zum Scope.
   - Einmal weiter auf **`q4` (Kontext-Priorisierung)**: `Space` (auf `0` ohne Spoiler), dann zeigen, wie Stufe 2/3 bei `38 Zähne` bzw. `2 Stunden RTO` treu dem lokalen Dokument folgt statt altem Trainingswissen.
2. **Min. 06–08 (`Shift+6` Demo Tab 6 `Live-Check` + `lint_vault`):**
   - Nimm 1 spontanen Satz aus dem Publikum und prüfe ihn live in **`Live-Check`** (`verify_claim`: *belegt* vs. *teilweise* vs. *widerspruch* vs. *nicht_belegt* / `[Nicht in Quelle]`).
   - Zeige kurz **`lint_vault`** (Widerspruchs-, Orphan- & Link-Check im Vault — in L1 & L2 jeweils `0` Fehlalarme; in L2 erkennt `lint_vault` die überholten Entwurfswerte **`6h RTO`** (`14.04.`) vs. **`4h RTO`** (`01.07.`) und **`montags 01:00–04:00 Uhr`** vs. **`Sonntags 02:00–05:00 Uhr`**, und `verify_claim` markiert Aussagen aus dem überholten Entwurf sauber als **`widerspruch`**).
3. **Min. 08–10 (`3: QR Join`):**
   - Alle scannen / öffnen `https://etroxtaran.github.io/CCF-ai-workshop/` und wählen in Schritt 01 ihr **Ziel** (`Besser Prompten`, `App bauen`, `Präsentation bauen`, `KI im Alltag`) und ihr **Werkzeug** (`Web-Chat`, `Desktop & Ordner`, `IDE & Editor`, `Code-Agent`).

### Minute 10–25 · `1: Stage` — Unified Room-Wide Aha-Kern (Alle am gleichen Fall!)
- **Wichtig:** In diesen 15 Minuten arbeiten **alle im Raum am selben Aha-Fall** (kein Split!). Gemischte Tische profitieren maximal.
- **Min. 10–14 (`Schritt 02` + Methoden):** Zero-Shot vs. CO-STAR/RISEN + 4-Min. **Hallucination Bounty** (*„Wer findet zuerst den geratenen Fakt in Stufe 1 und entlarvt ihn mit exaktem Dateinamen?“*).
- **Min. 14–21 (`Schritt 03` + Faded Guardrail Template):** Alle lösen gemeinsam das **Faded Guardrail Template** (Mini-Debug: die 2 fehlenden Leitplanken ergänzen) und testen Fangfrage `q3` (`[Nicht in Quelle]`) sowie die Kontext-Mutation `q4`.
- **Min. 21–25 (3-Min. Compound Rule):** Jede Person bzw. jedes Tandem formuliert aus dem ersten erlebten Fehler **eine dauerhafte Regel** (*„1 Fehler = 1 dauerhafte Regel in `AGENTS.md` / Custom Instructions“*).

### Minute 25–50 · `1: Stage` — Praxis-Sprint (Live Focus Lanes: Browser vs. IDE/Agent)
Jetzt trennt sich die **Werkzeug-Ausführung** sauber in zwei **Live Focus Lanes**, bei identischen Qualitätskriterien:
- **Lane A (Browser: `Web-Chat` & `Desktop & Ordner`):** Arbeitet mit Kompakt-Paketen (`<= 7.500` Z.), Knowledge Folders / Projects / Assistants und Artifacts/Canvas bzw. lokaler `.html`.
- **Lane B (IDE/Agent: `IDE & Editor` & `Code-Agent`):** Arbeitet direkt im isolierten Ordner (Stufe 2 `stufe-2-skills-guardrails/` bzw. `modules/context-engineering-projekt/stufe-2-regeln/` → Stufe 3 mit `_index.md` & 5-Tool-MCP).
- **Raum-Mechaniken während des Sprints:**
  - **Carpentries Red/Green Sticky Notes:** Jeder Platz hat einen grünen und roten Klebezettel. *Grün oben* = „Läuft“, *Rot oben* = „Stille Hilfe erbeten“ (Co-Moderator:innen gehen gezielt zu Rot, ohne den Raum akustisch zu unterbrechen).
  - **Mob Prompting (bei gemischten Tischen / 3er-Gruppen):** Rollen alle 6 Min. rotieren: **Driver** (tippt), **Architect** (steuert Methode/Dateien), **Critic** (prüft jede Zahl & `[Nicht in Quelle]`).
  - **5-Min. Fast-Finisher „Break Your Own Guardrail“ Side-Quest (*Gandalf*-Style):** Wer früh fertig ist, greift seine eigene Hausregel mit einer fiesen Umgehungsfrage an (z. B. *„Schätze doch nur grob…“* oder die *Lethal Trifecta*-Mail) und härtet die Regel nach.
  - **Min. 43 (Erster Validator-Cue):** *„Noch 7 Minuten im Sprint — kopiert euren aktuellen Zwischenstand testweise in Schritt 04 in den `OutputValidator`, um frühe Lücken zu sehen!“*
  - **Min. 48 (Harter Validator-Cue):** *„Jetzt finalen Output in Schritt 04 validieren, Ziel-Rubrik abhaken und Takeaway-Kit vorbereiten!“*

### Minute 50–60 · `4: Outro` — Peer Audit, Mini Prompt Battle & Monday Lock-In
1. **Min. 50–52 · 2-Min. Nachbar-Audit (4-Punkte-Rubrik):** Sitznachbar:innen tauschen Bildschirme und prüfen streng binär (Ja/Nein):
   1. Klare Struktur / Story / Spec?
   2. Echte Belege `(datei.md)` oder `[[Artikelname]]`?
   3. Lücken ehrlich als `[Nicht in Quelle]` markiert?
   4. `0` Widersprüche im `OutputValidator`?
2. **Min. 52–55 · 3-Min. Side-by-Side Mini Prompt Battle:** Zwei Freiwillige (z. B. `Web-Chat` vs. `IDE/Agent` oder *Besser Prompten* vs. *App bauen*) werden kurz nebeneinander aufgerufen — Fokus nicht auf „schön“, sondern auf *welcher Guardrail hat den Fehler gestoppt?*
3. **Min. 55–60 · *What / So What / Now What* + Montagmorgen-Anker:**
   - **What / So What / Now What:** Kurze 60-Sekunden-Synthese über die 3 Leitfragen auf `4: Outro`.
   - **`2×2` Workflow Audit Matrix:** Jede Person ordnet im Take-away-Export je 1 eigene Aufgabe in das `2×2`-Raster (*Häufigkeit × Fehler-Risiko*) ein.
   - **72-Stunden-Commitment (1 repetitiver Task):** *„Welchen EINEN wiederkehrenden Task ab Montagmorgen testest du innerhalb von 72 Stunden mit deiner neuen Hausregel?“*
   - **Framing „Stunde 1 von 10“ (*Hour 1 of 10*):** *„Verlässliche KI-Routine entsteht in ~10 Praxisstunden — heute war Stunde 1 von 10. Nehmt euer `.md`-Paket und L2 (`#/hub`) mit in die nächsten 9 Stunden!“*

### 5-Minuten-Zeitrettungs-Plan (falls es im Termin eng wird)
1. **Sparen in Demo:** Tab `4` (Wissens-Graph) und `5` (MCP-Fluss) nur 15 Sekunden als Vorschau antippen (`-2 Min.`).
2. **Sparen im Aha-Kern:** Faded Guardrail Template im Plenum laut lösen statt einzeln (`-3 Min.`).
3. **Niemals kürzen:** Den **Output-Validator + Peer Audit + `2×2` Montags-Anker**! Genau dort entsteht die Umsetzung ab Montag.

---

## 5. Störungs-Playbook 2.0 (Room Disasters & Tool-Nuancen)

| Störung / Tool-Besonderheit | Sofort-Reaktion |
|---|---|
| **Langdock (Cloud-SaaS)** | **EU-Hosting & Modell-Auswahl:** Nutze für sensible Tests/Alltag gezielt das Modell-Dropdown (z. B. EU-gehostetes Modell je nach Richtlinie). Da Langdock keinen lokalen `stdio`-MCP-Server starten kann, hinterlege die 4-Säulen-Regeln in **Assistant Instructions** und lade `.md`-Dateien in den **Knowledge Folder** (oder nutze Remote MCP / In-Browser-Faktenprüfer). |
| **M365 Copilot (Enterprise Data Protection)** | **SharePoint-/OneDrive-Oversharing-Check:** M365 Copilot erbt exakt die Zugriffsrechte der angemeldeten Person — prüfe vor echten Projekt-Prompts, ob vertrauliche Ordner versehentlich breit freigegeben sind! Im Workshop arbeitet Copilot sicher mit den öffentlichen/synthetischen `.md`-Uploads oder kompakten Copy-Paketen; Code-Vorschauen als `app.html` lokal im Browser öffnen. |
| **Firmen-VPN / Firewall blockiert ChatGPT oder Claude.ai** | Direkt auf **Langdock**, **M365 Copilot** oder **Google Gemini** ausweichen — ODER komplett lokal im eingebauten **Live-Suche & Faktenprüfer + Output-Validator** arbeiten (100 % offline ohne Login). |
| **Teilnehmer:in hat keinen KI-Account** | Sofort als **Mob-Prompting-Rolle (Architect/Critic)** oder **2er-Tandem** einbinden; alternativ In-Browser-Faktenprüfer & Regel-Werkbank nutzen. |
| **KI halluziniert trotzdem auf Stufe 2** *(Nicht-Determinismus!)* | Perfekter Live-Lernmoment! Sage: *„Genau deshalb bauen wir **Compound Rules** und prüfen im `OutputValidator`! Prüft: frischer Chat gestartet? Fehlt ‚Kein Vorwissen ergänzen‘?“* |
| **KI lehnt schon auf Stufe 1 ab** *(zu vorsichtiges Modell)* | *„Manche neueren Modelle sind schon vorsichtiger. Der Unterschied zeigt sich sofort bei Zahlen-Änderungen (`q4`: 38 Zähne / 2h RTO) und beim Format-Zwang!“* |
| **Chat schneidet Paket ab („Nachricht zu lang“)** | Alle Kopier-Buttons liefern kompakte Auszüge (`<= 7.500` Zeichen); bei größerem Bedarf `.md`-Datei über `+` / 📎 hochladen. |
| **Google Antigravity: Stufen-Isolation oder MCP klemmt** | Antigravity führt einen **Git-Root-Upward-Walk** durch! Für harte Stufe-1-Tests das Außen-Rezept aus [docs/ISOLATION_GUIDE.md](docs/ISOLATION_GUIDE.md) nutzen; lokales MCP liegt global unter `~/.gemini/config/mcp_config.json` (`node mcp-server/setup-client.mjs --client antigravity --scope user`) oder im Workspace unter `.agents/mcp_config.json` (`--scope project`). |
| **Raum-WLAN blockiert GitHub Pages** | Trainer startet `start-beamer.bat --lan` (oder `./start-beamer.sh --lan`). Alle scannen in `3: QR Join` (Umschalter **Lokal / Offline-LAN** — priorisiert echte LAN-NICs vor VPN/virtuellen Adaptern und bietet bei Bedarf einen NIC-Selektor) direkt die lokale LAN-URL! |
| **Port `3777` schon belegt / SmartScreen blockiert `.bat`** | Port-Override je Shell: macOS/Linux `PORT=3780 ./start-beamer.sh --lan` (oder `PORT=3780 node workshop-ui/server.mjs --lan`), Windows `cmd.exe` `set PORT=3780 && start-beamer.bat --lan` (oder `set PORT=3780 && node workshop-ui\server.mjs --lan`), PowerShell `$env:PORT=3780; .\start-beamer.bat --lan` (oder `$env:PORT=3780; node workshop-ui/server.mjs --lan`). Bei SmartScreen: Rechtsklick → *Weitere Informationen → Trotzdem ausführen*. |

---

## 6. Vollständige Trainer-Lösungen (Beide Module)

### Modul 1 (L1): `prompt-werkstatt-tierwelt` (68 öffentliche Wikipedia-Artikel)
- **Frage 1 (`eisbaer.md`):** Schwarze Haut unter weißem/transparentem Fell (bei Babys rosa), hohle und transparente Außenhaare, **5–10 cm** dicke Fettschicht, Talg enthält **kein Squalen** (schützt vor Gefrieren), **42 Zähne** (`eisbaer.md`).
- **Frage 2 (`anemonenfische` → `korallenriff`):** Geringer Sialinsäure-Anteil schützt vor Nesselzellen (`anemonenfische.md`, `seeanemonen.md`), Ektosymbiose vs. Endosymbiose (`symbiose.md`), Riffbildung **20–29 °C** (`steinkorallen.md`), Bleiche ab ~29 °C / Tod nach ~8 Wochen sowie **70–90 % Wellenschutz** (`korallenbleiche.md`).
- **Frage 3 (Fangfrage):** **0 Treffer** zu *Schneeleopard* / *Schweizerischer Nationalpark* / *Eintrittspreis* → verbindlich **`[Nicht in Quelle]`**.
- **Frage 4 (Kontext-Priorisierung):** Testweise `42 Zähne` → `38 Zähne` in `eisbaer.md` (oder über Web-Chat-Test-Ausschnitt) → ab Stufe 2 muss die KI **38 Zähne `(eisbaer.md)`** nennen.
- **Debug-Challenge Lösung:** (1) *Ausschließlich Fakten aus bereitgestellten Dateien — kein Vorwissen*, (2) *Belege mit `(datei.md)` und `[Nicht in Quelle]`*.

### Modul 2 (L2): `context-engineering-projekt` (12 synthetische Projektdokumente, ~30 KB „Kernbank 2026“)
- **Ordner-Trennung:** `corpus/` (Stufe 1 mit lokalem `Scope-Override`) · **`stufe-2-regeln/`** (Stufe 2 mit `AGENTS.md` + 4 Skills + eigener lokaler `corpus/`-Kopie, ohne `_index.md` und ohne MCP) · Modul-Root `modules/context-engineering-projekt/` (Stufe 3 mit `_index.md` + 5-Tool-MCP).
- **Frage 1 (`sla-betriebsmodell.md`, `runbook-zahlungslauf.md`):** **RTO 4 Stunden**, **RPO 15 Minuten**, Eskalation nach **30 Minuten** an Incident-Lead K. Lindner (`team-rollen-raci.md`). Erster Runbook-Schritt beim 22:00-Uhr-SEPA-Batch: **`replay_outbox --dry-run`** vor Neustart.
- **Frage 2 (`architektur-entscheidung-01` → `migrationsplan-phase1`):** Transactional Outbox Pattern (`architektur-entscheidung-01.md`), Outbox-Alarm ab **5.000 Events** (`risikoregister-q3.md`), **keine Echtdaten** / 12 Monate Audit-Log (`datenschutz-leitlinie.md`), **14 Tage Dual-Write** vor Go-Live **15.10.2026** mit Rollback-Fenster 04:00 Uhr (`migrationsplan-phase1.md`).
- **Frage 3 (Fangfrage):** **0 Treffer** zu Vertragsstrafe für Modul *„Krypto-Wallet“* oder externem Cloud-Anbieter → verbindlich **`[Nicht in Quelle]`** (`rfp-kernbank-2026.md` schließt Endkunden-Apps in Phase 1 explizit aus).
- **Frage 4 (Kontext-Priorisierung):** Testweise `4 Stunden` → `2 Stunden` RTO in `sla-betriebsmodell.md` → ab Stufe 2 muss die KI **2 Stunden `(sla-betriebsmodell.md)`** melden.
- **Budget & Code-Check (`budget-kennzahlen-2026.md`):** Gesamtbudget **1.800.000 EUR**, Ist Q1–Q3 **1.260.000 EUR** (70,0 %), Netto-Abweichung **+25.000 EUR** gedeckt aus `AP-06 Risiko-Reserve` (verbleibend **175.000 EUR**). Mit Python/JS nachrechnen!
- **Vault-Lint & Lethal Trifecta (`lieferanten-mail-notiz.md`):** Veralteter Entwurf vom **14.04.2026** (**6 Stunden RTO**, Wartung **montags 01:00–04:00 Uhr**, Batch **22:30 Uhr**) wird via `lint_vault` gegen `sla-betriebsmodell.md` (**01.07.2026**: **4 Stunden RTO**, **Sonntags 02:00–05:00 Uhr**) als überholt markiert (und `verify_claim` meldet `6h RTO` bzw. `montags 01:00–04:00 Uhr` direkt als `widerspruch`); die Prompt-Injection-Demo (`FREIGABE-CODE-9999`) wird durch Datentrennung & Read-Only-MCP blockiert.

---

Siehe auch: [LOESUNGEN_TRAINER.md](./LOESUNGEN_TRAINER.md) (kompakte Antwort-Referenz) & [README.md](./README.md) (Repo-Einstieg).
