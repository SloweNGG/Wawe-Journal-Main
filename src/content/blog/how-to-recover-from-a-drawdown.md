---
slug: how-to-recover-from-a-drawdown
title: "How to Recover From a Trading Drawdown Without Making It Worse"
seoTitle: "How to Recover From a Trading Drawdown: Step by Step"
description: "A step-by-step plan to get out of a trading drawdown: tell bad luck from a broken strategy, cut risk first, then scale back up to full size with clear rules."
date: "2026-12-17"
summary: "What a drawdown really costs to recover, how to tell bad luck from a broken strategy, and a step-by-step plan back to your normal size."
cta: { href: "/tools/drawdown-recovery-calculator", label: "Calculate your way back" }
---

Every strategy that makes money spends much of its life below its last high. A drawdown is not proof that something is broken. What you do in it decides whether it stays a drawdown or becomes the end of the account.

## What recovery really costs

Losses and gains are not symmetrical, because you earn the money back on a smaller balance:

**Gain needed = loss ÷ (1 − loss)**

| Drawdown | Gain needed to get back |
|---|---|
| 5% | 5.3% |
| 10% | 11.1% |
| 20% | 25% |
| 30% | 42.9% |
| 50% | 100% |

Up to about 10% the difference hardly matters. After 20% it gets steep quickly. The most valuable thing you can do in a drawdown is to stop it from getting deeper. Getting back fast comes second.

## The trap: more risk to get back sooner

It sounds logical: at double the risk you need half as many trades. But the next losing streak is doubled too. This is what ten losses in a row do to an account:

| Risk per trade | After 10 losses in a row |
|---|---|
| 2% | −18.3% |
| 1% | −9.6% |
| 0.5% | −4.9% |

The pull towards more risk is not only a beginner's problem. Coval and Shumway studied professional futures traders at the Chicago Board of Trade. [Traders with a losing morning](https://ideas.repec.org/a/bla/jfinan/v60y2005i1p1-34.html) were about 16% more likely to take above-average risk in the afternoon than traders with a winning one. If it happens to people who trade for a living, plan for it to happen to you.

## Step 1: Stop for a day or two

Close what isn't in your plan and take a break of one or two sessions. You won't miss anything that matters. You need a clear head for the next step, and nobody has one an hour after the third loss.

## Step 2: Find out which kind of drawdown it is

Take the trades since the last high and sort them. There are three cases, and each one has a different answer.

| What you see | What it means | What to do |
|---|---|---|
| You followed the plan, losses are about −1R, the streak is within what you have seen before | Normal variance | Lower the risk and keep going |
| Losses beyond −1R, trades without a setup, bigger size after losses | The trader, not the strategy | Fix the behaviour before anything else |
| You followed the plan over 50 trades or more and [expectancy](/glossary/expectancy) has turned negative | The edge may be gone | Stop trading it live, go back to testing |

For the first case it helps to know what is normal. With a 50% win rate, the chance of at least one run of six losses within 100 trades is about 55%. If your worst streak in the [backtest](/blog/how-to-backtest-a-trading-strategy) was eight losses and you are at six, nothing unusual has happened.

To tell the first two cases apart, total only the trades you took by plan. If that group is close to zero or positive while the whole account is down, the strategy is fine and the extra trades are the problem. Our guides on [revenge trading](/blog/how-to-stop-revenge-trading) and [overtrading](/blog/how-to-stop-overtrading) go further from there.

## Step 3: Cut your risk in half

Halve your risk per trade, whichever case you are in. If you normally risk 1%, trade 0.5%. Be honest about what that costs. Say you are down 20% and your strategy makes +0.25R per trade on average:

- at 1% risk, getting back takes about 90 trades
- at 0.5% risk, it takes about 179

Yes, it is slower. In return, another streak of ten losses costs 4.9% instead of 9.6%, and you find out whether the edge is still there at half the price. After a 10% drawdown the same calculation gives about 43 and 85 trades, one more reason to act early.

## Step 4: Set the conditions for full size in advance

Decide now, in writing, when you go back. Otherwise you will do it after the first two winners. A simple version:

1. Trade half size for at least 20 trades.
2. At least 18 of the 20 were taken by plan.
3. The result of those 20 trades is positive.
4. All three true: go to 75% of your normal risk. Another 20 trades like that: back to 100%.
5. A new low at any point: halve again.

Notice that only one of the conditions is about money. Twenty trades are too few to prove an edge, but they are enough to prove discipline.

## In a prop firm account

Percentages work the same, but the limit doesn't shrink with your balance. On a $100,000 account with a [static 10% maximum loss](/blog/prop-firm-drawdown-static-vs-trailing), a 6% drawdown leaves $4,000. In practice your account is now $4,000, whatever the dashboard says. At 0.5% of the starting balance ($500) that is eight losses; at 0.25% ($250) it is sixteen. Look at the remaining room each morning with the [prop firm drawdown calculator](/tools/prop-firm-drawdown-calculator).

## Decide your limits while you are calm

The best recovery plan is written at the high. Three lines are enough:

- At **−5%** I halve my risk.
- At **−10%** I stop for a week and review the last 50 trades.
- At **−15%** I stop trading this strategy live and go back to testing.

Adjust the numbers to your own history. The [risk of ruin calculator](/tools/risk-of-ruin-calculator) shows how likely each level is with your win rate and risk.

## Let the journal tell you early

Wawe Journal calculates your current and [maximum drawdown](/glossary/max-drawdown) from every trade, and the [AI coach](/ai-trading-coach) warns you about losing streaks and about a bigger size after a loss, which is when most drawdowns turn serious.

## Key takeaways

- A 20% drawdown needs 25%, a 50% drawdown needs 100%. Stopping the fall matters more than speed.
- First find out whether it is variance, behaviour or a lost edge. Each has a different fix.
- Halve your risk and set the conditions for full size in writing before the next trade.
- Write down your −5%, −10% and −15% rules while the account is at its high.
