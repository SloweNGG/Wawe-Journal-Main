// ============================================================
// WAWE LANDING: motion for the coded widgets below the showcase (src/pages/index.astro, styles in landing-glass.css)
// ============================================================
// The widgets are complete in the HTML (example data: src/data/landing-demo.ts); this file only makes them move:
//   1. [data-io] blocks play their CSS scene once when they scroll into view (.io-wait holds them until then),
//      and numbers marked data-count count up.
//   2. The journal feed keeps receiving "synced" trades while it is on screen.
//   3. The equity tile redraws for the chosen period (1M / 3M / 1Y).
//   4. The backtest replay plays candle by candle, opens a long, reaches its take profit and starts over.
//   5. The screenshot section: three example screens are scanned into one journal format, in step with the list beside them.
//      Its directory: group tabs, a search over every name, logos that gather under the W roof, lights in each brand's
//      colour that run up to the W, dust that rises with them, and icons that grow near the pointer.
//   6. Bento tiles, pricing cards and the "why" columns get a pointer spotlight (desktop only).
// prefers-reduced-motion: nothing here runs except the period switch (without the redraw) and the directory, so every widget stays
// in its finished state. Loaded with defer; the page is not an SPA, so there is nothing to clean up.
// ============================================================
(function () {
  'use strict';
  var mm = function (q) { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
  var still = mm('(prefers-reduced-motion: reduce)');
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var hasIO = 'IntersectionObserver' in window;

  // en-US on purpose: the rest of the landing page's example figures are written that way in every language
  function fmt(v, dec) { return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function countUp(el, ms) {
    var to = parseFloat(el.getAttribute('data-count')), dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
    if (still || !isFinite(to)) { el.textContent = pre + fmt(to, dec) + suf; return; }
    var t0 = 0;
    (function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / (ms || 1400)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + fmt(to * e, dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  // ---------------------------------------------------------------- 1. play once in view
  var blocks = $$('[data-io]');
  if (!still && hasIO) {
    blocks.forEach(function (b) { b.classList.add('io-wait'); });
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        e.target.classList.add('in');
        $$('[data-count]', e.target).forEach(function (n) { countUp(n); });
      });
    }, { threshold: 0.3 });
    blocks.forEach(function (b) { seen.observe(b); });
  }

  // runs fn(true/false) as the element enters / leaves the screen
  function whileVisible(el, fn) {
    if (!hasIO) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, { threshold: 0.2 }).observe(el);
  }

  // ---------------------------------------------------------------- 2. journal feed
  (function () {
    var feed = document.querySelector('.feed');
    if (!feed || still) return;
    var timer = 0;
    function tick() {
      var last = feed.lastElementChild;
      if (!last) return;
      $$('.is-new', feed).forEach(function (r) { r.classList.remove('is-new'); });
      last.classList.add('is-new');
      feed.insertBefore(last, feed.firstElementChild);
    }
    whileVisible(feed, function (on) {
      clearInterval(timer);
      if (on) timer = setInterval(tick, 2600);
    });
  })();

  // ---------------------------------------------------------------- 3. equity period switch
  (function () {
    var tile = document.querySelector('.tile-eq');
    if (!tile) return;
    var data;
    try { data = JSON.parse(tile.getAttribute('data-eq')); } catch (e) { return; }
    var line = tile.querySelector('.eq-line'), area = tile.querySelector('.eq-area');
    var dots = $$('.eq-dot, .eq-halo', tile), total = tile.querySelector('.eq-v'), pct = tile.querySelector('.eq-pct');
    var best = tile.querySelector('.eq-best'), worst = tile.querySelector('.eq-worst');
    $$('.eq-seg .seg', tile).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var d = data[btn.getAttribute('data-p')];
        if (!d || btn.classList.contains('on')) return;
        $$('.eq-seg .seg', tile).forEach(function (b) { var on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        line.setAttribute('d', d.line); area.setAttribute('d', d.area);
        dots.forEach(function (c) { c.setAttribute('cy', d.endY); });
        pct.textContent = d.pct; best.textContent = d.best; worst.textContent = d.worst;
        total.setAttribute('data-count', d.total);
        countUp(total, 900);
        if (still) return;
        // replay the drawing: drop the animations, force a style pass, let them start again
        tile.classList.add('is-redraw');
        void tile.offsetWidth;
        tile.classList.remove('is-redraw');
      });
    });
  })();

  // ---------------------------------------------------------------- 4. backtest replay
  (function () {
    var rp = document.getElementById('rp');
    if (!rp || still) return;
    var cfg;
    try { cfg = JSON.parse(rp.getAttribute('data-rp')); } catch (e) { return; }
    var row = rp.parentNode, cds = $$('.cd', rp), steps = $$('.rp-step', row);
    var last = rp.querySelector('.rp-last'), bal = rp.querySelector('.rp-bal'), open = rp.querySelector('.rp-open');
    if (cds.length !== cfg.n || !last || !bal || !open) return;
    var START_BAL = 10000, TICK = 230, i = 0, timer = 0, running = false;

    function money(v) { return (v < 0 ? '−$' : '$') + fmt(Math.abs(v), 2); }
    function step(n) { steps.forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-s') === String(n)); }); }
    function setOpen(v) {
      open.textContent = (v > 0 ? '+' : '') + money(v);
      open.classList.toggle('up', v > 0); open.classList.toggle('dn', v < 0);
    }
    function reset() {
      i = cfg.start;
      cds.forEach(function (c, k) { c.classList.toggle('off', k >= i); });
      rp.classList.remove('has-pos', 'is-done', 'is-buy');
      bal.textContent = money(START_BAL); setOpen(0);
      moveLast(i - 1);
      step(1);
    }
    function moveLast(k) { var y = cds[k].getAttribute('data-cy'); last.setAttribute('y1', y); last.setAttribute('y2', y); }
    function tick() {
      if (!running) return;
      var wait = TICK;
      if (i >= cfg.n) { wait = 2600; reset(); timer = setTimeout(tick, wait); return; }
      cds[i].classList.remove('off');
      moveLast(i);
      if (i === cfg.start + 3) step(2);
      if (i === cfg.entry) {                       // the long is opened at this candle's close
        rp.classList.add('has-pos', 'is-buy');
        setTimeout(function () { rp.classList.remove('is-buy'); }, 900);
        wait = 700;
      } else if (i > cfg.entry && i < cfg.hit) {
        setOpen(parseFloat(cds[i].getAttribute('data-pnl')) || 0);
      } else if (i === cfg.hit) {                  // take profit
        setOpen(0);
        bal.textContent = money(START_BAL + cfg.profit);
        rp.classList.add('is-done');
        step(3);
        wait = 900;
      }
      i++;
      timer = setTimeout(tick, wait);
    }

    rp.classList.add('rp-live');
    row.classList.add('is-live');
    reset();
    whileVisible(rp, function (on) {
      if (on === running) return;
      running = on;
      clearTimeout(timer);
      if (on) timer = setTimeout(tick, 600);
    });
  })();

  // ---------------------------------------------------------------- 5a. screenshot -> journal
  (function () {
    var shot = document.getElementById('shot'), row = document.getElementById('shot-row');
    if (!shot || !row || still || !hasIO) return;
    var imgs = $$('.shot-img', shot), outs = $$('.shot-out', shot), src = $$('.ss', shot), steps = $$('.rp-step', row);
    var k = -1, timer = 0, running = false;
    var PLAN = [[1, 1500], [2, 2700], [3, 3300]], at = 0;      // step, how long it stays
    function show(list, n) { list.forEach(function (e, i) { e.classList.toggle('on', i === n); }); }
    function tick() {
      if (!running) return;
      if (at === 0) { k = (k + 1) % imgs.length; show(imgs, k); show(outs, k); show(src, k); }
      var p = PLAN[at];
      shot.setAttribute('data-step', p[0]);
      steps.forEach(function (st) { st.classList.toggle('is-on', st.getAttribute('data-s') === String(p[0])); });
      at = (at + 1) % PLAN.length;
      timer = setTimeout(tick, p[1]);
    }
    shot.classList.add('play');
    row.classList.add('is-live');
    shot.setAttribute('data-step', '1');
    whileVisible(shot, function (on) {
      if (on === running) return;
      running = on;
      clearTimeout(timer);
      if (on) { at = 0; timer = setTimeout(tick, 250); }
    });
  })();

  // ---------------------------------------------------------------- 5b. platform directory
  (function () {
    var box = document.getElementById('pfd'), q = document.getElementById('pfd-q');
    if (!box || !q) return;
    var tabs = $$('.pfd-tabs .seg', box), groups = $$('.pfd-group', box), none = document.getElementById('pfd-none');
    var label = document.getElementById('pfd-ql'), current = tabs[0].getAttribute('data-pf');
    // "İş Yatırım", "is yatirim" and "IS YATIRIM" are the same search; spaces and punctuation do not matter
    function fold(s) { return s.toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ''); }
    var ALIAS = { 'MetaTrader 5': 'mt5', 'MetaTrader 4': 'mt4', 'Interactive Brokers': 'ibkr tws', 'SBI証券': 'sbi securities', '楽天証券': 'rakuten', '키움증권': 'kiwoom', '东方财富': 'eastmoney', '同花顺': 'tonghuashun ths', 'GMOクリック証券': 'gmo click', '三菱UFJ eスマート証券': 'mitsubishi esmart', 'Gate': 'gateio', 'HFM': 'hotforex' };
    var items = $$('.pf', box).map(function (li) { var n = li.querySelector('.pf-n').textContent.trim(); return { li: li, key: fold(n) + ' ' + (ALIAS[n] || '').split(' ').map(fold).join(' ') + ' ' + fold(ALIAS[n] || '') }; });
    function draw() {
      var s = fold(q.value), any = false;
      box.classList.toggle('is-search', !!s);
      items.forEach(function (it) { it.li.hidden = !!s && it.key.indexOf(s) < 0; });
      groups.forEach(function (g) {
        $$('.pfd-block', g).forEach(function (b) { b.hidden = !b.querySelector('.pf:not([hidden])'); });
        g.hidden = s ? !g.querySelector('.pf:not([hidden])') : g.getAttribute('data-pf') !== current;
        if (!g.hidden) any = true;
      });
      none.hidden = any;
      tabs.forEach(function (t) { var on = !s && t.getAttribute('data-pf') === current; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      spots = null;
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { current = t.getAttribute('data-pf'); q.value = ''; draw(); gather(); }); });
    q.addEventListener('input', draw);
    // the label is translated by index-i18n.js; the placeholder repeats it
    function hint() { q.placeholder = label.textContent; }
    hint();
    if ('MutationObserver' in window) new MutationObserver(hint).observe(label, { childList: true, characterData: true, subtree: true });

    var house = document.getElementById('house'), beams = document.getElementById('beams'), w = document.getElementById('roof-w');
    var now = document.getElementById('roof-now'), nowImg = now.querySelector('img'), nowTxt = now.querySelector('span');
    var gone = 0, timer = 0, rest = 0, last = null, spots = null;
    box.classList.add('js');
    draw();

    // the logos on screen right now, in reading order
    function shown() { return items.filter(function (it) { return it.li.offsetParent; }).map(function (it) { return it.li; }); }
    function gather() {
      if (still) return;
      var mid = house.getBoundingClientRect(), cx = mid.left + mid.width / 2, reach = Math.min(260, mid.width * 0.4);
      var rects = shown().map(function (li) { return [li, li.getBoundingClientRect()]; });
      beams.textContent = '';
      rects.forEach(function (e, k) {
        var r = e[1], side = (r.left + r.width / 2 - cx) / (mid.width / 2), st = e[0].style;
        st.setProperty('--k', k);
        st.setProperty('--fx', Math.round(side * reach) + 'px');
        st.setProperty('--fy', (90 + (k * 37) % 90) + 'px');
        st.setProperty('--fr', Math.round(side * 40) + 'deg');
      });
      box.classList.remove('wait', 'gather');
      void box.offsetWidth;
      box.classList.add('gather');
      clearTimeout(gone);
      gone = setTimeout(function () { box.classList.remove('gather'); }, 900 + rects.length * 15);
    }
    if (still || !hasIO) return;

    function svg(cls, d, c) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', cls); p.setAttribute('d', d); p.setAttribute('pathLength', '1'); p.style.setProperty('--c', c); beams.appendChild(p); return p; }
    // a light leaves one logo in its own colour and reaches the W; the pill under the W says whose it is
    function beam() {
      if (box.classList.contains('gather') || box.classList.contains('wait')) return;
      var vh = window.innerHeight, list = shown().filter(function (li) { var r = li.getBoundingClientRect(); return r.top > 60 && r.bottom < vh && !li.classList.contains('lit'); });
      if (!list.length) return;
      var ok = list.filter(function (li) { return li.parentNode.parentNode.classList.contains('pfd-ok'); });
      if (ok.length && Math.random() < 0.65) list = ok;          // the proven ones more often
      var li = list[Math.floor(Math.random() * list.length)];
      if (li === last && list.length > 1) li = list[(list.indexOf(li) + 1) % list.length];
      last = li;
      var h = house.getBoundingClientRect(), a = li.querySelector('.pf-ic').getBoundingClientRect(), b = w.getBoundingClientRect(), c = li.style.getPropertyValue('--c');
      var x = a.left + a.width / 2 - h.left, y = a.top - h.top - 2, wx = b.left + b.width / 2 - h.left, wy = b.bottom - h.top - 4;
      var d = 'M' + x + ' ' + y + ' C' + x + ' ' + (wy + (y - wy) * 0.3) + ' ' + wx + ' ' + (wy + (y - wy) * 0.7) + ' ' + wx + ' ' + wy;
      var line = svg('bm', d, c), dot = svg('bp2', d, c);
      li.classList.add('lit');
      setTimeout(function () {
        w.style.setProperty('--hit', c);
        w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit');
        nowImg.src = li.querySelector('img').src; nowTxt.textContent = li.querySelector('.pf-n').textContent;
        now.style.setProperty('--c', c); now.classList.add('on');
        clearTimeout(rest); rest = setTimeout(function () { now.classList.remove('on'); }, 1700);
      }, 900);
      setTimeout(function () { li.classList.remove('lit'); line.remove(); dot.remove(); }, 1550);
    }

    // dust rises from the walls and narrows towards the W
    var cv = document.getElementById('dust'), cx2 = cv.getContext && cv.getContext('2d'), raf = 0, dots = [], cw = 0, ch = 0, before = 0;
    function size() { var r = Math.min(1.5, window.devicePixelRatio || 1); cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * r; cv.height = ch * r; cx2.setTransform(r, 0, 0, r, 0, 0); }
    function seed(p) { p.x = Math.random() * 2 - 1; p.y = 1; p.v = 0.05 + Math.random() * 0.09; p.r = 0.7 + Math.random() * 1.5; p.o = 0.2 + Math.random() * 0.5; return p; }
    function dust(t) {
      var dt = Math.min(0.05, (t - before) / 1000 || 0); before = t;
      cx2.clearRect(0, 0, cw, ch);
      dots.forEach(function (p) {
        p.y -= p.v * dt; if (p.y < 0.08) seed(p);
        var spread = Math.min(1, p.y * 1.9), fade = Math.min(1, (1 - p.y) * 6) * Math.min(1, (p.y - 0.08) * 8);
        cx2.globalAlpha = p.o * fade; cx2.fillStyle = '#c4b5fd';
        cx2.beginPath(); cx2.arc(cw / 2 + p.x * spread * cw * 0.49, p.y * ch, p.r, 0, 6.3); cx2.fill();
      });
      raf = requestAnimationFrame(dust);
    }
    if (cx2) {
      for (var n = mm('(max-width: 720px)') ? 26 : 60; n--;) { var d0 = seed({}); d0.y = 0.1 + Math.random() * 0.9; dots.push(d0); }
      if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv); else size();
    }

    // icons grow near the pointer, like a dock
    if (mm('(hover: hover)')) {
      var move = 0, px = 0, py = 0;
      var near = function () {
        move = 0;
        if (!spots) { var h0 = house.getBoundingClientRect(); spots = shown().map(function (li) { var r = li.getBoundingClientRect(); return { ic: li.firstElementChild, x: r.left + r.width / 2 - h0.left, y: r.top + r.width / 3 - h0.top, s: 1 }; }); }
        spots.forEach(function (s) {
          var dist = Math.hypot(s.x - px, s.y - py), v = dist > 150 ? 1 : 1 + 0.3 * Math.pow(1 - dist / 150, 1.4);
          if (Math.abs(v - s.s) > 0.004) { s.s = v; s.ic.style.setProperty('--s', v.toFixed(3)); }
        });
      };
      house.addEventListener('pointermove', function (e) {
        if (box.classList.contains('gather')) return;
        var h = house.getBoundingClientRect(); px = e.clientX - h.left; py = e.clientY - h.top;
        if (!move) move = requestAnimationFrame(near);
      }, { passive: true });
      house.addEventListener('pointerleave', function () { (spots || []).forEach(function (s) { s.s = 1; s.ic.style.removeProperty('--s'); }); });
      window.addEventListener('resize', function () { spots = null; }, { passive: true });
    }

    box.classList.add('wait');
    var first = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      first.disconnect();
      gather();
    }, { rootMargin: '0px 0px -30% 0px' });
    first.observe(house);
    new IntersectionObserver(function (es) {
      clearInterval(timer); cancelAnimationFrame(raf);
      if (!es[es.length - 1].isIntersecting) return;
      timer = setInterval(beam, 620);
      if (cx2) raf = requestAnimationFrame(dust);
    }).observe(house);
  })();

  // ---------------------------------------------------------------- 6. pointer spotlight
  if (!still && mm('(hover: hover)')) {
    $$('.bento, .plans, .trust-cols').forEach(function (grid) {
      grid.addEventListener('pointermove', function (e) {
        var t = e.target.closest ? e.target.closest('.tile, .plan, .trust-col') : null;
        if (!t) return;
        var r = t.getBoundingClientRect();
        t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        t.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  // marquee, rays, the pulsing dots, the Pro card's beam and badge shimmer rest while off screen (same switch landing-page.js uses for its own loops)
  if (hasIO) {
    var rest = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('anim-off', !e.isIntersecting); });
    }, { rootMargin: '200px 0px' });
    $$('.marquee-track, .roof-run, .roof-w, .cta-rays, .pulse-dot, .caret, .eq-halo, .beam, .plan-badge').forEach(function (el) { rest.observe(el); });
  }
})();
