// The one symbol config shared with the page (public/interface/backtest/js/bt-symbols.js): digits, market hours,
// `enabled` (the licence gate of the REAL archive) and `source` (provider of the licensed data).
import '../../../public/interface/backtest/js/bt-symbols.js';

export const S = globalThis.WwBtSymbols;

// true when the market is open at least one minute of that UTC day (crypto: always)
export function marketOpenDay(symbolId, day) {
  const start = Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
  const next = S.nextOpen(start, symbolId);
  return next !== null && next < start + 86400000;
}
