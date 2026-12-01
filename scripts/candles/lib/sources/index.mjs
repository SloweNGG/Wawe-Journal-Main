// Source adapters of the candle importer. An adapter is
//   { id, kind: 'synthetic' | 'real', licence, secrets?: [..], supports(sym) -> bool,
//     fetchDays(sym, 'YYYY-MM', ['YYYY-MM-DD', ...]) -> Promise<rows [[t, o, h, l, c], ...]> (UTC seconds, decimal prices) }
// A real adapter's id must match a provider in bt-symbols.js PROVIDERS (or be a custom provider you add there).
// There is deliberately NO Dukascopy adapter (owner decision: its terms forbid it; never bypass bot protection).
import { createSyntheticSource } from './synthetic.mjs';
import { createCustomHttpSource } from './custom-http.mjs';

const FACTORIES = {
  synthetic: createSyntheticSource,
  'custom-http': createCustomHttpSource
};

export function sourceNames() { return Object.keys(FACTORIES); }

export function createSource(name, opts = {}) {
  const f = FACTORIES[name];
  if (!f) throw new Error(`unknown source "${name}" (available: ${sourceNames().join(', ')})`);
  return f(opts);
}
