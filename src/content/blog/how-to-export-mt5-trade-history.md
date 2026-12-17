---
slug: how-to-export-mt5-trade-history
title: "How to Export Your MT5 Trade History to Excel or HTML (and MT4 Too)"
seoTitle: "How to Export MT5 Trade History to Excel or HTML"
description: "Export MetaTrader 5 trade history step by step: pick the period, save as Excel or HTML, use positions instead of deals and fix wrong totals and times."
date: "2026-12-17"
summary: "Save your MetaTrader 5 history as an Excel or HTML report, know the difference between positions, orders and deals, and fix the usual problems with totals and times."
cta: { href: "/integrations/metatrader", label: "Connect MetaTrader to your journal" }
---

MetaTrader 5 keeps every trade you have made, but the export is hidden in a right-click menu, and the file it creates has three tables that look alike. This guide shows the steps on desktop, which table to use and why the totals sometimes don't match your balance.

## Export from MT5 on desktop

1. Open the **Toolbox** with Ctrl+T (View → Toolbox) and go to the **History** tab.
2. **Right-click** anywhere in the list and choose the period: last month, last 3 months, all history or a custom period. The report contains only the period you see.
3. Right-click again, choose **Report**, then pick a format:
   - **Open XML (MS Office Excel)** saves an .xlsx file. Best if you want to calculate or import.
   - **HTML** saves a web page. Best if you want to read, print or archive.
4. Save the file. It opens in Excel, Google Sheets or your browser.

There is no separate CSV option in this menu. If a program asks for CSV, open the Excel file and save it as CSV from there.

## Positions, orders or deals?

This is where most exports go wrong. One trade appears in three places:

| Table | One row is | Use it for |
|---|---|---|
| **Positions** | one complete trade, with open and close price | journaling, win rate, average win and loss |
| **Orders** | an instruction you sent, including cancelled ones | checking what you asked for |
| **Deals** | one execution, so at least two rows per trade | checking fills, commissions, deposits and withdrawals |

Use **Positions** for statistics. If you count deals, a trade closed in two parts becomes three rows, and your number of trades and your win rate are both wrong.

The report puts the three tables below each other on the same sheet. If you calculate in Excel, copy only the block under the "Positions" heading.

One thing to know about netting accounts, which are common for exchange-traded futures and stocks: several entries in the same symbol merge into one position, so one row can stand for more than one decision.

## Why the totals don't match your balance

- **The Profit column is before costs.** Your net result is Profit + Commission + Swap. Commission and swap are usually negative numbers, so you add them.
- **Deposits and withdrawals aren't trades.** They change the balance and appear in the deals, not in the positions.
- **Open positions are missing.** The history contains closed trades only.
- **The period cuts a trade.** A position opened before your start date can be missing or incomplete. Export a little more than you need.

## Why the times look wrong

MT5 writes server time, not your local time. Many forex brokers run their servers on GMT+2 in winter and GMT+3 in summer. A trade you opened at 09:00 in London can show 11:00 in the file. That matters as soon as you look at results by hour or by [session](/blog/forex-trading-sessions), so find out your broker's offset once and write it down.

## Excel shows text instead of numbers

Two typical causes:

- **Dates** are written like 2026.12.01 10:15:00. In many regions Excel treats that as text. Replace the dots in the date with hyphens.
- **Decimal points.** If your Excel uses a comma as the decimal separator, prices can arrive as text, mostly when you open the HTML file. Change the separator in Excel's advanced options, or use Data → Text to Columns.

## From MT4

MT4 has one format. Open the **Terminal** with Ctrl+T, go to **Account History**, right-click and choose the period, then right-click again and pick **Save as Report**. You get an HTML file with one row per trade, which you can also open in Excel.

## On the phone

The mobile app shows your history as positions, orders and deals, but it isn't made for moving data. For a complete export, log in to the same account on a computer. The history is stored on the broker's server, so nothing is lost if you only traded on the phone.

If you can't get to a computer, a screenshot of the positions list works as well: Wawe Journal can [read trades from a screenshot](/integrations).

## What to do with the file

An export answers no questions by itself. Three ways to continue:

1. **Excel.** Add columns for setup and [R multiple](/glossary/r-multiple) next to the results. Our [free journal template](/trading-journal-template) has them ready.
2. **Import it into a journal.** Upload the report to Wawe Journal as it is. It finds the positions table under the account details, stops before the orders, keeps commission and swap with each trade and skips trades you have already imported.
3. **Skip the export.** The free, read-only [WaweSync add-on](/integrations/metatrader) runs in your MT4 or MT5 on a computer or VPS and sends each closed trade to your journal. It brings in the last 90 days when you connect it and never asks for your password.

Exports are fine once a quarter. If you want to [review your trades every week](/blog/how-to-review-your-trades), automate it. The step you have to do by hand is the first one you stop doing.

## Key takeaways

- History tab → right-click → choose the period → Report → Open XML or HTML.
- Use the Positions table for statistics. Orders and deals count the same trade more than once.
- Net result = Profit + Commission + Swap. Deposits and open trades explain the rest of the difference.
- Times are server times. Know your broker's offset before you study results by hour.

*MetaTrader is a trademark of its owner. Wawe Journal is not affiliated with or endorsed by it.*
