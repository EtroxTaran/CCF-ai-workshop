---
title: Moderation und Workshop-Durchführung
type: how-to
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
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
    QR["3: QR-Join & 5x4-Wahl (0-3 Min.)"] --> DEMO["2: Live-Demo q3 & q4 (3-10 Min.)"]
    DEMO --> AHA["1: Stage Aha-Kern im Plenum (10-25 Min.)"]
    AHA --> SPRINT["1: Stage Praxis-Teil im Ziel-Labor (25-50 Min.)"]
    SPRINT --> OUTRO["4: Outro Abschluss & Export (50-60 Min.)"]
```

## Kurze Vorbereitung

Zehn Minuten vor Beginn reicht ein kompakter Check.
1. **Links öffnen:** Prüfen Sie `https://etroxtaran.github.io/CCF-ai-workshop/` sowie `#/beamer`.
2. **Bühne einstellen:** Das helle Tageslicht-Theme ist aktiv, der Gong startet stumm. Falls Sie live am eigenen Rechner im Terminal testen möchten, sollte `stufe-2-skills-guardrails/docs/eisbaer.md` auf dem Originalwert von 42 Zähnen stehen.

## Standard-Ablauf im 60-Minuten-Lauf

In den ersten drei Minuten (`3: QR Join`) öffnen alle den einen Workshop-Link am Laptop (App links, eigenes KI-Tool rechts). Über den Tab **`Intro: Überblick, Bedienung & Obsidian`** in `3: QR Join` steht zusätzlich eine kompakte 5-Minuten-Einstiegsansicht mit Ablauf (`01 → 04`), 4 Bedien-Tipps, 3-Wege-RAG und Direktlink in die **Obsidian-Workbench (`#/vault`)** bereit. Danach startet die kurze **Live-Demo (`2: Demo`)** absichtlich auf Fangfrage **`q3`**, damit sofort sichtbar wird, wie Stufe 1 rät und Stufe 2 ehrlich **`[Nicht in Quelle]`** meldet. Mit Frage **`q4`** folgt der Beleg, dass ab Stufe 2 lokale Dateiwerte (38 Zähne statt 42) Vorrang vor Trainingswissen haben.

Im 15-minütigen **Aha-Kern** (Minute 10 bis 25) arbeiten alle im Raum gemeinsam am selben Tierwelt-Fall (wer als Ziel `RAG & Wissensbasis` gewählt hat, sieht bereits in Schritt 02 den **3-Wege-RAG-Vergleich** aus Stichwortsuche, Vektorsuche und `[[Wikilink]]`-Graph). Alle testen erst Zero-Shot gegen CO-STAR/RISEN, ergänzen im *Faded Guardrail Template* die zwei fehlenden Schutzregeln, testen die Fangfrage selbst und halten eine erste eigene Regel fest.

Von Minute 25 bis 50 setzt jede Person ihr gewähltes Ziel aus Schritt 01 (`Besser Prompten`, `App bauen`, `Präsentation bauen`, `KI im Alltag` oder `RAG & Wissensbasis`) im eigenen KI-Werkzeug über die jeweils maßgeschneiderten Kapitel **`4.1` bis `4.5`** um (`4.1` Ergebnis/Check, `4.2` Sicherheit & Anonymisierung, `4.3` Hausregel & Spickzettel, `4.4` Faktenprüfer-Labor inkl. 3-Wege-RAG-Vergleich, `4.5` MCP-Setup). Im Raum reicht ganz normales kollegiales Arbeiten ohne Zettel-System oder vorgeschriebene Gruppenrollen. Bei Fragen heben Teilnehmende kurz die Hand, und wer kein eigenes Konto hat, schaut beim Nachbarn mit oder nutzt direkt den eingebauten **Browser-Faktenprüfer** in Kapitel `4.4` (bzw. erkundet die **Obsidian-Workbench** `#/vault` mit Quick-Switcher per `Taste /`, Theme-Umschalter, Backlinks und Ego-/Full-Canvas-Graph). Bei Minute 43 und Minute 48 erinnert die Moderation kurz an den Check im `OutputValidator`. In den letzten zehn Minuten (`4: Outro`) zeigen zwei oder drei Freiwillige ihre Ergebnisse, und alle exportieren ihr Mitnahme-Paket als `.md`-Datei. Falls es unterwegs zeitlich eng wird, lassen sich das kleine Regel-Rätsel im Plenum lösen und Demo-Tabs kürzen, während Ergebnis-Prüfer und Export erhalten bleiben.

## Optionale Extras (bewusst getrennt vom Standard)

Wer möchte, kann gezielt Zusatzbausteine zuschalten, etwa das optionale Warm-Up (`0: Warm-Up` mit *Two Truths & an AI Lie* und der BCG-Zahl zur *Jagged Frontier*), den Beispiel-Vergleich im Abschluss (`Optional: Beispiel-Vergleich`), den spontanen `Live-Check` (`verify_claim` und `lint_vault` in Demo-Tab 6), einen Blick in die **Obsidian-Workbench (`#/vault`)** und den **3-Wege-RAG-Vergleich (`Stichwort · Vektor · Graph`)**, die Dual-Screen-Ansicht `#/beamer-presenter` mit privatem **`Moderations- & Begleit-Kompass`** (inkl. abhakbarer 5-Minuten-Intro-Checkliste, 4 Raum-Runden und 3 Coaching-Regeln) oder bei komplett fehlendem Internet das lokale LAN-Backup (`start-beamer.bat --lan` bzw. `./start-beamer.sh --lan`) und die 6-Folien-PowerPoint `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx`.

## Kurzfassung des Störungs-Playbooks

| Problem im Raum | Schnelle Abhilfe |
|---|---|
| GitHub Pages vom Raum-WLAN blockiert | `start-beamer.bat --lan` (oder `.sh --lan`) starten und in `3: QR Join` auf *Lokal / Offline-LAN* wechseln |
| Firmen-Firewall blockiert ChatGPT oder Claude.ai | Auf M365 Copilot oder Google Gemini ausweichen, oder komplett lokal mit dem In-Browser-Faktenprüfer arbeiten |
| Teilnehmer:in hat keinen KI-Account | Zu zweit auf einen Bildschirm schauen oder direkt mit dem eingebauten Browser-Faktenprüfer in Schritt 04 arbeiten |
| M365 Copilot oder Paste-Limit im Browser | `M365-Safe <= 3.800 Z.` aktivieren oder `.md`-Dateien hochladen; vor echten Firmenprompts SharePoint-Berechtigungen gegen Oversharing prüfen |
| KI halluziniert trotz Stufe 2 | Prüfen, ob ein neuer Chat gestartet wurde und das Vorwissen-Verbot ganz oben steht |
| Port 3777 belegt oder Windows SmartScreen warnt | Port per `PORT=3780` überschreiben. Bei SmartScreen über *Weitere Informationen* und *Trotzdem ausführen* starten |
| Antigravity oder CLI erbt Root-Regeln | Isolationsrezept außerhalb des Git-Repositories anwenden (siehe [05-mcp-server-und-tool-isolation.md](05-mcp-server-und-tool-isolation.md)) |
