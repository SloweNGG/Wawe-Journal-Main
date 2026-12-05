// ============================================================
// LANDING: example data for the coded mini widgets on the home page (src/pages/index.astro)
// ============================================================
// Everything here is made-up demo data, generated at build time from fixed seeds: the HTML is the same on every build
// and the widgets are complete without JavaScript. public/interface/landing/js/landing-live.js only animates them.
// ============================================================

function rng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
const f1 = (n: number) => n.toFixed(1);

// ── equity curve (analytics) ─────────────────────────────────
export const EQ_W = 640, EQ_H = 220;
function equity(seed: number, total: number, points: number) {
  const r = rng(seed);
  // a rising walk with two drawdowns (around 40% and 70% of the period) and a strong finish
  const raw = [0];
  for (let i = 1; i < points; i++) {
    const k = i / points;
    const dd = (k > 0.36 && k < 0.46) || (k > 0.66 && k < 0.72) ? -0.62 : 0;
    raw.push(raw[i - 1] + (r() - 0.3) * 0.9 + dd + (k > 0.86 ? 0.22 : 0));
  }
  const lo = Math.min(...raw), hi = Math.max(...raw);
  const top = 18, bottom = EQ_H - 26;
  const y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
  const pts = raw.map((v, i) => [(i / (points - 1)) * EQ_W, y(v)]);
  // Catmull-Rom through the points, written as cubic Béziers: a smooth curve instead of a zigzag
  const at = (i: number) => pts[Math.max(0, Math.min(points - 1, i))];
  let line = 'M' + f1(pts[0][0]) + ' ' + f1(pts[0][1]);
  for (let i = 1; i < points; i++) {
    const p0 = at(i - 2), p1 = at(i - 1), p2 = at(i), p3 = at(i + 1);
    line += ' C' + f1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f1(p1[1] + (p2[1] - p0[1]) / 6) + ' '
      + f1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f1(p2[0]) + ' ' + f1(p2[1]);
  }
  return { line, area: line + ` L${EQ_W} ${EQ_H} L0 ${EQ_H} Z`, endY: f1(pts[points - 1][1]), total };
}
export const EQUITY = {
  '1M': { ...equity(7, 4286.4, 44), pct: '+8.6%', best: '+$842.10', worst: '−$310.55' },
  '3M': { ...equity(21, 11920.75, 60), pct: '+23.8%', best: '+$1,204.00', worst: '−$486.20' },
  '1Y': { ...equity(40, 38412.1, 80), pct: '+76.8%', best: '+$2,310.40', worst: '−$905.00' },
};

// ── calendar month (analytics): 5 weeks, Mon–Sun; null = no trades ──
export const CAL: (number | null)[] = [
  182, -64, 240, 96, -120, null, null,
  310, 58, -210, 144, 76, null, null,
  -38, 420, 132, null, 268, null, null,
  90, -155, 204, 356, -72, null, null,
  118, 286, null, null, null, null, null,
];
export const CAL_MAX = 420;

// ── P&L by hour (analytics) ──────────────────────────────────
export const HOURS = [
  { h: '08', v: 34 }, { h: '10', v: 82 }, { h: '12', v: 46 }, { h: '14', v: 100 },
  { h: '16', v: 58 }, { h: '18', v: -40 }, { h: '20', v: -88 }, { h: '22', v: -26 },
];

// ── strategies (analytics) ───────────────────────────────────
export const STRATS = [
  { name: 'ICT', wr: 64, pnl: '+$1,840', c: '#8b5cf6' },
  { name: 'Support / Resistance', wr: 71, pnl: '+$1,636', c: '#22c55e' },
  { name: 'Pullback', wr: 58, pnl: '+$1,120', c: '#38bdf8' },
  { name: 'SMT', wr: 41, pnl: '−$310', c: '#f87171' },
];

// ── synced trades feed (journal) ─────────────────────────────
export const FEED = [
  { src: 'mt5', sym: 'EURUSD', side: 'Long', lot: '0.50', pnl: '+$124.50' },
  { src: 'ctrader_icon', sym: 'XAUUSD', side: 'Short', lot: '0.10', pnl: '−$48.20' },
  { src: 'mt5', sym: 'NAS100', side: 'Long', lot: '1.00', pnl: '+$312.00' },
  { src: 'ctrader_icon', sym: 'GBPJPY', side: 'Short', lot: '0.30', pnl: '+$86.40' },
  { src: 'mt5', sym: 'BTCUSD', side: 'Long', lot: '0.05', pnl: '+$210.75' },
  { src: 'ctrader_icon', sym: 'USDJPY', side: 'Long', lot: '0.40', pnl: '−$62.10' },
];

// ── backtest replay ──────────────────────────────────────────
// 56 EURUSD-like candles: chop, sell-off, base, rally. A long at the close of candle ENTRY reaches its take profit
// (+40 pips, 0.60 lot = +$240) at candle HIT without touching the stop (−18 pips). Seed 6 was picked for that.
export const RP_W = 720, RP_H = 470;
const RP_N = 56, RP_ENTRY = 27, RP_START = 14, RP_LOT = 0.6;
function replay() {
  const r = rng(6);
  const cs: { o: number; h: number; l: number; c: number }[] = [];
  let p = 1.0832;
  for (let i = 0; i < RP_N; i++) {
    const drift = i < 12 ? 0.00002 : i < 22 ? -0.0003 : i < 28 ? 0.00004 : i < 46 ? 0.00034 : -0.00008;
    const o = p, c = o + drift + (r() - 0.5) * 0.0011;
    const h = Math.max(o, c) + r() * 0.0005, l = Math.min(o, c) - r() * 0.0005;
    cs.push({ o, h, l, c });
    p = c;
  }
  const entry = cs[RP_ENTRY].c, tp = entry + 0.004, sl = entry - 0.0018;
  let hit = -1;
  for (let i = RP_ENTRY + 1; i < RP_N && hit < 0; i++) {
    if (cs[i].l <= sl) throw new Error('landing-demo: the replay trade hits its stop, pick another seed');
    if (cs[i].h >= tp) hit = i;
  }
  if (hit < 0) throw new Error('landing-demo: the replay trade never reaches its take profit');
  const lo = Math.min(sl, ...cs.map((c) => c.l)) - 0.0003, hi = Math.max(tp, ...cs.map((c) => c.h)) + 0.0003;
  const padR = 62, step = (RP_W - padR) / RP_N, bw = step * 0.62;
  const y = (v: number) => ((hi - v) / (hi - lo)) * RP_H;
  const candles = cs.map((c, i) => {
    const x = i * step + step / 2, up = c.c >= c.o;
    return {
      up, x: f1(x), bx: f1(x - bw / 2), bw: f1(bw),
      wy1: f1(y(c.h)), wy2: f1(y(c.l)),
      by: f1(y(Math.max(c.o, c.c))), bh: f1(Math.max(1.2, Math.abs(y(c.o) - y(c.c)))),
      cy: f1(y(c.c)), close: c.c.toFixed(5),
      // open P&L of the long at this candle's close, in dollars (1 pip = $10 per lot)
      pnl: i > RP_ENTRY ? Math.round((c.c - entry) * 10000 * 10 * RP_LOT * 100) / 100 : 0,
    };
  });
  return {
    candles, n: RP_N, start: RP_START, entry: RP_ENTRY, hit, profit: 240,
    entryX: candles[RP_ENTRY].x, hitX: candles[hit].x,
    yEntry: f1(y(entry)), yTp: f1(y(tp)), ySl: f1(y(sl)),
    pEntry: entry.toFixed(5), pTp: tp.toFixed(5), pSl: sl.toFixed(5),
    grid: [0.2, 0.4, 0.6, 0.8].map((k) => ({ y: f1(RP_H * k), p: (hi - (hi - lo) * k).toFixed(4) })),
    axisX: RP_W - padR + 8,
  };
}
export const REPLAY = replay();
