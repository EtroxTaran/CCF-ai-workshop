---
title: Sprint-Review 15 · Dual-Write-Abgleich & Betriebsbereitschaft
slug: sprint-review-15-dual-write
category: dokument
group: Planung & Scope
status: Abgenommen
updated: 18.09.2026
owner: M. Berger
tags: [sprint-review, dual-write, cutover, schulung, abnahme]
related: [sprint-review-14-zahlungslauf, migrationsplan-phase1, schulungsplan-fachbereich, service-desk-uebergabe]
summary: Ergebnisse aus Sprint 15: Abnahme des automatischen Dual-Write-Hash-Abgleichs, erfolgreiche Generalprobe des Rollbacks und Übergabe an den Service-Desk.
---

# Sprint-Review 15 · Dual-Write-Abgleich & Betriebsbereitschaft

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SR-KB26-15` | 1.0 | 18.09.2026 | Abgenommen | M. Berger ([[team-rollen-raci]]) |

Abschließendes Entwicklungs-Review vor der Testdaten-Abnahme (Tag -21) und dem Start der 14-tägigen Dual-Write-Phase gemäß [[migrationsplan-phase1]].

## 1. Abgenommene Ergebnisse
1. **Dual-Write-Abgleichsmodul:** Der automatisierte Vergleich von Betrags-Hashwerten und Stückzahlen zwischen Alt-Gateway und Neusystem lief über 3 komplette Probeläufe mit **100 % Übereinstimmung** (0 ungelöste Differenzen).
2. **Rollback-Generalprobe:** Die [[rollback-checkliste-phase1]] wurde in der Staging-Umgebung durchgespielt; der komplette Rückschwenk war nach 32 Minuten abgeschlossen.
3. **Betriebsübergabe & Schulung:** Die Erstschulung für den [[service-desk-uebergabe]] sowie die Fachbereichs-Workshops gemäß [[schulungsplan-fachbereich]] wurden zu 100 % absolviert.

## 2. Freigabeempfehlung
- Das Projektteam empfiehlt dem Lenkungsausschuss ([[lenkungsausschuss-protokoll-q3]]) die uneingeschränkte Freigabe für Tag -14 (01.10.2026).

Verknüpft mit: [[sprint-review-14-zahlungslauf]], [[migrationsplan-phase1]], [[rollback-checkliste-phase1]], [[schulungsplan-fachbereich]], [[service-desk-uebergabe]].
