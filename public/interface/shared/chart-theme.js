/* ============================================================
   WAWE JOURNAL - SHARED CHART THEME (window.WwChart)
   Loaded on every app page by BaseHead, next to chart-theme.css.
   Every chart (ApexCharts, Lightweight Charts, hand-made SVG) takes its
   font, label sizes, grid, colors and hover card from here, so all pages
   look the same. Read the values at render time: they follow the theme.
   ============================================================ */
(function (global) {
  'use strict';

  var FONT = "'Geist', system-ui, sans-serif";

  function isLight() {
    var d = global.document;
    return !!(d && d.body && d.body.classList.contains('light-theme'));
  }

  // Colors for the current theme. Dark mode is plain black, not the theme's tinted surfaces.
  function colors() {
    var light = isLight();
    return {
      text: light ? '#1e293b' : '#e8e8f0',
      muted: light ? '#64748b' : '#a8a8c0',
      axis: light ? '#475569' : '#c9c9d6',
      grid: light ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.05)',
      zero: light ? 'rgba(100,116,139,0.35)' : 'rgba(168,168,192,0.28)',
      up: light ? '#16a34a' : '#22c55e',
      down: light ? '#dc2626' : '#ef4444',
      surface: light ? '#ffffff' : '#000000',
      line: light ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.1)'
    };
  }

  var SIZE = { axis: '12px', legend: '12px', tip: '11px' };

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  /* Hover card HTML (styled by .ww-tip in chart-theme.css).
     spec: { title, value, valueCls: 'up'|'down'|'', rows: [{ label, value, cls, color, sep }] }
     title/value/rows are plain text and get escaped; pass html: true on a row to skip that. */
  function tipHtml(spec) {
    spec = spec || {};
    var out = '<div class="ww-tip">';
    if (spec.title !== undefined && spec.title !== '') out += '<div class="ww-tip-title">' + esc(spec.title) + '</div>';
    if (spec.value !== undefined && spec.value !== '') {
      out += '<div class="ww-tip-value' + (spec.valueCls ? ' ' + spec.valueCls : '') + '">' + esc(spec.value) + '</div>';
    }
    (spec.rows || []).forEach(function (r) {
      var sw = r.color ? '<i class="ww-tip-swatch" style="background:' + esc(r.color) + '"></i>' : '';
      var label = r.html ? r.label : esc(r.label);
      var value = r.html ? r.value : esc(r.value);
      out += '<div class="ww-tip-row' + (r.sep ? ' ww-tip-sep' : '') + '"><span>' + sw + label + '</span>' +
        (value !== undefined && value !== '' ? '<b class="' + (r.cls || '') + '">' + value + '</b>' : '') + '</div>';
    });
    return out + '</div>';
  }

  /* Short money label for value axes: $0, $250, -$500, $1.5K, $2M. Long "+$1.000,00" ticks
     overlapped on small widgets; tooltips and data labels keep the full amount. */
  function money(value) {
    var num = Number(value) || 0, abs = Math.abs(num);
    var sym = typeof global.getCurrencySymbol === 'function' ? global.getCurrencySymbol() : '$';
    // ondalık ayracı uygulama diline göre (EN 1.5K, TR 1,5K)
    var loc = global.WwTime && global.WwTime.numLocale ? global.WwTime.numLocale() : 'tr-TR';
    var one = function (n) { return n.toLocaleString(loc, { minimumFractionDigits: 0, maximumFractionDigits: 1, useGrouping: false }); };
    var txt;
    if (abs >= 999.5e3) txt = one(abs / 1e6) + 'M';
    else if (abs >= 999.5) txt = one(abs / 1e3) + 'K';
    else if (abs < 100 && abs % 1 !== 0) txt = one(abs);
    else txt = String(Math.round(abs));
    return (num < 0 && txt !== '0' ? '-' : '') + sym + txt;
  }

  // ApexCharts axis label style ({ style: WwChart.axisLabels() } inside xaxis.labels / yaxis.labels).
  // 12px in a lighter gray than other muted text, so tick labels stay crisp on black.
  function axisLabels() {
    return { colors: colors().axis, fontSize: SIZE.axis, fontFamily: FONT, fontWeight: 500 };
  }

  /* ApexCharts defaults every chart starts from. Merge a chart's own options on top:
       new ApexCharts(el, WwChart.apex({ chart: { type: 'bar', height: 220 }, series: [...] }))
     Nested objects are merged one level deep per key (chart, grid, tooltip, xaxis, yaxis,
     legend, dataLabels, plotOptions); a chart's own keys win. */
  function apexBase() {
    var c = colors();
    return {
      chart: {
        fontFamily: FONT,
        foreColor: c.muted,
        background: 'transparent',
        toolbar: { show: false },
        zoom: { enabled: false },
        // bars: after drawing, the corner is fitted to the real bar thickness (fitBarRadius)
        events: { mounted: fitBarRadius, updated: fitBarRadius }
      },
      theme: { mode: isLight() ? 'light' : 'dark' },
      grid: {
        borderColor: c.grid,
        strokeDashArray: 0,
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
        padding: { left: 6, right: 6 }
      },
      dataLabels: { enabled: false },
      legend: {
        fontFamily: FONT,
        fontSize: SIZE.legend,
        fontWeight: 500,
        labels: { colors: c.muted, useSeriesColors: false },
        markers: { size: 5 }
      },
      tooltip: {
        theme: isLight() ? 'light' : 'dark',
        style: { fontSize: SIZE.tip, fontFamily: FONT }
      },
      xaxis: {
        labels: { style: axisLabels() },
        axisBorder: { show: false },
        axisTicks: { show: false },
        // no vertical hover line / column band on any chart (owner, 2026-11-20); the tooltip and marker are enough
        crosshairs: { show: false }
      },
      yaxis: {
        labels: { style: axisLabels() }
      },
      states: {
        hover: { filter: { type: 'lighten', value: 0.06 } },
        active: { filter: { type: 'none' } }
      },
      // every bar chart: the same rounded end (BAR.borderRadius); a chart can still set its own
      plotOptions: {
        bar: { borderRadius: BAR.borderRadius, borderRadiusApplication: 'end', borderRadiusWhenStacked: 'last' }
      }
    };
  }

  function isPlain(o) { return o && typeof o === 'object' && !Array.isArray(o); }

  function mergeDeep(base, extra) {
    var out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    Object.keys(extra || {}).forEach(function (k) {
      var b = out[k], e = extra[k];
      // yaxis may be an array of axes: give each one the base label style
      if (k === 'yaxis' && Array.isArray(e) && isPlain(b)) {
        out[k] = e.map(function (ax) { return mergeDeep(b, ax); });
      } else if (isPlain(b) && isPlain(e)) {
        out[k] = mergeDeep(b, e);
      } else {
        out[k] = e;
      }
    });
    return out;
  }

  function apex(options) { return mergeDeep(apexBase(), options || {}); }

  // Bars: one corner and one maximum thickness for every bar chart (ApexCharts and the Lightweight Charts histogram
  // below). The corner is only on the bar's end (top for a gain, bottom for a loss), like borderRadiusApplication 'end'.
  var BAR = { columnWidth: '45%', barHeight: '55%', borderRadius: 6, maxPx: 44 };

  /* Bar thickness as the percentage ApexCharts wants, capped at BAR.maxPx so a chart
     with two or three categories does not draw slabs. size = the plot's width (vertical
     bars) or height (horizontal bars) in px; count = categories. */
  function barSize(size, count) {
    var n = Math.max(1, Number(count) || 1);
    var slot = (Number(size) || 0) / n;
    if (slot <= 0) return BAR.columnWidth;
    var pct = Math.min(parseFloat(BAR.columnWidth), (BAR.maxPx / slot) * 100);
    return Math.max(8, Math.round(pct)) + '%';
  }

  /* The bar's corner for its real thickness: BAR.borderRadius, but never more than a third of the bar. ApexCharts draws
     a broken shape (one corner round, the other square) once the radius reaches half the bar, e.g. 30 daily bars of
     ~12px with a 6px corner. Same arguments as barSize(); or barRadius(null, null, px) with the thickness in px. */
  function radiusFor(px) { return Math.max(0, Math.min(BAR.borderRadius, Math.floor((Number(px) || 0) / 3))); }
  /* ApexCharts mounted / updated: measure the drawn bars and fit the corner to the thinnest one (radiusFor). The size a
     chart guesses before drawing can be wrong (a hidden or not yet laid out box is 0 px; axes and padding take room), and
     a too large corner breaks the bar's shape. Runs again only when the corner changes, so it cannot loop. */
  function fitBarRadius(ctx) {
    try {
      var w = ctx && ctx.w, el = ctx && ctx.el;
      if (!w || !el || w.config.chart.type !== 'bar') return;
      var bar = w.config.plotOptions && w.config.plotOptions.bar;
      if (!bar) return;
      var paths = el.querySelectorAll('.apexcharts-bar-area'), min = Infinity;
      for (var i = 0; i < paths.length; i++) {
        var b = paths[i].getBBox(), t = bar.horizontal ? b.height : b.width;
        if (t > 0 && t < min) min = t;
      }
      if (!isFinite(min)) return;
      var r = radiusFor(min);
      if (r !== bar.borderRadius) ctx.updateOptions({ plotOptions: { bar: { borderRadius: r } } }, false, false);
    } catch (e) { /* a chart without bars or already destroyed */ }
  }
  function barRadius(size, count, px) {
    if (px != null) return radiusFor(px);
    var n = Math.max(1, Number(count) || 1);
    var slot = (Number(size) || 0) / n;
    if (slot <= 0) return BAR.borderRadius;
    return radiusFor(slot * parseFloat(barSize(size, n)) / 100);
  }

  /* Lightweight Charts defaults (merge into createChart options):
       LightweightCharts.createChart(el, WwChart.lwc({ width, height, ... })) */
  function lwcBase() {
    var c = colors();
    return {
      layout: {
        background: { type: 'solid', color: 'transparent' },
        textColor: c.axis,
        fontFamily: FONT,
        fontSize: 12
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: c.grid }
      },
      // no vertical hover line on any chart (owner, 2026-11-20). The backtest candle chart turns it back on.
      crosshair: {
        vertLine: { visible: false, labelVisible: false, color: c.muted, width: 1, style: 3, labelBackgroundColor: c.surface },
        horzLine: { color: c.muted, width: 1, style: 3, labelBackgroundColor: c.surface }
      },
      rightPriceScale: { borderVisible: false },
      leftPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false }
    };
  }

  function lwc(options) { return mergeDeep(lwcBase(), options || {}); }

  /* Lightweight Charts histogram with rounded bar ends (its own histogram has square corners only), as a custom series
     (Lightweight Charts 4.1+). Same data as addHistogramSeries: { time, value, color? }. Falls back to the plain
     histogram on an older library.
       var s = WwChart.roundedHistogram(chart, { lastValueVisible: false, priceFormat: {...} }); s.setData(rows); */
  function roundedPath(ctx, x, y, w, h, r, up) {
    r = Math.max(0, Math.min(r, w / 2, h));
    ctx.beginPath();
    if (up) {                                 // a gain: corners on top, flat on the zero line
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + r);
      ctx.arcTo(x, y, x + r, y, r);
      ctx.lineTo(x + w - r, y);
      ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + h);
    } else {                                  // a loss: flat on the zero line, corners at the bottom
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h - r);
      ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
      ctx.lineTo(x + r, y + h);
      ctx.arcTo(x, y + h, x, y + h - r, r);
    }
    ctx.closePath();
  }
  function RoundedHistogramRenderer() { this._data = null; this._options = null; }
  RoundedHistogramRenderer.prototype.update = function (data, options) { this._data = data; this._options = options; };
  RoundedHistogramRenderer.prototype.draw = function (target, priceToCoordinate) {
    var data = this._data, opt = this._options;
    if (!data || !data.bars.length || !data.visibleRange) return;
    target.useBitmapCoordinateSpace(function (scope) {
      var ctx = scope.context, hr = scope.horizontalPixelRatio, vr = scope.verticalPixelRatio;
      var zero = priceToCoordinate(0);
      if (zero === null) return;
      var zeroY = Math.round(zero * vr);
      // bar width: a share of the spacing, never wider than BAR.maxPx (like barSize() for ApexCharts)
      var w = Math.max(1, Math.floor(Math.min(data.barSpacing * opt.widthRatio, BAR.maxPx) * hr));
      var r = radiusFor(w / hr) * hr;
      for (var i = data.visibleRange.from; i < data.visibleRange.to; i++) {
        var bar = data.bars[i], d = bar && bar.originalData;
        if (!d || typeof d.value !== 'number' || !d.value) continue;
        var y = priceToCoordinate(d.value);
        if (y === null) continue;
        var top = Math.round(y * vr), up = d.value > 0;
        var h = Math.max(1, Math.abs(zeroY - top));
        var x = Math.round(bar.x * hr - w / 2);
        ctx.fillStyle = d.color || bar.barColor || opt.color;
        roundedPath(ctx, x, up ? top : zeroY, w, h, r, up);
        ctx.fill();
      }
    });
  };
  function RoundedHistogramView() { this._renderer = new RoundedHistogramRenderer(); }
  RoundedHistogramView.prototype.renderer = function () { return this._renderer; };
  RoundedHistogramView.prototype.update = function (data, options) { this._renderer.update(data, options); };
  RoundedHistogramView.prototype.priceValueBuilder = function (row) { return [0, row.value]; };   // autoscale keeps 0 in view
  RoundedHistogramView.prototype.isWhitespace = function (row) { return typeof row.value !== 'number'; };
  RoundedHistogramView.prototype.defaultOptions = function () { return { color: colors().muted, widthRatio: 0.6 }; };
  function roundedHistogram(chart, options) {
    if (chart && typeof chart.addCustomSeries === 'function') return chart.addCustomSeries(new RoundedHistogramView(), options || {});
    return chart.addHistogramSeries(options || {});
  }

  global.WwChart = {
    FONT: FONT,
    SIZE: SIZE,
    BAR: BAR,
    barSize: barSize,
    barRadius: barRadius,
    isLight: isLight,
    colors: colors,
    esc: esc,
    tipHtml: tipHtml,
    money: money,
    axisLabels: axisLabels,
    apexBase: apexBase,
    apex: apex,
    lwcBase: lwcBase,
    lwc: lwc,
    roundedHistogram: roundedHistogram,
    mergeDeep: mergeDeep
  };
})(typeof window !== 'undefined' ? window : this);
