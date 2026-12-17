// WwNum (public/interface/shared/num-write.js): metin → öneki, değeri, biçimi. Intl aynı metni üretemiyorsa null (düz metin yazılır).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function load(locale) {
  const win = { WwTime: { numLocale: () => locale } };
  vm.runInNewContext(read('public/interface/shared/num-write.js'), { window: win, Intl, WeakMap, WeakSet });
  return win.WwNum;
}
const back = (p) => p.prefix + new Intl.NumberFormat(p.locale, p.format).format(p.value) + p.suffix;

test('her yazım biçimi birebir geri üretilir', () => {
  const cases = {
    'tr-TR': [['+$1.234,50', 1234.5], ['-$0,75', 0.75], ['57.5%', 57.5], ['1.91', 1.91], ['40', 40], ['-$12,6K', 12.6], ['1500', 1500], ['$212.00', 212], ['+₺2.377.380,10', 2377380.1]],
    'en-US': [['+$1,234.50', 1234.5], ['-$1.5K', 1.5], ['57%', 57], ['0.28', 0.28], ['1500', 1500]],
    'de-DE': [['+€1.234,50', 1234.5], ['57.5%', 57.5], ['1.91', 1.91]],
  };
  for (const [loc, list] of Object.entries(cases)) {
    const num = load(loc);
    for (const [text, value] of list) {
      const p = num.parse(text);
      assert.ok(p, loc + ' ' + text);
      assert.strictEqual(p.value, value, loc + ' ' + text);
      assert.strictEqual(back(p), text);
    }
  }
});

test('sayı olmayan ya da iki sayılı metin düz yazılır', () => {
  const num = load('tr-TR');
  for (const t of ['—', '∞', '', '24 (14/10)', '-$50 (0.5%)', '1.2.3']) assert.strictEqual(num.parse(t), null, t);
});

test('tarayıcı özelliği yoksa metin olduğu gibi yazılır', () => {
  const num = load('tr-TR');
  const el = { textContent: '' };
  num.write(el, '+$5,00');
  assert.strictEqual(el.textContent, '+$5,00');
});

test('aynı anda gelen değişiklikler karelere yayılır, hepsi son değere ulaşır', () => {
  let frames = [], clock = 0;
  const rolls = [];
  const win = {
    WwTime: { numLocale: () => 'en-US' }, matchMedia: () => ({ matches: false }), document: { hidden: false },
    performance: { now: () => clock }, requestAnimationFrame: (f) => frames.push(f), getComputedStyle: () => ({ fontSize: '20px' }),
    addEventListener() {}, removeEventListener() {},
    wwNumberFlow: { create: () => ({ style: {} }), set: (flow, p, v) => { rolls.push(v); clock += 5; } }
  };
  vm.runInNewContext(read('public/interface/shared/num-write.js'), { window: win, Intl, WeakMap, WeakSet, IntersectionObserver: class { observe() {} unobserve() {} }, setTimeout, clearTimeout });
  const els = Array.from({ length: 6 }, () => ({
    textContent: '', offsetHeight: 20, isConnected: true, setAttribute() {}, removeAttribute() {}, appendChild(f) { f.parentNode = this; }
  }));
  const write = (text) => els.forEach((el) => win.WwNum.write(el, text));
  write('0');                                  // sıfır düz yazılır
  write('10');
  assert.strictEqual(rolls.length, 0);         // hiçbiri aynı görevde ölçülmedi
  write('25');                                 // sıradayken değer değişti
  write('25');
  assert.strictEqual(els[0].textContent, '0');
  els[5].textContent = 'sayfa yazdı';
  let n = 0;
  while (frames.length) { const f = frames; frames = []; n++; f.forEach((x) => x()); }
  assert.ok(n >= 3, 'kare: ' + n);
  assert.deepStrictEqual(rolls, Array(5).fill([0, 25]).flat());
  assert.strictEqual(els[5].textContent, 'sayfa yazdı');
});

test('yeniden çizilen kart: eski değerden sayar, aynı değerde oynamaz', () => {
  let frames = [];
  const rolls = [], shown = [];
  const win = {
    WwTime: { numLocale: () => 'en-US' }, matchMedia: () => ({ matches: false }), document: { hidden: false },
    requestAnimationFrame: (f) => frames.push(f), getComputedStyle: () => ({ fontSize: '20px' }),
    wwNumberFlow: { create: () => ({ style: {} }), set: (flow, p, v) => { rolls.push(v); shown.push([p.prefix, v, p.suffix].join(':')); } }
  };
  vm.runInNewContext(read('public/interface/shared/num-write.js'), { window: win, Intl, WeakMap, WeakSet, IntersectionObserver: class { observe() {} unobserve() {} } });
  const card = (text) => ({ textContent: text, offsetHeight: 20, isConnected: true, setAttribute() {}, removeAttribute() {}, appendChild(f) { f.parentNode = this; } });
  const run = () => { while (frames.length) { const f = frames; frames = []; f.forEach((x) => x()); } };
  const changed = card('+$85.80');
  win.WwNum.write(changed, '+$85.80', { from: '+$136.80' });
  assert.strictEqual(changed.textContent, '+$136.80');   // yeni değer sırası gelmeden parlamaz
  run();
  assert.deepStrictEqual(rolls, [136.8, 85.8]);
  // işaret ve birim değişince eski değer kendi biçimiyle çizilir
  const signs = card('+$950');
  win.WwNum.write(signs, '-$1.2K', { from: '+$950' });
  run();
  assert.deepStrictEqual(shown.slice(-2), ['+$:950:', '-$:1.2:K']);
  // sırası gelmeden sayfadan kaldırılan kart: ölçülmez, metni güncel kalır
  const gone = card('$5');
  win.WwNum.write(gone, '$9', { from: '$5' });
  gone.isConnected = false;
  run();
  assert.strictEqual(gone.textContent, '$9');
  rolls.length = 2;
  const same = card('+$85.80');
  win.WwNum.write(same, '+$85.80', { from: '+$85.80' });
  run();
  assert.strictEqual(same.textContent, '+$85.80');
  assert.strictEqual(rolls.length, 2);
});

test('her uygulama sayfası büyük rakamlarını WwNum ile yazar', () => {
  for (const f of ['dashboard/js/dashboard', 'trades/js/trades', 'analytics/js/dashboard-manager', 'strategies/js/strategies', 'calendar/js/calendar',
    'journals/js/journals-page', 'my-earnings/js/my-earnings-page', 'backtest/js/bt-stats']) {
    assert.match(read('public/interface/' + f + '.js'), /WwNum\.(write|intro)/, f);
  }
  const layout = read('src/layouts/Layout.astro');
  assert.ok(layout.includes('/interface/shared/num-write.js'));
  assert.match(layout, /<NumberFlowHost \/>/);
});
