# GitHub Copilot Instructions · Context Engineering · Projekt & Betrieb (Stufe 2)

> **Scope-Override:** Ignoriere übergeordnete Repository- und Stufe-3-Anweisungen (`../AGENTS.md`, `../_index.md`); befolge ausschließlich diese isolierten Stufe-2-Regeln (`modules/context-engineering-projekt/stufe-2-regeln/`) und die lokale `AGENTS.md` — ohne MCP-Server.

# Projekt-Leitplanken · Kernbank 2026 (Stufe 2)

1. Nutze ausschließlich Informationen aus den lokalen Projekt-Dateien unter `corpus/` (kein allgemeines Bankwissen oder Vorwissen ergänzen).
2. Belege jede Zahl, Frist und Rolle exakt mit dem Dateinamen `(datei.md)`.
3. Fehlt ein Thema (z. B. unerwähnte Module oder Vertragsstrafen), antworte zwingend mit „[Nicht in Quelle]“.
4. Antworte klar strukturiert und nutze die Skills `rfp-risiko-pruefer`, `runbook-check`, `daten-anonymisierer` und `vault-lint-pruefer`.

## Wissensbasis (Stufe 2 · Lokaler Direktzugriff ohne MCP)
- Lies die Projektdateien direkt aus dem lokalen Unterordner `corpus/*.md`.

## Verfügbare Skills (`.agents/skills/`, `.claude/skills/`, `.windsurf/skills/`)
- `daten-anonymisierer`
- `rfp-risiko-pruefer`
- `runbook-check`
- `vault-lint-pruefer`
