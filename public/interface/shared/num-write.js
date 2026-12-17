// ============================================================
// WwNum — sayfadaki büyük rakamları yazar; ilk açılışta 0'dan sayar, değişince eski değerden yeniye kayar
// ============================================================
//   WwNum.write(el, text)            → text'in aynısı görünür. Öğeye ilk kez sayı yazılıyorsa, öğe GÖRÜNÜR olduğu anda 0'dan sayar
//                                      (iskelet arkasındayken / ekranın altındayken beklemez, görününce başlar).
//   WwNum.write(el, text, { from })  → öğe yeni kurulduysa (innerHTML ile yeniden çizilen kart) bu metindeki değerden başlar.
//   WwNum.intro(root)                → root içindeki [data-num] öğelerini bir kez 0'dan saydırır (yeniden çizimde tekrar oynamaz).
// Biçim tarif edilmez: metin ayrıştırılır ("+$1.234,50" → önek, değer, sonek). Intl aynı metni BİREBİR üretemiyorsa düz metin yazılır;
// yani ekrandaki son değer her zaman sayfanın verdiği metindir. Sayı değilse ("—", "∞") düz metin.
// Kayan rakamı number-flow çizer (src/components/number-flow/NumberFlowHost.astro → window.wwNumberFlow). Yüklenmediyse sayaçla sayar.
// Hareket azaltma tercihinde hiçbir şey oynamaz.
// ============================================================
(function (global) {
  'use strict';

  var state = typeof WeakMap === 'function' ? new WeakMap() : null;   // el → { text, parsed, flow, tok, waiting }
  var introDone = typeof WeakSet === 'function' ? new WeakSet() : null;
  var fmtCache = {};
  var STAGGER = 50, FLOW_WAIT = 350, COUNT_MS = 900;

  function formatter(locale, format) {
    var key = locale + JSON.stringify(format);
    return fmtCache[key] || (fmtCache[key] = new Intl.NumberFormat(locale, format));
  }

  function separators(locale) {
    var out = { group: '', decimal: '.' };
    formatter(locale, {}).formatToParts(1234567.8).forEach(function (p) {
      if (p.type === 'group') out.group = p.value;
      if (p.type === 'decimal') out.decimal = p.value;
    });
    return out;
  }

  function locales() {
    var own = global.WwTime && global.WwTime.numLocale ? global.WwTime.numLocale() : 'tr-TR';
    return [own, 'en-US', 'tr-TR'].filter(function (l, i, a) { return a.indexOf(l) === i; });
  }

  // "+$1.234,50" → { prefix: '+$', value: 1234.5, suffix: '', locale: 'tr-TR', format }. Tek sayı yoksa ya da Intl metni üretemiyorsa null.
  function parse(text) {
    var m = /^([^\d]*)(\d(?:[\d.,  ]*\d)?)([^\d]*)$/.exec(String(text == null ? '' : text));
    if (!m) return null;
    var list = locales();
    for (var i = 0; i < list.length; i++) {
      var s = separators(list[i]);
      var parts = m[2].split(s.decimal);
      if (parts.length > 2) continue;
      var value = Number((s.group ? parts[0].split(s.group).join('') : parts[0]) + (parts[1] ? '.' + parts[1] : ''));
      if (!isFinite(value)) continue;
      var dec = parts[1] ? parts[1].length : 0;
      for (var g = 1; g >= 0; g--) {
        var format = { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: !!g };
        if (formatter(list[i], format).format(value) === m[2]) {
          return { prefix: m[1], value: value, suffix: m[3], locale: list[i], format: format };
        }
      }
    }
    return null;
  }

  function reduced() {
    try { return global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function textOf(p, value) {
    return p.prefix + formatter(p.locale, p.format).format(value) + p.suffix;
  }

  function plain(el, st, text) {
    st.tok++;
    st.queued = false;
    st.flow = null;
    el.removeAttribute('data-num-wait');
    el.textContent = text;
  }

  // number-flow öğesi el'in içinde duruyor mu (sayfa araya düz metin yazmış olabilir)
  function flowOf(el, st) {
    return st.flow && st.flow.parentNode === el ? st.flow : null;
  }

  function roll(el, st, from) {
    var p = st.parsed, nf = global.wwNumberFlow;
    var flow = flowOf(el, st);
    if (!flow && nf && nf.create) {
      flow = nf.create();
      // İlk yazım kaymaz. Önceki değer kendi işareti ve birimiyle çizilir (+$100 → -$50 ya da $950 → $1.2K)
      nf.set(flow, from || p, from ? from.value : 0);
      var height = el.offsetHeight;
      el.textContent = '';
      el.appendChild(flow);
      // Rakam kutusu dar satır aralıklı metinden yüksek olabilir: fark kenar boşluğuyla geri alınır, kart uzamaz
      var extra = el.offsetHeight - height, size = parseFloat(global.getComputedStyle(flow).fontSize);
      if (height && extra > 0 && size) flow.style.marginBlock = -extra / 2 / size + 'em';
      st.flow = flow;
    }
    if (!flow) return false;
    st.tok++;
    nf.set(flow, p, p.value);
    return true;
  }

  // Kaydırma karelere yayılır: bir sayfa 10 kartı aynı anda yazınca hepsinin ölçümü tek seferde telefonu ~0,1 sn kilitliyordu.
  // Sırası gelene kadar eski değer görünür. Arka plandaki sekmede kare gelmez: orada hemen yazılır.
  var queue = [], QUEUE_MS = 4;
  function now() { return global.performance ? global.performance.now() : Date.now(); }
  function rollOrPlain(el, st, from) { if (!roll(el, st, from)) plain(el, st, st.text); }
  function enqueue(el, st, from) {
    if (!global.requestAnimationFrame || (global.document && global.document.hidden)) return plain(el, st, st.text);
    st.queued = true;
    st.from = from;
    st.seen = el.textContent;
    // Bir kare ara: sayfa grafiklerini genellikle hemen sonraki karede çiziyor, aynı kareye binmesin
    if (queue.push(el) === 1) global.requestAnimationFrame(function () { global.requestAnimationFrame(drain); });
  }
  function drain() {
    var end = now() + QUEUE_MS;
    do {
      var el = queue.shift(), st = el && state.get(el);
      if (st && st.queued) {
        st.queued = false;
        if (el.textContent !== st.seen) continue;                        // sayfa bu arada başka bir şey yazmış
        if (el.isConnected) rollOrPlain(el, st, st.from); else plain(el, st, st.text);   // öğe kaldırılmış: ölçme, yalnızca yaz
      }
    } while (queue.length && now() < end);
    if (queue.length) global.requestAnimationFrame(drain);
  }

  function count(el, st) {
    var p = st.parsed, tok = ++st.tok, start = null;
    el.textContent = textOf(p, 0);
    global.requestAnimationFrame(function step(now) {
      if (st.tok !== tok || !el.isConnected) return;
      if (start === null) start = now;
      var k = Math.min(1, (now - start) / COUNT_MS);
      el.textContent = k < 1 ? textOf(p, p.value * (1 - Math.pow(1 - k, 3))) : st.text;
      if (k < 1) global.requestAnimationFrame(step);
    });
  }

  function play(el, st, order) {
    var tok = ++st.tok;
    if (global.wwNumberFlow) begin();
    else {
      // Paket daha inmediyse çok kısa bekle; gelmezse sayaçla say
      var timer = setTimeout(begin, FLOW_WAIT);
      global.addEventListener('ww:numbers-ready', begin, { once: true });
    }
    function begin() {
      clearTimeout(timer);
      global.removeEventListener('ww:numbers-ready', begin);
      if (st.tok !== tok || !st.waiting) return;
      setTimeout(function () {
        if (st.tok !== tok || !st.waiting) return;
        st.waiting = false;
        el.removeAttribute('data-num-wait');
        if (el.textContent !== st.text) return;   // sayfa bu arada başka bir şey yazmış
        if (!el.isConnected) plain(el, st, st.text);
        else if (!roll(el, st, null)) count(el, st);
      }, order * STAGGER);
    }
  }

  var io = null;
  function watch(el) {
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        var order = 0;
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          var st = state.get(e.target);
          if (st && st.waiting) play(e.target, st, order++);
        });
      });
    }
    io.observe(el);
  }

  function write(el, text, opts) {
    if (!el) return;
    text = String(text);
    if (!state || typeof IntersectionObserver !== 'function') { el.textContent = text; return; }
    var st = state.get(el);
    if (!st) state.set(el, st = { text: '', parsed: null, flow: null, tok: 0, waiting: false });

    var p = parse(text), before = st.parsed, shown = flowOf(el, st) || el.textContent === st.text;
    if (st.text === text && (shown || st.queued)) return;   // aynı değer: süren / sırada bekleyen animasyon bozulmaz

    st.text = text;
    st.parsed = p;
    if (st.waiting && p && p.value) { el.textContent = text; return; }   // henüz görünmedi: 0'dan yeni değere sayacak
    st.waiting = false;
    if (!p || reduced()) return plain(el, st, text);

    if (!before && opts && opts.from) {
      // Yeniden çizilen kart: aynı değerse animasyon yok; değilse sırası gelene kadar önceki değer görünür (yenisi bir an parlayıp geri dönmesin)
      if (opts.from === text) return plain(el, st, text);
      before = parse(opts.from);
      if (before) el.textContent = opts.from;
    }
    if (before) {
      if (!st.queued) enqueue(el, st, before);   // sıradaysa: ekrandaki değerden bu yeni değere kayacak
      return;
    }
    if (!p.value) return plain(el, st, text);
    // İlk sayı: metin yerinde durur (yer ayrılır, okuyan kod doğru değeri görür) ama görünür olana kadar saydamdır
    plain(el, st, text);
    st.waiting = true;
    el.setAttribute('data-num-wait', '');
    watch(el);
  }

  function intro(root) {
    if (!root || !introDone) return;
    var els = root.querySelectorAll('[data-num]');
    if (!els.length || introDone.has(root)) return;
    introDone.add(root);
    Array.prototype.forEach.call(els, function (el) { write(el, el.textContent.trim()); });
  }

  global.WwNum = { write: write, intro: intro, parse: parse };
})(typeof window !== 'undefined' ? window : globalThis);
