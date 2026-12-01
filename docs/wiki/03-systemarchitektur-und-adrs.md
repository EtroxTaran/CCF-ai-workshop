---
title: Systemarchitektur und Architecture Decision Records
type: explanation
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# Systemarchitektur und Architecture Decision Records

Die **virtual7 CCF Prompt-Werkstatt** verzichtet vollständig auf einen eigenen Anwendungsserver oder eine Datenbank im Internet. Alle Inhalte, Suchindizes und Prüfroutinen werden beim Build in statische JSON-Dateien kompiliert und laufen im Browser, auf einem schlanken lokalen Node.js-Dateiserver oder über einen lokalen MCP-Server. So gibt es am Workshop-Tag weder Server-Ausfälle noch API-Latenz oder Datenabfluss.

Das folgende Diagramm zeigt, wie Modul-Quellen, die gemeinsame ESM-Engine, die statische Web-Oberfläche und der lokale MCP-Server zusammenhängen.

```mermaid
flowchart LR
    MOD["Modul-Quellen (modules/, stufe-*)"] -->|"build_modules.mjs"| PUB["Statische JSON-Pakete (public/modules/)"]
    PUB -->|"Lazy Fetch"| UI["Workshop-UI (GitHub Pages / server.mjs)"]
    ENG["Shared ESM-Engines (shared/)"] --> UI
    ENG --> MCP["Lokaler MCP-Server (mcp-server/server.mjs)"]
    ENG --> TEST["Node- & Modul-Tests (scripts/, tests/)"]
    MCP -->|"stdio JSON-RPC"| CLI["Lokale IDEs & Code-Agenten"]
```

## Architektur-Prinzipien im Überblick

Drei technische Leitplanken halten das Projekt erweiterbar, ohne das Bundle aufzublähen.
- **100 Prozent statische Auslieferung:** GitHub Pages liefert den Inhalt aus `workshop-ui/dist/` über HTTPS aus. Dadurch funktioniert die native Zwischenablage (`navigator.clipboard`) auch auf Mobilgeräten zuverlässig, und als lokales Backup reicht ein einfacher statischer HTTP-Server (`workshop-ui/server.mjs`).
- **Lazy-Loaded Module statt Monolith-Import:** Früher bündelte die App den gesamten Artikelkorpus direkt in den JavaScript-Dateien, was bei einem zweiten Modul das 500-kB-Chunk-Limit von Vite gesprengt hätte. Heute holt `workshop-ui/src/lib/moduleLoader.ts` nur eine rund 3 kB kleine `catalog.json` beim Start und lädt `data.json` sowie `searchIndex.json` erst für das gewählte Modul nach.
- **Abhängigkeitsfreie ESM-Kerne:** Beide Module in `shared/` enthalten null externe npm-Pakete und null `node:*`-Imports. Dadurch läuft exakt derselbe Prüfcode im Browser des Teilnehmenden wie im Terminal-MCP-Server und in den automatisierten Tests.

## Gemeinsame Kern-Engines (`shared/`)

### `shared/corpus-engine.mjs`
Diese Engine übernimmt Suche, Faktenprüfung und Wissensnetz-Checks.
- **Normalisierung und deutsches Stemming (`normalize`, `stemDe`):** Vereinheitlicht Umlaute (`ä` zu `ae`, `ß` zu `ss`), filtert deutsche sowie englische Stoppwörter heraus und entfernt vor der Prüfung Markdown-Formatierungen sowie Dateinamen-Zitate `(datei.md)`.
- **Volltextsuche (`searchCorpus`) und 3-Wege-RAG-Vergleich (`compareRetrievalModes`):** Gewichtet Treffer in Titel, Tags, Überschriften und Fließtext und gibt Treffer-Scores samt `[[Wikilinks]]` und kurzen Textauszügen zurück. Über `searchKeywordCorpus`, `searchVectorCorpus` und `searchGraphCorpus` vergleicht die Engine zusätzlich Stichwortsuche, semantische Vektorsuche, `[[Wikilink]]`-Graph-Traversierung und Hybrid-RAG direkt im Browser.
- **Behauptungsprüfung (`verifyClaim`):** Klassifiziert Aussagen deterministisch in vier Statusstufen: `belegt`, `teilweise`, `nicht_belegt` und `widerspruch`. Für Widersprüche vergleicht die Engine Zahlenwerte samt Einheiten (etwa `38 Zähne` gegen `42 Zähne` oder `2 Stunden` gegen `4 Stunden` RTO) sowie deutsche Negationen (etwa eine Bejahung von Squalen im Eisbär-Talg gegen das dokumentierte Fehlen von Squalen).
- **Wissensbasis-Lint (`lintVault`):** Inspiriert von Andrej Karpathys *LLM-Wiki*-Ansatz prüft diese Funktion verwaiste Artikel ohne eingehende Verlinkung, defekte `[[Wikilinks]]` und Widersprüche zwischen Dokumenten im selben Korpus.

### `shared/output-validator.mjs`
Der deterministische Validator bewertet sowohl generierte KI-Antworten (`validateParticipantOutput`) als auch selbst geschriebene Projektregeln (`validateRulebook`), ohne ein externes Sprachmodell aufzurufen:
- **Zitate und `[[Wikilink]]`-Auflösung (`extractCitedSlugs`):** Erkennt Dateireferenzen wie `(eisbaer.md)` sowie `[[Artikelname]]`, löst Titel auf Slugs auf und trennt echte Belege von frei erfundenen Dateinamen.
- **Ehrliche Lücken-Markierung:** Prüft, ob fehlende Fakten ausdrücklich mit `[Nicht in Quelle]` oder `[Noch klären]` markiert wurden statt still geraten zu werden.
- **Satz-für-Satz-Abgleich:** Zerlegt den eingefügten Text in Einzelsätze und schickt Sachaussagen durch `verifyClaim()`, damit Zahlenfehler oder falsche Negationen sofort auffallen.
- **4-Säulen-Regelwerk-Check:** Prüft im Regel-Baukasten auf die vier Säulen *Rolle & Scope*, *Quellen & Belege*, *Nicht-Wissen* und *Format* inklusive hinterlegter Test-Fangfrage.

## Architecture Decision Records (`docs/adr/`)

Alle zentralen Architektur- und Didaktik-Umstellungen sind in sechs knappen Entscheidungen dokumentiert:

| ADR | Kerngedanke der Entscheidung | Dokument |
|---|---|---|
| ADR 0001 | Verzicht auf einen zentralen Echtzeit-Raumserver. Stattdessen läuft die App rein statisch über HTTPS auf GitHub Pages mit lokalem Offline-Backup. | [0001-static-github-pages-no-live-server.md](../adr/0001-static-github-pages-no-live-server.md) |
| ADR 0002 | Keine Aufspaltung nach Nutzergruppen ab Minute eins. Ein gemeinsamer 15-Min.-Aha-Kern geht den zielorientierten Praxis-Pfaden mit Werkzeug-Hilfe voraus. | [0002-use-case-paths-and-tool-assist.md](../adr/0002-use-case-paths-and-tool-assist.md) |
| ADR 0003 | Deklarative SVG-/Framer-Motion-Animatics und kurze UI-Hotspot-Karten statt schwerer MP4-Videos oder Browser-Vorlesestimmen. Web-Audio bleibt auf den Bühnen-Gong beschränkt. | [0003-declarative-animatics-and-stage-audio.md](../adr/0003-declarative-animatics-and-stage-audio.md) |
| ADR 0004 | Helle Tageslicht-Trainer-Bühne als alleinige Projektionsfläche (PowerPoint bleibt schlankes 6-Folien-Backup) sowie strikte MCP-Freiheit in Stufe 2. | [0004-daylight-single-stage-and-multi-cli.md](../adr/0004-daylight-single-stage-and-multi-cli.md) |
| ADR 0005 | Deklarative Modul-Cartridges unter `modules/<slug>/`, Lazy-Loading-JSONs, `offlineSearch` direkt auf `shared/corpus-engine.mjs` und Trennung von Modul-Inhalt und Event-Overlay. | [0005-modular-topic-hub.md](../adr/0005-modular-topic-hub.md) |
| ADR 0006 | Ausbau zur 4×4-Matrix (später in FB-031 auf **5 Ziele × 4 Werkzeuge** inkl. `RAG & Wissensbasis` erweitert), deterministischer `OutputValidator`, ehrliche „Kurztext-Hilfe“-Beschriftung und mehrstufige Tests (`L0` bis `L4`). | [0006-goal-tool-matrix-and-result-validation.md](../adr/0006-goal-tool-matrix-and-result-validation.md) |

## Qualitätssicherung und Reviews (`docs/review/`)

Vor dem Ausbau der Ziel-Werkzeug-Matrix (damals 4×4, inzwischen **5 Ziele × 4 Werkzeuge**) und der Dual-Screen-Bühne wurde die Anwendung in einem blinden Multi-Szenario-Review von einer unvorbereiteten Teilnehmer- und Trainer-Perspektive gegen Lokal- und Live-Deployment getestet. Die Ergebnisse und behobenen Prioritäten liegen im konsolidierten Bericht [BLIND_REVIEW_CONSOLIDATED.md](../BLIND_REVIEW_CONSOLIDATED.md) sowie in den sechs Detailberichten unter `docs/review/`.
