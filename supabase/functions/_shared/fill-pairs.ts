// supabase/functions/_shared/fill-pairs.ts
// Execution lists ("fills": MetaTrader Deals, thinkorswim Trade History, exchange Trade History, filled orders) show the
// opening and the closing of a trade as separate rows. The model only copies the rows; they are paired here. A real Gemini
// trial (2026-12-16) read such rows without a wrong digit, but paired them badly (sides reversed, pairs missed).
// Rules:
//   - rows run in time order; a list without usable times is read newest on top, unless oldest on top fits clearly
//     better (fewer rows left without a partner);
//   - a closing row takes the open row of the same size, else all open rows together, else the oldest ones first;
//   - open and closing rows that belong together become ONE trade (size-weighted average prices, summed P&L and fees);
//   - a closing row whose opening is not in view stays a trade without entry; an opening row without its close is open;
//   - the row's own words (in/out, To Open, Close Long) are binding; a P&L cell is a hint (only closing rows carry one);
//   - the side is marked uncertain when no word and no P&L told opening from closing.
// Pure (Node tests): no fetch, no Deno.

export interface Fill { symbol: string | null; buy: boolean; effect: 'open' | 'close' | null; qty: number; price: number; time: string | null; pnl: number | null; fee: number | null; unit: string | null }

// compared with lower-case text whose Turkish dotless i is written as i
const has = (s: string, re: RegExp) => re.test(s);
// whole words; scripts without spaces (Chinese, Japanese, Korean) match anywhere
const W = (words: string, anywhere = '') => new RegExp('(^|[^\\p{L}])(' + words + ')(?=$|[^\\p{L}])' + (anywhere ? '|' + anywhere : ''), 'iu');
const OPENING = W('open|opened|opening|entry|enter|in|bto|sto|açiliş|açiş|eröffnung|öffnen|abertura|apertura|ouverture|открыть|открытие|откр', '开|開|新規|진입');
const CLOSING = W('close|closed|closing|exit|out|btc|stc|cover|reduce|kapaniş|kapama|kapat|schließen|schließung|schluss|fechamento|cierre|clôture|fermeture|закрыть|закрытие|закр', '平|決済|返済|청산');
const BUY = W('buy|bought|bot|b|bto|btc|cover|al|aliş|alim|kauf|compra|achat|purchase|купить|покупка|куплено', '买|買|매수');
const SELL = W('sell|sold|sld|s|sto|stc|sat|satiş|satim|verkauf|venda|venta|vente|shrt|ss|продать|продажа|продано', '卖|賣|売|매도');

const LONG = W('long|uzun|лонг', '多|롱'), SHORT = W('short|kisa|шорт', '空|숏');

// the words of a row as printed ("sell, out", "Close Long", "BUY TO OPEN", "SLD") -> bought or sold, opening or closing
export function readSide(words: unknown, qty: number | null): { buy: boolean | null; effect: Fill['effect'] } {
  const s = String(words ?? '').toLowerCase().replace(/ı/g, 'i').replace(/\u0307/g, '').replace(/[_/|]+/g, ' ').trim();
  const open = has(s, OPENING), close = has(s, CLOSING), short = has(s, SHORT), long = has(s, LONG);
  let effect: Fill['effect'] = open === close ? null : open ? 'open' : 'close';
  const buy = has(s, BUY), sell = has(s, SELL);
  if (buy !== sell) {
    if (sell && short && !effect) effect = 'open';                         // "Sell short"
    return { buy, effect };
  }
  if (long !== short) return { buy: effect === 'close' ? short : long, effect };   // "Close Long" is a sale
  return { buy: qty ? qty > 0 : null, effect };
}

type Open = { f: Fill; left: number; group: number };
export interface PairedTrade { symbol: string | null; direction: 'LONG' | 'SHORT'; status: 'open' | 'closed'; lot: number; unit: string | null; entry: number | null; exit: number | null; pnl: number | null; commission: number | null; open_time: string | null; close_time: string | null; uncertain: string[] }

const EPS = 1e-9;
const near = (a: number, b: number) => Math.abs(a - b) <= EPS + Math.abs(b) * 1e-6;
const tidy = (n: number) => Number(n.toPrecision(10));
const total = (xs: (number | null)[]) => { const v = xs.filter((x): x is number => x !== null); return v.length ? tidy(v.reduce((a, b) => a + b, 0)) : null; };
function average(xs: { qty: number; price: number }[]): number {
  if (xs.every((x) => x.price === xs[0].price)) return xs[0].price;
  return tidy(xs.reduce((a, x) => a + x.qty * x.price, 0) / xs.reduce((a, x) => a + x.qty, 0));
}

// true: the newest row is on top; false: the oldest; null: the times do not say
function listedNewestFirst(fills: Fill[]): boolean | null {
  const timed = fills.filter((f) => f.time && f.time.length > 10);
  const first = timed[0]?.time, last = timed[timed.length - 1]?.time;
  if (first && last && first !== last) return first > last;
  const dated = fills.filter((f) => f.time);
  const a = dated[0]?.time?.slice(0, 10), b = dated[dated.length - 1]?.time?.slice(0, 10);
  return a && b && a !== b ? a > b : null;
}

// rows as listed -> oldest first
function arrange(fills: Fill[], newestFirst: boolean): Fill[] {
  const list = fills.map((f, i) => ({ f, i }));
  if (newestFirst) list.reverse();
  if (fills.every((f) => f.time && f.time.length > 10)) {
    const at = new Map(list.map((x, k) => [x.i, k]));
    const closing = (f: Fill) => f.effect === 'close' || (!f.effect && !!f.pnl) ? 0 : 1;
    list.sort((x, y) => x.f.time! < y.f.time! ? -1 : x.f.time! > y.f.time! ? 1
      // same moment, same side: the close comes before the new position (an order that turns the position around)
      : x.f.symbol === y.f.symbol && x.f.buy === y.f.buy && closing(x.f) !== closing(y.f) ? closing(x.f) - closing(y.f)
      : at.get(x.i)! - at.get(y.i)!);
  }
  return list.map((x) => x.f);
}

// what a row did: "hard" when its own words say so, otherwise a hint from the P&L column (only closing rows carry a result)
type Row = Fill & { kind: 'open' | 'close' | null; hard: boolean };

function pairSymbol(rows: Row[]) {
  const groups: { opens: { f: Row; qty: number }[]; closes: Row[]; closeQty: number }[] = [];
  const opens: (Open & { f: Row })[] = [];
  const orphans: { f: Row; qty: number; at: number }[] = [];

  rows.forEach((f, at) => {
    const against = opens.filter((o) => o.left > EPS && o.f.buy !== f.buy);
    // a row without a result closes only when it sits exactly on an open row's price and size (a result of 0)
    const even = f.kind === 'open' && !f.hard ? against.find((o) => o.f.price === f.price && near(o.left, f.qty)) : undefined;
    const closes = f.kind === 'close' || !!even || (f.kind === null && against.length > 0);
    if (!closes) { opens.push({ f, left: f.qty, group: -1 }); return; }

    let rest = f.qty;
    const exact = even || against.find((o) => near(o.left, f.qty));
    const take = exact ? [exact] : against;
    const used: Open[] = [];
    const part: { f: Row; qty: number }[] = [];
    for (const o of take) {
      if (rest <= EPS) break;
      const q = Math.min(o.left, rest);
      o.left = near(o.left, q) ? 0 : o.left - q; rest = near(rest, q) ? 0 : rest - q;
      used.push(o); part.push({ f: o.f as Row, qty: q });
    }
    const matched = f.qty - rest;
    if (matched > EPS) {
      // an open row closed in steps: all its closes belong to one trade
      const joined = [...new Set(used.map((o) => o.group).filter((g) => g >= 0))];
      const g = joined.length ? joined[0] : groups.push({ opens: [], closes: [], closeQty: 0 }) - 1;
      for (const other of joined.slice(1)) {
        groups[g].opens.push(...groups[other].opens); groups[g].closes.push(...groups[other].closes);
        groups[g].closeQty += groups[other].closeQty; groups[other].closes = [];
        for (const o of opens) if (o.group === other) o.group = g;
      }
      for (const o of used) o.group = g;
      groups[g].opens.push(...part);
      // "Close" of 11 with openings for 10.87 in view: 11 were closed, the other openings are off screen
      const split = rest > EPS && f.kind !== 'close';
      groups[g].closes.push(split ? { ...f, qty: matched } : f);
      groups[g].closeQty += split ? matched : f.qty;
    }
    if (rest > EPS) {
      if (f.kind === 'close') { if (matched <= EPS) orphans.push({ f, qty: rest, at }); }
      else opens.push({ f: { ...f, qty: rest, fee: null, pnl: null }, left: rest, group: -1 });   // turned around
    }
  });

  // two closing rows in a row, opposite sides, same size, nothing opened between them: on a one-way account that cannot
  // be (the second would have nothing to close), so the first one opened the position and its result was misread
  for (let i = 0; i + 1 < orphans.length; i++) {
    const a = orphans[i], b = orphans[i + 1];
    if (a.f.hard || b.f.hard || a.f.buy === b.f.buy || !near(a.qty, b.qty) || b.at !== a.at + 1) continue;
    groups.push({ opens: [{ f: { ...a.f, kind: null, pnl: null }, qty: a.qty }], closes: [b.f], closeQty: b.qty });
    orphans.splice(i, 2); i--;
  }
  return { groups, orphans, opens: opens.filter((o) => o.left > EPS) };
}

export function pairFills(input: Fill[]): PairedTrade[] {
  // The times give the order of the list. Without them both orders are paired: most platforms put the newest row on
  // top, so the other order is taken only when it fits clearly better (nothing left over, or two loose ends fewer).
  const order = listedNewestFirst(input);
  let best = pairInOrder(arrange(input, order !== false));
  if (order === null && best.loose) {
    const oldestFirst = pairInOrder(arrange(input, false));
    if (!oldestFirst.loose || oldestFirst.loose + 1 < best.loose) best = oldestFirst;
  }
  const out = best.trades;
  const when = (t: PairedTrade) => t.close_time || t.open_time || '';
  return out.map((t, i) => ({ t, i })).sort((a, b) => when(a.t) < when(b.t) ? -1 : when(a.t) > when(b.t) ? 1 : a.i - b.i).map((x) => x.t);
}

// summed holding time of the paired trades in ms; null when a row has no clock time
function held(groups: { opens: { f: Fill }[]; closes: Fill[] }[]): number | null {
  let sum = 0;
  const ms = (t: string | null) => t && t.length > 10 ? Date.parse(t.replace(' ', 'T') + 'Z') : NaN;
  for (const g of groups) {
    if (!g.closes.length) continue;
    sum += Math.abs(ms(g.closes[g.closes.length - 1].time) - ms(g.opens[0]?.f.time ?? null));
  }
  return Number.isFinite(sum) ? sum : null;
}

function pairInOrder(fills: Fill[]): { trades: PairedTrade[]; loose: number } {
  // P&L stands on closing rows only: where some rows have one, a row without one opened a position
  const results = fills.some((f) => f.pnl);
  const bySymbol = new Map<string, Row[]>();
  for (const f of fills) {
    const row: Row = f.effect ? { ...f, kind: f.effect, hard: true } : f.pnl ? { ...f, kind: 'close', hard: false }
      : { ...f, kind: results ? 'open' : null, hard: false };
    const key = f.symbol || '';
    if (!bySymbol.has(key)) bySymbol.set(key, []);
    bySymbol.get(key)!.push(row);
  }

  const out: PairedTrade[] = [];
  let loose = 0;
  for (const rows of bySymbol.values()) {
    let r = pairSymbol(rows);
    // nothing tells opening from closing and the list does not end flat: when it does once the oldest row is read as
    // the close of a position opened before the list starts, that reading is taken (a journal is filled in after the
    // trades are closed; lists are cut at their old end). Not when it makes the trades far longer: buy, sell 19 seconds
    // later and a buy 26 days later is a short trade and a new position, not a 26-day short.
    if (r.opens.length && rows.length > 2 && rows.every((x) => x.kind === null)) {
      const alt = pairSymbol([{ ...rows[0], kind: 'close' }, ...rows.slice(1)]);
      const plain = held(r.groups), flat = held(alt.groups);
      if (!alt.opens.length && !(plain !== null && flat !== null && flat > plain * 5 + 60_000)) r = alt;
    }
    loose += r.orphans.length + r.opens.length;
    for (const g of r.groups) {
      if (!g.closes.length) continue;
      const opens = [...new Set(g.opens.map((x) => x.f))], head = opens[0], last = g.closes[g.closes.length - 1];
      const told = g.closes.some((f) => f.hard || f.pnl) || opens.some((f) => f.hard);
      // more closed than opened in view: part of the opening is off screen, the average entry is that of the visible part
      const seen = g.opens.reduce((a, x) => a + x.qty, 0);
      const partial = g.closeQty > seen + EPS && !near(g.closeQty, seen);
      if (partial) loose++;
      const doubt = [...(told ? [] : ['direction']), ...(partial ? ['entry'] : [])];
      out.push({
        symbol: head.symbol, direction: head.buy ? 'LONG' : 'SHORT', status: 'closed', lot: tidy(g.closeQty), unit: head.unit || last.unit,
        entry: average(g.opens.map((x) => ({ qty: x.qty, price: x.f.price }))), exit: average(g.closes),
        pnl: total(g.closes.map((f) => f.pnl)), commission: total([...opens, ...g.closes].map((f) => f.fee)),
        open_time: head.time, close_time: last.time, uncertain: doubt,
      });
    }
    for (const { f, qty } of r.orphans) {
      out.push({ symbol: f.symbol, direction: f.buy ? 'SHORT' : 'LONG', status: 'closed', lot: tidy(qty), unit: f.unit, entry: null, exit: f.price,
        pnl: f.pnl, commission: f.fee, open_time: null, close_time: f.time, uncertain: f.hard || f.pnl ? [] : ['direction'] });
    }
    for (const o of r.opens) {
      out.push({ symbol: o.f.symbol, direction: o.f.buy ? 'LONG' : 'SHORT', status: 'open', lot: tidy(o.left), unit: o.f.unit, entry: o.f.price, exit: null,
        pnl: null, commission: o.group >= 0 ? null : o.f.fee, open_time: o.f.time, close_time: null, uncertain: o.f.hard ? [] : ['direction'] });
    }
  }
  return { trades: out, loose };
}
