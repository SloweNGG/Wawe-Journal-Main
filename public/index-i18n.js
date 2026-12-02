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
            "desc_y": "About $8.25 a month, 2 months free.",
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
              "a": "The yearly plan is $99 a year, about $8.25 a month, compared with $144 for twelve monthly payments: roughly 31% less, or two months free."
            }
          }
        },
        "prop": {
          "crumb": "Prop firm tracker",
          "h1": "Pass the challenge. Watch every rule in real time.",
          "lead": "Wawe Journal’s prop firm tracker checks your trades against your firm’s rule set: daily loss, max drawdown, profit target and trading days. You see how much room is left before a bad day ends the challenge.",
          "cta_track": "Track a challenge free",
          "cta_plans": "See plans",
          "presets_title": "Ready presets for FTMO, FundedNext and FundingPips <span class=\"dim\">and a custom template for any other firm.</span>",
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
              "d": "Sync cTrader automatically or import a MetaTrader 4/5, CSV or Excel statement."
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
              "a": "Wawe Journal ships ready rule presets for FTMO (1-Step and 2-Step), FundedNext (Stellar 1-Step, 2-Step and Lite) and FundingPips (2-Step Standard and Pro). For any other firm, such as The5ers, Topstep, E8 Markets, Apex Trader Funding or Alpha Capital, start from the custom template and enter its daily loss, drawdown, target and reset time zone yourself."
            },
            "1": {
              "q": "Are the rule presets always up to date?",
              "a": "Presets are checked against each firm’s public rules, but firms change their terms. Every value stays editable, so confirm the numbers with your own firm’s dashboard and adjust them if needed. Wawe Journal is not affiliated with any prop firm."
            },
            "2": {
              "q": "How does the tracker get my trades?",
              "a": "From your journal: connect cTrader for automatic sync, import a MetaTrader 4/5 or other broker statement, or log trades by hand. The tracker recalculates every rule from those trades."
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
            "3": "Compare plans →"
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
          "new_text": "Meet your AI coach →",
          "title_h": "Never make the same<br><span class=\"shine\">mistake twice.</span>",
          "sub": "Wawe Journal is a free trading journal with analytics, an AI coach, prop firm tracking and backtest replay. All in one place.",
          "start": "Start for free",
          "signin": "Sign in",
          "dashboard": "Go to dashboard"
        },
        "plat": {
          "more": "See every integration →",
          "label": "IMPORT FROM YOUR BROKER OR PLATFORM",
          "note": "MetaTrader and cTrader sync automatically. For the others, import a statement or CSV.",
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
          "dash_tag": "DASHBOARD",
          "dash_t": "Your whole trading month on one screen.",
          "dash_d": "Total P&L, win rate, cumulative curve, best and worst trades, and your monthly goal.",
          "ct_tag": "CTRADER SYNC",
          "ct_status": "Connected · read-only",
          "ct_d": "Closed positions land in your journal automatically. We never place or close orders.",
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
          "c4_d": "Learn from the outliers instead of forgetting them."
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
          "s3_d": "Every trade is saved to the linked journal. See its stats separately or combined with live trading."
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
          "priv_d": "We never sell your data or share it for advertising. Wawe is not a broker and never trades on your accounts. Your trades are stored only on the secure infrastructure we run Wawe on. The optional AI coach uses a summary of your journal only when you use it.",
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
          "note_y": "About $8.25 a month, 2 months free.",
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
          "a5": "Automatic sync is live for cTrader, MetaTrader 5 and MetaTrader 4 today.\nYou can also import statements from TradingView, Binance, Bybit, Interactive Brokers, XTB, OANDA or any CSV/Excel file.\nAuto-sync for NinjaTrader and more is on the way. We add each integration only once it is error-free, because in trading there is no room for wrong numbers.",
          "q6": "Is my data private?",
          "a6": "Yes. We never sell your data or share it for advertising. Your trades, broker connections and account data are stored only with the secure infrastructure providers we run Wawe on. The one exception is the optional AI coach, and only when you use it (see the next question).",
          "a6_link": "Read our privacy policy →",
          "q7": "What does the AI coach see, and where does my data go?",
          "a7": "When you send a message, the coach uses your question and a summary of your journal: statistics, strategies, recent and largest trades with their notes, prop challenges and backtests. Never your email, name, payment data or broker tokens. Don’t write personal details into your notes or chats. The coach is optional: if you don’t use it, none of your data goes to it. Its answers can be wrong and are not investment advice.",
          "a7_link": "How the AI coach uses your data →",
          "q8": "Is it Wawe Journal or Wave Journal?",
          "a8": "It’s Wawe Journal: spelled with a w and pronounced like “wave”. The name is our take on the waves of the market. You’ll always find us at wawejournal.com; we are not connected to other products with similar names."
        },
        "cta": {
          "title_h": "Rewrite your destiny.<br><span class=\"soft\">Create your journal now.</span>",
          "btn": "Start for free →"
        },
        "ft": {
          "resources": "RESOURCES",
          "integrations": "Integrations",
          "tools": "Free tools",
          "blog": "Blog",
          "glossary": "Trading glossary",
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
        yearly_f2: '2 months free',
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
            "desc_y": "Ayda yaklaşık $8.25, 2 ay bedava.",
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
              "a": "Yıllık plan yılda $99, yani ayda yaklaşık $8.25; on iki aylık ödemenin toplamı $144. Yaklaşık %31 daha az, yani iki ay bedava."
            }
          }
        },
        "prop": {
          "crumb": "Prop firma takibi",
          "h1": "Challenge’ı geç. Her kuralı anlık takip et.",
          "lead": "Wawe Journal’ın prop firma takibi, işlemlerini firmanın kural setine göre kontrol eder: günlük kayıp limiti, maksimum düşüş, kâr hedefi ve işlem günleri. Kötü bir gün challenge’ı bitirmeden önce ne kadar payının kaldığını görürsün.",
          "cta_track": "Challenge’ı ücretsiz takip et",
          "cta_plans": "Planları gör",
          "presets_title": "FTMO, FundedNext ve FundingPips için hazır ön ayarlar <span class=\"dim\">ve diğer tüm firmalar için özel şablon.</span>",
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
              "d": "cTrader’ı otomatik senkronize et ya da bir MetaTrader 4/5, CSV veya Excel ekstresi içe aktar."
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
              "a": "Wawe Journal; FTMO (1-Step ve 2-Step), FundedNext (Stellar 1-Step, 2-Step ve Lite) ve FundingPips (2-Step Standard ve Pro) için hazır kural ön ayarları sunar. The5ers, Topstep, E8 Markets, Apex Trader Funding veya Alpha Capital gibi diğer firmalar için özel şablonla başla ve günlük kayıp, düşüş, hedef ve sıfırlanma saat dilimini kendin gir."
            },
            "1": {
              "q": "Kural ön ayarları her zaman güncel mi?",
              "a": "Ön ayarlar her firmanın herkese açık kurallarına göre kontrol edilir, ancak firmalar şartlarını değiştirir. Her değer düzenlenebilir kalır; rakamları kendi firmanın panelinden doğrula ve gerekirse ayarla. Wawe Journal hiçbir prop firmayla bağlantılı değildir."
            },
            "2": {
              "q": "Takipçi işlemlerimi nasıl alıyor?",
              "a": "İşlem günlüğünden: otomatik senkron için cTrader’ı bağla, bir MetaTrader 4/5 ya da başka bir broker ekstresini içe aktar veya işlemleri elle gir. Takipçi her kuralı bu işlemlerden yeniden hesaplar."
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
            "3": "Planları karşılaştır →"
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
          "new_text": "AI koçunla tanış →",
          "title_h": "Aynı hatayı<br><span class=\"shine\">bir daha asla yapma.</span>",
          "sub": "Wawe Journal; analiz, AI koç, prop firma takibi ve backtest replay içeren ücretsiz bir işlem günlüğü. Hepsi tek bir yerde.",
          "start": "Ücretsiz başla",
          "signin": "Giriş yap",
          "dashboard": "Dashboard'a git"
        },
        "plat": {
          "more": "Tüm entegrasyonları gör →",
          "label": "BROKER VEYA PLATFORMUNDAN İÇE AKTAR",
          "note": "MetaTrader ve cTrader otomatik senkronize olur. Diğerleri için ekstre veya CSV içe aktar.",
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
          "dash_tag": "PANEL",
          "dash_t": "Tüm trading ayın tek ekranda.",
          "dash_d": "Toplam K/Z, kazanma oranı, kümülatif eğri, en iyi ve en kötü işlemler ve aylık hedefin.",
          "ct_tag": "CTRADER SENKRONİZASYONU",
          "ct_status": "Bağlı · salt okunur",
          "ct_d": "Kapanan pozisyonlar günlüğüne otomatik düşer. Asla emir açmaz ya da kapatmaz.",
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
          "c4_d": "Aykırı işlemleri unutma, onlardan öğren."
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
          "s3_d": "Her işlem bağlı günlüğe kaydedilir. İstatistiklerini ayrı ya da canlı işlemlerle birleşik gör."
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
          "priv_d": "Verilerini asla satmayız ve reklam için paylaşmayız. Wawe bir broker değildir ve hesaplarında asla işlem yapmaz. İşlemlerin yalnızca Wawe’yi çalıştırdığımız güvenli altyapıda saklanır. İsteğe bağlı AI koç, günlüğünün özetini yalnızca sen onu kullandığında kullanır.",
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
          "note_y": "Ayda yaklaşık $8,25, 2 ay ücretsiz.",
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
          "a5": "Otomatik senkronizasyon bugün cTrader, MetaTrader 5 ve MetaTrader 4 için aktif.\nAyrıca TradingView, Binance, Bybit, Interactive Brokers, XTB, OANDA veya herhangi bir CSV/Excel dosyasından ekstre içe aktarabilirsin.\nNinjaTrader ve daha fazlası için otomatik senkronizasyon yolda. Her entegrasyonu ancak hatasız olduğunda ekleriz, çünkü trading’de yanlış rakama yer yoktur.",
          "q6": "Verilerim gizli mi?",
          "a6": "Evet. Verilerini asla satmayız ve reklam için paylaşmayız. İşlemlerin, broker bağlantıların ve hesap verilerin yalnızca Wawe’yi çalıştırdığımız güvenli altyapı sağlayıcılarında saklanır. Tek istisna isteğe bağlı AI koç, o da sadece sen kullandığında (sonraki soruya bak).",
          "a6_link": "Gizlilik politikamızı oku →",
          "q7": "AI koç neyi görüyor, verilerim nereye gidiyor?",
          "a7": "Bir mesaj gönderdiğinde koç sorunu ve günlüğünün bir özetini kullanır: istatistikler, stratejiler, notlarıyla birlikte son ve en büyük işlemlerin, prop challenge’ların ve backtest’lerin. E-postan, adın, ödeme bilgilerin ve broker anahtarların asla kullanılmaz. Notlarına ve sohbetlerine kişisel bilgi yazma. Koç isteğe bağlıdır: kullanmazsan hiçbir verin ona gitmez. Cevapları hatalı olabilir ve yatırım tavsiyesi değildir.",
          "a7_link": "AI koç verilerini nasıl kullanıyor →",
          "q8": "Wawe Journal mı, Wave Journal mı?",
          "a8": "Doğrusu Wawe Journal: w ile yazılır, “wave” (dalga) gibi okunur. İsim, piyasadaki dalgalara bir göndermedir. Bizi her zaman wawejournal.com adresinde bulursun; benzer isimli diğer ürünlerle bir bağlantımız yok."
        },
        "cta": {
          "title_h": "Kaderini yeniden yaz.<br><span class=\"soft\">Günlüğünü şimdi oluştur.</span>",
          "btn": "Ücretsiz başla →"
        },
        "ft": {
          "resources": "KAYNAKLAR",
          "integrations": "Entegrasyonlar",
          "tools": "Ücretsiz araçlar",
          "blog": "Blog",
          "glossary": "Trading sözlüğü",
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
        yearly_f2: '2 ay ücretsiz',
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
        val_trans_desc: 'Verilerinizin nasıl kullanıldığını her zaman açıkça belirtiriz.',
        val_sim_title: 'Sadelik:',
        val_sim_desc: 'Karmaşık özellikler yerine işe yarayan, sade arayüzler tasarlarız.',
        val_inno_title: 'Yenilikçilik:',
        val_inno_desc: 'Teknolojinin en güncel araçlarını kullanarak sürekli gelişiriz.',
        team_title: 'Ekibimiz',
        team_desc: 'Samimi olmak gerekirse bir ekibim yok tek kişi kurdum bu projeyi. Belki bu projede de öyle sonuçlanacak ama asla denemekten sıkılmam.',
        why_title: 'Neden "Wawe"?',
        why_desc: '"Wawe", "wave" (dalga) gibi okunur ama w ile yazılır; bu kelimenin bize özel yazımıdır. Piyasalardaki dalgalanmaları, trader\'ların iniş çıkışlarını ve sürekli hareket halindeki finans dünyasını temsil eder. Her dalga yeni bir fırsattır.'
      },
      contact: {
        title: 'İletişim',
        get_in_touch: 'Bize Ulaşın',
        email_label: 'E-posta',
        address_label: 'Adres',
        hours_label: 'Çalışma Saatleri',
        hours_weekdays: 'Hafta içi: 09:00 - 18:00',
        hours_weekend: 'Hafta sonu: Kapalı',
        social_media: 'Sosyal Medya',
        location_title: 'Konum',
        support_title: 'Destek Talepleri',
        support_desc: 'Teknik destek, hesap sorunları veya önerileriniz için bize e-posta gönderebilirsiniz. En kısa sürede dönüş yapacağız.',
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
            "desc_y": "Etwa $8.25 im Monat, 2 Monate gratis.",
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
              "a": "Der Jahresplan kostet $99 im Jahr, etwa $8.25 im Monat, verglichen mit $144 für zwölf Monatszahlungen: rund 31 % weniger, also zwei Monate gratis."
            }
          }
        },
        "prop": {
          "crumb": "Prop-Firm-Tracker",
          "h1": "Bestehe die Challenge. Behalte jede Regel in Echtzeit im Blick.",
          "lead": "Der Prop-Firm-Tracker von Wawe Journal prüft deine Trades gegen das Regelwerk deiner Firma: Tagesverlustlimit, maximaler Drawdown, Gewinnziel und Handelstage. Du siehst, wie viel Spielraum dir bleibt, bevor ein schlechter Tag die Challenge beendet.",
          "cta_track": "Challenge kostenlos tracken",
          "cta_plans": "Pläne ansehen",
          "presets_title": "Fertige Presets für FTMO, FundedNext und FundingPips <span class=\"dim\">und eine eigene Vorlage für jede andere Firma.</span>",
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
              "d": "Synchronisiere cTrader automatisch oder importiere einen MetaTrader-4/5-, CSV- oder Excel-Kontoauszug."
            },
            "1": {
              "t": "Wähle deine Firma und Größe",
              "d": "Wähle das Preset, die Phase und die Kontogröße, von $5K bis $200K oder einen eigenen Kontostand."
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
              "a": "Wawe Journal bringt fertige Regel-Presets für FTMO (1-Step und 2-Step), FundedNext (Stellar 1-Step, 2-Step und Lite) und FundingPips (2-Step Standard und Pro) mit. Für jede andere Firma, etwa The5ers, Topstep, E8 Markets, Apex Trader Funding oder Alpha Capital, startest du mit der eigenen Vorlage und gibst Tagesverlust, Drawdown, Ziel und Reset-Zeitzone selbst ein."
            },
            "1": {
              "q": "Sind die Regel-Presets immer aktuell?",
              "a": "Die Presets werden mit den öffentlichen Regeln jeder Firma abgeglichen, aber Firmen ändern ihre Bedingungen. Jeder Wert bleibt editierbar, prüfe die Zahlen also im Dashboard deiner Firma und passe sie bei Bedarf an. Wawe Journal ist mit keiner Prop-Firm verbunden."
            },
            "2": {
              "q": "Woher bekommt der Tracker meine Trades?",
              "a": "Aus deinem Journal: Verbinde cTrader für die automatische Synchronisierung, importiere einen MetaTrader-4/5- oder anderen Broker-Kontoauszug oder erfasse Trades von Hand. Der Tracker berechnet jede Regel aus diesen Trades neu."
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
            "3": "Pläne vergleichen →"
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
              "d": "Jeder neue Abonnent erhöht dein Guthaben um deine Provision. Ab $20 kannst du eine Auszahlung in BTC oder LTC anfordern."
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
              "a": "Dein Guthaben wächst mit jedem neuen Abonnenten. Sobald es $20 erreicht, fordere unter „Meine Einnahmen“ eine Auszahlung an. Nach Prüfung der Anfrage senden wir sie in BTC oder LTC an die gespeicherte Wallet-Adresse."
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
          "new_text": "Dein KI-Coach ist da →",
          "title_h": "Mach denselben Fehler<br><span class=\"shine\">nie wieder.</span>",
          "sub": "Wawe Journal ist ein kostenloses Trading-Journal mit Analyse, KI-Coach, Prop-Firm-Tracking und Backtest-Replay. Alles an einem Ort.",
          "start": "Kostenlos starten",
          "signin": "Anmelden",
          "dashboard": "Zum Dashboard"
        },
        "plat": {
          "more": "Alle Integrationen ansehen →",
          "label": "IMPORT VON DEINEM BROKER ODER DEINER PLATTFORM",
          "note": "MetaTrader und cTrader synchronisieren automatisch. Für alle anderen importierst du einen Kontoauszug oder eine CSV.",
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
          "dash_tag": "DASHBOARD",
          "dash_t": "Dein ganzer Trading-Monat auf einem Bildschirm.",
          "dash_d": "Gesamt-P&L, Gewinnquote, kumulative Kurve, beste und schlechteste Trades und dein Monatsziel.",
          "ct_tag": "CTRADER-SYNC",
          "ct_status": "Verbunden · nur Lesezugriff",
          "ct_d": "Geschlossene Positionen landen automatisch in deinem Journal. Wir platzieren oder schließen niemals Orders.",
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
          "c4_d": "Lerne aus den Ausreißern, statt sie zu vergessen."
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
          "s3_d": "Jeder Trade wird im verknüpften Journal gespeichert. Sieh die Statistiken getrennt oder zusammen mit dem Live-Trading."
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
          "priv_d": "Wir verkaufen deine Daten nie und geben sie nicht für Werbung weiter. Wawe ist kein Broker und handelt niemals auf deinen Konten. Deine Trades werden nur auf der sicheren Infrastruktur gespeichert, auf der Wawe läuft. Der optionale KI-Coach nutzt eine Zusammenfassung deines Journals nur, wenn du ihn verwendest.",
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
          "note_y": "Etwa 8,25 $ pro Monat, 2 Monate gratis.",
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
          "a5": "Die automatische Synchronisierung ist heute für cTrader, MetaTrader 5 und MetaTrader 4 live.\nDu kannst außerdem Kontoauszüge von TradingView, Binance, Bybit, Interactive Brokers, XTB, OANDA oder jede CSV-/Excel-Datei importieren.\nAuto-Sync für NinjaTrader und mehr ist in Arbeit. Wir fügen jede Integration erst hinzu, wenn sie fehlerfrei ist, denn im Trading ist kein Platz für falsche Zahlen.",
          "q6": "Sind meine Daten privat?",
          "a6": "Ja. Wir verkaufen deine Daten nie und geben sie nicht für Werbung weiter. Deine Trades, Broker-Verbindungen und Kontodaten werden nur bei den sicheren Infrastrukturanbietern gespeichert, auf denen Wawe läuft. Die einzige Ausnahme ist der optionale KI-Coach, und nur wenn du ihn nutzt (siehe nächste Frage).",
          "a6_link": "Lies unsere Datenschutzerklärung →",
          "q7": "Was sieht der KI-Coach, und wohin gehen meine Daten?",
          "a7": "Wenn du eine Nachricht sendest, nutzt der Coach deine Frage und eine Zusammenfassung deines Journals: Statistiken, Strategien, letzte und größte Trades mit ihren Notizen, Prop-Challenges und Backtests. Niemals deine E-Mail, deinen Namen, Zahlungsdaten oder Broker-Tokens. Schreib keine persönlichen Daten in deine Notizen oder Chats. Der Coach ist optional: Wenn du ihn nicht nutzt, gehen keine deiner Daten an ihn. Seine Antworten können falsch sein und sind keine Anlageberatung.",
          "a7_link": "Wie der KI-Coach deine Daten nutzt →",
          "q8": "Heißt es Wawe Journal oder Wave Journal?",
          "a8": "Richtig ist Wawe Journal: mit w geschrieben und wie „wave“ ausgesprochen. Der Name spielt auf die Wellen der Märkte an. Du findest uns immer unter wawejournal.com; mit anderen Produkten ähnlichen Namens haben wir nichts zu tun."
        },
        "cta": {
          "title_h": "Schreib dein Schicksal neu.<br><span class=\"soft\">Erstelle jetzt dein Journal.</span>",
          "btn": "Kostenlos starten →"
        },
        "ft": {
          "resources": "RESSOURCEN",
          "integrations": "Integrationen",
          "tools": "Kostenlose Tools",
          "blog": "Blog",
          "glossary": "Trading-Glossar",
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
        val_trans_desc: 'Wir legen stets transparent dar, wie Ihre Daten verarbeitet werden.',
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
        get_in_touch: 'Kontaktieren Sie uns',
        email_label: 'E-Mail',
        address_label: 'Adresse',
        hours_label: 'Öffnungszeiten',
        hours_weekdays: 'Mo - Fr: 09:00 - 18:00',
        hours_weekend: 'Wochenende: Geschlossen',
        social_media: 'Soziale Medien',
        location_title: 'Standort',
        support_title: 'Support-Anfragen',
        support_desc: 'Für technischen Support, Kontofragen oder Feedback schreiben Sie uns eine E-Mail.',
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