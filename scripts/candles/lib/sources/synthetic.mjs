// Synthetic source: the same deterministic generator the browser uses (public/interface/backtest/js/bt-synthetic.js),
// so the files are bit-identical to what the page shows in "synthetic" accounts. Market hours are respected.
// NOT market data: the importer only ever writes it under the 'synthetic/' prefix, never to the real archive.
import '../symbols.mjs';
import '../../../../public/interface/backtest/js/bt-synthetic.js';

export function createSyntheticSource(opts = {}) {
  const S = globalThis.WwBtSymbols, Y = globalThis.WwBtSynthetic;
  const gen = Y.createGenerator({ S, seed: opts.seed === undefined ? 1 : opts.seed });
  return {
    id: 'synthetic',
    kind: 'synthetic',
    licence: 'generated (not market data)',
    supports: () => true,
    // -> rows [[t, o, h, l, c]] in decimal prices for the requested UTC days (all days of the month when `days` is empty)
    async fetchDays(sym, month, days) {
      const scale = 10 ** sym.digits;
      const want = days && days.length ? new Set(days) : null;
      const out = [];
      for (const r of Y.generateMonth(gen, sym, month)) {
        if (want && !want.has(new Date(r[0] * 1000).toISOString().slice(0, 10))) continue;
        out.push([r[0], r[1] / scale, r[2] / scale, r[3] / scale, r[4] / scale]);
      }
      return out;
    }
  };
}
