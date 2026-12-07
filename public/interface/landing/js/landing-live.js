// ============================================================
// WAWE LANDING: motion for the coded widgets below the showcase (src/pages/index.astro, styles in landing-glass.css)
// ============================================================
// The widgets are complete in the HTML (example data: src/data/landing-demo.ts); this file only makes them move:
//   1. [data-io] blocks play their CSS scene once when they scroll into view (.io-wait holds them until then),
//      and numbers marked data-count count up.
//   2. The journal feed keeps receiving "synced" trades while it is on screen.
//   3. The equity tile redraws for the chosen period (1M / 3M / 1Y).
//   4. The backtest replay plays candle by candle, opens a long, reaches its take profit and starts over.
//   5. Bento tiles, pricing cards and the "why" columns get a pointer spotlight (desktop only).
// prefers-reduced-motion: nothing here runs except the period switch (without the redraw), so every widget stays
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

  // ---------------------------------------------------------------- 5. pointer spotlight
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
    $$('.marquee-track, .cta-rays, .pulse-dot, .caret, .eq-halo, .beam, .plan-badge').forEach(function (el) { rest.observe(el); });
  }
})();
