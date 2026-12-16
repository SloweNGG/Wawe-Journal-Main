// Trading sözlüğü verisi: /glossary ve /glossary/<slug> sayfaları buradan üretilir.
// Formüller uygulamanın hesabıyla AYNI olmalı (public/interface/shared/trade-metrics.js → WwMetrics.summarize):
//   win rate = kazançlı / tüm kapanmış (başabaş paydada), profit factor = brüt kazanç / brüt kayıp,
//   payoff = ort. kazanç / ort. kayıp, expectancy = toplam K/Z / işlem sayısı,
//   max drawdown = 0'dan başlayan kümülatif K/Z eğrisinde zirveden en büyük düşüş (para),
//   sharpe = işlem başı ortalama / popülasyon standart sapması (yıllık değil, risksiz faiz yok, en az 2 işlem).
// Örneklerdeki sayılar elle doğrulandı; bir örneği değiştirirsen sonucu yeniden hesapla.
// Diller: İngilizce metin burada, Türkçe çeviri src/data/glossary-tr.ts'te (aynı slug'lar, aynı sayılar).
// Sayfalar: /glossary, /glossary/<slug> (EN) ve /tr/glossary, /tr/glossary/<slug> (TR); şablon: src/components/glossary/*.
// Yeni terim = buraya bir kayıt + glossary-tr.ts'e çevirisi (eksik çeviri derlemeyi durdurur).

import { GLOSSARY_TR } from './glossary-tr';

export type GlossaryLang = 'en' | 'tr';
export const GLOSSARY_LANGS: GlossaryLang[] = ['en', 'tr'];
export const SITE = 'https://wawejournal.com';

export interface GlossaryTerm {
  slug: string;
  term: string;
  /** Sayfa başlığı (soru biçimi) */
  h1: string;
  /** <title> (| Wawe Journal eklenir) — 45 karakter civarı */
  title: string;
  description: string;
  /** Tek cümlelik tanım (hub kartı ve DefinedTerm.description) */
  short: string;
  formula: string[];
  formulaNote?: string;
  example: { intro: string; rows: [string, string][]; result: string };
  good: string[];
  pitfalls: string[];
  inWawe: { text: string; href: string; label: string };
  related: string[];
  faq: { q: string; a: string }[];
  /** Sayfaya gömülü hesaplayıcı (src/components/glossary/*) */
  calc?: 'rr';
  /** Ek tablo; satırlar derleme anında hesaplanabilir (elle sayı yazma) */
  table?: { h: string; intro: string; head: string[]; rows: string[][]; note?: string };
  /** Ek rehber bölümleri (Worked example'dan sonra) */
  guide?: { h: string; p: string[] }[];
  /** Sayfa sonu CTA paragrafı; yoksa "Wawe Journal tracks <terim> ..." kalıbı (yalnızca uygulamanın gerçekten hesapladığı terimlerde) */
  ctaP?: string;
}

/** Çeviri: slug, related ve calc İngilizce kayıttan gelir; CTA paragrafı her çeviride yazılır */
export type GlossaryText = Omit<GlossaryTerm, 'slug' | 'related' | 'calc' | 'ctaP'> & { ctaP: string };

// R:R tablosu: başa baş kazanma oranı ve farklı kazanma oranlarında işlem başına beklenti (R), maliyetler hariç
const pctTxt = (x: number) => (Math.round(x * 1000) / 10).toFixed(1) + '%';
const rTxt = (x: number) => (x > 0.0001 ? '+' : x < -0.0001 ? '−' : '') + Math.abs(Math.round(x * 100) / 100).toFixed(2) + 'R';
const RR_ROWS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5].map((r) => [
  '1:' + r,
  pctTxt(1 / (1 + r)),
  ...[0.3, 0.4, 0.5].map((w) => rTxt(w * r - (1 - w))),
]);

export const GLOSSARY: GlossaryTerm[] = [
  {
    slug: 'win-rate',
    term: 'Win rate',
    h1: 'What is win rate in trading?',
    title: 'Win Rate in Trading: Formula & Example',
    description: "What win rate means in trading, how to calculate it, which win rate is good enough for your risk-reward, and why a high win rate alone does not make money.",
    short: 'The share of your closed trades that ended in profit, as a percentage.',
    formula: ['Win rate = winning trades ÷ all closed trades × 100'],
    formulaNote: 'Break-even trades count in the denominator: they are closed trades, just not winners.',
    example: {
      intro: 'A month of trading on EURUSD and gold:',
      rows: [['Closed trades', '42'], ['Winners', '24'], ['Losers', '16'], ['Break-even', '2']],
      result: 'Win rate = 24 ÷ 42 × 100 = 57.1%',
    },
    good: [
      'There is no single good number: it depends on how big your wins are compared with your losses.',
      'The win rate you need to break even is 1 ÷ (1 + payoff ratio). With wins twice as big as losses you only need 33.3%; with equal-sized wins and losses you need 50%.',
      'Scalpers often run 55–70% with small targets; trend followers can be profitable at 30–40% with large winners.',
    ],
    pitfalls: [
      'Taking profits early to protect the win rate usually shrinks the average win more than it helps.',
      'A win rate from fewer than 30–50 trades moves a lot with each new trade; judge it on a larger sample.',
      'Compare win rate per strategy and per session, not only for the whole account.',
    ],
    inWawe: { text: 'Wawe Journal shows your win rate on the dashboard and breaks it down by strategy, weekday and session, so you can see which setups carry the number.', href: '/#analytics', label: 'See the analytics' },
    related: ['payoff-ratio', 'expectancy', 'profit-factor'],
    faq: [
      { q: 'Is a 50% win rate good?', a: 'It is profitable only if your average win is larger than your average loss, after costs. With a payoff ratio of 1.5, a 50% win rate gives a positive expectancy.' },
      { q: 'Do break-even trades lower my win rate?', a: 'Yes. They are closed trades that are not winners, so they count in the total. Many traders tag them separately to see how often they move the stop to entry.' },
    ],
  },
  {
    slug: 'profit-factor',
    term: 'Profit factor',
    h1: 'What is profit factor?',
    title: 'Profit Factor: Formula, Example & Good Values',
    description: "Profit factor is gross profit divided by gross loss. See the formula with a worked example, what a good profit factor is and how to read it with win rate.",
    short: 'Gross profit divided by gross loss: how many dollars you make for every dollar you lose.',
    formula: ['Profit factor = gross profit ÷ gross loss'],
    formulaNote: 'Gross profit is the sum of all winning trades; gross loss is the sum of all losing trades, as a positive number. With no losing trades the profit factor is infinite.',
    example: {
      intro: '20 closed trades in a month:',
      rows: [['Sum of the 11 winners', '$3,000'], ['Sum of the 9 losers', '−$2,000'], ['Net P&L', '+$1,000']],
      result: 'Profit factor = 3,000 ÷ 2,000 = 1.50',
    },
    good: [
      'Below 1.0: the strategy loses money.',
      '1.0–1.3: profitable on paper, but thin. Costs, slippage or a bad week can wipe it out.',
      '1.5–2.0: a solid edge for most discretionary traders.',
      'Above 2.5 on a large sample is rare; on a small sample it usually means not enough trades yet.',
    ],
    pitfalls: [
      'Use net P&L after commission and swap, or the profit factor looks better than your account.',
      'One outsized winner can carry the whole number. Check it with and without your biggest trade.',
      'Profit factor says nothing about how deep the losing streaks were: read it with max drawdown.',
    ],
    inWawe: { text: 'Wawe Journal calculates profit factor from your closed trades after commission and swap, for the whole account and for each strategy, and compares it with the previous period.', href: '/#analytics', label: 'See the analytics' },
    related: ['expectancy', 'sharpe-ratio', 'max-drawdown'],
    faq: [
      { q: 'What is a good profit factor for day trading?', a: 'Around 1.5 or higher over at least 50–100 trades is a healthy edge after costs. Above 2 is excellent if the sample is large.' },
      { q: 'How is profit factor different from payoff ratio?', a: 'Profit factor uses totals (all wins against all losses), so it includes your win rate. Payoff ratio uses averages (average win against average loss) and ignores how often you win.' },
    ],
  },
  {
    slug: 'expectancy',
    term: 'Expectancy',
    h1: 'What is expectancy in trading?',
    title: 'Trading Expectancy: Formula & Example',
    description: "Expectancy is the average you make or lose per trade. See the formula with win rate and average win/loss, a worked example and how to compare setups with it.",
    short: 'The average profit or loss per trade, the single number that says whether a strategy has an edge.',
    formula: [
      'Expectancy = total net P&L ÷ number of trades',
      'Equivalent: (win rate × average win) − (loss rate × average loss)',
    ],
    formulaNote: 'The two forms give the same result when break-even trades are counted as zero. Divide by your usual risk per trade to get expectancy in R.',
    example: {
      intro: '50 trades with a fixed $100 risk per trade:',
      rows: [['Win rate', '40%'], ['Average win', '$250'], ['Loss rate', '60%'], ['Average loss', '$100']],
      result: 'Expectancy = 0.40 × 250 − 0.60 × 100 = $40 per trade (+0.4R), about $2,000 over the 50 trades',
    },
    good: [
      'Anything above zero after costs is an edge; the question is whether it is big enough to survive your drawdowns.',
      'Expressed in R it becomes comparable across accounts and position sizes: +0.2R to +0.5R per trade is a good discretionary edge.',
    ],
    pitfalls: [
      'A positive expectancy from 15 trades can be luck. Look for it to stay positive as the sample grows.',
      'Expectancy hides the path: two strategies with the same expectancy can have very different drawdowns.',
      'Compare expectancy per setup. One setup with a negative expectancy can cancel out two good ones.',
    ],
    inWawe: { text: 'Wawe Journal shows expectancy per trade for your account and each strategy, and the AI coach flags setups whose expectancy is negative.', href: '/ai-trading-coach', label: 'How the AI coach uses it' },
    related: ['win-rate', 'payoff-ratio', 'r-multiple'],
    faq: [
      { q: 'Can a strategy with a low win rate have a positive expectancy?', a: 'Yes. At a 35% win rate, an average win three times the average loss gives 0.35 × 3 − 0.65 × 1 = +0.40R per trade.' },
      { q: 'How many trades do I need to trust expectancy?', a: 'There is no exact number, but under 30 trades the result changes a lot with every trade. 100 or more, in similar market conditions, gives a much steadier estimate.' },
    ],
  },
  {
    slug: 'max-drawdown',
    term: 'Max drawdown',
    h1: 'What is max drawdown?',
    title: 'Max Drawdown in Trading: Formula & Example',
    description: "Max drawdown is the largest drop from an equity peak to a later low. Learn how to calculate it from your trades and how it differs from prop firm rules.",
    short: 'The largest fall from a peak in your cumulative P&L to a later low, before a new peak is reached.',
    formula: ['Drawdown at a point = equity − highest equity so far', 'Max drawdown = the largest of those drops'],
    formulaNote: 'It can be measured in money or as a percentage of the peak. Prop firms define their own drawdown limits, often against the starting balance and with a daily reset.',
    example: {
      intro: 'Cumulative P&L after each of six trades:',
      rows: [['+$500', 'equity $500'], ['+$300', 'equity $800 (new peak)'], ['−$200', 'equity $600'], ['−$400', 'equity $200 (lowest point)'], ['+$100', 'equity $300'], ['+$700', 'equity $1,000 (new peak)']],
      result: 'Max drawdown = $800 − $200 = $600',
    },
    good: [
      'Judge it against your expectancy: a drawdown of 10–20 average losses is normal for most strategies.',
      'For a funded account the relevant number is the firm’s limit, not your historical drawdown: keep your worst losing streak well inside it.',
    ],
    pitfalls: [
      'Max drawdown from a backtest is usually smaller than the one you will meet live. Plan for worse.',
      'Raising position size after a drawdown is the fastest way to make it deeper.',
      'Equity drawdown (open trades included) can be deeper than drawdown measured on closed trades.',
    ],
    inWawe: { text: 'Wawe Journal draws your cumulative P&L curve with its drawdowns and tracks prop firm drawdown rules, static or end-of-day trailing, in real time.', href: '/prop-firm-tracker', label: 'Prop firm drawdown tracking' },
    related: ['profit-factor', 'sharpe-ratio', 'r-multiple', 'risk-of-ruin'],
    faq: [
      { q: 'Is max drawdown the same as a prop firm’s max loss rule?', a: 'Not exactly. A prop firm usually measures from your starting balance (static) or from your highest end-of-day balance (trailing), and often also has a daily loss limit. Use the free drawdown calculator to check your room against a specific firm.' },
      { q: 'What is a recovery factor?', a: 'Net profit divided by max drawdown. A recovery factor of 3 means you made three times your worst drawdown.' },
    ],
  },
  {
    slug: 'r-multiple',
    term: 'R-multiple',
    h1: 'What is an R-multiple?',
    title: 'R-Multiple in Trading: Formula & Example',
    description: "An R-multiple measures a trade in units of its initial risk. Learn how to calculate R, why it beats dollar P&L for review and what losses beyond −1R mean.",
    short: 'A trade’s result divided by the amount you risked on it, so every trade is measured in units of risk (R).',
    formula: ['1R = |entry price − initial stop loss| × position size', 'R-multiple = net P&L ÷ 1R'],
    formulaNote: 'Use the stop you had when you entered, not where you moved it later. Without an initial stop there is no R.',
    example: {
      intro: 'Three EURUSD trades, each risking $100 (1R):',
      rows: [['Trade 1: target hit, +$250', '+2.5R'], ['Trade 2: stopped out, −$100', '−1.0R'], ['Trade 3: stop moved, −$150', '−1.5R']],
      result: 'Total = +2.5 − 1.0 − 1.5 = 0R: the moved stop cancelled the winner',
    },
    good: [
      'Losses should sit near −1R. Losses beyond −1R mean slippage, gaps or a stop that was moved or missing.',
      'Your average R per trade is your expectancy in R, comparable across any account size.',
    ],
    pitfalls: [
      'Changing risk per trade without tracking R makes dollar results impossible to compare.',
      'R based on a stop that was moved after entry flatters your losers.',
    ],
    inWawe: { text: 'Wawe Journal’s AI coach reads R from your stop losses, shows how often your losses went past −1R and what that cost, and the backtest order panel shows risk, reward and R:R before you click.', href: '/ai-trading-coach', label: 'How the AI coach reads R' },
    related: ['risk-reward-ratio', 'expectancy', 'max-drawdown'],
    faq: [
      { q: 'What does −2R mean?', a: 'You lost twice the amount you planned to risk. It usually points to a gap, slippage, or a stop that was widened or removed.' },
      { q: 'Should I size positions by R?', a: 'Risking a fixed fraction of the account per trade (for example 0.5–1%) keeps 1R steady and makes R-multiples directly comparable.' },
    ],
  },
  {
    slug: 'risk-reward-ratio',
    term: 'Risk-reward ratio',
    h1: 'What is the risk-reward ratio?',
    title: 'Risk-Reward Ratio: Calculator & Formula',
    description: "Calculate the risk-reward ratio of a trade from entry, stop and target. Formula, a break-even win rate table for every ratio, examples and common mistakes.",
    short: 'The planned profit of a trade compared with its planned loss, set by the distance to the target and the stop.',
    formula: ['Risk = |entry − stop loss|', 'Reward = |take profit − entry|', 'R:R = reward ÷ risk (written 1:2 or 2.0)'],
    formulaNote: 'Break-even win rate for a given R:R = 1 ÷ (1 + R:R), before costs.',
    example: {
      intro: 'A long EURUSD trade:',
      rows: [['Entry', '1.1000'], ['Stop loss', '1.0950 (50 pips risk)'], ['Take profit', '1.1100 (100 pips reward)'], ['Break-even win rate', '1 ÷ (1 + 2) = 33.3%']],
      result: 'R:R = 100 ÷ 50 = 1:2 (2.0)',
    },
    good: [
      '1:1.5 to 1:3 is common for discretionary setups. Higher ratios are only useful if price actually reaches the target often enough.',
      'Read R:R together with your real win rate: a 1:3 trade that hits its target 20% of the time loses money.',
    ],
    pitfalls: [
      'Planned R:R is not realized R:R. Your payoff ratio shows what you actually got.',
      'Spread and commission shrink the reward and widen the risk, especially on short timeframes.',
      'Moving the target further away to “improve” R:R without a reason lowers the hit rate.',
    ],
    inWawe: { text: 'You can record the planned R:R on every trade in Wawe Journal and see your average; in backtest replay the order panel shows risk, reward and R:R before you place the order.', href: '/backtesting', label: 'Practice it in backtest replay' },
    related: ['r-multiple', 'payoff-ratio', 'win-rate', 'lot-size'],
    faq: [
      { q: 'Is a 1:2 risk-reward always better than 1:1?', a: 'Only if the win rate does not drop too much. 1:1 at 60% gives +0.2R per trade; 1:2 at 30% gives −0.1R.' },
      { q: 'How is risk-reward different from payoff ratio?', a: 'Risk-reward is planned before the trade from the stop and target. Payoff ratio is measured after the trades from your actual average win and loss.' },
      { q: 'What does a risk-reward ratio of 2 mean?', a: 'The target is twice as far from the entry as the stop. If you risk $100, the trade makes $200 at the target and loses $100 at the stop. You need to win more than 33.3% of such trades to come out ahead before costs.' },
      { q: 'Is risk-reward written 1:2 or 2:1?', a: 'Both are used. "Risk to reward 1:2" and "reward to risk 2:1" describe the same trade: one unit of risk for two units of reward. Many traders and platforms simply write the reward multiple, 2.0 or 2R. When a number is quoted alone, check which way round it is meant.' },
      { q: 'How do I see the risk-reward ratio on TradingView?', a: 'Use the Long Position or Short Position drawing tool. Place it at the entry, then drag the stop and target edges; the tool shows the risk-reward ratio in the middle of the box, and the settings let you enter your account size and risk to see the quantity.' },
      { q: 'What is a good risk-reward ratio for day trading?', a: 'There is no single number. Day traders often aim for 1:1.5 to 1:2, but spread and commission take a bigger share of small targets, so the realized ratio is lower than the planned one. Check your journal: the ratio is good if your real win rate is above the break-even rate for it after costs.' },
    ],
    calc: 'rr',
    table: {
      h: 'Risk-reward ratio table',
      intro: 'The break-even win rate for each ratio, and the average result per trade (in R, where 1R is the amount you risk) at three win rates. Before spread and commission.',
      head: ['Risk : reward', 'Break-even win rate', 'At 30% wins', 'At 40% wins', 'At 50% wins'],
      rows: RR_ROWS,
      note: 'Expected result per trade = win rate × R:R − (1 − win rate). +0.20R means you make 20% of your risk per trade on average: $20 per trade when you risk $100.',
    },
    guide: [
      {
        h: 'How to calculate the risk-reward ratio',
        p: [
          'Measure two distances from the entry price: to the stop loss (the risk) and to the take profit (the reward). Divide the reward by the risk. The prices can be pips, points or dollars, as long as both distances use the same unit.',
          'A short gold trade: entry 4,000.00, stop 4,010.00, target 3,970.00. Risk = 10.00, reward = 30.00, so the ratio is 30 ÷ 10 = 1:3. On a short trade the stop sits above the entry and the target below it; the math is the same.',
          'The ratio does not depend on the lot size. Lot size decides how many dollars one unit of risk is; the position size calculator turns the stop distance and your risk per trade into lots.',
        ],
      },
      {
        h: 'Risk-reward ratio and win rate',
        p: [
          'A ratio is only half of the picture. The higher the ratio, the further away the target is, and the less often price gets there. 1:3 at a 20% hit rate loses money (−0.20R per trade); 1:1 at 60% makes money (+0.20R).',
          'Compare the break-even win rate in the table with your real win rate for that setup. If your journal shows 45% winners on 1:1.5 trades, you are above the 40% break-even and have an edge of +0.13R per trade before costs.',
        ],
      },
      {
        h: 'Planned vs realized risk-reward',
        p: [
          'The ratio you plan is not always the ratio you get. Moving the stop to break-even, closing early, partial exits and slippage all change the result. Your payoff ratio (average win ÷ average loss) shows the realized number.',
          'Costs count too. With a 10-pip stop, a 20-pip target and 1 pip of spread and commission, the real risk is about 11 pips and the real reward about 19, so a planned 1:2 is closer to 1:1.7.',
        ],
      },
    ],
  },
  {
    slug: 'payoff-ratio',
    term: 'Payoff ratio',
    h1: 'What is the payoff ratio?',
    title: 'Payoff Ratio (Average Win ÷ Loss) Explained',
    description: "The payoff ratio is your average win divided by your average loss. Learn the formula, how it sets the win rate you need and how it differs from R:R.",
    short: 'Your average winning trade divided by your average losing trade, from real results.',
    formula: ['Payoff ratio = average win ÷ average loss'],
    formulaNote: 'Average win = gross profit ÷ number of winners; average loss = gross loss ÷ number of losers (as a positive number).',
    example: {
      intro: 'A month of results:',
      rows: [['Average winning trade', '$180'], ['Average losing trade', '−$120'], ['Win rate needed to break even', '1 ÷ (1 + 1.5) = 40%']],
      result: 'Payoff ratio = 180 ÷ 120 = 1.5',
    },
    good: [
      'Above 1 means your average win is bigger than your average loss.',
      'Read it with your win rate: payoff 1.5 needs more than 40% winners, payoff 1.0 needs more than 50%.',
    ],
    pitfalls: [
      'A payoff below 1 with a high win rate often means cutting winners short and letting losers run.',
      'A few large winners can lift the average; check the median win too.',
    ],
    inWawe: { text: 'Wawe Journal shows your average win, average loss and their ratio in analytics and in the PDF report, per account and per strategy.', href: '/#analytics', label: 'See the analytics' },
    related: ['win-rate', 'risk-reward-ratio', 'profit-factor'],
    faq: [
      { q: 'What is a good payoff ratio?', a: 'It depends on your win rate. Trend strategies often have a payoff of 2 or more with a win rate under 45%; scalping strategies can work with a payoff under 1 if the win rate is high enough.' },
      { q: 'Is payoff ratio the same as profit factor?', a: 'No. Profit factor = payoff ratio × (number of winners ÷ number of losers). Profit factor includes how often you win; payoff ratio does not.' },
    ],
  },
  {
    slug: 'sharpe-ratio',
    term: 'Sharpe ratio',
    h1: 'What is the Sharpe ratio?',
    title: 'Sharpe Ratio: Formula, Good Values & Example',
    description: "The Sharpe ratio formula, what a good Sharpe ratio is, how to annualize it and how the per-trade version in trading journals works, with a worked example.",
    short: 'Average return divided by the standard deviation of returns: how much result you get per unit of volatility.',
    formula: ['Classic: (average return − risk-free rate) ÷ standard deviation of returns', 'Per trade: average P&L per trade ÷ standard deviation of P&L per trade'],
    formulaNote: 'The per-trade version, used in Wawe Journal, has no risk-free rate and is not annualized, so compare it only with other per-trade Sharpe values. It needs at least two trades.',
    example: {
      intro: 'Five trades: +$200, −$100, +$150, −$50, +$100',
      rows: [['Average P&L per trade', '300 ÷ 5 = $60'], ['Squared deviations', '19,600 + 25,600 + 8,100 + 12,100 + 1,600 = 67,000'], ['Variance (÷ 5)', '13,400'], ['Standard deviation', '√13,400 ≈ $115.76']],
      result: 'Per-trade Sharpe = 60 ÷ 115.76 ≈ 0.52',
    },
    // Yıllık Sharpe için yaygın yorum aralıkları (resmî bir standart değil); çarpanlar √252, √52, √12
    table: {
      h: 'What is a good Sharpe ratio?',
      intro: 'These ranges are the usual rule of thumb for an annualized Sharpe ratio, the scale funds and most backtest reports use.',
      head: ['Annualized Sharpe', 'Usual reading'],
      rows: [
        ['Below 0', 'Losing: the average return is negative (or below the risk-free rate).'],
        ['0 to 1', 'Positive, but the swings are large for the return. Common for single strategies.'],
        ['1 to 2', 'Good. Most investors would be happy with this over several years.'],
        ['2 to 3', 'Very good. Rare outside short periods or market-neutral strategies.'],
        ['Above 3', 'Exceptional. Check the sample: a short history or a backtest without costs often explains it.'],
      ],
      note: 'A rule of thumb, not a standard. Compare Sharpe ratios only on the same time scale, over a long enough period and with costs included.',
    },
    guide: [
      {
        h: 'How to annualize the Sharpe ratio',
        p: [
          'Multiply the Sharpe ratio of a period by the square root of the number of periods in a year. Daily returns: × √252 ≈ 15.87. Weekly: × √52 ≈ 7.21. Monthly: × √12 ≈ 3.46. A daily Sharpe of 0.10 is about 1.59 a year.',
          'This assumes the returns of one period do not depend on the last one. For a per-trade Sharpe the same idea, × √(trades per year), only works if your trades are independent and similar in size, so treat the result as a rough guide.',
        ],
      },
      {
        h: 'Sharpe ratio vs Sortino ratio',
        p: [
          'The Sharpe ratio divides by the standard deviation of all returns, so a big winning day counts as risk just like a big losing day. The Sortino ratio divides only by the downside deviation, the spread of the losing returns.',
          'For a trader whose results are lopsided, a few large winners and many small losers, Sortino is usually higher than Sharpe and describes the risk better. Use both, and look at max drawdown as well, because neither ratio tells you how deep the worst losing run was.',
        ],
      },
    ],
    good: [
      'Higher means steadier results. Per-trade values between 0.2 and 0.5 are common for profitable discretionary traders.',
      'Use it to compare strategies on the same account: the higher one gives you the same result with smaller swings.',
    ],
    pitfalls: [
      'Sharpe treats big wins as risk too, because it uses all deviations. The Sortino ratio uses only the downside.',
      'Per-trade and annualized Sharpe ratios are not comparable with each other.',
      'With a handful of trades the standard deviation, and so the ratio, is unreliable.',
    ],
    inWawe: { text: 'Wawe Journal shows the per-trade Sharpe ratio next to profit factor in analytics and compares it with the previous period.', href: '/#analytics', label: 'See the analytics' },
    related: ['expectancy', 'max-drawdown', 'profit-factor'],
    faq: [
      { q: 'Why is my Sharpe ratio shown as “—”?', a: 'With fewer than two closed trades, or when every trade had exactly the same result, the standard deviation is zero and the ratio cannot be calculated.' },
      { q: 'What is a good Sharpe ratio?', a: 'For an annualized Sharpe of a fund, above 1 is good and above 2 is very good. A per-trade Sharpe is a different scale, so compare it only with your own strategies or periods.' },
      { q: 'What is the Sharpe ratio equation?', a: 'Sharpe ratio = (average return − risk-free rate) ÷ standard deviation of returns. With monthly returns averaging 1.5%, a risk-free rate of 0.3% a month and a standard deviation of 4%, the monthly Sharpe is (1.5 − 0.3) ÷ 4 = 0.30, or about 1.04 a year (× √12).' },
      { q: 'Can the Sharpe ratio be too high?', a: 'Yes, in the sense that a very high value is often a warning sign. Above 3 on a long, real track record is rare; on a short history or a backtest it usually means too few data points, missing costs or a strategy that sells rare large losses, such as selling options or martingale sizing, which look smooth until they are not.' },
    ],
  },
  // --- 2026-12-03: forex ve prop firma terimleri. Örnek sayıları betikle doğrulandı (risk of ruin: kapalı formül + Monte Carlo) ---
  {
    slug: 'pip',
    term: 'Pip',
    h1: 'What is a pip in forex?',
    title: 'Pip in Forex: Meaning, Pip Value & Example',
    description: "A pip is the standard unit of price movement in forex. See the pip size for USD and JPY pairs, how to work out pip value per lot and how pips turn into money.",
    short: 'The standard unit of price movement for a currency pair: 0.0001 for most pairs, 0.01 for pairs quoted in yen.',
    formula: [
      'Pip size = 0.0001 (most pairs) or 0.01 (JPY-quoted pairs)',
      'Pip value of 1 lot = pip size × 100,000 units, in the quote currency',
      'Profit or loss = pips × pip value of 1 lot × lots',
    ],
    formulaNote: 'The pip value comes out in the quote currency: exactly $10 per lot when USD is the quote currency. For other pairs, convert at the current rate: on USD/JPY one pip is 1,000 yen per lot, about $6.67 when USD/JPY is at 150. Most brokers quote a fifth decimal, a pipette, worth a tenth of a pip.',
    example: {
      intro: 'A long EUR/USD trade of 0.50 lots:',
      rows: [['Entry', '1.0850'], ['Exit', '1.0885'], ['Move', '1.0885 − 1.0850 = 0.0035 = 35 pips'], ['Pip value', '$10 per lot × 0.50 = $5 per pip']],
      result: 'Profit = 35 pips × $5 = $175',
    },
    good: [
      'Pips are a unit, not a score. A 20-pip stop can be tight on a fast pair and wide on a quiet one, so set the stop from the chart, not from a fixed pip count.',
      'Compare results across pairs in money or in R, not in pips: a pip on USD/JPY is worth less than a pip on EUR/USD.',
      'Gold and indices are often measured in points or in price ($1.00 on gold) instead of pips. Check which unit your platform uses before you copy a stop size.',
    ],
    pitfalls: [
      'Mixing up pips and points. On a 5-digit EUR/USD quote a MetaTrader point is 0.00001, so 10 points are 1 pip.',
      'Assuming every pip is worth $10 per lot. That only holds when USD is the quote currency.',
      'Reviewing trades as “+30 pips” without the lot size: the money result depends on both.',
    ],
    inWawe: { text: 'Wawe Journal syncs your trades from cTrader and MetaTrader 4/5 automatically, with entry, stop loss and P&L after commission and swap, so you review every trade in money and in R instead of pips alone.', href: '/#journal', label: 'See the journal' },
    related: ['lot-size', 'spread', 'leverage'],
    faq: [
      { q: 'How much is 1 pip worth?', a: 'On a standard lot (100,000 units) one pip is worth $10 when USD is the quote currency, as on EUR/USD or GBP/USD. At 0.10 lots it is $1 and at 0.01 lots $0.10. On other pairs the value moves with the exchange rate.' },
      { q: 'What is a pip on gold?', a: 'There is no single standard. Many brokers call $0.10 a pip on XAU/USD, others $0.01 or $1.00. With a 100-ounce lot, every $1.00 move in the gold price is $100 per lot, whatever your broker calls it.' },
      { q: 'What is the difference between a pip and a point?', a: 'In MetaTrader a point is the smallest price step the broker quotes. On a 5-digit EUR/USD quote a point is 0.00001, so 10 points make 1 pip. On indices and gold, “points” often mean whole price units instead.' },
    ],
    ctaP: 'Wawe Journal turns every synced or imported trade into win rate, expectancy and R-multiples, whatever the pair. Free to start.',
  },
  {
    slug: 'lot-size',
    term: 'Lot size',
    h1: 'What is lot size in trading?',
    title: 'Lot Size in Forex: How to Calculate It',
    description: "What a lot is in forex (standard, mini, micro) and how to calculate your lot size from the stop loss and risk per trade, with a worked example.",
    short: 'How big a position is. In forex one standard lot is 100,000 units of the base currency; 0.10 is a mini lot and 0.01 a micro lot.',
    formula: [
      'Risk amount = account balance × risk per trade (%)',
      'Lot size = risk amount ÷ (stop loss in pips × pip value of 1 lot)',
    ],
    formulaNote: 'Round down to your broker’s lot step, usually 0.01, so the real risk stays under your limit. For gold, use the stop as a price distance and the value of a $1.00 move per lot: $100 for a 100-ounce lot.',
    example: {
      intro: 'A $10,000 account risking 1% on a GBP/USD trade with a 30-pip stop:',
      rows: [['Risk amount', '$10,000 × 1% = $100'], ['Pip value of 1 lot', '$10'], ['Loss of 1 lot at the stop', '30 × $10 = $300'], ['Exact size', '$100 ÷ $300 = 0.333 lots']],
      result: 'Lot size = 0.33 lots (rounded down): a loss at the stop costs $99',
    },
    good: [
      'The right lot size is the one that loses your planned risk at the stop, not a number you keep fixed. A wider stop means fewer lots.',
      'Many traders risk 0.5% to 2% of the account per trade. In a prop firm challenge, smaller risk leaves more room under the daily loss and max drawdown limits.',
    ],
    pitfalls: [
      'Trading the same lot size while the stop changes: a 50-pip stop then risks five times as much as a 10-pip stop.',
      'Rounding up instead of down, so every loss is a little bigger than planned.',
      'Assuming one lot is the same everywhere: on gold it is usually 100 ounces, on silver 5,000 ounces, and indices and crypto vary by broker.',
    ],
    inWawe: { text: 'Wawe Journal shows R-multiples from each trade’s stop loss, so your results stay comparable when your lot size changes, and the AI coach shows how often your losses went past −1R.', href: '/#analytics', label: 'See the analytics' },
    related: ['pip', 'leverage', 'consistency-rule'],
    faq: [
      { q: 'What is 0.01 lot in forex?', a: 'A micro lot: 1,000 units of the base currency. On EUR/USD one pip is worth $0.10 at 0.01 lots, so a 20-pip stop risks $2.' },
      { q: 'What lot size should I use on a $1,000 account?', a: 'It depends on your stop, not on the account alone. Risking 1% ($10) with a 20-pip stop on EUR/USD gives $10 ÷ (20 × $10) = 0.05 lots; with a 50-pip stop it is 0.02 lots.' },
      { q: 'Does leverage change my lot size?', a: 'No. Leverage sets how much margin a position needs, so it caps the biggest size you can open. The lot size you should trade comes from your stop and your risk per trade.' },
    ],
    ctaP: 'Wawe Journal measures every trade in R from its stop, so you see whether your sizing kept your losses where you planned. Free to start.',
  },
  {
    slug: 'spread',
    term: 'Spread',
    h1: 'What is the spread in trading?',
    title: 'Spread in Trading: Meaning, Cost & Example',
    description: "The spread is the gap between the bid and ask price. How to work out what it costs per trade and why it weighs most on short-term trades, with an example.",
    short: 'The difference between the ask price you buy at and the bid price you sell at: a cost you pay on every trade.',
    formula: [
      'Spread = ask price − bid price',
      'Spread cost = spread in pips × pip value of 1 lot × lots',
    ],
    formulaNote: 'A long trade opens at the ask and closes at the bid, so every trade starts the spread in the red. Raw-spread accounts also charge a commission per lot; add both to get the full cost.',
    example: {
      intro: 'EUR/USD quoted 1.08500 bid / 1.08512 ask, trading 2 lots:',
      rows: [['Spread', '1.08512 − 1.08500 = 0.00012 = 1.2 pips'], ['Cost per lot', '1.2 × $10 = $12'], ['Cost for 2 lots', '2 × $12 = $24'], ['Share of a 10-pip stop', '1.2 ÷ 10 = 12% of the risk']],
      result: 'The trade starts $24 in the red: 12% of the risk with a 10-pip stop, only 2.4% with a 50-pip stop',
    },
    good: [
      'Major pairs in liquid hours have the tightest spreads; crosses, exotic pairs and gold are wider, and every market widens around big news.',
      'Judge the spread against your stop and target. The shorter the trade, the bigger the share the spread takes.',
    ],
    pitfalls: [
      'Holding tight stops through news releases and the daily rollover, when spreads can widen several times: the spread alone can hit the stop.',
      'Comparing brokers on spread only. A raw spread plus commission can cost more or less than a wider spread with no commission; compare the total per lot.',
      'Forgetting that a short trade closes at the ask: the chart usually shows the bid, so a short stop can be hit before the chart touches it.',
    ],
    inWawe: { text: 'The spread is already inside the prices your broker fills, so it is in the P&L of every trade Wawe Journal syncs from cTrader and MetaTrader 4/5. Commission and swap are counted too, and profit factor and expectancy are calculated from that net result.', href: '/#analytics', label: 'See the analytics' },
    related: ['pip', 'risk-reward-ratio', 'lot-size'],
    faq: [
      { q: 'Is a 2-pip spread high?', a: 'On EUR/USD in liquid hours it is on the high side; on a cross, an exotic pair or around news it can be normal. What matters is its share of your stop: 2 pips are 20% of a 10-pip stop but only 4% of a 50-pip stop.' },
      { q: 'Why does the spread widen at night?', a: 'Around the daily rollover, about 5 pm New York time, liquidity is thin and many banks reprice, so brokers widen spreads for some minutes. The same happens around big news releases.' },
      { q: 'Do I pay the spread when I open or when I close?', a: 'Once per round trip. A buy opens at the ask and closes at the bid; the gap between the two is the spread, whether you think of it as paid at the open or at the close.' },
    ],
    ctaP: 'Wawe Journal calculates your numbers from net P&L after costs, so a strategy that only works before spread and commission shows up. Free to start.',
  },
  {
    slug: 'leverage',
    term: 'Leverage',
    h1: 'What is leverage in trading?',
    title: 'Leverage in Trading: Margin, Ratio & Example',
    description: "Leverage lets you open a position bigger than your margin. How to calculate margin and effective leverage, the EU, UK and US limits, and what it doesn’t change.",
    short: 'How large a position you may open compared with the margin your broker holds: at 1:30, $1,000 of margin opens a $30,000 position.',
    formula: [
      'Position value = lots × contract size × price',
      'Required margin = position value ÷ leverage',
      'Effective leverage = position value ÷ account balance',
    ],
    formulaNote: 'Account leverage (1:30, 1:500) only sets the margin. Effective leverage is what you actually run, and together with your stop it decides how much each move costs.',
    example: {
      intro: '1 lot of EUR/USD at 1.1600 on a $10,000 account:',
      rows: [['Position value', '1 × 100,000 × 1.1600 = $116,000'], ['Margin at 1:30', '116,000 ÷ 30 = $3,866.67'], ['Margin at 1:100', '116,000 ÷ 100 = $1,160'], ['Effective leverage', '116,000 ÷ 10,000 = 11.6:1']],
      result: 'A 20-pip move makes or costs $200 at 1:30 and at 1:100 alike: leverage changes the margin, not the risk',
    },
    good: [
      'Retail limits in the EU and UK: 1:30 on major currency pairs and 1:20 on other pairs, gold and major indices. In the USA retail forex is capped at 1:50 on majors and 1:20 on the others.',
      'Many traders keep their open positions under about 5 to 10 times the balance and risk 0.5% to 2% per trade. Prop firm accounts set their own leverage.',
    ],
    pitfalls: [
      'Reading high account leverage as a reason to trade bigger. It only lowers the margin; the lot size decides the risk.',
      'Ignoring free margin: open positions use it up, and at the stop-out level (often 50%) the broker starts closing trades.',
      'Forgetting that correlated positions add up: three EUR-based trades of 1 lot each are close to 3 lots of euro exposure.',
    ],
    inWawe: { text: 'Wawe Journal judges a trade by its stop, not by the account’s leverage: R-multiples show what each trade risked and made, and the prop firm tracker watches the daily loss and max drawdown limits in real time.', href: '/prop-firm-tracker', label: 'Prop firm rule tracking' },
    related: ['lot-size', 'spread', 'risk-of-ruin'],
    faq: [
      { q: 'What does 1:100 leverage mean?', a: 'For every $1 of margin you can open $100 of position. One lot of EUR/USD at 1.1600, worth $116,000, needs $1,160 of margin at 1:100.' },
      { q: 'Is higher leverage riskier?', a: 'Not by itself. With the same lot size and the same stop, a trade loses the same money at 1:30 and at 1:500. Higher leverage lets you open bigger positions, and that is where the risk comes from.' },
      { q: 'What is the difference between leverage and margin?', a: 'Margin is the money the broker holds while a position is open; leverage is the ratio between the position and that margin. Margin = position value ÷ leverage, so a $30,000 position at 1:30 holds $1,000 of margin.' },
    ],
    ctaP: 'Wawe Journal shows what your trades really risked, in R and against your prop firm limits, whatever leverage the account has. Free to start.',
  },
  {
    slug: 'risk-of-ruin',
    term: 'Risk of ruin',
    h1: 'What is risk of ruin in trading?',
    title: 'Risk of Ruin in Trading: Formula & Example',
    description: "Risk of ruin is the chance a losing streak drops your account to a level you can’t recover from. The formula, a worked example and the role of risk per trade.",
    short: 'The chance that a run of losses takes your account down to a ruin level, such as zero, half the balance or a prop firm’s max drawdown.',
    formula: [
      'Edge = win rate − loss rate',
      'Units = ruin drawdown ÷ risk per trade',
      'Risk of ruin ≈ ((1 − edge) ÷ (1 + edge)) ^ units',
    ],
    formulaNote: 'This classic formula is for trades that win or lose the same amount (1:1, where the edge equals your expectancy in R), a fixed risk per trade and no limit on the number of trades. For other risk-reward ratios, compounding or a set number of trades, a Monte Carlo simulation counts how many simulated accounts reach the ruin level.',
    example: {
      intro: 'A 55% win rate on 1:1 trades, with ruin set at a 20% drawdown from the starting balance:',
      rows: [['Edge', '0.55 − 0.45 = 0.10'], ['Base', '(1 − 0.10) ÷ (1 + 0.10) = 0.818'], ['Risk 2% per trade (10 units)', '0.818^10 ≈ 13.4%'], ['Risk 1% per trade (20 units)', '0.818^20 ≈ 1.8%']],
      result: 'Halving the risk per trade cuts the risk of ruin from about 13.4% to about 1.8%',
    },
    good: [
      'Aim for a risk of ruin close to zero for the drawdown you cannot accept: 1% still means one trader in a hundred with your exact numbers hits it.',
      'Risk per trade is the number you control directly; your win rate and payoff ratio only move slowly as your trading improves.',
    ],
    pitfalls: [
      'Using a win rate from a short or backtest sample. At 2% risk, 52% winners instead of 55% raise the risk of ruin in the example from 13.4% to 44.9%.',
      'Raising the risk after losses to win them back: with less balance left, each loss takes you closer to the ruin level.',
      'Treating the result as exact. Real trades vary in size, losses come in clusters and slippage makes some losses bigger, so the real risk is higher.',
    ],
    inWawe: { text: 'Wawe Journal gives you the inputs from your own trades, win rate, payoff ratio and expectancy, per account and per strategy, so you can run the numbers on real results instead of guesses.', href: '/#analytics', label: 'See the analytics' },
    related: ['expectancy', 'max-drawdown', 'consistency-rule'],
    faq: [
      { q: 'Can a profitable strategy still be ruined?', a: 'Yes. A 55% win rate on 1:1 trades is a real edge, yet at 2% risk per trade about 13% of accounts with exactly those numbers still fall 20% below the starting balance at some point. Lowering the risk per trade is the most direct fix.' },
      { q: 'What ruin level should I use for a prop firm challenge?', a: 'The firm’s max drawdown, often 10% of the starting balance. At 1% risk per trade that limit is only 10 losing units away; at 0.5% it is 20.' },
      { q: 'Does the risk-reward ratio change the risk of ruin?', a: 'Yes, through the edge: bigger wins mean you need fewer winners, so the edge per trade grows. But a higher ratio usually comes with a lower win rate and longer losing streaks, so check both together.' },
    ],
    ctaP: 'Wawe Journal shows your real win rate, payoff ratio and expectancy, the numbers your risk of ruin depends on. Free to start.',
  },
  {
    slug: 'consistency-rule',
    term: 'Consistency rule',
    h1: 'What is the consistency rule in prop trading?',
    title: 'Prop Firm Consistency Rule: Formula & Example',
    description: "The consistency rule caps how much of your profit can come from one day. The formula, the extra profit you need when your best day is too big, and an example.",
    short: 'A prop firm rule that caps your best day’s profit as a share of your total profit (or of the profit target), so one lucky day cannot pass a challenge on its own.',
    formula: [
      'Best-day share = best day’s profit ÷ basis × 100',
      'Basis = total net profit, the profit of winning days only, or the profit target, depending on the firm',
      'Extra profit needed = best day ÷ (limit ÷ 100) − basis',
    ],
    formulaNote: 'When the basis is the profit target (Topstep), going over the limit raises the target to best day ÷ (limit ÷ 100). At most firms going over is not a breach: you keep trading until the share is back under the limit.',
    example: {
      intro: 'A challenge with a 40% consistency rule on total net profit:',
      rows: [['Daily results', '+$1,200, −$300, +$400, +$200'], ['Total net profit', '$1,500'], ['Best-day share', '1,200 ÷ 1,500 = 80%'], ['Total profit needed', '1,200 ÷ 0.40 = $3,000'], ['Share on winning days only (other firms)', '1,200 ÷ 1,800 = 66.7%']],
      result: 'Extra profit needed = $3,000 − $1,500 = $1,500, made on days smaller than $1,200',
    },
    good: [
      'Limits run from about 15% (strict) to 50% of total profit. FTMO 1-Step uses 50% of total profit; Topstep’s Trading Combine uses 55% of the profit target.',
      'Steady risk meets the rule on its own: you need about two equal winning days at a 50% limit, four at 30% and seven at 15%.',
    ],
    pitfalls: [
      'Doubling the lot size on a good day: one oversized winner is the usual way to break the rule.',
      'Reading the wrong basis: 40% of total net profit, of winning days or of the profit target give different answers for the same days.',
      'Pushing for one big day to close the gap: a day bigger than the old best day becomes the new best day and raises the bar again.',
    ],
    inWawe: { text: 'Wawe Journal’s prop firm tracker checks the consistency rule along with the daily loss, max drawdown, profit target and minimum trading days, and warns you when the rule is not met. The free calculator shows how much more profit you need.', href: '/prop-firm-tracker', label: 'Prop firm rule tracking' },
    related: ['max-drawdown', 'risk-of-ruin', 'expectancy'],
    faq: [
      { q: 'Does breaking the consistency rule fail the challenge?', a: 'At most firms, no. Going over the limit is not a breach: you keep trading until the rule is met again, which in practice raises your target. A few firms apply it only at payout, so check your firm’s terms.' },
      { q: 'How do I calculate the consistency rule?', a: 'Divide your best day’s profit by your total profit. A best day of $900 with $2,000 of total profit is 45%: it meets a 50% rule but not a 40% rule.' },
      { q: 'What is the biggest day I can take without breaking it?', a: 'With total profit P and a limit L, the next day can make at most L × P ÷ (1 − L). With $2,000 of profit and a 40% limit that is 0.40 × 2,000 ÷ 0.60 ≈ $1,333.' },
    ],
    ctaP: 'Wawe Journal tracks your challenge’s daily loss, max drawdown, profit target and consistency rules from your own trades as they sync. Free to start.',
  },
];

export const glossaryBySlug = (slug: string) => GLOSSARY.find((t) => t.slug === slug);

// ---- Diller ----

const TEXT: Record<GlossaryLang, Record<string, GlossaryText> | null> = { en: null, tr: GLOSSARY_TR };

/** Bir dildeki terimler (İngilizce sırasıyla). Çevirisi eksik terim derlemeyi durdurur: sözlük ya tam çevrilir ya hiç. */
export function glossaryTerms(lang: GlossaryLang): GlossaryTerm[] {
  const text = TEXT[lang];
  if (!text) return GLOSSARY;
  return GLOSSARY.map((t) => {
    const x = text[t.slug];
    if (!x) throw new Error(`[glossary] ${lang} çevirisi eksik: ${t.slug}`);
    return { ...x, slug: t.slug, related: t.related, calc: t.calc };
  });
}

export const glossaryHome = (lang: GlossaryLang) => (lang === 'en' ? '/glossary' : `/${lang}/glossary`);
export const termPath = (lang: GlossaryLang, slug: string) => `${glossaryHome(lang)}/${slug}`;
export const siteHome = (lang: GlossaryLang) => (lang === 'en' ? '/' : `/${lang}/`);

/** Sözlük sayfasının dil sürümleri (+ x-default = EN). slug yoksa ana sayfa. */
export function glossaryAlternates(slug?: string) {
  const p = (l: GlossaryLang) => SITE + (slug ? termPath(l, slug) : glossaryHome(l));
  return [...GLOSSARY_LANGS.map((l) => ({ hreflang: l, href: p(l) })), { hreflang: 'x-default', href: p('en') }];
}

/**
 * Sözlüğün linklediği sayfaların bu dildeki adresi: Türkçe sürümü olan sayfa /tr/... olur, olmayan İngilizce kalır.
 * (Türkçe sürümler: scripts/localize.mjs PAGES + Astro'nun /tr altına ürettikleri.)
 */
const LOCALIZED: Record<GlossaryLang, string[]> = {
  en: [],
  tr: ['/', '/pricing', '/prop-firm-tracker', '/backtesting', '/ai-trading-coach', '/tools', '/tools/position-size-calculator', '/tools/leverage-calculator', '/tools/risk-of-ruin-calculator', '/tools/prop-firm-drawdown-calculator', '/tools/prop-firm-pass-probability', '/tools/consistency-rule-calculator', '/tools/pip-value-calculator', '/tools/drawdown-recovery-calculator', '/tools/compounding-calculator', '/integrations', '/blog'],
};
export function localHref(lang: GlossaryLang, href: string) {
  if (lang === 'en') return href;
  const m = href.match(/^(\/[^#?]*)(.*)$/);
  if (!m) return href;
  const [, p, rest] = m;
  if (p.startsWith('/glossary')) return `/${lang}${p}${rest}`;
  return LOCALIZED[lang].includes(p) ? `/${lang}${p === '/' ? '/' : p}${rest}` : href;
}

/** Şablonun sabit metinleri (terim içeriği yukarıda / glossary-tr.ts'te) */
export const GLOSSARY_UI = {
  en: {
    glossary: 'Glossary',
    formula: 'Formula',
    example: 'Worked example',
    good: 'What is a good value?',
    mistakes: 'Common mistakes',
    inWawe: (term: string) => `${term} in Wawe Journal`,
    trackFree: 'Track it free',
    questions: 'Questions',
    related: 'Related terms',
    allTerms: 'All terms →',
    ctaH: 'Know your numbers.',
    ctaP: (t: GlossaryTerm) => t.ctaP || `Wawe Journal tracks ${t.slug === 'sharpe-ratio' ? 'the Sharpe ratio' : t.slug === 'r-multiple' ? 'R-multiples' : t.term.toLowerCase()} and the rest of your numbers from your own trades. Free to start.`,
    startFree: 'Start for free',
    hubTitle: 'Trading Glossary: Metrics Every Trader Should Know',
    hubDescription: 'Plain-English definitions of trading metrics: win rate, profit factor, expectancy, max drawdown, R-multiple, risk-reward and more, each with its formula.',
    hubH1: 'Trading glossary',
    hubLead: 'The numbers that tell you whether your trading works, each with its formula, a worked example and what a good value looks like. They use the same definitions as Wawe Journal.',
    hubCtaH: 'See all of them for your own trades.',
    hubCtaP: 'Import or sync your trades and Wawe Journal shows every metric on this page for you.',
    setName: 'Wawe Journal trading glossary',
    tools: {
      ps: 'Position size calculator',
      lev: 'Leverage calculator',
      ror: 'Risk of ruin calculator',
      dd: 'Prop firm drawdown calculator',
      cons: 'Consistency rule calculator',
      pip: 'Pip value calculator',
    },
  },
  tr: {
    glossary: 'Sözlük',
    formula: 'Formül',
    example: 'Örnek hesaplama',
    good: 'İyi bir değer nedir?',
    mistakes: 'Sık yapılan hatalar',
    // cümle içinde küçük harf (İflas → iflas); R-multiple, R:R ve Sharpe özel ad gibi kalır
    inWawe: (term: string) => `Wawe Journal’da ${/^(R\b|R-|Sharpe)/.test(term) ? term : term.charAt(0).toLocaleLowerCase('tr') + term.slice(1)}`,
    trackFree: 'Ücretsiz takip et',
    questions: 'Sorular',
    related: 'İlgili terimler',
    allTerms: 'Tüm terimler →',
    ctaH: 'Rakamlarını bil.',
    ctaP: (t: GlossaryTerm) => t.ctaP || '',
    startFree: 'Ücretsiz başla',
    hubTitle: 'Trading Sözlüğü: Her Trader’ın Bilmesi Gerekenler',
    hubDescription: 'Trading metriklerinin sade tanımları: win rate, profit factor, expectancy, max drawdown, R-multiple, risk-ödül, pip, lot ve daha fazlası, formülleriyle.',
    hubH1: 'Trading sözlüğü',
    hubLead: 'Trading’inin işe yarayıp yaramadığını gösteren rakamlar ve temel kavramlar: her biri formülü, örnek hesaplaması ve iyi bir değerin neye benzediğiyle. Tanımlar Wawe Journal’dakilerle aynı.',
    hubCtaH: 'Hepsini kendi işlemlerinde gör.',
    hubCtaP: 'İşlemlerini içe aktar ya da senkronize et; bu sayfadaki her metriği Wawe Journal senin için hesaplasın.',
    setName: 'Wawe Journal trading sözlüğü',
    tools: {
      ps: 'Pozisyon büyüklüğü hesaplayıcı',
      lev: 'Kaldıraç hesaplayıcı',
      ror: 'İflas riski hesaplayıcı',
      dd: 'Prop firma drawdown hesaplayıcı',
      cons: 'Tutarlılık kuralı hesaplayıcı',
      pip: 'Pip değeri hesaplayıcı',
    },
  },
} satisfies Record<GlossaryLang, Record<string, unknown>>;

/** Terimin altındaki ilgili ücretsiz araç ("All terms" yanında) */
const TOOL_FOR: Record<string, { href: string; key: keyof (typeof GLOSSARY_UI)['en']['tools'] }> = {
  'risk-reward-ratio': { href: '/tools/position-size-calculator', key: 'ps' },
  'r-multiple': { href: '/tools/position-size-calculator', key: 'ps' },
  'expectancy': { href: '/tools/risk-of-ruin-calculator', key: 'ror' },
  'win-rate': { href: '/tools/risk-of-ruin-calculator', key: 'ror' },
  'payoff-ratio': { href: '/tools/risk-of-ruin-calculator', key: 'ror' },
  'max-drawdown': { href: '/tools/prop-firm-drawdown-calculator', key: 'dd' },
  'pip': { href: '/tools/pip-value-calculator', key: 'pip' },
  'spread': { href: '/tools/pip-value-calculator', key: 'pip' },
  'lot-size': { href: '/tools/position-size-calculator', key: 'ps' },
  'leverage': { href: '/tools/leverage-calculator', key: 'lev' },
  'risk-of-ruin': { href: '/tools/risk-of-ruin-calculator', key: 'ror' },
  'consistency-rule': { href: '/tools/consistency-rule-calculator', key: 'cons' },
};
export function toolFor(lang: GlossaryLang, slug: string) {
  const x = TOOL_FOR[slug];
  return x ? { href: localHref(lang, x.href), name: GLOSSARY_UI[lang].tools[x.key] } : null;
}
