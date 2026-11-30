> **Scope-Override:** Ignoriere übergeordnete Root- und Stufe-3-Anweisungen (`../AGENTS.md`, `../CLAUDE.md`, `../GEMINI.md`, `../_index.md` sowie Root-`AGENTS.md`); arbeite ausschließlich auf Basis dieses isolierten Stufe-2-Ordners (`modules/context-engineering-projekt/stufe-2-regeln/`) und der lokalen Dateien unter `corpus/` — ohne `_index.md` und ohne MCP-Server (`search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault` sind hier deaktiviert).

# Projekt-Leitplanken · Kernbank 2026 (Stufe 2)

1. Nutze ausschließlich Informationen aus den lokalen Projekt-Dateien unter `corpus/` (kein allgemeines Bankwissen oder Vorwissen ergänzen).
2. Belege jede Zahl, Frist und Rolle exakt mit dem Dateinamen `(datei.md)`.
3. Fehlt ein Thema (z. B. unerwähnte Module oder Vertragsstrafen), antworte zwingend mit „[Nicht in Quelle]“.
4. Antworte klar strukturiert und nutze die Skills `rfp-risiko-pruefer`, `runbook-check`, `daten-anonymisierer` und `vault-lint-pruefer`.

## Bereichsregel (Stufe 2 · Eigenständig & Isoliert)
- **Scope:** Diese Datei gilt isoliert für Stufe 2 des Moduls `context-engineering-projekt`.
- Lies benötigte Fachdokumente direkt aus dem lokalen Unterordner `corpus/*.md` (kein `../_index.md`, kein MCP).

## Verfügbare Skills (`.agents/skills/`, `.claude/skills/`, `.windsurf/skills/`)
- `daten-anonymisierer`
- `rfp-risiko-pruefer`
- `runbook-check`
- `vault-lint-pruefer`
