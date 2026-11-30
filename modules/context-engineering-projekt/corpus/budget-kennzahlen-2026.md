---
title: Budget- & Kennzahlenbericht Q1–Q3 2026
category: dokument
group: Planung & Scope
tags: [budget, kennzahlen, controlling, q3, tabelle]
summary: Quartalsbericht Q1–Q3 mit exakter Abstimmung des 1,8 Mio. EUR Phase-1-Budgets über 6 Arbeitspakete sowie Regel „Code statt Kopfrechnen“ für Finanztabellen.
---

# Budget- & Kennzahlenbericht Q1–Q3 2026

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `FIN-KB26-Q3` | 1.0 | 30.09.2026 | Geprüft durch PMO | M. Berger ([[team-rollen-raci]]) |

Verbindlicher Controlling-Stand zum Ende von Q3 2026 für das Gesamtbudget Phase 1 von **1,8 Mio. EUR** (`1.800.000 EUR`) gemäß [[rfp-kernbank-2026]]. Alle Zahlen betreffen ausschließlich das fiktive Projekt **Kernbank 2026**.

## 1. Budget- vs. Ist-Übersicht (Q1–Q3 + Prognose Q4)

| Arbeitspaket | Plan-Budget (EUR) | Ist Q1–Q3 (EUR) | Geplant Q4 (EUR) | Jahresprognose (EUR) | Abweichung zu Plan |
|---|---|---|---|---|---|
| **AP-01 · Kern-Gateway & Outbox** | 520.000 | 410.000 | 110.000 | 520.000 | 0 EUR (0,0 %) |
| **AP-02 · Dual-Write & Cutover** | 340.000 | 265.000 | 90.000 | 355.000 | +15.000 EUR (+4,4 %) |
| **AP-03 · Testautomatisierung & Synthetik** | 310.000 | 250.000 | 75.000 | 325.000 | +15.000 EUR (+4,8 %) |
| **AP-04 · Betriebshandbuch & Runbooks** | 220.000 | 175.000 | 40.000 | 215.000 | -5.000 EUR (-2,3 %) |
| **AP-05 · DORA- & Datenschutz-Audit** | 210.000 | 160.000 | 50.000 | 210.000 | 0 EUR (0,0 %) |
| **AP-06 · Risiko-Reserve (R-01..R-03)** | 200.000 | 0 | 175.000 | 175.000 | -25.000 EUR (Deckung) |
| **Gesamt Phase 1 (Netto-Summe)** | **1.800.000** | **1.260.000** | **540.000** | **1.800.000** | **0 EUR (0,0 %)** |

## 2. Maschinenlesbarer CSV-Block (für deterministische Prüfung)
```csv
arbeitspaket,plan_eur,ist_q1_q3_eur,rest_q4_eur,prognose_eur,abweichung_eur
AP-01_Gateway_Outbox,520000,410000,110000,520000,0
AP-02_DualWrite_Cutover,340000,265000,90000,355000,15000
AP-03_Test_Synthetik,310000,250000,75000,325000,15000
AP-04_Betrieb_Runbooks,220000,175000,40000,215000,-5000
AP-05_DORA_Datenschutz,210000,160000,50000,210000,0
AP-06_Risiko_Reserve,200000,0,175000,175000,-25000
```

## 3. Finanz-Arbeitsregel: Code/Python statt LLM-Kopfrechnen
- **Warum kein reines Sprachmodell-Schätzen:** Sprachmodelle verlesen bei mehrspaltigen Tabellen leicht Vorzeichen (`-5.000` vs. `+15.000`) oder runden Prozentabweichungen falsch.
- **Verbindliches Muster für Summen & Varianzen:** Sobald Beträge, Spaltensummen oder prozentuale Abweichungen geprüft werden, rechnet das Team mit einem deterministischen Skript (z. B. Python oder JavaScript):
  - `ist_q1_q3_eur` summiert auf exakt **1.260.000 EUR** (**70,0 %** Ausschöpfung per Q3).
  - Der Netto-Mehraufwand aus `AP-02` (`+15.000 EUR`) und `AP-03` (`+15.000 EUR`) abzüglich Einsparung `AP-04` (`-5.000 EUR`) beträgt **+25.000 EUR** und wird vollständig aus `AP-06 Risiko-Reserve` gedeckt (**175.000 EUR** verbleibende Reserve bis Go-Live **15.10.2026**).
- **Datenschutz bei Weitergabe:** Vor dem Hochladen in externe Chats gelten Token-Ersatz und lokale Faktor-Skalierung (Faktor strikt lokal halten, niemals in den Prompt einfügen) gemäß [[datenschutz-leitlinie]].

Verknüpft mit: [[rfp-kernbank-2026]], [[team-rollen-raci]], [[risikoregister-q3]], [[migrationsplan-phase1]], [[datenschutz-leitlinie]].
