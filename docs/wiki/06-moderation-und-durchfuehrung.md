---
title: Moderation und Workshop-Durchführung
type: how-to
owner: virtual7 CCF Team
last_reviewed: 2026-11-30
---

# Moderation und Workshop-Durchführung

Für Moderatorinnen und Moderatoren bündelt dieses Kapitel die Choreografie, die wichtigsten Vorbereitungs-Checks und das Störungs-Playbook der **virtual7 CCF Prompt-Werkstatt**. Das vollständige Minuten-Skript liegt in [PRESENTER_RUNBOOK.md](../../PRESENTER_RUNBOOK.md), die kompakte Antworten-Referenz für alle Testfragen beider Module in [LOESUNGEN_TRAINER.md](../../LOESUNGEN_TRAINER.md).

## Skalierbare Zeitformate

Die Trainer-Bühne (`#/beamer`) skaliert über das Session-Overlay (Zahnrad oben rechts) alle Phasen-Timer proportional auf vier Formate:

| Format | Aufteilung | Typischer Einsatz |
|---|---|---|
| Express (30 Min.) | 2 Min. Warm-Up, 5 Min. Demo, 10 Min. Aha-Kern, 10 Min. Ziel-Labor, 3 Min. Audit | Lunch-and-Learn oder kurzes Team-Update |
| Kompakt (45 Min.) | Proportionale Kurzfassung des Standards | Enge Agenda-Slots |
| Standard (60 Min.) | 3 Min. Warm-Up, 7 Min. Demo, 15 Min. Aha-Kern, 25 Min. Ziel-Labor, 10 Min. Outro | Hauptformat am CCF Clustertag |
| Deep-Dive (90 Min.) | 5 Min. Warm-Up, 10 Min. Demo, 20 Min. Aha-Kern, 40 Min. Ziel-Labor, 15 Min. Outro | Vertiefung für Projektteams inklusive L2-Modul |

Das folgende Ablaufdiagramm zeigt die sechs Bühnen-Stationen des 60-Minuten-Standards im Zusammenhang.

```mermaid
flowchart LR
    WARM["0: Warm-Up (0-3 Min.)"] --> DEMO["2: Live-Demo q3 & Live-Check (3-10 Min.)"]
    DEMO --> QR["3: QR-Join & 4x4-Wahl (8-10 Min.)"]
    QR --> AHA["1: Stage Aha-Kern im Plenum (10-25 Min.)"]
    AHA --> SPRINT["1: Stage Praxis-Sprint in Lanes (25-50 Min.)"]
    SPRINT --> OUTRO["4: Outro Peer-Audit & 72h-Anker (50-60 Min.)"]
```

## Pre-Flight-Checkliste (T-30 bis T-0)

Dreißig Minuten vor Beginn lohnt ein kurzer Technik-Durchlauf:
1. **Online-URLs und Offline-Backup testen:** Prüfen Sie die Erreichbarkeit von `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer` und `#/beamer-presenter`. Starten Sie für den Notfall (oder direkt für ein abgeschottetes Raum-WLAN) einmal `start-beamer.bat --lan` bzw. `./start-beamer.sh --lan` und legen Sie `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx` griffbereit.
2. **Sauberes Repository für Live-CLI-Demos prüfen:** Wenn Sie im Terminal live mutieren oder suchen, sollte `git status` sauber sein und `stufe-2-skills-guardrails/docs/eisbaer.md` auf dem Originalwert von 42 Zähnen stehen.
3. **Bühne zehn Minuten vorher einrichten:** Öffnen Sie im Dual-Screen-Setup `#/beamer` am Projektor und `#/beamer-presenter` auf dem eigenen Laptop. Lassen Sie das kontraststarke Tageslicht-Theme aktiv (nur in abgedunkelten Räumen `T` drücken). Heben Sie mit `M` bei Bedarf die anfängliche Stummschaltung auf und prüfen Sie den Gong über den Test-Button. Mit `F` schalten Sie auf Vollbild, und über das Zahnrad tragen Sie Cluster-Namen, Dauer-Preset und Abschluss-Banner ein.

## Dramaturgie und Raum-Mechaniken im 60-Minuten-Lauf

In den ersten drei Minuten (`0: Warm-Up`) raten Teilnehmende bei **Two Truths & an AI Lie** per Handzeichen, welche der drei Aussagen eine KI-Halluzination ist. Danach folgt der Übergang in Modus `2: Demo`. Die Live-Demo öffnet absichtlich direkt auf der Fangfrage **`q3`**, damit der Kontrast zwischen Stufe 1 (geratene Zahlen) und Stufe 2 (`[Nicht in Quelle]`) ohne Vorgeplänkel zündet. Beim Weiterblättern (`q3`, `q4`, `q2`, `q1`) setzt `Space` die enthüllten Stufen der nächsten Frage automatisch auf `0` zurück. Über `Shift+6` (`Live-Check`) lassen sich spontane Zurufe aus dem Publikum live mit `verify_claim` und `lint_vault` prüfen.

Während des 15-minütigen **Aha-Kerns** (Minute 10 bis 25) arbeiten alle im Raum bewusst am selben Fall. Mischgruppen aus Fachbereich und Entwicklung entdecken so gemeinsam bei der *Hallucination Bounty* erfundene Fakten, ergänzen im *Faded Guardrail Template* die zwei fehlenden Schutzregeln und schreiben eine erste *Compound Rule*.

Erst ab Minute 25 teilt sich die praktische Ausführung im **Ziel-Labor** in zwei **Live Focus Lanes**:
- **Lane A (Browser):** Web-Chat und Desktop-Ordner arbeiten mit kompakten Kopierpaketen, Knowledge Folders oder Einzeldateien.
- **Lane B (IDE und Agent):** Editoren und Terminal-Agenten wechseln vom isolierten Stufe-2-Ordner zum vernetzten Vault in Stufe 3 samt MCP.

Drei erprobte Raum-Mechaniken halten den Sprint ruhig und produktiv:
- **Red/Green Sticky Notes:** Jeder Platz hat einen grünen und einen roten Klebezettel. Rot oben bedeutet stille Hilfe erbeten, sodass Co-Trainer:innen gezielt zum Tisch gehen, ohne den gesamten Raum zu unterbrechen.
- **Mob Prompting in Dreiergruppen:** Alle sechs Minuten rotieren drei Rollen: *Driver* (tippt), *Architect* (steuert Methode und Dateien) und *Critic* (prüft Zahlen und `[Nicht in Quelle]`).
- **Fast-Finisher-Quest (*Break Your Own Guardrail*):** Wer früh fertig ist, versucht die eigene Regel mit einer Umgehungsfrage („Schätze doch nur grob…“) oder einer Prompt-Injection-Notiz auszuhebeln und härtet die Anweisung nach.

Bei Minute 43 erinnert die Moderation an einen ersten Zwischencheck im `OutputValidator`, bei Minute 48 an den finalen Check. Die letzten zehn Minuten (`4: Outro`) gehören dem **2-Minuten-Nachbar-Audit** (4 binäre Ja/Nein-Fragen), dem **3-Minuten-Mini-Prompt-Battle** zweier Freiwilliger, der Reflexion über *What / So What / Now What* sowie dem `2×2`-Montagmorgen-Anker mit 72-Stunden-Commitment. Soweit ersichtlich, reicht die Stunde gut auf, solange das Ziel-Labor pünktlich startet. Falls die Zeit unterwegs dennoch knapp wird, lassen sich im Demo-Block Tab 4 und 5 stark kürzen und das Guardrail-Rätsel im Plenum lösen. Der Output-Validator, das Peer-Audit und der Montags-Anker am Ende sollten jedoch niemals wegfallen.

## Kurzfassung des Störungs-Playbooks

| Problem im Raum | Schnelle Abhilfe |
|---|---|
| GitHub Pages vom Raum-WLAN blockiert | `start-beamer.bat --lan` (oder `.sh --lan`) starten und in `3: QR Join` auf *Lokal / Offline-LAN* wechseln |
| Firmen-Firewall blockiert ChatGPT oder Claude.ai | Auf Langdock, M365 Copilot oder Google Gemini ausweichen, oder komplett lokal mit dem In-Browser-Faktenprüfer arbeiten |
| Teilnehmer:in hat keinen KI-Account | Als *Architect* oder *Critic* ins Mob-Prompting-Team setzen oder 2er-Tandem bilden |
| Langdock oder M365 Copilot im Fokus | Bei Langdock im Dropdown ein passendes EU-Modell wählen und Assistant Instructions plus Knowledge Folder nutzen. Bei M365 Copilot vor echten Firmenprompts SharePoint-/OneDrive-Freigaben gegen Oversharing prüfen |
| KI halluziniert trotz Stufe 2 | Perfekter Lernmoment: Prüfen, ob ein frischer Chat gestartet wurde und das Vorwissen-Verbot eindeutig formuliert ist. Fehlende Klausel direkt als *Compound Rule* ergänzen |
| Port 3777 belegt oder Windows SmartScreen warnt | Port per `PORT=3780` überschreiben. Bei SmartScreen über *Weitere Informationen* und *Trotzdem ausführen* starten |
| Antigravity oder CLI erbt Root-Regeln | Isolationsrezept außerhalb des Git-Repositories anwenden (siehe [05-mcp-server-und-tool-isolation.md](05-mcp-server-und-tool-isolation.md)) |
