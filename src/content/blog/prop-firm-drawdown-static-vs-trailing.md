---
slug: prop-firm-drawdown-static-vs-trailing
title: "Static vs Trailing Drawdown: How Prop Firms Really Measure Your Loss Limit"
seoTitle: "Static vs Trailing Drawdown in Prop Firms, Explained"
description: "Static, end-of-day trailing and intraday trailing drawdown on the same four trading days: where each floor sits, which account survives and how to size for it."
date: "2026-12-17"
summary: "The same four trading days on three account types: where each loss limit sits, why a profitable account can still be closed, and how to size for it."
cta: { href: "/tools/prop-firm-drawdown-calculator", label: "Calculate your remaining drawdown" }
props: true
---

Two prop accounts can have the same size, the same $2,000 maximum loss and the same trades, and one of them is closed while the other is fine. The difference is how the firm measures the limit. Before you compare prices or profit splits, find out which of the three drawdown types below you are buying.

## The three types in one sentence each

- **Static drawdown:** the floor is set once, from your starting balance, and never moves.
- **End-of-day (EOD) trailing drawdown:** the floor moves up when your balance at the end of the day reaches a new high. It never moves down.
- **Intraday trailing drawdown:** the floor follows your highest equity during the day, including profit on trades that are still open. It never moves down either.

The word "trailing" only tells you that the floor follows you up. *What* it follows, a closing balance or a live equity peak, matters far more.

## The same four days on three accounts

Take a $50,000 account with a $2,000 maximum loss. These are four normal trading days:

| Day | Highest equity during the day | Balance at the close |
|---|---|---|
| 1 | $51,200 | $50,600 |
| 2 | $51,000 | $50,100 |
| 3 | $52,300 | $51,000 |
| 4 | dips to $50,200 in an open trade | |

And this is where the floor sits after each close:

| After day | Static | EOD trailing | Intraday trailing |
|---|---|---|---|
| Start | $48,000 | $48,000 | $48,000 |
| 1 | $48,000 | $48,600 | $49,200 |
| 2 | $48,000 | $48,600 | $49,200 |
| 3 | $48,000 | $49,000 | $50,300 |

On day 4 equity dips to $50,200. The static account still has $2,200 of room. The EOD account has $1,200. The intraday account is closed, because its floor had already climbed to $50,300 while a day 3 trade was open with profit that was later given back.

That trader is $200 **above** the starting balance at the moment the account is lost. This is the situation behind most "I was in profit and they still closed me" stories.

## The details that change the result

### Does the floor lock?

Many trailing limits stop moving once they reach the starting balance, or a small amount above it. After that they behave like a static limit. In the example, a floor locked at $50,000 would have saved the intraday account. Some programs lock, some lock only after you are funded, and some never do. Look for the words "lock", "stops trailing" or "until it reaches the starting balance" in the rules.

### What is checked, and when?

How the floor is *calculated* and when it is *enforced* are two separate things. Topstep is a good example: its maximum loss limit moves up only at the end of the day, but it is enforced in real time, and open losses count. An EOD trailing limit does not mean you may go below the floor and come back before the close.

### Is there a daily limit on top?

Daily loss limits are measured separately, usually from the balance or equity at the start of the day. You can be far from the maximum loss and still break the daily rule.

## Which type do well-known firms use?

| Firm and program | Maximum loss | Type |
|---|---|---|
| FTMO 2-Step | 10% of the initial balance | Static |
| FTMO 1-Step | 10% | Trailing at end of day |
| Topstep Trading Combine (50K) | $2,000 | Trailing at end of day, locks at the starting balance, checked in real time |
| Apex Trader Funding | depends on account size | End-of-day or intraday trailing, depending on the account you pick |

> Taken from our last rule check in December 2026. Prop firms change their terms, so confirm the current rule on the firm's own site before you pay.

## Size from the room you have, not from the account

A $50,000 account with a $2,000 limit is not a $50,000 account. It is a $2,000 account with large buying power. "Risk 1%" sounds careful, but 1% of $50,000 is $500, and four full losses end it.

A better base is the room that is left:

| Risk per trade | Share of the $2,000 | Full losses until the limit |
|---|---|---|
| $500 | 25% | 4 |
| $200 | 10% | 10 |
| $100 | 5% | 20 |

Losing streaks of five to eight trades are normal for most strategies ([the odds are here](/blog/how-to-pass-ftmo-challenge)), so ten losses of room is a sensible minimum. Then work back from the dollar risk to the lot size with the [position size calculator](/tools/position-size-calculator).

## Four habits for a trailing account

1. **Write down today's floor before the first trade.** After a good day the number has changed. The [drawdown calculator](/tools/prop-firm-drawdown-calculator) gives it to you in a few seconds.
2. **On an intraday trailing account, treat open profit as already counted.** A winner that runs to +$1,000 and comes back to zero costs you $1,000 of room. Take partial profit or trail your stop instead of watching it return.
3. **Don't add size after a good week.** With a trailing floor, a good week does not give you more room until the floor locks.
4. **Leave a buffer.** Stop at 70 to 80% of the limit. Slippage and commissions are part of the calculation too.

## Let the journal keep count

The [prop firm tracker in Wawe Journal](/prop-firm-tracker) knows static, end-of-day and intraday trailing limits. Pick your firm's template or enter your own rules, and every trade you log, import or sync moves the meters for daily loss, [maximum drawdown](/glossary/max-drawdown) and profit target. One honest limit: an intraday peak can only be tracked exactly where the firm's own platform measures it, so use the firm's dashboard as the final word on an intraday trailing account.

## Key takeaways

- Static floors never move. EOD trailing floors follow your closing balance. Intraday trailing floors follow your live equity peak.
- On an intraday trailing account, profit you give back costs you room, and the account can be closed while it is above its starting balance.
- Check whether the floor locks, and whether the limit is enforced in real time.
- Set your risk from the drawdown you have left: at least ten full losses of room.

*Firm names are trademarks of their owners. Wawe Journal is not affiliated with or endorsed by them.*
