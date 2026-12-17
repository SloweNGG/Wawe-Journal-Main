---
slug: mt5-handelshistorie-exportieren
title: "MT5-Handelshistorie exportieren: als Excel oder HTML (auch MT4)"
seoTitle: "MT5-Handelshistorie exportieren: Excel oder HTML"
description: "MT5-Handelshistorie Schritt für Schritt exportieren: Zeitraum wählen, Bericht als Excel oder HTML speichern, richtige Tabelle nutzen, falsche Summen klären."
date: "2026-12-17"
summary: "Speichere deine MetaTrader-5-Historie als Excel- oder HTML-Bericht, lern den Unterschied zwischen Positionen, Orders und Deals und klär falsche Summen und Zeiten."
cta: { href: "/integrations/metatrader", label: "MetaTrader mit dem Journal verbinden" }
---

MetaTrader 5 speichert jeden deiner Trades, aber der Export versteckt sich in einem Rechtsklick-Menü, und die Datei enthält drei Tabellen, die sich ähnlich sehen. Dieser Guide zeigt die Schritte am Desktop, welche Tabelle du brauchst und warum die Summen manchmal nicht zum Kontostand passen.

## Export aus MT5 am Desktop

1. Öffne den **Werkzeugkasten** (englisch: Toolbox) mit Strg+T und geh auf die Registerkarte **Historie** (englisch: History).
2. **Klick mit der rechten Maustaste** in die Liste und wähl den Zeitraum: letzter Monat, letzte 3 Monate, gesamte Historie oder einen eigenen Zeitraum. Der Bericht enthält nur den Zeitraum, den du siehst.
3. Klick noch einmal rechts, wähl **Bericht** (Report) und dann das Format:
   - **Open XML (MS Office Excel)** speichert eine .xlsx-Datei. Am besten, wenn du rechnen oder importieren willst.
   - **HTML** speichert eine Webseite. Am besten zum Lesen, Drucken oder Archivieren.
4. Speichere die Datei. Sie öffnet sich in Excel, Google Tabellen oder im Browser.

Eine eigene CSV-Option gibt es in diesem Menü nicht. Verlangt ein Programm CSV, öffne die Excel-Datei und speichere sie dort als CSV.

## Positionen, Orders oder Deals?

Hier gehen die meisten Exporte schief. Ein einziger Trade taucht an drei Stellen auf:

| Tabelle | Eine Zeile ist | Wofür du sie nutzt |
|---|---|---|
| **Positionen** | ein vollständiger Trade mit Eröffnungs- und Schlusskurs | Journal, Trefferquote, durchschnittlicher Gewinn und Verlust |
| **Orders** | ein Auftrag von dir, auch ein stornierter | prüfen, was du beauftragt hast |
| **Deals** | eine Ausführung, also mindestens zwei Zeilen pro Trade | Ausführungen, Kommissionen, Ein- und Auszahlungen prüfen |

Nimm für Statistiken die **Positionen**. Zählst du Deals, werden aus einem Trade, den du in zwei Teilen geschlossen hast, drei Zeilen. Dann stimmen weder die Anzahl der Trades noch die Trefferquote.

Der Bericht stellt die drei Tabellen untereinander auf dasselbe Blatt. Wenn du in Excel rechnest, kopier nur den Block unter der Überschrift „Positionen“.

Bei Netting-Konten, die bei börsengehandelten Futures und Aktien üblich sind, solltest du eins wissen: Mehrere Einstiege im selben Symbol werden zu einer Position zusammengefasst. Eine Zeile kann also für mehr als eine Entscheidung stehen.

## Warum die Summen nicht zum Kontostand passen

- **Die Gewinnspalte steht vor Kosten.** Dein Nettoergebnis ist Gewinn + Kommission + Swap. Kommission und Swap sind meist negative Zahlen, deshalb addierst du sie.
- **Ein- und Auszahlungen sind keine Trades.** Sie ändern den Kontostand und stehen bei den Deals, nicht bei den Positionen.
- **Offene Positionen fehlen.** Die Historie enthält nur geschlossene Trades.
- **Der Zeitraum schneidet einen Trade ab.** Eine Position, die vor deinem Startdatum eröffnet wurde, kann fehlen oder unvollständig sein. Exportiere etwas mehr, als du brauchst.

## Warum die Uhrzeiten nicht stimmen

MT5 schreibt die Serverzeit, nicht deine Ortszeit. Die Server vieler Forex-Broker laufen im Winter auf GMT+2 und im Sommer auf GMT+3, also eine Stunde vor deutscher Zeit. Ein Trade, den du um 9:00 Uhr in Berlin eröffnet hast, steht dann mit 10:00 Uhr in der Datei. Das wird wichtig, sobald du Ergebnisse nach Uhrzeit oder [Session](/de/blog/forex-handelszeiten) auswertest. Finde den Unterschied bei deinem Broker einmal heraus und schreib ihn auf.

## Excel zeigt Text statt Zahlen

Zwei typische Ursachen:

- **Datumsangaben** stehen als 2026.12.01 10:15:00 in der Datei. In vielen Regionen behandelt Excel das als Text. Ersetze die Punkte im Datum durch Bindestriche.
- **Dezimalpunkte.** Das deutsche Excel nutzt ein Komma als Dezimaltrennzeichen. Kurse können deshalb als Text ankommen, vor allem beim Öffnen der HTML-Datei. Ändere das Trennzeichen in den erweiterten Excel-Optionen oder nutz Daten → Text in Spalten.

## Aus MT4

MT4 kennt nur ein Format. Öffne das **Terminal** mit Strg+T, geh auf **Kontohistorie** (Account History), wähl per Rechtsklick den Zeitraum und dann, wieder per Rechtsklick, **Als Bericht speichern** (Save as Report). Du bekommst eine HTML-Datei mit einer Zeile pro Trade, die sich auch in Excel öffnen lässt.

## Auf dem Handy

Die App zeigt deine Historie als Positionen, Orders und Deals, ist aber nicht dafür gemacht, Daten zu übertragen. Für einen vollständigen Export meldest du dich am Computer mit demselben Konto an. Die Historie liegt auf dem Server des Brokers. Es geht also nichts verloren, auch wenn du nur am Handy getradet hast.

Wenn du an keinen Computer kommst, reicht auch ein Screenshot der Positionsliste: Wawe Journal kann [Trades aus einem Screenshot lesen](/integrations).

## Was du mit der Datei machst

Ein Export allein beantwortet keine Frage. Drei Wege, wie es weitergeht:

1. **Excel.** Ergänze neben den Ergebnissen Spalten für Setup und [R-Multiple](/glossary/r-multiple). In unserer [kostenlosen Journal-Vorlage](/trading-journal-template) sind sie schon drin.
2. **In ein Journal importieren.** Lad den Bericht unverändert in Wawe Journal hoch. Es findet die Positionstabelle unter den Kontodaten, hört vor den Orders auf, behält Kommission und Swap bei jedem Trade und überspringt Trades, die du schon importiert hast.
3. **Den Export ganz sparen.** Das kostenlose [WaweSync-Add-on](/integrations/metatrader) mit reinem Lesezugriff läuft in deinem MT4 oder MT5 auf einem Computer oder VPS und schickt jeden geschlossenen Trade an dein Journal. Beim Verbinden holt es die letzten 90 Tage und fragt nie nach deinem Passwort.

Einmal im Quartal zu exportieren ist in Ordnung. Wenn du deine [Trades jede Woche auswerten](/de/blog/trades-auswerten-wochenreview) willst, automatisiere es. Der Schritt, den du von Hand machen musst, ist der erste, den du irgendwann weglässt.

## Das Wichtigste in Kürze

- Registerkarte Historie → Rechtsklick → Zeitraum wählen → Bericht → Open XML oder HTML.
- Nimm für Statistiken die Tabelle „Positionen“. Orders und Deals zählen denselben Trade mehrfach.
- Nettoergebnis = Gewinn + Kommission + Swap. Den Rest der Differenz erklären Einzahlungen, Auszahlungen und offene Trades.
- Uhrzeiten sind Serverzeiten. Finde den Unterschied bei deinem Broker heraus, bevor du Ergebnisse nach Stunde auswertest.

*MetaTrader ist eine Marke ihres Inhabers. Wawe Journal steht in keiner Verbindung zu dieser Firma und wird nicht von ihr unterstützt.*
