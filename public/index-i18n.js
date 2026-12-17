/* ============================================================
   WAWE JOURNAL — index-i18n.js (EN / TR / DE)
   ============================================================ */
(function () {
  'use strict';
  const STORAGE_KEY = 'ww_language';
  const ALT_STORAGE_KEY = 'ww_lang';

  const translations = {
    en: {
      // Pazarlama sayfaları (/pricing, /prop-firm-tracker, /backtesting, /ai-trading-coach, /affiliate): scripts/localize.mjs
      pg: {
        "tools": {
          "crumb": "Tools",
          "h1": "Free trading calculators",
          "lead": "Size your trades, see what your risk does to your account and check your prop firm rules. Every calculator runs in your browser, with no sign-up and nothing stored.",
          "items": {
            "0": {
              "name": "Position size calculator",
              "desc": "Get your lot size for forex pairs and gold from account balance, risk per trade and stop loss. Rounded down so the real risk stays under your limit, with the profit and risk-reward at your take profit.",
              "cta": "Open the position size calculator →"
            },
            "1": {
              "name": "Risk of ruin calculator",
              "desc": "See how likely a losing streak is to take your account to a drawdown limit, from your win rate, risk-reward and risk per trade. 10,000 simulated accounts, plus the deepest drawdown and longest losing streak to expect.",
              "cta": "Open the risk of ruin calculator →"
            },
            "2": {
              "name": "Prop firm drawdown calculator",
              "desc": "See your daily loss limit, your static or trailing max drawdown level and how much you can still lose today. Presets for FTMO, FundedNext and FundingPips, or enter custom rules.",
              "cta": "Open the drawdown calculator →"
            },
            "3": {
              "name": "Challenge pass probability calculator",
              "desc": "Enter your win rate, average win and loss, risk and trades per day. A Monte Carlo simulation estimates how often you pass and whether the daily loss or max drawdown ends the challenge.",
              "cta": "Open the pass probability calculator →"
            },
            "4": {
              "name": "Trading journal template",
              "desc": "A free Excel and Google Sheets journal: log one row per trade and get win rate, profit factor, expectancy, max drawdown, R multiples and results per setup by formula. Imports into Wawe Journal as it is.",
              "cta": "Download the template →"
            },
            "5": {
              "name": "Leverage and margin calculator",
              "desc": "See the margin a forex or gold trade needs at your leverage, the effective leverage you are really running, your free margin and how many pips against you it takes to reach margin call and stop-out.",
              "cta": "Open the leverage calculator →"
            },
            "6": {
              "name": "Consistency rule calculator",
              "desc": "Check whether your best day breaks your prop firm’s consistency rule, from 15% to 50%. See how much more profit evens it out and the biggest day you can take without going over.",
              "cta": "Open the consistency rule calculator →"
            },
            "7": {
              "name": "Pip value calculator",
              "desc": "See what one pip is worth for forex pairs, gold and silver, per standard, mini and micro lot and for your lot size, and work out the profit or loss of a trade in USD from its entry and exit.",
              "cta": "Open the pip value calculator →"
            },
            "8": {
              "name": "Drawdown recovery calculator",
              "desc": "See the gain you need to get back to breakeven after a drawdown and how many winning trades in a row that takes at your risk per trade and reward, with a table from 5% to 90%.",
              "cta": "Open the drawdown recovery calculator →"
            },
            "9": {
              "name": "Compounding calculator",
              "desc": "Grow a starting balance at a daily, weekly, monthly or yearly return, with optional deposits or withdrawals. See the final balance, total profit and a table for every period or year.",
              "cta": "Open the compounding calculator →"
            }
          },
          "note": "Estimates for planning, not investment advice. The prop firm calculators use the same rule engine as the Wawe Journal prop tracker. Firm names are trademarks of their owners. Wawe Journal is not affiliated with or endorsed by them. Rules change; confirm the numbers with your firm.",
          "rel": {
            "tracker": "Prop firm rule tracker →",
            "pricing": "Plans and pricing →"
          },
          "cta_h": "Track the real thing.",
          "cta_p": "Log or sync your trades and Wawe Journal checks every prop firm rule for you, with the pass probability from your own results.",
          "cta_btn": "Start for free"
        },
        "ps": {
          "crumb": "Position size calculator",
          "h1": "Position size calculator",
          "lead": "Enter your balance, how much you want to risk and where your stop is. Get the lot size that loses exactly that much at the stop, for forex pairs and gold.",
          "app_name": "Position Size Calculator",
          "app_desc": "Free forex and gold position size calculator: lot size from account balance, risk per trade and stop loss, rounded down so the real risk stays under your limit.",
          "form": {
            "h": "Your trade",
            "acct": "Account (USD)",
            "balance": "Account balance",
            "risk_mode": "Risk per trade",
            "opt_pct": "% of balance",
            "opt_usd": "Fixed $ amount",
            "risk": "Risk (%)",
            "instr_legend": "Instrument and stop",
            "instr": "Instrument",
            "rate": "Exchange rate",
            "rate_hint": "Example rate. Enter the current one for an exact pip value.",
            "custom": "Value of a 1-point move for 1 lot ($)",
            "custom_hint": "Find it in your platform’s contract specification (tick value ÷ tick size).",
            "stop": "Stop loss (pips)",
            "tp": "Take profit (pips, optional)",
            "unit_hint": "1 pip = 0.0001 on most pairs and 0.01 on JPY pairs."
          },
          "sym": {
            "gold": "XAU/USD (gold, 100 oz)",
            "silver": "XAG/USD (silver, 5,000 oz)",
            "custom": "Other (enter the value per point)"
          },
          "out": {
            "kpi": "Position size",
            "sub": "Fill in your numbers to see the lot size.",
            "risk_h": "Risk at the stop",
            "target": "Risk you entered",
            "pipval": "Value of 1 lot per pip",
            "pos_pipval": "Value of this position per pip",
            "units": "Units",
            "tp_h": "At take profit",
            "rr": "Risk : reward",
            "be": "Win rate needed to break even",
            "levels_h": "Same stop, other risk levels",
            "th_risk": "Risk",
            "th_usd": "$ at risk",
            "th_lots": "Lots",
            "disc": "A planning number, not investment advice. Spread, commission and slippage add to the real loss. Contract sizes and lot steps differ between brokers; check your order ticket."
          },
          "how_h": "One formula sizes every trade. <span class=\"dim\">Risk first, lots second.</span>",
          "steps": {
            "0": {
              "t": "Decide the loss",
              "d": "Pick how much of the account one trade may cost, for example 1%. On $10,000 that is $100. This number stays the same no matter how wide the stop is."
            },
            "1": {
              "t": "Measure the stop",
              "d": "Put the stop where the trade idea is wrong, then count the distance: 25 pips on EUR/USD, or $5.00 on gold. The stop comes from the chart, not from the lot size you would like to trade."
            },
            "2": {
              "t": "Divide",
              "d": "Lots = risk ÷ (stop distance × value of one lot per pip). $100 ÷ (25 × $10) = 0.40 lots. A wider stop gives a smaller position and the same $100 loss."
            }
          },
          "pip": {
            "h": "Pip value per standard lot, <span class=\"dim\">with a USD account.</span>",
            "th_type": "Pair type",
            "th_ex": "Example",
            "th_pip": "1 pip",
            "th_val": "Value per lot",
            "r0_type": "Quote currency is USD",
            "r0_pip": "0.0001",
            "r0_val": "$10.00, always",
            "r1_type": "Base currency is USD",
            "r1_ex": "USD/JPY at 150",
            "r1_pip": "0.01",
            "r1_val": "1,000 JPY ÷ 150 = $6.67",
            "r2_type": "Cross pair",
            "r2_ex": "EUR/GBP, GBP/USD at 1.27",
            "r2_pip": "0.0001",
            "r2_val": "£10 × 1.27 = $12.70",
            "r3_type": "Gold",
            "r3_ex": "XAU/USD, 100 oz",
            "r3_pip": "$0.01 move",
            "r3_val": "$1 per $0.01, $100 per $1.00",
            "note": "The exchange rates above are examples. Pip values on non-USD quotes move with the market, which is why the calculator asks for the current rate."
          },
          "gold": {
            "h": "Gold (XAU/USD) lot size <span class=\"dim\">from your stop loss.</span>",
            "p0": "One lot of gold is usually 100 ounces, so every $1.00 the price moves is worth $100 per lot, and $0.01 is worth $1. Pick gold in the calculator and enter the stop as a price distance, not in pips: a stop at 3,990.00 for an entry at 4,000.00 is 10.00.",
            "p1": "With $100 at risk, a $2.00 stop gives 0.50 lots, a $5.00 stop 0.20 lots, a $10.00 stop 0.10 lots and a $20.00 stop 0.05 lots. Double the risk and every lot size doubles.",
            "p2": "Gold can move tens of dollars in a day, so stops are wider than most traders are used to from forex, and lot sizes are smaller. Check your broker’s contract size: if one lot is not 100 ounces, choose “Other” and enter the value of a $1.00 move for one lot."
          },
          "faq_h": "Position size calculator questions",
          "faq": {
            "0": {
              "q": "How do you calculate position size in forex?",
              "a": "Position size = money you are willing to lose ÷ (stop loss in pips × pip value of one lot). With a $10,000 account, 1% risk and a 25-pip stop on EUR/USD: $100 ÷ (25 × $10) = 0.40 lots. The calculator does the same math for every pair and rounds down to the 0.01 lot step, so the real risk never goes above your limit."
            },
            "1": {
              "q": "What is the pip value of one lot?",
              "a": "One standard lot is 100,000 units of the base currency. When the quote currency is USD (EUR/USD, GBP/USD, AUD/USD) one pip of 0.0001 is worth exactly $10 per lot. When the quote currency is something else, the pip value changes with the exchange rate: on USD/JPY one pip (0.01) is 1,000 yen, which is about $6.67 when USD/JPY trades at 150. That is why the calculator asks for the current rate on those pairs."
            },
            "2": {
              "q": "How much should I risk per trade?",
              "a": "Many traders risk between 0.5% and 2% of the account on one trade. The smaller the risk, the longer a losing streak you can survive: at 1% risk, ten losses in a row cost about 10%; at 5% risk they cost about 40%. In a prop firm challenge the daily loss limit (often 5%) and max drawdown (often 10%) make small risk even more important. The risk of ruin calculator shows how the risk per trade changes your chance of hitting a drawdown limit."
            },
            "3": {
              "q": "How is gold position size calculated?",
              "a": "One lot of XAU/USD is usually 100 ounces, so a $1.00 move in the gold price is worth $100 per lot. Enter your stop as a price distance: a stop $5.00 away with $200 at risk gives $200 ÷ ($5 × $100) = 0.40 lots. Some brokers use a different contract size; check the contract specification in your platform and use “Other” if it differs."
            },
            "4": {
              "q": "Why is my broker’s lot size slightly different?",
              "a": "Brokers can use different contract sizes, minimum lot steps and exchange rates, and your account currency may not be USD. Commissions and spread also add to the real loss at the stop. Use the result as a planning number and check it against your platform’s order ticket."
            }
          },
          "rel": {
            "ror": "Risk of ruin calculator →",
            "dd": "Prop firm drawdown calculator →",
            "rr": "Risk-reward ratio explained →",
            "lev": "Leverage and margin calculator →",
            "pip": "Pip value calculator →"
          },
          "cta_h": "Size it right, then see if it worked.",
          "cta_p": "Wawe Journal shows your average win, average loss and max drawdown from every trade you log or sync, so you can see whether your sizing keeps your losses even. Free to start.",
          "cta_btn": "Start for free"
        },
        "lev": {
          "crumb": "Leverage calculator",
          "h1": "Leverage and margin calculator",
          "lead": "Enter your balance, leverage and lot size. See the margin the trade ties up, the leverage you are really using and how far price can move against you before a margin call or stop-out.",
          "app_name": "Leverage and Margin Calculator",
          "app_desc": "Free forex and gold leverage calculator: required margin, effective leverage, free margin, margin level and the distance to margin call and stop-out.",
          "form": {
            "h": "Your trade",
            "acct": "Account (USD)",
            "balance": "Account balance",
            "lev": "Account leverage",
            "lev_other": "Other",
            "lev_custom": "Leverage (1:x)",
            "instr_legend": "Instrument and size",
            "instr": "Instrument",
            "lots": "Lot size",
            "price": "Price",
            "rate": "Exchange rate",
            "contract": "Contract size (units per lot)",
            "contract_hint": "Find it in your platform’s contract specification. Indices often use 1 or 10 per lot, crypto 1 coin.",
            "price_hint": "Prices and rates filled in are examples. Enter the current ones for an exact margin.",
            "levels": "Broker levels",
            "mc": "Margin call level (%)",
            "so": "Stop-out level (%)",
            "levels_hint": "Many brokers use 100% and 50%. EU retail accounts are closed out at 50% at the latest."
          },
          "sym": {
            "gold": "XAU/USD (gold, 100 oz)",
            "silver": "XAG/USD (silver, 5,000 oz)",
            "custom": "Other (index, stock, crypto)"
          },
          "out": {
            "kpi": "Required margin",
            "sub": "Fill in your numbers to see the margin.",
            "eff_h": "Effective leverage",
            "notional": "Position value",
            "units": "Units",
            "rate": "Margin requirement",
            "free": "Free margin",
            "level": "Margin level",
            "so_h": "Room before stop-out",
            "to_mc": "Loss to margin call",
            "to_so": "Loss to stop-out",
            "pipval": "Value of this position per pip",
            "max": "Max lots at this leverage",
            "levels_h": "Same trade, other leverage",
            "th_lev": "Leverage",
            "th_margin": "Margin",
            "th_max": "Max lots",
            "disc": "A planning number, not investment advice. Assumes a USD account with no other open positions. Brokers set their own margin rates per instrument and can raise them around news and weekends; check your platform."
          },
          "how_h": "Leverage sets the margin. <span class=\"dim\">Lot size sets the risk.</span>",
          "steps": {
            "0": {
              "t": "Find the position value",
              "d": "Lots × contract size × price. One lot of EUR/USD at 1.1600 is 100,000 euros, worth $116,000. One lot of gold at $4,000 is 100 ounces, worth $400,000."
            },
            "1": {
              "t": "Divide by the leverage",
              "d": "Margin = position value ÷ leverage. At 1:100 the EUR/USD lot needs $1,160 of margin, at 1:30 it needs $3,866.67. The broker holds this money while the trade is open."
            },
            "2": {
              "t": "Compare with your balance",
              "d": "Effective leverage = position value ÷ balance. On a $10,000 account that lot is 11.6:1, whatever the account leverage is. This is the number that decides how hard each pip hits you."
            }
          },
          "lim": {
            "h": "Leverage limits for retail traders <span class=\"dim\">in the EU and UK.</span>",
            "th_mkt": "Market",
            "th_lev": "Max leverage",
            "th_m": "Margin",
            "r0": "Major currency pairs",
            "r1": "Other currency pairs, gold, major indices",
            "r2": "Other commodities and indices",
            "r3": "Individual stocks",
            "r4": "Cryptocurrencies",
            "m0": "3.33%",
            "m1": "5%",
            "m2": "10%",
            "m3": "20%",
            "m4": "50%",
            "note": "Retail limits from ESMA’s CFD rules, also applied in the UK by the FCA; major pairs are those made of USD, EUR, JPY, GBP, CAD and CHF. Professional clients can get more. In the USA retail forex is capped at 1:50 on major pairs and 1:20 on the others. Offshore brokers and prop firms often allow more; your platform shows the real number."
          },
          "faq_h": "Leverage and margin questions",
          "faq": {
            "0": {
              "q": "How is margin calculated in forex?",
              "a": "Margin = lots × contract size × price ÷ leverage, in your account currency. One lot of EUR/USD at 1.1600 is worth $116,000. At 1:100 leverage the broker holds $1,160 of margin, at 1:30 it holds $3,866.67. On pairs where USD is the base currency, like USD/JPY, one lot is always $100,000, so the margin at 1:100 is $1,000."
            },
            "1": {
              "q": "What is effective leverage?",
              "a": "Effective leverage is the value of your open positions compared with your balance. Account leverage (1:100, 1:500) only sets how much you are allowed to open. Holding 1 lot of EUR/USD, worth $116,000, on a $10,000 account is 11.6:1 effective leverage, on a 1:30 account and a 1:500 account alike. The effective number decides how much each pip moves your balance."
            },
            "2": {
              "q": "Does higher leverage mean more risk?",
              "a": "Not by itself. With the same lot size and the same stop, a trade loses the same money at 1:30 and at 1:500. Higher leverage lowers the margin, so it lets you open bigger positions and leaves more free margin before a stop-out. The risk comes from the lot size. Size each trade from your stop with the position size calculator and treat leverage as a limit, not a target."
            },
            "3": {
              "q": "What happens at margin call and stop-out?",
              "a": "Margin level = equity ÷ used margin × 100. When losses push it down to the margin call level (often 100%) you can no longer open new trades. At the stop-out level (often 50%, the latest point allowed for EU retail accounts) the broker starts closing your positions, usually the biggest loser first, until the level is back above it. The calculator shows how many pips against you that takes."
            },
            "4": {
              "q": "What leverage should a beginner use?",
              "a": "The leverage you actually run matters more than the account setting. Many traders keep their open positions under about 5 to 10 times the balance and risk 0.5% to 2% per trade. A 1:30 to 1:100 account is enough for that on forex. Prop firm accounts set their own leverage, so check your account terms."
            }
          },
          "rel": {
            "ps": "Position size calculator →",
            "ror": "Risk of ruin calculator →",
            "dd": "Prop firm drawdown calculator →",
            "pip": "Pip value calculator →",
            "what": "Leverage explained →"
          },
          "cta_h": "Know the size behind every trade.",
          "cta_p": "Wawe Journal shows your average loss and max drawdown from every trade you log or sync, so you can see when your position sizes start to drift. Free to start.",
          "cta_btn": "Start for free"
        },
        "cons": {
          "crumb": "Consistency rule calculator",
          "h1": "Prop firm consistency rule calculator",
          "lead": "Enter your daily results and your firm’s limit. See your best day’s share of the profit, whether you meet the rule, how much more profit evens it out and the biggest day you can take without going over.",
          "form": {
            "h": "Your account",
            "rule_legend": "The rule",
            "pct": "Best day limit (%)",
            "basis": "Measured against",
            "b_net": "Total profit",
            "b_pos": "Profit of winning days",
            "b_target": "Profit target",
            "target": "Profit target ($)",
            "pct_hint": "Common limits are 15%, 20%, 25%, 30%, 40% and 50%. Most firms measure against total profit.",
            "days_legend": "Daily results",
            "days": "Profit or loss of each trading day, one per line",
            "days_hint": "Use a minus sign for losing days. Your firm’s dashboard or Wawe Journal’s calendar shows one total per day."
          },
          "out": {
            "kpi": "Best day share",
            "sub": "Fill in your daily results to see your best day’s share.",
            "meet_h": "Meeting the rule",
            "best": "Best day",
            "base": "Total profit",
            "min_total": "Total profit needed with this best day",
            "days": "Trading days · winning days",
            "cap_h": "Biggest day you can take",
            "disc": "A planning number, not investment advice. Firms differ in what counts as a day and whether open trades count; check your firm’s rules."
          },
          "how_h": "One formula. <span class=\"dim\">Three ways firms apply it.</span>",
          "steps": {
            "0": {
              "t": "Against total profit",
              "d": "Best day ÷ net profit of all days. Losing days lower the total, so they make the rule harder. Most firms, including FTMO’s 1-Step, work this way."
            },
            "1": {
              "t": "Against winning days",
              "d": "Best day ÷ the sum of your winning days only. Losing days do not count, so the same history gives a lower share than against total profit."
            },
            "2": {
              "t": "Against the profit target",
              "d": "Best day ÷ the profit target. On a $3,000 target with a 55% limit your best day may be up to $1,650. A bigger day raises the target to best day ÷ 0.55."
            }
          },
          "ex": {
            "h": "A worked example <span class=\"dim\">with a 30% rule.</span>",
            "p0": "Six days: +$450, −$120, +$1,200, +$300, −$80, +$260. Net profit is $2,010 and the best day is $1,200, which is 59.7% of it, well over 30%.",
            "p1": "To bring $1,200 down to 30%, total profit has to reach $1,200 ÷ 0.30 = $4,000. That is $1,990 more, and it has to come from days smaller than $1,200. A $1,500 day would become the new best day and lift the bar to $5,000."
          },
          "firms": {
            "h": "Consistency rules <span class=\"dim\">at some well-known firms.</span>",
            "th_firm": "Firm and program",
            "th_when": "Applies to",
            "th_rule": "Rule",
            "th_note": "Note",
            "r0": {
              "when": "Challenge and FTMO Trader account",
              "rule": "Best day at most 50% of total profit",
              "note": "Going over is not a breach; trade on until it is met."
            },
            "r1": {
              "when": "Funded account",
              "rule": "Best day at most 25% of total profit",
              "note": "A condition for payouts."
            },
            "r2": {
              "when": "Evaluation",
              "rule": "Best day under 55% of the profit target",
              "note": "Going over raises the target to best day ÷ 0.55."
            },
            "r3": {
              "when": "Evaluation",
              "rule": "Best day under 50% of total profit",
              "note": "At least 2 trading days."
            },
            "note": "Checked on the firms’ own pages on 3 December 2026. Rules change; confirm the numbers with your firm."
          },
          "faq_h": "Consistency rule questions",
          "faq": {
            "0": {
              "q": "What is the consistency rule in a prop firm?",
              "a": "A consistency rule caps how much of your profit can come from one trading day. With a 50% rule, your best day may be at most half of your total profit. Firms use it so that one lucky day cannot pass a challenge or fund a payout on its own."
            },
            "1": {
              "q": "How do I calculate the consistency rule?",
              "a": "Divide your best day’s profit by your total profit. A best day of $900 with $2,000 total profit is 45%, so it meets a 50% rule but not a 40% rule. Some firms divide by the profit of your winning days only, and Topstep divides by the profit target instead."
            },
            "2": {
              "q": "How much more profit do I need if my best day is too big?",
              "a": "Divide your best day by the rule and subtract what you already have. With a $1,200 best day and a 30% rule you need $4,000 in total, so $1,500 of total profit means $2,500 more, made on days smaller than $1,200. A bigger day would become the new best day and raise the bar again."
            },
            "3": {
              "q": "Does breaking the consistency rule fail my challenge?",
              "a": "At most firms, no. Going over the limit is not a breach: you keep trading until the rule is met again, which in practice raises your target. Check your firm’s terms, because a few firms apply it only at payout and a few treat it differently."
            },
            "4": {
              "q": "What is a 15% consistency rule?",
              "a": "Your best day may be at most 15% of your total profit, so you need at least about seven equal winning days to pass. It is one of the strictest settings. Enter 15 in the calculator to see how much you can make on one day without going over."
            }
          },
          "rel": {
            "dd": "Prop firm drawdown calculator →",
            "pp": "Pass probability calculator →",
            "tracker": "Prop firm rule tracker →",
            "what": "Consistency rule explained →",
            "guide": "How to plan around the rule →"
          },
          "cta_h": "Let the journal watch the rule.",
          "cta_p": "Wawe Journal’s prop firm tracker checks the consistency rule against every trade you log or sync and warns you when one day carries too much of your profit. Free to start.",
          "cta_btn": "Start for free"
        },
        "pip": {
          "crumb": "Pip value calculator",
          "h1": "Pip value calculator",
          "lead": "Pick a pair, gold or silver and enter your lot size. See what one pip is worth in USD for your position and for standard, mini and micro lots, then work out the profit or loss of a trade from its entry and exit.",
          "app_name": "Pip Value Calculator",
          "app_desc": "Free pip value and profit calculator for forex pairs, gold and silver: pip value per lot and for your lot size, and the profit or loss of a trade in USD.",
          "form": {
            "h": "Your position",
            "instr_legend": "Instrument and size",
            "instr": "Instrument",
            "lots": "Lot size",
            "price": "Current price",
            "price_hint": "The pip is paid in the second currency, so its USD value depends on this price.",
            "rate": "Exchange rate",
            "rate_hint": "Converts the second currency of the pair to USD.",
            "hint": "Account currency: USD. Prices and rates filled in are examples; enter the current ones for an exact pip value.",
            "pl_legend": "Profit or loss of a trade",
            "dir": "Direction",
            "buy": "Buy (long)",
            "sell": "Sell (short)",
            "entry": "Entry price",
            "exit": "Exit price",
            "pl_hint": "Uses the instrument and lot size above. On USD/JPY, USD/CHF and USD/CAD the result is converted to USD at the exit price, as it is when the trade closes."
          },
          "sym": {
            "gold": "XAU/USD (gold, 100 oz)",
            "silver": "XAG/USD (silver, 5,000 oz)"
          },
          "out": {
            "kpi": "Pip value of your position",
            "sub": "Fill in your numbers to see the pip value.",
            "lots_h": "Pip value per lot size",
            "l1": "Standard lot (1.00)",
            "l01": "Mini lot (0.10)",
            "l001": "Micro lot (0.01)",
            "units": "Units per lot",
            "moves_h": "Bigger moves",
            "th_move": "Move",
            "th_pos": "Your position",
            "th_lot": "1 lot",
            "pl_h": "Profit or loss",
            "move": "Price move",
            "pips": "Pips moved",
            "pv_used": "Pip value used",
            "disc": "A planning number, not investment advice. Assumes a USD account and standard contract sizes (100,000 units, 100 oz of gold, 5,000 oz of silver). Spreads, commissions and swaps are not included; check your broker’s contract specification."
          },
          "how_h": "One pip, three cases. <span class=\"dim\">The quote currency decides.</span>",
          "steps": {
            "0": {
              "t": "Quote currency is USD",
              "d": "On EUR/USD, GBP/USD, AUD/USD and NZD/USD one pip (0.0001) of a 100,000-unit lot is 10 US dollars. The pip value stays $10 per lot whatever the price."
            },
            "1": {
              "t": "Base currency is USD",
              "d": "On USD/JPY one pip (0.01) is 1,000 yen per lot. Divide by the price: at 150.00 that is $6.67. On USD/CHF at 0.8000 a pip is 10 francs, $12.50; on USD/CAD at 1.4000 it is $7.14."
            },
            "2": {
              "t": "Cross pairs",
              "d": "Neither currency is USD, so the quote currency is converted. On EUR/GBP a pip is £10 per lot; with GBP/USD at 1.3300 that is $13.30. On EUR/JPY or GBP/JPY it is 1,000 yen, $6.67 with USD/JPY at 150.00."
            }
          },
          "tbl": {
            "h": "Pip value per standard lot <span class=\"dim\">in a USD account.</span>",
            "th_inst": "Instrument",
            "th_pip": "1 pip",
            "th_val": "Per lot",
            "th_rate": "Rate used",
            "r0": {
              "pip": "0.0001",
              "val": "$10.00",
              "rate": "None needed"
            },
            "r1": {
              "pip": "0.01",
              "val": "$6.67",
              "rate": "USD/JPY 150.00"
            },
            "r2": {
              "pip": "0.0001",
              "val": "$12.50",
              "rate": "USD/CHF 0.8000"
            },
            "r3": {
              "pip": "0.0001",
              "val": "$7.14",
              "rate": "USD/CAD 1.4000"
            },
            "r4": {
              "pip": "0.01",
              "val": "$6.67",
              "rate": "USD/JPY 150.00"
            },
            "r5": {
              "pip": "0.0001",
              "val": "$13.30",
              "rate": "GBP/USD 1.3300"
            },
            "r6": {
              "pip": "0.0001",
              "val": "$6.50",
              "rate": "AUD/USD 0.6500"
            },
            "r7": {
              "pip": "0.0001",
              "val": "$12.50",
              "rate": "USD/CHF 0.8000"
            },
            "r8": {
              "inst": "XAU/USD (gold, 100 oz)",
              "pip": "$0.01",
              "val": "$1.00",
              "rate": "None needed"
            },
            "r9": {
              "inst": "XAG/USD (silver, 5,000 oz)",
              "pip": "$0.01",
              "val": "$50.00",
              "rate": "None needed"
            },
            "note": "The rates above are examples. Pip values on pairs that do not end in USD move with the exchange rate, so enter today’s rate in the calculator."
          },
          "gold": {
            "h": "XAU/USD pip value: <span class=\"dim\">which move is a pip?</span>",
            "p0": "One lot of gold is 100 ounces at most brokers, so every $1.00 the price moves is worth $100 per lot. Gold is quoted with two decimals, and the smallest step, $0.01, is worth $1 per lot.",
            "p1": "Brokers and traders do not agree on what a gold pip is. Some call $0.01 a pip ($1 per lot), many call $0.10 a pip ($10 per lot) and a few call $1.00 a pip. This calculator counts $0.01 as one pip and always shows the $0.10 and $1.00 values next to it, so you can match your platform.",
            "p2": "Silver works the same way with 5,000 ounces per lot: $0.01 is worth $50 per lot and $1.00 is worth $5,000. Some brokers use other contract sizes for metals, so check the contract specification before you size a trade."
          },
          "pl": {
            "h": "Profit and loss <span class=\"dim\">from entry and exit.</span>",
            "p0": "Profit = price move × units × the USD value of the quote currency. Buy 0.50 lots of EUR/USD at 1.1600 and sell at 1.1650: the move is 50 pips, each worth $5.00 on 0.50 lots, so the profit is $250. On a short trade the same move is a $250 loss.",
            "p1": "On gold, buy 0.50 lots at 4,000.00 and close at 4,010.00: the $10.00 move on 50 ounces is $500. On USD/JPY the yen profit is converted at the exit price: 0.50 lots from 150.00 to 150.50 makes 25,000 yen, which is $166.11 at 150.50."
          },
          "faq_h": "Pip value questions",
          "faq": {
            "0": {
              "q": "How do you calculate pip value?",
              "a": "Pip value = pip size × units per lot × lots, in the quote currency, then converted to your account currency. For EUR/USD: 0.0001 × 100,000 = $10 per standard lot, so 0.50 lots is $5 per pip. For USD/JPY at 150.00: 0.01 × 100,000 = 1,000 yen, which is $6.67 per lot."
            },
            "1": {
              "q": "What is the pip value of 1 lot of EUR/USD?",
              "a": "$10 per pip for a standard lot of 100,000 euros, $1 for a mini lot (0.10) and $0.10 for a micro lot (0.01). The same holds for every pair quoted in USD, such as GBP/USD, AUD/USD and NZD/USD, as long as your account is in USD."
            },
            "2": {
              "q": "What is the pip value of XAU/USD?",
              "a": "With 100 ounces per lot, a $0.01 move is worth $1 per lot, a $0.10 move $10 and a $1.00 move $100. Whether your broker calls $0.01 or $0.10 a pip depends on the broker, so compare the dollar move rather than the pip count."
            },
            "3": {
              "q": "How do I calculate profit on a forex trade?",
              "a": "Count the pips between entry and exit and multiply by the pip value of your position. A 40-pip win on 0.30 lots of GBP/USD is 40 × $3 = $120. On a short trade you make money when the exit is below the entry. Spreads, commissions and swaps come on top."
            },
            "4": {
              "q": "Why does pip value change on some pairs?",
              "a": "When the quote currency is not your account currency, each pip is paid in that currency and converted at the current rate. A pip on USD/JPY is always 1,000 yen per lot, but it is $6.67 at 150.00 and $7.14 at 140.00. On pairs quoted in USD the pip value stays fixed."
            }
          },
          "rel": {
            "ps": "Position size calculator →",
            "lev": "Leverage and margin calculator →",
            "ror": "Risk of ruin calculator →",
            "what": "What is a pip? →",
            "spread": "Spread explained →"
          },
          "cta_h": "Every trade, measured for you.",
          "cta_p": "Wawe Journal syncs your trades from cTrader and MetaTrader 4/5 or imports your statements, then shows your win rate, profit factor, expectancy and P&L calendar. Free to start.",
          "cta_btn": "Start for free"
        },
        "ddr": {
          "crumb": "Drawdown recovery calculator",
          "h1": "Drawdown recovery calculator",
          "lead": "Enter how far your account is down. See the gain it takes to get back to where you started and how many winning trades that is at your risk per trade and reward.",
          "app_name": "Drawdown Recovery Calculator",
          "app_desc": "Free drawdown recovery calculator: the gain needed to get back to breakeven after a loss and the number of winning trades it takes at a given risk and reward.",
          "form": {
            "h": "Your drawdown",
            "loss_legend": "The loss",
            "loss": "Drawdown (%)",
            "bal": "Balance before the loss",
            "bal_hint": "The balance is optional. Leave it empty to work in percentages only.",
            "trades_legend": "Your trades",
            "risk": "Risk per trade (%)",
            "rr": "Reward per win (R)",
            "wr": "Win rate (%), for the estimate",
            "rr_hint": "2 R means a win pays twice what you risk: with 1% risk, a win adds 2% to the balance and a loss takes 1% off."
          },
          "out": {
            "kpi": "Gain needed to recover",
            "sub": "Fill in your drawdown to see the gain needed.",
            "wins_h": "Winning trades in a row",
            "left": "Balance after the loss",
            "need": "Needed to get back",
            "after": "Balance after those wins",
            "est_h": "At your win rate",
            "est_badge": "Estimate",
            "growth": "Average growth per trade",
            "risk_h": "Wins in a row at other risk levels",
            "th_risk": "Risk per trade",
            "th_each": "Each win",
            "th_wins": "Wins",
            "disc": "A planning number, not investment advice. Assumes each win and loss is a fixed share of the current balance, with no costs. Prop firm drawdown limits are measured differently; check your rules."
          },
          "how_h": "Losses and gains <span class=\"dim\">are not the same size.</span>",
          "steps": {
            "0": {
              "t": "A loss shrinks the base",
              "d": "A 20% loss takes $10,000 to $8,000. Every gain after that is a percentage of $8,000, not of $10,000."
            },
            "1": {
              "t": "Divide the loss by what is left",
              "d": "Gain needed = loss ÷ (1 − loss). For 20%: 0.20 ÷ 0.80 = 25%, and $8,000 × 1.25 = $10,000."
            },
            "2": {
              "t": "Count the wins",
              "d": "At 1% risk and 2 R each win adds 2%, so the balance grows by 1.02 per win. ln(1.25) ÷ ln(1.02) = 11.27, so it takes 12 winning trades in a row."
            }
          },
          "tbl": {
            "h": "Drawdown recovery table <span class=\"dim\">from 5% to 90%.</span>",
            "th_loss": "Drawdown",
            "th_gain": "Gain needed",
            "th_w1": "Wins in a row, 1% risk, 2 R",
            "th_w2": "Wins in a row, 2% risk, 2 R",
            "r0": {
              "loss": "5%",
              "gain": "5.26%"
            },
            "r1": {
              "loss": "10%",
              "gain": "11.11%"
            },
            "r2": {
              "loss": "15%",
              "gain": "17.65%"
            },
            "r3": {
              "loss": "20%",
              "gain": "25.00%"
            },
            "r4": {
              "loss": "25%",
              "gain": "33.33%"
            },
            "r5": {
              "loss": "30%",
              "gain": "42.86%"
            },
            "r6": {
              "loss": "40%",
              "gain": "66.67%"
            },
            "r7": {
              "loss": "50%",
              "gain": "100.00%"
            },
            "r8": {
              "loss": "60%",
              "gain": "150.00%"
            },
            "r9": {
              "loss": "75%",
              "gain": "300.00%"
            },
            "r10": {
              "loss": "90%",
              "gain": "900.00%"
            },
            "note": "Wins in a row assume no losing trades in between. Every loss along the way adds to the count."
          },
          "why": {
            "h": "Small drawdowns <span class=\"dim\">are cheap to fix.</span>",
            "p0": "A 10% drawdown needs 11.11% to recover, close to the loss itself. At 50% the gain needed is 100%, and at 75% it is 300%. The curve gets steep fast, which is why most risk plans cap the loss per trade and per day long before an account gets that deep.",
            "p1": "Lower risk also means a slower climb: at 0.5% risk and 2 R, getting back from 20% takes 23 wins in a row instead of 12. Cutting risk keeps the hole small; it does not make the way out shorter."
          },
          "faq_h": "Drawdown recovery questions",
          "faq": {
            "0": {
              "q": "How do you calculate drawdown recovery?",
              "a": "Gain needed = loss ÷ (1 − loss), with the loss as a decimal. A 25% drawdown needs 0.25 ÷ 0.75 = 33.33% to get back to breakeven, because the gain is earned on the smaller balance that is left."
            },
            "1": {
              "q": "How much do I need to gain after a 50% loss?",
              "a": "100%. Half the account is gone, so what is left has to double. A $10,000 account down to $5,000 needs $5,000 of profit, which is 100% of $5,000."
            },
            "2": {
              "q": "How many winning trades does it take to recover?",
              "a": "If each win adds the same percentage of the balance, wins needed = ln(1 ÷ (1 − loss)) ÷ ln(1 + risk × R), rounded up. At 1% risk and 2 R, a 10% drawdown takes 6 wins in a row, a 20% drawdown 12 and a 30% drawdown 19. Every loss along the way adds more trades."
            },
            "3": {
              "q": "Should I raise my risk to recover a drawdown faster?",
              "a": "Higher risk shortens the way back, but it also makes the next losing streak deeper. At 2% risk and 2 R a 20% drawdown takes 6 wins instead of 12, while five losses in a row at 2% take another 9.6% off the account. Many traders lower their risk during a drawdown instead."
            },
            "4": {
              "q": "Does this apply to prop firm drawdown limits?",
              "a": "The percentages do, but prop firms measure their limits from the starting balance or from a trailing high, not as a share of what is left. Use the prop firm drawdown calculator to see how much room you have before a limit is hit."
            }
          },
          "rel": {
            "ror": "Risk of ruin calculator →",
            "dd": "Prop firm drawdown calculator →",
            "ps": "Position size calculator →",
            "comp": "Compounding calculator →",
            "guide": "How to recover from a drawdown →"
          },
          "cta_h": "See a drawdown building, early.",
          "cta_p": "Wawe Journal tracks your max drawdown, win rate and expectancy from every trade you log or sync, so you can see a drawdown forming before it gets deep. Free to start.",
          "cta_btn": "Start for free"
        },
        "comp": {
          "crumb": "Compounding calculator",
          "h1": "Compounding calculator",
          "lead": "Enter a starting balance, a return per period and how long it runs. See the final balance, the profit and every period in a table, with optional deposits or withdrawals.",
          "app_name": "Compounding Calculator for Traders",
          "app_desc": "Free compounding calculator: final balance, total profit and a period-by-period table from a starting balance, a return per period and optional deposits or withdrawals.",
          "form": {
            "h": "Your plan",
            "growth_legend": "Balance and return",
            "start": "Starting balance",
            "rate": "Return per period (%)",
            "period": "Period",
            "p_d": "Daily",
            "p_w": "Weekly",
            "p_m": "Monthly",
            "p_y": "Yearly",
            "n": "Number of periods",
            "rate_hint": "A negative return works too. A year counts as 252 trading days, 52 weeks or 12 months.",
            "dep_legend": "Deposits and withdrawals",
            "dep": "Added each period",
            "dep_hint": "Use a minus sign for a withdrawal. It is applied at the end of each period, after that period’s return."
          },
          "out": {
            "kpi": "Final balance",
            "sub": "Fill in your plan to see the final balance.",
            "growth_h": "Total profit",
            "start": "Starting balance",
            "deps": "Deposits and withdrawals",
            "in": "Total put in",
            "yr": "Same return per year",
            "tbl_h": "Period by period",
            "th_p": "Period",
            "th_dep": "Added",
            "th_profit": "Profit",
            "th_bal": "Balance",
            "disc": "A planning number, not investment advice. Assumes the same return every period, with no losing periods, costs or taxes. Real trading results do not arrive this way."
          },
          "how_h": "Compounding, <span class=\"dim\">step by step.</span>",
          "steps": {
            "0": {
              "t": "Grow the balance",
              "d": "Each period the balance is multiplied by 1 + the return. $10,000 at 3% becomes $10,300 after one month and $10,609 after two, because the second 3% is earned on $10,300."
            },
            "1": {
              "t": "Add or take out",
              "d": "A deposit or withdrawal is applied at the end of each period, after the return. From the next period on, the return is earned on the new balance."
            },
            "2": {
              "t": "Repeat for every period",
              "d": "Without deposits, final balance = start × (1 + r)ⁿ. $10,000 × 1.03²⁴ = $20,327.94, a profit of $10,327.94 in two years."
            }
          },
          "tbl": {
            "h": "$10,000 compounded monthly <span class=\"dim\">at different returns.</span>",
            "th_rate": "Return per month",
            "th_12": "After 12 months",
            "th_24": "After 24 months",
            "th_36": "After 36 months",
            "r0": {
              "rate": "1%",
              "c0": "$11,268.25",
              "c1": "$12,697.35",
              "c2": "$14,307.69"
            },
            "r1": {
              "rate": "2%",
              "c0": "$12,682.42",
              "c1": "$16,084.37",
              "c2": "$20,398.87"
            },
            "r2": {
              "rate": "3%",
              "c0": "$14,257.61",
              "c1": "$20,327.94",
              "c2": "$28,982.78"
            },
            "r3": {
              "rate": "5%",
              "c0": "$17,958.56",
              "c1": "$32,251.00",
              "c2": "$57,918.16"
            },
            "note": "No deposits and no losing months. Each cell is $10,000 × (1 + r)ⁿ."
          },
          "real": {
            "h": "Steady returns <span class=\"dim\">are not how trading works.</span>",
            "p0": "Real trading results arrive unevenly: winning months, losing months and flat ones. Making 3% every single month with no losing month is very rare, and one 20% drawdown needs a 25% gain just to get back to where it was.",
            "p1": "Use the table to see what a target means in money, not as a forecast. A month at −10% followed by a month at +10% leaves you 1% down, not flat: the size and timing of losses matter as much as the average return."
          },
          "faq_h": "Compounding questions",
          "faq": {
            "0": {
              "q": "How do you calculate compounding on a trading account?",
              "a": "Final balance = start × (1 + r)ⁿ, with r the return per period and n the number of periods. $10,000 at 2% a month for 12 months is $10,000 × 1.02¹² = $12,682.42."
            },
            "1": {
              "q": "What does 1% a day compound to?",
              "a": "Over 252 trading days, 1% a day turns $1,000 into about $12,274, more than 12 times the start. Numbers like this show why daily return targets get out of hand quickly; very few traders come close to them over a full year."
            },
            "2": {
              "q": "Is the deposit added before or after the return?",
              "a": "After. Each period first earns its return on the balance, then the deposit or withdrawal is applied. The amount you add starts compounding in the next period."
            },
            "3": {
              "q": "How much is 3% a month per year?",
              "a": "42.58%, not 36%. Compounded, 1.03¹² = 1.4258, so each month’s gain also earns in the months after it. The calculator shows this as the same return per year."
            },
            "4": {
              "q": "Can I use this for withdrawals or payouts?",
              "a": "Yes. Enter the amount you plan to take out each period with a minus sign. The table shows whether the balance still grows or runs down, and the calculator tells you in which period it would run out."
            }
          },
          "rel": {
            "ddr": "Drawdown recovery calculator →",
            "ror": "Risk of ruin calculator →",
            "ps": "Position size calculator →"
          },
          "cta_h": "Measure the returns you really make.",
          "cta_p": "Wawe Journal turns the trades you log, import or sync into a P&L calendar, win rate, profit factor and max drawdown, so you can compare your plan with what happened. Free to start.",
          "cta_btn": "Start for free"
        },
        "ror": {
          "crumb": "Risk of ruin calculator",
          "h1": "Risk of ruin calculator",
          "lead": "How likely is a losing streak to take your account down to a level you can’t come back from? Enter your win rate, risk-reward and risk per trade. 10,000 simulated accounts answer.",
          "app_name": "Risk of Ruin Calculator",
          "app_desc": "Free Monte Carlo risk of ruin calculator for traders: the chance of hitting a drawdown limit from win rate, risk-reward and risk per trade.",
          "form": {
            "h": "Your strategy",
            "edge": "Edge",
            "wr": "Win rate (%)",
            "rr": "Reward : risk (avg win ÷ avg loss)",
            "risk_leg": "Risk",
            "risk": "Risk per trade (%)",
            "sizing": "Position sizing",
            "sizing_compound": "% of current balance",
            "sizing_fixed": "% of starting balance",
            "ruin_leg": "Ruin",
            "ruin": "Ruin at a drawdown of (%)",
            "from": "Measured from",
            "from_start": "Starting balance",
            "from_peak": "Highest balance",
            "n": "Number of trades",
            "hint": "Use 10% from the starting balance to model a static prop firm max drawdown, or from the highest balance for a trailing one."
          },
          "out": {
            "kpi": "Risk of ruin",
            "kpi_sub": "Fill in your numbers to run the simulation.",
            "edge_h": "Edge per trade",
            "be": "Break-even win rate at this reward",
            "exp": "Expected result per trade",
            "after_h": "After all trades",
            "median": "Median balance (start = 100%)",
            "profit": "Accounts in profit",
            "dd": "Median deepest drawdown",
            "dd95": "Deepest drawdown, worst 5%",
            "streak": "Median longest losing streak",
            "streak95": "Longest losing streak, worst 5%",
            "levels_h": "Same edge, other risk levels",
            "th_risk": "Risk / trade",
            "th_ror": "Risk of ruin",
            "th_median": "Median balance",
            "disc": "A simulation from the numbers you enter, not a forecast and not investment advice. Real trades vary in size and losses cluster, so real risk is usually higher."
          },
          "three": {
            "h": "Three numbers decide your risk of ruin. <span class=\"dim\">Only one is fully in your control.</span>",
            "items": {
              "0": {
                "t": "Win rate",
                "d": "How often a trade ends in profit. It comes from your strategy and the market, and it drifts: a 50% strategy runs at 35% for weeks at a time."
              },
              "1": {
                "t": "Reward : risk",
                "d": "Your average win divided by your average loss. Together with the win rate it sets the edge: at 1.5 you break even at a 40% win rate, at 2.0 at 33%."
              },
              "2": {
                "t": "Risk per trade",
                "d": "The one number you choose before every trade. Halving it often cuts the risk of ruin by far more than half, because a ruin then needs a much longer losing streak."
              }
            }
          },
          "streak": {
            "h": "Losing streaks are normal. <span class=\"dim\">Size for them.</span>",
            "th": {
              "0": "Losses in a row",
              "1": "1% risk",
              "2": "2% risk",
              "3": "5% risk",
              "4": "10% risk"
            },
            "rows": {
              "0": {
                "0": "−4.9%",
                "1": "−9.6%",
                "2": "−22.6%",
                "3": "−41.0%"
              },
              "1": {
                "0": "−9.6%",
                "1": "−18.3%",
                "2": "−40.1%",
                "3": "−65.1%"
              },
              "2": {
                "0": "−14.0%",
                "1": "−26.1%",
                "2": "−53.7%",
                "3": "−79.4%"
              }
            },
            "note": "Drawdown when each loss risks a percentage of the current balance. With a 45% win rate, a streak of 10 losses or more shows up in about four out of ten runs of 500 trades."
          },
          "faq_h": "Risk of ruin questions",
          "faq": {
            "0": {
              "q": "What is risk of ruin in trading?",
              "a": "Risk of ruin is the chance that a run of losses takes your account down to a level you can’t or won’t trade from: zero, half the account, or a prop firm’s max drawdown. It depends on three numbers: your win rate, how big your wins are compared with your losses (risk-reward), and how much of the account you risk on each trade."
            },
            "1": {
              "q": "How does the calculator work?",
              "a": "It runs a Monte Carlo simulation: 10,000 accounts each take your number of trades, and every trade is a win or a loss drawn at random with your win rate. A win adds your risk times the reward ratio, a loss takes away your risk. The risk of ruin is the share of accounts that touched the ruin level at any point. The random numbers come from a fixed seed, so the same inputs always give the same result."
            },
            "2": {
              "q": "Can a strategy with a positive expectancy still be ruined?",
              "a": "Yes. Expectancy tells you what happens on average over many trades, but you trade one sequence of trades, not the average. With a 50% win rate and 1.5R winners the expectancy is +0.25R per trade, yet risking 10% per trade about one account in five still loses half its balance within 500 trades before the edge shows. Lowering the risk per trade is the most direct way to lower the risk of ruin."
            },
            "3": {
              "q": "What ruin level should I use for a prop firm challenge?",
              "a": "Use the firm’s max drawdown: 10% for most two-step challenges. Pick “starting balance” for a static limit and “highest balance” for a trailing one. The daily loss limit is a separate rule; the prop firm pass probability calculator simulates both at once."
            },
            "4": {
              "q": "Why are real results riskier than the calculator shows?",
              "a": "The simulation gives every win the same size and every loss the same size, and treats trades as independent. Real trades vary in size, losses can be bigger than planned through slippage, and losing trades often come in clusters when the market changes. Treat the result as a lower bound for the real risk."
            }
          },
          "rel": {
            "0": "Position size calculator →",
            "1": "Prop firm pass probability →",
            "2": "Expectancy explained →",
            "3": "Leverage and margin calculator →",
            "4": "Drawdown recovery calculator →",
            "5": "Compounding calculator →",
            "6": "Risk of ruin explained →"
          },
          "cta": {
            "h": "Run it on your real numbers.",
            "p": "Wawe Journal calculates your win rate, average win and loss and max drawdown from every trade you log or sync, so the inputs here come from facts, not hopes. Free to start.",
            "btn": "Start for free"
          }
        },
        "dd": {
          "crumb": "Drawdown calculator",
          "app_name": "Prop Firm Drawdown Calculator",
          "app_desc": "Free calculator for prop firm daily loss limits and static or trailing max drawdown, with presets for FTMO, FundedNext and FundingPips challenges.",
          "h1": "Prop firm drawdown calculator",
          "lead": "Pick your firm, phase and account size, enter today’s numbers and see exactly where your daily loss limit and max drawdown sit, and how much you can still lose today before a rule breaks.",
          "form_h": "Your challenge",
          "today": "Today",
          "equity": "Current equity (balance + open P&L)",
          "daystart": "Balance at the start of today",
          "peak": "Highest end-of-day balance so far",
          "peak_hint": "Trailing drawdown follows your best daily close, not intraday highs.",
          "kpi": "You can lose today",
          "room_empty": "Fill in your numbers to see the room left before a rule breaks.",
          "daily_h": "Daily loss limit",
          "max_h": "Max drawdown",
          "target_h": "Profit target",
          "row": {
            "limit": "Limit today",
            "floor": "Equity must stay above",
            "used": "Lost so far today",
            "type": "Type",
            "stop": "Stop level (account fails below)",
            "dist": "Distance in % of start",
            "next": "Stop tomorrow if today closes here",
            "target_bal": "Target balance",
            "target_left": "Still needed"
          },
          "disc": "An estimate for planning, not investment advice. Firm names are trademarks of their owners. Wawe Journal is not affiliated with or endorsed by them. Rules change; confirm the numbers with your firm.",
          "rules_h": "Two loss rules decide every challenge. <span class=\"dim\">Here is how each one is measured.</span>",
          "rules": {
            "0": {
              "t": "Daily loss limit",
              "d": "The most you may lose in one trading day, counted from the balance the day started with and usually checked on equity, so open trades count. The amount is either fixed from the starting balance (5% of $100,000 is $5,000 every day) or a share of the day’s starting balance, which grows after winning days. It resets at the firm’s daily reset."
            },
            "1": {
              "t": "Max drawdown",
              "d": "The lowest level your account may ever reach. With a 10% static limit on $100,000 the stop sits at $90,000 for the whole challenge. With a trailing limit the stop follows your best result, so profits you give back count against you."
            }
          },
          "sv_h": "Static vs trailing drawdown, <span class=\"dim\">on a $100,000 account with a 10% limit.</span>",
          "sv": {
            "0": {
              "t": "Static",
              "d": "The stop is $90,000 from day one to the end. Making $4,000 and giving it back does not move it. You always know the worst-case number in advance."
            },
            "1": {
              "t": "Trailing end of day",
              "d": "The stop is your highest daily closing balance minus $10,000. Close a day at $104,000 and the stop rises to $94,000; it never moves down again. Intraday highs do not count, only the balance at the daily reset."
            },
            "2": {
              "t": "Trailing with a lock",
              "d": "Some firms stop trailing once the stop reaches the starting balance. After that your floor is $100,000 for good, which works like a static limit above break-even. Pick “The starting balance” under the rules to model it."
            }
          },
          "sv_note": "The calculator moves a trailing stop only at the end of the day, the same way the Wawe Journal prop tracker does. If your firm trails intraday on equity, your real stop can be higher.",
          "presets_h": "Preset rules <span class=\"dim\">used by the calculator.</span>",
          "presets_lead": "These are the presets of the Wawe Journal prop tracker",
          "last_checked": "last checked",
          "presets_lead2": "Rules change; confirm the numbers with your firm. For any other firm, choose “Custom rules” and enter its limits.",
          "th": {
            "preset": "Preset",
            "phase": "Phase",
            "target": "Target",
            "daily": "Daily loss",
            "max": "Max loss",
            "reset": "Daily reset"
          },
          "tbl": {
            "of_start": "of starting balance",
            "of_day_start": "of day-start balance",
            "static": "static",
            "trail": "trailing EOD",
            "trail_lock": "trailing EOD, locks at start",
            "trail_intraday": "trailing intraday",
            "trail_intraday_lock": "trailing intraday, locks at start",
            "none": "None",
            "server_time": "platform server time"
          },
          "pct": {
            "1": "1%",
            "2": "2%",
            "3": "3%",
            "4": "4%",
            "5": "5%",
            "6": "6%",
            "7": "7%",
            "8": "8%",
            "9": "9%",
            "10": "10%",
            "12": "12%",
            "15": "15%",
            "20": "20%",
            "4_5": "4.5%"
          },
          "tm_note": "Firm names are trademarks of their owners. Wawe Journal is not affiliated with or endorsed by them.",
          "faq_h": "Drawdown calculator questions",
          "faq": {
            "0": {
              "q": "What is the difference between static and trailing drawdown?",
              "a": "A static max drawdown is a fixed floor: on a $100,000 account with a 10% limit you fail if equity drops below $90,000, no matter how much you made before. A trailing end-of-day drawdown follows your highest closing balance: if your best day closed at $104,000 the floor moves up to $94,000 and never moves back down. Some firms stop the trailing floor once it reaches the starting balance."
            },
            "1": {
              "q": "Is the daily loss limit measured on balance or equity?",
              "a": "Most firms check the daily loss on equity, which includes open trades, against the balance the day started with. That is why this calculator asks for your current equity. The limit amount itself is either a fixed share of the starting balance (the FTMO preset uses 5% of $100,000 = $5,000 every day) or a share of the day’s starting balance (the FundingPips presets)."
            },
            "2": {
              "q": "When does the daily loss limit reset?",
              "a": "At the firm’s daily reset, usually midnight in the firm’s or the trading server’s time zone. The presets use midnight Prague time for FTMO, UTC+3 for FundingPips and your platform’s server time for FundedNext. The calculator shows the reset for the preset you pick."
            },
            "3": {
              "q": "Do I need an account to use the calculator?",
              "a": "No. The calculator runs in your browser and nothing you type is sent or stored. If you want the same numbers updated automatically from your trades, the Wawe Journal prop firm tracker calculates them from your journal with the same rule engine."
            },
            "4": {
              "q": "Why could my firm’s dashboard show a different number?",
              "a": "Firms differ in details such as commissions and swaps, intraday versus end-of-day trailing and the exact reset time, and they update their rules. Use the result as a planning number and confirm the limits with your firm. Rules change; confirm the numbers with your firm."
            }
          },
          "rel": {
            "pp": "Pass probability calculator →",
            "tracker": "Prop firm rule tracker →",
            "pricing": "Plans and pricing →",
            "news": "Prop firm news trading rules →",
            "ddr": "Drawdown recovery calculator →",
            "cons": "Consistency rule calculator →",
            "guide": "Static vs trailing drawdown →"
          },
          "cta_h": "Let the journal do this math.",
          "cta_p": "Wawe Journal’s prop firm tracker recalculates your daily loss and drawdown from every trade you log or sync. Free to start.",
          "cta_btn": "Start for free"
        },
        "pp": {
          "crumb": "Pass probability",
          "app_name": "Prop Firm Challenge Pass Probability Calculator",
          "app_desc": "Free Monte Carlo calculator that estimates the chance to pass a prop firm challenge from win rate, average win and loss, risk per trade and trades per day.",
          "h1": "Prop firm challenge pass probability calculator",
          "lead": "Enter your win rate, average win and loss, risk and trades per day. A Monte Carlo simulation plays your challenge thousands of times and shows how often you pass, and which rule ends it when you don’t.",
          "form_h": "Your challenge",
          "trading": "Your trading",
          "unit": "Enter wins and losses in",
          "wr": "Win rate (%)",
          "tpd": "Trades per day",
          "win": "Average win (R)",
          "loss": "Average loss (R)",
          "risk": "Risk per trade (% of account)",
          "risk_hint": "1R = $1,000 on this account.",
          "kpi": "Pass probability",
          "running": "Running the simulation…",
          "stat": {
            "daily": "<i class=\"tl-dot tl-c-daily\"></i>Fail by daily loss",
            "max": "<i class=\"tl-dot tl-c-max\"></i>Fail by max drawdown",
            "open": "Target not reached in time",
            "days": "Median trading days to reach the target"
          },
          "risk_h": "Same trades, different risk",
          "th": {
            "risk": "Risk",
            "pass": "Pass",
            "daily": "Daily",
            "max": "Max DD"
          },
          "row": {
            "exp": "Expected result per trade",
            "streak": "Losing trades in one day that break the daily limit",
            "runs": "Simulated challenges"
          },
          "disc": "An estimate from a synthetic sample built from your inputs (240 trades with exactly your win rate and average win and loss), not a promise and not investment advice. Firm names are trademarks of their owners. Wawe Journal is not affiliated with or endorsed by them. Rules change; confirm the numbers with your firm.",
          "how_h": "How the simulation works <span class=\"dim\">in three steps.</span>",
          "how": {
            "0": {
              "t": "A trade sample from your numbers",
              "d": "Your win rate, average win and average loss become a sample of 240 trades. In R mode, 1R is your risk per trade as a share of the account; in $ mode you enter the amounts directly."
            },
            "1": {
              "t": "Thousands of challenges",
              "d": "The challenge is played 2,000 times per risk level. Each day places your trades per day, each trade drawn at random, and every rule is checked after every trade and at every daily close."
            },
            "2": {
              "t": "How it ends",
              "d": "Each run ends in a pass, a daily loss breach, a max drawdown breach, or no result inside the time window (the firm’s maximum trading days, or 60 trading days when there is no limit)."
            }
          },
          "how_note": "The engine is the same one the Wawe Journal prop firm tracker and AI coach use on real trades. Once the target is reached a run counts as passed; any remaining minimum trading days are assumed to be completed with minimal trades.",
          "odds_h": "What moves your odds <span class=\"dim\">the most.</span>",
          "odds": {
            "0": {
              "t": "Risk per trade against the daily limit",
              "d": "With 1% risk and a 5% daily limit you need six full losses in one day to fail. At 2.5% risk, three are enough. Most failed challenges are one bad day, not a bad month."
            },
            "1": {
              "t": "Edge, not win rate alone",
              "d": "A 40% win rate with 2R winners has a better expectancy than 60% with 0.5R winners. A negative expectancy rarely passes however small the risk; a positive one passes more often when the risk leaves room for losing streaks."
            }
          },
          "faq_h": "Pass probability questions",
          "faq": {
            "0": {
              "q": "How is the pass probability calculated?",
              "a": "With a Monte Carlo simulation. The calculator plays the rest of the challenge 2,000 times for each risk level. Every simulated day places your number of trades, each one drawn at random from a trade sample, and checks the rules the way the Wawe Journal prop tracker does: daily loss on the running intraday result, static or end-of-day trailing max drawdown, profit target, maximum trading days and the consistency rule. The pass probability is the share of runs that reach the target without breaking a rule."
            },
            "1": {
              "q": "Why does it use a synthetic trade sample?",
              "a": "The simulator needs a list of trades. Here it builds 240 trades from your inputs: exactly your win rate, every win the size of your average win and every loss the size of your average loss, spread over your trades per day. Real trades vary in size and come in streaks, so real outcomes spread wider than this estimate. Inside Wawe Journal the same simulation runs on your own closed trades instead."
            },
            "2": {
              "q": "Is the result a guarantee that I will pass?",
              "a": "No. It is an estimate from the numbers you enter, not a promise and not investment advice. It assumes your win rate and trade sizes stay the same for the whole challenge, which rarely happens. Use it to compare risk settings and to see which rule is most likely to end the challenge."
            },
            "3": {
              "q": "Why does a smaller risk per trade often pass more often?",
              "a": "Because the daily loss limit and the max drawdown punish losing streaks, not average results. With a smaller risk it takes more losses in a row to break a limit, so more runs survive long enough to reach the target. The table under the result shows the same trades at 50%, 75%, 100% and 125% of your risk."
            },
            "4": {
              "q": "Can I run it on my real trades?",
              "a": "Yes. The Wawe Journal prop firm tracker runs the same simulation on the closed trades in your journal once a challenge has at least 20 trades, and shows the pass probability on your dashboard. Starting is free."
            }
          },
          "rel": {
            "dd": "Drawdown calculator →",
            "tracker": "Prop firm rule tracker →",
            "pricing": "Plans and pricing →",
            "cons": "Consistency rule calculator →"
          },
          "cta_h": "Run it on your real trades.",
          "cta_p": "Wawe Journal’s prop firm tracker runs this simulation on your own closed trades and shows the result on your dashboard. Free to start.",
          "cta_btn": "Start for free"
        },
        "propf": {
          "legend": "Firm and account",
          "firm": "Prop firm preset",
          "custom": "Custom rules",
          "phase": "Phase",
          "size": "Account size",
          "other": "Other amount",
          "size_other": "Other account size ($)",
          "rules": "Rules used",
          "target": "Profit target (%)",
          "daily": "Daily loss limit (%)",
          "daily_base": "Daily limit is a % of",
          "base_initial": "Starting balance (fixed amount)",
          "base_day": "Today’s starting balance",
          "max": "Max loss (%)",
          "max_type": "Max loss type",
          "static": "Static",
          "trailing": "Trailing (end of day)",
          "trailing_intraday": "Trailing (intraday)",
          "lock": "Trailing stop stops rising at",
          "lock_none": "Never (keeps trailing)",
          "lock_start": "The starting balance",
          "min_days": "Min trading days",
          "max_days": "Max trading days",
          "consistency": "Consistency: best day max % of total profit",
          "note": "Preset values come from Wawe Journal’s prop tracker. Rules change; confirm the numbers with your firm.",
          "ph": {
            "phase_1_challenge": "Phase 1 (Challenge)",
            "phase_2_verification": "Phase 2 (Verification)",
            "funded_ftmo_trader": "Funded (FTMO Trader)",
            "phase_1_single_phase": "Phase 1 (Single Phase)",
            "phase_1": "Phase 1",
            "phase_2": "Phase 2",
            "funded": "Funded",
            "phase_1_student": "Phase 1 (Student)",
            "phase_2_practitioner": "Phase 2 (Practitioner)",
            "funded_master": "Funded (Master)",
            "phase_1_bem_one": "Phase 1 (BEM One)",
            "phase_1_one_only": "Phase 1 (One-Only)",
            "step_1": "Step 1",
            "step_2": "Step 2",
            "step_3": "Step 3",
            "funded_pro": "Funded (Pro)",
            "funded_qualified": "Funded (Qualified)",
            "phase_1_alpha_one": "Phase 1 (Alpha One)",
            "phase_1_e8_one": "Phase 1 (E8 One)",
            "phase_1_1_step": "Phase 1 (1-Step)",
            "phase_1_one_phase": "Phase 1 (One Phase)",
            "trading_combine": "Trading Combine",
            "express_funded_xfa": "Express Funded (XFA)",
            "evaluation_eod": "Evaluation (EOD)",
            "performance_account_pa": "Performance Account (PA)",
            "evaluation_intraday": "Evaluation (Intraday)",
            "evaluation": "Evaluation",
            "sim_funded": "Sim Funded",
            "test": "Test",
            "pro_account": "PRO Account",
            "growth_evaluation": "Growth Evaluation"
          }
        },
        "pricing": {
          "crumb": "Pricing",
          "h1": "Simple pricing. Start free.",
          "lead": "Backtesting, prop firm tracking, cTrader and MetaTrader sync and the AI coach are on every plan. Pro is for traders running several accounts and strategies.",
          "monthly": "Monthly",
          "yearly": "Yearly · save 31%",
          "starter": {
            "tag": "Starter",
            "forever": "forever",
            "desc": "Everything you need to start journaling.",
            "cta": "Start for free",
            "f0": "Unlimited trade logging & calendar",
            "f1": "CSV & broker import, cTrader & MetaTrader auto-sync",
            "f2": "Core analytics",
            "f3": "1 backtest account",
            "f4": "1 prop firm rule tracker",
            "f5": "AI coach with a daily message allowance"
          },
          "pro": {
            "tag": "Pro · most popular",
            "per_month": "/ month",
            "per_year": "/ year",
            "desc_m": "For traders running several accounts and strategies.",
            "desc_y": "About $8.25 a month, 31% less than paying monthly.",
            "cta": "Go Pro",
            "f0": "Everything in Starter",
            "f1": "More AI coach messages every day",
            "f2": "Up to 10 backtest accounts",
            "f3": "Up to 10 prop firm rule trackers",
            "f4": "Strategy comparison & advanced analytics",
            "f5": "Overtrade & daily loss alerts"
          },
          "note": "Prices in USD. Card payments renew until you cancel; crypto payments cover one period.",
          "compare_h2": "Compare every feature",
          "th_feature": "Feature",
          "th_starter": "Starter",
          "th_pro": "Pro",
          "rel_backtest": "Backtesting →",
          "rel_prop": "Prop firm tracker →",
          "rel_coach": "AI coach →",
          "faq_h2": "Pricing questions",
          "terms": "Full terms: <a href=\"/terms\">Terms of Service</a> · <a href=\"/privacy\">Privacy Policy</a>",
          "cta_h2": "Your journal is one minute away.",
          "cta_p": "Start on the free plan and upgrade only when you need more.",
          "cta_btn": "Start for free",
          "rows": {
            "0": {
              "f": "Trade logging & P&L calendar",
              "p": "Unlimited",
              "s": "Unlimited"
            },
            "1": {
              "f": "Import (MetaTrader 4/5, TradingView, Binance, Bybit, IBKR, XTB, OANDA, CSV, Excel)",
              "p": "Included",
              "s": "Included"
            },
            "2": {
              "f": "cTrader & MetaTrader auto-sync",
              "p": "Included",
              "s": "Included"
            },
            "3": {
              "f": "Core analytics (win rate, profit factor, expectancy, drawdown)",
              "p": "Included",
              "s": "Included"
            },
            "4": {
              "f": "Strategy comparison & advanced analytics",
              "p": "Included"
            },
            "5": {
              "f": "AI coach",
              "p": "More messages every day",
              "s": "Daily allowance"
            },
            "6": {
              "f": "Backtest accounts",
              "p": "Up to 10",
              "s": "1"
            },
            "7": {
              "f": "Trades on real-data backtests",
              "p": "Unlimited",
              "s": "Monthly allowance"
            },
            "8": {
              "f": "Backtest chart drawings",
              "p": "Saved to your account",
              "s": "Kept for the session"
            },
            "9": {
              "f": "Prop firm rule trackers",
              "p": "Up to 10",
              "s": "1"
            },
            "10": {
              "f": "Overtrade & daily loss alerts",
              "p": "Included"
            },
            "11": {
              "f": "Customizable dashboard charts",
              "p": "Included"
            },
            "12": {
              "f": "Journals (one per account)",
              "p": "Up to 10",
              "s": "2"
            },
            "13": {
              "f": "Add trades from a screenshot with AI",
              "p": "Higher daily allowance",
              "s": "Daily allowance, shared with the coach"
            }
          },
          "faq": {
            "0": {
              "q": "Is Wawe Journal really free?",
              "a": "Yes. The Starter plan is free with no time limit and no card required. It covers unlimited trade logging, imports, cTrader and MetaTrader auto-sync, core analytics, one backtest account, one prop firm tracker and the AI coach with a daily message allowance."
            },
            "1": {
              "q": "What does Pro add?",
              "a": "More AI coach messages every day, up to 10 backtest accounts and 10 prop firm trackers, unlimited trades on real-data backtests, saved chart drawings, strategy comparison and advanced analytics, overtrade and daily loss alerts, and a customizable dashboard."
            },
            "2": {
              "q": "How can I pay?",
              "a": "By credit or debit card (processed by Creem, renews automatically until you cancel) or by cryptocurrency (processed by NOWPayments, a one-time prepayment for one period that does not renew)."
            },
            "3": {
              "q": "Can I cancel or get a refund?",
              "a": "You can cancel a card subscription at any time from your account settings; Pro stays active until the end of the period you paid for. If you are not happy with Pro, you can request a full refund within 14 days of your first payment by emailing support@wawejournal.com."
            },
            "4": {
              "q": "How much do I save with the yearly plan?",
              "a": "The yearly plan is $99 a year, about $8.25 a month, compared with $144 for twelve monthly payments: roughly 31% less."
            }
          }
        },
        "prop": {
          "crumb": "Prop firm tracker",
          "h1": "Pass the challenge. Watch every rule in real time.",
          "lead": "Wawe Journal’s prop firm tracker checks your trades against your firm’s rule set: daily loss, max drawdown, profit target and trading days. You see how much room is left before a bad day ends the challenge.",
          "cta_track": "Track a challenge free",
          "cta_plans": "See plans",
          "presets_title": "34 ready presets across 17 Forex &amp; Futures firms <span class=\"dim\">and a custom template for any other firm.</span>",
          "custom_chip": "Custom rules for any firm",
          "note": "Firm names are trademarks of their owners. Wawe Journal is not affiliated with or endorsed by them.",
          "rules_title": "Every rule that can fail a challenge, <span class=\"dim\">tracked.</span>",
          "rules": {
            "0": {
              "t": "Daily loss limit",
              "d": "Measured the way your firm measures it, from the day’s starting balance, with the firm’s own reset time zone (for example midnight in Prague for FTMO)."
            },
            "1": {
              "t": "Max drawdown",
              "d": "Static or end-of-day trailing drawdown, with the exact stop level and the distance left to it."
            },
            "2": {
              "t": "Profit target",
              "d": "Progress toward the target of the current phase, in money and percent."
            },
            "3": {
              "t": "Trading days and consistency",
              "d": "Minimum trading days and, where the firm has one, a consistency rule that caps how much of the profit can come from a single day."
            },
            "4": {
              "t": "Phases",
              "d": "Move from Phase 1 to verification and funded with one click, keeping your customized rules or switching to the next phase’s defaults."
            },
            "5": {
              "t": "Pass probability",
              "d": "A Monte Carlo simulation of the rest of the challenge, built from your own trades, shows your odds of passing."
            }
          },
          "steps_title": "Stop the spiral <span class=\"dim\">before it starts.</span>",
          "steps_lead": "Most challenges are lost on one emotional day, not on a bad strategy. The tracker shows how much daily loss and drawdown is left before every trade, Pro adds overtrade and daily loss alerts, and the <a href=\"/#coach\">AI coach</a> knows your active challenges, so you can ask it how much risk is left today.",
          "steps": {
            "0": {
              "t": "Connect or import",
              "d": "Sync cTrader or MetaTrader 4/5 automatically, or import a CSV or Excel statement."
            },
            "1": {
              "t": "Pick your firm and size",
              "d": "Choose the preset, the phase and the account size, from $5K to $200K or a custom balance."
            },
            "2": {
              "t": "Trade with the numbers in view",
              "d": "The dashboard card shows each rule as a meter, so you always know what is left."
            }
          },
          "faq_title": "Prop firm tracker questions",
          "faq": {
            "0": {
              "q": "Which prop firms are supported?",
              "a": "Wawe Journal ships 34 ready rule presets across 17 Forex/CFD and Futures prop firms—including FTMO, FundedNext, FundingPips, BEM Funding, The5ers, Alpha Capital, E8 Markets, BrightFunded, Blueberry Funded, Maven Trading, FXIFY, Goat Funded Trader, Topstep, Apex Trader Funding, MyFundedFutures, Take Profit Trader and Tradeify. For any other firm, start from the custom template and enter its daily loss, drawdown, target and reset time zone yourself."
            },
            "1": {
              "q": "Are the rule presets always up to date?",
              "a": "Presets are checked against each firm’s public rules, but firms change their terms. Every value stays editable, so confirm the numbers with your own firm’s dashboard and adjust them if needed. Wawe Journal is not affiliated with any prop firm."
            },
            "2": {
              "q": "How does the tracker get my trades?",
              "a": "From your journal: connect MetaTrader 4/5 or cTrader for automatic sync, import a statement from another broker, or log trades by hand. The tracker recalculates every rule from those trades."
            },
            "3": {
              "q": "Is the prop firm tracker free?",
              "a": "Yes. The free Starter plan includes one prop firm rule tracker. Pro allows up to ten, for traders running several challenges or funded accounts at once."
            },
            "4": {
              "q": "What is the pass probability?",
              "a": "Once a challenge has enough trades, the tracker runs a Monte Carlo simulation of the rest of the challenge using your own trade results and shows how often you would hit the profit target before breaking a rule. It is an estimate from your past trades, not a promise."
            }
          },
          "related": {
            "0": "Drawdown calculator →",
            "1": "Pass probability calculator →",
            "2": "Practice with backtest replay →",
            "3": "Compare plans →",
            "4": "Prop firm news trading rules →",
            "5": "Static vs trailing drawdown →"
          },
          "cta_title": "Protect your funded account.",
          "cta_text": "Create a free Wawe Journal account and add your first challenge in a minute.",
          "cta_start": "Start for free"
        },
        "btl": {
          "crumb": "Backtesting",
          "h1": "Backtest your strategy, candle by candle.",
          "lead": "Wawe Journal’s backtest replay lets you go back in time, trade a setup a hundred times with simulated orders and see in your journal whether it really has an edge. Free to start, right in your browser.",
          "cta_primary": "Start backtesting free",
          "cta_secondary": "See plans",
          "how": {
            "0": {
              "h": "Pick your data and start date",
              "p": "Create a backtest account, choose a symbol, a timeframe and the date the replay starts from. Start instantly on synthetic data, or connect cTrader for real candles."
            },
            "1": {
              "h": "Replay and trade",
              "p": "Step one candle at a time or play from 0.1 to 10 candles per second. Place buy and sell orders with lot size, stop loss and take profit, and see risk, reward and R:R before you click."
            },
            "2": {
              "h": "Review the results",
              "p": "Every closed trade is recorded with its balance, equity and statistics. Link a real-data account to a journal and analyze the trades next to your live ones, or keep them apart."
            },
            "h2a": "How backtest replay works",
            "h2b": "in three steps."
          },
          "feat": {
            "0": {
              "h": "Seven timeframes",
              "p": "M1, M5, M15, M30, H1, H4 and D1. Change the timeframe from the toolbar at any point of the replay."
            },
            "1": {
              "h": "Multi-chart layouts",
              "p": "One chart, two side by side or stacked, a 2×2 grid, or one large chart with three small ones, each on its own timeframe."
            },
            "2": {
              "h": "18 drawing tools",
              "p": "Trend lines with extensions and an info label, horizontal and vertical lines, rays, arrows, parallel channels, pitchforks, Fibonacci retracements and extensions, rectangles, ellipses, triangles, a brush, callouts, long and short position tools, text and a measure tool. Copy, paste and a magnet that snaps to candles."
            },
            "3": {
              "h": "Seven indicators",
              "p": "Simple and exponential moving averages, Bollinger Bands, RSI, MACD, Stochastic and ATR, with TradingView's formulas. Up to ten at once, each with its own settings and colors, updated candle by candle as the replay runs. Free on every plan."
            },
            "4": {
              "h": "Realistic costs",
              "p": "Set the spread and the commission per lot. Stops must respect the spread, and commission is deducted from the balance when a position closes."
            },
            "5": {
              "h": "Go to any date",
              "p": "Jump the replay to a specific date to study a news day, a trend or a range again. The replay pauses when it reaches the end of the data."
            },
            "6": {
              "h": "Simple or advanced view",
              "p": "Simple mode shows only the chart, replay controls and order panel. Advanced mode opens every panel and tool."
            },
            "h2a": "A full charting workspace,",
            "h2b": "built for practice."
          },
          "data": {
            "0": {
              "h": "Synthetic data",
              "p": "Candles generated in your browser for EURUSD, GBPUSD, USDJPY, gold (XAUUSD), Bitcoin and Ethereum. Ideal to learn the tools and drill execution. It is not real market data, so results on it are never proof of an edge."
            },
            "1": {
              "h": "Real cTrader candles",
              "p": "Connect a cTrader broker account (read-only) and replay its own price history, up to the previous day. Trades on real data can be linked to a journal and analyzed with your live statistics."
            },
            "h2a": "Synthetic or real data.",
            "h2b": "You choose per account."
          },
          "plan": {
            "h2a": "Free vs Pro",
            "h2b": "for backtesting.",
            "th_feature": "Feature",
            "th_starter": "Starter (free)",
            "th_pro": "Pro",
            "r0": {
              "l": "Backtest accounts",
              "b": "Up to 10"
            },
            "r1": {
              "l": "Replay, timeframes, multi-chart, orders with SL/TP"
            },
            "included": "Included",
            "r2": {
              "l": "Trades on real cTrader data",
              "a": "Monthly allowance",
              "b": "Unlimited"
            },
            "r3": {
              "l": "Chart drawings",
              "a": "Kept for the session",
              "b": "Saved to your account"
            },
            "note": "Full plan details are on the <a href=\"/pricing\">pricing page</a>."
          },
          "faq": {
            "0": {
              "q": "Is the backtesting free?",
              "a": "Yes. The free Starter plan includes one backtest account with every replay feature. Pro raises that to ten accounts, removes the monthly trade allowance on real-data accounts and saves your chart drawings to your account."
            },
            "1": {
              "q": "Where does the candle data come from?",
              "a": "You choose per account. Synthetic data is generated in your browser so you can start practicing immediately; it is not real market data. For real candles, connect a cTrader broker account and replay its own price history, available up to the previous day."
            },
            "2": {
              "q": "Does backtesting place orders with my broker?",
              "a": "No. Every order in a backtest account is simulated inside Wawe Journal. Nothing is ever sent to your broker, and connected broker accounts are read-only."
            },
            "3": {
              "q": "Do backtest trades mix with my live statistics?",
              "a": "Only if you want them to. A real-data backtest account can be linked to a journal, and you decide whether its trades are shown separately or combined with live trading. Synthetic-data accounts cannot be linked, because their trades do not come from real prices."
            },
            "4": {
              "q": "Which timeframes and symbols can I replay?",
              "a": "M1, M5, M15, M30, H1, H4 and D1. Synthetic data covers EURUSD, GBPUSD, USDJPY, gold (XAUUSD), Bitcoin and Ethereum; with cTrader you replay the symbols your broker offers."
            },
            "title": "Backtesting questions"
          },
          "rel": {
            "prop": "Prop firm rule tracker →",
            "coach": "AI trading coach →"
          },
          "cta": {
            "h": "Practice before you risk it.",
            "p": "Create a free Wawe Journal account and run your first backtest in a minute.",
            "btn": "Start for free"
          }
        },
        "coach": {
          "crumb": "AI trading coach",
          "h1": "An AI trading coach that knows your trades.",
          "lead": "Ask anything about your trading. Wawe Journal’s coach answers from your own journal, your trades, strategies, notes, prop challenges and backtests, with numbers, tables and charts instead of generic tips.",
          "cta_meet": "Meet your coach free",
          "cta_examples": "See example chats",
          "q_h2": "Questions it answers <span class=\"dim\">from your own data.</span>",
          "q": {
            "0": {
              "t": "“When does my day start going wrong?”",
              "d": "Win rate and P&L by trade number of the day, so you see whether your 4th or 5th trade is where the losses begin."
            },
            "1": {
              "t": "“Which emotions cost me money?”",
              "d": "Trades tagged or noted with FOMO, revenge or boredom compared with your calm trades, in money and win rate."
            },
            "2": {
              "t": "“Which strategy should I drop?”",
              "d": "Every strategy’s win rate, profit factor and expectancy side by side, including what your backtests say about it."
            },
            "3": {
              "t": "“What do trades without a stop cost me?”",
              "d": "Trades without a stop loss and losses that went beyond −1R, and the total they cost you."
            },
            "4": {
              "t": "“How much room is left on my challenge?”",
              "d": "Daily loss and max drawdown used on each active prop challenge, and how many average losses you can still afford."
            },
            "5": {
              "t": "“Any news I should know about?”",
              "d": "The coach knows this week’s economic calendar for the pairs you trade, so you can ask which high-impact releases are coming up."
            }
          },
          "pick_h2": "Pick the coach <span class=\"dim\">for what holds you back.</span>",
          "pick_lead": "Five coaches share the same data and differ in focus and tone. Switch at any time.",
          "more_h2": "More than a chat. <span class=\"dim\">A coach that follows up.</span>",
          "f": {
            "0": {
              "t": "Live alerts",
              "d": "Right after a trade is imported, the coach warns you about a losing streak, a bigger size after a loss, a broken plan rule or a prop limit getting close."
            },
            "1": {
              "t": "Your trading plan",
              "d": "Write your own rules, like a daily trade cap or a stop on every trade. Every trade is scored against them and broken rules are flagged."
            },
            "2": {
              "t": "Daily promises",
              "d": "Commit to one concrete promise for the day, such as “no more than 3 trades”. The coach checks it against your trades and keeps the record."
            },
            "3": {
              "t": "Weekly review",
              "d": "Each week: what worked, what cost you, and one goal to focus on next week."
            },
            "4": {
              "t": "One-click actions",
              "d": "When the coach suggests a plan rule, a goal or a new strategy, you can apply it with one click after you review it. Nothing changes without your OK."
            },
            "5": {
              "t": "Screenshots and voice",
              "d": "Send a chart screenshot with your question or dictate it instead of typing."
            }
          },
          "data_h2": "Your data, <span class=\"dim\">used only when you ask.</span>",
          "data_lead": "The coach is optional. Your data goes to it only when you send a message, and it never receives your email, name, payment data or broker tokens. Don’t write personal details into notes or chats. Read exactly <a href=\"/privacy#ai-coach\">how the AI coach uses your data</a>. AI answers can be wrong and are not investment advice.",
          "faq_h2": "AI coach questions",
          "rel_prop": "Prop firm tracker →",
          "rel_bt": "Backtest replay →",
          "rel_plans": "Plans →",
          "rel_ot": "How to stop overtrading →",
          "rel_rev": "Weekly review routine →",
          "cta_h2": "Stop guessing what works.",
          "cta_p": "Create a free Wawe Journal account, import your trades and ask your first question.",
          "cta_start": "Start for free",
          "coaches": {
            "0": {
              "r": "ALL-ROUND",
              "d": "Your month, your best days, your weakest setups. The default coach for a full picture."
            },
            "1": {
              "r": "PSYCHOLOGY",
              "d": "Emotions in your notes and tags, revenge trades, sizing up after a loss."
            },
            "2": {
              "r": "OVERTRADING",
              "d": "How many trades a day you can take before your results turn, and a cap that holds."
            },
            "3": {
              "r": "DISCIPLINE",
              "d": "Your trading plan: which rules you keep, which you break and what breaking them costs."
            },
            "4": {
              "r": "RISK",
              "d": "Stops, R multiples and how much room is left on your prop challenge."
            }
          },
          "faq": {
            "0": {
              "q": "What data does the AI coach use?",
              "a": "Only when you send a message, the coach receives your question and a summary of your journal: statistics, strategies, recent and largest trades with their notes, prop challenges and backtests. It never receives your email, name, payment data or broker tokens. If you never use the coach, none of your data goes to it."
            },
            "1": {
              "q": "Is the AI coach free?",
              "a": "Yes. Every plan includes the coach: the free Starter plan has a few messages a day and Pro has more messages every day."
            },
            "2": {
              "q": "Does the coach give trading signals or investment advice?",
              "a": "No. It analyzes your own journal and habits. It does not predict prices or tell you what to buy or sell, its answers can be wrong, and nothing it says is investment advice."
            },
            "3": {
              "q": "Can I send a chart screenshot?",
              "a": "Yes. Drop in a chart screenshot with your question and the coach reads it together with your journal data. You can also dictate your question instead of typing."
            },
            "4": {
              "q": "Which languages does it speak?",
              "a": "English, Turkish and German, the same languages as the app."
            }
          }
        },
        "aff": {
          "crumb": "Affiliate program",
          "h1": "Earn with every trader you bring.",
          "lead": "Give your audience your own discount code for Wawe Journal Pro. They save on their first payment, you earn a commission on every new subscriber, paid in BTC or LTC.",
          "apply": "Apply as a partner",
          "how_link": "How it works",
          "stat": {
            "rate_v": "Custom",
            "rate": "commission rate, agreed with you",
            "disc_v": "Your code",
            "disc": "discount for your audience",
            "payout": "minimum payout, BTC or LTC",
            "review_v": "24–48 h",
            "review": "application review"
          },
          "how_h": "How it works",
          "steps": {
            "0": {
              "t": "Apply in the app",
              "d": "Sign up for free, open My Earnings and send a short application. Every application is reviewed by hand within 24–48 hours."
            },
            "1": {
              "t": "Share your code",
              "d": "Once approved you get your own referral code. Your audience uses it at checkout and gets a discount on their first Pro payment."
            },
            "2": {
              "t": "Withdraw in crypto",
              "d": "Every new subscriber adds your commission to your balance. From $20, request a payout in BTC or LTC."
            }
          },
          "comm_h": "Commission per plan",
          "comm_lead": "Rates are agreed with each partner, based on your audience and how you plan to promote Wawe Journal. You earn once per new subscriber, on their first purchase with your code.",
          "th": {
            "plan": "Plan",
            "price": "List price",
            "audience": "Your audience",
            "earn": "You earn"
          },
          "row": {
            "monthly": "Pro monthly",
            "yearly": "Pro yearly",
            "per_month": "/ month",
            "per_year": "/ year",
            "discount": "Discount on the first payment",
            "earn_v": "Agreed with you"
          },
          "comm_contact": "Want to talk about your rate? Email <a href=\"mailto:support@wawejournal.com?subject=Partner%20commission\">support@wawejournal.com</a> and tell us about your audience.",
          "comm_note": "Renewals do not earn commission. Your balance, codes and payout requests are on the My Earnings page in the app.",
          "who_h": "Who it is for",
          "who_lead": "Anyone with a trading audience that would benefit from journaling their trades. The application asks for your Instagram profile and your audience size, from 1K followers.",
          "fits": {
            "0": "Trading educators",
            "1": "Instagram, YouTube & TikTok creators",
            "2": "Telegram & Discord communities",
            "3": "Prop firm traders",
            "4": "Trading newsletters"
          },
          "rules_h": "Fair-play rules",
          "rules": {
            "0": "No self-referrals: your own code cannot be used on your account.",
            "1": "No misleading promotion. Do not promise profits; trading involves real risk.",
            "2": "Refunded and fraudulent purchases do not earn commission, and earned commission on them is reversed.",
            "3": "We may change or end the program, or remove a partner who breaks these rules."
          },
          "terms_note": "Full terms: <a href=\"/terms\">Terms of Service</a>, section 9 (Partner program).",
          "faq_h": "Partner questions",
          "faq": {
            "0": {
              "q": "Do I need a Wawe Journal account to apply?",
              "a": "Yes. Create a free account, then open My Earnings in the app and send the short application: your Instagram profile, your audience size and a note on how you plan to share Wawe Journal. No payment or Pro plan is needed."
            },
            "1": {
              "q": "How much do I earn?",
              "a": "Commission rates are agreed with each partner, based on your audience and how you plan to promote Wawe Journal. Email support@wawejournal.com to talk about your rate. Commission is earned once, on the subscriber's first purchase. Renewals do not earn commission."
            },
            "2": {
              "q": "What does my audience get?",
              "a": "Your code gives them a discount on their first Pro payment. It works with both card and crypto payments at checkout."
            },
            "3": {
              "q": "How and when do I get paid?",
              "a": "Your balance grows with each new subscriber. Once it reaches $20, request a payout in My Earnings and we send it in BTC or LTC to the wallet address you saved, after reviewing the request."
            },
            "4": {
              "q": "Which purchases do not count?",
              "a": "Refunded or fraudulent purchases, purchases made with your own code (self-referrals) and sales from misleading promotion. Commission on a refunded purchase is reversed."
            },
            "5": {
              "q": "What happens if my application is not approved?",
              "a": "You will see the result in the app and get a notification. You can send a new application 14 days later."
            }
          },
          "other_q": "Other questions: <a href=\"mailto:support@wawejournal.com\">support@wawejournal.com</a>",
          "cta_h": "Ready to partner with us?",
          "cta_p": "Create a free account and send your application in under two minutes."
        }
      },
      lp: {
        "nav": {
          "journal": "Journal",
          "analytics": "Analytics",
          "backtest": "Backtest",
          "pricing": "Pricing",
          "faq": "FAQ",
          "coach": "AI Coach",
          "prop": "Prop firms",
          "signin": "Sign in",
          "start": "Start for free",
          "dashboard": "Dashboard",
          "account": "Account settings"
        },
        "hero": {
          "new": "NEW",
          "new_text": "Add trades from a screenshot →",
          "title_h": "Never make the same<br><span class=\"shine\">mistake twice.</span>",
          "sub": "Wawe Journal is a free trading journal with analytics, an AI coach, prop firm tracking and backtest replay. All in one place.",
          "start": "Start for free",
          "signin": "Sign in",
          "dashboard": "Go to dashboard"
        },
        "ai": {
          "title_h": "Add trades from a screenshot. <span class=\"dim\">AI reads your trade history screen, you check it and save.</span>",
          "cta": "Try it free",
          "shot": "Your screenshot",
          "read": "Read by AI, ready for you to check",
          "s1_t": "Open your trade history",
          "s1_d": "On your phone or computer. The built-in guide tells you which screen to capture on your platform.",
          "s2_t": "Paste the screenshot",
          "s2_d": "AI copies symbol, side, size, prices and P&L. No export file and no broker login needed.",
          "s3_t": "Check, then save",
          "s3_d": "AI can misread a number, so nothing is saved until you confirm. Missing or uncertain values are marked.",
          "roof_h": "155 platforms. <span class=\"shine\">One roof.</span>",
          "search": "Search your exchange or broker",
          "g_crypto": "Crypto exchanges",
          "g_forex": "Forex & CFD",
          "g_futures": "Futures & prop",
          "g_stocks": "Stocks & options",
          "g_turkey": "Türkiye",
          "g_asia": "Asia & Brazil",
          "l_ok": "Real screenshot read correctly in our tests",
          "l_rest": "In the guide, not yet tested with a real screenshot",
          "none": "Not in the list yet. Try a screenshot of its closed trades screen, or import a CSV file.",
          "note": "On every plan, with a daily limit shared with the AI coach. Wawe does not store the image; it is sent to an AI provider to be read, so crop out your name and account number."
        },
        "plat": {
          "more": "See every integration →",
          "label": "IMPORT FROM YOUR BROKER OR PLATFORM",
          "note": "MetaTrader and cTrader sync automatically. For the others, import a statement or CSV, or add a screenshot.",
          "auto": "AUTO-SYNC",
          "soon": "AUTO-SYNC SOON"
        },
        "sc": {
          "sub": "Journal, analytics, strategies and backtest in one app.",
          "cap_dashboard": "Your whole account <span class=\"dim\">at a glance.</span>",
          "tab_dashboard": "Dashboard",
          "cap_trades": "Every trade, <span class=\"dim\">logged and sorted.</span>",
          "tab_trades": "Trades",
          "cap_strategies": "See which strategy <span class=\"dim\">actually pays.</span>",
          "tab_strategies": "Strategies",
          "cap_calendar": "Your month, <span class=\"dim\">day by day.</span>",
          "tab_calendar": "Calendar",
          "cap_backtest": "Replay the market, <span class=\"dim\">candle by candle.</span>",
          "tab_backtest": "Backtest",
          "cap_analytics": "Know your edge, <span class=\"dim\">in numbers.</span>",
          "tab_analytics": "Analytics"
        },
        "j": {
          "ct_more": "How cTrader sync works →",
          "title_h": "An easy way to journal your trades. <span class=\"dim\">Import a statement or connect cTrader and you're done.</span>",
          "cta": "Try for free",
          "ct_status": "Connected · read-only",
          "ct_d": "Closed positions land in your journal automatically. We never place or close orders.",
          "sync_t": "Your trades log themselves.",
          "note_ex": "Waited for the retest, entered on the 15m close. No chasing.",
          "tg1": "London open",
          "tg2": "Followed plan",
          "tg3": "Revenge trade",
          "tg4": "After news",
          "tg5": "Moved stop",
          "ot_trades": "Trades today",
          "ot_loss": "Daily loss",
          "ot_warn": "Daily trade limit passed. Time to stop.",
          "acc1": "Live account",
          "c1_t": "Tags & strategies",
          "c1_d": "Label every trade with your setup, session and mistakes.",
          "c2_t": "Screenshots & notes",
          "c2_d": "Keep the chart and the reasoning next to the result.",
          "c3_t": "Overtrade alerts",
          "c3_d": "Daily trade and loss limits that warn you the moment you cross them.",
          "c4_t": "Multiple journals",
          "c4_d": "Separate live, prop and practice accounts cleanly."
        },
        "a": {
          "title_h": "Analytics to understand what works. <span class=\"dim\">And to drop what only feels right.</span>",
          "cta": "View all metrics",
          "m1": "Win rate",
          "m2": "Profit factor",
          "m3": "Payoff ratio",
          "m4": "Avg win",
          "m5": "Max drawdown",
          "m6": "Expectancy",
          "c1_t": "Cumulative P&L",
          "c1_d": "Your equity curve, filtered by any tag, symbol or period.",
          "c2_t": "Strategy comparison",
          "c2_d": "Win rate and P&L curves of each setup side by side.",
          "c3_t": "Day & session breakdown",
          "c3_d": "Find the hours and days that cost you money.",
          "c4_t": "Best & worst trades",
          "cal_d": "Green and red days, each with its P&L."
        },
        "b": {
          "more": "How backtest replay works →",
          "title_h": "Go back in time, candle by candle. <span class=\"dim\">Practice on synthetic data or replay your own cTrader charts.</span>",
          "cta": "Try a backtest",
          "s1_t": "Pick your data",
          "s1_d": "Start instantly on Wawe’s synthetic data, or connect cTrader for real candles up to the previous day.",
          "s2_t": "Replay and trade",
          "s2_d": "Step candle by candle or play at up to 10×. Place simulated buy and sell orders with lot size, stop loss and take profit. Nothing is sent to your broker.",
          "s3_t": "Review in your journal",
          "s3_d": "Every trade is saved to the linked journal. See its stats separately or combined with live trading.",
          "bal": "Balance",
          "open": "Open P&L",
          "saved": "Saved to your journal"
        },
        "c": {
          "more": "Everything the AI coach can do →",
          "tag": "NEW · AI COACH",
          "title_h": "An AI coach that knows your trades. <span class=\"dim\">Not just the market.</span>",
          "d": "Ask anything about your trading. The coach answers from your own journal: your trades, strategies, notes, prop challenges and backtests. Type, speak or drop in a chart screenshot.",
          "pick": "PICK THE COACH FOR WHAT HOLDS YOU BACK",
          "kai": "All-round",
          "mira": "Psychology",
          "rex": "Overtrading",
          "atlas": "Discipline",
          "nova": "Risk",
          "cta": "Meet your coach",
          "role": "AI Coach",
          "kai_q": "How did my month go?",
          "kai_a": "Net <span class=\"nw\">+$1,860</span> over 42 trades, 57% win rate. Tuesday to Thursday carries the month; Fridays cost you <span class=\"nw\">−$610</span>.",
          "kai_b1": "Tue–Thu · win rate",
          "kai_b2": "Friday · win rate",
          "kai_a2": "Sit out Fridays for two weeks, then we compare.",
          "kai_at": "Kai: more trades than usual today",
          "kai_ad": "9 trades today, you usually make 4. Late trades of the day tend to go worse.",
          "mira_q": "Which emotions cost me money?",
          "mira_a": "FOMO. Your 14 trades with “FOMO” in the note lost <span class=\"nw\">−$980</span> in total, while your calm trades are in profit.",
          "mira_b1": "Calm trades · win rate",
          "mira_b2": "“FOMO” trades · win rate",
          "mira_a2": "When you feel you’re missing out, write one line on why before you enter. Most of those trades won’t survive it.",
          "mira_at": "Mira: bigger size after a loss",
          "mira_ad": "Your last trade was 2.5× your usual lot, right after a loss. Trying to win it back is the most expensive mistake.",
          "rex_q": "When does my day start going wrong?",
          "rex_a": "From your <b>4th trade</b> of the day. In the last 30 days your first 3 trades won 64% of the time and made <span class=\"nw\">+$2,180</span>. From trade 4 on it drops to 31%, and those trades cost you <span class=\"nw\">−$1,240</span>.",
          "rex_b1": "Trades 1–3 · win rate",
          "rex_b2": "Trade 4 and later · win rate",
          "rex_a2": "Put a cap of 3 trades a day in your plan. I’ll warn you as soon as you go past it.",
          "rex_at": "Rex: daily trade cap passed",
          "rex_ad": "4 trades today, your plan’s cap is 3. Consider stopping for the day.",
          "atlas_q": "Do I stick to my plan?",
          "atlas_a": "84% of your trades in the last 7 days followed your plan. The rule you break most is the stop loss: 6 trades without one lost <span class=\"nw\">−$1,120</span>.",
          "atlas_b1": "By the plan · win rate",
          "atlas_b2": "Plan broken · win rate",
          "atlas_a2": "Set the stop before you enter, not after. I’ll flag every trade without one.",
          "atlas_at": "Atlas: a trade without a stop",
          "atlas_ad": "FTMO 100K: your last trade had no stop loss. Your plan requires one on every trade.",
          "nova_q": "How much room is left on my challenge?",
          "nova_a": "Not much. You’ve used 72% of the max loss limit, and your last two losses went past the stop (<span class=\"nw\">−2.4R</span> and <span class=\"nw\">−1.9R</span>).",
          "nova_b1": "Daily loss limit · used",
          "nova_b2": "Max loss limit · used",
          "nova_a2": "Risk 0.5% per trade until you’re back under half of the limit.",
          "nova_at": "Nova: the max loss limit is close",
          "nova_ad": "FTMO 100K: $2,800 left to the max loss limit, about 4 average losses. Halve your risk per trade.",
          "c1_t": "Answers from your numbers",
          "c1_d": "Win rate by hour, the cost of trades without a stop, which strategy to drop. With tables and charts, not generic tips.",
          "c2_t": "Live alerts",
          "c2_d": "Losing streak, bigger size after a loss, a prop limit getting close: the coach warns you right after the trade.",
          "c3_t": "Your trading plan",
          "c3_d": "Write your own rules. Every trade is scored against them and broken rules get flagged.",
          "c4_t": "Weekly review",
          "c4_d": "Each week: what worked, what cost you, and one goal to focus on next.",
          "note": "On every plan: a few messages a day on Starter, more on Pro. AI answers can be wrong and are not investment advice."
        },
        "p": {
          "more": "How prop firm tracking works →",
          "title_h": "Pass the challenge. <span class=\"dim\">Watch every prop firm rule in real time.</span>",
          "d": "Daily loss, max drawdown and profit target, tracked against your firm's rule set. Overtrade alerts stop the spiral before it starts.",
          "example": "example",
          "r1": "Daily loss limit",
          "r2": "Max drawdown",
          "r3": "Profit target",
          "warn": "Max drawdown at 76% of limit. 2.4% left."
        },
        "w": {
          "title": "Why traders journal and backtest",
          "c1_t": "Memory lies, data doesn’t",
          "c1_d": "A journal shows which setups actually pay, not the ones that feel good.",
          "c2_t": "Practice is cheaper than losses",
          "c2_d": "Backtest replay lets you rehearse a setup a hundred times before risking money.",
          "c3_t": "Rules protect funded accounts",
          "c3_d": "Tracking drawdown and daily loss keeps a bad day from ending a challenge.",
          "priv_tag": "YOUR DATA, YOUR RULES",
          "priv_t": "Your trading data stays yours.",
          "priv_d": "We never sell your data or share it for advertising. Wawe is not a broker and never trades on your accounts. Your trades are stored only on the secure infrastructure we run Wawe on. The optional AI features (the coach and screenshot reading) send data to an AI provider only when you use them.",
          "priv_btn": "Privacy policy"
        },
        "pr": {
          "more": "Compare plans in detail →",
          "title_h": "Fair pricing. <span class=\"dim\">Backtest, prop tracking, cTrader sync and the AI coach on every plan.</span>",
          "monthly": "Monthly",
          "yearly": "Yearly · save 31%",
          "free_name": "STARTER",
          "free_d": "Everything you need to start journaling.",
          "f1": "Unlimited trade logging & calendar",
          "f2": "CSV & broker import",
          "f3": "Core analytics",
          "f4": "1 backtest account",
          "f5": "1 prop firm rule tracker",
          "f6": "cTrader & MetaTrader auto-sync",
          "f7": "AI coach with a daily message allowance",
          "free_btn": "Start for free",
          "pro_name": "PRO",
          "badge": "Most popular",
          "per_m": " / month",
          "per_y": " / year",
          "note_m": "For traders running several accounts and strategies.",
          "note_y": "About $8.25 a month, 31% less than paying monthly.",
          "p1": "Everything in Starter",
          "p2": "Up to 10 backtest accounts",
          "p3": "Up to 10 prop firm rule trackers",
          "p4": "Strategy comparison & advanced analytics",
          "p5": "Overtrade & daily loss alerts",
          "p6": "Customizable dashboard charts",
          "p7": "More AI coach messages every day",
          "pro_btn": "Go Pro"
        },
        "f": {
          "title": "Frequently asked questions",
          "q1": "Is Wawe Journal free?",
          "a1": "Yes. The free Starter plan covers everything beginner and intermediate traders need to journal and review their trades. When you’re ready to go deeper, Pro adds more backtest and prop firm accounts plus advanced analytics.",
          "q2": "Where does backtest data come from?",
          "a2": "You have two options. Wawe’s own synthetic data set lets you start practicing instantly. If you want real market data, connect your cTrader broker and practice on real candles that are up to date to the previous day (1-day delay).",
          "q3": "Do backtest trades affect my real stats?",
          "a3": "Only if you want them to. Backtest trades are saved to the journal you link, and you decide how to view them: as a separate journal with its own stats, or combined with your live trading.",
          "q4": "Can Wawe trade on my account?",
          "a4": "No. Wawe is not a broker, so it never places trades on your real accounts. The only orders you place in Wawe are simulated ones in backtest practice accounts. Connect your real broker accounts to import your history, and use Sync to pull in your latest trades in seconds.",
          "q5": "Which brokers and platforms are supported?",
          "a5": "Automatic sync is live for cTrader, MetaTrader 5 and MetaTrader 4 today.\nYou can also import statements from TradingView, Binance, Bybit, Interactive Brokers, XTB, OANDA or any CSV/Excel file, or add trades from a screenshot of your platform.\nAuto-sync for NinjaTrader and more is on the way. We add each integration only once it is error-free, because in trading there is no room for wrong numbers.",
          "q6": "Is my data private?",
          "a6": "Yes. We never sell your data or share it for advertising. Your trades, broker connections and account data are stored only with the secure infrastructure providers we run Wawe on. The exceptions are the optional AI features, the coach and screenshot reading, and only when you use them (see the next two questions).",
          "a6_link": "Read our privacy policy →",
          "q7": "What does the AI coach see, and where does my data go?",
          "a7": "When you send a message, the coach uses your question and a summary of your journal: statistics, strategies, recent and largest trades with their notes, prop challenges and backtests. Never your email, name, payment data or broker tokens. Don’t write personal details into your notes or chats. The coach is optional: if you don’t use it, none of your data goes to it. Its answers can be wrong and are not investment advice.",
          "a7_link": "How the AI coach uses your data →",
          "q9": "What happens to a screenshot I add?",
          "a9": "It is sent to Google’s Gemini, or to a model on OpenRouter when Gemini is busy, to read the trades in it. Wawe does not store the image. These providers may use what they receive to improve their services, so crop out your name, account number and anything else you don’t want to share. You check every value before it is saved, because AI can misread a number.",
          "q8": "Is it Wawe Journal or Wave Journal?",
          "a8": "It’s Wawe Journal: spelled with a w and pronounced like “wave”. The name is our take on the waves of the market. You’ll always find us at wawejournal.com; we are not connected to other products with similar names."
        },
        "cta": {
          "title_h": "<span class=\"shine\">Rewrite your destiny.</span><br><span class=\"soft\">Create your journal now.</span>",
          "btn": "Start for free →",
          "note": "Free forever on Starter. No card needed."
        },
        "ft": {
          "resources": "RESOURCES",
          "integrations": "Integrations",
          "tools": "Free tools",
          "blog": "Blog",
          "glossary": "Trading glossary",
          "ctj": "cTrader journal",
          "mt5j": "MT5 journal",
          "tpl": "Journal template",
          "disclaimer": "Risk disclosure",
          "backtesting": "Backtesting",
          "prop": "Prop firm tracker",
          "desc_h": "Trading journal, analytics, AI coach and backtest replay.",
          "product": "PRODUCT",
          "company": "COMPANY",
          "social": "SOCIAL",
          "about": "About",
          "affiliate": "Affiliate program",
          "privacy": "Privacy",
          "terms": "Terms",
          "contact": "Contact",
          "support": "Support",
          "tm": "MetaTrader, cTrader, TradingView, FTMO and other broker, platform and prop firm names are trademarks of their respective owners. Wawe Journal is not affiliated with or endorsed by them.",
          "risk_h": "<strong>Risk disclosure:</strong> Trading forex, futures, stocks and crypto involves substantial risk and is not suitable for everyone. You can lose some or all of your capital. Past and backtested performance does not guarantee future results. Wawe Journal does not provide investment advice.",
          "legal_lead_h": "<strong>Risk Disclosure:</strong> Trading forex, futures, stocks, crypto assets and other financial instruments involves substantial financial risk and may not be suitable for everyone. You may lose some or all of the capital you invest. Past performance is not indicative of future results.",
          "legal_more": "Risk Disclosure and Disclaimer (full text) →"
        }
      },
      nav: { login: 'Login', register: 'Sign Up →', strategies: 'Strategies', pricing: 'Pricing', home: 'Home' },
      hero: {
        beta: 'BETA',
        title: 'Stop guessing which trades work.',
        destiny: 'Rewrite your destiny.',
        subtitle: 'Log every trade, see your real edge, and drop the strategies that only feel right. Your data, your discipline.',
        start_free: 'Start Free →',
        login: 'Login',
        note: 'Analyze beyond the standards.',
        win_rate: 'WIN RATE',
        total_pnl: 'TOTAL P&L',
        current_price: 'XAUUSD'
      },
      stats: { total_users: 'Total Users', total_trades: 'Trades Logged', today_users: 'New Today', today_trades: 'Trades Today' },
      platforms: {
        label: 'SUPPORTED PLATFORMS & BROKERS',
        sub: 'Seamless 1-click import with zero data loss · Auto commission & swap tracking'
      },
      refs: { tag: 'Trusted By', title: 'Names We <em>Trust</em>', desc: 'Experienced traders and content creators we work with.', empty: 'No references added yet.', error: 'Failed to load references.' },
      dash: {
        tag: '01 — Trading Journal Dashboard',
        title: 'Your complete performance edge on one clean screen.',
        desc: 'Cumulative P&L curve, win rate, profit factor, daily breakdown, and best/worst trade analytics — all tracked in real time.'
      },
      strategy: {
        tag: '02 — Strategy Analytics',
        title: 'See which strategy is actually making money.',
        desc: 'Tag every trade with setups like ICT, SMT or Breakout. Compare win rate, P&L curves, and volume side by side.',
        trades: 'Trades',
        win_rate: 'Win Rate',
        pnl: 'P&L',
        no_desc: 'No Description'
      },
      bt: {
        title: 'Test your edge before you risk real money.',
        desc: 'Replay your setups on historical data and see how a strategy would have performed, trade by trade.'
      },
      ot: {
        tag: '03 — Over-Trade & Risk Protection',
        title: 'Stop emotional trading. Protect your capital.',
        desc: 'Instant visual alerts and limit counters trigger the moment you exceed your daily trade quota or maximum loss threshold.',
        notif_title: 'Notifications',
        new_count: '3 new',
        mark_read: 'Mark as Read',
        tab_all: 'All',
        tab_unread: 'Unread',
        tab_risk: 'Risk & Limits',
        tab_system: 'System',
        crit_risk: 'CRITICAL RISK',
        risk_warn: 'RISK WARNING',
        warn_title: 'Risk Warning',
        msg_daily_trades: 'You made 12 trades today. Your daily max limit is 5!',
        msg_warn_trades: 'You made 4 trades today. Your daily max limit is 5!',
        msg_daily_loss: 'You lost $1,420 today. Your daily loss limit is $1,000!',
        msg_weekly_trades: 'You made 24 trades this week. Your weekly limit is 20!',
        daily_trades: 'Daily Trades',
        daily_loss: 'Daily Loss',
        limit_exceeded: 'LIMIT EXCEEDED',
        limit_approaching: 'APPROACHING LIMIT',
        just_now: 'Just now',
        time_12m: '12m ago',
        settings: 'Overtrade & Risk Settings'
      },
      cal: {
        tag: '04 — Calendar & Consistency',
        title: 'Discipline shows up as a pattern, not a mood.',
        desc: "A month at a glance — win days, loss days, net P&L, and trading consistency.",
        mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun'
      },
      cmp: {
        tag: 'Comparison',
        title: 'How Wawe Journal compares',
        desc: 'Public pricing and feature info as of 2026 — verify before deciding.',
        foot: "Source: providers' public pricing pages, 2026. Prices and content may change.",
        rows: {
          trades: 'Trade limit', strategies: 'Strategy tagging', charts: 'Advanced charts',
          ai: 'AI-powered analysis', chat: 'AI chat assistant',
          unlimited: 'Unlimited', yes: 'Yes', no: 'No', coming: 'Yes (Coming soon)',
          partial: 'Partial', limited: 'Limited · 5 msgs/day', pro_only: 'Pro plan only'
        },
        us: { name: 'Wawe Journal', sub: 'Pro' },
        tz: { name: 'TradeZella', sub: 'Essential' },
        ew: { name: 'Edgewonk', sub: 'Single plan' },
        ts: { name: 'TraderSync', sub: 'Pro' }
      },
      features: {
        tag: 'Features & Ecosystem',
        title: 'One unified <em>ecosystem</em>, limitless edge.',
        desc: 'All major prop firms, brokers, and institutional analytics united into one intuitive hub.',
        orbit_badge: 'Supported Prop Firms & Broker Ecosystem',
        tag_ftmo: '2-Step & Instant • 10% Max DD',
        tag_fundednext: 'Stellar & Express • Balance Protect',
        tag_topstep: 'Futures Engine • Trailing DD',
        tag_fundingpips: 'Evaluation & Master • 5% Daily',
        tag_the5ers: 'Hyper Growth • Static Drawdown',
        tag_e8: 'E8 Track • Dynamic Drawdown',
        tag_apex: 'Rithmic & Tradovate • Live Sync',
        tag_alpha: 'Raw Spreads • Free Retries',
        synapse_live: 'LIVE SYNC ACTIVE',
        f_csv_title: 'Smart CSV & Broker Import',
        f_csv_desc: 'Drag & drop MT4/5, cTrader, TradingView, Bybit, Binance, or Excel statements; smart auto-detect pairs symbols, direction, and fees in seconds.',
        f_prop_title: 'Prop Firm Simulation',
        f_prop_desc: 'Simulate and live-track daily loss and maximum drawdown rules for FTMO, FundedNext, and Topstep to secure and pass evaluations without breach risk.',
        f_chart_title: 'Advanced Charts & Analytics',
        f_chart_desc: 'Cumulative P&L curves, Sharpe ratio, profit factor, session and weekday breakdowns to reveal your true mathematical edge.',
        f_design_title: 'Intuitive Design & Customization',
        f_design_desc: 'Dark and light themes, customizable cockpit layouts, and a distraction-free fluid UX tailored to your trading style.',
        f_privacy_title: 'Privacy-Focused',
        f_privacy_desc: 'Your trading logs and strategies remain strictly confidential. Never shared with third parties; protected by secure end-to-end encryption.'
      },
      plans: {
        tag: '💎 Pricing',
        title: 'A Plan for <em>Everyone</em>',
        desc: "Whether you're just starting out or a professional trader — choose the plan that fits you.",

        free_tag: 'free',
        free_name: 'Starter',
        free_period: ' / mo',
        free_desc: 'Start with the essentials.',
        free_f1: 'Trade logging',
        free_f2: 'Calendar view',
        free_f3: 'CSV / PDF import',
        free_f4: 'Basic charts',
        free_f5: 'Limited AI analysis',
        free_btn: 'Start free',

        monthly_tag: 'most used',
        monthly_name: 'Pro monthly',
        monthly_period: ' / mo',
        monthly_desc: 'Unlock everything.',
        monthly_f1: 'All features',
        monthly_f2: 'Advanced customizable charts',
        monthly_f3: 'Theme settings',
        monthly_f4: 'Over trade notifications',
        monthly_f5: 'Advanced strategy analytics',
        monthly_f6: 'AI analysis / Wawe AI chat bot',
        monthly_f7: 'Customize Wawe journal',
        monthly_f8: 'Movable charts',
        monthly_btn: 'Go Pro',

        yearly_tag: 'best value',
        yearly_name: 'Pro yearly',
        yearly_period: ' / yr',
        yearly_desc: 'Save 31% annually.',
        yearly_f1: 'All Pro features',
        yearly_f2: '31% less than monthly',
        yearly_btn: 'Buy yearly'
      },
      cta: {
        title: 'READY?',
        desc: 'Keeping a trading journal is a common habit of profitable traders. Start today and feel the difference.',
        button: 'Create Free Account →'
      },

      common: {
        back_home: '← Back to Home'
      },
      notfound: {
        pill: '404',
        title: 'Page not found',
        desc: 'The page you are looking for does not exist or has moved. Check the address, or start from one of the links below.',
        contact: 'Contact support'
      },
      maintenance: {
        pill: 'Maintenance',
        title: "We'll be back shortly",
        desc: 'Wawe Journal is getting an update. Your trades and data are safe. Please try again in a few minutes.',
        retry: 'Try again'
      },
      about: {
        title: 'About Us',
        founder_title: 'Wawe Journal',
        founder_desc: 'Wawe Journal (WaweJournal) was founded by a developer passionate about financial markets and software, who wanted one place to journal, review and practice trades.',
        mission_title: 'Our Mission',
        mission_desc: 'To empower traders to track their executions with data-driven clarity, support disciplined decision-making, and improve financial literacy.',
        vision_title: 'Our Vision',
        vision_desc: 'To become the most reliable, modern, and practical trading journal platform in the world, fostering real trader growth.',
        values_title: 'Our Values',
        val_sec_title: 'Security:',
        val_sec_desc: 'User data privacy and protection are our highest priorities.',
        val_trans_title: 'Transparency:',
        val_trans_desc: 'We are always clear and upfront about how your data is handled.',
        val_sim_title: 'Simplicity:',
        val_sim_desc: 'We design clean, distraction-free interfaces that serve a purpose rather than bloated features.',
        val_inno_title: 'Innovation:',
        val_inno_desc: 'We continuously evolve using cutting-edge development tools and technology.',
        team_title: 'Our Team',
        team_desc: 'To be completely candid, there is no large corporation here — I built this project as a solo developer. No matter what happens, I will never stop building and trying.',
        why_title: 'Why "Wawe"?',
        why_desc: '"Wawe" is pronounced like "wave" and spelled with a w. It is our take on the word: it symbolizes market cycles, the emotional fluctuations of traders, and the constantly moving financial landscape. Every wave is a new opportunity.'
      },
      contact: {
        title: 'Contact',
        get_in_touch: 'Get in Touch',
        email_label: 'Email',
        address_label: 'Address',
        address: 'Istanbul, Türkiye',
        hours_label: 'Working Hours',
        hours_weekdays: 'Weekdays: 09:00 - 18:00',
        hours_weekend: 'Weekends: Closed',
        social_media: 'Social Media',
        location_title: 'Location',
        support_title: 'Support Requests',
        support_desc: 'For technical help, account issues, or feature suggestions, feel free to drop us an email. We will get back to you promptly.',
        support_reply: 'Average response time: 24 hours (weekdays)',
        help_center: 'Help center →'
      },
      footer: {
        desc: 'A modern trading journal built for professional traders.',
        links: 'Links', corporate: 'Corporate', contact: 'Contact', contact_title: 'Contact',
        about: 'About', privacy: 'Privacy', terms: 'Terms', home: 'Home',
        copy: '© 2026 Wawe Journal. All rights reserved.',
        rights: 'All rights reserved.',
        credit: 'Wawe Journal'
      }
    },

    tr: {
      // Pazarlama sayfaları (/pricing, /prop-firm-tracker, /backtesting, /ai-trading-coach, /affiliate): scripts/localize.mjs
      pg: {
        "tools": {
          "crumb": "Araçlar",
          "h1": "Ücretsiz trading hesaplayıcıları",
          "lead": "İşlem büyüklüğünü ayarla, riskinin hesabına ne yaptığını gör ve prop firma kurallarını kontrol et. Tüm hesaplayıcılar tarayıcında çalışır; kayıt gerekmez, hiçbir şey saklanmaz.",
          "items": {
            "0": {
              "name": "Pozisyon büyüklüğü hesaplayıcı",
              "desc": "Hesap bakiyen, işlem başına risk ve stop loss'tan forex pariteleri ve altın için lot büyüklüğünü hesapla. Sonuç aşağı yuvarlanır, böylece gerçek risk limitinin altında kalır; take profit'teki kâr ve risk/ödül oranı da gösterilir.",
              "cta": "Pozisyon büyüklüğü hesaplayıcıyı aç →"
            },
            "1": {
              "name": "Risk of ruin hesaplayıcı",
              "desc": "Kazanma oranın, risk/ödül oranın ve işlem başına riskine göre bir kayıp serisinin hesabını drawdown limitine götürme olasılığını gör. 10.000 simüle hesap, üstüne beklemen gereken en derin drawdown ve en uzun kayıp serisi.",
              "cta": "Risk of ruin hesaplayıcıyı aç →"
            },
            "2": {
              "name": "Prop firma drawdown hesaplayıcı",
              "desc": "Günlük kayıp limitini, statik ya da trailing max drawdown seviyeni ve bugün daha ne kadar kaybedebileceğini gör. FTMO, FundedNext ve FundingPips için hazır ayarlar var; istersen kendi kurallarını gir.",
              "cta": "Drawdown hesaplayıcıyı aç →"
            },
            "3": {
              "name": "Challenge geçme olasılığı hesaplayıcı",
              "desc": "Kazanma oranını, ortalama kazanç ve kaybını, riskini ve günlük işlem sayını gir. Monte Carlo simülasyonu ne sıklıkla geçtiğini ve challenge'ı günlük kayıp limitinin mi yoksa max drawdown'un mu bitirdiğini tahmin eder.",
              "cta": "Geçme olasılığı hesaplayıcıyı aç →"
            },
            "4": {
              "name": "İşlem günlüğü şablonu",
              "desc": "Ücretsiz Excel ve Google Sheets günlüğü: her işlem için bir satır gir; kazanma oranı, profit factor, beklenti (expectancy), max drawdown, R katları ve setup bazında sonuçlar formüllerle hesaplansın. Olduğu gibi Wawe Journal'a aktarılır.",
              "cta": "Şablonu indir →"
            },
            "5": {
              "name": "Kaldıraç ve marjin hesaplayıcı",
              "desc": "Kaldıracına göre bir forex ya da altın işleminin ne kadar marjin istediğini, gerçekte kullandığın efektif kaldıracı, serbest marjinini ve margin call ile stop-out'a kaç pip kaldığını gör.",
              "cta": "Kaldıraç hesaplayıcıyı aç →"
            },
            "6": {
              "name": "Tutarlılık kuralı hesaplayıcı",
              "desc": "En iyi gününün prop firmanın %15 ile %50 arasındaki tutarlılık kuralını aşıp aşmadığını kontrol et. Dengelemek için ne kadar daha kâr gerektiğini ve sınırı aşmadan tek günde en fazla ne yapabileceğini gör.",
              "cta": "Tutarlılık kuralı hesaplayıcıyı aç →"
            },
            "7": {
              "name": "Pip değeri hesaplayıcı",
              "desc": "Forex pariteleri, altın ve gümüşte bir pipin standart, mini ve mikro lotta ve kendi lot büyüklüğünde kaç dolar ettiğini gör; giriş ve çıkış fiyatından işlemin USD cinsinden kâr ya da zararını hesapla.",
              "cta": "Pip değeri hesaplayıcıyı aç →"
            },
            "8": {
              "name": "Drawdown geri dönüş hesaplayıcı",
              "desc": "Bir drawdown'dan sonra başa baş noktasına dönmek için gereken kazancı ve bunun işlem başı risk ve ödülünle art arda kaç kazanç sürdüğünü gör; %5'ten %90'a tablo dahil.",
              "cta": "Drawdown geri dönüş hesaplayıcıyı aç →"
            },
            "9": {
              "name": "Bileşik getiri hesaplayıcı",
              "desc": "Başlangıç bakiyeni günlük, haftalık, aylık ya da yıllık getiriyle büyüt; istersen düzenli para ekle ya da çek. Son bakiyeyi, toplam kârı ve her dönem ya da yıl için tabloyu gör.",
              "cta": "Bileşik getiri hesaplayıcıyı aç →"
            }
          },
          "note": "Planlama için tahminlerdir, yatırım tavsiyesi değildir. Prop firma hesaplayıcıları, Wawe Journal prop takipçisiyle aynı kural motorunu kullanır. Firma adları sahiplerinin ticari markalarıdır; Wawe Journal bu firmalarla bağlantılı değildir ve onlar tarafından desteklenmez. Kurallar değişebilir; rakamları firmanla teyit et.",
          "rel": {
            "tracker": "Prop firma kural takipçisi →",
            "pricing": "Planlar ve fiyatlar →"
          },
          "cta_h": "Şimdi gerçeğini takip et.",
          "cta_p": "İşlemlerini kaydet ya da senkronla; Wawe Journal her prop firma kuralını senin için kontrol etsin ve geçme olasılığını kendi sonuçlarından hesaplasın.",
          "cta_btn": "Ücretsiz başla"
        },
        "ps": {
          "crumb": "Pozisyon büyüklüğü hesaplayıcı",
          "h1": "Pozisyon büyüklüğü hesaplayıcı",
          "lead": "Bakiyeni, ne kadar riske girmek istediğini ve stopunun nerede olduğunu gir. Forex pariteleri ve altın için, stopta tam olarak o kadar kaybettiren lot büyüklüğünü al.",
          "app_name": "Pozisyon Büyüklüğü Hesaplayıcı",
          "app_desc": "Ücretsiz forex ve altın pozisyon büyüklüğü hesaplama aracı: hesap bakiyesi, işlem başına risk ve stop loss'tan lot hesaplama; gerçek risk limitin altında kalsın diye aşağı yuvarlanır.",
          "form": {
            "h": "İşlemin",
            "acct": "Hesap (USD)",
            "balance": "Hesap bakiyesi",
            "risk_mode": "İşlem başına risk",
            "opt_pct": "Bakiyenin %'si",
            "opt_usd": "Sabit $ tutar",
            "risk": "Risk (%)",
            "instr_legend": "Enstrüman ve stop",
            "instr": "Enstrüman",
            "rate": "Döviz kuru",
            "rate_hint": "Örnek kur. Tam pip değeri için güncel kuru gir.",
            "custom": "1 lot için 1 puanlık hareketin değeri ($)",
            "custom_hint": "Platformundaki kontrat özelliklerinde bulabilirsin (tick değeri ÷ tick büyüklüğü).",
            "stop": "Stop loss (pip)",
            "tp": "Take profit (pip, isteğe bağlı)",
            "unit_hint": "1 pip çoğu paritede 0,0001, JPY paritelerinde 0,01'dir."
          },
          "sym": {
            "gold": "XAU/USD (altın, 100 ons)",
            "silver": "XAG/USD (gümüş, 5.000 ons)",
            "custom": "Diğer (puan başına değeri gir)"
          },
          "out": {
            "kpi": "Pozisyon büyüklüğü",
            "sub": "Lot büyüklüğünü görmek için rakamlarını gir.",
            "risk_h": "Stoptaki risk",
            "target": "Girdiğin risk",
            "pipval": "1 lotun pip değeri",
            "pos_pipval": "Bu pozisyonun pip değeri",
            "units": "Birim",
            "tp_h": "Take profit'te",
            "rr": "Risk : ödül",
            "be": "Başa baş için gereken kazanma oranı",
            "levels_h": "Aynı stop, farklı risk seviyeleri",
            "th_risk": "Risk oranı",
            "th_usd": "Riskteki $",
            "th_lots": "Lot",
            "disc": "Planlama rakamıdır, yatırım tavsiyesi değildir. Spread, komisyon ve kayma (slippage) gerçek kaybı artırır. Kontrat büyüklükleri ve lot adımları brokerdan brokera değişir; emir penceresinden kontrol et."
          },
          "how_h": "Tek formül her işlemin büyüklüğünü belirler. <span class=\"dim\">Önce risk, sonra lot.</span>",
          "steps": {
            "0": {
              "t": "Kaybı belirle",
              "d": "Tek bir işlemin hesabına ne kadara mal olabileceğini seç, örneğin %1. $10.000'da bu $100 eder. Stop ne kadar geniş olursa olsun bu rakam değişmez."
            },
            "1": {
              "t": "Stopu ölç",
              "d": "Stopu işlem fikrinin yanlış çıktığı yere koy, sonra mesafeyi say: EUR/USD'de 25 pip ya da altında $5,00. Stop, açmak istediğin lot büyüklüğünden değil, grafikten gelir."
            },
            "2": {
              "t": "Böl",
              "d": "Lot = risk ÷ (stop mesafesi × 1 lotun pip değeri). $100 ÷ (25 × $10) = 0,40 lot. Daha geniş stop daha küçük pozisyon demektir; kayıp yine aynı $100 olur."
            }
          },
          "pip": {
            "h": "Standart lot başına pip değeri, <span class=\"dim\">USD hesapta.</span>",
            "th_type": "Parite türü",
            "th_ex": "Örnek",
            "th_pip": "1 pip",
            "th_val": "Lot başına değer",
            "r0_type": "Kotasyon para birimi USD",
            "r0_pip": "0,0001",
            "r0_val": "$10,00, her zaman",
            "r1_type": "Baz para birimi USD",
            "r1_ex": "USD/JPY 150'de",
            "r1_pip": "0,01",
            "r1_val": "1.000 JPY ÷ 150 = $6,67",
            "r2_type": "Çapraz parite",
            "r2_ex": "EUR/GBP, GBP/USD 1,27'de",
            "r2_pip": "0,0001",
            "r2_val": "£10 × 1,27 = $12,70",
            "r3_type": "Altın",
            "r3_ex": "XAU/USD, 100 ons",
            "r3_pip": "$0,01 hareket",
            "r3_val": "$0,01 başına $1, $1,00 başına $100",
            "note": "Yukarıdaki kurlar örnektir. Kotasyonu USD olmayan paritelerde pip değeri piyasayla birlikte değişir; hesaplayıcının güncel kuru sormasının nedeni bu."
          },
          "gold": {
            "h": "Altın (XAU/USD) lot hesaplama: <span class=\"dim\">stop loss'tan.</span>",
            "p0": "Bir lot altın genelde 100 ons; yani fiyattaki her $1,00'lık hareket lot başına $100, $0,01'lik hareket $1 eder. Hesaplayıcıda altını seç ve stopu pip olarak değil fiyat farkı olarak gir: 4.000,00 girişte 3.990,00 stop, 10,00 eder.",
            "p1": "$100 riskle $2,00 stop 0,50 lot, $5,00 stop 0,20 lot, $10,00 stop 0,10 lot, $20,00 stop 0,05 lot verir. Riski ikiye katlarsan her lot da ikiye katlanır.",
            "p2": "Altın bir günde onlarca dolar hareket edebilir; bu yüzden stoplar forex'ten alışık olunandan geniş, lotlar daha küçük olur. Brokerının sözleşme büyüklüğüne bak: 1 lot 100 ons değilse “Diğer”i seç ve 1 lot için $1,00'lık hareketin değerini gir."
          },
          "faq_h": "Pozisyon büyüklüğü hesaplama soruları",
          "faq": {
            "0": {
              "q": "Forex'te pozisyon büyüklüğü nasıl hesaplanır?",
              "a": "Pozisyon büyüklüğü = kaybetmeyi göze aldığın para ÷ (pip cinsinden stop loss × 1 lotun pip değeri). $10.000 hesap, %1 risk ve EUR/USD'de 25 pip stop ile: $100 ÷ (25 × $10) = 0,40 lot. Hesaplayıcı aynı hesabı her parite için yapar ve 0,01 lot adımına aşağı yuvarlar; böylece gerçek risk asla limitini aşmaz."
            },
            "1": {
              "q": "1 lotun pip değeri nedir?",
              "a": "Bir standart lot, baz para biriminden 100.000 birimdir. Kotasyon para birimi USD olduğunda (EUR/USD, GBP/USD, AUD/USD) 0,0001'lik bir pip lot başına tam $10 eder. Kotasyon para birimi başka bir şeyse pip değeri kurla birlikte değişir: USD/JPY'de bir pip (0,01) 1.000 yendir; USD/JPY 150'deyken bu yaklaşık $6,67 eder. Hesaplayıcının bu paritelerde güncel kuru sormasının nedeni bu."
            },
            "2": {
              "q": "İşlem başına ne kadar risk almalıyım?",
              "a": "Birçok trader tek bir işlemde hesabın %0,5 ile %2'si arasında risk alır. Risk ne kadar küçükse o kadar uzun bir kayıp serisine dayanabilirsin: %1 riskte üst üste on kayıp yaklaşık %10'a, %5 riskte ise yaklaşık %40'a mal olur. Prop firma challenge'ında günlük kayıp limiti (genelde %5) ve max drawdown (genelde %10) küçük riski daha da önemli kılar. Risk of ruin hesaplayıcı, işlem başına riskin bir drawdown limitine takılma ihtimalini nasıl değiştirdiğini gösterir."
            },
            "3": {
              "q": "Altında pozisyon büyüklüğü nasıl hesaplanır?",
              "a": "XAU/USD'de bir lot genellikle 100 onstur, yani altın fiyatındaki $1,00'lık bir hareket lot başına $100 eder. Stopunu fiyat farkı olarak gir: $5,00 uzaktaki bir stop ve $200 risk ile $200 ÷ ($5 × $100) = 0,40 lot. Bazı brokerlar farklı kontrat büyüklüğü kullanır; platformundaki kontrat özelliklerini kontrol et, farklıysa “Diğer” seçeneğini kullan."
            },
            "4": {
              "q": "Brokerımdaki lot büyüklüğü neden biraz farklı?",
              "a": "Brokerlar farklı kontrat büyüklükleri, minimum lot adımları ve döviz kurları kullanabilir; hesap para birimin de USD olmayabilir. Komisyon ve spread de stoptaki gerçek kaybı artırır. Sonucu planlama rakamı olarak kullan ve platformundaki emir penceresiyle karşılaştır."
            }
          },
          "rel": {
            "ror": "Risk of ruin hesaplayıcı →",
            "dd": "Prop firma drawdown hesaplayıcı →",
            "rr": "Risk/ödül oranı nedir? →",
            "lev": "Kaldıraç ve marjin hesaplayıcı →",
            "pip": "Pip değeri hesaplayıcı →"
          },
          "cta_h": "Doğru boyutlandır, sonra işe yarayıp yaramadığını gör.",
          "cta_p": "Wawe Journal, kaydettiğin ya da senkronladığın her işlemden ortalama kazancını, ortalama kaybını ve max drawdown'unu gösterir; böylece lot büyüklüğünün kayıplarını dengede tutup tutmadığını görürsün. Başlamak ücretsiz.",
          "cta_btn": "Ücretsiz başla"
        },
        "lev": {
          "crumb": "Kaldıraç hesaplayıcı",
          "h1": "Kaldıraç ve marjin hesaplayıcı",
          "lead": "Bakiyeni, kaldıracını ve lot büyüklüğünü gir. İşlemin ne kadar marjin bağladığını, gerçekte kaç kat kaldıraç kullandığını ve margin call ya da stop-out'a kadar fiyatın aleyhine ne kadar gidebileceğini gör.",
          "app_name": "Kaldıraç ve Marjin Hesaplayıcı",
          "app_desc": "Ücretsiz forex ve altın kaldıraç hesaplama: gereken marjin, efektif kaldıraç, serbest marjin, marjin seviyesi ve margin call ile stop-out'a kalan mesafe.",
          "form": {
            "h": "İşlemin",
            "acct": "Hesap (USD)",
            "balance": "Hesap bakiyesi",
            "lev": "Hesap kaldıracı",
            "lev_other": "Diğer",
            "lev_custom": "Kaldıraç (1:x)",
            "instr_legend": "Enstrüman ve büyüklük",
            "instr": "Enstrüman",
            "lots": "Lot büyüklüğü",
            "price": "Fiyat",
            "rate": "Döviz kuru",
            "contract": "Sözleşme büyüklüğü (1 lottaki birim)",
            "contract_hint": "Platformundaki sözleşme özelliklerinde yazar. Endekslerde genelde lot başına 1 ya da 10, kriptoda 1 coin.",
            "price_hint": "Doldurulan fiyat ve kurlar örnektir. Kesin marjin için güncel değerleri gir.",
            "levels": "Broker seviyeleri",
            "mc": "Margin call seviyesi (%)",
            "so": "Stop-out seviyesi (%)",
            "levels_hint": "Çoğu broker %100 ve %50 kullanır. AB'deki bireysel hesaplarda pozisyonlar en geç %50'de kapatılır."
          },
          "sym": {
            "gold": "XAU/USD (altın, 100 ons)",
            "silver": "XAG/USD (gümüş, 5.000 ons)",
            "custom": "Diğer (endeks, hisse, kripto)"
          },
          "out": {
            "kpi": "Gereken marjin",
            "sub": "Marjini görmek için rakamlarını gir.",
            "eff_h": "Efektif kaldıraç",
            "notional": "Pozisyon değeri",
            "units": "Birim",
            "rate": "Marjin oranı",
            "free": "Serbest marjin",
            "level": "Marjin seviyesi",
            "so_h": "Stop-out'a kalan pay",
            "to_mc": "Margin call'a kadar zarar",
            "to_so": "Stop-out'a kadar zarar",
            "pipval": "Bu pozisyonda pip değeri",
            "max": "Bu kaldıraçla en fazla lot",
            "levels_h": "Aynı işlem, farklı kaldıraç",
            "th_lev": "Kaldıraç",
            "th_margin": "Marjin",
            "th_max": "En fazla lot",
            "disc": "Planlama rakamıdır, yatırım tavsiyesi değildir. Hesabın USD olduğu ve başka açık pozisyon olmadığı varsayılır. Brokerlar her enstrüman için kendi marjin oranını belirler, haber ve hafta sonu öncesinde yükseltebilir; platformunu kontrol et."
          },
          "how_h": "Kaldıraç marjini belirler. <span class=\"dim\">Riski lot belirler.</span>",
          "steps": {
            "0": {
              "t": "Pozisyon değerini bul",
              "d": "Lot × sözleşme büyüklüğü × fiyat. 1,1600'dan 1 lot EUR/USD 100.000 euro, yani $116.000 eder. $4.000'dan 1 lot altın 100 ons, yani $400.000 eder."
            },
            "1": {
              "t": "Kaldıraca böl",
              "d": "Marjin = pozisyon değeri ÷ kaldıraç. 1:100 kaldıraçla bu EUR/USD lotu $1.160 marjin ister, 1:30 ile $3.866,67. İşlem açık kaldıkça broker bu parayı bloke eder."
            },
            "2": {
              "t": "Bakiyenle karşılaştır",
              "d": "Efektif kaldıraç = pozisyon değeri ÷ bakiye. $10.000'lık hesapta bu lot, hesap kaldıracı ne olursa olsun 11,6:1 eder. Her pipin seni ne kadar etkileyeceğini bu rakam belirler."
            }
          },
          "lim": {
            "h": "AB ve Birleşik Krallık'ta <span class=\"dim\">bireysel trader kaldıraç limitleri.</span>",
            "th_mkt": "Piyasa",
            "th_lev": "En yüksek kaldıraç",
            "th_m": "Marjin",
            "r0": "Majör pariteler",
            "r1": "Diğer pariteler, altın, ana endeksler",
            "r2": "Diğer emtialar ve endeksler",
            "r3": "Tek tek hisseler",
            "r4": "Kripto paralar",
            "m0": "%3,33",
            "m1": "%5",
            "m2": "%10",
            "m3": "%20",
            "m4": "%50",
            "note": "ESMA'nın CFD kurallarındaki bireysel yatırımcı limitleri; Birleşik Krallık'ta FCA da aynısını uygular. Majör pariteler USD, EUR, JPY, GBP, CAD ve CHF'den oluşanlardır. Profesyonel müşteriler daha yüksek kaldıraç alabilir. ABD'de bireysel forex kaldıracı majör paritelerde 1:50, diğerlerinde 1:20 ile sınırlı. Offshore brokerlar ve prop firmalar çoğu zaman daha fazlasına izin verir; gerçek rakamı platformun gösterir."
          },
          "faq_h": "Kaldıraç ve marjin hakkında sorular",
          "faq": {
            "0": {
              "q": "Forex'te marjin nasıl hesaplanır?",
              "a": "Marjin = lot × sözleşme büyüklüğü × fiyat ÷ kaldıraç, hesap para biriminde. 1,1600'dan 1 lot EUR/USD $116.000 eder. 1:100 kaldıraçta broker $1.160 marjin tutar, 1:30'da $3.866,67. USD'nin baz para birimi olduğu paritelerde, örneğin USD/JPY'de, 1 lot her zaman $100.000'dır; 1:100'de marjin $1.000 olur."
            },
            "1": {
              "q": "Efektif kaldıraç nedir?",
              "a": "Efektif kaldıraç, açık pozisyonlarının değerinin bakiyene oranıdır. Hesap kaldıracı (1:100, 1:500) yalnızca ne kadar pozisyon açmana izin verildiğini belirler. $10.000'lık hesapta $116.000 değerindeki 1 lot EUR/USD, hesap 1:30 da olsa 1:500 de olsa 11,6:1 efektif kaldıraçtır. Her pipin bakiyeni ne kadar oynatacağını bu rakam belirler."
            },
            "2": {
              "q": "Yüksek kaldıraç daha fazla risk mi demek?",
              "a": "Tek başına değil. Lot ve stop aynıysa işlem 1:30'da da 1:500'de de aynı parayı kaybettirir. Yüksek kaldıraç marjini düşürür; daha büyük pozisyon açmana izin verir ve stop-out'tan önce daha fazla serbest marjin bırakır. Riski lot büyüklüğü belirler. Her işlemi stopuna göre pozisyon büyüklüğü hesaplayıcıyla boyutlandır, kaldıracı hedef değil sınır olarak gör."
            },
            "3": {
              "q": "Margin call ve stop-out'ta ne olur?",
              "a": "Marjin seviyesi = özsermaye ÷ kullanılan marjin × 100. Zararlar onu margin call seviyesine (genelde %100) indirince yeni işlem açamazsın. Stop-out seviyesinde (genelde %50; AB'deki bireysel hesaplarda izin verilen en son nokta) broker, seviye yeniden üstüne çıkana kadar pozisyonlarını kapatmaya başlar, genelde en çok zarardakinden. Hesaplayıcı bunun için fiyatın kaç pip aleyhine gitmesi gerektiğini gösterir."
            },
            "4": {
              "q": "Yeni başlayan biri hangi kaldıracı kullanmalı?",
              "a": "Hesap ayarından çok, gerçekte kullandığın kaldıraç önemlidir. Birçok trader açık pozisyonlarını bakiyenin yaklaşık 5 ila 10 katının altında tutar ve işlem başına %0,5 ile %2 arası risk alır. Forex'te bunun için 1:30 ile 1:100 arası bir hesap yeterlidir. Prop firma hesapları kendi kaldıracını belirler, hesap koşullarına bak."
            }
          },
          "rel": {
            "ps": "Pozisyon büyüklüğü hesaplayıcı →",
            "ror": "Risk of ruin hesaplayıcı →",
            "dd": "Prop firma drawdown hesaplayıcı →",
            "pip": "Pip değeri hesaplayıcı →",
            "what": "Kaldıraç nedir? →"
          },
          "cta_h": "Her işlemin arkasındaki büyüklüğü bil.",
          "cta_p": "Wawe Journal, kaydettiğin ya da senkronladığın her işlemden ortalama kaybını ve max drawdown'unu gösterir; böylece pozisyon büyüklüklerin kaymaya başladığında görürsün. Başlamak ücretsiz.",
          "cta_btn": "Ücretsiz başla"
        },
        "cons": {
          "crumb": "Tutarlılık kuralı hesaplayıcı",
          "h1": "Prop firma tutarlılık kuralı hesaplayıcı",
          "lead": "Günlük sonuçlarını ve firmanın sınırını gir. En iyi gününün kârdaki payını, kurala uyup uymadığını, dengelemek için ne kadar daha kâr gerektiğini ve sınırı aşmadan tek günde en fazla ne yapabileceğini gör.",
          "form": {
            "h": "Hesabın",
            "rule_legend": "Kural",
            "pct": "En iyi gün sınırı (%)",
            "basis": "Neye göre ölçülür",
            "b_net": "Toplam kâr",
            "b_pos": "Kârlı günlerin toplamı",
            "b_target": "Kâr hedefi",
            "target": "Kâr hedefi ($)",
            "pct_hint": "Sık görülen sınırlar %15, %20, %25, %30, %40 ve %50. Çoğu firma toplam kâra göre ölçer.",
            "days_legend": "Günlük sonuçlar",
            "days": "Her işlem gününün kârı ya da zararı, her satıra bir gün",
            "days_hint": "Zararlı günler için eksi işareti kullan. Firmanın paneli ya da Wawe Journal takvimi her gün için tek bir toplam gösterir."
          },
          "out": {
            "kpi": "En iyi günün payı",
            "sub": "En iyi gününün payını görmek için günlük sonuçlarını gir.",
            "meet_h": "Kuralı sağlamak",
            "best": "En iyi gün",
            "base": "Toplam kâr",
            "min_total": "Bu en iyi günle gereken toplam kâr",
            "days": "İşlem günü · kârlı gün",
            "cap_h": "Tek günde en fazla",
            "disc": "Planlama rakamıdır, yatırım tavsiyesi değildir. Firmalar neyin gün sayıldığında ve açık işlemlerin hesaba girip girmediğinde farklıdır; firmanın kurallarını kontrol et."
          },
          "how_h": "Tek formül. <span class=\"dim\">Firmaların üç uygulama şekli.</span>",
          "steps": {
            "0": {
              "t": "Toplam kâra göre",
              "d": "En iyi gün ÷ bütün günlerin net kârı. Zararlı günler toplamı düşürür, bu yüzden kuralı zorlaştırır. FTMO 1-Step dahil çoğu firma böyle hesaplar."
            },
            "1": {
              "t": "Kârlı günlere göre",
              "d": "En iyi gün ÷ yalnızca kârlı günlerin toplamı. Zararlı günler sayılmaz, bu yüzden aynı geçmiş toplam kâra göre olandan daha düşük bir pay verir."
            },
            "2": {
              "t": "Kâr hedefine göre",
              "d": "En iyi gün ÷ kâr hedefi. $3.000 hedef ve %55 sınırla en iyi günün en fazla $1.650 olabilir. Daha büyük bir gün hedefi en iyi gün ÷ 0,55 yapar."
            }
          },
          "ex": {
            "h": "Örnek hesap <span class=\"dim\">%30 kuralıyla.</span>",
            "p0": "Altı gün: +$450, −$120, +$1.200, +$300, −$80, +$260. Net kâr $2.010, en iyi gün $1.200; bu toplamın %59,7’si, %30’un çok üstünde.",
            "p1": "$1.200’ü %30’a indirmek için toplam kâr $1.200 ÷ 0,30 = $4.000 olmalı. Bu $1.990 daha demek ve $1.200’den küçük günlerden gelmeli. $1.500’lük bir gün yeni en iyi gün olur ve çıtayı $5.000’e çıkarır."
          },
          "firms": {
            "h": "Bilinen firmalarda <span class=\"dim\">tutarlılık kuralları.</span>",
            "th_firm": "Firma ve program",
            "th_when": "Geçerli olduğu yer",
            "th_rule": "Kural",
            "th_note": "Not",
            "r0": {
              "when": "Challenge ve FTMO Trader hesabı",
              "rule": "En iyi gün toplam kârın en fazla %50’si",
              "note": "Aşmak ihlal değildir; kural sağlanana kadar işleme devam edilir."
            },
            "r1": {
              "when": "Funded hesap",
              "rule": "En iyi gün toplam kârın en fazla %25’i",
              "note": "Ödeme şartıdır."
            },
            "r2": {
              "when": "Değerlendirme",
              "rule": "En iyi gün kâr hedefinin %55’inden az",
              "note": "Aşılırsa hedef en iyi gün ÷ 0,55 olur."
            },
            "r3": {
              "when": "Değerlendirme",
              "rule": "En iyi gün toplam kârın %50’sinden az",
              "note": "En az 2 işlem günü."
            },
            "note": "3 Aralık 2026’da firmaların kendi sayfalarından kontrol edildi. Kurallar değişir; rakamları firmanla teyit et."
          },
          "faq_h": "Tutarlılık kuralı soruları",
          "faq": {
            "0": {
              "q": "Prop firmalarda tutarlılık kuralı nedir?",
              "a": "Tutarlılık kuralı, kârının ne kadarının tek bir işlem gününden gelebileceğini sınırlar. %50 kuralında en iyi günün toplam kârının en fazla yarısı olabilir. Firmalar bunu, tek bir şanslı günün tek başına challenge’ı geçirmesini ya da ödeme almasını engellemek için kullanır."
            },
            "1": {
              "q": "Tutarlılık kuralı nasıl hesaplanır?",
              "a": "En iyi gününün kârını toplam kârına böl. $2.000 toplam kârla $900’lük en iyi gün %45 eder; %50 kuralını sağlar ama %40 kuralını sağlamaz. Bazı firmalar yalnızca kârlı günlerin toplamına böler, Topstep ise kâr hedefine böler."
            },
            "2": {
              "q": "En iyi günüm çok büyükse ne kadar daha kâr gerekir?",
              "a": "En iyi gününü kural oranına böl ve elindeki kârı çıkar. $1.200’lük en iyi gün ve %30 kuralla toplamda $4.000 gerekir; $1.500 toplam kârın varsa $2.500 daha, hem de $1.200’den küçük günlerle. Daha büyük bir gün yeni en iyi gün olur ve çıtayı yine yükseltir."
            },
            "3": {
              "q": "Tutarlılık kuralını aşmak challenge’ı kaybettirir mi?",
              "a": "Çoğu firmada hayır. Sınırı aşmak ihlal değildir: kural yeniden sağlanana kadar işleme devam edersin, bu da pratikte hedefini yükseltir. Firmanın şartlarını kontrol et; birkaç firma kuralı yalnızca ödemede uygular, birkaçı da farklı yorumlar."
            },
            "4": {
              "q": "%15 tutarlılık kuralı ne demek?",
              "a": "En iyi günün toplam kârının en fazla %15’i olabilir; yani geçmek için eşit büyüklükte en az yaklaşık yedi kârlı gün gerekir. En sıkı ayarlardan biridir. Tek günde sınırı aşmadan ne kadar kazanabileceğini görmek için hesaplayıcıya 15 yaz."
            }
          },
          "rel": {
            "dd": "Prop firma drawdown hesaplayıcı →",
            "pp": "Geçme olasılığı hesaplayıcı →",
            "tracker": "Prop firma kural takipçisi →",
            "what": "Tutarlılık kuralı nedir? →",
            "guide": "Kurala göre nasıl plan yapılır? →"
          },
          "cta_h": "Kuralı günlüğün takip etsin.",
          "cta_p": "Wawe Journal’ın prop firma takibi, kaydettiğin ya da senkronize ettiğin her işlemle tutarlılık kuralını kontrol eder ve kârının fazlası tek bir güne yığıldığında seni uyarır. Başlamak ücretsiz.",
          "cta_btn": "Ücretsiz başla"
        },
        "pip": {
          "crumb": "Pip değeri hesaplayıcı",
          "h1": "Pip değeri hesaplayıcı",
          "lead": "Bir parite, altın ya da gümüş seç ve lot büyüklüğünü gir. Pozisyonunda ve standart, mini ve mikro lotta bir pipin kaç dolar ettiğini gör, sonra giriş ve çıkış fiyatından işlemin kâr ya da zararını hesapla.",
          "app_name": "Pip Değeri Hesaplayıcı",
          "app_desc": "Forex pariteleri, altın ve gümüş için ücretsiz pip değeri ve kâr hesaplayıcı: lot başına ve kendi lot büyüklüğün için pip değeri, işlemin USD cinsinden kâr ya da zararı.",
          "form": {
            "h": "Pozisyonun",
            "instr_legend": "Enstrüman ve büyüklük",
            "instr": "Enstrüman",
            "lots": "Lot büyüklüğü",
            "price": "Güncel fiyat",
            "price_hint": "Pip ikinci para biriminde ödenir; bu yüzden USD değeri bu fiyata bağlıdır.",
            "rate": "Döviz kuru",
            "rate_hint": "Paritenin ikinci para birimini USD'ye çevirir.",
            "hint": "Hesap para birimi: USD. Doldurulan fiyat ve kurlar örnektir; kesin pip değeri için güncel olanları gir.",
            "pl_legend": "Bir işlemin kâr ya da zararı",
            "dir": "Yön",
            "buy": "Alış (long)",
            "sell": "Satış (short)",
            "entry": "Giriş fiyatı",
            "exit": "Çıkış fiyatı",
            "pl_hint": "Yukarıdaki enstrümanı ve lot büyüklüğünü kullanır. USD/JPY, USD/CHF ve USD/CAD'de sonuç, işlem kapanırken olduğu gibi çıkış fiyatından USD'ye çevrilir."
          },
          "sym": {
            "gold": "XAU/USD (altın, 100 ons)",
            "silver": "XAG/USD (gümüş, 5.000 ons)"
          },
          "out": {
            "kpi": "Pozisyonunun pip değeri",
            "sub": "Pip değerini görmek için rakamlarını gir.",
            "lots_h": "Lot büyüklüğüne göre pip değeri",
            "l1": "Standart lot (1,00)",
            "l01": "Mini lot (0,10)",
            "l001": "Mikro lot (0,01)",
            "units": "Lot başına birim",
            "moves_h": "Daha büyük hareketler",
            "th_move": "Hareket",
            "th_pos": "Pozisyonun",
            "th_lot": "1 lot için",
            "pl_h": "Kâr ya da zarar",
            "move": "Fiyat hareketi",
            "pips": "Pip farkı",
            "pv_used": "Kullanılan pip değeri",
            "disc": "Planlama rakamıdır, yatırım tavsiyesi değildir. USD hesap ve standart sözleşme büyüklükleri (100.000 birim, 100 ons altın, 5.000 ons gümüş) varsayılır. Spread, komisyon ve swap dahil değildir; aracı kurumunun sözleşme şartnamesine bak."
          },
          "how_h": "Bir pip, üç durum. <span class=\"dim\">Kotasyon para birimi belirler.</span>",
          "steps": {
            "0": {
              "t": "Kotasyon para birimi USD",
              "d": "EUR/USD, GBP/USD, AUD/USD ve NZD/USD'de 100.000 birimlik bir lotta bir pip (0,0001) 10 ABD dolarıdır. Pip değeri, fiyat ne olursa olsun lot başına $10'da kalır."
            },
            "1": {
              "t": "Baz para birimi USD",
              "d": "USD/JPY'de bir pip (0,01) lot başına 1.000 yendir. Fiyata böl: 150,00'de bu $6,67 eder. USD/CHF 0,8000 iken bir pip 10 frank, yani $12,50; USD/CAD 1,4000 iken $7,14."
            },
            "2": {
              "t": "Çapraz pariteler",
              "d": "İki para birimi de USD değil, bu yüzden kotasyon para birimi çevrilir. EUR/GBP'de bir pip lot başına £10'dur; GBP/USD 1,3300 iken bu $13,30 eder. EUR/JPY ya da GBP/JPY'de 1.000 yendir, USD/JPY 150,00 iken $6,67."
            }
          },
          "tbl": {
            "h": "Standart lot başına pip değeri <span class=\"dim\">USD hesapta.</span>",
            "th_inst": "Enstrüman",
            "th_pip": "Pip büyüklüğü",
            "th_val": "Lot başına",
            "th_rate": "Kullanılan kur",
            "r8": {
              "inst": "XAU/USD (altın, 100 ons)",
              "pip": "$0,01",
              "val": "$1,00",
              "rate": "Gerekmez"
            },
            "r9": {
              "inst": "XAG/USD (gümüş, 5.000 ons)",
              "pip": "$0,01",
              "val": "$50,00",
              "rate": "Gerekmez"
            },
            "note": "Yukarıdaki kurlar örnektir. USD ile bitmeyen paritelerde pip değeri kurla birlikte değişir; hesaplayıcıya bugünkü kuru gir.",
            "r0": {
              "pip": "0,0001",
              "val": "$10,00",
              "rate": "Gerekmez"
            },
            "r1": {
              "pip": "0,01",
              "val": "$6,67",
              "rate": "USD/JPY 150,00"
            },
            "r2": {
              "pip": "0,0001",
              "val": "$12,50",
              "rate": "USD/CHF 0,8000"
            },
            "r3": {
              "pip": "0,0001",
              "val": "$7,14",
              "rate": "USD/CAD 1,4000"
            },
            "r4": {
              "pip": "0,01",
              "val": "$6,67",
              "rate": "USD/JPY 150,00"
            },
            "r5": {
              "pip": "0,0001",
              "val": "$13,30",
              "rate": "GBP/USD 1,3300"
            },
            "r6": {
              "pip": "0,0001",
              "val": "$6,50",
              "rate": "AUD/USD 0,6500"
            },
            "r7": {
              "pip": "0,0001",
              "val": "$12,50",
              "rate": "USD/CHF 0,8000"
            }
          },
          "gold": {
            "h": "XAU/USD pip değeri: <span class=\"dim\">hangi hareket bir pip?</span>",
            "p0": "Çoğu aracı kurumda 1 lot altın 100 onstur; fiyatın her $1,00'lık hareketi lot başına $100 eder. Altın iki ondalıkla fiyatlanır ve en küçük adım olan $0,01 lot başına $1 eder.",
            "p1": "Aracı kurumlar ve trader'lar altında pipin ne olduğu konusunda anlaşamaz. Kimi $0,01'e pip der (lot başına $1), birçoğu $0,10'a (lot başına $10), birkaçı da $1,00'a. Bu hesaplayıcı $0,01'i bir pip sayar ve $0,10 ile $1,00 değerlerini hep yanında gösterir; böylece platformunla eşleştirebilirsin.",
            "p2": "Gümüş de lot başına 5.000 onsla aynı şekilde çalışır: $0,01 lot başına $50, $1,00 ise $5.000 eder. Bazı kurumlar metallerde başka sözleşme büyüklükleri kullanır; işlemi boyutlandırmadan önce sözleşme şartnamesine bak."
          },
          "pl": {
            "h": "Giriş ve çıkıştan <span class=\"dim\">kâr ve zarar.</span>",
            "p0": "Kâr = fiyat hareketi × birim × kotasyon para biriminin USD değeri. 1,1600'dan 0,50 lot EUR/USD al ve 1,1650'den sat: hareket 50 pip, 0,50 lotta her biri $5,00, yani kâr $250. Short işlemde aynı hareket $250 zarardır.",
            "p1": "Altında 4.000,00'dan 0,50 lot al ve 4.010,00'dan kapat: 50 onsta $10,00'lık hareket $500 eder. USD/JPY'de yen kârı çıkış fiyatından çevrilir: 150,00'dan 150,50'ye 0,50 lot 25.000 yen kazandırır, bu da 150,50'den $166,11 eder."
          },
          "faq_h": "Pip değeri hakkında sorular",
          "faq": {
            "0": {
              "q": "Pip değeri nasıl hesaplanır?",
              "a": "Pip değeri = pip büyüklüğü × lot başına birim × lot; önce kotasyon para biriminde hesaplanır, sonra hesap para birimine çevrilir. EUR/USD için: 0,0001 × 100.000 = standart lot başına $10, yani 0,50 lot pip başına $5'tır. USD/JPY 150,00 iken: 0,01 × 100.000 = 1.000 yen, lot başına $6,67."
            },
            "1": {
              "q": "1 lot EUR/USD'nin pip değeri nedir?",
              "a": "100.000 euroluk standart lotta pip başına $10, mini lotta (0,10) $1, mikro lotta (0,01) $0,10. Hesabın USD olduğu sürece GBP/USD, AUD/USD ve NZD/USD gibi USD ile fiyatlanan her paritede aynıdır."
            },
            "2": {
              "q": "XAU/USD'nin pip değeri nedir?",
              "a": "Lot başına 100 onsla $0,01'lik hareket lot başına $1, $0,10'luk hareket $10, $1,00'lık hareket $100 eder. Aracı kurumunun $0,01'e mi $0,10'a mı pip dediği kuruma göre değişir; bu yüzden pip sayısını değil dolar hareketini karşılaştır."
            },
            "3": {
              "q": "Forex işleminde kâr nasıl hesaplanır?",
              "a": "Giriş ile çıkış arasındaki pipleri say ve pozisyonunun pip değeriyle çarp. 0,30 lot GBP/USD'de 40 pip kazanç 40 × $3 = $120 eder. Short işlemde çıkış girişin altındaysa kazanırsın. Spread, komisyon ve swap bunun üstüne eklenir."
            },
            "4": {
              "q": "Bazı paritelerde pip değeri neden değişir?",
              "a": "Kotasyon para birimi hesap para biriminden farklıysa her pip o para biriminde ödenir ve güncel kurdan çevrilir. USD/JPY'de bir pip lot başına hep 1.000 yendir, ama 150,00'de $6,67, 140,00'de $7,14 eder. USD ile fiyatlanan paritelerde pip değeri sabit kalır."
            }
          },
          "rel": {
            "ps": "Pozisyon büyüklüğü hesaplayıcı →",
            "lev": "Kaldıraç ve marjin hesaplayıcı →",
            "ror": "Risk of ruin hesaplayıcı →",
            "what": "Pip nedir? →",
            "spread": "Spread nedir? →"
          },
          "cta_h": "Her işlemini Wawe Journal ölçsün.",
          "cta_p": "Wawe Journal işlemlerini cTrader ve MetaTrader 4/5'ten senkronlar ya da ekstrelerini içe aktarır; ardından kazanma oranını, profit factor'ü, beklentiyi ve kâr/zarar takvimini gösterir. Başlamak ücretsiz.",
          "cta_btn": "Ücretsiz başla"
        },
        "ddr": {
          "crumb": "Drawdown geri dönüş hesaplayıcı",
          "h1": "Drawdown geri dönüş hesaplayıcı",
          "lead": "Hesabının ne kadar düştüğünü gir. Başladığın yere dönmek için ne kadar kazanç gerektiğini ve bunun, işlem başına riskin ve ödülünle kaç kazançlı işlem ettiğini gör.",
          "app_name": "Drawdown Geri Dönüş Hesaplayıcı",
          "app_desc": "Ücretsiz drawdown geri dönüş hesaplayıcı: bir kayıptan sonra başa baş noktasına dönmek için gereken kazanç ve belirli bir risk ve ödülle bunun kaç kazançlı işlem sürdüğü.",
          "form": {
            "h": "Drawdown'ın",
            "loss_legend": "Kayıp",
            "loss": "Drawdown oranı (%)",
            "bal": "Kayıptan önceki bakiye",
            "bal_hint": "Bakiye isteğe bağlı. Yalnızca yüzdelerle çalışmak için boş bırak.",
            "trades_legend": "İşlemlerin",
            "risk": "İşlem başına risk (%)",
            "rr": "Kazanç başına ödül (R)",
            "wr": "Kazanma oranı (%), tahmin için",
            "rr_hint": "2 R, bir kazancın riskin iki katını getirmesi demek: %1 riskle her kazanç bakiyeye %2 ekler, her kayıp %1 götürür."
          },
          "out": {
            "kpi": "Geri dönmek için gereken kazanç",
            "sub": "Gereken kazancı görmek için drawdown'ını gir.",
            "wins_h": "Art arda kazançlı işlem",
            "left": "Kayıptan sonraki bakiye",
            "need": "Geri dönmek için gereken",
            "after": "Bu kazançlardan sonraki bakiye",
            "est_h": "Kendi kazanma oranınla",
            "est_badge": "Tahmin",
            "growth": "İşlem başına ortalama büyüme",
            "risk_h": "Diğer risk seviyelerinde art arda kazanç",
            "th_risk": "İşlem başı risk",
            "th_each": "Kazanç başına",
            "th_wins": "Kazanç sayısı",
            "disc": "Planlama rakamıdır, yatırım tavsiyesi değildir. Her kazanç ve kaybın güncel bakiyenin sabit bir yüzdesi olduğu ve maliyet olmadığı varsayılır. Prop firma drawdown limitleri farklı ölçülür; kurallarını kontrol et."
          },
          "how_h": "Kayıp ve kazanç <span class=\"dim\">aynı büyüklükte değildir.</span>",
          "steps": {
            "0": {
              "t": "Kayıp tabanı küçültür",
              "d": "%20 kayıp $10.000'ı $8.000'a indirir. Bundan sonraki her kazanç $10.000'ın değil, $8.000'ın yüzdesidir."
            },
            "1": {
              "t": "Kaybı kalana böl",
              "d": "Gereken kazanç = kayıp ÷ (1 − kayıp). %20 için: 0,20 ÷ 0,80 = %25 ve $8.000 × 1,25 = $10.000."
            },
            "2": {
              "t": "Kazançları say",
              "d": "%1 risk ve 2 R ile her kazanç %2 ekler, yani bakiye her kazançta 1,02 ile çarpılır. ln(1,25) ÷ ln(1,02) = 11,27; bu da art arda 12 kazançlı işlem demek."
            }
          },
          "tbl": {
            "h": "Drawdown geri dönüş tablosu <span class=\"dim\">%5'ten %90'a.</span>",
            "th_loss": "Drawdown oranı",
            "th_gain": "Gereken kazanç",
            "th_w1": "Art arda kazanç, %1 risk, 2 R",
            "th_w2": "Art arda kazanç, %2 risk, 2 R",
            "note": "Art arda kazançlar arada kayıp olmadığını varsayar. Yoldaki her kayıp bu sayıyı artırır.",
            "r0": {
              "loss": "%5",
              "gain": "%5,26"
            },
            "r1": {
              "loss": "%10",
              "gain": "%11,11"
            },
            "r2": {
              "loss": "%15",
              "gain": "%17,65"
            },
            "r3": {
              "loss": "%20",
              "gain": "%25,00"
            },
            "r4": {
              "loss": "%25",
              "gain": "%33,33"
            },
            "r5": {
              "loss": "%30",
              "gain": "%42,86"
            },
            "r6": {
              "loss": "%40",
              "gain": "%66,67"
            },
            "r7": {
              "loss": "%50",
              "gain": "%100,00"
            },
            "r8": {
              "loss": "%60",
              "gain": "%150,00"
            },
            "r9": {
              "loss": "%75",
              "gain": "%300,00"
            },
            "r10": {
              "loss": "%90",
              "gain": "%900,00"
            }
          },
          "why": {
            "h": "Küçük drawdown'ları <span class=\"dim\">kapatmak ucuzdur.</span>",
            "p0": "%10'luk drawdown'dan dönmek için %11,11 gerekir, kaybın kendisine yakın. %50'de gereken kazanç %100, %75'te ise %300'dür. Eğri hızla dikleşir; bu yüzden çoğu risk planı, hesap o kadar derine inmeden çok önce işlem başına ve günlük kaybı sınırlar.",
            "p1": "Düşük risk tırmanışı da yavaşlatır: %0,5 risk ve 2 R ile %20'den dönmek 12 yerine art arda 23 kazanç ister. Riski azaltmak çukuru küçük tutar; çıkış yolunu kısaltmaz."
          },
          "faq_h": "Drawdown geri dönüşü hakkında sorular",
          "faq": {
            "0": {
              "q": "Drawdown'dan geri dönüş nasıl hesaplanır?",
              "a": "Gereken kazanç = kayıp ÷ (1 − kayıp); kayıp ondalık olarak yazılır. %25'lik drawdown'dan başa baş noktasına dönmek için 0,25 ÷ 0,75 = %33,33 gerekir, çünkü kazanç geriye kalan daha küçük bakiye üzerinden elde edilir."
            },
            "1": {
              "q": "%50 kayıptan sonra ne kadar kazanmam gerekir?",
              "a": "%100. Hesabın yarısı gitti, yani kalanın ikiye katlanması gerekir. $5.000'a düşen $10.000'lık bir hesabın $5.000 kâra ihtiyacı var; bu da $5.000'ın %100'ü."
            },
            "2": {
              "q": "Geri dönmek kaç kazançlı işlem sürer?",
              "a": "Her kazanç bakiyenin aynı yüzdesini ekliyorsa gereken kazanç sayısı = ln(1 ÷ (1 − kayıp)) ÷ ln(1 + risk × R), yukarı yuvarlanır. %1 risk ve 2 R ile %10'luk drawdown art arda 6, %20'lik 12, %30'luk 19 kazanç ister. Yoldaki her kayıp işlem sayısını artırır."
            },
            "3": {
              "q": "Drawdown'dan daha hızlı dönmek için riski artırmalı mıyım?",
              "a": "Daha yüksek risk dönüş yolunu kısaltır, ama bir sonraki kayıp serisini de derinleştirir. %2 risk ve 2 R ile %20'lik drawdown 12 yerine 6 kazanç ister; ama %2 riskle art arda beş kayıp hesaptan %9,6 daha götürür. Birçok trader drawdown sırasında riskini artırmak yerine düşürür."
            },
            "4": {
              "q": "Bu, prop firma drawdown limitleri için de geçerli mi?",
              "a": "Yüzdeler geçerli, ama prop firmalar limitlerini kalan bakiyenin payı olarak değil, başlangıç bakiyesinden ya da trailing bir zirveden ölçer. Bir limite ne kadar alanın kaldığını görmek için prop firma drawdown hesaplayıcısını kullan."
            }
          },
          "rel": {
            "ror": "Risk of ruin hesaplayıcı →",
            "dd": "Prop firma drawdown hesaplayıcı →",
            "ps": "Pozisyon büyüklüğü hesaplayıcı →",
            "comp": "Bileşik getiri hesaplayıcı →",
            "guide": "Drawdown’dan nasıl çıkılır? →"
          },
          "cta_h": "Drawdown'ı erkenden fark et.",
          "cta_p": "Wawe Journal, kaydettiğin ya da senkronladığın her işlemden max drawdown'unu, kazanma oranını ve beklentini takip eder; böylece bir drawdown derinleşmeden oluştuğunu görürsün. Başlamak ücretsiz.",
          "cta_btn": "Ücretsiz başla"
        },
        "comp": {
          "crumb": "Bileşik getiri hesaplayıcı",
          "h1": "Bileşik getiri hesaplayıcı",
          "lead": "Başlangıç bakiyeni, dönem başına getiriyi ve kaç dönem süreceğini gir. Son bakiyeyi, kârı ve her dönemi bir tabloda gör; istersen düzenli para ekleme ya da çekme de ekle.",
          "app_name": "Trader'lar için Bileşik Getiri Hesaplayıcı",
          "app_desc": "Ücretsiz bileşik getiri hesaplayıcı: başlangıç bakiyesi, dönem başına getiri ve isteğe bağlı para ekleme ya da çekmeyle son bakiye, toplam kâr ve dönem dönem tablo.",
          "form": {
            "h": "Planın",
            "growth_legend": "Bakiye ve getiri",
            "start": "Başlangıç bakiyesi",
            "rate": "Dönem başına getiri (%)",
            "period": "Dönem",
            "p_d": "Günlük",
            "p_w": "Haftalık",
            "p_m": "Aylık",
            "p_y": "Yıllık",
            "n": "Dönem sayısı",
            "rate_hint": "Negatif getiri de girebilirsin. Bir yıl 252 işlem günü, 52 hafta ya da 12 ay sayılır.",
            "dep_legend": "Para ekleme ve çekme",
            "dep": "Her dönem eklenen",
            "dep_hint": "Para çekmek için eksi işareti kullan. Tutar her dönemin sonunda, o dönemin getirisinden sonra uygulanır."
          },
          "out": {
            "kpi": "Son bakiye",
            "sub": "Son bakiyeyi görmek için planını gir.",
            "growth_h": "Toplam kâr",
            "start": "Başlangıç bakiyesi",
            "deps": "Eklenen ve çekilen",
            "in": "Toplam yatırılan",
            "yr": "Yıllık karşılığı",
            "tbl_h": "Dönem dönem",
            "th_p": "Dönem",
            "th_dep": "Eklenen",
            "th_profit": "Kâr",
            "th_bal": "Bakiye",
            "disc": "Planlama rakamıdır, yatırım tavsiyesi değildir. Her dönem aynı getiri olduğu; zararlı dönem, maliyet ve vergi olmadığı varsayılır. Gerçek trading sonuçları böyle gelmez."
          },
          "how_h": "Bileşik getiri, <span class=\"dim\">adım adım.</span>",
          "steps": {
            "0": {
              "t": "Bakiyeyi büyüt",
              "d": "%3 ile $10.000 bir ay sonra $10.300, iki ay sonra $10.609 olur, çünkü her dönem bakiye 1 + getiri ile çarpılır ve ikinci %3 $10.300 üzerinden kazanılır."
            },
            "1": {
              "t": "Ekle ya da çek",
              "d": "Para ekleme ya da çekme her dönemin sonunda, getiriden sonra uygulanır. Sonraki dönemden itibaren getiri yeni bakiye üzerinden kazanılır."
            },
            "2": {
              "t": "Her dönem için tekrarla",
              "d": "Para eklemeden son bakiye = başlangıç × (1 + r)ⁿ. $10.000 × 1,03²⁴ = $20.327,94; iki yılda $10.327,94 kâr."
            }
          },
          "tbl": {
            "h": "Aylık bileşik $10.000 <span class=\"dim\">farklı getirilerle.</span>",
            "th_rate": "Aylık getiri",
            "th_12": "12 ay sonra",
            "th_24": "24 ay sonra",
            "th_36": "36 ay sonra",
            "note": "Para ekleme yok, zararlı ay yok. Her hücre $10.000 × (1 + r)ⁿ.",
            "r0": {
              "rate": "%1",
              "c0": "$11.268,25",
              "c1": "$12.697,35",
              "c2": "$14.307,69"
            },
            "r1": {
              "rate": "%2",
              "c0": "$12.682,42",
              "c1": "$16.084,37",
              "c2": "$20.398,87"
            },
            "r2": {
              "rate": "%3",
              "c0": "$14.257,61",
              "c1": "$20.327,94",
              "c2": "$28.982,78"
            },
            "r3": {
              "rate": "%5",
              "c0": "$17.958,56",
              "c1": "$32.251,00",
              "c2": "$57.918,16"
            }
          },
          "real": {
            "h": "Sabit getiri <span class=\"dim\">trading'in işleyişi değildir.</span>",
            "p0": "Gerçek trading sonuçları düzensiz gelir: kârlı aylar, zararlı aylar ve yatay geçenler. Hiç zararlı ay olmadan her ay %3 yapmak çok nadirdir ve tek bir %20'lik drawdown, yalnızca eski yerine dönmek için %25 kazanç ister.",
            "p1": "Tabloyu bir tahmin olarak değil, bir hedefin parada ne anlama geldiğini görmek için kullan. −%10'luk bir aydan sonra gelen +%10'luk bir ay seni başa baş değil, %1 ekside bırakır: kayıpların büyüklüğü ve zamanlaması ortalama getiri kadar önemlidir."
          },
          "faq_h": "Bileşik getiri hakkında sorular",
          "faq": {
            "0": {
              "q": "Trading hesabında bileşik getiri nasıl hesaplanır?",
              "a": "Son bakiye = başlangıç × (1 + r)ⁿ; r dönem başına getiri, n dönem sayısıdır. Ayda %2 ile 12 ay boyunca $10.000, $10.000 × 1,02¹² = $12.682,42 olur."
            },
            "1": {
              "q": "Günde %1 bileşik olarak neye ulaşır?",
              "a": "252 işlem gününde günde %1, $1.000'ı yaklaşık $12.274'e çıkarır; başlangıcın 12 katından fazla. Bu tür rakamlar, günlük getiri hedeflerinin neden hızla gerçeklikten koptuğunu gösterir; tam bir yıl boyunca bunlara yaklaşabilen trader çok azdır."
            },
            "2": {
              "q": "Eklenen para getiriden önce mi sonra mı eklenir?",
              "a": "Sonra. Her dönem önce bakiye üzerinden getirisini kazanır, ardından para ekleme ya da çekme uygulanır. Eklediğin tutar bir sonraki dönemden itibaren bileşik büyümeye başlar."
            },
            "3": {
              "q": "Ayda %3 yılda ne kadar eder?",
              "a": "%36 değil, %42,58. Bileşik olarak 1,03¹² = 1,4258; yani her ayın kazancı sonraki aylarda da getiri kazanır. Hesaplayıcı bunu yıllık karşılığı olarak gösterir."
            },
            "4": {
              "q": "Para çekme ya da payout için kullanabilir miyim?",
              "a": "Evet. Her dönem çekmeyi planladığın tutarı eksi işaretiyle gir. Tablo bakiyenin hâlâ büyüyüp büyümediğini ya da eridiğini gösterir; hesaplayıcı da paranın hangi dönemde biteceğini söyler."
            }
          },
          "rel": {
            "ddr": "Drawdown geri dönüş hesaplayıcı →",
            "ror": "Risk of ruin hesaplayıcı →",
            "ps": "Pozisyon büyüklüğü hesaplayıcı →"
          },
          "cta_h": "Gerçekte yaptığın getiriyi ölç.",
          "cta_p": "Wawe Journal kaydettiğin, içe aktardığın ya da senkronladığın işlemleri kâr/zarar takvimine, kazanma oranına, profit factor'e ve max drawdown'a dönüştürür; böylece planını gerçekte olanla karşılaştırabilirsin. Başlamak ücretsiz.",
          "cta_btn": "Ücretsiz başla"
        },
        "ror": {
          "crumb": "İflas riski hesaplayıcı",
          "h1": "İflas riski hesaplama (risk of ruin)",
          "lead": "Bir kayıp serisinin hesabını geri dönemeyeceğin bir seviyeye indirme ihtimali ne kadar? Kazanma oranını, risk-ödül oranını ve işlem başına riskini gir; cevabı 10.000 simüle hesap versin.",
          "app_name": "İflas Riski Hesaplayıcı (Risk of Ruin)",
          "app_desc": "Trader’lar için ücretsiz Monte Carlo iflas riski hesaplayıcı: kazanma oranı, risk-ödül ve işlem başına riskten bir drawdown limitine ulaşma olasılığı.",
          "form": {
            "h": "Stratejin",
            "edge": "Edge",
            "wr": "Kazanma oranı (%)",
            "rr": "Ödül : risk (ort. kazanç ÷ ort. kayıp)",
            "risk_leg": "Risk",
            "risk": "İşlem başına risk (%)",
            "sizing": "Pozisyon büyüklüğü",
            "sizing_compound": "Güncel bakiyenin %’si",
            "sizing_fixed": "Başlangıç bakiyesinin %’si",
            "ruin_leg": "İflas",
            "ruin": "İflas sayılan drawdown (%)",
            "from": "Referans bakiye",
            "from_start": "Başlangıç bakiyesi",
            "from_peak": "En yüksek bakiye",
            "n": "İşlem sayısı",
            "hint": "Statik bir prop firma maksimum drawdown’ını modellemek için başlangıç bakiyesinden %10 kullan; trailing drawdown için en yüksek bakiyeden."
          },
          "out": {
            "kpi": "İflas riski",
            "kpi_sub": "Simülasyonu çalıştırmak için rakamlarını gir.",
            "edge_h": "İşlem başına edge",
            "be": "Bu ödül oranında başa baş kazanma oranı",
            "exp": "İşlem başına beklenen sonuç",
            "after_h": "Tüm işlemlerden sonra",
            "median": "Medyan bakiye (başlangıç = %100)",
            "profit": "Kârda kalan hesaplar",
            "dd": "Medyan en derin drawdown",
            "dd95": "En derin drawdown, en kötü %5",
            "streak": "Medyan en uzun kayıp serisi",
            "streak95": "En uzun kayıp serisi, en kötü %5",
            "levels_h": "Aynı edge, farklı risk seviyeleri",
            "th_risk": "Risk / işlem",
            "th_ror": "İflas riski",
            "th_median": "Medyan bakiye",
            "disc": "Girdiğin rakamlardan yapılan bir simülasyondur; tahmin ya da yatırım tavsiyesi değildir. Gerçek işlemlerin büyüklüğü değişir ve kayıplar art arda gelir, bu yüzden gerçek risk genelde daha yüksektir."
          },
          "three": {
            "h": "İflas riskini üç sayı belirler. <span class=\"dim\">Yalnızca biri tamamen senin kontrolünde.</span>",
            "items": {
              "0": {
                "t": "Kazanma oranı",
                "d": "İşlemlerinin ne sıklıkla kârla kapandığı. Stratejinden ve piyasadan gelir ve sabit kalmaz: %50’lik bir strateji haftalarca %35’te gidebilir."
              },
              "1": {
                "t": "Ödül : risk",
                "d": "Ortalama kazancının ortalama kaybına bölümü. Kazanma oranıyla birlikte edge’i belirler: 1,5’te %40 kazanma oranında, 2,0’da %33’te başa baş olursun."
              },
              "2": {
                "t": "İşlem başına risk",
                "d": "Her işlemden önce kendin seçtiğin tek sayı. Onu yarıya indirmek iflas riskini çoğu zaman yarıdan çok daha fazla düşürür, çünkü iflas için artık çok daha uzun bir kayıp serisi gerekir."
              }
            }
          },
          "streak": {
            "h": "Kayıp serileri normaldir. <span class=\"dim\">Pozisyonunu onlara göre ayarla.</span>",
            "th": {
              "0": "Art arda kayıp",
              "1": "%1 risk",
              "2": "%2 risk",
              "3": "%5 risk",
              "4": "%10 risk"
            },
            "rows": {
              "0": {
                "0": "−%4,9",
                "1": "−%9,6",
                "2": "−%22,6",
                "3": "−%41,0"
              },
              "1": {
                "0": "−%9,6",
                "1": "−%18,3",
                "2": "−%40,1",
                "3": "−%65,1"
              },
              "2": {
                "0": "−%14,0",
                "1": "−%26,1",
                "2": "−%53,7",
                "3": "−%79,4"
              }
            },
            "note": "Her kayıpta güncel bakiyenin belirli bir yüzdesi riske edildiğinde oluşan drawdown. %45 kazanma oranıyla, 500 işlemlik her on denemenin yaklaşık dördünde 10 veya daha uzun bir kayıp serisi görülür."
          },
          "faq_h": "İflas riski hakkında sorular",
          "faq": {
            "0": {
              "q": "Trading’de iflas riski (risk of ruin) nedir?",
              "a": "İflas riski, bir kayıp serisinin hesabını artık işlem yapamayacağın ya da yapmak istemeyeceğin bir seviyeye indirme olasılığıdır: sıfır, hesabın yarısı ya da bir prop firmanın maksimum drawdown’ı. Üç sayıya bağlıdır: kazanma oranın, kazançlarının kayıplarına göre ne kadar büyük olduğu (risk-ödül) ve her işlemde hesabının ne kadarını riske ettiğin."
            },
            "1": {
              "q": "Hesaplayıcı nasıl çalışıyor?",
              "a": "Bir Monte Carlo simülasyonu çalıştırır: 10.000 hesabın her biri senin girdiğin sayıda işlem yapar ve her işlem, kazanma oranına göre rastgele bir kazanç ya da kayıp olur. Kazanç, riskinin ödül oranıyla çarpımı kadar ekler; kayıp, riskin kadar götürür. İflas riski, herhangi bir anda iflas seviyesine değen hesapların payıdır. Rastgele sayılar sabit bir tohumdan (seed) gelir, bu yüzden aynı girdiler her zaman aynı sonucu verir."
            },
            "2": {
              "q": "Pozitif beklentili bir strateji yine de iflas edebilir mi?",
              "a": "Evet. Beklenti (expectancy), çok sayıda işlemde ortalamada ne olacağını söyler; ama sen ortalamayı değil, tek bir işlem dizisini yaşarsın. %50 kazanma oranı ve 1,5R kazançlarla beklenti işlem başına +0,25R’dir; yine de işlem başına %10 riskle, edge kendini göstermeden önce yaklaşık her beş hesaptan biri 500 işlem içinde bakiyesinin yarısını kaybeder. İşlem başına riski düşürmek, iflas riskini azaltmanın en doğrudan yoludur."
            },
            "3": {
              "q": "Prop firma challenge’ı için hangi iflas seviyesini kullanmalıyım?",
              "a": "Firmanın maksimum drawdown’ını kullan: çoğu iki aşamalı challenge’da %10. Statik limit için “başlangıç bakiyesi”, trailing limit için “en yüksek bakiye” seç. Günlük kayıp limiti ayrı bir kuraldır; prop firma geçme olasılığı hesaplayıcısı ikisini aynı anda simüle eder."
            },
            "4": {
              "q": "Gerçek sonuçlar neden hesaplayıcının gösterdiğinden daha riskli?",
              "a": "Simülasyon her kazancı aynı büyüklükte, her kaybı da aynı büyüklükte kabul eder ve işlemleri birbirinden bağımsız sayar. Gerçek işlemlerin büyüklüğü değişir, kayıplar slippage yüzünden planlanandan büyük olabilir ve piyasa değiştiğinde kaybeden işlemler çoğu zaman art arda gelir. Sonucu gerçek riskin alt sınırı olarak gör."
            }
          },
          "rel": {
            "0": "Pozisyon büyüklüğü hesaplayıcı →",
            "1": "Prop firma geçme olasılığı →",
            "2": "Expectancy (beklenti) nedir →",
            "3": "Kaldıraç ve marjin hesaplayıcı →",
            "4": "Drawdown geri dönüş hesaplayıcı →",
            "5": "Bileşik getiri hesaplayıcı →",
            "6": "Risk of ruin (iflas riski) nedir? →"
          },
          "cta": {
            "h": "Gerçek rakamlarınla dene.",
            "p": "Wawe Journal, kaydettiğin ya da senkronize ettiğin her işlemden kazanma oranını, ortalama kazanç ve kaybını ve maksimum drawdown’ını hesaplar; böylece buradaki girdiler umutlardan değil, gerçeklerden gelir. Başlamak ücretsiz.",
            "btn": "Ücretsiz başla"
          }
        },
        "dd": {
          "crumb": "Drawdown hesaplayıcı",
          "app_name": "Prop Firma Drawdown Hesaplayıcı",
          "app_desc": "Prop firma günlük kayıp limitleri ile statik ya da trailing max drawdown için ücretsiz hesaplayıcı; FTMO, FundedNext ve FundingPips challenge’ları için hazır ön ayarlarla.",
          "h1": "Prop firma drawdown hesaplama",
          "lead": "Firmanı, fazını ve hesap büyüklüğünü seç, bugünün rakamlarını gir; günlük kayıp limitinin ve max drawdown’ının tam olarak nerede olduğunu ve bir kural bozulmadan önce bugün daha ne kadar kaybedebileceğini gör.",
          "form_h": "Challenge’ın",
          "today": "Bugün",
          "equity": "Güncel equity (bakiye + açık K/Z)",
          "daystart": "Bugünün açılış bakiyesi",
          "peak": "Şimdiye kadarki en yüksek gün sonu bakiyesi",
          "peak_hint": "Trailing drawdown gün içi zirveleri değil, en iyi gün kapanışını takip eder.",
          "kpi": "Bugün kaybedebileceğin",
          "room_empty": "Bir kural bozulmadan önce ne kadar alanın kaldığını görmek için rakamlarını gir.",
          "daily_h": "Günlük kayıp limiti",
          "max_h": "Maksimum drawdown",
          "target_h": "Kâr hedefi",
          "row": {
            "limit": "Bugünkü limit",
            "floor": "Equity bu seviyenin üstünde kalmalı",
            "used": "Bugün şu ana kadarki kayıp",
            "type": "Tür",
            "stop": "Stop seviyesi (altında hesap kaybedilir)",
            "dist": "Mesafe (başlangıç bakiyesinin yüzdesi)",
            "next": "Gün burada kapanırsa yarınki stop",
            "target_bal": "Hedef bakiye",
            "target_left": "Kalan"
          },
          "disc": "Planlama için bir tahmindir, yatırım tavsiyesi değildir. Firma adları sahiplerinin ticari markalarıdır. Wawe Journal onlarla bağlantılı değildir ve onlar tarafından onaylanmamıştır. Kurallar değişebilir; rakamları firmanla teyit et.",
          "rules_h": "Her challenge’ı iki kayıp kuralı belirler. <span class=\"dim\">İşte her birinin nasıl ölçüldüğü.</span>",
          "rules": {
            "0": {
              "t": "Günlük kayıp limiti",
              "d": "Bir işlem gününde kaybedebileceğin en yüksek tutar. Günün açılış bakiyesinden sayılır ve genellikle equity üzerinden kontrol edilir, yani açık işlemler de dahildir. Tutar ya başlangıç bakiyesine göre sabittir ($100.000 hesapta %5, her gün $5.000 eder) ya da günün açılış bakiyesinin bir payıdır ve kazançlı günlerden sonra büyür. Firmanın günlük sıfırlamasıyla yenilenir."
            },
            "1": {
              "t": "Maksimum drawdown",
              "d": "Hesabının inebileceği en düşük seviye. $100.000 hesapta %10 statik limitle stop, challenge boyunca $90.000’de durur. Trailing limitte stop en iyi sonucunu takip eder, yani geri verdiğin kâr da aleyhine sayılır."
            }
          },
          "sv_h": "Statik ve trailing drawdown, <span class=\"dim\">%10 limitli $100.000 hesapta.</span>",
          "sv": {
            "0": {
              "t": "Statik",
              "d": "Stop ilk günden sona kadar $90.000’dir. $4.000 kazanıp geri vermek onu oynatmaz. En kötü senaryo rakamını her zaman önceden bilirsin."
            },
            "1": {
              "t": "Gün sonu trailing",
              "d": "Stop, en yüksek gün kapanış bakiyenin $10.000 altındadır. Bir günü $104.000’den kapatırsan stop $94.000’e çıkar ve bir daha aşağı inmez. Gün içi zirveler sayılmaz, yalnızca günlük sıfırlamadaki bakiye sayılır."
            },
            "2": {
              "t": "Kilitli trailing",
              "d": "Bazı firmalar, stop başlangıç bakiyesine ulaşınca trailing’i durdurur. Bundan sonra tabanın kalıcı olarak $100.000 olur; bu, başa baş noktasının üstünde statik bir limit gibi çalışır. Bunu modellemek için kurallarda “Başlangıç bakiyesi” seçeneğini seç."
            }
          },
          "sv_note": "Hesaplayıcı trailing stop’u, Wawe Journal prop firma takibinde olduğu gibi yalnızca gün sonunda taşır. Firman gün içinde equity üzerinden trailing yapıyorsa gerçek stop’un daha yüksek olabilir.",
          "presets_h": "Hesaplayıcının kullandığı <span class=\"dim\">hazır kurallar.</span>",
          "presets_lead": "Bunlar Wawe Journal prop firma takibinin ön ayarları",
          "last_checked": "son kontrol:",
          "presets_lead2": "Kurallar değişebilir; rakamları firmanla teyit et. Başka bir firma için “Özel kurallar”ı seç ve limitlerini gir.",
          "th": {
            "preset": "Ön ayar",
            "phase": "Faz",
            "target": "Hedef",
            "daily": "Günlük kayıp",
            "max": "Maks. kayıp",
            "reset": "Günlük sıfırlama"
          },
          "tbl": {
            "of_start": "başlangıç bakiyesinden",
            "of_day_start": "gün başı bakiyesinden",
            "static": "statik",
            "trail": "gün sonu trailing",
            "trail_lock": "gün sonu trailing, başlangıçta kilitlenir",
            "trail_intraday": "gün içi trailing",
            "trail_intraday_lock": "gün içi trailing, başlangıçta kilitlenir",
            "none": "Yok",
            "server_time": "platform sunucu saati"
          },
          "pct": {
            "1": "%1",
            "2": "%2",
            "3": "%3",
            "4": "%4",
            "5": "%5",
            "6": "%6",
            "7": "%7",
            "8": "%8",
            "9": "%9",
            "10": "%10",
            "12": "%12",
            "15": "%15",
            "20": "%20",
            "4_5": "%4,5"
          },
          "tm_note": "Firma adları sahiplerinin ticari markalarıdır. Wawe Journal onlarla bağlantılı değildir ve onlar tarafından onaylanmamıştır.",
          "faq_h": "Drawdown hesaplayıcı hakkında sorular",
          "faq": {
            "0": {
              "q": "Statik ve trailing drawdown arasındaki fark nedir?",
              "a": "Statik max drawdown sabit bir tabandır: %10 limitli $100.000 hesapta, daha önce ne kadar kazanmış olursan ol, equity $90.000’in altına düşerse challenge’ı kaybedersin. Gün sonu trailing drawdown ise en yüksek kapanış bakiyeni takip eder: en iyi günün $104.000’de kapandıysa taban $94.000’e çıkar ve bir daha aşağı inmez. Bazı firmalar trailing tabanı başlangıç bakiyesine ulaşınca durdurur."
            },
            "1": {
              "q": "Günlük kayıp limiti bakiyeye mi, equity’ye mi göre ölçülür?",
              "a": "Çoğu firma günlük kaybı, açık işlemleri de içeren equity üzerinden ve günün açılış bakiyesine göre kontrol eder. Bu yüzden hesaplayıcı güncel equity’ni sorar. Limit tutarının kendisi ya başlangıç bakiyesinin sabit bir payıdır (FTMO ön ayarı her gün $100.000’in %5’ini, yani $5.000 kullanır) ya da günün açılış bakiyesinin bir payıdır (FundingPips ön ayarları)."
            },
            "2": {
              "q": "Günlük kayıp limiti ne zaman sıfırlanır?",
              "a": "Firmanın günlük sıfırlamasında; bu genellikle firmanın ya da işlem sunucusunun saat dilimine göre gece yarısıdır. Ön ayarlar FTMO için Prag saatiyle gece yarısını, FundingPips için UTC+3’ü, FundedNext için de platformunun sunucu saatini kullanır. Hesaplayıcı, seçtiğin ön ayarın sıfırlama saatini gösterir."
            },
            "3": {
              "q": "Hesaplayıcıyı kullanmak için hesap gerekiyor mu?",
              "a": "Hayır. Hesaplayıcı tarayıcında çalışır; yazdığın hiçbir şey gönderilmez ya da saklanmaz. Aynı rakamların işlemlerinden otomatik güncellenmesini istiyorsan Wawe Journal prop firma takibi bunları aynı kural motoruyla günlüğünden hesaplar."
            },
            "4": {
              "q": "Firmamın panelinde neden farklı bir rakam görünebilir?",
              "a": "Firmalar komisyon ve swap, gün içi ya da gün sonu trailing ve tam sıfırlama saati gibi ayrıntılarda farklılaşır ve kurallarını günceller. Sonucu bir planlama rakamı olarak kullan ve limitleri firmanla teyit et. Kurallar değişebilir; rakamları firmanla teyit et."
            }
          },
          "rel": {
            "pp": "Challenge geçme olasılığı hesaplayıcı →",
            "tracker": "Prop firma kural takipçisi →",
            "pricing": "Planlar ve fiyatlar →",
            "news": "Prop firma haber işlem kuralları (EN) →",
            "ddr": "Drawdown geri dönüş hesaplayıcı →",
            "cons": "Tutarlılık kuralı hesaplayıcı →",
            "guide": "Statik ve trailing drawdown farkı →"
          },
          "cta_h": "Bu hesabı günlüğüne bırak.",
          "cta_p": "Wawe Journal’ın prop firma takibi, kaydettiğin ya da senkronize ettiğin her işlemden günlük kaybını ve drawdown’ını yeniden hesaplar. Başlamak ücretsiz.",
          "cta_btn": "Ücretsiz başla"
        },
        "pp": {
          "crumb": "Geçme olasılığı",
          "app_name": "Prop Firma Challenge Geçme Olasılığı Hesaplayıcı",
          "app_desc": "Kazanma oranı, ortalama kazanç ve kayıp, işlem başına risk ve günlük işlem sayısından prop firma challenge’ını geçme şansını tahmin eden ücretsiz Monte Carlo hesaplayıcı.",
          "h1": "Prop firma challenge geçme olasılığı hesaplayıcı",
          "lead": "Kazanma oranını, ortalama kazanç ve kaybını, riskini ve günlük işlem sayını gir. Monte Carlo simülasyonu challenge’ını binlerce kez oynatır; ne sıklıkla geçtiğini ve geçemediğinde challenge’ı hangi kuralın bitirdiğini gösterir.",
          "form_h": "Challenge’ın",
          "trading": "İşlemlerin",
          "unit": "Kazanç ve kayıpları şu birimde gir",
          "wr": "Kazanma oranı (%)",
          "tpd": "Günlük işlem sayısı",
          "win": "Ortalama kazanç (R)",
          "loss": "Ortalama kayıp (R)",
          "risk": "İşlem başına risk (hesabın yüzdesi)",
          "risk_hint": "Bu hesapta 1R = $1.000.",
          "kpi": "Geçme olasılığı",
          "running": "Simülasyon çalışıyor…",
          "stat": {
            "daily": "<i class=\"tl-dot tl-c-daily\"></i>Günlük kayıptan elenme",
            "max": "<i class=\"tl-dot tl-c-max\"></i>Max drawdown’dan elenme",
            "open": "Hedefe zamanında ulaşılamadı",
            "days": "Hedefe ulaşmak için medyan işlem günü"
          },
          "risk_h": "Aynı işlemler, farklı risk",
          "th": {
            "risk": "Risk",
            "pass": "Geçme",
            "daily": "Günlük",
            "max": "Maks. DD"
          },
          "row": {
            "exp": "İşlem başına beklenen sonuç",
            "streak": "Günlük limiti bozan, aynı gündeki kayıplı işlem sayısı",
            "runs": "Simüle edilen challenge’lar"
          },
          "disc": "Girdilerinden oluşturulan sentetik bir örneğe dayalı bir tahmindir (tam olarak senin kazanma oranın, ortalama kazancın ve kaybınla 240 işlem); söz değildir, yatırım tavsiyesi de değildir. Firma adları sahiplerinin ticari markalarıdır. Wawe Journal onlarla bağlantılı değildir ve onlar tarafından onaylanmamıştır. Kurallar değişebilir; rakamları firmanla teyit et.",
          "how_h": "Simülasyon nasıl çalışır? <span class=\"dim\">Üç adımda.</span>",
          "how": {
            "0": {
              "t": "Rakamlarından bir işlem örneği",
              "d": "Kazanma oranın, ortalama kazancın ve ortalama kaybın 240 işlemlik bir örneğe dönüşür. R modunda 1R, hesabının yüzdesi olarak işlem başına riskindir; $ modunda tutarları doğrudan girersin."
            },
            "1": {
              "t": "Binlerce challenge",
              "d": "Challenge her risk seviyesi için 2.000 kez oynanır. Her gün, günlük işlem sayın kadar işlem açılır, her işlem rastgele seçilir ve her kural her işlemden sonra ve her gün kapanışında kontrol edilir."
            },
            "2": {
              "t": "Nasıl biter?",
              "d": "Her deneme ya geçmeyle, ya günlük kayıp ihlaliyle, ya max drawdown ihlaliyle ya da süre içinde sonuçsuz biter (süre, firmanın maksimum işlem günüdür; limit yoksa 60 işlem günü)."
            }
          },
          "how_note": "Motor, Wawe Journal prop firma takibinin ve AI koçun gerçek işlemlerde kullandığı motorun aynısıdır. Hedefe ulaşıldığında deneme geçmiş sayılır; kalan minimum işlem günlerinin minimal işlemlerle tamamlandığı varsayılır.",
          "odds_h": "Şansını en çok <span class=\"dim\">ne etkiler?</span>",
          "odds": {
            "0": {
              "t": "Günlük limite karşı işlem başına risk",
              "d": "%1 risk ve %5 günlük limitle elenmen için bir günde altı tam kayıp gerekir. %2,5 riskte üçü yeter. Kaybedilen challenge’ların çoğu kötü bir ay değil, tek bir kötü gündür."
            },
            "1": {
              "t": "Yalnızca kazanma oranı değil, edge",
              "d": "2R kazançlarla %40 kazanma oranı, 0,5R kazançlarla %60’tan daha iyi bir beklentiye sahiptir. Negatif beklenti, risk ne kadar küçük olursa olsun nadiren geçer; pozitif beklenti ise risk kayıp serilerine yer bıraktığında daha sık geçer."
            }
          },
          "faq_h": "Geçme olasılığı hakkında sorular",
          "faq": {
            "0": {
              "q": "Challenge geçme olasılığı nasıl hesaplanır?",
              "a": "Monte Carlo simülasyonuyla. Hesaplayıcı, challenge’ın kalanını her risk seviyesi için 2.000 kez oynatır. Simüle edilen her günde, her biri bir işlem örneğinden rastgele seçilen günlük işlem sayın kadar işlem açılır ve kurallar Wawe Journal prop firma takibindeki gibi kontrol edilir: gün içi anlık sonuca göre günlük kayıp, statik ya da gün sonu trailing max drawdown, kâr hedefi, maksimum işlem günü ve tutarlılık kuralı. Geçme olasılığı, hiçbir kuralı bozmadan hedefe ulaşan denemelerin oranıdır."
            },
            "1": {
              "q": "Neden sentetik bir işlem örneği kullanılıyor?",
              "a": "Simülatörün bir işlem listesine ihtiyacı var. Burada girdilerinden 240 işlem oluşturur: tam olarak senin kazanma oranınla, her kazanç ortalama kazancın, her kayıp ortalama kaybın büyüklüğünde ve günlük işlem sayına dağıtılmış olarak. Gerçek işlemlerin büyüklüğü değişir ve seriler halinde gelir, bu yüzden gerçek sonuçlar bu tahminden daha geniş dağılır. Wawe Journal’ın içinde aynı simülasyon bunun yerine kendi kapanmış işlemlerinle çalışır."
            },
            "2": {
              "q": "Sonuç, geçeceğimin garantisi mi?",
              "a": "Hayır. Girdiğin rakamlara dayalı bir tahmindir; söz değildir, yatırım tavsiyesi de değildir. Kazanma oranının ve işlem büyüklüklerinin challenge boyunca aynı kaldığını varsayar, ki bu nadiren olur. Risk ayarlarını karşılaştırmak ve challenge’ı büyük ihtimalle hangi kuralın bitireceğini görmek için kullan."
            },
            "3": {
              "q": "İşlem başına daha küçük risk neden çoğu zaman daha sık geçer?",
              "a": "Çünkü günlük kayıp limiti ve max drawdown ortalama sonuçları değil, kayıp serilerini cezalandırır. Daha küçük riskle bir limiti bozmak için arka arkaya daha fazla kayıp gerekir; böylece daha fazla deneme hedefe ulaşacak kadar hayatta kalır. Sonucun altındaki tablo aynı işlemleri riskinin %50, %75, %100 ve %125’iyle gösterir."
            },
            "4": {
              "q": "Bunu gerçek işlemlerimle çalıştırabilir miyim?",
              "a": "Evet. Bir challenge’da en az 20 işlem olduğunda Wawe Journal prop firma takibi aynı simülasyonu günlüğündeki kapanmış işlemlerle çalıştırır ve geçme olasılığını panelinde gösterir. Başlamak ücretsiz."
            }
          },
          "rel": {
            "dd": "Drawdown hesaplayıcı →",
            "tracker": "Prop firma kural takipçisi →",
            "pricing": "Planlar ve fiyatlar →",
            "cons": "Tutarlılık kuralı hesaplayıcı →"
          },
          "cta_h": "Gerçek işlemlerinle çalıştır.",
          "cta_p": "Wawe Journal’ın prop firma takibi bu simülasyonu kendi kapanmış işlemlerinle çalıştırır ve sonucu panelinde gösterir. Başlamak ücretsiz.",
          "cta_btn": "Ücretsiz başla"
        },
        "propf": {
          "legend": "Firma ve hesap",
          "firm": "Prop firma ön ayarı",
          "custom": "Özel kurallar",
          "phase": "Faz",
          "size": "Hesap büyüklüğü",
          "other": "Başka tutar",
          "size_other": "Başka hesap büyüklüğü ($)",
          "rules": "Kullanılan kurallar",
          "target": "Kâr hedefi (%)",
          "daily": "Günlük kayıp limiti (%)",
          "daily_base": "Günlük limitin baz aldığı bakiye",
          "base_initial": "Başlangıç bakiyesi (sabit tutar)",
          "base_day": "Bugünün açılış bakiyesi",
          "max": "Maksimum kayıp (%)",
          "max_type": "Maksimum kayıp türü",
          "static": "Statik",
          "trailing": "Trailing (gün sonu)",
          "trailing_intraday": "Trailing (gün içi)",
          "lock": "Trailing stop’un yükselmeyi bıraktığı seviye",
          "lock_none": "Hiçbir zaman (takip etmeye devam eder)",
          "lock_start": "Başlangıç bakiyesi",
          "min_days": "Min. işlem günü",
          "max_days": "Maks. işlem günü",
          "consistency": "Tutarlılık: en iyi günün toplam kârdaki maks. payı (%)",
          "note": "Ön ayar değerleri Wawe Journal’ın prop firma takibinden gelir. Kurallar değişebilir; rakamları firmanla teyit et.",
          "ph": {
            "phase_1_challenge": "Faz 1 (Challenge)",
            "phase_2_verification": "Faz 2 (Verification)",
            "funded_ftmo_trader": "Fonlu hesap (FTMO Trader)",
            "phase_1_single_phase": "Faz 1 (Tek Faz)",
            "phase_1": "Faz 1",
            "phase_2": "Faz 2",
            "funded": "Fonlu hesap",
            "phase_1_student": "Faz 1 (Student)",
            "phase_2_practitioner": "Faz 2 (Practitioner)",
            "funded_master": "Fonlu hesap (Master)",
            "phase_1_bem_one": "Faz 1 (BEM One)",
            "phase_1_one_only": "Faz 1 (One-Only)",
            "step_1": "Adım 1",
            "step_2": "Adım 2",
            "step_3": "Adım 3",
            "funded_pro": "Fonlu hesap (Pro)",
            "funded_qualified": "Fonlu hesap (Qualified)",
            "phase_1_alpha_one": "Faz 1 (Alpha One)",
            "phase_1_e8_one": "Faz 1 (E8 One)",
            "phase_1_1_step": "Faz 1 (1-Step)",
            "phase_1_one_phase": "Faz 1 (Tek Faz)",
            "trading_combine": "Trading Combine",
            "express_funded_xfa": "Express Funded (XFA)",
            "evaluation_eod": "Değerlendirme (EOD)",
            "performance_account_pa": "Performance Account (PA)",
            "evaluation_intraday": "Değerlendirme (gün içi)",
            "evaluation": "Değerlendirme",
            "sim_funded": "Sim Funded",
            "test": "Test",
            "pro_account": "PRO hesabı",
            "growth_evaluation": "Growth değerlendirmesi"
          }
        },
        "pricing": {
          "crumb": "Fiyatlandırma",
          "h1": "Basit fiyatlandırma. Ücretsiz başla.",
          "lead": "Backtest, prop firma takibi, cTrader ve MetaTrader senkronu ve AI koç her planda var. Pro, birden fazla hesap ve strateji yöneten trader'lar için.",
          "monthly": "Aylık",
          "yearly": "Yıllık · %31 tasarruf",
          "starter": {
            "tag": "Starter",
            "forever": "süresiz",
            "desc": "İşlem günlüğü tutmaya başlamak için ihtiyacın olan her şey.",
            "cta": "Ücretsiz başla",
            "f0": "Sınırsız işlem kaydı ve takvim",
            "f1": "CSV ve broker içe aktarma, cTrader ve MetaTrader otomatik senkron",
            "f2": "Temel analizler",
            "f3": "1 backtest hesabı",
            "f4": "1 prop firma kural takipçisi",
            "f5": "Günlük mesaj hakkıyla AI koç"
          },
          "pro": {
            "tag": "Pro · en popüler",
            "per_month": "/ ay",
            "per_year": "/ yıl",
            "desc_m": "Birden fazla hesap ve strateji yöneten trader'lar için.",
            "desc_y": "Ayda yaklaşık $8,25; aylık ödemeye göre %31 daha az.",
            "cta": "Pro'ya geç",
            "f0": "Starter'daki her şey",
            "f1": "Her gün daha fazla AI koç mesajı",
            "f2": "10'a kadar backtest hesabı",
            "f3": "10'a kadar prop firma kural takipçisi",
            "f4": "Strateji karşılaştırma ve gelişmiş analizler",
            "f5": "Aşırı işlem ve günlük zarar uyarıları"
          },
          "note": "Fiyatlar USD cinsindendir. Kart ödemeleri sen iptal edene kadar yenilenir; kripto ödemeleri tek bir dönemi kapsar.",
          "compare_h2": "Tüm özellikleri karşılaştır",
          "th_feature": "Özellik",
          "th_starter": "Starter",
          "th_pro": "Pro",
          "rel_backtest": "Backtest →",
          "rel_prop": "Prop firma takipçisi →",
          "rel_coach": "AI koç →",
          "faq_h2": "Fiyat soruları",
          "terms": "Tüm koşullar: <a href=\"/terms\">Kullanım Şartları</a> · <a href=\"/privacy\">Gizlilik Politikası</a>",
          "cta_h2": "İşlem günlüğün bir dakika uzağında.",
          "cta_p": "Ücretsiz planla başla, daha fazlasına ihtiyaç duyunca yükselt.",
          "cta_btn": "Ücretsiz başla",
          "rows": {
            "0": {
              "f": "İşlem kaydı ve K/Z takvimi",
              "p": "Sınırsız",
              "s": "Sınırsız"
            },
            "1": {
              "f": "İçe aktarma (MetaTrader 4/5, TradingView, Binance, Bybit, IBKR, XTB, OANDA, CSV, Excel)",
              "p": "Dahil",
              "s": "Dahil"
            },
            "2": {
              "f": "cTrader ve MetaTrader otomatik senkron",
              "p": "Dahil",
              "s": "Dahil"
            },
            "3": {
              "f": "Temel analizler (kazanma oranı, profit factor, beklenti, drawdown)",
              "p": "Dahil",
              "s": "Dahil"
            },
            "4": {
              "f": "Strateji karşılaştırma ve gelişmiş analizler",
              "p": "Dahil"
            },
            "5": {
              "f": "AI koç",
              "p": "Her gün daha fazla mesaj",
              "s": "Günlük hak"
            },
            "6": {
              "f": "Backtest hesapları",
              "p": "10'a kadar",
              "s": "1"
            },
            "7": {
              "f": "Gerçek veri backtestlerinde işlemler",
              "p": "Sınırsız",
              "s": "Aylık hak"
            },
            "8": {
              "f": "Backtest grafik çizimleri",
              "p": "Hesabına kaydedilir",
              "s": "Oturum boyunca saklanır"
            },
            "9": {
              "f": "Prop firma kural takipçileri",
              "p": "10'a kadar",
              "s": "1"
            },
            "10": {
              "f": "Aşırı işlem ve günlük zarar uyarıları",
              "p": "Dahil"
            },
            "11": {
              "f": "Özelleştirilebilir panel grafikleri",
              "p": "Dahil"
            },
            "12": {
              "f": "Defter (hesap başına bir tane)",
              "p": "10’a kadar",
              "s": "2"
            },
            "13": {
              "f": "Ekran görüntüsünden AI ile işlem ekleme",
              "p": "Daha yüksek günlük hak",
              "s": "Günlük hak, koçla ortak"
            }
          },
          "faq": {
            "0": {
              "q": "Wawe Journal gerçekten ücretsiz mi?",
              "a": "Evet. Starter planı süresiz ücretsiz ve kart gerektirmiyor. Sınırsız işlem kaydı, içe aktarma, cTrader ve MetaTrader otomatik senkron, temel analizler, bir backtest hesabı, bir prop firma takipçisi ve günlük mesaj hakkıyla AI koçu kapsıyor."
            },
            "1": {
              "q": "Pro neler ekliyor?",
              "a": "Her gün daha fazla AI koç mesajı, 10'a kadar backtest hesabı ve 10 prop firma takipçisi, gerçek veri backtestlerinde sınırsız işlem, kaydedilen grafik çizimleri, strateji karşılaştırma ve gelişmiş analizler, aşırı işlem ve günlük zarar uyarıları ve özelleştirilebilir bir panel."
            },
            "2": {
              "q": "Nasıl ödeme yapabilirim?",
              "a": "Kredi veya banka kartıyla (Creem işler, sen iptal edene kadar otomatik yenilenir) ya da kriptoyla (NOWPayments işler, yenilenmeyen, tek dönemlik peşin ödeme)."
            },
            "3": {
              "q": "İptal edebilir miyim, iade alabilir miyim?",
              "a": "Kartlı aboneliği istediğin zaman hesap ayarlarından iptal edebilirsin; Pro, ödediğin dönemin sonuna kadar aktif kalır. Pro'dan memnun kalmazsan ilk ödemenden sonraki 14 gün içinde support@wawejournal.com adresine e-posta atarak tam iade isteyebilirsin."
            },
            "4": {
              "q": "Yıllık planla ne kadar tasarruf ederim?",
              "a": "Yıllık plan yılda $99, yani ayda yaklaşık $8,25; on iki aylık ödemenin toplamı $144. Yıllık plan yaklaşık %31 daha az."
            }
          }
        },
        "prop": {
          "crumb": "Prop firma takibi",
          "h1": "Challenge’ı geç. Her kuralı anlık takip et.",
          "lead": "Wawe Journal’ın prop firma takibi, işlemlerini firmanın kural setine göre kontrol eder: günlük kayıp limiti, maksimum düşüş, kâr hedefi ve işlem günleri. Kötü bir gün challenge’ı bitirmeden önce ne kadar payının kaldığını görürsün.",
          "cta_track": "Challenge’ı ücretsiz takip et",
          "cta_plans": "Planları gör",
          "presets_title": "17 Forex ve Futures firmasında 34 hazır ön ayar <span class=\"dim\">ve diğer tüm firmalar için özel şablon.</span>",
          "custom_chip": "Her firma için özel kurallar",
          "note": "Firma adları sahiplerinin ticari markalarıdır. Wawe Journal onlarla bağlantılı değildir ve onlar tarafından onaylanmamıştır.",
          "rules_title": "Bir challenge’ı bozabilecek her kural, <span class=\"dim\">takipte.</span>",
          "rules": {
            "0": {
              "t": "Günlük kayıp limiti",
              "d": "Firmanın hesapladığı şekilde ölçülür: günün başlangıç bakiyesinden ve firmanın kendi sıfırlanma saat dilimiyle (örneğin FTMO için Prag’da gece yarısı)."
            },
            "1": {
              "t": "Maksimum düşüş",
              "d": "Statik ya da gün sonu takip eden düşüş; tam stop seviyesi ve ona kalan mesafe ile birlikte."
            },
            "2": {
              "t": "Kâr hedefi",
              "d": "Mevcut fazın hedefine doğru ilerleme, para ve yüzde olarak."
            },
            "3": {
              "t": "İşlem günleri ve tutarlılık",
              "d": "Minimum işlem günleri ve firmada varsa, kârın ne kadarının tek bir günden gelebileceğini sınırlayan tutarlılık kuralı."
            },
            "4": {
              "t": "Fazlar",
              "d": "Tek tıkla Faz 1’den doğrulamaya ve fonlu hesaba geç; özelleştirdiğin kuralları koru ya da bir sonraki fazın varsayılanlarına geç."
            },
            "5": {
              "t": "Geçme olasılığı",
              "d": "Kendi işlemlerinden oluşturulan, challenge’ın kalanına ait Monte Carlo simülasyonu geçme şansını gösterir."
            }
          },
          "steps_title": "Kontrolden çıkmadan önce <span class=\"dim\">dur.</span>",
          "steps_lead": "Çoğu challenge kötü bir stratejiyle değil, duygusal tek bir günde kaybedilir. Takipçi, her işlemden önce ne kadar günlük kayıp ve düşüş payının kaldığını gösterir, Pro overtrade ve günlük kayıp uyarıları ekler ve <a href=\"/#coach\">AI koç</a> aktif challenge’larını bilir; böylece bugün ne kadar riskin kaldığını ona sorabilirsin.",
          "steps": {
            "0": {
              "t": "Bağla veya içe aktar",
              "d": "cTrader veya MetaTrader 4/5’i otomatik senkronize et ya da bir CSV veya Excel ekstresi içe aktar."
            },
            "1": {
              "t": "Firmanı ve boyutu seç",
              "d": "Ön ayarı, fazı ve hesap boyutunu seç: 5K $’dan 200K $’a kadar veya özel bir bakiye."
            },
            "2": {
              "t": "Rakamlar gözünün önünde işlem yap",
              "d": "Panodaki kart her kuralı bir gösterge olarak gösterir, böylece ne kaldığını her zaman bilirsin."
            }
          },
          "faq_title": "Prop firma takibi hakkında sorular",
          "faq": {
            "0": {
              "q": "Hangi prop firmalar destekleniyor?",
              "a": "Wawe Journal; FTMO, FundedNext, FundingPips, BEM Funding, The5ers, Alpha Capital, E8 Markets, BrightFunded, Blueberry Funded, Maven Trading, FXIFY, Goat Funded Trader, Topstep, Apex Trader Funding, MyFundedFutures, Take Profit Trader ve Tradeify dahil 17 Forex/CFD ve Futures firması için 34 hazır kural ön ayarı sunar. Diğer herhangi bir firma için özel şablonla başlayıp günlük kayıp, düşüş, hedef ve sıfırlanma saat dilimini kendin girebilirsin."
            },
            "1": {
              "q": "Kural ön ayarları her zaman güncel mi?",
              "a": "Ön ayarlar her firmanın herkese açık kurallarına göre kontrol edilir, ancak firmalar şartlarını değiştirir. Her değer düzenlenebilir kalır; rakamları kendi firmanın panelinden doğrula ve gerekirse ayarla. Wawe Journal hiçbir prop firmayla bağlantılı değildir."
            },
            "2": {
              "q": "Takipçi işlemlerimi nasıl alıyor?",
              "a": "İşlem günlüğünden: otomatik senkron için MetaTrader 4/5 ya da cTrader’ı bağla, başka bir brokerın ekstresini içe aktar veya işlemleri elle gir. Takipçi her kuralı bu işlemlerden yeniden hesaplar."
            },
            "3": {
              "q": "Prop firma takibi ücretsiz mi?",
              "a": "Evet. Ücretsiz Starter planı bir prop firma kural takibi içerir. Pro ise on taneye kadar izin verir; aynı anda birden fazla challenge veya fonlu hesap yürüten trader’lar için."
            },
            "4": {
              "q": "Geçme olasılığı nedir?",
              "a": "Bir challenge’da yeterli işlem olduğunda takipçi, kendi işlem sonuçlarını kullanarak challenge’ın kalanının Monte Carlo simülasyonunu çalıştırır ve bir kuralı bozmadan kâr hedefine ne sıklıkla ulaşacağını gösterir. Bu, geçmiş işlemlerinden bir tahmindir, söz değil."
            }
          },
          "related": {
            "0": "Düşüş hesaplayıcı →",
            "1": "Geçme olasılığı hesaplayıcı →",
            "2": "Backtest replay ile pratik yap →",
            "3": "Planları karşılaştır →",
            "4": "Prop firma haber işlem kuralları (EN) →",
            "5": "Statik ve trailing drawdown farkı →"
          },
          "cta_title": "Fonlu hesabını koru.",
          "cta_text": "Ücretsiz bir Wawe Journal hesabı aç ve ilk challenge’ını bir dakikada ekle.",
          "cta_start": "Ücretsiz başla"
        },
        "btl": {
          "crumb": "Backtest",
          "h1": "Stratejini mum mum backtest et.",
          "lead": "Wawe Journal backtest replay, zamanda geriye gidip bir kurulumu yüz kez simüle emirlerle işlemeni ve gerçekten avantajın olup olmadığını işlem günlüğünde görmeni sağlar. Başlamak ücretsiz, doğrudan tarayıcında.",
          "cta_primary": "Ücretsiz backtest'e başla",
          "cta_secondary": "Planları gör",
          "how": {
            "0": {
              "h": "Verini ve başlangıç tarihini seç",
              "p": "Bir backtest hesabı oluştur, sembolü, zaman dilimini ve replay'in başlayacağı tarihi seç. Sentetik veriyle hemen başla ya da gerçek mumlar için cTrader'ı bağla."
            },
            "1": {
              "h": "Replay et ve işlem yap",
              "p": "Mumları tek tek ilerlet ya da saniyede 0,1 ile 10 mum hızında oynat. Lot, stop loss ve take profit ile alış ve satış emirleri ver; tıklamadan önce risk, kazanç ve R:R'yi gör."
            },
            "2": {
              "h": "Sonuçları incele",
              "p": "Kapanan her işlem bakiyesi, öz sermayesi ve istatistikleriyle kaydedilir. Gerçek veri hesabını bir işlem günlüğüne bağla ve işlemleri canlı işlemlerinin yanında analiz et ya da ayrı tut."
            },
            "h2a": "Backtest replay nasıl çalışır",
            "h2b": "üç adımda."
          },
          "feat": {
            "0": {
              "h": "Yedi zaman dilimi",
              "p": "M1, M5, M15, M30, H1, H4 ve D1. Replay'in herhangi bir anında zaman dilimini araç çubuğundan değiştir."
            },
            "1": {
              "h": "Çoklu grafik düzenleri",
              "p": "Tek grafik, yan yana ya da alt alta iki grafik, 2×2 ızgara veya üç küçük grafikle bir büyük grafik; her biri kendi zaman diliminde."
            },
            "2": {
              "h": "18 çizim aracı",
              "p": "Uzantılı ve bilgi etiketli trend çizgileri, yatay ve dikey çizgiler, ışınlar, oklar, paralel kanallar, pitchfork'lar, Fibonacci düzeltme ve uzantıları, dikdörtgenler, elipsler, üçgenler, fırça, açıklama kutuları, uzun ve kısa pozisyon araçları, metin ve ölçüm aracı. Kopyala, yapıştır ve mumlara yapışan mıknatıs."
            },
            "3": {
              "h": "Yedi gösterge",
              "p": "Basit ve üstel hareketli ortalamalar, Bollinger Bantları, RSI, MACD, Stochastic ve ATR; TradingView formülleriyle. Aynı anda en fazla on tane, her birinin kendi ayarları ve renkleriyle, replay ilerledikçe mum mum güncellenir. Her planda ücretsiz."
            },
            "4": {
              "h": "Gerçekçi maliyetler",
              "p": "Spread'i ve lot başına komisyonu ayarla. Stoplar spread'e uymalı ve komisyon, pozisyon kapandığında bakiyeden düşülür."
            },
            "5": {
              "h": "İstediğin tarihe git",
              "p": "Bir haber gününü, bir trendi ya da bir yatay bandı yeniden incelemek için replay'i belirli bir tarihe atlat. Replay verinin sonuna gelince durur."
            },
            "6": {
              "h": "Basit veya gelişmiş görünüm",
              "p": "Basit mod yalnızca grafiği, replay kontrollerini ve emir panelini gösterir. Gelişmiş mod tüm panelleri ve araçları açar."
            },
            "h2a": "Tam bir grafik çalışma alanı,",
            "h2b": "pratik için tasarlandı."
          },
          "data": {
            "0": {
              "h": "Sentetik veri",
              "p": "EURUSD, GBPUSD, USDJPY, altın (XAUUSD), Bitcoin ve Ethereum için tarayıcında üretilen mumlar. Araçları öğrenmek ve emir girişini çalışmak için ideal. Gerçek piyasa verisi değildir, bu yüzden bu veriyle elde edilen sonuçlar asla avantajın kanıtı olmaz."
            },
            "1": {
              "h": "Gerçek cTrader mumları",
              "p": "Bir cTrader broker hesabı bağla (salt okunur) ve kendi fiyat geçmişini önceki güne kadar replay et. Gerçek verideki işlemler bir işlem günlüğüne bağlanabilir ve canlı istatistiklerinle analiz edilebilir."
            },
            "h2a": "Sentetik ya da gerçek veri.",
            "h2b": "Hesap başına sen seçersin."
          },
          "plan": {
            "h2a": "Ücretsiz ve Pro",
            "h2b": "backtest için.",
            "th_feature": "Özellik",
            "th_starter": "Starter (ücretsiz)",
            "th_pro": "Pro",
            "r0": {
              "l": "Backtest hesapları",
              "b": "10'a kadar"
            },
            "r1": {
              "l": "Replay, zaman dilimleri, çoklu grafik, SL/TP'li emirler"
            },
            "included": "Dahil",
            "r2": {
              "l": "Gerçek cTrader verisinde işlemler",
              "a": "Aylık hak",
              "b": "Sınırsız"
            },
            "r3": {
              "l": "Grafik çizimleri",
              "a": "Oturum boyunca saklanır",
              "b": "Hesabına kaydedilir"
            },
            "note": "Plan detaylarının tamamı <a href=\"/pricing\">fiyatlandırma sayfasında</a>."
          },
          "faq": {
            "0": {
              "q": "Backtest ücretsiz mi?",
              "a": "Evet. Ücretsiz Starter plan, tüm replay özellikleriyle bir backtest hesabı içerir. Pro bunu on hesaba çıkarır, gerçek veri hesaplarındaki aylık işlem hakkını kaldırır ve grafik çizimlerini hesabına kaydeder."
            },
            "1": {
              "q": "Mum verisi nereden geliyor?",
              "a": "Hesap başına sen seçersin. Sentetik veri tarayıcında üretilir, böylece hemen pratiğe başlayabilirsin; gerçek piyasa verisi değildir. Gerçek mumlar için bir cTrader broker hesabı bağla ve kendi fiyat geçmişini önceki güne kadar replay et."
            },
            "2": {
              "q": "Backtest brokerımda emir açar mı?",
              "a": "Hayır. Bir backtest hesabındaki her emir Wawe Journal içinde simüle edilir. Brokerına hiçbir şey gönderilmez ve bağlı broker hesapları salt okunurdur."
            },
            "3": {
              "q": "Backtest işlemleri canlı istatistiklerime karışır mı?",
              "a": "Sadece sen istersen. Gerçek veri backtest hesabı bir işlem günlüğüne bağlanabilir ve işlemlerinin ayrı mı yoksa canlı işlemlerle birleşik mi gösterileceğine sen karar verirsin. Sentetik veri hesapları bağlanamaz, çünkü işlemleri gerçek fiyatlardan gelmez."
            },
            "4": {
              "q": "Hangi zaman dilimlerini ve sembolleri replay edebilirim?",
              "a": "M1, M5, M15, M30, H1, H4 ve D1. Sentetik veri EURUSD, GBPUSD, USDJPY, altın (XAUUSD), Bitcoin ve Ethereum'u kapsar; cTrader ile brokerının sunduğu sembolleri replay edersin."
            },
            "title": "Backtest hakkında sorular"
          },
          "rel": {
            "prop": "Prop firma kural takipçisi →",
            "coach": "AI trading koçu →"
          },
          "cta": {
            "h": "Riske girmeden önce pratik yap.",
            "p": "Ücretsiz bir Wawe Journal hesabı oluştur ve ilk backtest'ini bir dakikada çalıştır.",
            "btn": "Ücretsiz başla"
          }
        },
        "coach": {
          "crumb": "AI koç",
          "h1": "İşlemlerini tanıyan bir AI işlem koçu.",
          "lead": "Trading’in hakkında her şeyi sor. Wawe Journal’ın koçu, genel tavsiyeler yerine kendi işlem günlüğünden; işlemlerinden, stratejilerinden, notlarından, prop challenge’larından ve backtestlerinden; sayılar, tablolar ve grafiklerle yanıt verir.",
          "cta_meet": "Koçunla ücretsiz tanış",
          "cta_examples": "Örnek sohbetleri gör",
          "q_h2": "Yanıtladığı sorular <span class=\"dim\">kendi verinden.</span>",
          "q": {
            "0": {
              "t": "“Günüm ne zaman bozulmaya başlıyor?”",
              "d": "Günün işlem sırasına göre kazanma oranı ve K/Z; böylece kayıpların 4. veya 5. işlemde başlayıp başlamadığını görürsün."
            },
            "1": {
              "t": "“Hangi duygular bana para kaybettiriyor?”",
              "d": "FOMO, intikam veya sıkıntı etiketli ya da notlu işlemlerin, sakin işlemlerinle karşılaştırması; para ve kazanma oranı olarak."
            },
            "2": {
              "t": "“Hangi stratejiyi bırakmalıyım?”",
              "d": "Her stratejinin kazanma oranı, profit factor ve beklentisi yan yana; backtestlerinin ne dediği de dahil."
            },
            "3": {
              "t": "“Stop’suz işlemler bana neye mal oluyor?”",
              "d": "Stop loss’suz işlemler ve −1R’yi aşan kayıplar, ayrıca sana toplam maliyetleri."
            },
            "4": {
              "t": "“Challenge’ımda ne kadar alan kaldı?”",
              "d": "Her aktif prop challenge’da kullanılan günlük kayıp ve maksimum drawdown, ayrıca ortalama kaç kaybı daha kaldırabileceğin."
            },
            "5": {
              "t": "“Bilmem gereken haber var mı?”",
              "d": "Koç, işlem yaptığın pariteler için bu haftanın ekonomik takvimini bilir; yaklaşan yüksek etkili verileri sorabilirsin."
            }
          },
          "pick_h2": "Koçunu seç <span class=\"dim\">seni neyin geride tuttuğuna göre.</span>",
          "pick_lead": "Beş koç aynı verileri paylaşır, odak ve üslupta ayrışır. İstediğin zaman değiştir.",
          "coaches": {
            "0": {
              "r": "GENEL",
              "d": "Ayın, en iyi günlerin, en zayıf kurulumların. Tam bir resim için varsayılan koç."
            },
            "1": {
              "r": "PSİKOLOJİ",
              "d": "Notlarındaki ve etiketlerindeki duygular, intikam işlemleri, kayıptan sonra lotu büyütme."
            },
            "2": {
              "r": "AŞIRI İŞLEM",
              "d": "Sonuçların bozulmadan önce günde kaç işlem alabileceğin ve işe yarayan bir üst sınır."
            },
            "3": {
              "r": "DİSİPLİN",
              "d": "İşlem planın: hangi kurallara uyuyorsun, hangilerini bozuyorsun ve bozmanın maliyeti ne."
            },
            "4": {
              "r": "RİSK",
              "d": "Stoplar, R katları ve prop challenge’ında ne kadar alan kaldığı."
            }
          },
          "more_h2": "Sohbetten fazlası. <span class=\"dim\">Takip eden bir koç.</span>",
          "f": {
            "0": {
              "t": "Canlı uyarılar",
              "d": "Bir işlem içe aktarılır aktarılmaz koç seni kayıp serisi, kayıptan sonra büyütülen lot, bozulan plan kuralı veya yaklaşan prop limiti konusunda uyarır."
            },
            "1": {
              "t": "İşlem planın",
              "d": "Günlük işlem sınırı veya her işlemde stop gibi kendi kurallarını yaz. Her işlem bunlara göre puanlanır, bozulan kurallar işaretlenir."
            },
            "2": {
              "t": "Günlük sözler",
              "d": "Gün için somut bir söz ver, örneğin “en fazla 3 işlem”. Koç bunu işlemlerinle karşılaştırır ve kaydı tutar."
            },
            "3": {
              "t": "Haftalık değerlendirme",
              "d": "Her hafta: neyin işe yaradığı, neyin sana pahalıya mal olduğu ve gelecek hafta odaklanacağın tek hedef."
            },
            "4": {
              "t": "Tek tıkla aksiyonlar",
              "d": "Koç bir plan kuralı, hedef veya yeni strateji önerdiğinde, inceledikten sonra tek tıkla uygulayabilirsin. Onayın olmadan hiçbir şey değişmez."
            },
            "5": {
              "t": "Ekran görüntüsü ve ses",
              "d": "Sorunla birlikte grafik ekran görüntüsü gönder ya da yazmak yerine sesle söyle."
            }
          },
          "data_h2": "Verin, <span class=\"dim\">yalnızca sen sorduğunda kullanılır.</span>",
          "data_lead": "Koç isteğe bağlıdır. Verilerin ona yalnızca mesaj gönderdiğinde gider; e-postan, adın, ödeme verilerin veya broker token’ların asla ulaşmaz. Notlara ve sohbetlere kişisel bilgi yazma. <a href=\"/privacy#ai-coach\">AI koçun verini nasıl kullandığını</a> tam olarak oku. AI yanıtları yanlış olabilir ve yatırım tavsiyesi değildir.",
          "faq_h2": "AI koç soruları",
          "faq": {
            "0": {
              "q": "AI koç hangi verileri kullanıyor?",
              "a": "Yalnızca mesaj gönderdiğinde koç, sorunu ve işlem günlüğünün bir özetini alır: istatistikler, stratejiler, notlarıyla son ve en büyük işlemler, prop challenge’lar ve backtestler. E-postanı, adını, ödeme verilerini veya broker token’larını asla almaz. Koçu hiç kullanmazsan verilerin ona gitmez."
            },
            "1": {
              "q": "AI koç ücretsiz mi?",
              "a": "Evet. Her planda koç var: ücretsiz Starter planda günde birkaç mesaj, Pro’da her gün daha fazla mesaj hakkı bulunur."
            },
            "2": {
              "q": "Koç işlem sinyali veya yatırım tavsiyesi veriyor mu?",
              "a": "Hayır. Kendi işlem günlüğünü ve alışkanlıklarını analiz eder. Fiyat tahmini yapmaz, ne alıp satacağını söylemez; yanıtları yanlış olabilir ve söylediği hiçbir şey yatırım tavsiyesi değildir."
            },
            "3": {
              "q": "Grafik ekran görüntüsü gönderebilir miyim?",
              "a": "Evet. Sorunla birlikte bir grafik ekran görüntüsü at, koç onu işlem günlüğü verilerinle birlikte okur. İstersen yazmak yerine sorunu sesle de söyleyebilirsin."
            },
            "4": {
              "q": "Hangi dilleri konuşuyor?",
              "a": "İngilizce, Türkçe ve Almanca; uygulamayla aynı diller."
            }
          },
          "rel_prop": "Prop firma takibi →",
          "rel_bt": "Backtest replay →",
          "rel_plans": "Planlar →",
          "rel_ot": "Aşırı işlem nasıl önlenir? →",
          "rel_rev": "Haftalık değerlendirme rutini →",
          "cta_h2": "Neyin işe yaradığını tahmin etmeyi bırak.",
          "cta_p": "Ücretsiz bir Wawe Journal hesabı aç, işlemlerini içe aktar ve ilk sorunu sor.",
          "cta_start": "Ücretsiz başla"
        },
        "aff": {
          "crumb": "Ortaklık programı",
          "h1": "Getirdiğin her trader ile kazan.",
          "lead": "Kitlene Wawe Journal Pro için kendi indirim kodunu ver. Onlar ilk ödemelerinde tasarruf eder, sen de her yeni abone için komisyon kazanırsın; ödeme BTC veya LTC ile yapılır.",
          "apply": "Partner olarak başvur",
          "how_link": "Nasıl çalışır",
          "stat": {
            "rate_v": "Özel",
            "rate": "seninle belirlenen komisyon oranı",
            "disc_v": "Kendi kodun",
            "disc": "kitlene özel indirim",
            "payout": "minimum çekim, BTC veya LTC",
            "review_v": "24–48 sa",
            "review": "başvuru incelemesi"
          },
          "how_h": "Nasıl çalışır",
          "steps": {
            "0": {
              "t": "Uygulamada başvur",
              "d": "Ücretsiz kaydol, Kazançlarım sayfasını aç ve kısa bir başvuru gönder. Her başvuru 24–48 saat içinde elle incelenir."
            },
            "1": {
              "t": "Kodunu paylaş",
              "d": "Onaylanınca kendi referans kodunu alırsın. Kitlen bunu ödeme sırasında kullanır ve ilk Pro ödemesinde indirim kazanır."
            },
            "2": {
              "t": "Kripto ile çek",
              "d": "Her yeni abone bakiyene komisyonunu ekler. $20'dan itibaren BTC veya LTC ile çekim talep edebilirsin."
            }
          },
          "comm_h": "Plana göre komisyon",
          "comm_lead": "Oranlar her partnerle ayrı belirlenir; kitlene ve Wawe Journal'ı nasıl tanıtacağına göre değişir. Her yeni abone için bir kez, kodunla yaptığı ilk satın alma üzerinden kazanırsın.",
          "th": {
            "plan": "Plan",
            "price": "Liste fiyatı",
            "audience": "Kitlen",
            "earn": "Kazancın"
          },
          "row": {
            "monthly": "Pro aylık",
            "yearly": "Pro yıllık",
            "per_month": "/ ay",
            "per_year": "/ yıl",
            "discount": "İlk ödemede indirim",
            "earn_v": "Seninle belirlenir"
          },
          "comm_contact": "Oranını konuşmak ister misin? <a href=\"mailto:support@wawejournal.com?subject=Partner%20commission\">support@wawejournal.com</a> adresine yaz, bize kitleni anlat.",
          "comm_note": "Yenilemelerden komisyon kazanılmaz. Bakiyen, kodların ve çekim taleplerin uygulamadaki Kazançlarım sayfasında.",
          "who_h": "Kimler için",
          "who_lead": "İşlemlerini günlüğe kaydetmekten fayda görecek bir trading kitlesi olan herkes için. Başvuruda Instagram profilin ve kitle büyüklüğün sorulur; 1K takipçiden itibaren.",
          "fits": {
            "0": "Trading eğitmenleri",
            "1": "Instagram, YouTube ve TikTok içerik üreticileri",
            "2": "Telegram ve Discord toplulukları",
            "3": "Prop firm trader'ları",
            "4": "Trading bültenleri"
          },
          "rules_h": "Adil oyun kuralları",
          "rules": {
            "0": "Kendi kendine yönlendirme yok: kendi kodun kendi hesabında kullanılamaz.",
            "1": "Yanıltıcı tanıtım yok. Kâr vaat etme; trading gerçek risk içerir.",
            "2": "İade edilen ve hileli satın almalardan komisyon kazanılmaz; bunlardan kazanılan komisyon geri alınır.",
            "3": "Programı değiştirebilir veya sonlandırabilir, bu kuralları ihlal eden partneri programdan çıkarabiliriz."
          },
          "terms_note": "Tüm koşullar: <a href=\"/terms\">Kullanım Şartları</a>, madde 9 (Ortaklık programı).",
          "faq_h": "Partner soruları",
          "faq": {
            "0": {
              "q": "Başvurmak için Wawe Journal hesabı gerekiyor mu?",
              "a": "Evet. Ücretsiz bir hesap oluştur, sonra uygulamada Kazançlarım sayfasını aç ve kısa başvuruyu gönder: Instagram profilin, kitle büyüklüğün ve Wawe Journal'ı nasıl paylaşmayı planladığına dair bir not. Ödeme veya Pro plan gerekmez."
            },
            "1": {
              "q": "Ne kadar kazanırım?",
              "a": "Komisyon oranı her partnerle ayrı belirlenir; kitlene ve Wawe Journal'ı nasıl tanıtacağına göre değişir. Oranını konuşmak için support@wawejournal.com adresine yaz. Komisyon abonenin ilk satın alımında bir kez kazanılır. Yenilemelerden komisyon kazanılmaz."
            },
            "2": {
              "q": "Kitlem ne kazanır?",
              "a": "Kodun onlara ilk Pro ödemelerinde indirim sağlar. Ödeme sırasında hem kart hem kripto ödemelerle çalışır."
            },
            "3": {
              "q": "Ödemeyi nasıl ve ne zaman alırım?",
              "a": "Bakiyen her yeni abone ile artar. $20'a ulaşınca Kazançlarım sayfasından çekim talep et; talebi inceledikten sonra kaydettiğin cüzdan adresine BTC veya LTC olarak gönderiyoruz."
            },
            "4": {
              "q": "Hangi satın almalar sayılmaz?",
              "a": "İade edilen veya hileli satın almalar, kendi kodunla yapılan satın almalar (kendi kendine yönlendirme) ve yanıltıcı tanıtımdan gelen satışlar. İade edilen satın almanın komisyonu geri alınır."
            },
            "5": {
              "q": "Başvurum onaylanmazsa ne olur?",
              "a": "Sonucu uygulamada görürsün ve bildirim alırsın. 14 gün sonra yeni bir başvuru gönderebilirsin."
            }
          },
          "other_q": "Diğer sorular: <a href=\"mailto:support@wawejournal.com\">support@wawejournal.com</a>",
          "cta_h": "Bizimle ortak olmaya hazır mısın?",
          "cta_p": "Ücretsiz bir hesap oluştur ve başvurunu iki dakikadan kısa sürede gönder."
        }
      },
      lp: {
        "nav": {
          "journal": "Günlük",
          "analytics": "Analiz",
          "backtest": "Backtest",
          "pricing": "Fiyatlandırma",
          "faq": "SSS",
          "coach": "AI Koç",
          "prop": "Prop firmalar",
          "signin": "Giriş yap",
          "start": "Ücretsiz başla",
          "dashboard": "Dashboard",
          "account": "Hesap ayarları"
        },
        "hero": {
          "new": "YENİ",
          "new_text": "Ekran görüntüsünden işlem ekle →",
          "title_h": "Aynı hatayı<br><span class=\"shine\">bir daha asla yapma.</span>",
          "sub": "Wawe Journal; analiz, AI koç, prop firma takibi ve backtest replay içeren ücretsiz bir işlem günlüğü. Hepsi tek bir yerde.",
          "start": "Ücretsiz başla",
          "signin": "Giriş yap",
          "dashboard": "Dashboard'a git"
        },
        "ai": {
          "title_h": "Ekran görüntüsünden işlem ekle. <span class=\"dim\">AI işlem geçmişi ekranını okur, sen kontrol edip kaydedersin.</span>",
          "cta": "Ücretsiz dene",
          "shot": "Ekran görüntün",
          "read": "AI okudu, kontrolünü bekliyor",
          "s1_t": "İşlem geçmişini aç",
          "s1_d": "Telefonda ya da bilgisayarda. Uygulamadaki rehber, platformunda hangi ekranı çekeceğini söyler.",
          "s2_t": "Ekran görüntüsünü yapıştır",
          "s2_d": "AI sembolü, yönü, büyüklüğü, fiyatları ve K/Z’yi aktarır. Dosya dışa aktarman ya da broker hesabını bağlaman gerekmez.",
          "s3_t": "Kontrol et, kaydet",
          "s3_d": "AI bir rakamı yanlış okuyabilir, bu yüzden sen onaylamadan hiçbir şey kaydedilmez. Eksik veya emin olunamayan değerler işaretlenir.",
          "roof_h": "155 platform. <span class=\"shine\">Tek çatı altında.</span>",
          "search": "Borsanı veya brokerını ara",
          "g_crypto": "Kripto borsaları",
          "g_forex": "Forex ve CFD",
          "g_futures": "Vadeli ve prop",
          "g_stocks": "Hisse ve opsiyon",
          "g_turkey": "Türkiye",
          "g_asia": "Asya ve Brezilya",
          "l_ok": "Testlerimizde gerçek ekran görüntüsü doğru okundu",
          "l_rest": "Rehberde var, gerçek ekran görüntüsüyle henüz denenmedi",
          "none": "Henüz listede yok. Kapanan işlemler ekranının görüntüsünü dene ya da CSV dosyası içe aktar.",
          "note": "Her planda var; günlük hakkı AI koçla ortaktır. Wawe görseli saklamaz; okunması için bir AI sağlayıcısına gönderilir, bu yüzden adını ve hesap numaranı kırp."
        },
        "plat": {
          "more": "Tüm entegrasyonları gör →",
          "label": "BROKER VEYA PLATFORMUNDAN İÇE AKTAR",
          "note": "MetaTrader ve cTrader otomatik senkronize olur. Diğerleri için ekstre veya CSV içe aktar ya da ekran görüntüsü ekle.",
          "auto": "OTOMATİK",
          "soon": "OTO SENK YAKINDA"
        },
        "sc": {
          "sub": "Günlük, analiz, stratejiler ve backtest tek uygulamada.",
          "cap_dashboard": "Hesabının tamamı <span class=\"dim\">tek bakışta.</span>",
          "tab_dashboard": "Panel",
          "cap_trades": "Her işlem <span class=\"dim\">kayıtlı ve düzenli.</span>",
          "tab_trades": "İşlemler",
          "cap_strategies": "Hangi strateji <span class=\"dim\">gerçekten kazandırıyor, gör.</span>",
          "tab_strategies": "Stratejiler",
          "cap_calendar": "Ayın, <span class=\"dim\">gün gün.</span>",
          "tab_calendar": "Takvim",
          "cap_backtest": "Piyasayı <span class=\"dim\">mum mum yeniden oynat.</span>",
          "tab_backtest": "Backtest",
          "cap_analytics": "Avantajını <span class=\"dim\">rakamlarla gör.</span>",
          "tab_analytics": "Analiz"
        },
        "j": {
          "ct_more": "cTrader senkronu nasıl çalışır →",
          "title_h": "İşlemlerini günlüğe almanın kolay yolu. <span class=\"dim\">Bir ekstre içe aktar ya da cTrader'ı bağla, gerisi tamam.</span>",
          "cta": "Ücretsiz dene",
          "ct_status": "Bağlı · salt okunur",
          "ct_d": "Kapanan pozisyonlar günlüğüne otomatik düşer. Asla emir açmaz ya da kapatmaz.",
          "sync_t": "İşlemlerin kendi kendine kaydolur.",
          "note_ex": "Retest’i bekledim, 15 dakikalık kapanışta girdim. Fiyatı kovalamadım.",
          "tg1": "Londra açılışı",
          "tg2": "Plana uydum",
          "tg3": "İntikam işlemi",
          "tg4": "Haber sonrası",
          "tg5": "Stopu oynattım",
          "ot_trades": "Bugünkü işlemler",
          "ot_loss": "Günlük zarar",
          "ot_warn": "Günlük işlem limiti aşıldı. Bugünlük yeter.",
          "acc1": "Gerçek hesap",
          "c1_t": "Etiketler ve stratejiler",
          "c1_d": "Her işleme kurulumunu, seansını ve hatalarını etiketle.",
          "c2_t": "Ekran görüntüleri ve notlar",
          "c2_d": "Grafiği ve gerekçeni sonucun yanında tut.",
          "c3_t": "Aşırı işlem uyarıları",
          "c3_d": "Günlük işlem ve zarar limitleri, aştığın anda seni uyarır.",
          "c4_t": "Birden fazla günlük",
          "c4_d": "Canlı, prop ve pratik hesaplarını net şekilde ayır."
        },
        "a": {
          "title_h": "Neyin işe yaradığını anlamak için analiz. <span class=\"dim\">Ve sadece doğru hissettirenleri bırakmak için.</span>",
          "cta": "Tüm metrikleri gör",
          "m1": "Kazanma oranı",
          "m2": "Kâr faktörü",
          "m3": "Getiri oranı",
          "m4": "Ort. kazanç",
          "m5": "Maks. düşüş",
          "m6": "Beklenti",
          "c1_t": "Kümülatif K/Z",
          "c1_d": "Sermaye eğrin; etikete, sembole veya döneme göre filtrelenebilir.",
          "c2_t": "Strateji karşılaştırma",
          "c2_d": "Her kurulumun kazanma oranı ve K/Z eğrileri yan yana.",
          "c3_t": "Gün ve seans dökümü",
          "c3_d": "Sana para kaybettiren saatleri ve günleri bul.",
          "c4_t": "En iyi ve en kötü işlemler",
          "cal_d": "Yeşil ve kırmızı günler, her biri kendi K/Z’siyle."
        },
        "b": {
          "more": "Backtest tekrarı nasıl çalışır →",
          "title_h": "Zamanda geri git, mum mum. <span class=\"dim\">Sentetik veride pratik yap ya da kendi cTrader grafiklerini tekrar oynat.</span>",
          "cta": "Backtest dene",
          "s1_t": "Verini seç",
          "s1_d": "Wawe’nin sentetik verisiyle hemen başla ya da bir önceki güne kadar gerçek mumlar için cTrader’ı bağla.",
          "s2_t": "Tekrar oynat ve işlem yap",
          "s2_d": "Mum mum ilerle ya da 10 katına kadar hızda oynat. Lot, zarar durdur ve kâr al ile simüle al-sat emirleri ver. Hiçbir emir aracı kurumuna gitmez.",
          "s3_t": "Günlüğünde incele",
          "s3_d": "Her işlem bağlı günlüğe kaydedilir. İstatistiklerini ayrı ya da canlı işlemlerle birleşik gör.",
          "bal": "Bakiye",
          "open": "Açık K/Z",
          "saved": "Günlüğüne kaydedildi"
        },
        "c": {
          "more": "AI koçun yapabildiği her şey →",
          "tag": "YENİ · AI KOÇ",
          "title_h": "İşlemlerini tanıyan bir AI koç. <span class=\"dim\">Sadece piyasayı değil.</span>",
          "d": "Trading’in hakkında ne istersen sor. Koç cevabını kendi günlüğünden verir: işlemlerin, stratejilerin, notların, prop challenge’ların ve backtest’lerin. Yaz, sesli sor ya da bir grafik görüntüsü ekle.",
          "pick": "SENİ NE ZORLUYORSA ONA GÖRE KOÇUNU SEÇ",
          "kai": "Genel",
          "mira": "Psikoloji",
          "rex": "Aşırı işlem",
          "atlas": "Disiplin",
          "nova": "Risk",
          "cta": "Koçunla tanış",
          "role": "AI Koç",
          "kai_q": "Bu ay nasıl geçti?",
          "kai_a": "42 işlemde net <span class=\"nw\">+$1.860</span>, kazanma oranı %57. Ayı salı–perşembe taşıyor; cumalar sana <span class=\"nw\">−$610</span> kaybettirdi.",
          "kai_b1": "Salı–Perşembe · kazanma oranı",
          "kai_b2": "Cuma · kazanma oranı",
          "kai_a2": "İki hafta cuma günleri işlem açma, sonra karşılaştıralım.",
          "kai_at": "Kai: bugün normalden fazla işlem",
          "kai_ad": "Bugün 9 işlem yaptın, normalde günde 4. Geç saatteki işlemler genelde daha kötü sonuçlanıyor.",
          "mira_q": "Hangi duygular bana para kaybettiriyor?",
          "mira_a": "FOMO. Notunda “FOMO” geçen 14 işlemin toplamda <span class=\"nw\">−$980</span> kaybettirdi; sakin işlemlerin ise kârda.",
          "mira_b1": "Sakin işlemler · kazanma oranı",
          "mira_b2": "“FOMO” işlemleri · kazanma oranı",
          "mira_a2": "Bir fırsatı kaçırıyormuş gibi hissettiğinde, girmeden önce nedenini tek satır yaz. Bu işlemlerin çoğu o satırı geçemez.",
          "mira_at": "Mira: kayıptan sonra lot büyüttün",
          "mira_ad": "Son işlemin normal lotunun 2,5 katı ve bir kayıptan hemen sonra geldi. Kaybı geri alma isteği en pahalı hatadır.",
          "rex_q": "Günüm ne zaman kötü gitmeye başlıyor?",
          "rex_a": "Günün <b>4. işleminden</b> itibaren. Son 30 günde ilk 3 işleminin %64’ü kazandı ve <span class=\"nw\">+$2.180</span> getirdi. 4. işlemden sonra oran %31’e düşüyor ve bu işlemler sana <span class=\"nw\">−$1.240</span> kaybettirdi.",
          "rex_b1": "1–3. işlemler · kazanma oranı",
          "rex_b2": "4. işlem ve sonrası · kazanma oranı",
          "rex_a2": "Planına günde en fazla 3 işlem yaz. Sınırı geçtiğin anda seni uyarırım.",
          "rex_at": "Rex: günlük işlem sınırın aşıldı",
          "rex_ad": "Bugün 4 işlem yaptın, planındaki sınır 3. Bugünü burada kapatmayı düşün.",
          "atlas_q": "Planıma uyuyor muyum?",
          "atlas_a": "Son 7 günde işlemlerinin %84’ü planına uydu. En çok çiğnediğin kural stop: stopsuz 6 işlem <span class=\"nw\">−$1.120</span> kaybettirdi.",
          "atlas_b1": "Plana uygun · kazanma oranı",
          "atlas_b2": "Plan dışı · kazanma oranı",
          "atlas_a2": "Stopu işleme girmeden önce koy, sonra değil. Stopsuz her işlemi işaretlerim.",
          "atlas_at": "Atlas: stopsuz işlem",
          "atlas_ad": "FTMO 100K: son işlem stop olmadan açıldı. Planında her işlemde stop zorunlu.",
          "nova_q": "Challenge’ımda ne kadar alan kaldı?",
          "nova_a": "Fazla değil. Maksimum zarar sınırının %72’sini kullandın ve son iki kaybın stopu geçti (<span class=\"nw\">−2,4R</span> ve <span class=\"nw\">−1,9R</span>).",
          "nova_b1": "Günlük zarar sınırı · kullanılan",
          "nova_b2": "Maksimum zarar sınırı · kullanılan",
          "nova_a2": "Sınırın yarısının altına inene kadar işlem başına %0,5 risk al.",
          "nova_at": "Nova: maksimum zarar sınırı yakın",
          "nova_ad": "FTMO 100K: maksimum zarar sınırına $2.800 kaldı (yaklaşık 4 ortalama kayıp). İşlem başına riski yarıya indir.",
          "c1_t": "Cevaplar senin rakamlarından",
          "c1_d": "Saate göre kazanma oranı, stopsuz işlemlerin maliyeti, hangi stratejiyi bırakman gerektiği. Genel tavsiye değil, tablo ve grafikle.",
          "c2_t": "Canlı uyarılar",
          "c2_d": "Seri kayıp, kayıptan sonra lot büyütme, yaklaşan prop limiti: koç seni işlemin hemen ardından uyarır.",
          "c3_t": "İşlem planın",
          "c3_d": "Kendi kurallarını yaz. Her işlem bunlara göre puanlanır, çiğnenen kural işaretlenir.",
          "c4_t": "Haftalık değerlendirme",
          "c4_d": "Her hafta: ne işe yaradı, ne kaybettirdi ve sıradaki hafta için tek bir hedef.",
          "note": "Her planda var: Başlangıç’ta günde birkaç mesaj, Pro’da daha fazlası. AI cevapları hatalı olabilir ve yatırım tavsiyesi değildir."
        },
        "p": {
          "more": "Prop firma takibi nasıl çalışır →",
          "title_h": "Challenge’ı geç. <span class=\"dim\">Her prop firma kuralını gerçek zamanlı izle.</span>",
          "d": "Günlük zarar, maksimum düşüş ve kâr hedefi, firmanın kural setine göre takip edilir. Aşırı işlem uyarıları kötü gidişi başlamadan durdurur.",
          "example": "örnek",
          "r1": "Günlük zarar limiti",
          "r2": "Maksimum düşüş",
          "r3": "Kâr hedefi",
          "warn": "Maksimum düşüş limitin %76’sında. %2,4 kaldı."
        },
        "w": {
          "title": "Trader’lar neden günlük tutar ve backtest yapar",
          "c1_t": "Hafıza yalan söyler, veri söylemez",
          "c1_d": "Günlük, iyi hissettirenleri değil, gerçekten kazandıran kurulumları gösterir.",
          "c2_t": "Pratik, zarardan ucuzdur",
          "c2_d": "Backtest replay, para riske etmeden önce bir kurulumu yüz kez prova etmeni sağlar.",
          "c3_t": "Kurallar fonlu hesapları korur",
          "c3_d": "Düşüşü ve günlük zararı takip etmek, kötü bir günün challenge’ı bitirmesini engeller.",
          "priv_tag": "VERİN, KURALLARIN",
          "priv_t": "Trading verin sana ait kalır.",
          "priv_d": "Verilerini asla satmayız ve reklam için paylaşmayız. Wawe bir broker değildir ve hesaplarında asla işlem yapmaz. İşlemlerin yalnızca Wawe’yi çalıştırdığımız güvenli altyapıda saklanır. İsteğe bağlı AI özellikleri (koç ve ekran görüntüsü okuma) yalnızca sen kullandığında bir AI sağlayıcısına veri gönderir.",
          "priv_btn": "Gizlilik politikası"
        },
        "pr": {
          "more": "Planları ayrıntılı karşılaştır →",
          "title_h": "Adil fiyatlandırma. <span class=\"dim\">Backtest, prop takibi, cTrader senkronizasyonu ve AI koç her planda.</span>",
          "monthly": "Aylık",
          "yearly": "Yıllık · %31 tasarruf",
          "free_name": "BAŞLANGIÇ",
          "free_d": "Günlük tutmaya başlamak için gereken her şey.",
          "f1": "Sınırsız işlem kaydı ve takvim",
          "f2": "CSV ve broker içe aktarma",
          "f3": "Temel analizler",
          "f4": "1 backtest hesabı",
          "f5": "1 prop firma kural takipçisi",
          "f6": "cTrader ve MetaTrader otomatik senkron",
          "f7": "Günlük mesaj hakkıyla AI koç",
          "free_btn": "Ücretsiz başla",
          "pro_name": "PRO",
          "badge": "En popüler",
          "per_m": " / ay",
          "per_y": " / yıl",
          "note_m": "Birden fazla hesap ve strateji yöneten trader’lar için.",
          "note_y": "Ayda yaklaşık $8,25; aylık ödemeye göre %31 daha az.",
          "p1": "Başlangıç’taki her şey",
          "p2": "10’a kadar backtest hesabı",
          "p3": "10’a kadar prop firma kural takipçisi",
          "p4": "Strateji karşılaştırma ve gelişmiş analizler",
          "p5": "Aşırı işlem ve günlük zarar uyarıları",
          "p6": "Özelleştirilebilir panel grafikleri",
          "p7": "AI koça her gün daha fazla mesaj",
          "pro_btn": "Pro’ya geç"
        },
        "f": {
          "title": "Sıkça sorulan sorular",
          "q1": "Wawe Journal ücretsiz mi?",
          "a1": "Evet. Ücretsiz Başlangıç planı, yeni ve orta seviye trader’ların işlemlerini kaydetmesi ve incelemesi için gereken her şeyi kapsar. Daha derine inmeye hazır olduğunda Pro, daha fazla backtest ve prop firma hesabı ile gelişmiş analizler ekler.",
          "q2": "Backtest verisi nereden geliyor?",
          "a2": "İki seçeneğin var. Wawe’nin kendi sentetik veri seti hemen pratik yapmaya başlamanı sağlar. Gerçek piyasa verisi istersen cTrader brokerını bağla ve bir önceki güne kadar güncel gerçek mumlarla pratik yap (1 gün gecikmeli).",
          "q3": "Backtest işlemleri gerçek istatistiklerimi etkiler mi?",
          "a3": "Sadece sen istersen. Backtest işlemleri bağladığın günlüğe kaydedilir ve nasıl görüntüleyeceğine sen karar verirsin: kendi istatistikleri olan ayrı bir günlük olarak ya da canlı işlemlerinle birleşik.",
          "q4": "Wawe hesabımda işlem yapabilir mi?",
          "a4": "Hayır. Wawe bir broker değildir, bu yüzden gerçek hesaplarında asla işlem açmaz. Wawe’de verdiğin tek emirler backtest pratik hesaplarındaki simüle emirlerdir. Geçmişini içe aktarmak için gerçek broker hesaplarını bağla, en son işlemlerini saniyeler içinde çekmek için Senkronize et’i kullan.",
          "q5": "Hangi broker ve platformlar destekleniyor?",
          "a5": "Otomatik senkronizasyon bugün cTrader, MetaTrader 5 ve MetaTrader 4 için aktif.\nAyrıca TradingView, Binance, Bybit, Interactive Brokers, XTB, OANDA veya herhangi bir CSV/Excel dosyasından ekstre içe aktarabilir ya da platformunun ekran görüntüsünden işlem ekleyebilirsin.\nNinjaTrader ve daha fazlası için otomatik senkronizasyon yolda. Her entegrasyonu ancak hatasız olduğunda ekleriz, çünkü trading’de yanlış rakama yer yoktur.",
          "q6": "Verilerim gizli mi?",
          "a6": "Evet. Verilerini asla satmayız ve reklam için paylaşmayız. İşlemlerin, broker bağlantıların ve hesap verilerin yalnızca Wawe’yi çalıştırdığımız güvenli altyapı sağlayıcılarında saklanır. İstisnalar isteğe bağlı AI özellikleri, yani koç ve ekran görüntüsü okuma; onlar da yalnızca sen kullandığında (sonraki iki soruya bak).",
          "a6_link": "Gizlilik politikamızı oku →",
          "q7": "AI koç neyi görüyor, verilerim nereye gidiyor?",
          "a7": "Bir mesaj gönderdiğinde koç sorunu ve günlüğünün bir özetini kullanır: istatistikler, stratejiler, notlarıyla birlikte son ve en büyük işlemlerin, prop challenge’ların ve backtest’lerin. E-postan, adın, ödeme bilgilerin ve broker anahtarların asla kullanılmaz. Notlarına ve sohbetlerine kişisel bilgi yazma. Koç isteğe bağlıdır: kullanmazsan hiçbir verin ona gitmez. Cevapları hatalı olabilir ve yatırım tavsiyesi değildir.",
          "a7_link": "AI koç verilerini nasıl kullanıyor →",
          "q9": "Eklediğim ekran görüntüsüne ne oluyor?",
          "a9": "İçindeki işlemleri okumak için Google’ın Gemini modeline, Gemini yoğunsa OpenRouter’daki bir modele gönderilir. Wawe görseli saklamaz. Bu sağlayıcılar aldıkları içeriği hizmetlerini geliştirmek için kullanabilir; bu yüzden adını, hesap numaranı ve paylaşmak istemediğin diğer bilgileri kırp. AI bir rakamı yanlış okuyabileceği için her değeri kaydetmeden önce sen kontrol edersin.",
          "q8": "Wawe Journal mı, Wave Journal mı?",
          "a8": "Doğrusu Wawe Journal: w ile yazılır, “wave” (dalga) gibi okunur. İsim, piyasadaki dalgalara bir göndermedir. Bizi her zaman wawejournal.com adresinde bulursun; benzer isimli diğer ürünlerle bir bağlantımız yok."
        },
        "cta": {
          "title_h": "<span class=\"shine\">Kaderini yeniden yaz.</span><br><span class=\"soft\">Günlüğünü şimdi oluştur.</span>",
          "btn": "Ücretsiz başla →",
          "note": "Starter planı süresiz ücretsiz. Kart gerekmez."
        },
        "ft": {
          "resources": "KAYNAKLAR",
          "integrations": "Entegrasyonlar",
          "tools": "Ücretsiz araçlar",
          "blog": "Blog",
          "glossary": "Trading sözlüğü",
          "ctj": "cTrader günlüğü",
          "mt5j": "MT5 günlüğü",
          "tpl": "Günlük şablonu (EN)",
          "disclaimer": "Risk açıklaması",
          "backtesting": "Backtest",
          "prop": "Prop firma takibi",
          "desc_h": "Trading günlüğü, analiz, AI koç ve backtest replay.",
          "product": "ÜRÜN",
          "company": "ŞİRKET",
          "social": "SOSYAL",
          "about": "Hakkımızda",
          "affiliate": "Partner programı",
          "privacy": "Gizlilik",
          "terms": "Şartlar",
          "contact": "İletişim",
          "support": "Destek",
          "tm": "MetaTrader, cTrader, TradingView, FTMO ve diğer aracı kurum, platform ve prop firma adları ilgili sahiplerinin ticari markalarıdır. Wawe Journal bu şirketlerle bağlantılı değildir ve onlar tarafından desteklenmez.",
          "risk_h": "<strong>Risk bildirimi:</strong> Forex, vadeli işlem, hisse senedi ve kripto ticareti önemli risk içerir ve herkes için uygun değildir. Sermayenin bir kısmını veya tamamını kaybedebilirsin. Geçmiş ve backtest performansı gelecekteki sonuçları garanti etmez. Wawe Journal yatırım tavsiyesi vermez.",
          "legal_lead_h": "<strong>Risk Bildirimi:</strong> Forex, vadeli işlemler, hisse senetleri, kripto varlıklar ve diğer finansal araçlarla işlem yapmak önemli ölçüde finansal risk içerir ve herkes için uygun olmayabilir. Yatırdığın sermayenin bir kısmını veya tamamını kaybedebilirsin. Geçmiş performans gelecekteki sonuçların göstergesi değildir.",
          "legal_more": "Risk Bildirimi ve Sorumluluk Reddi (tam metin, İngilizce) →"
        }
      },
      nav: { login: 'Giriş', register: 'Kayıt Ol →', strategies: 'Stratejiler', pricing: 'Fiyatlandırma', home: 'Anasayfa' },
      hero: {
        beta: 'BETA',
        title: 'Hangi işlemlerin işe yaradığını tahmin etmeyi bırak.',
        destiny: 'Kaderini yeniden yaz.',
        subtitle: 'Her işlemi kaydet, gerçek avantajını gör ve sadece iyi hissettiren stratejileri bırak. Verin senin, disiplinin senin.',
        start_free: 'Ücretsiz Başla →',
        login: 'Giriş',
        note: 'Standartların üzerinde analiz yapın.',
        win_rate: 'KAZANMA ORANI',
        total_pnl: 'TOPLAM K/Z',
        current_price: 'XAUUSD'
      },
      stats: { total_users: 'Toplam Kullanıcı', total_trades: 'Kaydedilen İşlem', today_users: 'Bugün Yeni', today_trades: 'Bugün İşlem' },
      platforms: {
        label: 'DESTEKLENEN PLATFORMLAR & BROKERLAR',
        sub: 'Kayıpsız tek tıkla aktarım · Otomatik komisyon ve swap hesaplama'
      },
      refs: { tag: 'Güvenenler', title: 'Güvendiğimiz <em>İsimler</em>', desc: 'Birlikte çalıştığımız deneyimli traderlar ve içerik üreticileri.', empty: 'Henüz referans eklenmemiş.', error: 'Referanslar yüklenemedi.' },
      dash: {
        tag: '01 — Trading Journal Dashboard',
        title: 'Tüm performans avantajın tek ve net ekranda.',
        desc: 'Kümülatif P&L eğrisi, kazanma oranı, kâr faktörü, günlük dağılım ve en iyi/kötü işlem analizleri — hepsi anlık takip edilir.'
      },
      strategy: {
        tag: '02 — Strateji Analitiği',
        title: 'Hangi stratejinin gerçekten para kazandırdığını gör.',
        desc: 'Her işlemi ICT, SMT veya Breakout gibi etiketle. Kazanma oranı, P&L eğrisi ve hacmi yan yana kıyasla.',
        trades: 'İşlem',
        win_rate: 'Win Rate',
        pnl: 'K/Z',
        no_desc: 'Açıklama Yok'
      },
      bt: {
        title: 'Gerçek paranı riske atmadan önce avantajını test et.',
        desc: 'Kurulumlarını geçmiş veride tekrar oynat; bir stratejinin işlem işlem nasıl performans göstereceğini gör.'
      },
      ot: {
        tag: '03 — Over-Trade & Risk Koruması',
        title: 'Duygusal işlemleri durdur. Sermayeni koru.',
        desc: 'Günlük işlem limitini veya maksimum zarar sınırını aştığın an anında görsel bildirimler ve sayaçlar devreye girer.',
        notif_title: 'Bildirimler',
        new_count: '3 yeni',
        mark_read: 'Okundu Olarak İşaretle',
        tab_all: 'Tümü',
        tab_unread: 'Okunmamış',
        tab_risk: 'Risk & Limitler',
        tab_system: 'Sistem',
        crit_risk: 'KRİTİK RİSK',
        risk_warn: 'RİSK UYARISI',
        warn_title: 'Risk Uyarısı',
        msg_daily_trades: 'Bugün 12 işlem yaptın. Günlük maksimum limitin 5!',
        msg_warn_trades: 'Bugün 4 işlem yaptın. Günlük maksimum limitin 5!',
        msg_daily_loss: 'Bugün $1.420 kaybettin. Günlük zarar limitin $1.000!',
        msg_weekly_trades: 'Bu hafta 24 işlem yaptın. Haftalık limitin 20!',
        daily_trades: 'Günlük İşlem',
        daily_loss: 'Günlük Zarar',
        limit_exceeded: 'LİMİT AŞILDI',
        limit_approaching: 'LİMİTE YAKLAŞILDI',
        just_now: 'Az önce',
        time_12m: '12 dk önce',
        settings: 'Overtrade & Risk Ayarları'
      },
      cal: {
        tag: '04 — Takvim & İstikrar',
        title: 'Disiplin bir ruh hali değil, bir kalıp olarak görünür.',
        desc: 'Tüm aya bakış — kazanç günleri, kayıp günleri, net K/Z ve işlem istikrarı.',
        mon: 'Pzt', tue: 'Sal', wed: 'Çar', thu: 'Per', fri: 'Cum', sat: 'Cmt', sun: 'Paz'
      },
      cmp: {
        tag: 'Karşılaştırma', title: 'Wawe Journal nasıl karşılaştırılıyor',
        desc: '2026 itibarıyla kamuya açık fiyat ve özellik bilgileri — sağlayıcılar bunları değiştirir.',
        foot: "Kaynak: sağlayıcıların kamuya açık fiyatlandırma sayfaları, 2026.",
        rows: {
          trades: 'İşlem sınırı', strategies: 'Strateji ekleme', charts: 'Gelişmiş grafikler',
          ai: 'AI destekli analiz', chat: 'AI sohbet asistanı',
          unlimited: 'Sınırsız', yes: 'Var', no: 'Yok', coming: 'Var (Yakında)',
          partial: 'Kısmi', limited: 'Sınırlı · 5 mesaj/gün', pro_only: 'Sadece Pro planı'
        },
        us: { name: 'Wawe Journal', sub: 'Pro' },
        tz: { name: 'TradeZella', sub: 'Essential' },
        ew: { name: 'Edgewonk', sub: 'Tek plan' },
        ts: { name: 'TraderSync', sub: 'Pro' }
      },
      features: {
        tag: 'Özellikler & Ekosistem',
        title: 'Tek bir <em>ekosistem</em>, sınırsız performans.',
        desc: 'Tüm prop firmaları, brokerlar ve gelişmiş analiz araçları tek bir sezgisel merkezde birleşti.',
        orbit_badge: 'Desteklenen Prop Firmaları & Broker Ekosistemi',
        tag_ftmo: '2-Step & Instant • Max DD %10',
        tag_fundednext: 'Stellar & Express • Bakiye Koruma',
        tag_topstep: 'Futures Engine • Trailing DD',
        tag_fundingpips: 'Evaluation & Master • %5 Günlük',
        tag_the5ers: 'Hyper Growth • Statik Drawdown',
        tag_e8: 'E8 Track • Dinamik Drawdown',
        tag_apex: 'Rithmic & Tradovate • Hızlı Eşleme',
        tag_alpha: 'Raw Spreads • Ücretsiz Tekrar',
        synapse_live: 'CANLI SENKRONİZASYON AKTİF',
        f_csv_title: 'Akıllı CSV & Broker Ekleme',
        f_csv_desc: 'MetaTrader 4/5, cTrader, TradingView, Bybit, Binance veya Excel dosyanızı sürükleyin; semboller, yön ve komisyonlar saniyeler içinde otomatik algılansın.',
        f_prop_title: 'Prop Firm Simülasyonu',
        f_prop_desc: 'FTMO, FundedNext, Topstep gibi fon şirketlerinin günlük zarar ve maksimum drawdown kurallarını canlı simüle edin; ihlal riski olmadan fon kazanın.',
        f_chart_title: 'Gelişmiş Grafikler',
        f_chart_desc: 'Kümülatif K/Z eğrileri, Sharpe oranı, kâr faktörü, gün ve seans bazlı derin matematiksel analizlerle gerçek performansınızı görün.',
        f_design_title: 'Sezgisel Tasarım ve Özelleştirme',
        f_design_desc: 'Karanlık ve aydınlık tema seçenekleri, esnek panel görünümleri ve dikkatinizi dağıtmayan akıcı kullanıcı deneyimiyle tam kontrol sizde.',
        f_privacy_title: 'Gizlilik Odaklı',
        f_privacy_desc: 'İşlem stratejileriniz ve verileriniz tamamen size özeldir. Üçüncü taraflarla asla paylaşılmaz; şifrelenmiş güvenli altyapı.'
      },
      plans: {
        tag: '💎 Fiyatlandırma',
        title: '<em>Herkes</em> İçin Bir Plan',
        desc: 'Yeni başlıyor ol ya da profesyonel bir trader — sana uyan planı seç.',
        free_tag: 'ücretsiz',
        free_name: 'Starter',
        free_period: ' / ay',
        free_desc: 'Temel özelliklerle başla.',
        free_f1: 'Trade kaydetme',
        free_f2: 'Takvim görünümü',
        free_f3: 'CSV / PDF import',
        free_f4: 'Temel grafikler',
        free_f5: 'Sınırlı AI analizi',
        free_btn: 'Ücretsiz Başla',
        monthly_tag: 'en çok tercih edilen',
        monthly_name: 'Pro Aylık',
        monthly_period: ' / ay',
        monthly_desc: 'Tüm özellikleri aç.',
        monthly_f1: 'Bütün özellikler',
        monthly_f2: 'Gelişmiş özelleştirilebilir grafikler',
        monthly_f3: 'Tema ayarları',
        monthly_f4: 'Over trade bildirimleri',
        monthly_f5: 'Gelişmiş strateji analizleri',
        monthly_f6: 'AI ile analiz etme / Wawe AI chat bot',
        monthly_f7: 'Wawe journalı özelleştirme',
        monthly_f8: 'Yer değiştirebilir grafikler',
        monthly_btn: 'Pro Ol',
        yearly_tag: 'en avantajlı',
        yearly_name: 'Pro Yıllık',
        yearly_period: ' / yıl',
        yearly_desc: 'Yıllık %31 tasarruf et.',
        yearly_f1: 'Tüm Pro özellikler',
        yearly_f2: 'Aylığa göre %31 daha az',
        yearly_btn: 'Yıllık Satın Al'
      },
      cta: {
        title: 'HAZIR MISIN?',
        desc: 'Bir trading günlüğü tutmak, kârlı traderların ortak alışkanlığıdır. Bugün başla ve farkı hisset.',
        button: 'Ücretsiz Hesap Oluştur →'
      },
      common: {
        back_home: '← Ana Sayfaya Dön'
      },
      notfound: {
        pill: '404',
        title: 'Sayfa bulunamadı',
        desc: 'Aradığın sayfa yok ya da taşınmış. Adresi kontrol et veya aşağıdaki bağlantılardan birinden devam et.',
        contact: 'Destekle iletişime geç'
      },
      maintenance: {
        pill: 'Bakım',
        title: 'Birazdan döneceğiz',
        desc: 'Wawe Journal güncelleniyor. İşlemlerin ve verilerin güvende. Birkaç dakika sonra tekrar dene.',
        retry: 'Tekrar dene'
      },
      about: {
        title: 'Biz Kimiz?',
        founder_title: 'Wawe Journal',
        founder_desc: 'Wawe Journal (WaweJournal), finansal piyasalara ve yazılıma tutkuyla bağlı bir geliştirici tarafından; işlemleri tek yerde kaydetmek, incelemek ve pratik yapmak için kuruldu.',
        mission_title: 'Misyonumuz',
        mission_desc: 'Trader\'ların işlemlerini daha bilinçli bir şekilde takip etmelerini sağlamak, karar alma süreçlerini veriyle desteklemek ve finansal okuryazarlığı artırmak.',
        vision_title: 'Vizyonumuz',
        vision_desc: 'Dünyanın en güvenilir ve kullanışlı trading journal platformu olmak, trader\'ların gelişimine katkıda bulunmak.',
        values_title: 'Değerlerimiz',
        val_sec_title: 'Güvenlik:',
        val_sec_desc: 'Kullanıcı verilerinin gizliliği ve güvenliği en öncelikli konumuzdur.',
        val_trans_title: 'Şeffaflık:',
        val_trans_desc: 'Verilerinin nasıl kullanıldığını her zaman açıkça belirtiriz.',
        val_sim_title: 'Sadelik:',
        val_sim_desc: 'Karmaşık özellikler yerine işe yarayan, sade arayüzler tasarlarız.',
        val_inno_title: 'Yenilikçilik:',
        val_inno_desc: 'Teknolojinin en güncel araçlarını kullanarak sürekli gelişiriz.',
        team_title: 'Ekibimiz',
        team_desc: 'Samimi olmak gerekirse bir ekibim yok, bu projeyi tek başıma kurdum. Nasıl sonuçlanacağını bilmiyorum ama denemekten asla sıkılmam.',
        why_title: 'Neden "Wawe"?',
        why_desc: '"Wawe", "wave" (dalga) gibi okunur ama w ile yazılır; bu kelimenin bize özel yazımıdır. Piyasalardaki dalgalanmaları, trader\'ların iniş çıkışlarını ve sürekli hareket halindeki finans dünyasını temsil eder. Her dalga yeni bir fırsattır.'
      },
      contact: {
        title: 'İletişim',
        get_in_touch: 'Bize Ulaşın',
        email_label: 'E-posta',
        address_label: 'Adres',
        address: 'İstanbul, Türkiye',
        hours_label: 'Çalışma Saatleri',
        hours_weekdays: 'Hafta içi: 09:00 - 18:00',
        hours_weekend: 'Hafta sonu: Kapalı',
        social_media: 'Sosyal Medya',
        location_title: 'Konum',
        support_title: 'Destek Talepleri',
        support_desc: 'Teknik destek, hesap sorunları veya önerilerin için bize e-posta gönderebilirsin. En kısa sürede dönüş yapacağız.',
        support_reply: 'Ortalama yanıt süresi: 24 saat (hafta içi)',
        help_center: 'Yardım merkezi →'
      },
      footer: {
        desc: 'Profesyonel traderlar için tasarlanmış modern bir trading günlüğü.',
        links: 'Bağlantılar', corporate: 'Kurumsal', contact: 'İletişim', contact_title: 'İletişim',
        about: 'Hakkımızda', privacy: 'Gizlilik', terms: 'Şartlar', home: 'Ana Sayfa',
        copy: '© 2026 Wawe Journal. Tüm hakları saklıdır.',
        rights: 'Tüm hakları saklıdır.',
        credit: 'Wawe Journal'
      }
    },

    de: {
      // Pazarlama sayfaları (/pricing, /prop-firm-tracker, /backtesting, /ai-trading-coach, /affiliate): scripts/localize.mjs
      pg: {
        "tools": {
          "crumb": "Trading-Tools",
          "h1": "Kostenlose Trading-Rechner",
          "lead": "Berechne deine Positionsgröße, sieh, was dein Risiko mit deinem Konto macht, und prüfe die Regeln deiner Prop-Firm. Jeder Rechner läuft in deinem Browser – ohne Anmeldung, es wird nichts gespeichert.",
          "items": {
            "0": {
              "name": "Positionsgrößenrechner",
              "desc": "Berechne deine Lotgröße für Forex-Paare und Gold aus Kontostand, Risiko pro Trade und Stop Loss. Abgerundet, damit dein echtes Risiko unter deinem Limit bleibt – plus Gewinn und CRV am Take Profit.",
              "cta": "Positionsgrößenrechner öffnen →"
            },
            "1": {
              "name": "Risk-of-Ruin-Rechner",
              "desc": "Sieh, wie wahrscheinlich eine Verlustserie dein Konto bis an ein Drawdown-Limit bringt – anhand von Trefferquote, CRV und Risiko pro Trade. 10.000 simulierte Konten, dazu der tiefste Drawdown und die längste Verlustserie, mit denen du rechnen musst.",
              "cta": "Risk-of-Ruin-Rechner öffnen →"
            },
            "2": {
              "name": "Prop-Firm-Drawdown-Rechner",
              "desc": "Sieh dein tägliches Verlustlimit, dein statisches oder trailing Max-Drawdown-Level und wie viel du heute noch verlieren darfst. Voreinstellungen für FTMO, FundedNext und FundingPips oder eigene Regeln.",
              "cta": "Drawdown-Rechner öffnen →"
            },
            "3": {
              "name": "Rechner für die Bestehensquote der Challenge",
              "desc": "Gib Trefferquote, durchschnittlichen Gewinn und Verlust, Risiko und Trades pro Tag ein. Eine Monte-Carlo-Simulation schätzt, wie oft du bestehst und ob das Tagesverlustlimit oder der Max Drawdown die Challenge beendet.",
              "cta": "Bestehensquote berechnen →"
            },
            "4": {
              "name": "Trading-Journal-Vorlage",
              "desc": "Ein kostenloses Journal für Excel und Google Sheets: eine Zeile pro Trade, und Formeln liefern Trefferquote, Profit Factor, Erwartungswert, Max Drawdown, R-Multiples und Ergebnisse pro Setup. Lässt sich unverändert in Wawe Journal importieren.",
              "cta": "Vorlage herunterladen →"
            },
            "5": {
              "name": "Hebelrechner und Margin-Rechner",
              "desc": "Sieh, wie viel Margin ein Forex- oder Gold-Trade bei deinem Hebel braucht, welchen effektiven Hebel du wirklich fährst, deine freie Margin und wie viele Pips gegen dich bis zum Margin Call und Stop-out bleiben.",
              "cta": "Hebelrechner öffnen →"
            },
            "6": {
              "name": "Konsistenzregel-Rechner",
              "desc": "Prüfe, ob dein bester Tag die Konsistenzregel deiner Prop Firm zwischen 15 % und 50 % bricht. Sieh, wie viel Gewinn zum Ausgleich fehlt und wie groß dein nächster Tag sein darf.",
              "cta": "Konsistenzregel-Rechner öffnen →"
            },
            "7": {
              "name": "Pipwert-Rechner",
              "desc": "Sieh, was ein Pip bei Forex-Paaren, Gold und Silber wert ist, pro Standard-, Mini- und Mikrolot und für deine Lotgröße, und berechne Gewinn oder Verlust eines Trades in USD aus Einstieg und Ausstieg.",
              "cta": "Pipwert-Rechner öffnen →"
            },
            "8": {
              "name": "Drawdown-Recovery-Rechner",
              "desc": "Sieh, welchen Gewinn du nach einem Drawdown bis zum Break-even brauchst und wie viele Gewinntrades in Folge das bei deinem Risiko und CRV sind, mit einer Tabelle von 5 % bis 90 %.",
              "cta": "Drawdown-Recovery-Rechner öffnen →"
            },
            "9": {
              "name": "Zinseszinsrechner",
              "desc": "Lass einen Startbetrag mit täglicher, wöchentlicher, monatlicher oder jährlicher Rendite wachsen, optional mit Einzahlungen oder Entnahmen. Sieh Endstand, Gesamtgewinn und eine Tabelle pro Periode oder Jahr.",
              "cta": "Zinseszinsrechner öffnen →"
            }
          },
          "note": "Schätzungen zur Planung, keine Anlageberatung. Die Prop-Firm-Rechner nutzen dieselbe Regel-Engine wie der Prop-Tracker von Wawe Journal. Firmennamen sind Marken ihrer jeweiligen Inhaber. Wawe Journal ist weder mit ihnen verbunden noch von ihnen unterstützt. Regeln ändern sich; prüf die Zahlen bei deiner Firm nach.",
          "rel": {
            "tracker": "Prop-Firm-Regel-Tracker →",
            "pricing": "Pläne und Preise →"
          },
          "cta_h": "Jetzt den Ernstfall tracken.",
          "cta_p": "Erfasse oder synchronisiere deine Trades, und Wawe Journal prüft jede Prop-Firm-Regel für dich – mit der Bestehenswahrscheinlichkeit aus deinen eigenen Ergebnissen.",
          "cta_btn": "Kostenlos starten"
        },
        "ps": {
          "crumb": "Positionsgrößenrechner",
          "h1": "Positionsgrößenrechner",
          "lead": "Gib deinen Kontostand ein, wie viel du riskieren willst und wo dein Stop liegt. Du bekommst die Lotgröße, mit der du am Stop genau diesen Betrag verlierst – für Forex-Paare und Gold.",
          "app_name": "Positionsgrößenrechner",
          "app_desc": "Kostenloser Positionsgrößenrechner für Forex und Gold: Lotgröße aus Kontostand, Risiko pro Trade und Stop Loss berechnen, abgerundet, damit dein echtes Risiko unter dem Limit bleibt.",
          "form": {
            "h": "Dein Trade",
            "acct": "Konto (USD)",
            "balance": "Kontostand",
            "risk_mode": "Risiko pro Trade",
            "opt_pct": "% vom Kontostand",
            "opt_usd": "Fester $-Betrag",
            "risk": "Risiko (%)",
            "instr_legend": "Instrument und Stop",
            "instr": "Handelsinstrument",
            "rate": "Wechselkurs",
            "rate_hint": "Beispielkurs. Gib den aktuellen Kurs ein, um den exakten Pip-Wert zu erhalten.",
            "custom": "Wert einer Bewegung um 1 Punkt für 1 Lot ($)",
            "custom_hint": "Du findest ihn in der Kontraktspezifikation deiner Plattform (Tick-Wert ÷ Tick-Größe).",
            "stop": "Stop Loss (Pips)",
            "tp": "Take Profit (Pips, optional)",
            "unit_hint": "1 Pip = 0,0001 bei den meisten Paaren und 0,01 bei JPY-Paaren."
          },
          "sym": {
            "gold": "XAU/USD (Gold, 100 oz)",
            "silver": "XAG/USD (Silber, 5.000 oz)",
            "custom": "Sonstiges (Wert pro Punkt eingeben)"
          },
          "out": {
            "kpi": "Positionsgröße",
            "sub": "Gib deine Zahlen ein, um die Lotgröße zu sehen.",
            "risk_h": "Risiko am Stop",
            "target": "Dein eingegebenes Risiko",
            "pipval": "Wert von 1 Lot pro Pip",
            "pos_pipval": "Wert dieser Position pro Pip",
            "units": "Einheiten",
            "tp_h": "Am Take Profit",
            "rr": "Risiko : Rendite",
            "be": "Nötige Trefferquote für Break-even",
            "levels_h": "Gleicher Stop, andere Risikostufen",
            "th_risk": "Risiko",
            "th_usd": "$ im Risiko",
            "th_lots": "Lotgröße",
            "disc": "Ein Planungswert, keine Anlageberatung. Spread, Kommission und Slippage erhöhen den echten Verlust. Kontraktgrößen und Lot-Schritte unterscheiden sich je nach Broker; prüf dein Orderticket."
          },
          "how_h": "Eine Formel für jeden Trade. <span class=\"dim\">Erst das Risiko, dann die Lots.</span>",
          "steps": {
            "0": {
              "t": "Verlust festlegen",
              "d": "Leg fest, wie viel vom Konto ein Trade kosten darf, zum Beispiel 1 %. Bei 10.000 $ sind das 100 $. Diese Zahl bleibt gleich, egal wie weit der Stop entfernt ist."
            },
            "1": {
              "t": "Stop messen",
              "d": "Setz den Stop dorthin, wo deine Trade-Idee falsch ist, und miss dann den Abstand: 25 Pips bei EUR/USD oder 5,00 $ bei Gold. Der Stop kommt aus dem Chart, nicht aus der Lotgröße, die du gern handeln würdest."
            },
            "2": {
              "t": "Teilen",
              "d": "Lots = Risiko ÷ (Stop-Abstand × Wert von einem Lot pro Pip). 100 $ ÷ (25 × 10 $) = 0,40 Lots. Ein weiterer Stop ergibt eine kleinere Position und denselben Verlust von 100 $."
            }
          },
          "pip": {
            "h": "Pip-Wert pro Standard-Lot, <span class=\"dim\">bei einem USD-Konto.</span>",
            "th_type": "Paar-Typ",
            "th_ex": "Beispiel",
            "th_pip": "1 Pip",
            "th_val": "Wert pro Lot",
            "r0_type": "Quotewährung ist USD",
            "r0_pip": "0,0001",
            "r0_val": "10,00 $, immer",
            "r1_type": "Basiswährung ist USD",
            "r1_ex": "USD/JPY bei 150",
            "r1_pip": "0,01",
            "r1_val": "1.000 JPY ÷ 150 = 6,67 $",
            "r2_type": "Cross-Paar",
            "r2_ex": "EUR/GBP, GBP/USD bei 1,27",
            "r2_pip": "0,0001",
            "r2_val": "10 £ × 1,27 = 12,70 $",
            "r3_type": "Gold (XAU)",
            "r3_ex": "XAU/USD, 100 Unzen",
            "r3_pip": "Bewegung um 0,01 $",
            "r3_val": "1 $ pro 0,01 $, 100 $ pro 1,00 $",
            "note": "Die Wechselkurse oben sind Beispiele. Bei Paaren, die nicht in USD notieren, bewegt sich der Pip-Wert mit dem Markt – deshalb fragt der Rechner nach dem aktuellen Kurs."
          },
          "gold": {
            "h": "Gold (XAU/USD): Lotgröße <span class=\"dim\">aus dem Stop Loss.</span>",
            "p0": "Ein Lot Gold sind meist 100 Unzen. Jede Kursbewegung um 1,00 $ ist also 100 $ pro Lot wert, 0,01 $ entsprechen 1 $. Wähle im Rechner Gold und gib den Stop als Preisabstand ein, nicht in Pips: Einstieg bei 4.000,00 und Stop bei 3.990,00 ergibt 10,00.",
            "p1": "Bei 100 $ Risiko ergibt ein Stop von 2,00 $ 0,50 Lots, 5,00 $ ergeben 0,20 Lots, 10,00 $ 0,10 Lots und 20,00 $ 0,05 Lots. Verdoppelst du das Risiko, verdoppelt sich jede Lotgröße.",
            "p2": "Gold kann sich an einem Tag um Dutzende Dollar bewegen. Stops sind deshalb weiter als von Forex gewohnt und Lotgrößen kleiner. Prüfe die Kontraktgröße deines Brokers: Ist ein Lot nicht 100 Unzen, wähle „Sonstiges“ und gib den Wert einer 1,00-$-Bewegung für ein Lot ein."
          },
          "faq_h": "Fragen zum Positionsgrößenrechner",
          "faq": {
            "0": {
              "q": "Wie berechnet man die Positionsgröße im Forex-Handel?",
              "a": "Positionsgröße = Betrag, den du bereit bist zu verlieren ÷ (Stop Loss in Pips × Pip-Wert von einem Lot). Bei einem Konto mit 10.000 $, 1 % Risiko und 25 Pips Stop auf EUR/USD: 100 $ ÷ (25 × 10 $) = 0,40 Lots. Der Rechner macht dieselbe Rechnung für jedes Paar und rundet auf den 0,01-Lot-Schritt ab, damit das echte Risiko nie über deinem Limit liegt."
            },
            "1": {
              "q": "Wie hoch ist der Pip-Wert von einem Lot?",
              "a": "Ein Standard-Lot sind 100.000 Einheiten der Basiswährung. Ist die Quotewährung USD (EUR/USD, GBP/USD, AUD/USD), ist ein Pip von 0,0001 genau 10 $ pro Lot wert. Bei einer anderen Quotewährung ändert sich der Pip-Wert mit dem Wechselkurs: Bei USD/JPY ist ein Pip (0,01) 1.000 Yen wert, also etwa 6,67 $, wenn USD/JPY bei 150 steht. Deshalb fragt der Rechner bei diesen Paaren nach dem aktuellen Kurs."
            },
            "2": {
              "q": "Wie viel sollte ich pro Trade riskieren?",
              "a": "Viele Trader riskieren zwischen 0,5 % und 2 % des Kontos pro Trade. Je kleiner das Risiko, desto längere Verlustserien hältst du aus: Bei 1 % Risiko kosten zehn Verluste in Folge etwa 10 %, bei 5 % Risiko etwa 40 %. In einer Prop-Firm-Challenge machen das Tagesverlustlimit (oft 5 %) und der Max Drawdown (oft 10 %) ein kleines Risiko noch wichtiger. Der Risk-of-Ruin-Rechner zeigt, wie das Risiko pro Trade deine Chance verändert, ein Drawdown-Limit zu erreichen."
            },
            "3": {
              "q": "Wie berechnet man die Positionsgröße bei Gold?",
              "a": "Ein Lot XAU/USD sind meist 100 Unzen, eine Bewegung des Goldpreises um 1,00 $ ist also 100 $ pro Lot wert. Gib deinen Stop als Preisabstand ein: Ein Stop 5,00 $ entfernt mit 200 $ Risiko ergibt 200 $ ÷ (5 $ × 100 $) = 0,40 Lots. Manche Broker nutzen eine andere Kontraktgröße; prüf die Kontraktspezifikation in deiner Plattform und wähle „Sonstiges“, wenn sie abweicht."
            },
            "4": {
              "q": "Warum ist die Lotgröße bei meinem Broker etwas anders?",
              "a": "Broker können unterschiedliche Kontraktgrößen, minimale Lot-Schritte und Wechselkurse verwenden, und deine Kontowährung ist vielleicht nicht USD. Kommissionen und Spread erhöhen außerdem den echten Verlust am Stop. Nutze das Ergebnis als Planungswert und gleich es mit dem Orderticket deiner Plattform ab."
            }
          },
          "rel": {
            "ror": "Risk-of-Ruin-Rechner →",
            "dd": "Prop-Firm-Drawdown-Rechner →",
            "rr": "Chance-Risiko-Verhältnis (CRV) erklärt →",
            "lev": "Hebel- und Margin-Rechner →",
            "pip": "Pipwert-Rechner →"
          },
          "cta_h": "Richtig dimensionieren, dann prüfen, ob es funktioniert hat.",
          "cta_p": "Wawe Journal zeigt dir deinen Durchschnittsgewinn, Durchschnittsverlust und Max Drawdown aus jedem Trade, den du erfasst oder synchronisierst – so siehst du, ob deine Positionsgrößen deine Verluste gleichmäßig halten. Der Einstieg ist kostenlos.",
          "cta_btn": "Kostenlos starten"
        },
        "lev": {
          "crumb": "Hebelrechner",
          "h1": "Hebelrechner und Margin-Rechner",
          "lead": "Gib Kontostand, Hebel und Lotgröße ein. Sieh, wie viel Margin der Trade bindet, welchen Hebel du wirklich nutzt und wie weit der Kurs gegen dich laufen kann, bevor Margin Call oder Stop-out kommen.",
          "app_name": "Hebelrechner und Margin-Rechner",
          "app_desc": "Kostenloser Hebelrechner für Forex und Gold: benötigte Margin, effektiver Hebel, freie Margin, Margin-Level und der Abstand zu Margin Call und Stop-out.",
          "form": {
            "h": "Dein Trade",
            "acct": "Konto (USD)",
            "balance": "Kontostand",
            "lev": "Kontohebel",
            "lev_other": "Anderer",
            "lev_custom": "Hebel (1:x)",
            "instr_legend": "Instrument und Größe",
            "instr": "Instrument",
            "lots": "Lotgröße",
            "price": "Kurs",
            "rate": "Wechselkurs",
            "contract": "Kontraktgröße (Einheiten pro Lot)",
            "contract_hint": "Steht in der Kontraktspezifikation deiner Plattform. Indizes haben oft 1 oder 10 pro Lot, Krypto 1 Coin.",
            "price_hint": "Die eingetragenen Kurse sind Beispiele. Gib die aktuellen ein, um die Margin genau zu berechnen.",
            "levels": "Broker-Level",
            "mc": "Margin-Call-Level (%)",
            "so": "Stop-out-Level (%)",
            "levels_hint": "Viele Broker nutzen 100 % und 50 %. Bei Privatkundenkonten in der EU werden Positionen spätestens bei 50 % geschlossen."
          },
          "sym": {
            "gold": "XAU/USD (Gold, 100 Unzen)",
            "silver": "XAG/USD (Silber, 5.000 Unzen)",
            "custom": "Sonstiges (Index, Aktie, Krypto)"
          },
          "out": {
            "kpi": "Benötigte Margin",
            "sub": "Gib deine Zahlen ein, um die Margin zu sehen.",
            "eff_h": "Effektiver Hebel",
            "notional": "Positionswert",
            "units": "Einheiten",
            "rate": "Margin-Anforderung",
            "free": "Freie Margin",
            "level": "Margin-Level",
            "so_h": "Spielraum bis zum Stop-out",
            "to_mc": "Verlust bis Margin Call",
            "to_so": "Verlust bis Stop-out",
            "pipval": "Wert dieser Position pro Pip",
            "max": "Max. Lots bei diesem Hebel",
            "levels_h": "Gleicher Trade, anderer Hebel",
            "th_lev": "Hebel",
            "th_margin": "Margin",
            "th_max": "Max. Lots",
            "disc": "Ein Planungswert, keine Anlageberatung. Angenommen wird ein USD-Konto ohne weitere offene Positionen. Broker legen die Margin je Instrument selbst fest und können sie vor News und Wochenenden erhöhen; prüfe deine Plattform."
          },
          "how_h": "Der Hebel bestimmt die Margin. <span class=\"dim\">Die Lotgröße bestimmt das Risiko.</span>",
          "steps": {
            "0": {
              "t": "Positionswert ermitteln",
              "d": "Lots × Kontraktgröße × Kurs. Ein Lot EUR/USD bei 1,1600 sind 100.000 Euro, also 116.000 $. Ein Lot Gold bei 4.000 $ sind 100 Unzen, also 400.000 $."
            },
            "1": {
              "t": "Durch den Hebel teilen",
              "d": "Margin = Positionswert ÷ Hebel. Bei 1:100 braucht das EUR/USD-Lot 1.160 $ Margin, bei 1:30 sind es 3.866,67 $. Der Broker blockiert dieses Geld, solange der Trade offen ist."
            },
            "2": {
              "t": "Mit dem Kontostand vergleichen",
              "d": "Effektiver Hebel = Positionswert ÷ Kontostand. Auf einem Konto mit 10.000 $ ist dieses Lot 11,6:1, egal welchen Kontohebel du hast. Diese Zahl entscheidet, wie stark dich jeder Pip trifft."
            }
          },
          "lim": {
            "h": "Hebel-Limits für Privatkunden <span class=\"dim\">in der EU und in Großbritannien.</span>",
            "th_mkt": "Markt",
            "th_lev": "Max. Hebel",
            "th_m": "Margin",
            "r0": "Wichtige Währungspaare (Majors)",
            "r1": "Andere Währungspaare, Gold, wichtige Indizes",
            "r2": "Andere Rohstoffe und Indizes",
            "r3": "Einzelaktien",
            "r4": "Kryptowährungen",
            "m0": "3,33 %",
            "m1": "5 %",
            "m2": "10 %",
            "m3": "20 %",
            "m4": "50 %",
            "note": "Privatkunden-Limits aus den CFD-Regeln der ESMA, die in Großbritannien auch die FCA anwendet; Majors sind Paare aus USD, EUR, JPY, GBP, CAD und CHF. Professionelle Kunden können mehr bekommen. In den USA ist Forex für Privatkunden auf 1:50 bei Majors und 1:20 bei allen anderen begrenzt. Offshore-Broker und Prop-Firms erlauben oft mehr; die echte Zahl zeigt deine Plattform."
          },
          "faq_h": "Fragen zu Hebel und Margin",
          "faq": {
            "0": {
              "q": "Wie wird die Margin im Forex berechnet?",
              "a": "Margin = Lots × Kontraktgröße × Kurs ÷ Hebel, in deiner Kontowährung. Ein Lot EUR/USD bei 1,1600 ist 116.000 $ wert. Bei einem Hebel von 1:100 blockiert der Broker 1.160 $ Margin, bei 1:30 sind es 3.866,67 $. Bei Paaren mit USD als Basiswährung, etwa USD/JPY, ist ein Lot immer 100.000 $, die Margin bei 1:100 also 1.000 $."
            },
            "1": {
              "q": "Was ist der effektive Hebel?",
              "a": "Der effektive Hebel ist der Wert deiner offenen Positionen im Verhältnis zu deinem Kontostand. Der Kontohebel (1:100, 1:500) legt nur fest, wie viel du eröffnen darfst. Ein Lot EUR/USD im Wert von 116.000 $ auf einem Konto mit 10.000 $ ist ein effektiver Hebel von 11,6:1, egal ob das Konto 1:30 oder 1:500 hat. Diese Zahl entscheidet, wie stark jeder Pip deinen Kontostand bewegt."
            },
            "2": {
              "q": "Bedeutet ein höherer Hebel mehr Risiko?",
              "a": "Nicht für sich allein. Bei gleicher Lotgröße und gleichem Stop verliert ein Trade bei 1:30 genauso viel wie bei 1:500. Ein höherer Hebel senkt die Margin: Du kannst größere Positionen eröffnen und hast mehr freie Margin bis zum Stop-out. Das Risiko kommt von der Lotgröße. Berechne jeden Trade mit dem Positionsgrößenrechner vom Stop aus und sieh den Hebel als Grenze, nicht als Ziel."
            },
            "3": {
              "q": "Was passiert bei Margin Call und Stop-out?",
              "a": "Margin-Level = Equity ÷ genutzte Margin × 100. Drücken Verluste es auf das Margin-Call-Level (oft 100 %), kannst du keine neuen Trades mehr eröffnen. Beim Stop-out-Level (oft 50 %, für Privatkunden in der EU der späteste erlaubte Punkt) schließt der Broker deine Positionen, meist die mit dem größten Verlust zuerst, bis das Level wieder darüber liegt. Der Rechner zeigt, wie viele Pips gegen dich das braucht."
            },
            "4": {
              "q": "Welchen Hebel sollten Anfänger nutzen?",
              "a": "Wichtiger als die Kontoeinstellung ist der Hebel, den du tatsächlich fährst. Viele Trader halten ihre offenen Positionen unter etwa dem 5- bis 10-Fachen des Kontostands und riskieren 0,5 % bis 2 % pro Trade. Dafür reicht im Forex ein Konto mit 1:30 bis 1:100. Prop-Firm-Konten haben ihren eigenen Hebel, also prüfe deine Kontobedingungen."
            }
          },
          "rel": {
            "ps": "Positionsgrößenrechner →",
            "ror": "Risk-of-Ruin-Rechner →",
            "dd": "Prop-Firm-Drawdown-Rechner →",
            "pip": "Pipwert-Rechner →",
            "what": "Hebel erklärt →"
          },
          "cta_h": "Kenne die Größe hinter jedem Trade.",
          "cta_p": "Wawe Journal zeigt dir deinen Durchschnittsverlust und Max Drawdown aus jedem Trade, den du erfasst oder synchronisierst – so siehst du, wann deine Positionsgrößen aus dem Ruder laufen. Der Einstieg ist kostenlos.",
          "cta_btn": "Kostenlos starten"
        },
        "cons": {
          "crumb": "Konsistenzregel-Rechner",
          "h1": "Konsistenzregel-Rechner für Prop Firms",
          "lead": "Gib deine Tagesergebnisse und das Limit deiner Firma ein. Sieh den Anteil deines besten Tages am Gewinn, ob du die Regel erfüllst, wie viel Gewinn noch zum Ausgleich fehlt und wie groß dein nächster Tag sein darf, ohne das Limit zu reißen.",
          "form": {
            "h": "Dein Konto",
            "rule_legend": "Die Regel",
            "pct": "Limit für den besten Tag (%)",
            "basis": "Gemessen am",
            "b_net": "Gesamtgewinn",
            "b_pos": "Gewinn der Plustage",
            "b_target": "Gewinnziel",
            "target": "Gewinnziel ($)",
            "pct_hint": "Übliche Limits sind 15 %, 20 %, 25 %, 30 %, 40 % und 50 %. Die meisten Firmen messen am Gesamtgewinn.",
            "days_legend": "Tagesergebnisse",
            "days": "Gewinn oder Verlust jedes Handelstags, ein Tag pro Zeile",
            "days_hint": "Verlusttage mit Minuszeichen eingeben. Das Dashboard deiner Firma oder der Kalender in Wawe Journal zeigt eine Summe pro Tag."
          },
          "out": {
            "kpi": "Anteil des besten Tages",
            "sub": "Gib deine Tagesergebnisse ein, um den Anteil deines besten Tages zu sehen.",
            "meet_h": "Regel erfüllen",
            "best": "Bester Tag",
            "base": "Gesamtgewinn",
            "min_total": "Nötiger Gesamtgewinn mit diesem besten Tag",
            "days": "Handelstage · Plustage",
            "cap_h": "Größter möglicher Tag",
            "disc": "Eine Planungszahl, keine Anlageberatung. Firmen unterscheiden sich darin, was als Tag zählt und ob offene Trades mitzählen; prüfe die Regeln deiner Firma."
          },
          "how_h": "Eine Formel. <span class=\"dim\">Drei Arten, wie Firmen sie anwenden.</span>",
          "steps": {
            "0": {
              "t": "Am Gesamtgewinn",
              "d": "Bester Tag ÷ Nettogewinn aller Tage. Verlusttage senken die Summe und machen die Regel damit schwerer. Die meisten Firmen, auch FTMO beim 1-Step, rechnen so."
            },
            "1": {
              "t": "An den Plustagen",
              "d": "Bester Tag ÷ Summe nur deiner Gewinntage. Verlusttage zählen nicht, deshalb ergibt dieselbe Historie einen kleineren Anteil als am Gesamtgewinn."
            },
            "2": {
              "t": "Am Gewinnziel",
              "d": "Bester Tag ÷ Gewinnziel. Bei 3.000 $ Ziel und 55 % Limit darf dein bester Tag bis zu 1.650 $ betragen. Ein größerer Tag hebt das Ziel auf bester Tag ÷ 0,55."
            }
          },
          "ex": {
            "h": "Ein Rechenbeispiel <span class=\"dim\">mit einer 30-%-Regel.</span>",
            "p0": "Sechs Tage: +450 $, −120 $, +1.200 $, +300 $, −80 $, +260 $. Der Nettogewinn beträgt 2.010 $, der beste Tag 1.200 $, also 59,7 % davon und weit über 30 %.",
            "p1": "Damit 1.200 $ auf 30 % sinken, muss der Gesamtgewinn 1.200 $ ÷ 0,30 = 4.000 $ erreichen. Das sind 1.990 $ mehr, und zwar an Tagen kleiner als 1.200 $. Ein Tag mit 1.500 $ würde zum neuen besten Tag und die Latte auf 5.000 $ heben."
          },
          "firms": {
            "h": "Konsistenzregeln <span class=\"dim\">bei bekannten Firmen.</span>",
            "th_firm": "Firma und Programm",
            "th_when": "Gilt für",
            "th_rule": "Regel",
            "th_note": "Hinweis",
            "r0": {
              "when": "Challenge und FTMO-Trader-Konto",
              "rule": "Bester Tag höchstens 50 % des Gesamtgewinns",
              "note": "Überschreiten ist kein Verstoß; weiter traden, bis die Regel erfüllt ist."
            },
            "r1": {
              "when": "Funded-Konto",
              "rule": "Bester Tag höchstens 25 % des Gesamtgewinns",
              "note": "Bedingung für Auszahlungen."
            },
            "r2": {
              "when": "Evaluation",
              "rule": "Bester Tag unter 55 % des Gewinnziels",
              "note": "Wird es überschritten, steigt das Ziel auf bester Tag ÷ 0,55."
            },
            "r3": {
              "when": "Evaluation",
              "rule": "Bester Tag unter 50 % des Gesamtgewinns",
              "note": "Mindestens 2 Handelstage."
            },
            "note": "Am 3. Dezember 2026 auf den Seiten der Firmen geprüft. Regeln ändern sich; bestätige die Zahlen bei deiner Firma."
          },
          "faq_h": "Fragen zur Konsistenzregel",
          "faq": {
            "0": {
              "q": "Was ist die Konsistenzregel bei Prop Firms?",
              "a": "Die Konsistenzregel begrenzt, wie viel deines Gewinns von einem einzigen Handelstag kommen darf. Bei einer 50-%-Regel darf dein bester Tag höchstens die Hälfte deines Gesamtgewinns ausmachen. Firmen nutzen sie, damit nicht ein einziger Glückstag allein eine Challenge besteht oder eine Auszahlung finanziert."
            },
            "1": {
              "q": "Wie berechnet man die Konsistenzregel?",
              "a": "Teile den Gewinn deines besten Tages durch deinen Gesamtgewinn. Ein bester Tag von 900 $ bei 2.000 $ Gesamtgewinn sind 45 %: Das erfüllt eine 50-%-Regel, aber keine 40-%-Regel. Manche Firmen teilen nur durch die Summe der Gewinntage, Topstep dagegen durch das Gewinnziel."
            },
            "2": {
              "q": "Wie viel Gewinn brauche ich, wenn mein bester Tag zu groß ist?",
              "a": "Teile deinen besten Tag durch das Limit und ziehe ab, was du schon hast. Bei 1.200 $ bestem Tag und 30-%-Regel brauchst du insgesamt 4.000 $; mit 1.500 $ Gesamtgewinn also 2.500 $ mehr, erzielt an Tagen kleiner als 1.200 $. Ein größerer Tag würde zum neuen besten Tag und die Latte erneut heben."
            },
            "3": {
              "q": "Lässt ein Verstoß gegen die Konsistenzregel meine Challenge scheitern?",
              "a": "Bei den meisten Firmen nicht. Das Limit zu überschreiten ist kein Verstoß: Du tradest weiter, bis die Regel wieder erfüllt ist, was dein Ziel praktisch erhöht. Prüfe die Bedingungen deiner Firma, denn einige wenden sie nur bei der Auszahlung an und einige anders."
            },
            "4": {
              "q": "Was bedeutet eine 15-%-Konsistenzregel?",
              "a": "Dein bester Tag darf höchstens 15 % deines Gesamtgewinns ausmachen; zum Bestehen brauchst du also mindestens etwa sieben gleich große Gewinntage. Das ist eine der strengsten Einstellungen. Gib 15 in den Rechner ein, um zu sehen, wie viel du an einem Tag verdienen kannst, ohne das Limit zu überschreiten."
            }
          },
          "rel": {
            "dd": "Prop-Firm-Drawdown-Rechner →",
            "pp": "Rechner für die Bestehenswahrscheinlichkeit →",
            "tracker": "Prop-Firm-Tracker →",
            "what": "Konsistenzregel erklärt →",
            "guide": "So planst du mit der Regel →"
          },
          "cta_h": "Lass das Journal die Regel überwachen.",
          "cta_p": "Der Prop-Firm-Tracker von Wawe Journal prüft die Konsistenzregel bei jedem Trade, den du erfasst oder synchronisierst, und warnt dich, wenn ein Tag zu viel deines Gewinns trägt. Kostenlos starten.",
          "cta_btn": "Kostenlos starten"
        },
        "pip": {
          "crumb": "Pipwert-Rechner",
          "h1": "Pipwert-Rechner",
          "lead": "Wähle ein Währungspaar, Gold oder Silber und gib deine Lotgröße ein. Sieh, was ein Pip für deine Position und für Standard-, Mini- und Mikrolots in USD wert ist, und berechne dann Gewinn oder Verlust eines Trades aus Einstieg und Ausstieg.",
          "app_name": "Pipwert-Rechner",
          "app_desc": "Kostenloser Pipwert- und Gewinnrechner für Forex-Paare, Gold und Silber: Pipwert pro Lot und für deine Lotgröße sowie Gewinn oder Verlust eines Trades in USD.",
          "form": {
            "h": "Deine Position",
            "instr_legend": "Instrument und Größe",
            "instr": "Handelsinstrument",
            "lots": "Lotgröße",
            "price": "Aktueller Kurs",
            "price_hint": "Der Pip wird in der zweiten Währung bezahlt, sein USD-Wert hängt also von diesem Kurs ab.",
            "rate": "Wechselkurs",
            "rate_hint": "Rechnet die zweite Währung des Paares in USD um.",
            "hint": "Kontowährung: USD. Die eingetragenen Kurse sind Beispiele; gib die aktuellen ein, um den genauen Pipwert zu bekommen.",
            "pl_legend": "Gewinn oder Verlust eines Trades",
            "dir": "Richtung",
            "buy": "Kauf (long)",
            "sell": "Verkauf (short)",
            "entry": "Einstiegskurs",
            "exit": "Ausstiegskurs",
            "pl_hint": "Nutzt Instrument und Lotgröße von oben. Bei USD/JPY, USD/CHF und USD/CAD wird das Ergebnis zum Ausstiegskurs in USD umgerechnet, so wie beim Schließen des Trades."
          },
          "sym": {
            "gold": "XAU/USD (Gold, 100 oz)",
            "silver": "XAG/USD (Silber, 5.000 oz)"
          },
          "out": {
            "kpi": "Pipwert deiner Position",
            "sub": "Gib deine Zahlen ein, um den Pipwert zu sehen.",
            "lots_h": "Pipwert nach Lotgröße",
            "l1": "Standardlot (1,00)",
            "l01": "Minilot (0,10)",
            "l001": "Mikrolot (0,01)",
            "units": "Einheiten pro Lot",
            "moves_h": "Größere Bewegungen",
            "th_move": "Bewegung",
            "th_pos": "Deine Position",
            "th_lot": "Pro Lot",
            "pl_h": "Gewinn oder Verlust",
            "move": "Kursbewegung",
            "pips": "Bewegte Pips",
            "pv_used": "Verwendeter Pipwert",
            "disc": "Ein Planungswert, keine Anlageberatung. Angenommen werden ein USD-Konto und Standard-Kontraktgrößen (100.000 Einheiten, 100 oz Gold, 5.000 oz Silber). Spreads, Kommissionen und Swaps sind nicht enthalten; prüfe die Kontraktspezifikation deines Brokers."
          },
          "how_h": "Ein Pip, drei Fälle. <span class=\"dim\">Die Kurswährung entscheidet.</span>",
          "steps": {
            "0": {
              "t": "Kurswährung ist USD",
              "d": "Bei EUR/USD, GBP/USD, AUD/USD und NZD/USD ist ein Pip (0,0001) eines Lots mit 100.000 Einheiten 10 US-Dollar wert. Der Pipwert bleibt bei 10 $ pro Lot, egal wo der Kurs steht."
            },
            "1": {
              "t": "Basiswährung ist USD",
              "d": "Bei USD/JPY ist ein Pip (0,01) 1.000 Yen pro Lot. Teile durch den Kurs: Bei 150,00 sind das 6,67 $. Bei USD/CHF zu 0,8000 ist ein Pip 10 Franken, also 12,50 $; bei USD/CAD zu 1,4000 sind es 7,14 $."
            },
            "2": {
              "t": "Cross-Paare",
              "d": "Keine der beiden Währungen ist USD, also wird die Kurswährung umgerechnet. Bei EUR/GBP ist ein Pip 10 £ pro Lot; mit GBP/USD bei 1,3300 sind das 13,30 $. Bei EUR/JPY oder GBP/JPY sind es 1.000 Yen, also 6,67 $ bei USD/JPY 150,00."
            }
          },
          "tbl": {
            "h": "Pipwert pro Standardlot <span class=\"dim\">auf einem USD-Konto.</span>",
            "th_inst": "Markt",
            "th_pip": "1 Pip",
            "th_val": "Pro Lot",
            "th_rate": "Verwendeter Kurs",
            "r8": {
              "inst": "XAU/USD (Gold, 100 oz)",
              "pip": "0,01 $",
              "val": "1,00 $",
              "rate": "Nicht nötig"
            },
            "r9": {
              "inst": "XAG/USD (Silber, 5.000 oz)",
              "pip": "0,01 $",
              "val": "50,00 $",
              "rate": "Nicht nötig"
            },
            "note": "Die Kurse oben sind Beispiele. Bei Paaren, die nicht auf USD enden, ändert sich der Pipwert mit dem Wechselkurs; gib im Rechner den heutigen Kurs ein.",
            "r0": {
              "pip": "0,0001",
              "val": "10,00 $",
              "rate": "Nicht nötig"
            },
            "r1": {
              "pip": "0,01",
              "val": "6,67 $",
              "rate": "USD/JPY 150,00"
            },
            "r2": {
              "pip": "0,0001",
              "val": "12,50 $",
              "rate": "USD/CHF 0,8000"
            },
            "r3": {
              "pip": "0,0001",
              "val": "7,14 $",
              "rate": "USD/CAD 1,4000"
            },
            "r4": {
              "pip": "0,01",
              "val": "6,67 $",
              "rate": "USD/JPY 150,00"
            },
            "r5": {
              "pip": "0,0001",
              "val": "13,30 $",
              "rate": "GBP/USD 1,3300"
            },
            "r6": {
              "pip": "0,0001",
              "val": "6,50 $",
              "rate": "AUD/USD 0,6500"
            },
            "r7": {
              "pip": "0,0001",
              "val": "12,50 $",
              "rate": "USD/CHF 0,8000"
            }
          },
          "gold": {
            "h": "XAU/USD Pipwert: <span class=\"dim\">Welche Bewegung ist ein Pip?</span>",
            "p0": "Ein Lot Gold sind bei den meisten Brokern 100 Unzen, jede Kursbewegung um 1,00 $ ist also 100 $ pro Lot wert. Gold wird mit zwei Nachkommastellen notiert, und der kleinste Schritt, 0,01 $, ist 1 $ pro Lot wert.",
            "p1": "Broker und Trader sind sich nicht einig, was ein Gold-Pip ist. Manche nennen 0,01 $ einen Pip (1 $ pro Lot), viele 0,10 $ (10 $ pro Lot) und einige 1,00 $. Dieser Rechner zählt 0,01 $ als einen Pip und zeigt die Werte für 0,10 $ und 1,00 $ immer daneben, damit du sie mit deiner Plattform abgleichen kannst.",
            "p2": "Silber funktioniert genauso, mit 5.000 Unzen pro Lot: 0,01 $ sind 50 $ pro Lot wert, 1,00 $ sind 5.000 $. Manche Broker nutzen bei Metallen andere Kontraktgrößen; prüfe also die Kontraktspezifikation, bevor du einen Trade dimensionierst."
          },
          "pl": {
            "h": "Gewinn und Verlust <span class=\"dim\">aus Einstieg und Ausstieg.</span>",
            "p0": "Gewinn = Kursbewegung × Einheiten × USD-Wert der Kurswährung. Kaufe 0,50 Lots EUR/USD bei 1,1600 und verkaufe bei 1,1650: Die Bewegung beträgt 50 Pips, jeder 5,00 $ wert bei 0,50 Lots, der Gewinn ist also 250 $. Bei einem Short-Trade ist dieselbe Bewegung ein Verlust von 250 $.",
            "p1": "Bei Gold: Kaufe 0,50 Lots bei 4.000,00 und schließe bei 4.010,00. Die Bewegung um 10,00 $ auf 50 Unzen ergibt 500 $. Bei USD/JPY wird der Yen-Gewinn zum Ausstiegskurs umgerechnet: 0,50 Lots von 150,00 auf 150,50 bringen 25.000 Yen, das sind 166,11 $ bei 150,50."
          },
          "faq_h": "Fragen zum Pipwert",
          "faq": {
            "0": {
              "q": "Wie berechnet man den Pipwert?",
              "a": "Pipwert = Pipgröße × Einheiten pro Lot × Lots, in der Kurswährung, danach umgerechnet in deine Kontowährung. Für EUR/USD: 0,0001 × 100.000 = 10 $ pro Standardlot, 0,50 Lots sind also 5 $ pro Pip. Für USD/JPY bei 150,00: 0,01 × 100.000 = 1.000 Yen, das sind 6,67 $ pro Lot."
            },
            "1": {
              "q": "Wie viel ist ein Pip bei 1 Lot EUR/USD wert?",
              "a": "10 $ pro Pip bei einem Standardlot von 100.000 Euro, 1 $ bei einem Minilot (0,10) und 0,10 $ bei einem Mikrolot (0,01). Das gilt für jedes Paar mit USD als Kurswährung, etwa GBP/USD, AUD/USD und NZD/USD, solange dein Konto in USD geführt wird."
            },
            "2": {
              "q": "Wie hoch ist der Pipwert von XAU/USD?",
              "a": "Bei 100 Unzen pro Lot ist eine Bewegung um 0,01 $ 1 $ pro Lot wert, um 0,10 $ 10 $ und um 1,00 $ 100 $. Ob dein Broker 0,01 $ oder 0,10 $ einen Pip nennt, hängt vom Broker ab; vergleiche deshalb die Dollarbewegung statt der Pipzahl."
            },
            "3": {
              "q": "Wie berechne ich den Gewinn eines Forex-Trades?",
              "a": "Zähle die Pips zwischen Einstieg und Ausstieg und multipliziere sie mit dem Pipwert deiner Position. 40 Pips Gewinn mit 0,30 Lots GBP/USD sind 40 × 3 $ = 120 $. Bei einem Short-Trade verdienst du, wenn der Ausstieg unter dem Einstieg liegt. Spreads, Kommissionen und Swaps kommen noch dazu."
            },
            "4": {
              "q": "Warum ändert sich der Pipwert bei manchen Paaren?",
              "a": "Ist die Kurswährung nicht deine Kontowährung, wird jeder Pip in dieser Währung bezahlt und zum aktuellen Kurs umgerechnet. Ein Pip bei USD/JPY ist immer 1.000 Yen pro Lot, aber 6,67 $ bei 150,00 und 7,14 $ bei 140,00. Bei Paaren mit USD als Kurswährung bleibt der Pipwert fest."
            }
          },
          "rel": {
            "ps": "Positionsgrößenrechner →",
            "lev": "Hebel- und Margin-Rechner →",
            "ror": "Risk-of-Ruin-Rechner →",
            "what": "Was ist ein Pip? →",
            "spread": "Spread erklärt →"
          },
          "cta_h": "Jeder Trade, für dich ausgewertet.",
          "cta_p": "Wawe Journal synchronisiert deine Trades aus cTrader und MetaTrader 4/5 oder importiert deine Kontoauszüge und zeigt dir Trefferquote, Profit-Faktor, Erwartungswert und P&L-Kalender. Der Einstieg ist kostenlos.",
          "cta_btn": "Kostenlos starten"
        },
        "ddr": {
          "crumb": "Drawdown-Recovery-Rechner",
          "h1": "Drawdown-Recovery-Rechner",
          "lead": "Gib ein, wie weit dein Konto im Minus ist. Sieh, welchen Gewinn du brauchst, um wieder an deinen Startpunkt zu kommen, und wie viele Gewinntrades das bei deinem Risiko pro Trade und deinem CRV sind.",
          "app_name": "Drawdown-Recovery-Rechner",
          "app_desc": "Kostenloser Drawdown-Recovery-Rechner: der Gewinn, den du nach einem Verlust bis zum Break-even brauchst, und wie viele Gewinntrades das bei gegebenem Risiko und CRV dauert.",
          "form": {
            "h": "Dein Drawdown",
            "loss_legend": "Der Verlust",
            "loss": "Drawdown in %",
            "bal": "Kontostand vor dem Verlust",
            "bal_hint": "Der Kontostand ist optional. Lass das Feld leer, um nur mit Prozenten zu rechnen.",
            "trades_legend": "Deine Trades",
            "risk": "Risiko pro Trade (%)",
            "rr": "Gewinn pro Treffer (R)",
            "wr": "Trefferquote (%), für die Schätzung",
            "rr_hint": "2 R heißt, ein Gewinn bringt das Doppelte deines Risikos: Bei 1 % Risiko bringt ein Gewinn 2 % auf den Kontostand, ein Verlust kostet 1 %."
          },
          "out": {
            "kpi": "Nötiger Gewinn bis Break-even",
            "sub": "Gib deinen Drawdown ein, um den nötigen Gewinn zu sehen.",
            "wins_h": "Gewinntrades in Folge",
            "left": "Kontostand nach dem Verlust",
            "need": "Fehlt bis zum Startwert",
            "after": "Kontostand nach diesen Gewinnen",
            "est_h": "Mit deiner Trefferquote",
            "est_badge": "Schätzung",
            "growth": "Durchschnittliches Wachstum pro Trade",
            "risk_h": "Gewinne in Folge bei anderem Risiko",
            "th_risk": "Risiko pro Trade",
            "th_each": "Pro Gewinn",
            "th_wins": "Gewinne",
            "disc": "Ein Planungswert, keine Anlageberatung. Angenommen wird, dass jeder Gewinn und Verlust ein fester Anteil des aktuellen Kontostands ist, ohne Kosten. Prop-Firm-Drawdown-Limits werden anders gemessen; prüfe deine Regeln."
          },
          "how_h": "Verluste und Gewinne <span class=\"dim\">sind nicht gleich groß.</span>",
          "steps": {
            "0": {
              "t": "Ein Verlust verkleinert die Basis",
              "d": "Ein Verlust von 20 % macht aus 10.000 $ 8.000 $. Jeder spätere Gewinn ist ein Prozentsatz von 8.000 $, nicht von 10.000 $."
            },
            "1": {
              "t": "Teile den Verlust durch den Rest",
              "d": "Nötiger Gewinn = Verlust ÷ (1 − Verlust). Bei 20 %: 0,20 ÷ 0,80 = 25 %, und 8.000 $ × 1,25 = 10.000 $."
            },
            "2": {
              "t": "Zähle die Gewinne",
              "d": "Bei 1 % Risiko und 2 R bringt jeder Gewinn 2 %, das Konto wächst also pro Gewinn um den Faktor 1,02. ln(1,25) ÷ ln(1,02) = 11,27, es braucht also 12 Gewinntrades in Folge."
            }
          },
          "tbl": {
            "h": "Drawdown-Recovery-Tabelle <span class=\"dim\">von 5 % bis 90 %.</span>",
            "th_loss": "Verlust",
            "th_gain": "Nötiger Gewinn",
            "th_w1": "Gewinne in Folge, 1 % Risiko, 2 R",
            "th_w2": "Gewinne in Folge, 2 % Risiko, 2 R",
            "note": "Gewinne in Folge setzen voraus, dass dazwischen keine Verlusttrades liegen. Jeder Verlust unterwegs erhöht die Zahl.",
            "r0": {
              "loss": "5 %",
              "gain": "5,26 %"
            },
            "r1": {
              "loss": "10 %",
              "gain": "11,11 %"
            },
            "r2": {
              "loss": "15 %",
              "gain": "17,65 %"
            },
            "r3": {
              "loss": "20 %",
              "gain": "25,00 %"
            },
            "r4": {
              "loss": "25 %",
              "gain": "33,33 %"
            },
            "r5": {
              "loss": "30 %",
              "gain": "42,86 %"
            },
            "r6": {
              "loss": "40 %",
              "gain": "66,67 %"
            },
            "r7": {
              "loss": "50 %",
              "gain": "100,00 %"
            },
            "r8": {
              "loss": "60 %",
              "gain": "150,00 %"
            },
            "r9": {
              "loss": "75 %",
              "gain": "300,00 %"
            },
            "r10": {
              "loss": "90 %",
              "gain": "900,00 %"
            }
          },
          "why": {
            "h": "Kleine Drawdowns <span class=\"dim\">sind schnell repariert.</span>",
            "p0": "Ein Drawdown von 10 % braucht 11,11 % zur Erholung, kaum mehr als der Verlust selbst. Bei 50 % sind es 100 %, bei 75 % schon 300 %. Die Kurve wird schnell steil; deshalb begrenzen die meisten Risikopläne den Verlust pro Trade und pro Tag, lange bevor ein Konto so tief fällt.",
            "p1": "Weniger Risiko heißt auch langsamerer Aufstieg: Bei 0,5 % Risiko und 2 R braucht der Weg zurück aus 20 % 23 Gewinne in Folge statt 12. Weniger Risiko hält das Loch klein, verkürzt aber nicht den Weg heraus."
          },
          "faq_h": "Fragen zur Drawdown-Recovery",
          "faq": {
            "0": {
              "q": "Wie berechnet man die Erholung nach einem Drawdown?",
              "a": "Nötiger Gewinn = Verlust ÷ (1 − Verlust), mit dem Verlust als Dezimalzahl. Ein Drawdown von 25 % braucht 0,25 ÷ 0,75 = 33,33 % bis zum Break-even, weil der Gewinn auf dem kleineren Restkontostand entsteht."
            },
            "1": {
              "q": "Wie viel muss ich nach 50 % Verlust gewinnen?",
              "a": "100 %. Die Hälfte des Kontos ist weg, der Rest muss sich also verdoppeln. Ein Konto mit 10.000 $, das auf 5.000 $ gefallen ist, braucht 5.000 $ Gewinn, und das sind 100 % von 5.000 $."
            },
            "2": {
              "q": "Wie viele Gewinntrades braucht es zur Erholung?",
              "a": "Wenn jeder Gewinn denselben Prozentsatz des Kontostands bringt: nötige Gewinne = ln(1 ÷ (1 − Verlust)) ÷ ln(1 + Risiko × R), aufgerundet. Bei 1 % Risiko und 2 R braucht ein Drawdown von 10 % 6 Gewinne in Folge, einer von 20 % 12 und einer von 30 % 19. Jeder Verlust unterwegs kostet weitere Trades."
            },
            "3": {
              "q": "Sollte ich mein Risiko erhöhen, um einen Drawdown schneller aufzuholen?",
              "a": "Mehr Risiko verkürzt den Weg zurück, macht aber auch die nächste Verlustserie tiefer. Bei 2 % Risiko und 2 R braucht ein Drawdown von 20 % 6 Gewinne statt 12, aber fünf Verluste in Folge mit 2 % nehmen dem Konto weitere 9,6 %. Viele Trader senken ihr Risiko im Drawdown stattdessen."
            },
            "4": {
              "q": "Gilt das auch für Drawdown-Limits von Prop Firms?",
              "a": "Die Prozentrechnung schon, aber Prop Firms messen ihre Limits vom Startkapital oder von einem nachlaufenden Hoch aus, nicht als Anteil am Rest. Mit dem Prop-Firm-Drawdown-Rechner siehst du, wie viel Spielraum du bis zu einem Limit hast."
            }
          },
          "rel": {
            "ror": "Risk-of-Ruin-Rechner →",
            "dd": "Prop-Firm-Drawdown-Rechner →",
            "ps": "Positionsgrößenrechner →",
            "comp": "Zinseszinsrechner →",
            "guide": "Drawdown aufholen: der Plan →"
          },
          "cta_h": "Erkenne einen Drawdown früh.",
          "cta_p": "Wawe Journal verfolgt deinen Max Drawdown, deine Trefferquote und deinen Erwartungswert aus jedem Trade, den du erfasst oder synchronisierst – so siehst du einen Drawdown entstehen, bevor er tief wird. Der Einstieg ist kostenlos.",
          "cta_btn": "Kostenlos starten"
        },
        "comp": {
          "crumb": "Zinseszinsrechner",
          "h1": "Zinseszinsrechner",
          "lead": "Gib einen Startbetrag, eine Rendite pro Periode und die Laufzeit ein. Sieh den Endstand, den Gewinn und jede Periode in einer Tabelle, optional mit Einzahlungen oder Entnahmen.",
          "app_name": "Zinseszinsrechner für Trader",
          "app_desc": "Kostenloser Zinseszinsrechner: Endstand, Gesamtgewinn und eine Tabelle Periode für Periode aus Startbetrag, Rendite pro Periode und optionalen Einzahlungen oder Entnahmen.",
          "form": {
            "h": "Dein Plan",
            "growth_legend": "Kontostand und Rendite",
            "start": "Startbetrag",
            "rate": "Rendite pro Periode (%)",
            "period": "Zeitraum",
            "p_d": "Täglich",
            "p_w": "Wöchentlich",
            "p_m": "Monatlich",
            "p_y": "Jährlich",
            "n": "Anzahl der Perioden",
            "rate_hint": "Eine negative Rendite geht auch. Ein Jahr zählt als 252 Handelstage, 52 Wochen oder 12 Monate.",
            "dep_legend": "Einzahlungen und Entnahmen",
            "dep": "Pro Periode dazu",
            "dep_hint": "Nutze ein Minuszeichen für eine Entnahme. Der Betrag wird am Ende jeder Periode gebucht, nach der Rendite dieser Periode."
          },
          "out": {
            "kpi": "Endstand",
            "sub": "Gib deinen Plan ein, um den Endstand zu sehen.",
            "growth_h": "Gesamtgewinn",
            "start": "Startbetrag",
            "deps": "Einzahlungen und Entnahmen",
            "in": "Insgesamt eingezahlt",
            "yr": "Gleiche Rendite pro Jahr",
            "tbl_h": "Periode für Periode",
            "th_p": "Periode",
            "th_dep": "Dazu",
            "th_profit": "Gewinn",
            "th_bal": "Kontostand",
            "disc": "Ein Planungswert, keine Anlageberatung. Angenommen wird jede Periode dieselbe Rendite, ohne Verlustperioden, Kosten oder Steuern. Echte Trading-Ergebnisse kommen so nicht zustande."
          },
          "how_h": "Zinseszins, <span class=\"dim\">Schritt für Schritt.</span>",
          "steps": {
            "0": {
              "t": "Kontostand wachsen lassen",
              "d": "Jede Periode wird der Kontostand mit 1 + Rendite multipliziert. 10.000 $ mit 3 % werden nach einem Monat zu 10.300 $ und nach zwei zu 10.609 $, weil die zweiten 3 % auf 10.300 $ verdient werden."
            },
            "1": {
              "t": "Einzahlen oder entnehmen",
              "d": "Eine Einzahlung oder Entnahme wird am Ende jeder Periode gebucht, nach der Rendite. Ab der nächsten Periode wird die Rendite auf den neuen Kontostand verdient."
            },
            "2": {
              "t": "Für jede Periode wiederholen",
              "d": "Ohne Einzahlungen gilt: Endstand = Start × (1 + r)ⁿ. 10.000 $ × 1,03²⁴ = 20.327,94 $, ein Gewinn von 10.327,94 $ in zwei Jahren."
            }
          },
          "tbl": {
            "h": "10.000 $ mit monatlichem Zinseszins <span class=\"dim\">bei verschiedenen Renditen.</span>",
            "th_rate": "Rendite pro Monat",
            "th_12": "Nach 12 Monaten",
            "th_24": "Nach 24 Monaten",
            "th_36": "Nach 36 Monaten",
            "note": "Keine Einzahlungen und keine Verlustmonate. Jede Zelle ist 10.000 $ × (1 + r)ⁿ.",
            "r0": {
              "rate": "1 %",
              "c0": "11.268,25 $",
              "c1": "12.697,35 $",
              "c2": "14.307,69 $"
            },
            "r1": {
              "rate": "2 %",
              "c0": "12.682,42 $",
              "c1": "16.084,37 $",
              "c2": "20.398,87 $"
            },
            "r2": {
              "rate": "3 %",
              "c0": "14.257,61 $",
              "c1": "20.327,94 $",
              "c2": "28.982,78 $"
            },
            "r3": {
              "rate": "5 %",
              "c0": "17.958,56 $",
              "c1": "32.251,00 $",
              "c2": "57.918,16 $"
            }
          },
          "real": {
            "h": "Gleichmäßige Renditen <span class=\"dim\">gibt es im Trading nicht.</span>",
            "p0": "Echte Trading-Ergebnisse kommen ungleichmäßig: Gewinnmonate, Verlustmonate und flache Monate. Jeden einzelnen Monat 3 % ohne einen Verlustmonat zu machen, ist sehr selten, und ein einziger Drawdown von 20 % braucht 25 % Gewinn, nur um wieder am alten Stand zu sein.",
            "p1": "Nutze die Tabelle, um zu sehen, was ein Ziel in Geld bedeutet, nicht als Prognose. Ein Monat mit −10 % und danach einer mit +10 % lassen dich 1 % im Minus, nicht bei null: Größe und Zeitpunkt der Verluste zählen so viel wie die Durchschnittsrendite."
          },
          "faq_h": "Fragen zum Zinseszins",
          "faq": {
            "0": {
              "q": "Wie berechnet man den Zinseszins auf einem Trading-Konto?",
              "a": "Endstand = Start × (1 + r)ⁿ, mit r als Rendite pro Periode und n als Anzahl der Perioden. 10.000 $ mit 2 % pro Monat über 12 Monate ergeben 10.000 $ × 1,02¹² = 12.682,42 $."
            },
            "1": {
              "q": "Was ergibt 1 % pro Tag mit Zinseszins?",
              "a": "Über 252 Handelstage macht 1 % pro Tag aus 1.000 $ etwa 12.274 $, mehr als das Zwölffache. Solche Zahlen zeigen, warum tägliche Renditeziele schnell aus dem Ruder laufen; kaum ein Trader kommt über ein ganzes Jahr auch nur in ihre Nähe."
            },
            "2": {
              "q": "Wird die Einzahlung vor oder nach der Rendite gebucht?",
              "a": "Danach. Jede Periode verdient zuerst ihre Rendite auf den Kontostand, dann wird die Einzahlung oder Entnahme gebucht. Der eingezahlte Betrag verzinst sich ab der nächsten Periode mit."
            },
            "3": {
              "q": "Wie viel sind 3 % pro Monat aufs Jahr gerechnet?",
              "a": "42,58 %, nicht 36 %. Mit Zinseszins ist 1,03¹² = 1,4258, denn der Gewinn jedes Monats verdient in den folgenden Monaten mit. Der Rechner zeigt das als gleiche Rendite pro Jahr."
            },
            "4": {
              "q": "Kann ich damit Entnahmen oder Auszahlungen planen?",
              "a": "Ja. Gib den Betrag, den du pro Periode entnehmen willst, mit Minuszeichen ein. Die Tabelle zeigt, ob der Kontostand noch wächst oder schrumpft, und der Rechner sagt dir, in welcher Periode das Konto leer wäre."
            }
          },
          "rel": {
            "ddr": "Drawdown-Recovery-Rechner →",
            "ror": "Risk-of-Ruin-Rechner →",
            "ps": "Positionsgrößenrechner →"
          },
          "cta_h": "Miss die Renditen, die du wirklich machst.",
          "cta_p": "Wawe Journal macht aus den Trades, die du erfasst, importierst oder synchronisierst, einen P&L-Kalender, Trefferquote, Profit-Faktor und Max Drawdown – so vergleichst du deinen Plan mit dem, was wirklich passiert ist. Der Einstieg ist kostenlos.",
          "cta_btn": "Kostenlos starten"
        },
        "ror": {
          "crumb": "Risk-of-Ruin-Rechner",
          "h1": "Risk-of-Ruin-Rechner",
          "lead": "Wie wahrscheinlich ist es, dass eine Verlustserie dein Konto auf ein Niveau drückt, von dem du nicht mehr zurückkommst? Gib deine Trefferquote, dein CRV und dein Risiko pro Trade ein. 10.000 simulierte Konten liefern die Antwort.",
          "app_name": "Risk-of-Ruin-Rechner",
          "app_desc": "Kostenloser Monte-Carlo-Risk-of-Ruin-Rechner für Trader: die Wahrscheinlichkeit, ein Drawdown-Limit zu erreichen, aus Trefferquote, CRV und Risiko pro Trade.",
          "form": {
            "h": "Deine Strategie",
            "edge": "Edge",
            "wr": "Trefferquote (%)",
            "rr": "CRV (Ø Gewinn ÷ Ø Verlust)",
            "risk_leg": "Risiko",
            "risk": "Risiko pro Trade (%)",
            "sizing": "Positionsgröße",
            "sizing_compound": "% des aktuellen Kontostands",
            "sizing_fixed": "% des Startkapitals",
            "ruin_leg": "Ruin",
            "ruin": "Ruin ab einem Drawdown von (%)",
            "from": "Gemessen ab",
            "from_start": "Startkapital",
            "from_peak": "Höchststand",
            "n": "Anzahl der Trades",
            "hint": "Mit 10 % ab Startkapital bildest du den statischen Max-Drawdown einer Prop-Firm ab, mit 10 % ab Höchststand einen trailing Drawdown."
          },
          "out": {
            "kpi": "Ruinwahrscheinlichkeit",
            "kpi_sub": "Gib deine Zahlen ein, um die Simulation zu starten.",
            "edge_h": "Edge pro Trade",
            "be": "Break-even-Trefferquote bei diesem CRV",
            "exp": "Erwartetes Ergebnis pro Trade",
            "after_h": "Nach allen Trades",
            "median": "Median-Kontostand (Start = 100 %)",
            "profit": "Konten im Gewinn",
            "dd": "Median des tiefsten Drawdowns",
            "dd95": "Tiefster Drawdown, schlechteste 5 %",
            "streak": "Median der längsten Verlustserie",
            "streak95": "Längste Verlustserie, schlechteste 5 %",
            "levels_h": "Gleicher Edge, andere Risikostufen",
            "th_risk": "Risiko / Trade",
            "th_ror": "Ruinwahrscheinlichkeit",
            "th_median": "Median-Kontostand",
            "disc": "Eine Simulation aus deinen Eingaben, keine Prognose und keine Anlageberatung. Echte Trades schwanken in der Größe und Verluste kommen gehäuft, daher ist das echte Risiko meist höher."
          },
          "three": {
            "h": "Drei Zahlen bestimmen deine Ruinwahrscheinlichkeit. <span class=\"dim\">Nur eine hast du voll im Griff.</span>",
            "items": {
              "0": {
                "t": "Trefferquote",
                "d": "Wie oft ein Trade im Gewinn endet. Sie hängt von deiner Strategie und vom Markt ab und schwankt: Eine 50-%-Strategie läuft auch mal wochenlang bei 35 %."
              },
              "1": {
                "t": "CRV (Chance : Risiko)",
                "d": "Dein durchschnittlicher Gewinn geteilt durch deinen durchschnittlichen Verlust. Zusammen mit der Trefferquote bestimmt es deinen Edge: Bei 1,5 liegst du mit 40 % Trefferquote bei Break-even, bei 2,0 mit 33 %."
              },
              "2": {
                "t": "Risiko pro Trade",
                "d": "Die eine Zahl, die du vor jedem Trade selbst festlegst. Halbierst du sie, sinkt die Ruinwahrscheinlichkeit oft um weit mehr als die Hälfte, weil es für den Ruin dann eine viel längere Verlustserie braucht."
              }
            }
          },
          "streak": {
            "h": "Verlustserien sind normal. <span class=\"dim\">Plane deine Positionsgröße dafür.</span>",
            "th": {
              "0": "Verluste in Folge",
              "1": "1 % Risiko",
              "2": "2 % Risiko",
              "3": "5 % Risiko",
              "4": "10 % Risiko"
            },
            "rows": {
              "0": {
                "0": "−4,9 %",
                "1": "−9,6 %",
                "2": "−22,6 %",
                "3": "−41,0 %"
              },
              "1": {
                "0": "−9,6 %",
                "1": "−18,3 %",
                "2": "−40,1 %",
                "3": "−65,1 %"
              },
              "2": {
                "0": "−14,0 %",
                "1": "−26,1 %",
                "2": "−53,7 %",
                "3": "−79,4 %"
              }
            },
            "note": "Drawdown, wenn jeder Verlust einen Prozentsatz des aktuellen Kontostands riskiert. Bei 45 % Trefferquote tritt in etwa vier von zehn Durchläufen mit 500 Trades eine Serie von 10 oder mehr Verlusten auf."
          },
          "faq_h": "Fragen zum Risk of Ruin",
          "faq": {
            "0": {
              "q": "Was ist Risk of Ruin im Trading?",
              "a": "Risk of Ruin (Ruinwahrscheinlichkeit) ist die Wahrscheinlichkeit, dass eine Verlustserie dein Konto auf ein Niveau drückt, von dem aus du nicht mehr traden kannst oder willst: null, die Hälfte des Kontos oder der Max-Drawdown einer Prop-Firm. Sie hängt von drei Zahlen ab: deiner Trefferquote, wie groß deine Gewinne im Vergleich zu deinen Verlusten sind (CRV) und wie viel deines Kontos du pro Trade riskierst."
            },
            "1": {
              "q": "Wie funktioniert der Rechner?",
              "a": "Er führt eine Monte-Carlo-Simulation durch: 10.000 Konten machen jeweils deine Anzahl an Trades, und jeder Trade wird mit deiner Trefferquote zufällig als Gewinn oder Verlust gezogen. Ein Gewinn bringt dein Risiko mal das CRV, ein Verlust kostet dein Risiko. Die Ruinwahrscheinlichkeit ist der Anteil der Konten, die irgendwann die Ruin-Schwelle berührt haben. Die Zufallszahlen stammen aus einem festen Seed, daher liefern gleiche Eingaben immer dasselbe Ergebnis."
            },
            "2": {
              "q": "Kann eine Strategie mit positiver Expectancy trotzdem ruiniert werden?",
              "a": "Ja. Die Expectancy sagt dir, was im Schnitt über viele Trades passiert, aber du tradest eine einzige Abfolge von Trades, nicht den Durchschnitt. Mit 50 % Trefferquote und 1,5R-Gewinnern liegt die Expectancy bei +0,25R pro Trade – und trotzdem verliert bei 10 % Risiko pro Trade etwa jedes fünfte Konto innerhalb von 500 Trades die Hälfte seines Kontostands, bevor sich der Edge zeigt. Das Risiko pro Trade zu senken ist der direkteste Weg, die Ruinwahrscheinlichkeit zu senken."
            },
            "3": {
              "q": "Welche Ruin-Schwelle sollte ich für eine Prop-Firm-Challenge nehmen?",
              "a": "Nimm den Max-Drawdown der Firma: 10 % bei den meisten zweistufigen Challenges. Wähle „Startkapital“ für ein statisches Limit und „Höchststand“ für ein trailing Limit. Das tägliche Verlustlimit ist eine eigene Regel; der Rechner für die Prop-Firm-Bestehenswahrscheinlichkeit simuliert beides gleichzeitig."
            },
            "4": {
              "q": "Warum sind echte Ergebnisse riskanter, als der Rechner zeigt?",
              "a": "Die Simulation gibt jedem Gewinn dieselbe Größe und jedem Verlust dieselbe Größe und behandelt Trades als unabhängig voneinander. Echte Trades schwanken in der Größe, Verluste können durch Slippage größer ausfallen als geplant, und Verlusttrades kommen oft gehäuft, wenn sich der Markt ändert. Sieh das Ergebnis als Untergrenze für das echte Risiko."
            }
          },
          "rel": {
            "0": "Positionsgrößenrechner →",
            "1": "Prop-Firm-Bestehenswahrscheinlichkeit →",
            "2": "Expectancy erklärt →",
            "3": "Hebel- und Margin-Rechner →",
            "4": "Drawdown-Recovery-Rechner →",
            "5": "Zinseszinsrechner →",
            "6": "Risk of Ruin erklärt →"
          },
          "cta": {
            "h": "Teste es mit deinen echten Zahlen.",
            "p": "Wawe Journal berechnet deine Trefferquote, deinen durchschnittlichen Gewinn und Verlust und deinen Max-Drawdown aus jedem Trade, den du erfasst oder synchronisierst. So stammen die Eingaben hier aus Fakten statt aus Hoffnungen. Kostenlos starten.",
            "btn": "Kostenlos starten"
          }
        },
        "dd": {
          "crumb": "Drawdown-Rechner",
          "app_name": "Prop-Firm Drawdown-Rechner",
          "app_desc": "Kostenloser Rechner für Tagesverlustlimits und statischen oder Trailing-Max-Drawdown bei Prop-Firms, mit Presets für FTMO-, FundedNext- und FundingPips-Challenges.",
          "h1": "Prop-Firm Drawdown-Rechner",
          "lead": "Wähle Firma, Phase und Kontogröße, gib die Zahlen von heute ein und sieh genau, wo dein Tagesverlustlimit und dein max. Drawdown liegen – und wie viel du heute noch verlieren kannst, bevor eine Regel bricht.",
          "form_h": "Deine Challenge",
          "today": "Heute",
          "equity": "Aktuelles Equity (Kontostand + offener G/V)",
          "daystart": "Kontostand zu Tagesbeginn",
          "peak": "Bisher höchster Kontostand zum Tagesende",
          "peak_hint": "Der Trailing-Drawdown folgt deinem besten Tagesschluss, nicht Intraday-Hochs.",
          "kpi": "Heute noch verlierbar",
          "room_empty": "Gib deine Zahlen ein, um zu sehen, wie viel Spielraum dir bleibt, bevor eine Regel bricht.",
          "daily_h": "Tagesverlustlimit",
          "max_h": "Max. Drawdown",
          "target_h": "Gewinnziel",
          "row": {
            "limit": "Limit heute",
            "floor": "Equity muss darüber bleiben",
            "used": "Heute bisher verloren",
            "type": "Art",
            "stop": "Stop-Level (darunter scheitert das Konto)",
            "dist": "Abstand in % des Startkontostands",
            "next": "Stop morgen, wenn der Tag hier schließt",
            "target_bal": "Zielkontostand",
            "target_left": "Noch nötig"
          },
          "disc": "Eine Schätzung zur Planung, keine Anlageberatung. Firmennamen sind Marken ihrer jeweiligen Inhaber. Wawe Journal ist weder mit ihnen verbunden noch von ihnen unterstützt. Regeln können sich ändern – gleiche die Zahlen mit deiner Firma ab.",
          "rules_h": "Zwei Verlustregeln entscheiden jede Challenge. <span class=\"dim\">So wird jede davon gemessen.</span>",
          "rules": {
            "0": {
              "t": "Tagesverlustlimit",
              "d": "Der Höchstbetrag, den du an einem Handelstag verlieren darfst. Er wird ab dem Kontostand zu Tagesbeginn gezählt und meist auf Equity-Basis geprüft, offene Trades zählen also mit. Der Betrag ist entweder fest vom Startkontostand abgeleitet (5 % von 100.000 $ sind jeden Tag 5.000 $) oder ein Anteil des Kontostands zu Tagesbeginn, der nach Gewinntagen wächst. Er wird beim täglichen Reset der Firma zurückgesetzt."
            },
            "1": {
              "t": "Max. Drawdown",
              "d": "Der tiefste Stand, den dein Konto je erreichen darf. Bei einem statischen Limit von 10 % auf 100.000 $ liegt der Stop die ganze Challenge über bei 90.000 $. Bei einem Trailing-Limit folgt der Stop deinem besten Ergebnis, zurückgegebene Gewinne zählen also gegen dich."
            }
          },
          "sv_h": "Statischer vs. Trailing-Drawdown <span class=\"dim\">auf einem Konto mit 100.000 $ und 10 % Limit.</span>",
          "sv": {
            "0": {
              "t": "Statisch",
              "d": "Der Stop liegt vom ersten bis zum letzten Tag bei 90.000 $. 4.000 $ Gewinn zu machen und wieder abzugeben, verschiebt ihn nicht. Du kennst den Worst Case immer im Voraus."
            },
            "1": {
              "t": "Trailing zum Tagesende",
              "d": "Der Stop ist dein höchster Kontostand zum Tagesschluss minus 10.000 $. Schließt ein Tag bei 104.000 $, steigt der Stop auf 94.000 $ und sinkt nie wieder. Intraday-Hochs zählen nicht, nur der Kontostand beim täglichen Reset."
            },
            "2": {
              "t": "Trailing mit Lock",
              "d": "Manche Firmen beenden das Trailing, sobald der Stop den Startkontostand erreicht. Danach liegt deine Untergrenze dauerhaft bei 100.000 $ – wie ein statisches Limit oberhalb von Break-even. Wähle in den Regeln „Startkontostand“, um das abzubilden."
            }
          },
          "sv_note": "Der Rechner zieht einen Trailing-Stop nur zum Tagesende nach, genau wie der Prop-Firm-Tracker von Wawe Journal. Trailt deine Firma intraday auf Equity-Basis, kann dein echter Stop höher liegen.",
          "presets_h": "Preset-Regeln, <span class=\"dim\">die der Rechner verwendet.</span>",
          "presets_lead": "Das sind die Presets des Prop-Firm-Trackers von Wawe Journal",
          "last_checked": "zuletzt geprüft am",
          "presets_lead2": "Regeln können sich ändern – gleiche die Zahlen mit deiner Firma ab. Für jede andere Firma wählst du „Eigene Regeln“ und gibst ihre Limits ein.",
          "th": {
            "preset": "Vorlage",
            "phase": "Phase",
            "target": "Ziel",
            "daily": "Tagesverlust",
            "max": "Max. Verlust",
            "reset": "Täglicher Reset"
          },
          "tbl": {
            "of_start": "vom Startkontostand",
            "of_day_start": "vom Kontostand zu Tagesbeginn",
            "static": "statisch",
            "trail": "Trailing (Tagesende)",
            "trail_lock": "Trailing (Tagesende), Lock beim Start",
            "trail_intraday": "Trailing (intraday)",
            "trail_intraday_lock": "Trailing (intraday), Lock beim Start",
            "none": "Keins",
            "server_time": "Serverzeit der Plattform"
          },
          "pct": {
            "1": "1 %",
            "2": "2 %",
            "3": "3 %",
            "4": "4 %",
            "5": "5 %",
            "6": "6 %",
            "7": "7 %",
            "8": "8 %",
            "9": "9 %",
            "10": "10 %",
            "12": "12 %",
            "15": "15 %",
            "20": "20 %",
            "4_5": "4,5 %"
          },
          "tm_note": "Firmennamen sind Marken ihrer jeweiligen Inhaber. Wawe Journal ist weder mit ihnen verbunden noch von ihnen unterstützt.",
          "faq_h": "Fragen zum Drawdown-Rechner",
          "faq": {
            "0": {
              "q": "Was ist der Unterschied zwischen statischem und Trailing-Drawdown?",
              "a": "Ein statischer max. Drawdown ist eine feste Untergrenze: Auf einem Konto mit 100.000 $ und 10 % Limit scheiterst du, wenn das Equity unter 90.000 $ fällt – egal, wie viel du vorher verdient hast. Ein Trailing-Drawdown zum Tagesende folgt deinem höchsten Schlusskontostand: Hat dein bester Tag bei 104.000 $ geschlossen, steigt die Untergrenze auf 94.000 $ und sinkt nie wieder. Manche Firmen stoppen das Trailing, sobald die Untergrenze den Startkontostand erreicht."
            },
            "1": {
              "q": "Wird das Tagesverlustlimit auf Kontostand oder Equity gemessen?",
              "a": "Die meisten Firmen prüfen den Tagesverlust auf Equity-Basis, also inklusive offener Trades, gegen den Kontostand zu Tagesbeginn. Deshalb fragt dieser Rechner nach deinem aktuellen Equity. Der Limitbetrag selbst ist entweder ein fester Anteil des Startkontostands (das FTMO-Preset nutzt jeden Tag 5 % von 100.000 $ = 5.000 $) oder ein Anteil des Kontostands zu Tagesbeginn (die FundingPips-Presets)."
            },
            "2": {
              "q": "Wann wird das Tagesverlustlimit zurückgesetzt?",
              "a": "Beim täglichen Reset der Firma, meist um Mitternacht in der Zeitzone der Firma oder des Handelsservers. Die Presets nutzen Mitternacht Prager Zeit für FTMO, UTC+3 für FundingPips und die Serverzeit deiner Plattform für FundedNext. Der Rechner zeigt den Reset für das gewählte Preset."
            },
            "3": {
              "q": "Brauche ich ein Konto, um den Rechner zu nutzen?",
              "a": "Nein. Der Rechner läuft in deinem Browser, und nichts, was du eingibst, wird gesendet oder gespeichert. Wenn du dieselben Zahlen automatisch aus deinen Trades aktualisiert haben willst, berechnet sie der Prop-Firm-Tracker von Wawe Journal mit derselben Regel-Engine aus deinem Journal."
            },
            "4": {
              "q": "Warum zeigt das Dashboard meiner Firma vielleicht eine andere Zahl?",
              "a": "Firmen unterscheiden sich bei Details wie Kommissionen und Swaps, Intraday- oder Tagesend-Trailing und der genauen Reset-Zeit, und sie passen ihre Regeln an. Nutze das Ergebnis als Planungswert und prüfe die Limits bei deiner Firma. Regeln können sich ändern – gleiche die Zahlen mit deiner Firma ab."
            }
          },
          "rel": {
            "pp": "Rechner für die Bestehenswahrscheinlichkeit →",
            "tracker": "Prop-Firm-Tracker →",
            "pricing": "Pläne und Preise →",
            "news": "Prop-Firm-Regeln für News-Trading (EN) →",
            "ddr": "Drawdown-Recovery-Rechner →",
            "cons": "Konsistenzregel-Rechner →",
            "guide": "Statischer vs. Trailing Drawdown →"
          },
          "cta_h": "Lass das Journal rechnen.",
          "cta_p": "Der Prop-Firm-Tracker von Wawe Journal berechnet Tagesverlust und Drawdown aus jedem Trade neu, den du erfasst oder synchronisierst. Der Einstieg ist kostenlos.",
          "cta_btn": "Kostenlos starten"
        },
        "pp": {
          "crumb": "Bestehenswahrscheinlichkeit",
          "app_name": "Rechner für die Bestehenswahrscheinlichkeit von Prop-Firm-Challenges",
          "app_desc": "Kostenloser Monte-Carlo-Rechner, der die Chance schätzt, eine Prop-Firm-Challenge zu bestehen – aus Trefferquote, durchschnittlichem Gewinn und Verlust, Risiko pro Trade und Trades pro Tag.",
          "h1": "Prop-Firm-Challenge bestehen: Wahrscheinlichkeitsrechner",
          "lead": "Gib Trefferquote, durchschnittlichen Gewinn und Verlust, Risiko und Trades pro Tag ein. Eine Monte-Carlo-Simulation spielt deine Challenge tausendfach durch und zeigt, wie oft du bestehst – und welche Regel sie beendet, wenn nicht.",
          "form_h": "Deine Challenge",
          "trading": "Dein Trading",
          "unit": "Gewinne und Verluste eingeben in",
          "wr": "Trefferquote (%)",
          "tpd": "Trades pro Tag",
          "win": "Durchschnittlicher Gewinn (R)",
          "loss": "Durchschnittlicher Verlust (R)",
          "risk": "Risiko pro Trade (% des Kontos)",
          "risk_hint": "1R = 1.000 $ auf diesem Konto.",
          "kpi": "Bestehenswahrscheinlichkeit",
          "running": "Simulation läuft…",
          "stat": {
            "daily": "<i class=\"tl-dot tl-c-daily\"></i>Gescheitert am Tagesverlust",
            "max": "<i class=\"tl-dot tl-c-max\"></i>Gescheitert am max. Drawdown",
            "open": "Ziel nicht rechtzeitig erreicht",
            "days": "Median der Handelstage bis zum Ziel"
          },
          "risk_h": "Gleiche Trades, anderes Risiko",
          "th": {
            "risk": "Risiko",
            "pass": "Bestanden",
            "daily": "Tagesverlust",
            "max": "Max. DD"
          },
          "row": {
            "exp": "Erwartetes Ergebnis pro Trade",
            "streak": "Verlusttrades an einem Tag, die das Tageslimit brechen",
            "runs": "Simulierte Challenges"
          },
          "disc": "Eine Schätzung auf Basis einer synthetischen Stichprobe aus deinen Eingaben (240 Trades mit exakt deiner Trefferquote und deinem durchschnittlichen Gewinn und Verlust), kein Versprechen und keine Anlageberatung. Firmennamen sind Marken ihrer jeweiligen Inhaber. Wawe Journal ist weder mit ihnen verbunden noch von ihnen unterstützt. Regeln können sich ändern – gleiche die Zahlen mit deiner Firma ab.",
          "how_h": "So funktioniert die Simulation <span class=\"dim\">in drei Schritten.</span>",
          "how": {
            "0": {
              "t": "Eine Trade-Stichprobe aus deinen Zahlen",
              "d": "Deine Trefferquote, dein durchschnittlicher Gewinn und dein durchschnittlicher Verlust werden zu einer Stichprobe von 240 Trades. Im R-Modus ist 1R dein Risiko pro Trade als Anteil des Kontos; im $-Modus gibst du die Beträge direkt ein."
            },
            "1": {
              "t": "Tausende Challenges",
              "d": "Die Challenge wird pro Risikostufe 2.000-mal durchgespielt. Jeder Tag platziert deine Trades pro Tag, jeder Trade wird zufällig gezogen, und jede Regel wird nach jedem Trade und bei jedem Tagesschluss geprüft."
            },
            "2": {
              "t": "Wie sie endet",
              "d": "Jeder Durchlauf endet mit Bestehen, einem Verstoß gegen das Tagesverlustlimit, einem Verstoß gegen den max. Drawdown oder ohne Ergebnis im Zeitfenster (die maximalen Handelstage der Firma oder 60 Handelstage, wenn es kein Limit gibt)."
            }
          },
          "how_note": "Die Engine ist dieselbe, die der Prop-Firm-Tracker und der KI-Coach von Wawe Journal mit echten Trades nutzen. Sobald das Ziel erreicht ist, gilt ein Durchlauf als bestanden; verbleibende Mindest-Handelstage gelten als mit minimalen Trades erfüllt.",
          "odds_h": "Was deine Chancen <span class=\"dim\">am stärksten bewegt.</span>",
          "odds": {
            "0": {
              "t": "Risiko pro Trade im Verhältnis zum Tageslimit",
              "d": "Mit 1 % Risiko und 5 % Tageslimit brauchst du sechs volle Verluste an einem Tag, um zu scheitern. Bei 2,5 % Risiko reichen drei. Die meisten gescheiterten Challenges sind ein schlechter Tag, kein schlechter Monat."
            },
            "1": {
              "t": "Edge, nicht nur die Trefferquote",
              "d": "Eine Trefferquote von 40 % mit 2R-Gewinnern hat einen besseren Erwartungswert als 60 % mit 0,5R-Gewinnern. Ein negativer Erwartungswert besteht selten, egal wie klein das Risiko ist; ein positiver besteht öfter, wenn das Risiko Platz für Verlustserien lässt."
            }
          },
          "faq_h": "Fragen zur Bestehenswahrscheinlichkeit",
          "faq": {
            "0": {
              "q": "Wie wird die Wahrscheinlichkeit berechnet, die Challenge zu bestehen?",
              "a": "Mit einer Monte-Carlo-Simulation. Der Rechner spielt den Rest der Challenge pro Risikostufe 2.000-mal durch. Jeder simulierte Tag platziert deine Anzahl an Trades, jeder zufällig aus einer Trade-Stichprobe gezogen, und prüft die Regeln wie der Prop-Firm-Tracker von Wawe Journal: Tagesverlust auf das laufende Intraday-Ergebnis, statischer oder Trailing-Max-Drawdown zum Tagesende, Gewinnziel, maximale Handelstage und Konsistenzregel. Die Bestehenswahrscheinlichkeit ist der Anteil der Durchläufe, die das Ziel ohne Regelverstoß erreichen."
            },
            "1": {
              "q": "Warum wird eine synthetische Trade-Stichprobe verwendet?",
              "a": "Der Simulator braucht eine Liste von Trades. Hier baut er aus deinen Eingaben 240 Trades: exakt deine Trefferquote, jeder Gewinn so groß wie dein durchschnittlicher Gewinn und jeder Verlust so groß wie dein durchschnittlicher Verlust, verteilt auf deine Trades pro Tag. Echte Trades schwanken in der Größe und kommen in Serien, daher streuen echte Ergebnisse stärker als diese Schätzung. In Wawe Journal läuft dieselbe Simulation stattdessen mit deinen eigenen geschlossenen Trades."
            },
            "2": {
              "q": "Ist das Ergebnis eine Garantie, dass ich bestehe?",
              "a": "Nein. Es ist eine Schätzung aus den Zahlen, die du eingibst, kein Versprechen und keine Anlageberatung. Sie nimmt an, dass deine Trefferquote und deine Trade-Größen über die ganze Challenge gleich bleiben, was selten passiert. Nutze sie, um Risikoeinstellungen zu vergleichen und zu sehen, welche Regel die Challenge am wahrscheinlichsten beendet."
            },
            "3": {
              "q": "Warum besteht man mit kleinerem Risiko pro Trade oft häufiger?",
              "a": "Weil Tagesverlustlimit und max. Drawdown Verlustserien bestrafen, nicht Durchschnittsergebnisse. Mit kleinerem Risiko braucht es mehr Verluste in Folge, um ein Limit zu brechen, also überleben mehr Durchläufe lange genug, um das Ziel zu erreichen. Die Tabelle unter dem Ergebnis zeigt dieselben Trades bei 50 %, 75 %, 100 % und 125 % deines Risikos."
            },
            "4": {
              "q": "Kann ich das mit meinen echten Trades laufen lassen?",
              "a": "Ja. Sobald eine Challenge mindestens 20 Trades hat, führt der Prop-Firm-Tracker von Wawe Journal dieselbe Simulation mit den geschlossenen Trades in deinem Journal aus und zeigt die Bestehenswahrscheinlichkeit auf deinem Dashboard. Der Einstieg ist kostenlos."
            }
          },
          "rel": {
            "dd": "Drawdown-Rechner →",
            "tracker": "Prop-Firm-Tracker →",
            "pricing": "Pläne und Preise →",
            "cons": "Konsistenzregel-Rechner →"
          },
          "cta_h": "Lass es mit deinen echten Trades laufen.",
          "cta_p": "Der Prop-Firm-Tracker von Wawe Journal führt diese Simulation mit deinen eigenen geschlossenen Trades aus und zeigt das Ergebnis auf deinem Dashboard. Der Einstieg ist kostenlos.",
          "cta_btn": "Kostenlos starten"
        },
        "propf": {
          "legend": "Firma und Konto",
          "firm": "Prop-Firm-Preset",
          "custom": "Eigene Regeln",
          "phase": "Phase",
          "size": "Kontogröße",
          "other": "Anderer Betrag",
          "size_other": "Andere Kontogröße ($)",
          "rules": "Verwendete Regeln",
          "target": "Gewinnziel (%)",
          "daily": "Tagesverlustlimit (%)",
          "daily_base": "Tageslimit in % von",
          "base_initial": "Startkontostand (fester Betrag)",
          "base_day": "Kontostand zu Tagesbeginn",
          "max": "Maximaler Verlust (%)",
          "max_type": "Art des Maximalverlusts",
          "static": "Statisch",
          "trailing": "Trailing (Tagesende)",
          "trailing_intraday": "Trailing (intraday)",
          "lock": "Trailing-Stop steigt nicht mehr ab",
          "lock_none": "Nie (trailt weiter)",
          "lock_start": "Startkontostand",
          "min_days": "Min. Handelstage",
          "max_days": "Max. Handelstage",
          "consistency": "Konsistenz: bester Tag max. % des Gesamtgewinns",
          "note": "Die Preset-Werte stammen aus dem Prop-Firm-Tracker von Wawe Journal. Regeln können sich ändern – gleiche die Zahlen mit deiner Firma ab.",
          "ph": {
            "phase_1_challenge": "Phase 1 (Challenge)",
            "phase_2_verification": "Phase 2 (Verification)",
            "funded_ftmo_trader": "Funded-Konto (FTMO Trader)",
            "phase_1_single_phase": "Phase 1 (einphasig)",
            "phase_1": "Phase 1",
            "phase_2": "Phase 2",
            "funded": "Funded-Konto",
            "phase_1_student": "Phase 1 (Student)",
            "phase_2_practitioner": "Phase 2 (Practitioner)",
            "funded_master": "Funded-Konto (Master)",
            "phase_1_bem_one": "Phase 1 (BEM One)",
            "phase_1_one_only": "Phase 1 (One-Only)",
            "step_1": "Stufe 1",
            "step_2": "Stufe 2",
            "step_3": "Stufe 3",
            "funded_pro": "Funded-Konto (Pro)",
            "funded_qualified": "Funded-Konto (Qualified)",
            "phase_1_alpha_one": "Phase 1 (Alpha One)",
            "phase_1_e8_one": "Phase 1 (E8 One)",
            "phase_1_1_step": "Phase 1 (1-Step)",
            "phase_1_one_phase": "Phase 1 (einphasig)",
            "trading_combine": "Trading Combine",
            "express_funded_xfa": "Express Funded (XFA)",
            "evaluation_eod": "Evaluation (EOD)",
            "performance_account_pa": "Performance Account (PA)",
            "evaluation_intraday": "Evaluation (Intraday)",
            "evaluation": "Evaluation",
            "sim_funded": "Sim Funded",
            "test": "Test",
            "pro_account": "PRO-Konto",
            "growth_evaluation": "Growth-Evaluation"
          }
        },
        "pricing": {
          "crumb": "Preise",
          "h1": "Einfache Preise. Starte kostenlos.",
          "lead": "Backtesting, Prop-Firm-Tracking, cTrader- und MetaTrader-Sync und der KI-Coach sind in jedem Plan enthalten. Pro ist für Trader mit mehreren Konten und Strategien.",
          "monthly": "Monatlich",
          "yearly": "Jährlich · 31 % sparen",
          "starter": {
            "tag": "Starter",
            "forever": "für immer",
            "desc": "Alles, was du für den Start ins Trading-Journal brauchst.",
            "cta": "Kostenlos starten",
            "f0": "Unbegrenzte Trade-Erfassung & Kalender",
            "f1": "CSV- & Broker-Import, cTrader- & MetaTrader-Auto-Sync",
            "f2": "Kernanalysen",
            "f3": "1 Backtest-Konto",
            "f4": "1 Prop-Firm-Regel-Tracker",
            "f5": "KI-Coach mit täglichem Nachrichtenkontingent"
          },
          "pro": {
            "tag": "Pro · am beliebtesten",
            "per_month": "/ Monat",
            "per_year": "/ Jahr",
            "desc_m": "Für Trader mit mehreren Konten und Strategien.",
            "desc_y": "Etwa 8,25 $ im Monat, 31 % weniger als monatlich.",
            "cta": "Pro holen",
            "f0": "Alles aus Starter",
            "f1": "Täglich mehr KI-Coach-Nachrichten",
            "f2": "Bis zu 10 Backtest-Konten",
            "f3": "Bis zu 10 Prop-Firm-Regel-Tracker",
            "f4": "Strategievergleich & erweiterte Analysen",
            "f5": "Overtrading- & Tagesverlust-Warnungen"
          },
          "note": "Preise in USD. Kartenzahlungen verlängern sich, bis du kündigst; Krypto-Zahlungen decken einen Zeitraum ab.",
          "compare_h2": "Alle Funktionen im Vergleich",
          "th_feature": "Funktion",
          "th_starter": "Starter",
          "th_pro": "Pro",
          "rel_backtest": "Backtesting →",
          "rel_prop": "Prop-Firm-Tracker →",
          "rel_coach": "KI-Coach →",
          "faq_h2": "Fragen zu den Preisen",
          "terms": "Alle Bedingungen: <a href=\"/terms\">Nutzungsbedingungen</a> · <a href=\"/privacy\">Datenschutzerklärung</a>",
          "cta_h2": "Dein Journal ist nur eine Minute entfernt.",
          "cta_p": "Starte mit dem kostenlosen Plan und upgrade erst, wenn du mehr brauchst.",
          "cta_btn": "Kostenlos starten",
          "rows": {
            "0": {
              "f": "Trade-Erfassung & G/V-Kalender",
              "p": "Unbegrenzt",
              "s": "Unbegrenzt"
            },
            "1": {
              "f": "Import (MetaTrader 4/5, TradingView, Binance, Bybit, IBKR, XTB, OANDA, CSV, Excel)",
              "p": "Inklusive",
              "s": "Inklusive"
            },
            "2": {
              "f": "cTrader- & MetaTrader-Auto-Sync",
              "p": "Inklusive",
              "s": "Inklusive"
            },
            "3": {
              "f": "Kernanalysen (Gewinnquote, Profit Factor, Erwartungswert, Drawdown)",
              "p": "Inklusive",
              "s": "Inklusive"
            },
            "4": {
              "f": "Strategievergleich & erweiterte Analysen",
              "p": "Inklusive"
            },
            "5": {
              "f": "KI-Coach",
              "p": "Täglich mehr Nachrichten",
              "s": "Tageskontingent"
            },
            "6": {
              "f": "Backtest-Konten",
              "p": "Bis zu 10",
              "s": "1"
            },
            "7": {
              "f": "Trades in Backtests mit Echtdaten",
              "p": "Unbegrenzt",
              "s": "Monatskontingent"
            },
            "8": {
              "f": "Zeichnungen in Backtest-Charts",
              "p": "In deinem Konto gespeichert",
              "s": "Für die Sitzung gespeichert"
            },
            "9": {
              "f": "Prop-Firm-Regel-Tracker",
              "p": "Bis zu 10",
              "s": "1"
            },
            "10": {
              "f": "Overtrading- & Tagesverlust-Warnungen",
              "p": "Inklusive"
            },
            "11": {
              "f": "Anpassbare Dashboard-Charts",
              "p": "Inklusive"
            },
            "12": {
              "f": "Journale (eins pro Konto)",
              "p": "Bis zu 10",
              "s": "2"
            },
            "13": {
              "f": "Trades per Screenshot mit KI hinzufügen",
              "p": "Höheres Tageskontingent",
              "s": "Tageskontingent, gemeinsam mit dem Coach"
            }
          },
          "faq": {
            "0": {
              "q": "Ist Wawe Journal wirklich kostenlos?",
              "a": "Ja. Der Starter-Plan ist unbegrenzt kostenlos und braucht keine Karte. Er umfasst unbegrenzte Trade-Erfassung, Importe, cTrader- und MetaTrader-Auto-Sync, Kernanalysen, ein Backtest-Konto, einen Prop-Firm-Tracker und den KI-Coach mit täglichem Nachrichtenkontingent."
            },
            "1": {
              "q": "Was bringt Pro zusätzlich?",
              "a": "Täglich mehr KI-Coach-Nachrichten, bis zu 10 Backtest-Konten und 10 Prop-Firm-Tracker, unbegrenzte Trades in Backtests mit Echtdaten, gespeicherte Chart-Zeichnungen, Strategievergleich und erweiterte Analysen, Overtrading- und Tagesverlust-Warnungen sowie ein anpassbares Dashboard."
            },
            "2": {
              "q": "Wie kann ich bezahlen?",
              "a": "Per Kredit- oder Debitkarte (abgewickelt über Creem, verlängert sich automatisch, bis du kündigst) oder per Kryptowährung (abgewickelt über NOWPayments, eine einmalige Vorauszahlung für einen Zeitraum ohne Verlängerung)."
            },
            "3": {
              "q": "Kann ich kündigen oder eine Rückerstattung bekommen?",
              "a": "Ein Kartenabo kannst du jederzeit in deinen Kontoeinstellungen kündigen; Pro bleibt bis zum Ende des bezahlten Zeitraums aktiv. Wenn du mit Pro nicht zufrieden bist, kannst du innerhalb von 14 Tagen nach deiner ersten Zahlung per E-Mail an support@wawejournal.com eine volle Rückerstattung beantragen."
            },
            "4": {
              "q": "Wie viel spare ich mit dem Jahresplan?",
              "a": "Der Jahresplan kostet 99 $ im Jahr, etwa 8,25 $ im Monat, verglichen mit 144 $ für zwölf Monatszahlungen: rund 31 % weniger."
            }
          }
        },
        "prop": {
          "crumb": "Prop-Firm-Tracker",
          "h1": "Bestehe die Challenge. Behalte jede Regel in Echtzeit im Blick.",
          "lead": "Der Prop-Firm-Tracker von Wawe Journal prüft deine Trades gegen das Regelwerk deiner Firma: Tagesverlustlimit, maximaler Drawdown, Gewinnziel und Handelstage. Du siehst, wie viel Spielraum dir bleibt, bevor ein schlechter Tag die Challenge beendet.",
          "cta_track": "Challenge kostenlos tracken",
          "cta_plans": "Pläne ansehen",
          "presets_title": "34 fertige Presets für 17 Forex- &amp; Futures-Firms <span class=\"dim\">und eine eigene Vorlage für jede andere Firma.</span>",
          "custom_chip": "Eigene Regeln für jede Firma",
          "note": "Firmennamen sind Marken ihrer jeweiligen Inhaber. Wawe Journal ist weder mit ihnen verbunden noch von ihnen unterstützt.",
          "rules_title": "Jede Regel, die eine Challenge scheitern lassen kann, <span class=\"dim\">im Blick.</span>",
          "rules": {
            "0": {
              "t": "Tagesverlustlimit",
              "d": "So gemessen, wie deine Firma es misst: ab dem Startkontostand des Tages und mit der eigenen Reset-Zeitzone der Firma (zum Beispiel Mitternacht in Prag bei FTMO)."
            },
            "1": {
              "t": "Maximaler Drawdown",
              "d": "Statischer oder Trailing-Drawdown auf Tagesendbasis, mit dem genauen Stop-Level und dem verbleibenden Abstand dazu."
            },
            "2": {
              "t": "Gewinnziel",
              "d": "Fortschritt zum Ziel der aktuellen Phase, in Geld und Prozent."
            },
            "3": {
              "t": "Handelstage und Konsistenz",
              "d": "Mindest-Handelstage und, falls die Firma eine hat, eine Konsistenzregel, die begrenzt, wie viel des Gewinns von einem einzelnen Tag stammen darf."
            },
            "4": {
              "t": "Phasen",
              "d": "Wechsle mit einem Klick von Phase 1 zur Verifizierung und zum Funded-Konto und behalte deine angepassten Regeln oder nimm die Standardwerte der nächsten Phase."
            },
            "5": {
              "t": "Bestehenswahrscheinlichkeit",
              "d": "Eine Monte-Carlo-Simulation des Rests der Challenge, aufgebaut aus deinen eigenen Trades, zeigt deine Chancen auf das Bestehen."
            }
          },
          "steps_title": "Stoppe die Abwärtsspirale <span class=\"dim\">bevor sie beginnt.</span>",
          "steps_lead": "Die meisten Challenges scheitern an einem emotionalen Tag, nicht an einer schlechten Strategie. Der Tracker zeigt vor jedem Trade, wie viel Tagesverlust und Drawdown noch übrig sind, Pro ergänzt Overtrading- und Tagesverlust-Warnungen, und der <a href=\"/#coach\">KI-Coach</a> kennt deine aktiven Challenges, sodass du ihn fragen kannst, wie viel Risiko heute noch übrig ist.",
          "steps": {
            "0": {
              "t": "Verbinden oder importieren",
              "d": "Synchronisiere cTrader oder MetaTrader 4/5 automatisch oder importiere einen CSV- oder Excel-Kontoauszug."
            },
            "1": {
              "t": "Wähle deine Firma und Größe",
              "d": "Wähle das Preset, die Phase und die Kontogröße, von 5.000 $ bis 200.000 $ oder einen eigenen Kontostand."
            },
            "2": {
              "t": "Handle mit den Zahlen im Blick",
              "d": "Die Karte im Dashboard zeigt jede Regel als Anzeige, sodass du immer weißt, was noch übrig ist."
            }
          },
          "faq_title": "Fragen zum Prop-Firm-Tracker",
          "faq": {
            "0": {
              "q": "Welche Prop-Firms werden unterstützt?",
              "a": "Wawe Journal bietet 34 fertige Regel-Presets für 17 Forex/CFD- und Futures-Prop-Firms – darunter FTMO, FundedNext, FundingPips, BEM Funding, The5ers, Alpha Capital, E8 Markets, BrightFunded, Blueberry Funded, Maven Trading, FXIFY, Goat Funded Trader, Topstep, Apex Trader Funding, MyFundedFutures, Take Profit Trader und Tradeify. Für jede andere Firma startest du mit der eigenen Vorlage und gibst Tagesverlust, Drawdown, Ziel und Reset-Zeitzone selbst ein."
            },
            "1": {
              "q": "Sind die Regel-Presets immer aktuell?",
              "a": "Die Presets werden mit den öffentlichen Regeln jeder Firma abgeglichen, aber Firmen ändern ihre Bedingungen. Jeder Wert bleibt editierbar, prüfe die Zahlen also im Dashboard deiner Firma und passe sie bei Bedarf an. Wawe Journal ist mit keiner Prop-Firm verbunden."
            },
            "2": {
              "q": "Woher bekommt der Tracker meine Trades?",
              "a": "Aus deinem Journal: Verbinde MetaTrader 4/5 oder cTrader für die automatische Synchronisierung, importiere den Kontoauszug eines anderen Brokers oder erfasse Trades von Hand. Der Tracker berechnet jede Regel aus diesen Trades neu."
            },
            "3": {
              "q": "Ist der Prop-Firm-Tracker kostenlos?",
              "a": "Ja. Der kostenlose Starter-Plan enthält einen Prop-Firm-Regel-Tracker. Pro erlaubt bis zu zehn, für Trader, die mehrere Challenges oder Funded-Konten gleichzeitig betreiben."
            },
            "4": {
              "q": "Was ist die Bestehenswahrscheinlichkeit?",
              "a": "Sobald eine Challenge genug Trades hat, führt der Tracker mit deinen eigenen Trade-Ergebnissen eine Monte-Carlo-Simulation des Rests der Challenge durch und zeigt, wie oft du das Gewinnziel erreichen würdest, bevor du eine Regel brichst. Es ist eine Schätzung aus deinen bisherigen Trades, kein Versprechen."
            }
          },
          "related": {
            "0": "Drawdown-Rechner →",
            "1": "Bestehenswahrscheinlichkeits-Rechner →",
            "2": "Mit Backtest-Replay üben →",
            "3": "Pläne vergleichen →",
            "4": "Prop-Firm-Regeln für News-Trading (EN) →",
            "5": "Statischer vs. Trailing Drawdown →"
          },
          "cta_title": "Schütze dein Funded-Konto.",
          "cta_text": "Erstelle ein kostenloses Wawe Journal-Konto und füge in einer Minute deine erste Challenge hinzu.",
          "cta_start": "Kostenlos starten"
        },
        "btl": {
          "crumb": "Backtesting",
          "h1": "Teste deine Strategie, Kerze für Kerze.",
          "lead": "Mit dem Backtest-Replay von Wawe Journal gehst du in der Zeit zurück, tradest ein Setup hundertmal mit simulierten Orders und siehst in deinem Trading-Journal, ob es wirklich einen Vorteil hat. Kostenlos zum Start, direkt in deinem Browser.",
          "cta_primary": "Kostenlos mit Backtesting starten",
          "cta_secondary": "Pläne ansehen",
          "how": {
            "0": {
              "h": "Wähle deine Daten und das Startdatum",
              "p": "Erstelle ein Backtest-Konto, wähle ein Symbol, einen Zeitrahmen und das Datum, ab dem das Replay startet. Starte sofort mit synthetischen Daten oder verbinde cTrader für echte Kerzen."
            },
            "1": {
              "h": "Replay abspielen und traden",
              "p": "Gehe Kerze für Kerze vor oder spiele mit 0,1 bis 10 Kerzen pro Sekunde ab. Platziere Kauf- und Verkaufsorders mit Lotgröße, Stop-Loss und Take-Profit und sieh Risiko, Ertrag und R:R, bevor du klickst."
            },
            "2": {
              "h": "Ergebnisse auswerten",
              "p": "Jeder geschlossene Trade wird mit Kontostand, Equity und Statistiken erfasst. Verknüpfe ein Echtdaten-Konto mit einem Journal und analysiere die Trades neben deinen Live-Trades oder halte sie getrennt."
            },
            "h2a": "So funktioniert das Backtest-Replay",
            "h2b": "in drei Schritten."
          },
          "feat": {
            "0": {
              "h": "Sieben Zeitrahmen",
              "p": "M1, M5, M15, M30, H1, H4 und D1. Ändere den Zeitrahmen jederzeit während des Replays über die Symbolleiste."
            },
            "1": {
              "h": "Multi-Chart-Layouts",
              "p": "Ein Chart, zwei nebeneinander oder untereinander, ein 2×2-Raster oder ein großer Chart mit drei kleinen, jeder in seinem eigenen Zeitrahmen."
            },
            "2": {
              "h": "18 Zeichenwerkzeuge",
              "p": "Trendlinien mit Verlängerungen und Infolabel, horizontale und vertikale Linien, Strahlen, Pfeile, parallele Kanäle, Pitchforks, Fibonacci-Retracements und -Extensions, Rechtecke, Ellipsen, Dreiecke, ein Pinsel, Callouts, Long- und Short-Positionswerkzeuge, Text und ein Messwerkzeug. Kopieren, Einfügen und ein Magnet, der an Kerzen einrastet."
            },
            "3": {
              "h": "Sieben Indikatoren",
              "p": "Einfache und exponentielle gleitende Durchschnitte, Bollinger-Bänder, RSI, MACD, Stochastic und ATR, mit den Formeln von TradingView. Bis zu zehn gleichzeitig, jeder mit eigenen Einstellungen und Farben, Kerze für Kerze aktualisiert, während das Replay läuft. In jedem Plan kostenlos."
            },
            "4": {
              "h": "Realistische Kosten",
              "p": "Lege den Spread und die Kommission pro Lot fest. Stops müssen den Spread berücksichtigen, und die Kommission wird beim Schließen einer Position vom Kontostand abgezogen."
            },
            "5": {
              "h": "Zu jedem Datum springen",
              "p": "Springe im Replay zu einem bestimmten Datum, um einen Nachrichtentag, einen Trend oder eine Range erneut zu studieren. Das Replay pausiert, wenn es das Ende der Daten erreicht."
            },
            "6": {
              "h": "Einfache oder erweiterte Ansicht",
              "p": "Der einfache Modus zeigt nur den Chart, die Replay-Steuerung und das Order-Panel. Der erweiterte Modus öffnet alle Panels und Werkzeuge."
            },
            "h2a": "Ein vollständiger Chart-Arbeitsplatz,",
            "h2b": "gemacht zum Üben."
          },
          "data": {
            "0": {
              "h": "Synthetische Daten",
              "p": "In deinem Browser erzeugte Kerzen für EURUSD, GBPUSD, USDJPY, Gold (XAUUSD), Bitcoin und Ethereum. Ideal, um die Werkzeuge zu lernen und die Ausführung zu trainieren. Es sind keine echten Marktdaten, daher sind Ergebnisse damit nie ein Beweis für einen Vorteil."
            },
            "1": {
              "h": "Echte cTrader-Kerzen",
              "p": "Verbinde ein cTrader-Brokerkonto (nur Lesezugriff) und spiele dessen eigene Kurshistorie bis zum Vortag im Replay ab. Trades mit echten Daten können mit einem Journal verknüpft und mit deinen Live-Statistiken analysiert werden."
            },
            "h2a": "Synthetische oder echte Daten.",
            "h2b": "Du wählst pro Konto."
          },
          "plan": {
            "h2a": "Free vs. Pro",
            "h2b": "fürs Backtesting.",
            "th_feature": "Funktion",
            "th_starter": "Starter (kostenlos)",
            "th_pro": "Pro",
            "r0": {
              "l": "Backtest-Konten",
              "b": "Bis zu 10"
            },
            "r1": {
              "l": "Replay, Zeitrahmen, Multi-Chart, Orders mit SL/TP"
            },
            "included": "Enthalten",
            "r2": {
              "l": "Trades mit echten cTrader-Daten",
              "a": "Monatskontingent",
              "b": "Unbegrenzt"
            },
            "r3": {
              "l": "Chart-Zeichnungen",
              "a": "Für die Sitzung gespeichert",
              "b": "In deinem Konto gespeichert"
            },
            "note": "Alle Plandetails findest du auf der <a href=\"/pricing\">Preisseite</a>."
          },
          "faq": {
            "0": {
              "q": "Ist das Backtesting kostenlos?",
              "a": "Ja. Der kostenlose Starter-Plan enthält ein Backtest-Konto mit allen Replay-Funktionen. Pro erhöht das auf zehn Konten, hebt das monatliche Trade-Kontingent bei Echtdaten-Konten auf und speichert deine Chart-Zeichnungen in deinem Konto."
            },
            "1": {
              "q": "Woher kommen die Kerzendaten?",
              "a": "Du wählst pro Konto. Synthetische Daten werden in deinem Browser erzeugt, damit du sofort üben kannst; es sind keine echten Marktdaten. Für echte Kerzen verbindest du ein cTrader-Brokerkonto und spielst dessen eigene Kurshistorie bis zum Vortag im Replay ab."
            },
            "2": {
              "q": "Platziert das Backtesting Orders bei meinem Broker?",
              "a": "Nein. Jede Order in einem Backtest-Konto wird innerhalb von Wawe Journal simuliert. Es wird nie etwas an deinen Broker gesendet, und verbundene Brokerkonten sind schreibgeschützt."
            },
            "3": {
              "q": "Vermischen sich Backtest-Trades mit meinen Live-Statistiken?",
              "a": "Nur, wenn du das willst. Ein Echtdaten-Backtest-Konto kann mit einem Journal verknüpft werden, und du entscheidest, ob seine Trades getrennt oder zusammen mit dem Live-Trading angezeigt werden. Konten mit synthetischen Daten können nicht verknüpft werden, weil ihre Trades nicht aus echten Kursen stammen."
            },
            "4": {
              "q": "Welche Zeitrahmen und Symbole kann ich im Replay abspielen?",
              "a": "M1, M5, M15, M30, H1, H4 und D1. Synthetische Daten decken EURUSD, GBPUSD, USDJPY, Gold (XAUUSD), Bitcoin und Ethereum ab; mit cTrader spielst du die Symbole ab, die dein Broker anbietet."
            },
            "title": "Fragen zum Backtesting"
          },
          "rel": {
            "prop": "Prop-Firm-Regel-Tracker →",
            "coach": "KI-Trading-Coach →"
          },
          "cta": {
            "h": "Üben, bevor du Risiko eingehst.",
            "p": "Erstelle ein kostenloses Wawe Journal Konto und starte deinen ersten Backtest in einer Minute.",
            "btn": "Kostenlos starten"
          }
        },
        "coach": {
          "crumb": "KI-Trading-Coach",
          "h1": "Ein KI-Trading-Coach, der deine Trades kennt.",
          "lead": "Frag alles über dein Trading. Der Coach von Wawe Journal antwortet aus deinem eigenen Trading-Journal, mit deinen Trades, Strategien, Notizen, Prop-Challenges und Backtests, mit Zahlen, Tabellen und Charts statt allgemeiner Tipps.",
          "cta_meet": "Lern deinen Coach kostenlos kennen",
          "cta_examples": "Beispiel-Chats ansehen",
          "q_h2": "Fragen, die er beantwortet <span class=\"dim\">aus deinen eigenen Daten.</span>",
          "q": {
            "0": {
              "t": "„Wann geht mein Tag schief?“",
              "d": "Gewinnrate und G/V nach Trade-Nummer des Tages, damit du siehst, ob die Verluste beim 4. oder 5. Trade beginnen."
            },
            "1": {
              "t": "„Welche Emotionen kosten mich Geld?“",
              "d": "Trades mit FOMO-, Revenge- oder Langeweile-Tags oder -Notizen im Vergleich zu deinen ruhigen Trades, in Geld und Gewinnrate."
            },
            "2": {
              "t": "„Welche Strategie sollte ich streichen?“",
              "d": "Gewinnrate, Profit Factor und Erwartungswert jeder Strategie nebeneinander, inklusive dessen, was deine Backtests dazu sagen."
            },
            "3": {
              "t": "„Was kosten mich Trades ohne Stop?“",
              "d": "Trades ohne Stop-Loss und Verluste über −1R hinaus sowie die Gesamtsumme, die sie dich gekostet haben."
            },
            "4": {
              "t": "„Wie viel Spielraum habe ich bei meiner Challenge noch?“",
              "d": "Genutzter Tagesverlust und maximaler Drawdown jeder aktiven Prop-Challenge und wie viele durchschnittliche Verluste du dir noch leisten kannst."
            },
            "5": {
              "t": "„Gibt es News, die ich kennen sollte?“",
              "d": "Der Coach kennt den Wirtschaftskalender dieser Woche für die Paare, die du tradest, sodass du nach anstehenden Veröffentlichungen mit hoher Wirkung fragen kannst."
            }
          },
          "pick_h2": "Wähle den Coach <span class=\"dim\">für das, was dich bremst.</span>",
          "pick_lead": "Fünf Coaches teilen dieselben Daten und unterscheiden sich in Fokus und Ton. Wechsle jederzeit.",
          "coaches": {
            "0": {
              "r": "ALLROUNDER",
              "d": "Dein Monat, deine besten Tage, deine schwächsten Setups. Der Standard-Coach für das Gesamtbild."
            },
            "1": {
              "r": "PSYCHOLOGIE",
              "d": "Emotionen in deinen Notizen und Tags, Revenge-Trades, Positionsvergrößerung nach einem Verlust."
            },
            "2": {
              "r": "OVERTRADING",
              "d": "Wie viele Trades pro Tag du machen kannst, bevor deine Ergebnisse kippen, und ein Limit, das hält."
            },
            "3": {
              "r": "DISZIPLIN",
              "d": "Dein Trading-Plan: welche Regeln du einhältst, welche du brichst und was das kostet."
            },
            "4": {
              "r": "RISIKO",
              "d": "Stops, R-Multiples und wie viel Spielraum bei deiner Prop-Challenge noch bleibt."
            }
          },
          "more_h2": "Mehr als ein Chat. <span class=\"dim\">Ein Coach, der nachhakt.</span>",
          "f": {
            "0": {
              "t": "Live-Warnungen",
              "d": "Direkt nach dem Import eines Trades warnt dich der Coach vor einer Verlustserie, einer größeren Position nach einem Verlust, einer gebrochenen Planregel oder einem nahenden Prop-Limit."
            },
            "1": {
              "t": "Dein Trading-Plan",
              "d": "Schreib deine eigenen Regeln, etwa ein tägliches Trade-Limit oder einen Stop bei jedem Trade. Jeder Trade wird daran bewertet und gebrochene Regeln werden markiert."
            },
            "2": {
              "t": "Tägliche Versprechen",
              "d": "Gib dir für den Tag ein konkretes Versprechen, zum Beispiel „höchstens 3 Trades“. Der Coach prüft es anhand deiner Trades und führt Buch darüber."
            },
            "3": {
              "t": "Wochenrückblick",
              "d": "Jede Woche: was funktioniert hat, was dich gekostet hat und ein Ziel, auf das du dich nächste Woche konzentrierst."
            },
            "4": {
              "t": "Aktionen mit einem Klick",
              "d": "Wenn der Coach eine Planregel, ein Ziel oder eine neue Strategie vorschlägt, kannst du sie nach dem Prüfen mit einem Klick übernehmen. Ohne dein OK ändert sich nichts."
            },
            "5": {
              "t": "Screenshots und Sprache",
              "d": "Schick einen Chart-Screenshot mit deiner Frage oder diktiere sie, statt zu tippen."
            }
          },
          "data_h2": "Deine Daten, <span class=\"dim\">nur genutzt, wenn du fragst.</span>",
          "data_lead": "Der Coach ist optional. Deine Daten gehen nur an ihn, wenn du eine Nachricht sendest, und er erhält nie deine E-Mail, deinen Namen, Zahlungsdaten oder Broker-Tokens. Schreib keine persönlichen Angaben in Notizen oder Chats. Lies genau, <a href=\"/privacy#ai-coach\">wie der KI-Coach deine Daten verwendet</a>. KI-Antworten können falsch sein und sind keine Anlageberatung.",
          "faq_h2": "Fragen zum KI-Coach",
          "faq": {
            "0": {
              "q": "Welche Daten nutzt der KI-Coach?",
              "a": "Nur wenn du eine Nachricht sendest, erhält der Coach deine Frage und eine Zusammenfassung deines Journals: Statistiken, Strategien, letzte und größte Trades mit ihren Notizen, Prop-Challenges und Backtests. Er erhält nie deine E-Mail, deinen Namen, Zahlungsdaten oder Broker-Tokens. Wenn du den Coach nie nutzt, gehen auch keine Daten an ihn."
            },
            "1": {
              "q": "Ist der KI-Coach kostenlos?",
              "a": "Ja. Jeder Plan enthält den Coach: Der kostenlose Starter-Plan hat ein paar Nachrichten pro Tag, Pro hat jeden Tag mehr Nachrichten."
            },
            "2": {
              "q": "Gibt der Coach Trading-Signale oder Anlageberatung?",
              "a": "Nein. Er analysiert dein eigenes Journal und deine Gewohnheiten. Er sagt keine Kurse voraus und sagt dir nicht, was du kaufen oder verkaufen sollst. Seine Antworten können falsch sein, und nichts davon ist Anlageberatung."
            },
            "3": {
              "q": "Kann ich einen Chart-Screenshot senden?",
              "a": "Ja. Lade einen Chart-Screenshot mit deiner Frage hoch und der Coach liest ihn zusammen mit deinen Journal-Daten. Du kannst deine Frage auch diktieren, statt zu tippen."
            },
            "4": {
              "q": "Welche Sprachen spricht er?",
              "a": "Englisch, Türkisch und Deutsch, dieselben Sprachen wie die App."
            }
          },
          "rel_prop": "Prop-Firm-Tracker →",
          "rel_bt": "Backtest-Replay →",
          "rel_plans": "Pläne →",
          "rel_ot": "Overtrading stoppen →",
          "rel_rev": "Das Wochenreview →",
          "cta_h2": "Hör auf zu raten, was funktioniert.",
          "cta_p": "Erstelle ein kostenloses Wawe Journal-Konto, importiere deine Trades und stell deine erste Frage.",
          "cta_start": "Kostenlos starten"
        },
        "aff": {
          "crumb": "Partnerprogramm",
          "h1": "Verdiene mit jedem Trader, den du mitbringst.",
          "lead": "Gib deiner Community deinen eigenen Rabattcode für Wawe Journal Pro. Sie spart bei der ersten Zahlung, du verdienst eine Provision für jeden neuen Abonnenten, ausgezahlt in BTC oder LTC.",
          "apply": "Als Partner bewerben",
          "how_link": "So funktioniert es",
          "stat": {
            "rate_v": "Individuell",
            "rate": "Provisionssatz, mit dir vereinbart",
            "disc_v": "Dein Code",
            "disc": "Rabatt für deine Community",
            "payout": "Mindestauszahlung, BTC oder LTC",
            "review_v": "24–48 Std.",
            "review": "Prüfung der Bewerbung"
          },
          "how_h": "So funktioniert es",
          "steps": {
            "0": {
              "t": "In der App bewerben",
              "d": "Registriere dich kostenlos, öffne „Meine Einnahmen“ und sende eine kurze Bewerbung. Jede Bewerbung wird innerhalb von 24–48 Stunden von Hand geprüft."
            },
            "1": {
              "t": "Teile deinen Code",
              "d": "Sobald du freigeschaltet bist, erhältst du deinen eigenen Empfehlungscode. Deine Community nutzt ihn an der Kasse und erhält einen Rabatt auf ihre erste Pro-Zahlung."
            },
            "2": {
              "t": "Auszahlung in Krypto",
              "d": "Jeder neue Abonnent erhöht dein Guthaben um deine Provision. Ab 20 $ kannst du eine Auszahlung in BTC oder LTC anfordern."
            }
          },
          "comm_h": "Provision pro Tarif",
          "comm_lead": "Die Sätze vereinbaren wir mit jedem Partner einzeln, je nach Community und Art der Werbung. Du verdienst einmal pro neuem Abonnenten, bei dessen erstem Kauf mit deinem Code.",
          "th": {
            "plan": "Tarif",
            "price": "Listenpreis",
            "audience": "Deine Community",
            "earn": "Du verdienst"
          },
          "row": {
            "monthly": "Pro monatlich",
            "yearly": "Pro jährlich",
            "per_month": "/ Monat",
            "per_year": "/ Jahr",
            "discount": "Rabatt auf die erste Zahlung",
            "earn_v": "Mit dir vereinbart"
          },
          "comm_contact": "Du möchtest über deinen Satz sprechen? Schreib an <a href=\"mailto:support@wawejournal.com?subject=Partner%20commission\">support@wawejournal.com</a> und erzähl uns von deiner Community.",
          "comm_note": "Verlängerungen bringen keine Provision. Dein Guthaben, deine Codes und Auszahlungsanfragen findest du in der App unter „Meine Einnahmen“.",
          "who_h": "Für wen es gedacht ist",
          "who_lead": "Für alle mit einer Trading-Community, die vom Trade-Journaling profitiert. Die Bewerbung fragt nach deinem Instagram-Profil und deiner Reichweite, ab 1K Followern.",
          "fits": {
            "0": "Trading-Educators",
            "1": "Instagram-, YouTube- & TikTok-Creator",
            "2": "Telegram- & Discord-Communities",
            "3": "Prop-Firm-Trader",
            "4": "Trading-Newsletter"
          },
          "rules_h": "Fair-Play-Regeln",
          "rules": {
            "0": "Keine Eigenempfehlungen: Dein eigener Code kann nicht für dein eigenes Konto genutzt werden.",
            "1": "Keine irreführende Werbung. Versprich keine Gewinne; Trading birgt echtes Risiko.",
            "2": "Erstattete und betrügerische Käufe bringen keine Provision, und bereits verdiente Provision darauf wird zurückgebucht.",
            "3": "Wir können das Programm ändern oder beenden oder Partner entfernen, die gegen diese Regeln verstoßen."
          },
          "terms_note": "Vollständige Bedingungen: <a href=\"/terms\">Nutzungsbedingungen</a>, Abschnitt 9 (Partnerprogramm).",
          "faq_h": "Partner-Fragen",
          "faq": {
            "0": {
              "q": "Brauche ich ein Wawe Journal-Konto, um mich zu bewerben?",
              "a": "Ja. Erstelle ein kostenloses Konto, öffne dann in der App „Meine Einnahmen“ und sende die kurze Bewerbung: dein Instagram-Profil, deine Reichweite und eine Notiz, wie du Wawe Journal teilen möchtest. Eine Zahlung oder ein Pro-Tarif ist nicht nötig."
            },
            "1": {
              "q": "Wie viel verdiene ich?",
              "a": "Den Provisionssatz vereinbaren wir mit jedem Partner einzeln, je nach Community und Art der Werbung. Schreib an support@wawejournal.com, um über deinen Satz zu sprechen. Die Provision wird einmalig beim ersten Kauf des Abonnenten verdient. Verlängerungen bringen keine Provision."
            },
            "2": {
              "q": "Was bekommt meine Community?",
              "a": "Dein Code gibt ihr einen Rabatt auf die erste Pro-Zahlung. Er funktioniert an der Kasse sowohl mit Karten- als auch mit Krypto-Zahlungen."
            },
            "3": {
              "q": "Wie und wann werde ich bezahlt?",
              "a": "Dein Guthaben wächst mit jedem neuen Abonnenten. Sobald es 20 $ erreicht, fordere unter „Meine Einnahmen“ eine Auszahlung an. Nach Prüfung der Anfrage senden wir sie in BTC oder LTC an die gespeicherte Wallet-Adresse."
            },
            "4": {
              "q": "Welche Käufe zählen nicht?",
              "a": "Erstattete oder betrügerische Käufe, Käufe mit deinem eigenen Code (Eigenempfehlungen) und Verkäufe durch irreführende Werbung. Die Provision auf einen erstatteten Kauf wird zurückgebucht."
            },
            "5": {
              "q": "Was passiert, wenn meine Bewerbung nicht angenommen wird?",
              "a": "Du siehst das Ergebnis in der App und erhältst eine Benachrichtigung. Nach 14 Tagen kannst du eine neue Bewerbung senden."
            }
          },
          "other_q": "Weitere Fragen: <a href=\"mailto:support@wawejournal.com\">support@wawejournal.com</a>",
          "cta_h": "Bereit, mit uns zusammenzuarbeiten?",
          "cta_p": "Erstelle ein kostenloses Konto und sende deine Bewerbung in unter zwei Minuten."
        }
      },
      lp: {
        "nav": {
          "journal": "Journal",
          "analytics": "Analysen",
          "backtest": "Backtest",
          "pricing": "Preise",
          "faq": "FAQ",
          "coach": "KI-Coach",
          "prop": "Prop-Firmen",
          "signin": "Anmelden",
          "start": "Kostenlos starten",
          "dashboard": "Dashboard",
          "account": "Kontoeinstellungen"
        },
        "hero": {
          "new": "NEU",
          "new_text": "Trades per Screenshot eintragen →",
          "title_h": "Mach denselben Fehler<br><span class=\"shine\">nie wieder.</span>",
          "sub": "Wawe Journal ist ein kostenloses Trading-Journal mit Analyse, KI-Coach, Prop-Firm-Tracking und Backtest-Replay. Alles an einem Ort.",
          "start": "Kostenlos starten",
          "signin": "Anmelden",
          "dashboard": "Zum Dashboard"
        },
        "ai": {
          "title_h": "Trades per Screenshot eintragen. <span class=\"dim\">Die KI liest deine Handelshistorie, du prüfst und speicherst.</span>",
          "cta": "Kostenlos testen",
          "shot": "Dein Screenshot",
          "read": "Von der KI gelesen, bereit zur Prüfung",
          "s1_t": "Öffne deine Handelshistorie",
          "s1_d": "Am Handy oder Computer. Die integrierte Anleitung zeigt dir, welchen Bildschirm deiner Plattform du aufnehmen solltest.",
          "s2_t": "Füge den Screenshot ein",
          "s2_d": "Die KI übernimmt Symbol, Richtung, Größe, Preise und P&L. Ohne Exportdatei und ohne Broker-Login.",
          "s3_t": "Prüfe und speichere",
          "s3_d": "Die KI kann eine Zahl falsch lesen. Deshalb wird nichts gespeichert, bevor du bestätigst. Fehlende oder unsichere Werte sind markiert.",
          "roof_h": "155 Plattformen. <span class=\"shine\">Ein Dach.</span>",
          "search": "Börse oder Broker suchen",
          "g_crypto": "Kryptobörsen",
          "g_forex": "Forex & CFD",
          "g_futures": "Futures & Prop",
          "g_stocks": "Aktien & Optionen",
          "g_turkey": "Türkei",
          "g_asia": "Asien & Brasilien",
          "l_ok": "Echter Screenshot in unseren Tests korrekt gelesen",
          "l_rest": "In der Anleitung, noch nicht mit echtem Screenshot getestet",
          "none": "Noch nicht in der Liste. Probier einen Screenshot der geschlossenen Trades oder importiere eine CSV-Datei.",
          "note": "In jedem Tarif enthalten, mit einem gemeinsamen Tageslimit für KI-Coach und Screenshots. Wawe speichert das Bild nicht; zum Lesen geht es an einen KI-Anbieter. Schneide deshalb Namen und Kontonummer weg."
        },
        "plat": {
          "more": "Alle Integrationen ansehen →",
          "label": "IMPORT VON DEINEM BROKER ODER DEINER PLATTFORM",
          "note": "MetaTrader und cTrader synchronisieren automatisch. Für alle anderen importierst du einen Kontoauszug oder eine CSV oder fügst einen Screenshot ein.",
          "auto": "AUTO-SYNC",
          "soon": "AUTO-SYNC BALD"
        },
        "sc": {
          "sub": "Journal, Analyse, Strategien und Backtest in einer App.",
          "cap_dashboard": "Dein ganzes Konto <span class=\"dim\">auf einen Blick.</span>",
          "tab_dashboard": "Dashboard",
          "cap_trades": "Jeder Trade, <span class=\"dim\">erfasst und sortiert.</span>",
          "tab_trades": "Trades",
          "cap_strategies": "Sieh, welche Strategie <span class=\"dim\">wirklich zahlt.</span>",
          "tab_strategies": "Strategien",
          "cap_calendar": "Dein Monat, <span class=\"dim\">Tag für Tag.</span>",
          "tab_calendar": "Kalender",
          "cap_backtest": "Spiel den Markt ab, <span class=\"dim\">Kerze für Kerze.</span>",
          "tab_backtest": "Backtest",
          "cap_analytics": "Kenne deinen Edge, <span class=\"dim\">in Zahlen.</span>",
          "tab_analytics": "Analyse"
        },
        "j": {
          "ct_more": "So funktioniert der cTrader-Sync →",
          "title_h": "Der einfache Weg, deine Trades zu journalen. <span class=\"dim\">Kontoauszug importieren oder cTrader verbinden, fertig.</span>",
          "cta": "Kostenlos testen",
          "ct_status": "Verbunden · nur Lesezugriff",
          "ct_d": "Geschlossene Positionen landen automatisch in deinem Journal. Wir platzieren oder schließen niemals Orders.",
          "sync_t": "Deine Trades tragen sich selbst ein.",
          "note_ex": "Retest abgewartet, Einstieg zum 15-Minuten-Schluss. Dem Kurs nicht hinterhergelaufen.",
          "tg1": "London-Eröffnung",
          "tg2": "Plan befolgt",
          "tg3": "Rache-Trade",
          "tg4": "Nach den News",
          "tg5": "Stop verschoben",
          "ot_trades": "Trades heute",
          "ot_loss": "Tagesverlust",
          "ot_warn": "Tägliches Trade-Limit überschritten. Zeit aufzuhören.",
          "acc1": "Live-Konto",
          "c1_t": "Tags & Strategien",
          "c1_d": "Versieh jeden Trade mit Setup, Session und Fehlern.",
          "c2_t": "Screenshots & Notizen",
          "c2_d": "Halte Chart und Begründung direkt neben dem Ergebnis fest.",
          "c3_t": "Overtrade-Warnungen",
          "c3_d": "Tägliche Trade- und Verlustlimits, die dich warnen, sobald du sie überschreitest.",
          "c4_t": "Mehrere Journale",
          "c4_d": "Trenne Live-, Prop- und Übungskonten sauber voneinander."
        },
        "a": {
          "title_h": "Analysen, um zu verstehen, was funktioniert. <span class=\"dim\">Und um loszulassen, was sich nur richtig anfühlt.</span>",
          "cta": "Alle Kennzahlen ansehen",
          "m1": "Gewinnquote",
          "m2": "Profitfaktor",
          "m3": "Payoff-Ratio",
          "m4": "Ø Gewinn",
          "m5": "Max. Drawdown",
          "m6": "Erwartungswert",
          "c1_t": "Kumulatives P&L",
          "c1_d": "Deine Equity-Kurve, filterbar nach Tag, Symbol oder Zeitraum.",
          "c2_t": "Strategievergleich",
          "c2_d": "Gewinnquote und P&L-Kurven jedes Setups nebeneinander.",
          "c3_t": "Tages- & Session-Auswertung",
          "c3_d": "Finde die Stunden und Tage, die dich Geld kosten.",
          "c4_t": "Beste & schlechteste Trades",
          "cal_d": "Grüne und rote Tage, jeder mit seinem P&L."
        },
        "b": {
          "more": "So funktioniert das Backtest-Replay →",
          "title_h": "Reise zurück in der Zeit, Kerze für Kerze. <span class=\"dim\">Übe mit synthetischen Daten oder spiele deine eigenen cTrader-Charts ab.</span>",
          "cta": "Backtest ausprobieren",
          "s1_t": "Wähle deine Daten",
          "s1_d": "Starte sofort mit den synthetischen Daten von Wawe oder verbinde cTrader für echte Kerzen bis zum Vortag.",
          "s2_t": "Abspielen und handeln",
          "s2_d": "Gehe Kerze für Kerze vor oder spiele bis zu 10× schneller ab. Platziere simulierte Kauf- und Verkaufsorders mit Lotgröße, Stop-Loss und Take-Profit. Nichts wird an deinen Broker gesendet.",
          "s3_t": "Im Journal auswerten",
          "s3_d": "Jeder Trade wird im verknüpften Journal gespeichert. Sieh die Statistiken getrennt oder zusammen mit dem Live-Trading.",
          "bal": "Kontostand",
          "open": "Offener P&L",
          "saved": "In deinem Journal gespeichert"
        },
        "c": {
          "more": "Alles, was der KI-Coach kann →",
          "tag": "NEU · KI-COACH",
          "title_h": "Ein KI-Coach, der deine Trades kennt. <span class=\"dim\">Nicht nur den Markt.</span>",
          "d": "Frag alles über dein Trading. Der Coach antwortet aus deinem eigenen Journal: deine Trades, Strategien, Notizen, Prop-Challenges und Backtests. Tippe, sprich oder füge einen Chart-Screenshot ein.",
          "pick": "WÄHLE DEN COACH FÜR DAS, WAS DICH BREMST",
          "kai": "Allrounder",
          "mira": "Psychologie",
          "rex": "Overtrading",
          "atlas": "Disziplin",
          "nova": "Risiko",
          "cta": "Lerne deinen Coach kennen",
          "role": "KI-Coach",
          "kai_q": "Wie lief mein Monat?",
          "kai_a": "Netto <span class=\"nw\">+1.860 $</span> aus 42 Trades, 57 % Trefferquote. Dienstag bis Donnerstag tragen den Monat; Freitage haben dich <span class=\"nw\">−610 $</span> gekostet.",
          "kai_b1": "Di–Do · Trefferquote",
          "kai_b2": "Freitag · Trefferquote",
          "kai_a2": "Setz zwei Wochen lang freitags aus, dann vergleichen wir.",
          "kai_at": "Kai: heute mehr Trades als üblich",
          "kai_ad": "Heute 9 Trades, üblich sind 4. Späte Trades des Tages laufen meist schlechter.",
          "mira_q": "Welche Gefühle kosten mich Geld?",
          "mira_a": "FOMO. Deine 14 Trades mit „FOMO“ in der Notiz haben insgesamt <span class=\"nw\">−980 $</span> verloren, deine ruhigen Trades liegen im Plus.",
          "mira_b1": "Ruhige Trades · Trefferquote",
          "mira_b2": "„FOMO“-Trades · Trefferquote",
          "mira_a2": "Wenn du Angst hast, etwas zu verpassen, schreib vor dem Einstieg eine Zeile zum Warum. Die meisten dieser Trades überstehen das nicht.",
          "mira_at": "Mira: größere Position nach einem Verlust",
          "mira_ad": "Dein letzter Trade war das 2,5-Fache deiner üblichen Lotgröße, direkt nach einem Verlust. Verluste zurückholen zu wollen ist der teuerste Fehler.",
          "rex_q": "Ab wann läuft mein Tag schief?",
          "rex_a": "Ab deinem <b>4. Trade</b> des Tages. In den letzten 30 Tagen haben deine ersten 3 Trades zu 64 % gewonnen und <span class=\"nw\">+2.180 $</span> gebracht. Ab Trade 4 sind es nur noch 31 %, und diese Trades haben dich <span class=\"nw\">−1.240 $</span> gekostet.",
          "rex_b1": "Trades 1–3 · Trefferquote",
          "rex_b2": "Ab Trade 4 · Trefferquote",
          "rex_a2": "Schreib maximal 3 Trades pro Tag in deinen Plan. Ich warne dich, sobald du darüber gehst.",
          "rex_at": "Rex: Tageslimit an Trades überschritten",
          "rex_ad": "Heute 4 Trades, dein Plan erlaubt 3. Überlege, für heute aufzuhören.",
          "atlas_q": "Halte ich mich an meinen Plan?",
          "atlas_a": "84 % deiner Trades der letzten 7 Tage folgten deinem Plan. Am häufigsten brichst du die Stop-Regel: 6 Trades ohne Stop haben <span class=\"nw\">−1.120 $</span> verloren.",
          "atlas_b1": "Nach Plan · Trefferquote",
          "atlas_b2": "Plan gebrochen · Trefferquote",
          "atlas_a2": "Setz den Stop vor dem Einstieg, nicht danach. Ich markiere jeden Trade ohne Stop.",
          "atlas_at": "Atlas: Trade ohne Stop",
          "atlas_ad": "FTMO 100K: Dein letzter Trade hatte keinen Stop-Loss. Dein Plan verlangt bei jedem Trade einen.",
          "nova_q": "Wie viel Spielraum hat meine Challenge noch?",
          "nova_a": "Nicht viel. Du hast 72 % des maximalen Verlustlimits genutzt, und deine letzten zwei Verluste gingen über den Stop hinaus (<span class=\"nw\">−2,4R</span> und <span class=\"nw\">−1,9R</span>).",
          "nova_b1": "Tagesverlustlimit · genutzt",
          "nova_b2": "Maximales Verlustlimit · genutzt",
          "nova_a2": "Riskiere 0,5 % pro Trade, bis du wieder unter der Hälfte des Limits bist.",
          "nova_at": "Nova: maximales Verlustlimit nahe",
          "nova_ad": "FTMO 100K: noch 2.800 $ bis zum maximalen Verlustlimit (etwa 4 durchschnittliche Verluste). Halbiere dein Risiko pro Trade.",
          "c1_t": "Antworten aus deinen Zahlen",
          "c1_d": "Trefferquote nach Uhrzeit, was Trades ohne Stop kosten, welche Strategie du streichen solltest. Mit Tabellen und Charts statt allgemeiner Tipps.",
          "c2_t": "Live-Warnungen",
          "c2_d": "Verlustserie, größere Position nach einem Verlust, ein nahes Prop-Limit: Der Coach warnt dich direkt nach dem Trade.",
          "c3_t": "Dein Trading-Plan",
          "c3_d": "Schreib deine eigenen Regeln. Jeder Trade wird daran gemessen, gebrochene Regeln werden markiert.",
          "c4_t": "Wochenrückblick",
          "c4_d": "Jede Woche: was funktioniert hat, was dich gekostet hat, und ein Ziel für die nächste Woche.",
          "note": "In jedem Plan: ein paar Nachrichten pro Tag mit Starter, mehr mit Pro. KI-Antworten können falsch sein und sind keine Anlageberatung."
        },
        "p": {
          "more": "So funktioniert das Prop-Firmen-Tracking →",
          "title_h": "Bestehe die Challenge. <span class=\"dim\">Behalte jede Prop-Firm-Regel in Echtzeit im Blick.</span>",
          "d": "Tagesverlust, maximaler Drawdown und Gewinnziel, verfolgt gegen das Regelwerk deiner Firma. Overtrade-Warnungen stoppen die Abwärtsspirale, bevor sie beginnt.",
          "example": "Beispiel",
          "r1": "Tagesverlustlimit",
          "r2": "Max. Drawdown",
          "r3": "Gewinnziel",
          "warn": "Max. Drawdown bei 76 % des Limits. 2,4 % übrig."
        },
        "w": {
          "title": "Warum Trader journalen und backtesten",
          "c1_t": "Das Gedächtnis lügt, Daten nicht",
          "c1_d": "Ein Journal zeigt, welche Setups wirklich Geld bringen, nicht die, die sich gut anfühlen.",
          "c2_t": "Übung ist günstiger als Verluste",
          "c2_d": "Mit dem Backtest-Replay kannst du ein Setup hundertmal proben, bevor du Geld riskierst.",
          "c3_t": "Regeln schützen Funded-Konten",
          "c3_d": "Das Tracking von Drawdown und Tagesverlust verhindert, dass ein schlechter Tag eine Challenge beendet.",
          "priv_tag": "DEINE DATEN, DEINE REGELN",
          "priv_t": "Deine Trading-Daten bleiben deine.",
          "priv_d": "Wir verkaufen deine Daten nie und geben sie nicht für Werbung weiter. Wawe ist kein Broker und handelt niemals auf deinen Konten. Deine Trades werden nur auf der sicheren Infrastruktur gespeichert, auf der Wawe läuft. Die optionalen KI-Funktionen (Coach und Screenshot-Erkennung) senden nur dann Daten an einen KI-Anbieter, wenn du sie nutzt.",
          "priv_btn": "Datenschutzerklärung"
        },
        "pr": {
          "more": "Pläne im Detail vergleichen →",
          "title_h": "Faire Preise. <span class=\"dim\">Backtest, Prop-Tracking, cTrader-Sync und der KI-Coach in jedem Plan.</span>",
          "monthly": "Monatlich",
          "yearly": "Jährlich · 31 % sparen",
          "free_name": "STARTER",
          "free_d": "Alles, was du für den Start ins Journaling brauchst.",
          "f1": "Unbegrenzte Trade-Erfassung & Kalender",
          "f2": "CSV- & Broker-Import",
          "f3": "Kernanalysen",
          "f4": "1 Backtest-Konto",
          "f5": "1 Prop-Firm-Regel-Tracker",
          "f6": "cTrader- & MetaTrader-Auto-Sync",
          "f7": "KI-Coach mit täglichem Nachrichtenkontingent",
          "free_btn": "Kostenlos starten",
          "pro_name": "PRO",
          "badge": "Am beliebtesten",
          "per_m": " / Monat",
          "per_y": " / Jahr",
          "note_m": "Für Trader mit mehreren Konten und Strategien.",
          "note_y": "Etwa 8,25 $ pro Monat, 31 % weniger als monatlich.",
          "p1": "Alles aus Starter",
          "p2": "Bis zu 10 Backtest-Konten",
          "p3": "Bis zu 10 Prop-Firm-Regel-Tracker",
          "p4": "Strategievergleich & erweiterte Analysen",
          "p5": "Overtrade- & Tagesverlust-Warnungen",
          "p6": "Anpassbare Dashboard-Charts",
          "p7": "Mehr KI-Coach-Nachrichten pro Tag",
          "pro_btn": "Pro werden"
        },
        "f": {
          "title": "Häufig gestellte Fragen",
          "q1": "Ist Wawe Journal kostenlos?",
          "a1": "Ja. Der kostenlose Starter-Plan deckt alles ab, was Einsteiger und fortgeschrittene Trader zum Journalen und Auswerten ihrer Trades brauchen. Wenn du tiefer einsteigen willst, bietet Pro mehr Backtest- und Prop-Firm-Konten sowie erweiterte Analysen.",
          "q2": "Woher stammen die Backtest-Daten?",
          "a2": "Du hast zwei Möglichkeiten. Mit dem eigenen synthetischen Datensatz von Wawe kannst du sofort üben. Für echte Marktdaten verbindest du deinen cTrader-Broker und übst mit echten Kerzen, die bis zum Vortag aktuell sind (1 Tag Verzögerung).",
          "q3": "Beeinflussen Backtest-Trades meine echten Statistiken?",
          "a3": "Nur, wenn du es willst. Backtest-Trades werden im verknüpften Journal gespeichert, und du entscheidest, wie du sie ansiehst: als separates Journal mit eigenen Statistiken oder zusammen mit deinem Live-Trading.",
          "q4": "Kann Wawe auf meinem Konto handeln?",
          "a4": "Nein. Wawe ist kein Broker und platziert daher niemals Trades auf deinen echten Konten. Die einzigen Orders in Wawe sind simulierte Orders in Backtest-Übungskonten. Verbinde deine echten Broker-Konten, um deine Historie zu importieren, und nutze Sync, um deine neuesten Trades in Sekunden zu laden.",
          "q5": "Welche Broker und Plattformen werden unterstützt?",
          "a5": "Die automatische Synchronisierung ist heute für cTrader, MetaTrader 5 und MetaTrader 4 live.\nDu kannst außerdem Kontoauszüge von TradingView, Binance, Bybit, Interactive Brokers, XTB, OANDA oder jede CSV-/Excel-Datei importieren oder Trades aus einem Screenshot deiner Plattform eintragen.\nAuto-Sync für NinjaTrader und mehr ist in Arbeit. Wir fügen jede Integration erst hinzu, wenn sie fehlerfrei ist, denn im Trading ist kein Platz für falsche Zahlen.",
          "q6": "Sind meine Daten privat?",
          "a6": "Ja. Wir verkaufen deine Daten nie und geben sie nicht für Werbung weiter. Deine Trades, Broker-Verbindungen und Kontodaten werden nur bei den sicheren Infrastrukturanbietern gespeichert, auf denen Wawe läuft. Ausnahmen sind die optionalen KI-Funktionen, also Coach und Screenshot-Erkennung, und nur wenn du sie nutzt (siehe die nächsten zwei Fragen).",
          "a6_link": "Lies unsere Datenschutzerklärung →",
          "q7": "Was sieht der KI-Coach, und wohin gehen meine Daten?",
          "a7": "Wenn du eine Nachricht sendest, nutzt der Coach deine Frage und eine Zusammenfassung deines Journals: Statistiken, Strategien, letzte und größte Trades mit ihren Notizen, Prop-Challenges und Backtests. Niemals deine E-Mail, deinen Namen, Zahlungsdaten oder Broker-Tokens. Schreib keine persönlichen Daten in deine Notizen oder Chats. Der Coach ist optional: Wenn du ihn nicht nutzt, gehen keine deiner Daten an ihn. Seine Antworten können falsch sein und sind keine Anlageberatung.",
          "a7_link": "Wie der KI-Coach deine Daten nutzt →",
          "q9": "Was passiert mit einem Screenshot, den ich einfüge?",
          "a9": "Er wird an Googles Gemini gesendet, oder an ein Modell bei OpenRouter, wenn Gemini ausgelastet ist, um die Trades darin zu lesen. Wawe speichert das Bild nicht. Diese Anbieter dürfen empfangene Inhalte zur Verbesserung ihrer Dienste nutzen. Schneide deshalb deinen Namen, deine Kontonummer und alles andere weg, was du nicht teilen willst. Weil die KI eine Zahl falsch lesen kann, prüfst du jeden Wert, bevor er gespeichert wird.",
          "q8": "Heißt es Wawe Journal oder Wave Journal?",
          "a8": "Richtig ist Wawe Journal: mit w geschrieben und wie „wave“ ausgesprochen. Der Name spielt auf die Wellen der Märkte an. Du findest uns immer unter wawejournal.com; mit anderen Produkten ähnlichen Namens haben wir nichts zu tun."
        },
        "cta": {
          "title_h": "<span class=\"shine\">Schreib dein Schicksal neu.</span><br><span class=\"soft\">Erstelle jetzt dein Journal.</span>",
          "btn": "Kostenlos starten →",
          "note": "Starter ist dauerhaft kostenlos. Keine Karte nötig."
        },
        "ft": {
          "resources": "RESSOURCEN",
          "integrations": "Integrationen",
          "tools": "Kostenlose Tools",
          "blog": "Blog",
          "glossary": "Trading-Glossar",
          "ctj": "cTrader-Journal",
          "mt5j": "MT5-Journal",
          "tpl": "Journal-Vorlage (EN)",
          "disclaimer": "Risikohinweis",
          "backtesting": "Backtesting",
          "prop": "Prop-Firmen-Tracker",
          "desc_h": "Trading-Journal, Analysen, KI-Coach und Backtest-Replay.",
          "product": "PRODUKT",
          "company": "UNTERNEHMEN",
          "social": "SOZIALE MEDIEN",
          "about": "Über uns",
          "affiliate": "Partnerprogramm",
          "privacy": "Datenschutz",
          "terms": "AGB",
          "contact": "Kontakt",
          "support": "Hilfe",
          "tm": "MetaTrader, cTrader, TradingView, FTMO und andere Broker-, Plattform- und Prop-Firm-Namen sind Marken ihrer jeweiligen Inhaber. Wawe Journal ist mit ihnen weder verbunden noch wird es von ihnen unterstützt.",
          "risk_h": "<strong>Risikohinweis:</strong> Der Handel mit Forex, Futures, Aktien und Krypto ist mit erheblichem Risiko verbunden und nicht für jeden geeignet. Du kannst einen Teil oder dein gesamtes Kapital verlieren. Vergangene und gebacktestete Ergebnisse garantieren keine zukünftigen Ergebnisse. Wawe Journal bietet keine Anlageberatung.",
          "legal_lead_h": "<strong>Risikohinweis:</strong> Der Handel mit Forex, Futures, Aktien, Krypto-Assets und anderen Finanzinstrumenten ist mit erheblichen finanziellen Risiken verbunden und möglicherweise nicht für jeden geeignet. Du kannst einen Teil oder dein gesamtes eingesetztes Kapital verlieren. Vergangene Ergebnisse sind kein verlässlicher Indikator für künftige Ergebnisse.",
          "legal_more": "Risikohinweis und Haftungsausschluss (vollständiger Text, Englisch) →"
        }
      },
      nav: { login: 'Anmelden', register: 'Registrieren →', strategies: 'Strategien', pricing: 'Preise', home: 'Startseite' },
      hero: {
        beta: 'BETA',
        title: 'Hör auf zu raten, welche Trades funktionieren.',
        destiny: 'Schreibe dein Schicksal neu.',
        subtitle: 'Protokolliere jeden Trade, erkenne deinen echten Vorteil und lass die Strategien fallen, die sich nur richtig anfühlen.',
        start_free: 'Kostenlos starten →',
        login: 'Anmelden',
        note: 'Analysiere über den Standards.',
        win_rate: 'GEWINNRATE',
        total_pnl: 'GESAMT P&L',
        current_price: 'XAUUSD'
      },
      stats: { total_users: 'Gesamtnutzer', total_trades: 'Protokollierte Trades', today_users: 'Neu heute', today_trades: 'Trades heute' },
      platforms: {
        label: 'UNTERSTÜTZTE PLATTFORMEN & BROKER',
        sub: 'Nahtloser 1-Klick-Import ohne Datenverlust · Automatische Provisions- & Swap-Erfassung'
      },
      refs: { tag: 'Vertraut von', title: 'Namen, denen wir <em>vertrauen</em>', desc: 'Erfahrene Trader und Content Creator, mit denen wir zusammenarbeiten.', empty: 'Noch keine Referenzen hinzugefügt.', error: 'Referenzen konnten nicht geladen werden.' },
      dash: {
        tag: '01 — Trading Journal Dashboard',
        title: 'Deine gesamte Performance auf einem klaren Screen.',
        desc: 'Kumulative G&V-Kurve, Win-Rate, Profit-Faktor, Tagesverteilung und detaillierte Trade-Statistiken in Echtzeit.'
      },
      strategy: {
        tag: '02 — Strategie-Analytik',
        title: 'Finde heraus, welche Strategie wirklich profitabel ist.',
        desc: 'Kennzeichne jeden Trade mit Setups wie ICT oder SMT und vergleiche Gewinnrate, G&V-Kurven und Volumen nebeneinander.',
        trades: 'Trades',
        win_rate: 'Win-Rate',
        pnl: 'G&V',
        no_desc: 'Keine Beschreibung'
      },
      bt: {
        title: 'Teste deinen Vorteil, bevor du echtes Geld riskierst.',
        desc: 'Spiele deine Setups mit historischen Daten nach und sieh Trade für Trade, wie eine Strategie abgeschnitten hätte.'
      },
      ot: {
        tag: '03 — Over-Trade & Risikoschutz',
        title: 'Stoppe emotionales Trading. Schütze dein Kapital.',
        desc: 'Sofortige visuelle Benachrichtigungen und Limit-Zähler, sobald du dein tägliches Trade-Limit oder deine Verlustgrenze erreichst.',
        notif_title: 'Benachrichtigungen',
        new_count: '3 neu',
        mark_read: 'Als gelesen markieren',
        tab_all: 'Alle',
        tab_unread: 'Ungelesen',
        tab_risk: 'Risiko & Limits',
        tab_system: 'System',
        crit_risk: 'KRITISCHES RISIKO',
        risk_warn: 'RISIKOWARNUNG',
        warn_title: 'Risikowarnung',
        msg_daily_trades: 'Heute 12 Trades ausgeführt. Dein Tageslimit liegt bei 5!',
        msg_warn_trades: 'Heute 4 Trades ausgeführt. Dein Tageslimit liegt bei 5!',
        msg_daily_loss: 'Heute $1.420 verloren. Dein tägliches Verlustlimit ist $1.000!',
        msg_weekly_trades: 'Diese Woche 24 Trades ausgeführt. Dein Wochenlimit ist 20!',
        daily_trades: 'Tägliche Trades',
        daily_loss: 'Täglicher Verlust',
        limit_exceeded: 'LIMIT ÜBERSCHRITTEN',
        limit_approaching: 'LIMIT FAST ERREICHT',
        just_now: 'Gerade eben',
        time_12m: 'Vor 12 Min.',
        settings: 'Overtrade- & Risikoeinstellungen'
      },
      cal: {
        tag: '04 — Kalender & Konstanz',
        title: 'Disziplin zeigt sich als Muster, nicht als Laune.',
        desc: 'Ein ganzer Monat auf einen Blick — Gewinntage, Verlusttage, Netto-G&V und Trading-Konstanz.',
        mon: 'Mo', tue: 'Di', wed: 'Mi', thu: 'Do', fri: 'Fr', sat: 'Sa', sun: 'So'
      },
      cmp: {
        tag: 'Vergleich', title: 'Wie Wawe Journal im Vergleich abschneidet',
        desc: 'Öffentliche Preis- und Funktionsinformationen Stand 2026.',
        foot: 'Quelle: Öffentliche Preisseiten der Anbieter, 2026.',
        rows: {
          trades: 'Trade-Limit', strategies: 'Strategie-Tagging', charts: 'Erweiterte Charts',
          ai: 'KI-Analyse', chat: 'KI-Chat-Assistent',
          unlimited: 'Unbegrenzt', yes: 'Ja', no: 'Nein', coming: 'Ja (Demnächst)',
          partial: 'Teilweise', limited: 'Begrenzt · 5 Nachr./Tag', pro_only: 'Nur Pro-Plan'
        },
        us: { name: 'Wawe Journal', sub: 'Pro' },
        tz: { name: 'TradeZella', sub: 'Essential' },
        ew: { name: 'Edgewonk', sub: 'Einzeltarif' },
        ts: { name: 'TraderSync', sub: 'Pro' }
      },
      features: {
        tag: 'Funktionen & Ökosystem',
        title: 'Ein einheitliches <em>Ökosystem</em>, grenzenloser Vorteil.',
        desc: 'Alle führenden Prop Firms, Broker und professionellen Analysetools vereint in einem intuitiven Hub.',
        orbit_badge: 'Unterstützte Prop Firms & Broker-Ökosystem',
        tag_ftmo: '2-Step & Instant • 10% Max DD',
        tag_fundednext: 'Stellar & Express • Saldoschutz',
        tag_topstep: 'Futures Engine • Trailing DD',
        tag_fundingpips: 'Evaluation & Master • 5% Täglich',
        tag_the5ers: 'Hyper Growth • Statischer DD',
        tag_e8: 'E8 Track • Dynamischer DD',
        tag_apex: 'Rithmic & Tradovate • Live-Sync',
        tag_alpha: 'Raw Spreads • Freie Wiederholung',
        synapse_live: 'LIVE-SYNC AKTIV',
        f_csv_title: 'Smarter CSV- & Broker-Import',
        f_csv_desc: 'MT4/5, cTrader, TradingView, Bybit, Binance oder Excel Statements per Drag & Drop importieren; automatische Erkennung in Sekunden.',
        f_prop_title: 'Prop Firm Simulation',
        f_prop_desc: 'Tagesverlust- und Drawdown-Regeln für FTMO, FundedNext und Topstep live simulieren und Challenges ohne Regelverletzung bestehen.',
        f_chart_title: 'Erweiterte Charts & Analysen',
        f_chart_desc: 'Kumulierte G&V-Kurven, Sharpe Ratio, Profit Factor sowie Sitzungs- und Wochentagsanalysen für deinen mathematischen Vorsprung.',
        f_design_title: 'Intuitives Design & Anpassung',
        f_design_desc: 'Dark- und Light-Themes, anpassbare Dashboards und ein ablenkungsfreies, flüssiges Design ganz nach deinen Vorlieben.',
        f_privacy_title: 'Datenschutz & Privatsphäre',
        f_privacy_desc: 'Deine Trading-Daten und Strategien gehören nur dir. Niemals an Dritte weitergegeben; geschützt durch modernste Verschlüsselung.'
      },
      plans: {
        tag: '💎 Preise',
        title: 'Ein Plan für <em>Jeden</em>',
        desc: 'Egal ob Anfänger oder Profi — wähle den passenden Tarif.',
        free_tag: 'kostenlos',
        free_name: 'Starter',
        free_period: ' / Monat',
        free_desc: 'Beginne mit den Grundlagen.',
        free_f1: 'Trade-Protokollierung',
        free_f2: 'Kalenderansicht',
        free_f3: 'CSV / PDF Import',
        free_f4: 'Basis-Charts',
        free_f5: 'Begrenzte KI-Analyse',
        free_btn: 'Kostenlos starten',
        monthly_tag: 'beliebteste Wahl',
        monthly_name: 'Pro Monatlich',
        monthly_period: ' / Monat',
        monthly_desc: 'Alle Funktionen freischalten.',
        monthly_f1: 'Alle Funktionen',
        monthly_f2: 'Anpassbare Profi-Charts',
        monthly_f3: 'Theme-Einstellungen',
        monthly_f4: 'Over-Trade-Benachrichtigungen',
        monthly_f5: 'Erweiterte Strategie-Analytik',
        monthly_f6: 'KI-Analyse / Wawe AI Chatbot',
        monthly_f7: 'Wawe Journal anpassen',
        monthly_f8: 'Frei verschiebbare Charts',
        monthly_btn: 'Pro wählen',
        yearly_tag: 'bester Wert',
        yearly_name: 'Pro Jährlich',
        yearly_period: ' / Jahr',
        yearly_desc: 'Spare 31 % bei jährlicher Zahlung.',
        yearly_f1: 'Alle Pro-Funktionen',
        yearly_f2: '2 Monate geschenkt',
        yearly_btn: 'Jährlich kaufen'
      },
      cta: {
        title: 'BEREIT?',
        desc: 'Ein Trading-Journal zu führen ist eine Gewohnheit profitabler Trader. Starte noch heute.',
        button: 'Kostenloses Konto erstellen →'
      },
      common: {
        back_home: '← Zurück zur Startseite'
      },
      notfound: {
        pill: '404',
        title: 'Seite nicht gefunden',
        desc: 'Die gesuchte Seite existiert nicht oder wurde verschoben. Prüfe die Adresse oder mache über einen der Links unten weiter.',
        contact: 'Support kontaktieren'
      },
      maintenance: {
        pill: 'Wartung',
        title: 'Wir sind gleich zurück',
        desc: 'Wawe Journal wird gerade aktualisiert. Deine Trades und Daten sind sicher. Versuch es in ein paar Minuten erneut.',
        retry: 'Erneut versuchen'
      },
      about: {
        title: 'Über uns',
        founder_title: 'Wawe Journal',
        founder_desc: 'Wawe Journal (WaweJournal) wurde von einem Entwickler mit Leidenschaft für Finanzmärkte und Software gegründet, der Trades an einem Ort festhalten, auswerten und üben wollte.',
        mission_title: 'Unsere Mission',
        mission_desc: 'Trader dabei zu unterstützen, ihre Trades datenbasiert und bewusst zu protokollieren, disziplinierte Entscheidungen zu treffen und Finanzkompetenz aufzubauen.',
        vision_title: 'Unsere Vision',
        vision_desc: 'Die weltweit zuverlässigste, modernste und benutzerfreundlichste Trading-Journal-Plattform zu werden.',
        values_title: 'Unsere Werte',
        val_sec_title: 'Sicherheit:',
        val_sec_desc: 'Datenschutz und Sicherheit unserer Nutzer haben höchste Priorität.',
        val_trans_title: 'Transparenz:',
        val_trans_desc: 'Wir legen stets transparent dar, wie deine Daten verarbeitet werden.',
        val_sim_title: 'Einfachheit:',
        val_sim_desc: 'Wir entwickeln klare, ablenkungsfreie Oberflächen statt überladener Funktionen.',
        val_inno_title: 'Innovation:',
        val_inno_desc: 'Wir entwickeln uns kontinuierlich mit modernsten Webtechnologien weiter.',
        team_title: 'Unser Team',
        team_desc: 'Ehrlich gesagt gibt es kein großes Unternehmen – ich habe dieses Projekt als Solo-Entwickler aufgebaut. Egal wie es ausgeht: Ich höre nie auf zu bauen.',
        why_title: 'Warum "Wawe"?',
        why_desc: '"Wawe" wird wie "Wave" (Welle) ausgesprochen und mit w geschrieben: unsere eigene Schreibweise. Es symbolisiert Marktzyklen, die emotionalen Höhen und Tiefen jedes Traders und die dynamische Finanzwelt. Jede Welle ist eine neue Chance.'
      },
      contact: {
        title: 'Kontakt',
        get_in_touch: 'Kontaktiere uns',
        email_label: 'E-Mail',
        address_label: 'Adresse',
        address: 'Istanbul, Türkei',
        hours_label: 'Öffnungszeiten',
        hours_weekdays: 'Mo - Fr: 09:00 - 18:00',
        hours_weekend: 'Wochenende: Geschlossen',
        social_media: 'Soziale Medien',
        location_title: 'Standort',
        support_title: 'Support-Anfragen',
        support_desc: 'Für technischen Support, Kontofragen oder Feedback schreib uns eine E-Mail.',
        support_reply: 'Durchschnittliche Antwortzeit: 24 Stunden (werktags)',
        help_center: 'Hilfe-Center →'
      },
      footer: {
        desc: 'Ein modernes Trading-Journal für professionelle Trader.',
        links: 'Links', corporate: 'Unternehmen', contact: 'Kontakt', contact_title: 'Kontakt',
        about: 'Über uns', privacy: 'Datenschutz', terms: 'AGB', home: 'Startseite',
        copy: '© 2026 Wawe Journal. Alle Rechte vorbehalten.',
        rights: 'Alle Rechte vorbehalten.',
        credit: 'Wawe Journal'
      }
    }
  };

  function getSavedLang() {
    try {
      return localStorage.getItem(STORAGE_KEY) || localStorage.getItem(ALT_STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  // /tr/ ve /de/ sayfalarında (scripts/localize.mjs) dil URL'den gelir: <html data-locale-page="tr">.
  // Diğer sayfalarda ilk ziyaret hep İngilizce; yalnızca ziyaretçinin seçtiği dil hatırlanır.
  const pageLang = document.documentElement.getAttribute('data-locale-page');
  let currentLang = pageLang || getSavedLang() || 'en';
  if (!translations[currentLang]) currentLang = 'en';

  // Sayfanın o dilde ayrı bir adresi varsa (hreflang) dil seçici oraya gider; yoksa metinler yerinde değişir.
  function altPathFor(lang) {
    const link = document.querySelector('link[rel="alternate"][hreflang="' + lang + '"]');
    return link ? link.getAttribute('href').replace(/^https?:\/\/[^/]+/, '') : null;
  }
  const listeners = [];

  function getNested(obj, path) {
    return path.split('.').reduce((a, k) => (a && a[k] !== undefined ? a[k] : undefined), obj);
  }

  function t(key) {
    let v = getNested(translations[currentLang], key);
    if (v === undefined) v = getNested(translations.en, key);
    return v === undefined ? key : v;
  }

  function apply() {
    // Ana sayfaya dönme butonlarını otomatik algıla ve bağla
    document.querySelectorAll('.back-link a, .btn-back a, a.btn-ghost, a.btn-primary').forEach(el => {
      const txt = (el.textContent || '').trim();
      if (txt.includes('Ana Sayfa') || txt.includes('Back to Home') || txt.includes('Zurück zur Startseite')) {
        if (!el.getAttribute('data-i18n')) {
          el.setAttribute('data-i18n', 'common.back_home');
        }
      }
    });

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = t(el.getAttribute('data-i18n'));
      if (typeof v === 'string') el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const v = t(el.getAttribute('data-i18n-html'));
      if (typeof v === 'string') el.innerHTML = v;
    });
    const destinyEl = document.querySelector('.hero-destiny');
    if (destinyEl) {
      destinyEl.style.animation = 'none';
      void destinyEl.offsetHeight;
      destinyEl.style.animation = '';
    }
    document.documentElement.lang = currentLang;
  }

  function setLanguage(lang) {
    if (!translations[lang]) return;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      localStorage.setItem(ALT_STORAGE_KEY, lang);
    } catch (e) { }
    const target = altPathFor(lang);
    if (target && target !== location.pathname) {
      location.assign(target + location.search + location.hash);
      return;
    }
    currentLang = lang;
    apply();
    listeners.forEach(cb => { try { cb(lang); } catch (e) { } });
  }

  function getCurrentLanguage() { return currentLang; }
  function onChange(cb) { if (typeof cb === 'function') listeners.push(cb); }

  window.i18n = { t, apply, setLanguage, getCurrentLanguage, onChange };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();