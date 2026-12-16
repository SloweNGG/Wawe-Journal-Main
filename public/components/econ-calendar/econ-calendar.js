// ============================================================
// WAWE - ECONOMIC CALENDAR: navbar countdown badge, calendar panel, pre-news alerts, "ask the coach".
// Data: the econ-calendar Edge Function (the weekly exports of Forex Factory, CryptoCraft, MetalsMine and EnergyExch,
// merged and cached server-side, migrations 202611170001-0002), with the member's pairs (from their trades) and a catalog
// of popular pairs. Pair -> currencies / market comes from the server only. An event moves a pair when (same rule as
// _shared/econ-calendar.ts moves()): it is Forex Factory news in one of the pair's currencies, or news of the pair's own
// market site (EnergyExch for USOIL, MetalsMine for XAU/USD, CryptoCraft for BTC/USD) in its currency or global ("ALL").
//   - Badge (#nav-econ, in Navbar.astro and navbar.js getNavbarHTML): the next event that passes the filters, the member's
//     pair it moves and a live countdown ("EUR/USD · USD Retail Sales · 42 dk"); "now" for 2 minutes after the time.
//   - Panel: same look as the notification panel (header, tab row, body; its own class names because navbar.js drives
//     every .bell-tab-btn on the page). One filter row: impact tabs with counts + a pairs button that opens the pair chips:
//     "My pairs" (default, from the trades), "All", or any pairs picked (a pair = the news of both its currencies).
//     Released events stay behind "Show released (n)". The gear opens the settings view (alerts, lead times, desktop /
//     push, sources) with Display options per member: forecast / previous on the rows (on), the pairs an event moves on
//     each row (off), the week strip (on) — prefs showVals / showHits / showWeek.
//   - Filters, alert settings: this browser (localStorage ww_econ_prefs). pairs null = my pairs, [] = all, [..] = picked.
//     star / mute per release kind ("USD|CPI m/m", buttons in the detail): starred always shown and alerted, muted never
//     (the week strip can show them again for the open panel).
//   - Alerts while the app is open in any tab: up to 3 lead times (e.g. 60 + 5 minutes) before an event an on-screen card
//     (same-minute events grouped), plus a desktop notification when turned on and allowed. One tab claims each alert
//     (localStorage ww_econ_alerted, "<id>@<minutes>"). "Only in my trading hours": no alert for news outside them.
//   - Trading hours (active_hours from the server, UTC, from the member's timed trades): rows outside them are dimmed.
//   - Same-time releases (CPI m/m, Core CPI, CPI y/y) collapse behind the top one ("+2 aynı saatte").
//   - News performance (econ-calendar { perf: true }, _shared/news-perf.ts): the week strip shows how the member's news
//     trades did against the others, a detail shows their history on that release kind (else that currency), only with
//     3+ trades. The news trades' ids (newsTag) mark the trades list and the trading calendar ("Haber").
//   - "Ask the coach" (window.WwAiCoach.ask, labelled with the selected coach's name: "Kai'ye sor"): the panel header asks
//     about the week's news, an opened event's detail about that event (detailHtml(e, { ask: true }), the navbar panel
//     only: the trading calendar page's day modal has its own button on each row, through the API below: ask(e)).
//     The coach reads the same calendar on the server.
//   - The export has no actual results and only this week: the panel says so.
//   - A click on an event (panel row, calendar day modal row) opens its detail below the row (detailHtml / WWEcon.detail):
//     time and status, each site's impact, forecast / previous, what it is and how to read it (econ-info.js, loaded on
//     the first click), the member's pairs it moves and a link to the source site's calendar day.
// Pure helpers are exported on window.WWEcon._test for tests/econ-calendar.test.js.
// ============================================================
(function (global) {
  'use strict';
  if (global.WWEcon && global.WWEcon.ready) return;

  var PREF_KEY = 'ww_econ_prefs', ALERTED_KEY = 'ww_econ_alerted', CACHE_KEY = 'ww_econ_cache', PERF_KEY = 'ww_econ_perf';
  var REFRESH_MS = 15 * 60e3, CACHE_MS = 5 * 60e3, NOW_WINDOW_MS = 2 * 60e3, PERF_MS = 10 * 60e3;
  var NEWS_MIN_N = 3, ALERTS_MAX = 3, MARKS_MAX = 60;
  var FALLBACK_URL = 'https://odasapyhtdopbnlfhwde.supabase.co';
  var MINUTES = [5, 10, 15, 30, 60];
  var IMPACT_RANK = { high: 3, medium: 2, low: 1, holiday: 0 };
  var MARKET_SOURCE = { fx: 'ff', crypto: 'cc', metals: 'mm', energy: 'ee' };
  var SOURCE_NAMES = { ff: 'Forex Factory', cc: 'CryptoCraft', mm: 'MetalsMine', ee: 'EnergyExch' };
  var SOURCE_SITES = { ff: 'https://www.forexfactory.com', cc: 'https://www.cryptocraft.com', mm: 'https://www.metalsmine.com', ee: 'https://www.energyexch.com' };
  var MONTHS_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  // the glossary of the detail (what an event is, how to read it): loaded on the first click
  var INFO_URL = '/components/econ-calendar/econ-info.js?v=__WW_BUILD_ID__';
  var MARKET_FALLBACK = { energy: 'Enerji', metals: 'Metal', crypto: 'Kripto' };
  var IMPACT_FALLBACK = { high: 'Yüksek etki', medium: 'Orta etki', low: 'Düşük etki', holiday: 'Tatil' };
  var SVG_X = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  var SVG_STAR = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
  var SVG_MUTE = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.7 21a2 2 0 0 1-3.4 0M18.6 13A17.9 17.9 0 0 1 18 8M6.3 6.3A6 6 0 0 0 6 8c0 7-3 9-3 9h14M18 8a6 6 0 0 0-9.3-5M2 2l20 20"/></svg>';
  var SVG_GEAR = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
  var SVG_SPARK ='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';

  // ---------------------------------------------------------------- helpers
  function _t(key, fallback, params) {
    var s = fallback;
    try { if (global.i18n && typeof global.i18n.t === 'function') { var v = global.i18n.t(key, params); if (v && v !== key) s = v; } } catch (e) { /* fallback */ }
    if (params) Object.keys(params).forEach(function (k) { s = String(s).split('{' + k + '}').join(params[k]); });
    return s;
  }
  function lang() { try { var l = global.i18n && global.i18n.getCurrentLanguage && global.i18n.getCurrentLanguage(); return ['tr', 'en', 'de'].indexOf(l) >= 0 ? l : 'tr'; } catch (e) { return 'tr'; } }
  function locale() { return { tr: 'tr-TR', en: 'en-GB', de: 'de-DE' }[lang()]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } return v; }
  function endpoint() { var c = global.WW_CONFIG || {}; return global.SUPABASE_URL || c.SUPABASE_URL || FALLBACK_URL; }
  function anonKey() { var c = global.WW_CONFIG || {}; return global.SUPABASE_ANON_KEY || c.SUPABASE_ANON_KEY || ''; }
  function session() {
    if (!global.sb || !global.sb.auth) return Promise.resolve(null);
    return global.sb.auth.getSession().then(function (r) { return r && r.data && r.data.session ? r.data.session : null; }, function () { return null; });
  }
  function coach() { return global.WwAiCoach && typeof global.WwAiCoach.ask === 'function' ? global.WwAiCoach : null; }
  // "Kai'ye sor": the selected coach's name. The Turkish dative suffix depends on the name, so each coach has its own key
  // ("{coach}'ye sor"); "Koça sor" without a coach name (same rule as calendar.js calAskCoachLabel)
  function askLabel() {
    var c = coach(), id = null, name = null;
    try { id = c && c.coachId && c.coachId(); name = c && c.coachName && c.coachName(); } catch (e) { /* no coach panel */ }
    if (!id || !name) return _t('econ.ask', 'Koça sor');
    return _t('econ.ask_coach.' + id, _t('econ.ask_named', '{coach} sor', { coach: name }), { coach: name });
  }

  // ---------------------------------------------------------------- pure (tested)
  // alerts: up to ALERTS_MAX lead times (e.g. 60 + 5 minutes), largest first; minutes = the largest (older code and the
  // badge's "soon" state read it). star / mute: release kinds (kindKey: "USD|Non-Farm Employment Change"): a starred
  // kind always passes the filters, a muted one never does (list, badge, alerts). hoursOnly: alert only for news inside
  // the member's trading hours (active_hours from the server).
  function cleanMarks(a) {
    return Array.isArray(a) ? a.filter(function (x, i) { return typeof x === 'string' && x.length <= 180 && /^[A-Z]{3}\|./.test(x) && a.indexOf(x) === i; }).slice(0, MARKS_MAX) : [];
  }
  function cleanPrefs(p) {
    p = p && typeof p === 'object' ? p : {};
    var alerts = (Array.isArray(p.alerts) ? p.alerts : [p.minutes]).map(Number)
      .filter(function (m, i, a) { return MINUTES.indexOf(m) >= 0 && a.indexOf(m) === i; }).sort(function (a, b) { return b - a; }).slice(0, ALERTS_MAX);
    if (!alerts.length) alerts = [15];
    return {
      impact: p.impact === 'medium' || p.impact === 'all' ? p.impact : 'high',
      pairs: Array.isArray(p.pairs) ? p.pairs.filter(function (x) { return typeof x === 'string' && /^[A-Z0-9/]{2,12}$/.test(x); }).slice(0, 20) : null,
      alert: p.alert !== false,
      minutes: alerts[0],
      alerts: alerts,
      desktop: p.desktop === true,
      hoursOnly: p.hoursOnly === true,
      star: cleanMarks(p.star),
      mute: cleanMarks(p.mute),
      push: p.push === true,
      brief: p.brief === true,
      // display (settings > Display): forecast / previous on the rows, the pairs an event moves on each row, the week strip
      showVals: p.showVals !== false,
      showHits: p.showHits === true,
      showWeek: p.showWeek !== false,
      ts: typeof p.ts === 'number' && isFinite(p.ts) ? p.ts : 0,
    };
  }
  function kindKey(e) { return e.currency + '|' + e.title; }
  // a lead time chip clicked: add / remove it (at least one stays, at most ALERTS_MAX: the largest one goes)
  function toggleAlertMinute(prefs, m) {
    var cur = prefs.alerts.slice(), i = cur.indexOf(m);
    if (i >= 0) { if (cur.length > 1) cur.splice(i, 1); }
    else { cur.push(m); if (cur.length > ALERTS_MAX) cur.shift(); }
    return cur.sort(function (a, b) { return b - a; });
  }
  function toggleMark(list, key) {
    var cur = list.slice(), i = cur.indexOf(key);
    if (i >= 0) cur.splice(i, 1); else cur.unshift(key);
    return cur.slice(0, MARKS_MAX);
  }
  // outside the member's trading hours (hours: 24 numbers, UTC, from the server; null = unknown -> never)
  function offHours(e, hours) {
    if (!hours || hours.length !== 24 || e.impact === 'holiday') return false;
    return !hours[new Date(Date.parse(e.event_at)).getUTCHours()];
  }
  // the pairs the filter uses: null = the member's pairs; [] = every pair (no pair filter)
  function activePairs(prefs, mine, catalog) {
    if (prefs.pairs === null) return mine.slice();
    var all = mine.concat(catalog);
    return prefs.pairs.map(function (l) { for (var i = 0; i < all.length; i++) if (all[i].label === l) return all[i]; return null; }).filter(Boolean);
  }
  function sourcesOf(e) {
    var k = e && e.impacts && typeof e.impacts === 'object' ? Object.keys(e.impacts).filter(function (x) { return SOURCE_NAMES[x]; }) : [];
    return k.length ? k : ['ff'];
  }
  function moves(p, e) {
    var src = sourcesOf(e), own = MARKET_SOURCE[p.market] || 'ff';
    if (src.indexOf('ff') < 0 && src.indexOf(own) < 0) return false;     // another market's news
    if (e.currency === 'ALL') return true;                               // global news of a market it is in
    return p.currencies.indexOf(e.currency) >= 0;
  }
  function affects(pairs, e) { return pairs.filter(function (p) { return moves(p, e); }).map(function (p) { return p.label; }); }
  // the market of news that is not on Forex Factory (for the row's tag); null for Forex Factory news
  function marketOf(e) {
    var src = sourcesOf(e);
    if (src.indexOf('ff') >= 0) return null;
    for (var m in MARKET_SOURCE) if (MARKET_SOURCE[m] === src[0]) return m;
    return null;
  }
  function passes(e, prefs, pairs) {
    if (prefs.mute && prefs.mute.length && prefs.mute.indexOf(kindKey(e)) >= 0) return false;
    if (prefs.star && prefs.star.length && prefs.star.indexOf(kindKey(e)) >= 0) return true;
    var min = prefs.impact === 'high' ? 3 : prefs.impact === 'medium' ? 2 : 0;
    if ((IMPACT_RANK[e.impact] || 0) < min) return false;
    return !pairs.length || affects(pairs, e).length > 0;
  }
  // a pair chip clicked: from "my pairs" the picked list starts as my pairs; nothing left = all
  function togglePair(prefs, mine, label) {
    var cur = prefs.pairs === null ? mine.map(function (p) { return p.label; }) : prefs.pairs.slice();
    var i = cur.indexOf(label);
    if (i >= 0) cur.splice(i, 1); else cur.push(label);
    return cur;
  }
  // the badge's event: the first one that passes, from NOW_WINDOW_MS ago on; events at the same time come together
  function nextGroup(events, prefs, pairs, now) {
    var list = events.filter(function (e) { return passes(e, prefs, pairs) && Date.parse(e.event_at) > now - NOW_WINDOW_MS; })
      .sort(function (a, b) { return Date.parse(a.event_at) - Date.parse(b.event_at) || (IMPACT_RANK[b.impact] - IMPACT_RANK[a.impact]); });
    if (!list.length) return null;
    var t = list[0].event_at;
    return { at: Date.parse(t), events: list.filter(function (e) { return e.event_at === t; }) };
  }
  // "2g 4s" / "3s 12dk" / "42 dk" / "09:41" (under 10 minutes) / null = now
  function countdown(ms) {
    if (ms <= 0) return null;
    var s = Math.ceil(ms / 1000), m = Math.ceil(ms / 60000);
    if (ms < 10 * 60e3) { var mm = Math.floor(s / 60), ss = s % 60; return (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss; }
    if (m < 60) return _t('econ.min', '{n} dk', { n: m });
    var h = Math.floor(m / 60), d = Math.floor(h / 24);
    if (d >= 1) return _t('econ.dh', '{d}g {h}s', { d: d, h: h % 24 });
    return _t('econ.hm', '{h}s {m}dk', { h: h, m: m % 60 });
  }
  // the list order: events still to come first (oldest first; "now" for NOW_WINDOW_MS after the time), then the released
  // ones, the most recent first. An event moves from the top part to the bottom one as its time passes.
  function splitByRelease(list, now) {
    var up = [], done = [];
    list.forEach(function (e) { (Date.parse(e.event_at) > now - NOW_WINDOW_MS ? up : done).push(e); });
    var t = function (e) { return Date.parse(e.event_at); };
    up.sort(function (a, b) { return t(a) - t(b) || (IMPACT_RANK[b.impact] - IMPACT_RANK[a.impact]); });
    done.sort(function (a, b) { return t(b) - t(a) || (IMPACT_RANK[b.impact] - IMPACT_RANK[a.impact]); });
    return { upcoming: up, released: done };
  }
  // groups due for an alert now. Each lead time alerts once: the smallest lead time the event is already inside of
  // (opened 3 minutes before with 60 + 5: only the 5-minute alert). Claimed keys: "<id>@<minutes>"; a bare "<id>" (the
  // single-alert version) counts as every lead time. g.mins = that lead time. hours + prefs.hoursOnly: skip news outside
  // the member's trading hours.
  function alertKey(id, m) { return id + '@' + m; }
  function dueAlerts(events, prefs, pairs, now, alerted, hours) {
    if (!prefs.alert) return [];
    var groups = {}, leads = (prefs.alerts || [prefs.minutes]).slice().sort(function (a, b) { return a - b; });
    events.forEach(function (e) {
      if (!passes(e, prefs, pairs) || (prefs.hoursOnly && offHours(e, hours))) return;
      var t = Date.parse(e.event_at);
      if (t <= now || alerted[e.id]) return;
      var m = null;
      for (var i = 0; i < leads.length; i++) if (t - now <= leads[i] * 60e3) { m = leads[i]; break; }
      if (m == null || alerted[alertKey(e.id, m)]) return;
      var k = e.event_at + '|' + m;
      (groups[k] = groups[k] || { at: t, mins: m, events: [] }).events.push(e);
    });
    return Object.keys(groups).sort().map(function (k) { return groups[k]; });
  }
  // the keys a delivered alert claims: its lead time and every larger one (they are past)
  function claimKeys(g, prefs) {
    var out = [];
    g.events.forEach(function (e) { (prefs.alerts || [prefs.minutes]).forEach(function (m) { if (m >= g.mins) out.push(alertKey(e.id, m)); }); });
    return out;
  }
  // the panel's week strip: high-impact releases still to come in the list, the busiest day of them
  function weekSummary(list, now, dayOf) {
    var up = list.filter(function (e) { return e.impact === 'high' && Date.parse(e.event_at) > now - NOW_WINDOW_MS; });
    var days = {}, best = null;
    up.forEach(function (e) { var d = dayOf(Date.parse(e.event_at)); days[d] = (days[d] || 0) + 1; if (!best || days[d] > days[best] || (days[d] === days[best] && d < best)) best = d; });
    return { high: up.length, busiest: best && days[best] > 1 ? { day: best, n: days[best] } : null };
  }
  // consecutive events at the same time -> groups (the list collapses a group of 2+ behind its top event)
  function sameTimeGroups(list) {
    var out = [];
    list.forEach(function (e) { var g = out[out.length - 1]; if (g && g[0].event_at === e.event_at) g.push(e); else out.push([e]); });
    return out;
  }
  // the member's history for an event: the same release kind when it has NEWS_MIN_N+ trades, else its currency's high
  // impact news; null when neither has enough (never quote a thin number)
  function historyFor(e, perf) {
    if (!perf || e.impact === 'holiday') return null;
    var k = perf.by_kind && perf.by_kind[kindKey(e)];
    if (k && k.n >= NEWS_MIN_N) return { scope: 'kind', b: k };
    var c = perf.by_currency && perf.by_currency[e.currency];
    if (c && c.n >= NEWS_MIN_N) return { scope: 'ccy', b: c };
    return null;
  }
  // the source site's calendar page of the event's day (the sites show New York days): Forex Factory when it lists it
  function sourceDay(e) {
    var src = sourcesOf(e), k = src.indexOf('ff') >= 0 ? 'ff' : src[0], ms = Date.parse(e.event_at), y, m, d;
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(ms));
      parts.forEach(function (p) { if (p.type === 'year') y = +p.value; if (p.type === 'month') m = +p.value; if (p.type === 'day') d = +p.value; });
    } catch (x) { /* no Intl time zones */ }
    if (!y || !m || !d) { var u = new Date(ms - 5 * 3600e3); y = u.getUTCFullYear(); m = u.getUTCMonth() + 1; d = u.getUTCDate(); }
    return { site: SOURCE_NAMES[k], url: SOURCE_SITES[k] + '/calendar?day=' + MONTHS_EN[m - 1] + d + '.' + y };
  }
  function groupTop(g) { return g.events.slice().sort(function (a, b) { return IMPACT_RANK[b.impact] - IMPACT_RANK[a.impact]; })[0]; }
  function groupMore(g) { return g.events.length > 1 ? _t('econ.more', '+{n}', { n: g.events.length - 1 }) : ''; }
  function ccyText(c) { return c === 'ALL' ? _t('econ.global', 'Küresel') : c; }
  function groupTitle(g) { var top = groupTop(g), more = groupMore(g); return ccyText(top.currency) + ' ' + top.title + (more ? ' ' + more : ''); }
  // the pairs a group moves (the event's own currency, any event of the group), for the badge and the alerts
  function groupPairs(g, pairs) {
    var out = [];
    g.events.forEach(function (e) { affects(pairs, e).forEach(function (l) { if (out.indexOf(l) < 0) out.push(l); }); });
    return out;
  }

  // ---------------------------------------------------------------- state
  var S = { events: [], mine: [], catalog: [], coversUntil: null, fetchedAt: 0, loading: false, error: false, open: false, fails: 0, retryAt: 0,
    prefs: cleanPrefs(store(PREF_KEY)), timer: null, tickSig: '', listScroll: null, openId: null,
    hours: null, propMin: 0, perf: null, perfAt: 0, perfTried: 0, perfP: null, expanded: {}, showMuted: false };
  function savePrefs() { S.prefs = cleanPrefs(S.prefs); S.prefs.ts = Date.now(); store(PREF_KEY, S.prefs); changed(); syncRemote(); }

  // ---------------------------------------------------------------- settings on the account (user_profiles.econ_prefs)
  // Migration 202611290001: the same settings on every device, and what econ-push needs to send alerts with the app
  // closed (the member's pair labels, trading hours, time zone, language). Newer side wins (ts). Without the column
  // (older database) the settings stay in this browser only.
  var remote = { uid: null, loaded: false, timer: null, sig: '', off: false };
  function remoteBody() {
    return Object.assign({}, S.prefs, { v: 1, tz: tz() || 'UTC', lang: lang(), mine: S.mine.map(function (p) { return p.label; }).slice(0, 8), hours: S.hours });
  }
  function loadRemote() {
    if (remote.loaded || remote.off || !global.sb || typeof global.sb.from !== 'function') return Promise.resolve();
    return session().then(function (s) {
      if (!s || !s.user) return;
      remote.uid = s.user.id;
      return global.sb.from('user_profiles').select('econ_prefs').eq('id', s.user.id).maybeSingle().then(function (r) {
        if (r.error) { remote.off = true; return; }                        // no column yet: this browser only
        remote.loaded = true;
        var rp = r.data && r.data.econ_prefs;
        if (rp && typeof rp === 'object' && (+rp.ts || 0) > (S.prefs.ts || 0)) {
          S.prefs = cleanPrefs(rp); store(PREF_KEY, S.prefs); S.tickSig = ''; render(); changed();
        } else if (S.prefs.ts && (!rp || (+rp.ts || 0) < S.prefs.ts)) syncRemote();
      });
    }).catch(function () { /* offline: retry on the next start */ });
  }
  function syncRemote(now) {
    if (remote.off || !remote.uid || !remote.loaded) return;
    clearTimeout(remote.timer);
    remote.timer = setTimeout(function () {
      var body = remoteBody(), sig = JSON.stringify(body);
      if (sig === remote.sig) return;
      remote.sig = sig;
      global.sb.from('user_profiles').update({ econ_prefs: body }).eq('id', remote.uid).then(function (r) { if (r && r.error) remote.sig = ''; }, function () { remote.sig = ''; });
    }, now ? 0 : 1500);
  }
  // with push on, econ-push reads the pairs and hours from the account: keep them current when the calendar reloads
  function syncDerived() {
    if (!S.prefs.push || !remote.loaded) return;
    var cur = JSON.stringify([S.mine.map(function (p) { return p.label; }).slice(0, 8), S.hours, tz(), lang()]);
    if (cur !== remote.derived) { remote.derived = cur; syncRemote(); }
  }

  // ---------------------------------------------------------------- Web Push on this device (econ-push Edge Function)
  // "Uygulama kapalıyken de bildir": the browser's PushSubscription goes to econ-push; the cron job sends the alerts
  // (_shared/econ-push.ts, the same rules as here). state: unknown (not checked yet), on / off (this device), na (not
  // possible here: no Push API, e.g. iPhone Safari outside the home-screen app, or econ-push not deployed).
  var PUSH = { state: 'unknown', busy: false, checked: false, key: null };
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in global && 'Notification' in global; }
  function pushFn(action, extra) {
    return session().then(function (s) {
      if (!s) throw new Error('auth');
      return fetch(endpoint() + '/functions/v1/econ-push', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token, apikey: anonKey() },
        body: JSON.stringify(Object.assign({ action: action }, extra || {})) });
    }).then(function (r) {
      if (r.status === 404) throw new Error('missing');
      return r.json().then(function (j) { if (!r.ok || !j || !j.ok) throw new Error((j && j.code) || 'http'); return j; });
    });
  }
  function b64urlToBytes(str) {
    var b = String(str || '').replace(/-/g, '+').replace(/_/g, '/'), bin = atob(b + '==='.slice((b.length + 3) % 4)), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function currentSub() {
    return navigator.serviceWorker.getRegistration('/').then(function (reg) { return reg ? reg.pushManager.getSubscription() : null; });
  }
  function checkPush() {
    if (PUSH.checked) return;
    PUSH.checked = true;
    if (!pushSupported()) { PUSH.state = 'na'; return; }
    currentSub().then(function (sub) {
      return pushFn('config', { endpoint: sub ? sub.endpoint : '' }).then(function (c) {
        PUSH.key = c.publicKey || null;
        PUSH.state = !c.configured || !c.publicKey ? 'na' : (sub && c.thisDevice ? 'on' : 'off');
      });
    }).catch(function () { PUSH.state = 'na'; }).then(function () { if (S.open) renderPanel(); });
  }
  function enablePush() {
    if (PUSH.busy || !PUSH.key) return;
    PUSH.busy = true; renderPanel();
    Promise.resolve(global.Notification.permission === 'granted' ? 'granted' : global.Notification.requestPermission()).then(function (perm) {
      if (perm !== 'granted') throw new Error(perm === 'denied' ? 'denied' : 'dismissed');
      return navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; });
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64urlToBytes(PUSH.key) });
      });
    }).then(function (sub) { return pushFn('subscribe', { subscription: sub.toJSON() }); })
      .then(function () { PUSH.state = 'on'; S.prefs.push = true; savePrefs(); syncRemote(true); toast(_t('econ.push_on', 'Haber uyarıları bu cihaza, uygulama kapalıyken de gelecek.'), 'success'); })
      .catch(function (e) { toast(e && e.message === 'denied' ? _t('econ.push_denied', 'Bildirim izni tarayıcıda engelli. Site ayarlarından izin verebilirsin.') : _t('econ.push_failed', 'Bildirim açılamadı. Biraz sonra tekrar dene.'), 'error'); })
      .then(function () { PUSH.busy = false; renderPanel(); });
  }
  function disablePush() {
    if (PUSH.busy) return;
    PUSH.busy = true; renderPanel();
    currentSub().then(function (sub) {
      if (!sub) return null;
      return pushFn('unsubscribe', { endpoint: sub.endpoint }).catch(function () { return null; }).then(function () { return sub.unsubscribe(); });
    }).then(function () { return pushFn('config', {}).catch(function () { return { devices: 0 }; }); })
      .then(function (c) { PUSH.state = 'off'; if (!c || !c.devices) { S.prefs.push = false; savePrefs(); } })
      .catch(function () { /* keep the state */ })
      .then(function () { PUSH.busy = false; renderPanel(); });
  }
  function toast(msg, kind) { try { if (typeof global.showToast === 'function') global.showToast(msg, kind || 'info'); } catch (e) { /* no toast here */ } }
  function pairs() { return activePairs(S.prefs, S.mine, S.catalog); }
  // pairs shown under each event: the active filter, else the member's own
  function shownPairs() { var p = pairs(); return p.length ? p : S.mine; }
  function cleanPairs(list) {
    return (Array.isArray(list) ? list : []).filter(function (p) { return p && typeof p.label === 'string' && Array.isArray(p.currencies); })
      .map(function (p) { return { label: p.label, currencies: p.currencies.filter(function (c) { return /^[A-Z]{3}$/.test(c); }), market: MARKET_SOURCE[p.market] ? p.market : 'fx' }; });
  }
  function apply(d) {
    S.events = Array.isArray(d.events) ? d.events : [];
    S.mine = cleanPairs(d.pairs); S.catalog = cleanPairs(d.catalog);
    S.coversUntil = d.covers_until || null; S.error = false;
    S.hours = Array.isArray(d.active_hours) && d.active_hours.length === 24 ? d.active_hours.map(function (v) { return v ? 1 : 0; }) : null;
    S.propMin = Math.max(0, Math.min(30, Math.round(+d.prop_news_minutes) || 0));       // strictest prop news rule, minutes
  }

  // ---------------------------------------------------------------- news performance (econ-calendar { perf: true })
  // How the member's trades did around high-impact news: by release kind and currency, and the ids of the news trades
  // (tags on the trades list and the calendar). Asked when the panel opens or a page asks for tags; 10 minutes cache.
  function applyPerf(p, at) {
    S.perf = p && typeof p === 'object' && p.news ? p : null; S.perfAt = at;
    try { global.dispatchEvent(new CustomEvent('ww:econ-perf')); } catch (e) { /* old browsers */ }
  }
  function loadPerf(force) {
    if (S.perfP) return S.perfP;
    if (!force && S.perf && Date.now() - S.perfAt < PERF_MS) return Promise.resolve(S.perf);
    var c = store(PERF_KEY);
    if (!force && c && c.perf && Date.now() - c.at < PERF_MS) { applyPerf(c.perf, c.at); return Promise.resolve(S.perf); }
    S.perfTried = Date.now();                                          // a failed try waits PERF_MS (no render loop)
    S.perfP = session().then(function (s) {
      if (!s) return null;
      return fetch(endpoint() + '/functions/v1/econ-calendar', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token, apikey: anonKey() }, body: '{"perf":true}' })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) {
          if (!j || !j.ok || !j.perf) return S.perf;
          var at = Date.now();
          store(PERF_KEY, { at: at, perf: j.perf });
          applyPerf(j.perf, at);
          if (S.open) renderPanel();
          return S.perf;
        });
    }).catch(function () { return S.perf; }).then(function (p) { S.perfP = null; return p; });
    return S.perfP;
  }
  function money(v) {
    var n = Number(v) || 0;
    try { if (typeof global.formatCurrency === 'function') return global.formatCurrency(n); } catch (e) { /* fallback */ }
    return (n < 0 ? '-' : '+') + '$' + Math.abs(n).toFixed(2);
  }
  // "5 işlem · 1K/4Z · -$310"
  function bucketText(b) {
    return _t('econ.h_bucket', '{n} işlem · {w}K/{l}Z · {pnl}', { n: b.n, w: b.wins, l: b.losses, pnl: money(b.pnl) });
  }

  // After a failed load the automatic refreshes (tick, tab back in view) wait: 30 s, 1, 2, 4... up to 15 minutes. Without it a
  // failing econ-calendar function was called again on every 1 s tick by every open tab (2026-12-02).
  function failed() {
    S.loading = false; S.error = !S.events.length;
    S.fails++; S.retryAt = Date.now() + Math.min(REFRESH_MS, 30e3 * Math.pow(2, S.fails - 1));
    render();
  }
  function autoLoadDue(maxAge) { return Date.now() - S.fetchedAt > maxAge && Date.now() >= S.retryAt; }
  function load(force) {
    if (S.loading) return Promise.resolve();
    var cached = store(CACHE_KEY);
    if (!force && cached && Date.now() - cached.at < CACHE_MS && Array.isArray(cached.events)) {
      apply(cached); S.fetchedAt = cached.at; render(); return Promise.resolve();
    }
    S.loading = true;
    return session().then(function (s) {
      if (!s) { S.loading = false; return; }
      return fetch(endpoint() + '/functions/v1/econ-calendar', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token, apikey: anonKey() }, body: '{}' })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) {
          if (!j || !j.ok || !Array.isArray(j.events)) { failed(); return; }
          S.loading = false; S.fails = 0; S.retryAt = 0;
          apply(j); S.fetchedAt = Date.now();
          store(CACHE_KEY, { at: S.fetchedAt, events: j.events, covers_until: S.coversUntil, pairs: j.pairs || [], catalog: j.catalog || [], active_hours: j.active_hours || null, prop_news_minutes: j.prop_news_minutes || 0 });
          S.tickSig = ''; render(); changed(); syncDerived();
        });
    }).catch(failed);
  }

  // ---------------------------------------------------------------- badge
  function host() { return document.getElementById('nav-econ'); }
  function mount() {
    var h = host();
    if (!h || h.getAttribute('data-econ') === '1') return !!h;
    h.setAttribute('data-econ', '1');
    h.innerHTML = '<button type="button" class="econ-btn" id="econ-btn" aria-haspopup="dialog" aria-expanded="false"></button>' +
      '<div class="econ-panel" id="econ-panel" role="dialog"></div><div class="econ-alerts" id="econ-alerts" aria-live="polite"></div>';
    h.querySelector('#econ-btn').addEventListener('click', function (ev) { ev.stopPropagation(); toggle(); });
    // phones: start loading the bottom-sheet island before the click lands
    h.querySelector('#econ-btn').addEventListener('pointerdown', function () { if (!global.wwSheet && sheetWanted()) requestSheet(); }, { passive: true });
    h.querySelector('#econ-panel').addEventListener('click', onPanelClick);
    h.querySelector('#econ-panel').addEventListener('change', onPanelChange);
    h.querySelector('#econ-panel').addEventListener('keydown', function (ev) {
      var r = ev.target.closest && ev.target.closest('.econ-row[data-act="detail"]');
      if (r && ev.target === r && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); r.click(); }
    });
    return true;
  }
  function renderBadge() {
    var b = document.getElementById('econ-btn');
    if (!b) return;
    var now = Date.now(), ps = pairs(), g = nextGroup(S.events, S.prefs, ps, now);
    var sig, html, cls = 'econ-btn';
    if (!g) {
      sig = 'none|' + lang() + '|' + S.events.length;
      html = '<span class="econ-ico" aria-hidden="true"></span><span class="econ-txt econ-quiet">' + esc(_t('econ.title', 'Haberler')) + '</span>';
      b.title = S.events.length ? _t('econ.none_left', 'Bu hafta filtrene uyan haber kalmadı.') : _t('econ.title_long', 'Ekonomik takvim');
    } else {
      var cd = countdown(g.at - now), top = groupTop(g), more = groupMore(g), gp = groupPairs(g, shownPairs());
      cls += ' imp-' + top.impact + (cd ? '' : ' is-now') + (g.at - now < S.prefs.minutes * 60e3 ? ' is-soon' : '');
      sig = g.at + '|' + cd + '|' + lang() + '|' + cls + '|' + gp.join(',');
      html = '<span class="econ-dot" aria-hidden="true"></span>' +
        (gp.length ? '<span class="econ-pair">' + esc(gp[0]) + '</span>' : '') +
        '<span class="econ-name">' + esc(ccyText(top.currency) + ' ' + top.title) + '</span>' +
        (more ? '<span class="econ-more">' + esc(more) + '</span>' : '') +
        '<span class="econ-sep" aria-hidden="true">·</span><span class="econ-cd">' + esc(cd || _t('econ.now', 'ŞİMDİ')) + '</span>';
      b.title = groupTitle(g) + (gp.length ? ' · ' + gp.join(', ') : '') + ' — ' + fmtTime(g.at) + (cd ? ' (' + cd + ')' : '');
    }
    if (sig === S.tickSig) return;
    S.tickSig = sig;
    b.className = cls;
    b.innerHTML = html;
    b.setAttribute('aria-label', b.title);
  }

  // ---------------------------------------------------------------- panel
  // times and days in the app's time zone setting (time-settings.js WwTime), like the trades; the device zone without it
  function tz() {
    try { if (global.WwTime && typeof global.WwTime.getTz === 'function') { var z = global.WwTime.getTz(); if (z) return z; } } catch (e) { /* device */ }
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
  }
  function fmtTime(ms) {
    var o = { hour: '2-digit', minute: '2-digit' }, z = tz();
    try { if (z) o.timeZone = z; return new Date(ms).toLocaleTimeString(locale(), o); } catch (e) { return new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }); }
  }
  function dayKey(ms) {
    try { if (global.WwTime && typeof global.WwTime.keyOfInstant === 'function') return global.WwTime.keyOfInstant(ms); } catch (e) { /* device */ }
    var d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function dayLabel(ms, now) {
    var k = dayKey(ms);
    if (k === dayKey(now)) return _t('econ.today', 'Bugün');
    if (k === dayKey(now + 86400e3)) return _t('econ.tomorrow', 'Yarın');
    if (k === dayKey(now - 86400e3)) return _t('econ.yesterday', 'Dün');
    var o = { weekday: 'long', day: 'numeric', month: 'long' }, z = tz();
    try { if (z) o.timeZone = z; return new Date(ms).toLocaleDateString(locale(), o); } catch (e) { return new Date(ms).toLocaleDateString(locale()); }
  }

  // ---------------------------------------------------------------- detail (a clicked news row opens it below the row)
  // Navbar panel and the trading calendar's day modal use the same html (WWEcon.detail). The exports have no description
  // or actual: the detail shows the time and status, each site's impact, forecast / previous, what the indicator is and
  // how to read it (econ-info.js glossary), the member's pairs it moves and a link to the source site's day.
  // opts.ask (navbar panel): an "ask the coach" button next to the link (not for holidays, not without the coach).
  var infoP = null, infoFailed = false;
  function info() { return global.WWEconInfo && typeof global.WWEconInfo.explain === 'function' ? global.WWEconInfo : null; }
  function loadInfo() {
    if (info()) return Promise.resolve(true);
    if (infoP) return infoP;
    infoP = new Promise(function (res) {
      var sc = document.createElement('script');
      sc.src = INFO_URL; sc.async = true;
      sc.onload = function () { res(!!info()); };
      sc.onerror = function () { res(false); };
      document.head.appendChild(sc);
    }).then(function (ok) {
      infoFailed = !ok;                                                // the detail then says "no description" (no retry loop)
      render(); changed();                                             // open details get their texts (panel, calendar page)
      return ok;
    });
    return infoP;
  }
  function detailHtml(e, opts) {
    var now = Date.now(), t = Date.parse(e.event_at), I = info(), ex = I ? I.explain(e, lang()) : null, link = sourceDay(e), hit = affects(shownPairs(), e);
    if (!I && !infoFailed) loadInfo();
    var cd = countdown(t - now);
    var status = t > now ? _t('econ.d_in', '{t} sonra', { t: cd }) : t > now - NOW_WINDOW_MS ? _t('econ.now', 'ŞİMDİ') : _t('econ.d_released', 'Açıklandı');
    var imps = e.impacts && typeof e.impacts === 'object' ? e.impacts : { ff: e.impact };
    var h = '<div class="econ-detail imp-' + esc(e.impact) + '">';
    h += '<div class="econ-d-head"><span class="econ-d-when">' + esc(dayLabel(t, now) + (e.impact === 'holiday' ? '' : ' · ' + fmtTime(t))) + '</span>' +
      '<span class="econ-d-status' + (t > now ? '' : ' done') + '">' + esc(status) + '</span></div>';
    h += '<div class="econ-d-imps">' + sourcesOf(e).map(function (k) {
      var imp = IMPACT_RANK[imps[k]] != null ? imps[k] : e.impact;
      return '<span class="econ-d-imp imp-' + esc(imp) + '"><span class="econ-dot" aria-hidden="true"></span>' + esc(SOURCE_NAMES[k] + ': ' + _t('econ.impact_' + imp, IMPACT_FALLBACK[imp] || imp)) + '</span>';
    }).join('') + '</div>';
    h += '<p class="econ-d-note">' + esc(_t('econ.d_imp_' + e.impact, '')) + '</p>';
    if (e.forecast || e.previous) {
      var stat = function (label, v, empty) { return '<div class="econ-d-stat"><span>' + esc(label) + '</span><b' + (v ? '' : ' class="none"') + '>' + esc(v || empty) + '</b></div>'; };
      h += '<div class="econ-d-stats">' + stat(_t('econ.d_forecast', 'Beklenti'), e.forecast, '—') + stat(_t('econ.d_previous', 'Önceki'), e.previous, '—') +
        stat(_t('econ.d_actual', 'Sonuç'), null, _t('econ.d_actual_none', 'Bu takvimde yok')) + '</div>';
    }
    if (ex) {
      h += '<div class="econ-d-sec"><b>' + esc(_t('econ.d_what', 'Bu haber nedir?')) + '</b><p>' + esc(ex.what) + '</p></div>';
      if (ex.read) h += '<div class="econ-d-sec"><b>' + esc(_t('econ.d_read', 'Nasıl okunur?')) + '</b><p>' + esc(ex.read) + '</p></div>';
    } else {
      h += '<p class="econ-d-note">' + esc(I || infoFailed ? _t('econ.d_no_info', 'Bu gösterge için hazır bir açıklama yok.') : _t('econ.loading', 'Yükleniyor…')) + '</p>';
    }
    if (S.propMin && e.impact === 'high' && hit.length) {
      h += '<p class="econ-d-prop">' + esc(_t('econ.d_prop', 'Prop kuralı: {from}–{to} arası işlem yok', { from: fmtTime(t - S.propMin * 60e3), to: fmtTime(t + S.propMin * 60e3) })) + '</p>';
    }
    if (hit.length) h += '<div class="econ-d-pairs"><span>' + esc(_t('econ.d_pairs', 'Etkileyebileceği pariteler')) + '</span>' + hit.map(function (l) { return '<b>' + esc(l) + '</b>'; }).join('') + '</div>';
    // the member's own trades around this kind of news (news performance); asked on the first detail
    if (e.impact !== 'holiday') {
      if (!S.perf && !S.perfP && Date.now() - S.perfTried > PERF_MS) loadPerf(false).then(function (p) { if (p) { render(); changed(); } });
      var hist = historyFor(e, S.perf);
      if (hist) {
        var b = hist.b, bad = b.pnl < 0;
        h += '<div class="econ-d-hist' + (bad ? ' neg' : ' pos') + '"><b>' + esc(_t('econ.h_title', 'Senin geçmişin')) + '</b><p>' +
          esc(hist.scope === 'kind'
            ? _t('econ.h_kind', 'Bu haberin son {e} açıklamasında: {txt}', { e: b.events || 1, txt: bucketText(b) })
            : _t('econ.h_ccy', 'Yüksek etkili {ccy} haberlerinde: {txt}', { ccy: ccyText(e.currency), txt: bucketText(b) })) +
          '</p><small>' + esc(_t('econ.h_rule', 'Haberden 15 dk önce ile 30 dk sonra arasında kapanan ya da açık olan işlemlerin. Saati olmayan işlemler sayılmaz.')) + '</small></div>';
      }
    }
    h += '<div class="econ-d-foot"><a class="econ-d-link" href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">' + esc(_t('econ.d_open', '{site} sayfasında aç', { site: link.site })) + ' ↗</a>';
    if (opts && opts.marks && e.impact !== 'holiday') {
      var k = kindKey(e), starred = S.prefs.star.indexOf(k) >= 0, muted = S.prefs.mute.indexOf(k) >= 0;
      h += '<span class="econ-d-marks"><button type="button" class="econ-mark' + (starred ? ' on' : '') + '" data-act="star" data-v="' + esc(e.id) + '" aria-pressed="' + starred + '" title="' + esc(_t('econ.star_tip', 'Bu haber her hafta, filtrelerden bağımsız gösterilir ve uyarılır')) + '">' +
        SVG_STAR + '<span>' + esc(starred ? _t('econ.starred', 'Takipte') : _t('econ.star', 'Takip et')) + '</span></button>' +
        '<button type="button" class="econ-mark' + (muted ? ' on' : '') + '" data-act="mute" data-v="' + esc(e.id) + '" aria-pressed="' + muted + '" title="' + esc(_t('econ.mute_tip', 'Bu haber listede, rozette ve uyarılarda gösterilmez')) + '">' +
        SVG_MUTE + '<span>' + esc(muted ? _t('econ.muted', 'Sessizde') : _t('econ.mute', 'Sessize al')) + '</span></button></span>';
    }
    if (opts && opts.ask && e.impact !== 'holiday' && coach()) {
      h += '<button type="button" class="econ-ask econ-d-ask" data-act="ask" data-v="' + esc(e.id) + '" title="' + esc(eventQuestion(e)) + '">' + SVG_SPARK + '<span>' + esc(askLabel()) + '</span></button>';
    }
    return h + '</div></div>';
  }
  function toggleDetail(id) { S.openId = S.openId === id ? null : id; }
  // scroll an opened detail into view, but never push its row under the sticky day header (`top`): the row stays clickable
  function reveal(scroller, row, top) {
    var det = row && row.nextElementSibling;
    if (!scroller || !det || !det.classList.contains('econ-detail')) return;
    var sr = scroller.getBoundingClientRect(), over = det.getBoundingClientRect().bottom - sr.bottom + 8;
    if (over <= 0) return;
    var room = row.getBoundingClientRect().top - sr.top - (top || 0) - 4;
    if (room > 0) scroller.scrollTop += Math.min(over, room);
  }

  function renderPanel() {
    var p = document.getElementById('econ-panel');
    if (!p || !S.open) return;
    var now = Date.now(), pr = S.prefs, ps = pairs(), shown = shownPairs(), ask = !!coach();
    var today = dayKey(now);
    var week = S.events.filter(function (e) { return dayKey(Date.parse(e.event_at)) >= today; });
    // "show muted" (this panel only): the list as if nothing were muted; muted rows are marked
    var lp = S.showMuted ? Object.assign({}, pr, { mute: [] }) : pr;
    var list = week.filter(function (e) { return passes(e, lp, ps); });
    var mutedN = pr.mute.length ? week.filter(function (e) { return pr.mute.indexOf(kindKey(e)) >= 0; }).length : 0;
    var next = nextGroup(S.events, pr, ps, now);
    var countFor = function (imp) { var x = cleanPrefs(pr); x.impact = imp; return week.filter(function (e) { return passes(e, x, ps) && Date.parse(e.event_at) > now - NOW_WINDOW_MS; }).length; };
    if (!S.perf && !S.perfP && Date.now() - S.perfTried > PERF_MS) loadPerf(false);

    var setTxt = _t('econ.settings', 'Ayarlar');
    var h = '<div class="econ-panel-header"><div class="econ-title-wrap"><h3>' + esc(_t('econ.title_long', 'Ekonomik takvim')) + '</h3></div><div class="econ-head-actions">' +
      (ask && !S.settings ? '<button type="button" class="econ-ask econ-ask-week" data-act="ask-week" title="' + esc(weekQuestion()) + '" aria-label="' + esc(askLabel()) + '">' + SVG_SPARK + '<span>' + esc(askLabel()) + '</span></button>' : '') +
      '<button type="button" class="econ-close econ-gear' + (S.settings ? ' on' : '') + '" data-act="settings" aria-pressed="' + !!S.settings + '" aria-label="' + esc(setTxt) + '" title="' + esc(setTxt) + '">' + SVG_GEAR + '</button>' +
      '<button type="button" class="econ-close" data-act="close" aria-label="' + esc(_t('econ.close', 'Kapat')) + '" title="' + esc(_t('econ.close', 'Kapat')) + '">' + SVG_X + '</button></div></div>';

    // settings view (the gear): alerts, display options, sources; the gear again or "back" returns to the list
    if (S.settings) {
      p.innerHTML = h + '<div class="econ-panel-body econ-settings">' + settingsHtml() + '</div>';
      return;
    }

    var picked0 = ps.map(function (x) { return x.label; });
    var pairsTxt = pr.pairs === null && S.mine.length ? _t('econ.my_pairs', 'Paritelerim')
      : !ps.length ? _t('econ.all_pairs', 'Tüm pariteler')
      : picked0.length === 1 ? picked0[0] : _t('econ.n_pairs', '{n} parite', { n: picked0.length });
    h += '<div class="econ-tabs econ-filter" role="group">' + [['high', _t('econ.f_high', 'Yüksek')], ['medium', _t('econ.f_medium_s', '+ Orta')], ['all', _t('econ.f_all', 'Tümü')]].map(function (o) {
      return '<button type="button" class="econ-tab' + (pr.impact === o[0] ? ' active' : '') + '" data-act="impact" data-v="' + o[0] + '"' + (o[0] === 'medium' ? ' title="' + esc(_t('econ.f_medium', 'Yüksek + Orta')) + '"' : '') + '>' + esc(o[1]) + '<span class="econ-count">' + countFor(o[0]) + '</span></button>';
    }).join('') +
      '<button type="button" class="econ-tab econ-pairs-btn' + (S.pairsOpen ? ' open' : '') + '" data-act="pairs-toggle" aria-expanded="' + !!S.pairsOpen + '" title="' + esc(_t('econ.pairs', 'Pariteler')) + '">' +
        '<span>' + esc(pairsTxt) + '</span><span class="econ-chev" aria-hidden="true"></span></button></div>';

    // pair chips: my pairs (when the member has trades), all, then the member's and the popular pairs
    var labels = [], allPairs = S.mine.concat(S.catalog);
    allPairs.forEach(function (x) { if (labels.indexOf(x.label) < 0) labels.push(x.label); });
    var picked = ps.map(function (x) { return x.label; });
    if (S.pairsOpen) h += '<div class="econ-tabs econ-pairs" role="group" aria-label="' + esc(_t('econ.pairs', 'Pariteler')) + '">' +
      (S.mine.length ? '<button type="button" class="econ-tab' + (pr.pairs === null ? ' active' : '') + '" data-act="mine">' + esc(_t('econ.my_pairs', 'Paritelerim')) + '</button>' : '') +
      '<button type="button" class="econ-tab' + (!ps.length ? ' active' : '') + '" data-act="allpairs">' + esc(_t('econ.all_pairs', 'Tüm pariteler')) + '</button>' +
      labels.map(function (l) {
        var on = pr.pairs !== null && picked.indexOf(l) >= 0, mineMark = S.mine.some(function (x) { return x.label === l; });
        return '<button type="button" class="econ-tab econ-chip' + (on ? ' active' : '') + (mineMark ? ' is-mine' : '') + '" data-act="pair" data-v="' + esc(l) + '">' + esc(l) + '</button>';
      }).join('') + '</div>';

    h += '<div class="econ-panel-body">';
    // the week strip: what is left this week (filtered list) and how the member does on news
    if (S.events.length && !S.error && (pr.showWeek || mutedN)) {
      var ws = weekSummary(list, now, dayKey), bits = [];
      if (pr.showWeek) bits.push('<span>' + esc(ws.high ? _t('econ.w_high', 'Bu hafta {n} yüksek etkili haber kaldı', { n: ws.high }) : _t('econ.w_none', 'Bu hafta yüksek etkili haber kalmadı')) + '</span>');
      if (pr.showWeek && ws.busiest) {
        var bt = Date.parse(list.filter(function (e) { return dayKey(Date.parse(e.event_at)) === ws.busiest.day; })[0].event_at);
        bits.push('<span>' + esc(_t('econ.w_busiest', 'En yoğun: {day} ({n})', { day: dayLabel(bt, now), n: ws.busiest.n })) + '</span>');
      }
      if (pr.showWeek && S.perf && S.perf.news && S.perf.news.n >= NEWS_MIN_N) {
        var nb = S.perf.news, ob = S.perf.other;
        bits.push('<span class="econ-w-perf ' + (nb.pnl < 0 ? 'neg' : 'pos') + '" title="' + esc(_t('econ.h_rule', 'Haberden 15 dk önce ile 30 dk sonra arasında kapanan ya da açık olan işlemlerin. Saati olmayan işlemler sayılmaz.')) + '">' +
          esc(_t('econ.w_perf', 'Haber işlemlerin: {txt}', { txt: bucketText(nb) }) +
          (ob && ob.win_rate != null && nb.win_rate != null ? ' · ' + _t('econ.w_vs', 'kazanma %{a}, diğerlerinde %{b}', { a: nb.win_rate, b: ob.win_rate }) : '')) + '</span>');
      }
      if (mutedN) bits.push('<button type="button" class="econ-w-muted" data-act="showmuted">' + esc(S.showMuted ? _t('econ.w_hide_muted', 'Sessizdekileri gizle') : _t('econ.w_muted', '{n} sessizde · göster', { n: mutedN })) + '</button>');
      h += '<div class="econ-week">' + bits.join('') + '</div>';
    }
    if (S.error) h += '<div class="econ-empty">' + esc(_t('econ.error', 'Takvim şu an yüklenemedi. Biraz sonra tekrar dene.')) + '</div>';
    else if (!S.events.length) h += '<div class="econ-empty">' + esc(S.loading ? _t('econ.loading', 'Yükleniyor…') : _t('econ.empty', 'Takvim henüz yüklenmedi.')) + '</div>';
    else if (!list.length) h += '<div class="econ-empty">' + esc(_t('econ.none_filter', 'Bu filtrelere uyan haber yok.')) + '</div>';
    else {
      var parts = splitByRelease(list, now);
      var offTip = _t('econ.off_hours', 'İşlem yaptığın saatlerin dışında');
      var row = function (e) {
        var t = Date.parse(e.event_at), past = t <= now - NOW_WINDOW_MS, isNext = next && next.at === t, hit = affects(shown, e), mk = marketOf(e);
        var vals = [], k = kindKey(e), starred = pr.star.indexOf(k) >= 0, muted = pr.mute.indexOf(k) >= 0, off = offHours(e, S.hours);
        if (pr.showVals && e.forecast) vals.push(_t('econ.forecast', 'Bkl') + ' ' + e.forecast);
        if (pr.showVals && e.previous) vals.push(_t('econ.previous', 'Önc') + ' ' + e.previous);
        if (!pr.showHits) hit = [];
        var open = S.openId === e.id;
        return '<div class="econ-row imp-' + e.impact + (past ? ' past' : '') + (isNext ? ' next' : '') + (open ? ' open' : '') + (off ? ' off' : '') + (muted ? ' muted' : '') + '" data-act="detail" data-v="' + esc(e.id) + '" role="button" tabindex="0" aria-expanded="' + open + '"' + (off ? ' title="' + esc(offTip) + '"' : '') + '>' +
          '<span class="econ-time">' + (e.impact === 'holiday' ? esc(_t('econ.allday', 'Tatil')) : esc(fmtTime(t))) + '</span>' +
          '<span class="econ-dot" title="' + esc(_t('econ.impact_' + e.impact, e.impact)) + '"></span>' +
          '<span class="econ-ccy">' + esc(e.currency === 'ALL' ? '🌐' : e.currency) + '</span>' +
          '<span class="econ-title">' + (starred ? '<i class="econ-star" title="' + esc(_t('econ.starred', 'Takipte')) + '">' + SVG_STAR + '</i>' : '') + esc(e.title) +
            (mk ? '<em class="econ-mkt econ-mkt-' + mk + '" title="' + esc(sourcesOf(e).map(function (x) { return SOURCE_NAMES[x]; }).join(', ')) + '">' + esc(_t('econ.market_' + mk, MARKET_FALLBACK[mk] || mk)) + '</em>' : '') +
            (vals.length ? '<small>' + esc(vals.join(' · ')) + '</small>' : '') +
            (hit.length ? '<span class="econ-hits">' + hit.slice(0, 4).map(function (l) { return '<b>' + esc(l) + '</b>'; }).join('') + (hit.length > 4 ? '<b>+' + (hit.length - 4) + '</b>' : '') + '</span>' : '') +
          '</span>' +
          '<span class="econ-end">' + (isNext ? '<span class="econ-cd">' + esc(countdown(t - now) || _t('econ.now', 'ŞİMDİ')) + '</span>' : '') + '<span class="econ-chev" aria-hidden="true"></span></span></div>' +
          (open ? detailHtml(e, { ask: ask, marks: true }) : '');
      };
      // same-time releases (CPI m/m, Core CPI, CPI y/y at 14:30) collapse behind the top one until expanded
      var group = function (g) {
        if (g.length < 2) { h += row(g[0]); return; }
        var at = g[0].event_at, exp = S.expanded[at] || g.some(function (e) { return e.id === S.openId; });
        if (exp) {
          g.forEach(function (e) { h += row(e); });
          h += '<button type="button" class="econ-more-row" data-act="group" data-v="' + esc(at) + '" aria-expanded="true">' + esc(_t('econ.g_less', 'Daralt')) + '</button>';
          return;
        }
        h += row(g[0]);
        var rest = g.slice(1);
        h += '<button type="button" class="econ-more-row" data-act="group" data-v="' + esc(at) + '" aria-expanded="false">' +
          esc(_t('econ.g_more', '+{n} aynı saatte: {list}', { n: rest.length, list: rest.map(function (e) { return e.title; }).join(', ') })) + '</button>';
      };
      var byDay = function (arr) {
        var lastDay = '', run = [];
        var flush = function () { sameTimeGroups(run).forEach(group); run = []; };
        arr.forEach(function (e) {
          var t = Date.parse(e.event_at), dk = dayKey(t);
          if (dk !== lastDay) { flush(); lastDay = dk; h += '<div class="econ-day">' + esc(dayLabel(t, now)) + '</div>'; }
          run.push(e);
        });
        flush();
      };
      if (parts.upcoming.length) byDay(parts.upcoming);
      else h += '<div class="econ-empty econ-empty-sm">' + esc(_t('econ.none_left', 'Bu hafta filtrene uyan haber kalmadı.')) + '</div>';
      if (S.coversUntil && Date.parse(S.coversUntil) < now + 7 * 86400e3) h += '<div class="econ-note">' + esc(_t('econ.week_end', 'Gelecek haftanın takvimi henüz yayınlanmadı.')) + '</div>';
      if (parts.released.length && !S.showReleased) {
        h += '<button type="button" class="econ-released-btn" data-act="released" aria-expanded="false">' + esc(_t('econ.show_released', 'Açıklananları göster ({n})', { n: parts.released.length })) + '</button>';
      } else if (parts.released.length) {
        h += '<div class="econ-sect econ-sect-done">' + esc(_t('econ.released', 'Açıklananlar')) + '<span class="econ-count">' + parts.released.length + '</span>' +
          '<button type="button" class="econ-sect-hide" data-act="released" aria-expanded="true">' + esc(_t('econ.hide_released', 'Gizle')) + '</button></div>';
        byDay(parts.released);
      }
    }
    h += '</div>';
    var sc = p.querySelector('.econ-panel-body'), keep = sc && S.listScroll != null ? S.listScroll : null;
    p.innerHTML = h;
    sc = p.querySelector('.econ-panel-body');
    if (!sc) return;
    // first render after opening: the top (the next events are there); later renders (filters, an event released) keep it
    if (keep != null) sc.scrollTop = keep;
    S.listScroll = sc.scrollTop;
    sc.addEventListener('scroll', function () { S.listScroll = sc.scrollTop; }, { passive: true });
  }
  // settings view (the gear): alerts, display options, sources. "Back" (or the gear again) returns to the list.
  function settingsHtml() {
    var pr = S.prefs;
    var sw = function (act, on, txt) { return '<label class="econ-sw"><input type="checkbox" data-act="' + act + '"' + (on ? ' checked' : '') + '> ' + esc(txt) + '</label>'; };
    return '<button type="button" class="econ-back" data-act="settings"><span aria-hidden="true">‹</span> ' + esc(_t('econ.back', 'Takvime dön')) + '</button>' +
      '<div class="econ-set-title">' + esc(_t('econ.s_alerts', 'Uyarılar')) + '</div>' + footerHtml() +
      '<div class="econ-set-title">' + esc(_t('econ.s_view', 'Görünüm')) + '</div>' +
      '<div class="econ-set-list">' +
        sw('v-vals', pr.showVals, _t('econ.v_vals', 'Beklenti ve önceki değerler')) +
        sw('v-hits', pr.showHits, _t('econ.v_hits', 'Etkilediği pariteler (her satırda)')) +
        sw('v-week', pr.showWeek, _t('econ.v_week', 'Haftalık özet')) +
      '</div>';
  }
  // alerts on/off, lead times (up to ALERTS_MAX, e.g. 60 + 5 minutes), only inside my trading hours, desktop
  function footerHtml() {
    var pr = S.prefs, perm = global.Notification ? global.Notification.permission : 'unsupported', dis = pr.alert ? '' : ' disabled';
    var h = '<div class="econ-panel-footer"><div class="econ-foot-row"><label class="econ-sw"><input type="checkbox" data-act="alert"' + (pr.alert ? ' checked' : '') + '> ' +
      esc(_t('econ.alert', 'Haberden önce uyar')) + '</label>' +
      '<span class="econ-leads" role="group" aria-label="' + esc(_t('econ.minutes', 'Kaç dakika önce')) + '" title="' + esc(_t('econ.leads_tip', 'En fazla 3 süre seçebilirsin')) + '">' +
      MINUTES.map(function (m) {
        var on = pr.alerts.indexOf(m) >= 0;
        return '<button type="button" class="econ-lead' + (on ? ' on' : '') + '" data-act="lead" data-v="' + m + '" aria-pressed="' + on + '"' + dis + '>' + esc(_t('econ.min', '{n} dk', { n: m })) + '</button>';
      }).join('') + '</span></div><div class="econ-foot-row">' +
      (S.hours ? '<label class="econ-sw" title="' + esc(_t('econ.hours_tip', 'Son işlemlerinin saatlerine göre; dışında kalan haberler listede soluk görünür')) + '"><input type="checkbox" data-act="hours"' + (pr.hoursOnly ? ' checked' : '') + dis + '> ' +
        esc(_t('econ.hours_only', 'Yalnızca işlem saatlerimde')) + '</label>' : '') +
      (perm === 'unsupported' ? '' : '<label class="econ-sw"><input type="checkbox" data-act="desktop"' + (pr.desktop && perm === 'granted' ? ' checked' : '') + (pr.alert && perm !== 'denied' ? '' : ' disabled') + '> ' +
        esc(perm === 'denied' ? _t('econ.desktop_denied', 'Masaüstü bildirimi tarayıcıda engelli') : _t('econ.desktop', 'Masaüstü bildirimi')) + '</label>') +
      '</div>';
    // push on this device (app closed) + the Monday brief: only where the browser and the server can do it
    if (PUSH.state === 'on' || PUSH.state === 'off') {
      var on = PUSH.state === 'on', pb = PUSH.busy ? ' disabled' : '';
      h += '<div class="econ-foot-row"><label class="econ-sw" title="' + esc(_t('econ.push_tip', 'Telefonda ana ekrana eklenmiş uygulamada da çalışır')) + '"><input type="checkbox" data-act="push"' + (on ? ' checked' : '') + pb + '> ' +
        esc(_t('econ.push', 'Uygulama kapalıyken de bildir (bu cihaz)')) + '</label>' +
        (on ? '<label class="econ-sw"><input type="checkbox" data-act="brief"' + (pr.brief ? ' checked' : '') + pb + '> ' + esc(_t('econ.brief', 'Pazartesi 08:00 hafta özeti')) + '</label>' +
          '<button type="button" class="econ-lead" data-act="push-test"' + pb + '>' + esc(_t('econ.push_test', 'Dene')) + '</button>' : '') + '</div>';
    }
    h += '<div class="econ-fine">' + esc(_t('econ.sub', 'Saatler: {tz} · Kaynak: Forex Factory, CryptoCraft, MetalsMine, EnergyExch', { tz: tz() || 'local' })) + ' · ' +
      esc(PUSH.state === 'on' ? _t('econ.fine_push', 'Uyarılar bu cihaza uygulama kapalıyken de gelir. Açıklanan sonuçlar (actual) bu takvimde yok.')
        : _t('econ.fine', 'Uyarılar uygulama açıkken çalışır. Açıklanan sonuçlar (actual) bu takvimde yok.')) + '</div></div>';
    return h;
  }
  // ---------------------------------------------------------------- phone sheet
  // Phones (<= 640 px wide): the panel opens as a bottom sheet (Vaul, React island src/components/sheet/Sheet.jsx). The same
  // #econ-panel element moves into the sheet and back (restorePanel), so its listeners and rendering do not change.
  // The island loads on the first tap (pointerdown on the badge starts it); if it is not ready in time, the panel opens
  // as the old dropdown, and stays that way on this page.
  var SHEET_MQ = '(max-width: 640px)';
  function sheetWanted() {
    try { return !S.sheetFailed && !!global.matchMedia && global.matchMedia(SHEET_MQ).matches; } catch (e) { return false; }
  }
  function requestSheet() {
    (global.__wwIntent = global.__wwIntent || {}).sheet = true;
    try { global.dispatchEvent(new CustomEvent('ww:intent', { detail: 'sheet' })); } catch (e) { /* old browser */ }
  }
  function withSheet(ready, fail) {
    if (global.wwSheet) { ready(); return; }
    var done = false, timer;
    function onReady() { if (done) return; done = true; clearTimeout(timer); global.removeEventListener('ww:sheet-ready', onReady); ready(); }
    timer = setTimeout(function () {
      if (done) return;
      done = true; global.removeEventListener('ww:sheet-ready', onReady); S.sheetFailed = true; fail();
    }, 3000);
    global.addEventListener('ww:sheet-ready', onReady);
    requestSheet();
  }
  function restorePanel(el) {
    S.inSheet = false;
    var h = host();
    if (!h || h.contains(el)) return;
    var other = h.querySelector('#econ-panel');
    if (other && other !== el) { if (el.parentNode) el.parentNode.removeChild(el); return; }
    h.insertBefore(el, h.querySelector('#econ-alerts'));
  }
  function inSheet(node) { return !!(node && node.closest && node.closest('.ww-sheet')); }

  function toggle(force) {
    var p = document.getElementById('econ-panel'), b = document.getElementById('econ-btn');
    if (!p || !b) return;
    S.open = force != null ? force : !S.open;
    S.listScroll = null; S.upCount = -1; S.openId = null; S.expanded = {}; S.showMuted = false;
    S.openSeq = (S.openSeq || 0) + 1;
    if (S.open && typeof global.closeAllNavDropdowns === 'function') { try { global.closeAllNavDropdowns('econ'); } catch (e) { /* ignore */ } }
    b.setAttribute('aria-expanded', S.open ? 'true' : 'false');
    if (!S.open) {
      p.classList.remove('open');
      if (S.inSheet && global.wwSheet) global.wwSheet.close();
      return;
    }
    checkPush(); renderPanel(); if (autoLoadDue(CACHE_MS)) load(true).then(renderPanel);
    if (!sheetWanted()) { p.classList.add('open'); return; }
    var seq = S.openSeq;
    withSheet(function () {
      if (!S.open || seq !== S.openSeq) return;
      S.inSheet = true;
      var ok = global.wwSheet.open(p, {
        label: _t('econ.title_long', 'Ekonomik takvim'),
        onClose: function () { if (S.open) toggle(false); },
        restore: restorePanel,
      });
      if (!ok) { S.inSheet = false; p.classList.add('open'); }
    }, function () { if (S.open && seq === S.openSeq) p.classList.add('open'); });
  }
  // hands the question to the coach; the panel closes only when the coach took it (false: no coach panel on this page)
  function askCoach(text) {
    var c = coach();
    if (!c || c.ask(text) === false) return false;
    toggle(false);
    return true;
  }
  // the header button: this week's news for the pairs picked in the filter, else for the member's own pairs
  function weekQuestion() {
    var picked = S.prefs.pairs && S.prefs.pairs.length ? pairs().map(function (p) { return p.label; }) : [];
    if (picked.length) return _t('econ.ask_week_pairs', 'Bu haftaki ekonomik takvime göre {list} için nelere dikkat etmeliyim? En riskli gün ve saatler hangileri?', { list: picked.join(', ') });
    return _t('econ.ask_week', 'Bu haftaki ekonomik takvime göre paritelerimde nelere dikkat etmeliyim? En riskli gün ve saatler hangileri?');
  }
  function eventQuestion(e) {
    var t = Date.parse(e.event_at), hit = affects(shownPairs(), e);
    return _t('econ.ask_event', '{ccy} {title} ({when}) {pairs}nasıl etkiler? O saatte nasıl davranmalıyım?', {
      ccy: ccyText(e.currency), title: e.title, when: dayLabel(t, Date.now()) + ' ' + fmtTime(t),
      pairs: hit.length ? _t('econ.ask_event_pairs', '{list} paritelerimi ', { list: hit.join(', ') }) : _t('econ.ask_event_mine', 'işlemlerimi '),
    });
  }
  function onPanelClick(ev) {
    ev.stopPropagation();
    var t = ev.target.closest('[data-act]');
    if (!t || t.tagName === 'INPUT' || t.tagName === 'SELECT') return;
    var act = t.getAttribute('data-act'), v = t.getAttribute('data-v');
    if (act === 'close') return toggle(false);
    if (act === 'ask-week') { askCoach(weekQuestion()); return; }
    if (act === 'ask') {
      var ae = S.events.filter(function (x) { return x.id === v; })[0];
      if (ae) askCoach(eventQuestion(ae));
      return;
    }
    if (act === 'detail') {
      toggleDetail(v);
      renderPanel();
      var p = document.getElementById('econ-panel'), row = p && p.querySelector('.econ-row[data-v="' + v + '"]');
      if (row) {
        if (ev.detail === 0) row.focus({ preventScroll: true });       // keyboard: keep the focus on the row
        var day = p.querySelector('.econ-day');
        reveal(p.querySelector('.econ-panel-body'), row, day ? day.offsetHeight : 0);
      }
      return;
    }
    if (act === 'group') { S.expanded[v] = !S.expanded[v]; renderPanel(); return; }
    if (act === 'settings') { S.settings = !S.settings; S.listScroll = null; renderPanel(); return; }
    if (act === 'pairs-toggle') { S.pairsOpen = !S.pairsOpen; renderPanel(); return; }
    if (act === 'released') { S.showReleased = !S.showReleased; renderPanel(); return; }
    if (act === 'push-test') {
      pushFn('test').then(function (r) { toast(r.sent ? _t('econ.push_test_ok', 'Deneme bildirimi gönderildi.') : _t('econ.push_failed', 'Bildirim açılamadı. Biraz sonra tekrar dene.'), r.sent ? 'success' : 'error'); },
        function () { toast(_t('econ.push_failed', 'Bildirim açılamadı. Biraz sonra tekrar dene.'), 'error'); });
      return;
    }
    if (act === 'showmuted') { S.showMuted = !S.showMuted; renderPanel(); return; }
    if (act === 'star' || act === 'mute') {
      var me = S.events.filter(function (x) { return x.id === v; })[0];
      if (!me) return;
      var mk = kindKey(me), other = act === 'star' ? 'mute' : 'star';
      S.prefs[act] = toggleMark(S.prefs[act], mk);
      if (S.prefs[act].indexOf(mk) >= 0) S.prefs[other] = S.prefs[other].filter(function (x) { return x !== mk; });   // one or the other
      if (act === 'mute' && S.prefs.mute.indexOf(mk) >= 0) S.openId = null;          // the row leaves the list
    }
    if (act === 'lead') S.prefs.alerts = toggleAlertMinute(S.prefs, +v);
    if (act === 'impact') S.prefs.impact = v;
    if (act === 'mine') S.prefs.pairs = null;
    if (act === 'allpairs') S.prefs.pairs = [];
    if (act === 'pair') S.prefs.pairs = togglePair(S.prefs, S.mine, v);
    savePrefs(); S.tickSig = ''; render();
  }
  function onPanelChange(ev) {
    var t = ev.target, act = t.getAttribute('data-act');
    if (act === 'alert') S.prefs.alert = t.checked;
    if (act === 'hours') S.prefs.hoursOnly = t.checked;
    if (act === 'push') { if (t.checked) enablePush(); else disablePush(); return; }
    if (act === 'brief') S.prefs.brief = t.checked;
    if (act === 'v-vals') S.prefs.showVals = t.checked;
    if (act === 'v-hits') S.prefs.showHits = t.checked;
    if (act === 'v-week') S.prefs.showWeek = t.checked;
    if (act === 'desktop') {
      if (!t.checked) S.prefs.desktop = false;
      else if (global.Notification) {
        var N = global.Notification;
        Promise.resolve(N.permission === 'granted' ? 'granted' : N.requestPermission()).then(function (p) {
          S.prefs.desktop = p === 'granted'; savePrefs(); renderPanel();
        });
        return;
      }
    }
    savePrefs(); S.tickSig = ''; render();
  }

  // ---------------------------------------------------------------- alerts
  // one tab delivers each alert: `check` (the alert's own keys) must be free; `keys` (it and the larger lead times) are taken
  function claim(check, keys) {
    var a = store(ALERTED_KEY) || {}, now = Date.now(), fresh = {};
    Object.keys(a).forEach(function (k) { if (now - a[k] < 2 * 86400e3) fresh[k] = a[k]; });   // keep two days
    if (check.some(function (id) { return fresh[id]; })) return false;
    keys.forEach(function (id) { fresh[id] = now; });
    store(ALERTED_KEY, fresh);
    return true;
  }
  function checkAlerts() {
    var now = Date.now();
    dueAlerts(S.events, S.prefs, pairs(), now, store(ALERTED_KEY) || {}, S.hours).forEach(function (g) {
      if (!claim(g.events.map(function (e) { return alertKey(e.id, g.mins); }), claimKeys(g, S.prefs))) return;
      var mins = Math.max(1, Math.round((g.at - now) / 60000)), gp = groupPairs(g, shownPairs());
      var title = groupTitle(g) + (gp.length ? ' · ' + gp.join(', ') : '');
      var body = _t('econ.alert_body', '{t} · {n} dk sonra ({time})', { t: title, n: mins, time: fmtTime(g.at) });
      showCard(g, body);
      // this device gets the same alert as a push (econ-push): no second desktop notification
      if (S.prefs.desktop && PUSH.state !== 'on' && global.Notification && global.Notification.permission === 'granted') {
        try { new global.Notification(_t('econ.alert_title', 'Yaklaşan haber'), { body: body, tag: 'ww-econ-' + g.at + '-' + g.mins, icon: '/favicon.svg' }); } catch (e) { /* some browsers need the SW */ }
      }
    });
  }
  function showCard(g, body) {
    var box = document.getElementById('econ-alerts');
    if (!box) return;
    var c = document.createElement('div');
    c.className = 'econ-card imp-' + groupTop(g).impact;
    c.innerHTML = '<span class="econ-dot" aria-hidden="true"></span><div><b>' + esc(_t('econ.alert_title', 'Yaklaşan haber')) + '</b><div>' + esc(body) + '</div>' +
      '<small>' + esc(S.propMin && groupTop(g).impact === 'high' ? _t('econ.prop_rule', 'Prop kuralın: haberden {m} dk önce ve sonra işlem yok.', { m: S.propMin })
        : _t('econ.alert_tip', 'Yeni pozisyon açmadan önce spread ve kaymaya dikkat et.')) + '</small></div>' +
      '<button type="button" aria-label="' + esc(_t('econ.close', 'Kapat')) + '">' + SVG_X + '</button>';
    var close = function () { if (c.parentNode) c.parentNode.removeChild(c); };
    c.querySelector('button').addEventListener('click', function (ev) { ev.stopPropagation(); close(); });
    c.addEventListener('click', function () { close(); toggle(true); });
    box.appendChild(c);
    setTimeout(close, 60e3);
  }

  // ---------------------------------------------------------------- loop
  function render() { if (typeof document === 'undefined' || !mount()) return; renderBadge(); renderPanel(); }
  function tick() {
    if (!mount()) return;
    renderBadge();
    if (S.open) {
      // an event's time passed: it moves down to the released part
      var n = Date.now(), up = 0;
      for (var i = 0; i < S.events.length; i++) if (Date.parse(S.events[i].event_at) > n - NOW_WINDOW_MS) up++;
      if (up !== S.upCount) { S.upCount = up; renderPanel(); }
      var p = document.getElementById('econ-panel'), cd = p && p.querySelector('.econ-row.next .econ-cd');
      if (cd) { var g = nextGroup(S.events, S.prefs, pairs(), Date.now()); cd.textContent = g ? (countdown(g.at - Date.now()) || _t('econ.now', 'ŞİMDİ')) : ''; }
    }
    checkAlerts();
    if (autoLoadDue(REFRESH_MS) && !document.hidden) load(true);
  }
  function start() {
    if (S.timer) return;
    render();
    load(false);
    loadRemote();
    // a tapped news push opens /dashboard?econ=1: open the panel
    try { if (/[?&]econ=1(&|$)/.test(location.search)) setTimeout(function () { toggle(true); }, 300); } catch (e) { /* no location */ }
    S.timer = setInterval(tick, 1000);
    // capture: the bell and other navbar buttons stop their clicks from bubbling
    document.addEventListener('click', function (ev) { if (S.open && host() && !host().contains(ev.target) && !inSheet(ev.target)) toggle(false); }, true);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.open) toggle(false); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && autoLoadDue(CACHE_MS)) load(true); });
    document.addEventListener('astro:after-swap', function () { toggle(false); S.tickSig = ''; render(); });
    window.addEventListener('storage', function (e) {
      if (e.key === PREF_KEY) { S.prefs = cleanPrefs(store(PREF_KEY)); S.tickSig = ''; render(); changed(); }
      if (e.key === 'ww_language') { S.tickSig = ''; render(); }
    });
    if (global.i18n && typeof global.i18n.onChange === 'function') global.i18n.onChange(function () { S.tickSig = ''; render(); });
    // ilk dil yüklemesi onChange'i tetiklemez: rozet çeviriler gelmeden çizildiyse yedek Türkçe metin ("Haberler") kalıyordu
    if (global.i18nReady && typeof global.i18nReady.then === 'function') global.i18nReady.then(function () { S.tickSig = ''; render(); });
    if (global.sb && global.sb.auth && typeof global.sb.auth.onAuthStateChange === 'function') {
      global.sb.auth.onAuthStateChange(function (evt) { if (evt === 'SIGNED_IN') { if (!S.events.length) load(true); loadRemote(); } });
    }
  }

  // ---------------------------------------------------------------- API for other pages (the trading calendar)
  // range(fromMs, toMs): the events of a range (the month on screen), cached 5 minutes per range.
  // visible(events): the ones that pass the member's filters (impact, pairs), like the badge.
  // describe(e): { time, ccy, pairs (the member's pairs it moves), market (energy/metals/crypto or null), impactLabel }.
  // ask(e): opens the coach with the question about the event (false without the coach).
  // dayKey(ms): the day of an instant in the app's time zone. Changes (filters, data): window event "ww:econ-change".
  var RANGES = {};
  function range(fromMs, toMs) {
    var k = Math.floor(fromMs / 60000) + '|' + Math.floor(toMs / 60000), c = RANGES[k];
    if (c && Date.now() - c.at < CACHE_MS) return c.p;
    var p = session().then(function (s) {
      if (!s) return [];
      return fetch(endpoint() + '/functions/v1/econ-calendar', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token, apikey: anonKey() },
        body: JSON.stringify({ from: new Date(fromMs).toISOString(), to: new Date(toMs).toISOString() }) })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) {
          if (!j || !j.ok || !Array.isArray(j.events)) { delete RANGES[k]; return []; }
          if (!S.mine.length && Array.isArray(j.pairs)) { S.mine = cleanPairs(j.pairs); S.catalog = cleanPairs(j.catalog); }
          return j.events;
        });
    }).catch(function () { delete RANGES[k]; return []; });
    RANGES[k] = { at: Date.now(), p: p };
    return p;
  }
  function changed() { try { global.dispatchEvent(new CustomEvent('ww:econ-change')); } catch (e) { /* old browsers */ } }
  var api = {
    range: range,
    visible: function (events) { var ps = pairs(); return (events || []).filter(function (e) { return passes(e, S.prefs, ps); }); },
    describe: function (e) {
      var mk = marketOf(e);
      return { time: e.impact === 'holiday' ? _t('econ.allday', 'Tatil') : fmtTime(Date.parse(e.event_at)), ccy: ccyText(e.currency), pairs: affects(shownPairs(), e),
        market: mk, marketLabel: mk ? _t('econ.market_' + mk, MARKET_FALLBACK[mk] || mk) : '', impactLabel: _t('econ.impact_' + e.impact, e.impact),
        sites: sourcesOf(e).map(function (k) { return SOURCE_NAMES[k]; }) };
    },
    ask: function (e) { return askCoach(eventQuestion(e)); },
    canAsk: function () { return !!coach(); },
    dayKey: dayKey,
    split: function (list) { return splitByRelease(list || [], Date.now()); },
    reveal: reveal,
    filterLabel: function () {
      var imp = { high: _t('econ.f_high', 'Yüksek'), medium: _t('econ.f_medium', 'Yüksek + Orta'), all: _t('econ.f_all', 'Tümü') }[S.prefs.impact];
      var ps = pairs();
      return imp + ' · ' + (S.prefs.pairs === null && S.mine.length ? _t('econ.my_pairs', 'Paritelerim') : ps.length ? ps.map(function (p) { return p.label; }).join(', ') : _t('econ.all_pairs', 'Tüm pariteler'));
    },
    openPanel: function () { toggle(true); },
    detail: detailHtml,
    // news trades (news performance): newsTag(tradeId) -> { e: event id, t: "USD Non-Farm Employment Change" } or null;
    // loadPerf() asks for them (cached 10 minutes); window event "ww:econ-perf" when they arrive.
    newsTag: function (id) { return S.perf && S.perf.tagged && id != null ? S.perf.tagged[String(id)] || null : null; },
    loadPerf: function () { return loadPerf(false); },
    // prop news rule (perf.prop_news): { minutes, count, violations: [{ trade_id, symbol, at, event, event_at }] } or null
    propNews: function (journalId) {
      var l = S.perf && Array.isArray(S.perf.prop_news) ? S.perf.prop_news : [];
      for (var i = 0; i < l.length; i++) if (l[i] && l[i].journal_id === journalId) return l[i];
      return null;
    },
  };

  global.WWEcon = { ready: true, reload: function () { return load(true); }, open: function () { toggle(true); },
    range: api.range, visible: api.visible, describe: api.describe, detail: api.detail, reveal: api.reveal, ask: api.ask, canAsk: api.canAsk, dayKey: api.dayKey, split: api.split, filterLabel: api.filterLabel,
    newsTag: api.newsTag, loadPerf: api.loadPerf, propNews: api.propNews,
    _test: { cleanPrefs: cleanPrefs, activePairs: activePairs, affects: affects, moves: moves, marketOf: marketOf, passes: passes, togglePair: togglePair, nextGroup: nextGroup,
      countdown: countdown, sourceDay: sourceDay, dueAlerts: dueAlerts, splitByRelease: splitByRelease, groupTitle: groupTitle, groupMore: groupMore, groupPairs: groupPairs,
      claimKeys: claimKeys, toggleAlertMinute: toggleAlertMinute, toggleMark: toggleMark, offHours: offHours, weekSummary: weekSummary, sameTimeGroups: sameTimeGroups, historyFor: historyFor, kindKey: kindKey } };
  if (typeof document === 'undefined') return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  try { global.dispatchEvent(new CustomEvent('ww:econ-ready')); } catch (e) { /* old browsers */ }
})(typeof window !== 'undefined' ? window : globalThis);
