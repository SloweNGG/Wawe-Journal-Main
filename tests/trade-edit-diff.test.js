// trades.js "Düzenle → Kaydet": only the fields that really changed are sent, so the DB audit (trades_audit → trade_edits,
// "Edited" badge) records only what the user changed. The helpers live inside the page IIFE; this test runs that block.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const SRC = fs.readFileSync('public/interface/trades/js/trades.js', 'utf8');
const start = SRC.indexOf('  var EDIT_NUM_FIELDS');
const end = SRC.indexOf('  function openEdit(id) {');
assert.ok(start > 0 && end > start, 'helper block not found in trades.js');
const fns = vm.runInNewContext(SRC.slice(start, end) + '\n({ changedEditFields, sameEditValue })');
const same = fns.sameEditValue;
const changed = (o, n) => ({ ...fns.changedEditFields(o, n) });   // plain object of this realm for deepEqual

// a manual trade as the page holds it (numbers come back from PostgREST as numbers)
const ORIG = {
  instrument: 'forex', symbol: 'EURUSD', direction: 'LONG', lot: 0.1, entry_price: 1.1, exit_price: 1.105,
  stop_loss: null, take_profit: null, gross_pnl: 50, commission: 0, swap: 0, trade_date: '2026-12-18T04:49:00+00:00',
  notes: 'old', pnl: 50, rr_ratio: null, multiplier: 100000, strategy_id: null,
};
const form = (over) => Object.assign({}, ORIG, { trade_date: ORIG.trade_date }, over);

describe('trade edit: changed fields only', () => {
  it('unchanged form sends nothing', () => {
    assert.deepEqual(changed(ORIG, form({})), {});
  });
  it('notes-only edit sends only notes', () => {
    assert.deepEqual(changed(ORIG, form({ notes: 'new' })), { notes: 'new' });
  });
  it('empty commission / swap stay empty (0 and null are the same; column default 0)', () => {
    const o = Object.assign({}, ORIG, { commission: null, swap: null });
    assert.deepEqual(changed(o, form({ commission: 0, swap: 0, notes: 'x' })), { notes: 'x' });
  });
  it('an empty multiplier is a change only by value (the save handler drops it unless P/L was recalculated)', () => {
    const o = Object.assign({}, ORIG, { multiplier: null });
    assert.deepEqual(changed(o, form({ multiplier: 100000 })), { multiplier: 100000 });
  });
  it('numbers compare by value: "1.10000" equals 1.1, 0.1 equals 0.10', () => {
    assert.ok(same('entry_price', '1.10000', 1.1));
    assert.ok(same('lot', 0.1, '0.10'));
    assert.ok(!same('lot', 0.1, 0.2));
    assert.ok(!same('stop_loss', null, 1.28));
    assert.ok(same('stop_loss', null, ''));
  });
  it('dates compare by instant; a new day is a change', () => {
    assert.ok(same('trade_date', '2026-12-18T04:49:00+00:00', '2026-12-18T07:49:00+03:00'));
    assert.ok(!same('trade_date', '2026-12-18T04:49:00+00:00', '2026-12-17'));
  });
  it('empty strategy / notes: null and "" are the same', () => {
    assert.ok(same('strategy_id', null, ''));
    assert.ok(same('notes', null, ''));
    assert.ok(!same('strategy_id', null, 'abc'));
  });
  it('lot change sends lot, P/L and gross P/L', () => {
    assert.deepEqual(changed(ORIG, form({ lot: 0.2, pnl: 100, gross_pnl: 100 })), { lot: 0.2, pnl: 100, gross_pnl: 100 });
  });
});

describe('trade edit: save handler wiring (static)', () => {
  it('the update sends the patch, not a full row', () => {
    assert.match(SRC, /var patch = changedEditFields\(originalTrade, \{/);
    assert.match(SRC, /sb\.from\('trades'\)\.update\(patch\)\.eq\('id', id\)/);
  });
  it('multiplier is written only when P/L was recalculated or the instrument changed', () => {
    assert.match(SRC, /if \(!recalculated && instrument !== 'other' && !\('instrument' in patch\)\) delete patch\.multiplier;/);
    assert.match(SRC, /} else if \(exit\) \{\s*recalculated = true;/);
  });
});
