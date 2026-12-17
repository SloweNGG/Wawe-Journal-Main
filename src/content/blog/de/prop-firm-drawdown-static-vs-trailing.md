---
slug: statischer-vs-trailing-drawdown
title: "Statischer oder Trailing Drawdown: So messen Prop-Firms dein Verlustlimit"
seoTitle: "Statischer vs. Trailing Drawdown bei Prop-Firms"
description: "Statischer, End-of-Day- und Intraday-Trailing-Drawdown an denselben vier Handelstagen: wo die Grenze liegt, welches Konto überlebt und wie viel Risiko passt."
date: "2026-12-17"
summary: "Dieselben vier Handelstage auf drei Kontotypen: wo das Verlustlimit liegt, warum ein Konto im Plus trotzdem geschlossen werden kann und wie viel Risiko passt."
cta: { href: "/de/tools/prop-firm-drawdown-calculator", label: "Verbleibenden Drawdown berechnen" }
props: true
---

Zwei Prop-Konten können gleich groß sein, denselben maximalen Verlust von 2.000 $ und dieselben Trades haben. Trotzdem wird das eine geschlossen und das andere läuft weiter. Der Unterschied liegt darin, wie die Firma das Limit misst. Bevor du Preise oder Gewinnbeteiligungen vergleichst, finde heraus, welchen der drei Drawdown-Typen du kaufst.

## Die drei Typen in je einem Satz

- **Statischer Drawdown:** Die Grenze wird einmal aus deinem Startkapital berechnet und bewegt sich nie.
- **End-of-Day-Trailing-Drawdown (EOD):** Die Grenze steigt, wenn dein Kontostand zum Tagesschluss ein neues Hoch erreicht. Sie sinkt nie.
- **Intraday-Trailing-Drawdown:** Die Grenze folgt deiner höchsten Equity während des Tages, einschließlich der Gewinne noch offener Trades. Auch sie sinkt nie.

Das Wort „Trailing“ sagt nur, dass dir die Grenze nach oben folgt. Viel wichtiger ist, *welchem Wert* sie folgt: dem Kontostand zum Tagesschluss oder dem höchsten Equity-Stand in Echtzeit.

## Dieselben vier Tage auf drei Konten

Nimm ein Konto mit 50.000 $ und einem maximalen Verlust von 2.000 $. Vier normale Handelstage:

| Tag | Höchste Equity am Tag | Kontostand zum Tagesschluss |
|---|---|---|
| 1 | 51.200 $ | 50.600 $ |
| 2 | 51.000 $ | 50.100 $ |
| 3 | 52.300 $ | 51.000 $ |
| 4 | fällt im offenen Trade auf 50.200 $ | |

Und hier liegt die Grenze nach jedem Tagesschluss:

| Nach Tag | Statisch | EOD-Trailing | Intraday-Trailing |
|---|---|---|---|
| Start | 48.000 $ | 48.000 $ | 48.000 $ |
| 1 | 48.000 $ | 48.600 $ | 49.200 $ |
| 2 | 48.000 $ | 48.600 $ | 49.200 $ |
| 3 | 48.000 $ | 49.000 $ | 50.300 $ |

An Tag 4 fällt die Equity auf 50.200 $. Das statische Konto hat noch 2.200 $ Spielraum, das EOD-Konto 1.200 $. Das Intraday-Konto ist geschlossen: Seine Grenze war schon auf 50.300 $ gestiegen, als an Tag 3 ein Trade im Plus offen war, dessen Gewinn später wieder verloren ging.

In dem Moment, in dem das Konto weg ist, liegt der Trader 200 $ **über** dem Startkapital. Das steckt hinter den meisten Geschichten nach dem Muster „Ich war im Plus und sie haben mein Konto trotzdem geschlossen“.

## Die Details, die das Ergebnis ändern

### Wird die Grenze eingefroren?

Viele Trailing-Limits bleiben stehen, sobald sie das Startkapital oder einen kleinen Betrag darüber erreichen. Danach verhalten sie sich wie ein statisches Limit. Im Beispiel hätte eine bei 50.000 $ eingefrorene Grenze das Intraday-Konto gerettet. Manche Programme frieren ein, manche erst im Funded-Account, manche nie. Such in den Regeln nach „lock“, „stops trailing“ oder „until it reaches the starting balance“.

### Was wird wann geprüft?

Wie die Grenze *berechnet* wird und wann sie *gilt*, sind zwei verschiedene Dinge. Topstep ist ein gutes Beispiel: Das Maximum Loss Limit steigt nur zum Tagesschluss, gilt aber in Echtzeit, und offene Verluste zählen mit. EOD-Trailing heißt also nicht, dass du unter die Grenze fallen und vor dem Tagesschluss zurückkommen darfst.

### Gibt es zusätzlich ein Tageslimit?

Tagesverlustlimits werden getrennt gemessen, meist ab Kontostand oder Equity zu Tagesbeginn. Du kannst weit vom maximalen Verlust entfernt sein und trotzdem die Tagesregel brechen.

## Welchen Typ nutzen bekannte Firmen?

| Firma und Programm | Maximaler Verlust | Typ |
|---|---|---|
| FTMO 2-Step | 10 % des Anfangskapitals | Statisch |
| FTMO 1-Step | 10 % | Trailing zum Tagesschluss |
| Topstep Trading Combine (50K) | 2.000 $ | Trailing zum Tagesschluss, wird beim Startkapital eingefroren, Prüfung in Echtzeit |
| Apex Trader Funding | je nach Kontogröße | EOD- oder Intraday-Trailing, je nach gewähltem Konto |

> Stand unserer letzten Regelprüfung im Dezember 2026. Prop-Firms ändern ihre Bedingungen; prüf die aktuelle Regel auf der Website der Firma, bevor du zahlst.

## Richte dein Risiko nach dem Spielraum, nicht nach dem Konto

Ein Konto mit 50.000 $ und 2.000 $ Limit ist kein 50.000-$-Konto. Es ist ein 2.000-$-Konto mit viel Kaufkraft. „1 % Risiko“ klingt vorsichtig, aber 1 % von 50.000 $ sind 500 $, und vier volle Verluste beenden das Konto.

Die bessere Grundlage ist der Spielraum, der noch übrig ist:

| Risiko pro Trade | Anteil an den 2.000 $ | Volle Verluste bis zum Limit |
|---|---|---|
| 500 $ | 25 % | 4 |
| 200 $ | 10 % | 10 |
| 100 $ | 5 % | 20 |

Verlustserien von fünf bis acht Trades sind für die meisten Strategien normal ([hier sind die Wahrscheinlichkeiten](/de/blog/ftmo-challenge-bestehen)). Spielraum für zehn Verluste ist deshalb ein vernünftiges Minimum. Vom Dollar-Risiko zur Lotgröße kommst du mit dem [Positionsgrößen-Rechner](/de/tools/position-size-calculator).

## Vier Gewohnheiten für ein Trailing-Konto

1. **Schreib die heutige Grenze vor dem ersten Trade auf.** Nach einem guten Tag hat sie sich verschoben. Der [Drawdown-Rechner](/de/tools/prop-firm-drawdown-calculator) liefert sie in ein paar Sekunden.
2. **Behandle offene Gewinne auf einem Intraday-Konto so, als wären sie schon verbucht.** Ein Trade, der auf +1.000 $ läuft und auf null zurückkommt, kostet dich 1.000 $ Spielraum. Nimm Teilgewinne mit oder zieh den Stop nach, statt zuzusehen.
3. **Erhöhe die Größe nicht nach einer guten Woche.** Bei einer Trailing-Grenze gibt dir eine gute Woche keinen zusätzlichen Spielraum, solange die Grenze nicht eingefroren ist.
4. **Lass einen Puffer.** Hör bei 70 bis 80 % des Limits auf. Auch Slippage und Kommissionen gehören in die Rechnung.

## Lass das Journal mitzählen

Der [Prop-Firm-Tracker in Wawe Journal](/de/prop-firm-tracker) kennt statische, EOD- und Intraday-Trailing-Limits. Wähl die Vorlage deiner Firma oder gib eigene Regeln ein. Jeder Trade, den du einträgst, importierst oder synchronisierst, aktualisiert die Anzeigen für Tagesverlust, [maximalen Drawdown](/glossary/max-drawdown) und Gewinnziel. Eine ehrliche Einschränkung: Das Intraday-Hoch kann nur die Plattform der Firma exakt messen. Bei einem Intraday-Trailing-Konto hat deshalb das Dashboard der Firma das letzte Wort.

## Das Wichtigste in Kürze

- Statische Grenzen bewegen sich nie. EOD-Grenzen folgen dem Kontostand zum Tagesschluss, Intraday-Grenzen dem höchsten Equity-Stand in Echtzeit.
- Auf einem Intraday-Trailing-Konto kostet zurückgegebener Gewinn Spielraum, und das Konto kann geschlossen werden, obwohl es über dem Startkapital liegt.
- Prüf, ob die Grenze eingefroren wird und ob das Limit in Echtzeit gilt.
- Leg dein Risiko nach dem verbleibenden Drawdown fest: Spielraum für mindestens zehn volle Verluste.

*Firmennamen sind Marken ihrer Inhaber. Wawe Journal steht in keiner Verbindung zu diesen Firmen und wird nicht von ihnen unterstützt.*
