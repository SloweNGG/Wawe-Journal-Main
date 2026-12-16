/**
 * trade-text.js: "AI ile Ekle" sekmesinde AI'a gitmeden okunabilen yazılar (TR / EN / DE).
 * ---------------------------------------------------------------------------
 * window.WwTradeText = {
 *   parse(text, { recentSymbols, today })  -> [trade, ...] | null
 *   looksLikeTable(text)                   -> boolean   (yapıştırılan broker tablosu: ParserV2 okur)
 *   check(trade, { instrument, today })    -> { trade, open, missing: [alan], flags: [alan], size: 'units'|'money'|null }
 *                                             AI cevabının son kontrolü: boyut birimi lota çevrilir, net K/Z bulunur,
 *                                             birbiriyle çelişen alanlar işaretlenir (hiçbiri kendiliğinden düzeltilmez)
 * }
 * trade = ai-trade-parse cevabıyla aynı alanlar (supabase/functions/_shared/trade-extract.ts ExtractedTrade).
 *
 * Kural: yazının TAMAMI anlaşılmadıysa null döner ve yazı AI'a gider. Tahmin yok: bilinmeyen tek kelime, iki yön,
 * etiketi belirsiz bir sayı, iki türlü okunabilen "67.500" ya da yönle çelişen bir stop yeterli sebeptir.
 * Her satır bir işlemdir. DOM ve ağ kullanmaz (node testleri: tests/trade-text.test.js).
 */
(function (global) {
  'use strict';

  var SYMBOLS = {
    altin: 'XAUUSD', gold: 'XAUUSD', xau: 'XAUUSD', gumus: 'XAGUSD', silver: 'XAGUSD', silber: 'XAGUSD',
    bitcoin: 'BTCUSD', btc: 'BTCUSD', ethereum: 'ETHUSD', eth: 'ETHUSD',
    nasdaq: 'NAS100', nas: 'NAS100', dow: 'US30', dax: 'GER40', spx: 'SPX500', cable: 'GBPUSD'
  };
  var KNOWN = /^(XAUUSD|XAGUSD|NAS100|US100|US30|US500|SPX500|GER40|DE40|UK100|JP225|USTEC|USOIL|UKOIL)$/;
  var FIAT = 'EUR|USD|GBP|JPY|CHF|CAD|AUD|NZD|TRY|ZAR|MXN|SEK|NOK|PLN|SGD|HKD|CNH|CZK|HUF|DKK';
  var FOREX = new RegExp('^(' + FIAT + ')(' + FIAT + ')$');
  var CRYPTO = /^(BTC|ETH|SOL|ADA|XRP|DOGE|BNB|LTC|TRX|AVAX|DOT|LINK|SHIB|NEAR|SUI|PEPE|TON)(USDT|USDC|USD)$/;

  function dict(kind, words) { var o = {}; words.split(' ').forEach(function (w) { o[w] = kind; }); return o; }
  var SIDES = Object.assign(dict('LONG', 'long buy kauf'), dict('SHORT', 'short sell verkauf'));
  var LABELS = Object.assign(
    dict('entry', 'giris giristen girdim entry entered in einstieg'),
    dict('exit', 'cikis cikistan ciktim kapattim kapandi kapanis exit exited out close closed ausstieg raus geschlossen'),
    dict('sl', 'sl stop stoploss'),
    dict('tp', 'tp hedef target takeprofit ziel'),
    dict('lot', 'lot lots lotluk'),
    dict('commission', 'komisyon commission kommission'));
  var DAYS = { bugun: 0, today: 0, heute: 0, dun: 1, yesterday: 1, gestern: 1 };
  var FILLER = dict(1, 'at @ ve and und de da den dan te ta ten tan e a ye ya bei mit with ile icin i islem trade pozisyon position');

  function fold(s) {
    return String(s).replace(/[İI]/g, 'i').toLowerCase().replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ç/g, 'c')
      .replace(/[öô]/g, 'o').replace(/[üû]/g, 'u').replace(/[äâ]/g, 'a').replace(/ß/g, 'ss').replace(/[’‘`´]/g, "'");
  }

  // "2350" / "2350.5" / "1,0850" -> { v }, iki türlü okunabilen "67.500" -> { v, either: true }, sayı değilse null
  function readNumber(tok) {
    if (!/^\d+(?:[.,]\d+)?$/.test(tok)) return null;
    var v = Number(tok.replace(',', '.'));
    if (!isFinite(v) || v <= 0) return null;
    return { v: v, either: /^[1-9]\d{0,2}[.,]\d{3}$/.test(tok) };
  }

  function isoDay(today, back) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(today || '');
    if (!m) return null;
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] - back)).toISOString().slice(0, 10);
  }

  function symbolOf(word, recent) {
    var up = word.toUpperCase().replace(/[/-]/g, '');
    if (recent.indexOf(up) >= 0 || KNOWN.test(up) || FOREX.test(up) || CRYPTO.test(up)) return up;
    return Object.prototype.hasOwnProperty.call(SYMBOLS, word) ? SYMBOLS[word] : null;
  }

  function parseLine(line, recent, today) {
    var s = fold(line)
      .replace(/stop[\s-]+loss/g, 'stoploss').replace(/take[\s-]+profit/g, 'takeprofit')
      .replace(/\beuro?\s+(dollar|dolar)\b/g, 'eurusd').replace(/\bons\s+altin\b/g, 'altin')
      .replace(/([.,;!])(?=\s|$)/g, ' | ')                       // cümle ayracı: etiket karşı tarafa bağlanmaz
      .replace(/(\d)'([a-z]+)/g, '$1 $2').replace(/([:=@])(?=\s*\d)/g, ' ').replace(/(\d)(lot|lots)\b/g, '$1 $2');
    var words = s.split(/\s+/).filter(Boolean);
    var side = null, symbol = null, day = null;
    var seq = [];                                                // { n } sayı | { l } etiket | { b } ayraç
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w === '|') { seq.push({ b: true }); continue; }
      var date = /^(\d{1,2})[./](\d{1,2})[./](20\d{2})$/.exec(w);
      if (date) {
        // gün/ay sırası yalnızca gün 12'den büyükse (ya da nokta ile yazıldıysa) kesindir
        if (day || (w.indexOf('/') >= 0 && +date[1] <= 12)) return null;
        day = date[3] + '-' + ('0' + date[2]).slice(-2) + '-' + ('0' + date[1]).slice(-2);
        var chk = new Date(day + 'T00:00:00Z');
        if (isNaN(chk.getTime()) || chk.toISOString().slice(0, 10) !== day) return null;
        continue;
      }
      var n = readNumber(w);
      if (n) { seq.push({ n: n }); continue; }
      if (SIDES[w]) { if (side && side !== SIDES[w]) return null; side = SIDES[w]; continue; }
      if (LABELS[w]) { seq.push({ l: LABELS[w] }); continue; }
      if (Object.prototype.hasOwnProperty.call(DAYS, w)) { if (day) return null; day = isoDay(today, DAYS[w]); if (!day) return null; continue; }
      if (FILLER[w]) continue;
      var sym = symbolOf(w, recent);
      if (!sym || (symbol && symbol !== sym)) return null;       // bilinmeyen kelime ya da ikinci sembol
      symbol = sym;
    }
    if (!side || !symbol) return null;

    var got = {};
    function take(label, item) {
      if (!item || !item.n || item.used || got[label]) return false;
      item.used = true; got[label] = item.n; return true;
    }
    // lot sayıdan sonra ("0.5 lot"), stop/hedef sayıdan önce ("stop 2340") yazılır; tersi yalnızca öbür yan boşsa
    var j, it;
    for (j = 0; j < seq.length; j++) {
      it = seq[j];
      if (it.l === 'lot' || it.l === 'commission' || it.l === 'sl' || it.l === 'tp') {
        var first = it.l === 'lot' ? seq[j - 1] : seq[j + 1], second = it.l === 'lot' ? seq[j + 1] : seq[j - 1];
        if (!take(it.l, first) && !take(it.l, second)) return null;
      }
    }
    // giriş/çıkış iki yana da yazılabilir ("2350'den girdim", "giriş 2350"): tek bir eşleşme kalana kadar
    var open = [];
    for (j = 0; j < seq.length; j++) if (seq[j].l === 'entry' || seq[j].l === 'exit') open.push(j);
    while (open.length) {
      var moved = false;
      for (var k = 0; k < open.length; k++) {
        var at = open[k];
        var sides = [seq[at - 1], seq[at + 1]].filter(function (x) { return x && x.n && !x.used; });
        if (!sides.length) return null;
        if (sides.length === 1) {
          if (!take(seq[at].l, sides[0])) return null;
          open.splice(k, 1); moved = true; break;
        }
      }
      if (!moved) return null;                                   // iki okuma da mümkün
    }
    var rest = seq.filter(function (x) { return x.n && !x.used; });
    // etiketsiz sayılar: yalnızca "giriş çıkış" sırasıyla iki sayı ya da tek giriş
    if (rest.length) {
      if (got.entry || got.exit || rest.length > 2 || !got.lot) return null;
      got.entry = rest[0].n;
      if (rest[1]) got.exit = rest[1].n;
    }
    if (!got.entry) return null;

    var fx = FOREX.test(symbol);
    var keys = Object.keys(got);
    for (j = 0; j < keys.length; j++) if (got[keys[j]].either && !(fx && keys[j] !== 'lot' && keys[j] !== 'commission')) return null;
    var val = function (key) { return got[key] ? got[key].v : null; };
    var entry = val('entry'), exit = val('exit'), sl = val('sl'), tp = val('tp');
    var far = [exit, sl, tp].some(function (p) { return p !== null && (p > entry * 2 || p < entry / 2); });
    var up = side === 'LONG' ? 1 : -1;
    if (far || (sl !== null && (entry - sl) * up <= 0) || (tp !== null && (tp - entry) * up <= 0)) return null;
    return {
      symbol: symbol, direction: side, lot: val('lot'), entry: entry, exit: exit, sl: sl, tp: tp,
      pnl: null, commission: val('commission'), swap: null, open_time: null, close_time: day, notes: null
    };
  }

  function parse(text, opts) {
    var o = opts || {};
    var recent = (o.recentSymbols || []).map(function (s) { return String(s).toUpperCase(); });
    var lines = String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length || lines.length > 50) return null;
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var tr = parseLine(lines[i], recent, o.today);
      if (!tr) return null;
      out.push(tr);
    }
    return out;
  }

  // En az iki satır ve satırların çoğunda aynı sayıda (3+) sekme / noktalı virgül / virgül
  function looksLikeTable(text) {
    var lines = String(text || '').split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length < 2) return false;
    return ['\t', ';', ','].some(function (d) {
      var counts = {}, best = 0;
      lines.forEach(function (l) {
        var c = l.split(d).length - 1;
        if (c >= 3) { counts[c] = (counts[c] || 0) + 1; if (counts[c] > best) best = counts[c]; }
      });
      return best >= 2 && best >= lines.length * 0.6;
    });
  }

  // quick-add.js MULTIPLIER_MAP ile aynı: 1 lot forex = 100.000 birim, 1 lot altın = 100 ons
  var LOT_UNITS = { forex: 100000, gold: 100 };

  function check(tr, opts) {
    var o = opts || {}, t = Object.assign({}, tr), size = null;
    var has = function (f) { return t[f] !== null && t[f] !== undefined && t[f] !== ''; };
    var flags = (tr.uncertain || []).slice();
    var flag = function (f) { if (flags.indexOf(f) < 0) flags.push(f); };

    // İkili opsiyon: lot = yatırılan tutar, çevrilmez. Fiyatsız (bare) işlem yalnızca sonucuyla kaydedilir.
    var binary = t.kind === 'binary', bare = binary || t.result_only === true;
    if (binary) { /* yatırım tutarı olduğu gibi */ }
    else if (has('lot') && t.unit === 'units' && LOT_UNITS[o.instrument]) {
      t.lot = Number((t.lot / LOT_UNITS[o.instrument]).toPrecision(8)); size = 'units'; flag('lot');
    } else if (has('lot') && t.unit === 'money') {
      // USDT değeri → coin adedi; başka piyasada (ör. ikili opsiyon yatırımı) tutar bir boyut değildir
      t.lot = o.instrument === 'crypto' && has('entry') ? Number((t.lot / t.entry).toPrecision(6)) : null;
      size = 'money'; flag('lot');
    }
    var cost = Math.abs(Number(t.commission) || 0), swap = Number(t.swap) || 0;
    t.gross_pnl = null;
    if (has('pnl') && t.pnl_net === false && (cost || swap)) {
      t.gross_pnl = t.pnl;
      t.pnl = Number((t.pnl - cost + swap).toFixed(8));
    }

    var open = t.status === 'open' || (t.status !== 'closed' && !has('exit') && has('entry'));
    var up = t.direction === 'LONG' ? 1 : t.direction === 'SHORT' ? -1 : 0;
    var gross = t.gross_pnl !== null ? t.gross_pnl : t.pnl;
    if (up && has('entry') && has('exit') && has('pnl') && Math.abs(gross) > cost + Math.abs(swap) && (t.exit - t.entry) * up * gross < 0) {
      flag('direction');                                         // fiyat bir yöne, K/Z öbür yöne: yön ya da bir rakam yanlış
    }
    if (up && has('entry')) {
      if (has('sl') && has('tp') && (t.tp - t.sl) * up <= 0) { flag('sl'); flag('tp'); }
      else if (has('tp') && (t.tp - t.entry) * up <= 0) flag('tp');
    }
    if (has('entry') && has('exit') && (t.exit > t.entry * 3 || t.exit < t.entry / 3)) flag('exit');
    ['open_time', 'close_time'].forEach(function (f) { if (has(f) && o.today && String(t[f]).slice(0, 10) > o.today) flag(f); });
    if (has('open_time') && has('close_time') && t.close_time.length === t.open_time.length && t.close_time < t.open_time) flag('close_time');

    var need = bare && !open && !(has('entry') && has('exit') && !binary) ? ['symbol', 'direction', 'lot', 'pnl'] : open ? ['symbol', 'direction', 'lot', 'entry'] : ['symbol', 'direction', 'lot', 'entry', 'exit'];
    return { trade: t, open: open, missing: need.filter(function (f) { return !has(f); }), flags: flags.filter(has), size: size };
  }

  // Kapanmış işlemde giriş ve çıkıştan yalnızca biri ekranda yoksa K/Z'den hesaplanır: fiyat farkı = K/Z / (lot × çarpan).
  // tr = check() çıktısındaki işlem (lot çevrilmiş), multiplier = çarpanı KESİN bilinen enstrümanın çarpanı (quick-add.js
  // aiSpec). Sonuç bir öneridir: kullanıcıya "K/Z'den hesaplandı" diye gösterilir. Brüt K/Z bilinmiyorsa komisyon kadar sapar.
  function derivePrice(tr, multiplier) {
    var has = function (f) { return tr[f] !== null && tr[f] !== undefined && tr[f] !== ''; };
    var up = tr.direction === 'LONG' ? 1 : tr.direction === 'SHORT' ? -1 : 0;
    if (tr.status !== 'closed' || !up || !(multiplier > 0) || !(tr.lot > 0) || !has('pnl') || has('entry') === has('exit')) return null;
    var cost = Math.abs(Number(tr.commission) || 0), swap = Number(tr.swap) || 0;
    var gross = tr.gross_pnl !== null && tr.gross_pnl !== undefined ? tr.gross_pnl : tr.pnl_net === true ? tr.pnl + cost - swap : tr.pnl;
    var move = gross / (tr.lot * multiplier) * up;                 // fiyatın girişten çıkışa gittiği yol
    var known = has('entry') ? tr.entry : tr.exit;
    var value = has('entry') ? known + move : known - move;
    if (!(known > 0) || !isFinite(value) || value <= 0 || value > known * 3 || value < known / 3) return null;
    // bilinen fiyat kadar hane; 1.085 gibi sonu sıfır biten fiyat yanıltmasın diye büyüklüğe göre alt sınır
    var decimals = Math.min(8, Math.max((String(known).split('.')[1] || '').length, known < 10 ? 5 : known < 1000 ? 3 : 2));
    return { field: has('entry') ? 'exit' : 'entry', value: Number(value.toFixed(decimals)) };
  }

  global.WwTradeText = { parse: parse, looksLikeTable: looksLikeTable, check: check, derivePrice: derivePrice };
})(typeof window !== 'undefined' ? window : this);
