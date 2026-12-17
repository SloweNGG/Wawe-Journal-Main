// ============================================================
// YERELLEŞTİRİLMİŞ STATİK SAYFALAR (/tr/, /de/) — arama motorlarının Türkçe/Almanca içeriği görebilmesi için
// ============================================================
// Sorun: landing / about / contact metinleri İngilizce derlenir, TR/DE yalnızca tarayıcıda index-i18n.js ile
// değişiyordu → Google Türkçe sayfa görmüyordu. Çözüm: derleme bitince (asset-version'dan SONRA, sitemap'ten ÖNCE)
// dist'teki İngilizce HTML'den her dil için bir kopya üretilir:
//   - [data-i18n] öğelerinin içeriği o dilin metniyle (metin olarak), [data-i18n-html] öğeleri HTML olarak değişir.
//     Metinlerin TEK kaynağı public/index-i18n.js (vm'de çalıştırılır); burada ayrıca çeviri tutulmaz.
//   - <html lang> + data-locale-page, <title>, description, og/twitter başlıkları, canonical, og:url
//   - hreflang: her sürümde (EN dahil) en / tr / de / x-default bağlantıları <head>'in en başına eklenir
//     (BaseHead'deki dil ön yükleme script'i bunları okuyup kayıtlı dile yönlendirir, bu yüzden en başta olmalı).
//   - Yerelleştirilen sayfalar arası iç linkler o dile çevrilir (/about → /tr/about); diğer linkler aynen kalır.
// Yeni sayfa eklemek: PAGES'e ekle ve META'ya başlık/açıklama yaz. Sayfanın görünen metni data-i18n ile işaretli
// olmalı; işaretsiz İngilizce metin TR sayfada İngilizce kalır (derleme bunu sayıp uyarır).
//
// İKİNCİ TÜR: Astro'nun doğrudan dil klasörüne ürettiği sayfalar (ör. blog: src/pages/[lang]/blog → dist/tr/blog/...).
// İçerikleri, lang/data-locale-page/hreflang/canonical'ları zaten doğru; burada yalnızca ortak çerçevenin (menü,
// footer) data-i18n metinleri ve yerelleştirilmiş sayfalara giden linkler o dile çevrilir.
// ============================================================

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const SITE = 'https://wawejournal.com';
export const LANGS = ['tr', 'de'];
// dist dosyası → temiz yol
export const PAGES = [
  { file: 'index.html', path: '/' },
  { file: 'about.html', path: '/about' },
  { file: 'contact.html', path: '/contact' },
  { file: 'pricing.html', path: '/pricing', ns: 'pricing' },
  { file: 'prop-firm-tracker.html', path: '/prop-firm-tracker', ns: 'prop' },
  { file: 'backtesting.html', path: '/backtesting', ns: 'btl' },
  { file: 'ai-trading-coach.html', path: '/ai-trading-coach', ns: 'coach' },
  { file: 'affiliate.html', path: '/affiliate', ns: 'aff' },
  { file: 'tools.html', path: '/tools', ns: 'tools' },
  { file: 'tools/position-size-calculator.html', path: '/tools/position-size-calculator', ns: 'ps' },
  { file: 'tools/leverage-calculator.html', path: '/tools/leverage-calculator', ns: 'lev' },
  { file: 'tools/risk-of-ruin-calculator.html', path: '/tools/risk-of-ruin-calculator', ns: 'ror' },
  { file: 'tools/prop-firm-drawdown-calculator.html', path: '/tools/prop-firm-drawdown-calculator', ns: 'dd' },
  { file: 'tools/prop-firm-pass-probability.html', path: '/tools/prop-firm-pass-probability', ns: 'pp' },
  { file: 'tools/consistency-rule-calculator.html', path: '/tools/consistency-rule-calculator', ns: 'cons' },
  { file: 'tools/pip-value-calculator.html', path: '/tools/pip-value-calculator', ns: 'pip' },
  { file: 'tools/drawdown-recovery-calculator.html', path: '/tools/drawdown-recovery-calculator', ns: 'ddr' },
  { file: 'tools/compounding-calculator.html', path: '/tools/compounding-calculator', ns: 'comp' },
];

const META = {
  "/tools": {
    "tr": {
      "title": "Ücretsiz Trading ve Prop Firma Araçları | Wawe Journal",
      "description": "Ücretsiz trading hesaplayıcıları: pozisyon büyüklüğü ve lot hesaplama, risk of ruin, prop firma drawdown ve challenge geçme olasılığı. Kayıt gerekmez."
    },
    "de": {
      "title": "Kostenlose Trading- & Prop-Firm-Rechner | Wawe Journal",
      "description": "Kostenlose Trading-Rechner: Positionsgröße, Risk of Ruin, Prop-Firm-Drawdown und Bestehensquote der Challenge. Läuft im Browser, ganz ohne Anmeldung."
    }
  },
  "/tools/position-size-calculator": {
    "tr": {
      "title": "Pozisyon Büyüklüğü ve Lot Hesaplama | Wawe Journal",
      "description": "Ücretsiz pozisyon büyüklüğü hesaplama: bakiye, işlem başına risk ve stop loss'tan forex ve altın için lot hesapla. Aşağı yuvarlanır, gerçek risk limitini aşmaz."
    },
    "de": {
      "title": "Positionsgrößenrechner (Forex & Gold) | Wawe Journal",
      "description": "Kostenloser Positionsgrößenrechner: Lotgröße berechnen für Forex und Gold aus Kontostand, Risiko pro Trade und Stop Loss. Abgerundet, damit dein Risiko passt."
    }
  },
  "/tools/leverage-calculator": {
    "tr": {
      "title": "Kaldıraç ve Marjin Hesaplama (Forex, Altın) | Wawe Journal",
      "description": "Ücretsiz kaldıraç hesaplama: forex ya da altın işleminin istediği marjini, efektif kaldıracını, serbest marjinini ve stop-out'a kaç pip kaldığını gör."
    },
    "de": {
      "title": "Hebelrechner & Margin-Rechner (Forex, Gold) | Wawe Journal",
      "description": "Kostenloser Hebelrechner: Margin für Forex- und Gold-Trades berechnen, dazu effektiver Hebel, freie Margin und wie viele Pips bis zum Stop-out bleiben."
    }
  },
  "/tools/consistency-rule-calculator": {
    "tr": {
      "title": "Prop Firma Tutarlılık Kuralı Hesaplama | Wawe Journal",
      "description": "Ücretsiz tutarlılık kuralı hesaplayıcı: en iyi günün %15–%50 sınırını aşıyor mu, ne kadar daha kâr gerekiyor, tek günde en fazla ne kadar kazanabilirsin."
    },
    "de": {
      "title": "Konsistenzregel-Rechner für Prop Firms | Wawe Journal",
      "description": "Kostenloser Konsistenzregel-Rechner: Prüfe, ob dein bester Tag eine 15–50-%-Regel bricht, wie viel Gewinn noch fehlt und wie groß dein nächster Tag sein darf."
    }
  },
  "/tools/pip-value-calculator": {
    "tr": {
      "title": "Pip Değeri Hesaplama (Forex, Altın, Gümüş) | Wawe Journal",
      "description": "Ücretsiz pip değeri hesaplama: forex pariteleri, altın ve gümüşte lot başına ve kendi lotun için pip değeri; giriş ve çıkıştan USD kâr/zarar hesapla."
    },
    "de": {
      "title": "Pipwert-Rechner (Forex, Gold, Silber) | Wawe Journal",
      "description": "Kostenloser Pipwert-Rechner für Forex, Gold und Silber: Pipwert pro Lot und für deine Lotgröße, dazu Gewinn oder Verlust in USD aus Einstieg und Ausstieg."
    }
  },
  "/tools/drawdown-recovery-calculator": {
    "tr": {
      "title": "Drawdown Geri Dönüş Hesaplama | Wawe Journal",
      "description": "Ücretsiz drawdown hesaplama: bir kayıptan sonra başa baş için gereken kazancı ve işlem başı risk ve R ile bunun kaç kazançlı işlem sürdüğünü gör."
    },
    "de": {
      "title": "Drawdown-Recovery-Rechner | Wawe Journal",
      "description": "Kostenloser Drawdown-Rechner: Welchen Gewinn brauchst du nach einem Verlust bis zum Break-even, und wie viele Gewinntrades sind das bei deinem Risiko und CRV?"
    }
  },
  "/tools/compounding-calculator": {
    "tr": {
      "title": "Bileşik Getiri Hesaplama (Trader'lar için) | Wawe Journal",
      "description": "Ücretsiz bileşik getiri hesaplama: başlangıç bakiyesi, günlük, haftalık, aylık ya da yıllık getiri ve para ekleme ile son bakiye, kâr ve dönem tablosu."
    },
    "de": {
      "title": "Zinseszinsrechner für Trader | Wawe Journal",
      "description": "Kostenloser Zinseszinsrechner: Endstand, Gesamtgewinn und Tabelle pro Periode aus Startbetrag, täglicher, wöchentlicher, monatlicher oder jährlicher Rendite."
    }
  },
  "/tools/risk-of-ruin-calculator": {
    "tr": {
      "title": "İflas Riski Hesaplama (Risk of Ruin) | Wawe Journal",
      "description": "Ücretsiz iflas riski hesaplama: kazanma oranın, risk-ödül ve işlem başına riskinle bir kayıp serisinin hesabını drawdown limitine indirme olasılığını gör."
    },
    "de": {
      "title": "Risk-of-Ruin-Rechner für Trader | Wawe Journal",
      "description": "Kostenloser Risk-of-Ruin-Rechner: Wie wahrscheinlich bringt eine Verlustserie dein Konto ans Drawdown-Limit? Aus Trefferquote, CRV und Risiko pro Trade."
    }
  },
  "/tools/prop-firm-drawdown-calculator": {
    "tr": {
      "title": "Prop Firma Drawdown ve Günlük Kayıp Hesaplama | Wawe Journal",
      "description": "Ücretsiz prop firma drawdown hesaplama: günlük kayıp limitin, statik ya da trailing max drawdown seviyen ve bugün kalan payın. FTMO, FundedNext, FundingPips."
    },
    "de": {
      "title": "Prop-Firm Drawdown-Rechner & Tagesverlust | Wawe Journal",
      "description": "Kostenloser Prop-Firm Drawdown-Rechner: dein Tagesverlustlimit, statischer oder Trailing-Max-Drawdown und Spielraum für heute. Presets für FTMO und FundingPips."
    }
  },
  "/tools/prop-firm-pass-probability": {
    "tr": {
      "title": "Prop Challenge Geçme Olasılığı Hesaplama | Wawe Journal",
      "description": "Challenge geçme olasılığını hesapla: kazanma oranı, ortalama kazanç ve kayıp, risk ve günlük işlem sayını gir; Monte Carlo geçme ve elenme oranlarını gösterir."
    },
    "de": {
      "title": "Prop-Challenge bestehen: Wahrscheinlichkeit | Wawe Journal",
      "description": "Challenge bestehen – mit welcher Wahrscheinlichkeit? Trefferquote, Ø-Gewinn und -Verlust, Risiko und Trades pro Tag eingeben; Monte Carlo zeigt deine Chancen."
    }
  },
  '/': {
    tr: {
      title: 'Wawe Journal – Ücretsiz İşlem Günlüğü ve Backtest Uygulaması',
      description: "Forex, kripto ve prop firma trader'ları için ücretsiz işlem günlüğü. Her işlemi kaydet, AI koça neyin işe yaradığını sor, piyasayı mum mum yeniden oynat.",
    },
    de: {
      title: 'Wawe Journal – Kostenloses Trading-Journal & Backtesting-App',
      description: 'Kostenloses Trading-Journal für Forex-, Krypto- und Prop-Firm-Trader: Trades erfassen, den KI-Coach fragen und den Markt Kerze für Kerze abspielen.',
    },
  },
  '/about': {
    tr: {
      title: "Hakkımızda – Wawe Journal, Trader'lar için İşlem Günlüğü",
      description: 'Wawe Journal, bağımsız bir geliştiricinin kurduğu işlem günlüğü. İşlemlerini kaydet, performansını analiz et ve piyasayı mum mum yeniden oynat.',
    },
    de: {
      title: 'Über uns – Wawe Journal, das Trading-Journal für Trader',
      description: 'Wawe Journal ist ein unabhängiges Trading-Journal eines Solo-Entwicklers. Trades erfassen, Performance analysieren und den Markt Kerze für Kerze abspielen.',
    },
  },
  '/contact': {
    tr: {
      title: 'İletişim – Wawe Journal Destek ve Geri Bildirim',
      description: 'Hesabın, içe aktarma, cTrader senkronu veya ödeme konusunda yardım için support@wawejournal.com adresine yaz. Hafta içi 24 saat içinde yanıtlıyoruz.',
    },
    de: {
      title: 'Kontakt – Wawe Journal Support und Feedback',
      description: 'Hilfe zu Konto, Import, cTrader-Sync oder Abrechnung: schreib an support@wawejournal.com. Wir antworten werktags innerhalb von 24 Stunden.',
    },
  },
  '/pricing': {
    tr: {
      title: "Fiyatlar: Ücretsiz Plan, Pro ayda $8,25’ten | Wawe Journal",
      description: "Wawe Journal fiyatları: işlem günlüğü, analiz, backtest ve prop firma takibi için ücretsiz Starter; Pro aylık $12 veya yıllık $99. Özellikleri karşılaştır.",
    },
    de: {
      title: "Preise: Gratis-Plan & Pro ab 8,25 $/Monat | Wawe Journal",
      description: "Wawe Journal Preise: kostenloser Starter für Trading-Journal, Analysen, Backtesting und Prop-Firm-Tracking, Pro für 12 $/Monat oder 99 $/Jahr. Funktionen im Vergleich.",
    },
  },
  '/prop-firm-tracker': {
    tr: {
      title: "Prop Firma Takibi: Günlük Kayıp ve Düşüş | Wawe Journal",
      description: "FTMO, FundedNext, FundingPips veya özel bir challenge’ı Wawe Journal’da takip et: günlük kayıp, maksimum düşüş, kâr hedefi ve geçme olasılığı, kendi işlemlerinden.",
    },
    de: {
      title: "Prop-Firm-Tracker: Tagesverlust & Drawdown | Wawe Journal",
      description: "Verfolge FTMO, FundedNext, FundingPips oder eine eigene Challenge: Tagesverlust, maximaler Drawdown, Gewinnziel und Bestehenswahrscheinlichkeit.",
    },
  },
  '/backtesting': {
    tr: {
      title: "Ücretsiz Backtest Yazılımı ve Mum Replay | Wawe Journal",
      description: "Forex, altın ve kripto için ücretsiz backtest: piyasayı sentetik veya gerçek cTrader verisiyle mum mum replay et, SL/TP ile işlem yap, sonuçları incele.",
    },
    de: {
      title: "Kostenlose Backtesting-Software mit Replay | Wawe Journal",
      description: "Backteste Forex, Gold und Krypto kostenlos: Replay Kerze für Kerze mit synthetischen oder echten cTrader-Daten, Trades mit SL/TP, Auswertung im Journal.",
    },
  },
  '/ai-trading-coach': {
    tr: {
      title: "AI Trading Koçu: İşlemlerini Bilen Koç | Wawe Journal",
      description: "Wawe Journal’ın AI işlem koçu kendi günlüğünden yanıtlar: saate göre kazanma oranı, stop’suz işlem maliyeti, aşırı işlem, prop limitleri. Her planda ücretsiz.",
    },
    de: {
      title: "KI-Trading-Coach, der deine Trades kennt | Wawe Journal",
      description: "Der KI-Trading-Coach von Wawe Journal antwortet aus deinem Journal: Gewinnrate nach Uhrzeit, Kosten ohne Stop, Overtrading, Prop-Limits. In jedem Plan gratis.",
    },
  },
  '/affiliate': {
    tr: {
      title: "Ortaklık Programı: Her Yeni Abonede Kazan | Wawe Journal",
      description: "Wawe Journal partner programına katıl: kitlene Pro için indirim sun, her yeni abonede komisyon kazan. Oran seninle belirlenir, ödeme BTC veya LTC ile.",
    },
    de: {
      title: "Partnerprogramm: Verdiene an jedem neuen Abo | Wawe Journal",
      description: "Werde Wawe Journal Partner: Gib deiner Community Rabatt auf Pro und verdiene an jedem neuen Abo. Satz individuell vereinbart, Auszahlung in BTC oder LTC.",
    },
  },
};

/** index-i18n.js'i vm'de çalıştırıp o dilin t() fonksiyonunu döndürür. */
export function loadTranslator(i18nSource, lang) {
  const store = { ww_language: lang };
  const sandbox = {
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    document: {
      readyState: 'complete',
      documentElement: { lang: 'en', getAttribute: () => null, setAttribute() {} },
      querySelectorAll: () => [],
      querySelector: () => null,
      addEventListener() {},
    },
    location: { pathname: '/', replace() {}, assign() {} },
    console,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(i18nSource, sandbox, { filename: 'index-i18n.js' });
  const i18n = sandbox.window.i18n;
  if (!i18n || i18n.getCurrentLanguage() !== lang) throw new Error(`[localize] index-i18n.js ${lang} dilinde yüklenemedi`);
  return i18n.t;
}

const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escText(s).replace(/"/g, '&quot;');

/**
 * [data-i18n] / [data-i18n-html] taşıyan her öğenin İÇERİĞİNİ t(key) ile değiştirir (öğenin kendisi ve öznitelikleri kalır).
 * İç içe aynı adlı etiketler sayılarak eşleşen kapanış bulunur. Dönüş: { html, replaced, missing[] }
 */
export function translateMarkup(html, t, enT) {
  const OPEN = /<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*?)\sdata-i18n(-html)?="([^"]+)"([^>]*)>/g;
  let out = '';
  let pos = 0;
  let replaced = 0;
  const missing = [];
  OPEN.lastIndex = 0;
  let m;
  while ((m = OPEN.exec(html))) {
    const [openTag, tag, , isHtml, key] = m;
    const contentStart = m.index + openTag.length;
    // eşleşen kapanış etiketi
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
    re.lastIndex = contentStart;
    let depth = 1;
    let close = null;
    let x;
    while ((x = re.exec(html))) {
      if (x[0].endsWith('/>')) continue;
      depth += x[1] ? -1 : 1;
      if (depth === 0) { close = x; break; }
    }
    if (!close) continue; // kapanışsız (bozuk) öğe: dokunma
    const v = t(key);
    if (typeof v !== 'string' || v === key) { missing.push(key); continue; }
    if (enT && enT(key) === v) missing.push(key); // çevrilmemiş (İngilizceye düşmüş) anahtar
    out += html.slice(pos, contentStart) + (isHtml ? v : escText(v));
    pos = close.index;
    OPEN.lastIndex = close.index;
    replaced++;
  }
  out += html.slice(pos);
  return { html: out, replaced, missing };
}

/**
 * Yapılandırılmış veri (JSON-LD, PageLayout @graph) o dile: WebPage adı / açıklaması / inLanguage / adresi, breadcrumb adı ve
 * adresleri, FAQPage soru ve cevapları (`pg.<ns>.faq.<i>.q|a`; sayfa SSS'si ile aynı sıra, tests/localize-pages.test.js).
 * Çevirisi olmayan alan İngilizce kalır; site geneli düğümler (#website, #organization) değişmez.
 */
export function localizeJsonLd(html, { lang, path: pagePath, ns, t, title, description }) {
  const enUrl = urlFor('en', pagePath), url = urlFor(lang, pagePath), enHome = urlFor('en', '/'), home = urlFor(lang, '/');
  const str = (k) => { const v = t(k); return typeof v === 'string' && v !== k ? v : null; };
  const plain = (v) => v.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const mapUrl = (v) => (v === enUrl ? url : v.startsWith(enUrl + '#') ? url + v.slice(enUrl.length) : v === enHome ? home : v);
  return html.replace(/(<script type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (all, open, body, close) => {
    let j;
    try { j = JSON.parse(body); } catch (e) { return all; }
    const nodes = Array.isArray(j['@graph']) ? j['@graph'] : [j];
    for (const n of nodes) {
      if (n['@type'] === 'WebPage' && (n.url === enUrl || String(n['@id'] || '').startsWith(enUrl))) {
        if (n.url) n.url = mapUrl(n.url);
        if (n['@id']) n['@id'] = mapUrl(n['@id']);
        if (n.breadcrumb && n.breadcrumb['@id']) n.breadcrumb['@id'] = mapUrl(n.breadcrumb['@id']);
        if (title) n.name = title;
        if (description) n.description = description;
        n.inLanguage = lang;
      } else if (n['@type'] === 'BreadcrumbList' && Array.isArray(n.itemListElement)) {
        if (n['@id']) n['@id'] = mapUrl(n['@id']);
        const last = n.itemListElement[n.itemListElement.length - 1];
        for (const it of n.itemListElement) {
          if (typeof it.item !== 'string') continue;
          // Ara seviye yerelleştirilmiş bir sayfaysa (ör. /tools): o dildeki adresi ve o sayfanın crumb adı
          const mid = it !== last && PAGES.find((pg) => pg.ns && pg.path !== pagePath && urlFor('en', pg.path) === it.item);
          if (mid) {
            it.item = urlFor(lang, mid.path);
            const name = str(`pg.${mid.ns}.crumb`);
            if (name) it.name = plain(name);
          } else it.item = mapUrl(it.item);
        }
        const crumb = ns && str(`pg.${ns}.crumb`);
        if (last && crumb) last.name = plain(crumb);
      } else if (n['@type'] === 'WebApplication' && ns) {
        // Hesaplayıcılar (/tools/*): ad ve açıklama pg.<ns>.app_name / app_desc, adres ve dil o sürüme
        if (n.url) n.url = mapUrl(n.url);
        if (n['@id']) n['@id'] = mapUrl(n['@id']);
        const an = str(`pg.${ns}.app_name`), ad = str(`pg.${ns}.app_desc`);
        if (an) n.name = plain(an);
        if (ad) n.description = plain(ad);
        n.inLanguage = lang;
      } else if (n['@type'] === 'FAQPage' && ns && Array.isArray(n.mainEntity)) {
        if (n['@id']) n['@id'] = mapUrl(n['@id']);
        n.mainEntity.forEach((q, i) => {
          const qt = str(`pg.${ns}.faq.${i}.q`), at = str(`pg.${ns}.faq.${i}.a`);
          if (qt) q.name = plain(qt);
          if (at && q.acceptedAnswer) q.acceptedAnswer.text = plain(at);
        });
      }
    }
    return open + JSON.stringify(j).replace(/</g, '\\u003c') + close;
  });
}

function setMeta(html, { lang, title, description, url }) {
  let h = html;
  h = h.replace(/<html\b([^>]*)\slang="[^"]*"/, `<html$1 lang="${lang}" data-locale-page="${lang}"`);
  if (title) {
    h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${escText(title)}</title>`);
    h = h.replace(/(<meta property="og:title" content=")[^"]*(")/, (m, a, b) => a + escAttr(title) + b);
    h = h.replace(/(<meta name="twitter:title" content=")[^"]*(")/, (m, a, b) => a + escAttr(title) + b);
  }
  if (description) {
    h = h.replace(/(<meta name="description" content=")[^"]*(")/, (m, a, b) => a + escAttr(description) + b);
    h = h.replace(/(<meta property="og:description" content=")[^"]*(")/, (m, a, b) => a + escAttr(description) + b);
    h = h.replace(/(<meta name="twitter:description" content=")[^"]*(")/, (m, a, b) => a + escAttr(description) + b);
  }
  if (url) {
    h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, (m, a, b) => a + url + b);
    h = h.replace(/(<meta property="og:url" content=")[^"]*(")/, (m, a, b) => a + url + b);
    // Dile özel paylaşım görseli (scripts/make-og.py → public/og/tr/..., public/og/de/...)
    const ogPath = '/og' + new URL(url).pathname.replace(/\/$/, '') + '.jpg';
    if (ogPath !== '/og.jpg' && fs.existsSync(path.join(process.cwd(), 'public', ogPath))) {
      const ogUrl = 'https://wawejournal.com' + ogPath;
      h = h.replace(/(<meta property="og:image" content=")[^"]*(")/, (m, a, b) => a + ogUrl + b);
      h = h.replace(/(<meta name="twitter:image" content=")[^"]*(")/, (m, a, b) => a + ogUrl + b);
    }
  }
  if (lang !== 'en') {
    const locale = { tr: 'tr_TR', de: 'de_DE' }[lang];
    h = h.replace(/(<meta property="og:site_name"[^>]*>)/, `$1<meta property="og:locale" content="${locale}" />`);
  }
  return h;
}

export const urlFor = (lang, p) => SITE + (lang === 'en' ? p : `/${lang}${p === '/' ? '/' : p}`);

function hreflangLinks(p) {
  return (
    ['en', ...LANGS].map((l) => `<link rel="alternate" hreflang="${l}" href="${urlFor(l, p)}" />`).join('') +
    `<link rel="alternate" hreflang="x-default" href="${urlFor('en', p)}" />`
  );
}

/** dist/<lang>/ altındaki gerçek sayfaların İngilizce karşılık yolları: tr/blog.html → /blog, tr/index.html → / */
function localizedPaths(distDir, lang) {
  const out = new Set(PAGES.map((pg) => pg.path));
  const root = path.join(distDir, lang);
  const walk = (dir, rel = '') => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), r);
      else if (e.name.endsWith('.html')) out.add(('/' + r.replace(/\.html$/, '')).replace(/(^|\/)index$/, '$1') || '/');
    }
  };
  walk(root);
  return out;
}

/** Astro'nun dil klasörüne kendisi ürettiği sayfalar (PAGES'in kopyaları hariç): ['tr/blog.html', 'tr/blog/x.html'] */
function nativePages(distDir, lang) {
  const copies = new Set(PAGES.map((pg) => (pg.path === '/' ? `${lang}/index.html` : `${lang}${pg.path}.html`)));
  const list = [];
  const walk = (dir, rel) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const r = `${rel}/${e.name}`;
      if (e.isDirectory()) walk(path.join(dir, e.name), r);
      else if (e.name.endsWith('.html') && !copies.has(r)) list.push(r);
    }
  };
  walk(path.join(distDir, lang), lang);
  return list;
}

/** Blog yazılarının bu dildeki adresi (slug'lar çevrildiği için yol aynı değil): /blog/how-to-x → /tr/blog/x-nasil */
function blogSlugs(distDir, lang) {
  const out = new Map();
  const dir = path.join(distDir, 'blog');
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
    const alt = fs.readFileSync(path.join(dir, f), 'utf8').match(new RegExp(`<link rel="alternate" hreflang="${lang}" href="https?://[^/"]+(/[^"]*)"`));
    if (alt) out.set('/blog/' + f.replace(/\.html$/, ''), alt[1]);
  }
  return out;
}

/** Bu dilde karşılığı olan sayfalara giden iç linkleri dile çevirir: href="/about" → href="/tr/about" */
function localizeLinks(html, lang, targets = new Set(PAGES.map((pg) => pg.path)), slugs = new Map()) {
  return html.replace(/href="(\/[^"#?]*)((?:[#?][^"]*)?)"/g, (all, p, rest) => {
    const clean = p.replace(/\.html$/, '').replace(/^\/index$/, '/');
    if (slugs.has(clean)) return `href="${slugs.get(clean)}${rest}"`;
    if (!targets.has(clean)) return all;
    return `href="${clean === '/' ? `/${lang}/` : `/${lang}${clean}`}${rest}"`;
  });
}

const insertHead = (html, snippet) => html.replace(/<head>/i, `<head>${snippet}`);

export function localizeDist(distDir, i18nSource, log = console.log) {
  const enT = loadTranslator(i18nSource, 'en');
  const report = [];
  for (const lang of LANGS) {
    const t = loadTranslator(i18nSource, lang);
    // Astro'nun ürettiği dil sayfaları önce listelenir (PAGES kopyaları yazılmadan; ikinci derlemede de doğru kalsın)
    const native = nativePages(distDir, lang);
    const targets = localizedPaths(distDir, lang);
    const slugs = blogSlugs(distDir, lang);
    for (const pg of PAGES) {
      const src = path.join(distDir, pg.file);
      if (!fs.existsSync(src)) throw new Error(`[localize] ${pg.file} yok`);
      const en = fs.readFileSync(src, 'utf8');
      const { html: body, replaced, missing } = translateMarkup(en, t, enT);
      const meta = (META[pg.path] || {})[lang] || {};
      let h = setMeta(localizeJsonLd(body, { lang, path: pg.path, ns: pg.ns, t, ...meta }), { lang, ...meta, url: urlFor(lang, pg.path) });
      h = localizeLinks(h, lang, targets, slugs);
      h = insertHead(h, hreflangLinks(pg.path));
      const outRel = pg.path === '/' ? `${lang}/index.html` : `${lang}${pg.path}.html`;
      fs.mkdirSync(path.dirname(path.join(distDir, outRel)), { recursive: true });
      fs.writeFileSync(path.join(distDir, outRel), h);
      report.push(`${outRel} (${replaced} metin${missing.length ? `, çevirisi eksik: ${[...new Set(missing)].length}` : ''})`);
    }
    let nativeMissing = new Set();
    for (const rel of native) {
      const f = path.join(distDir, rel);
      const { html, missing } = translateMarkup(fs.readFileSync(f, 'utf8'), t, enT);
      missing.forEach((k) => nativeMissing.add(k));
      fs.writeFileSync(f, localizeLinks(html, lang, targets, slugs));
    }
    if (native.length) report.push(`${lang}/ altında Astro sayfası: ${native.length}${nativeMissing.size ? ` (çevirisi eksik: ${[...nativeMissing].join(', ')})` : ''}`);
  }
  // İngilizce sürümlere de hreflang (bir kez; tekrar derlemede çift eklenmesin)
  for (const pg of PAGES) {
    const f = path.join(distDir, pg.file);
    const en = fs.readFileSync(f, 'utf8');
    if (!en.includes('hreflang="x-default"')) fs.writeFileSync(f, insertHead(en, hreflangLinks(pg.path)));
  }
  const extra = writeLangRedirects(distDir);
  log(`🌍 [localize] ${report.join(' · ')} · _redirects +${extra}`);
}

/**
 * Güvenlik ağı: /tr/ ve /de/ altında yalnızca PAGES ve Astro'nun ürettiği dil sayfaları (blog) var. Göreli bir link ya da eski bir adres /tr/dashboard.html
 * gibi bir yere giderse 404 yerine sayfanın ana sürümüne 301. dist'teki (dil klasörleri dışındaki) her sayfa için
 * hem temiz hem .html adresi yazılır; yerelleştirilmiş sayfalar listeye girmez (onlar gerçek dosya).
 * Cloudflare Pages: _redirects statik dosyadan önce uygulanır → var olan /tr/about'a kural YAZILMAMALI.
 */
function writeLangRedirects(distDir) {
  const pages = [];
  const walk = (dir, rel = '') => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (!rel && (LANGS.includes(e.name) || e.name.startsWith('_') || e.name.startsWith('.'))) continue;
        walk(path.join(dir, e.name), r);
      } else if (e.name.endsWith('.html')) {
        pages.push('/' + r.replace(/\.html$/, ''));
      }
    }
  };
  walk(distDir);
  const lines = ['', '# --- scripts/localize.mjs: /tr/ ve /de/ altında olmayan sayfalar ana sürüme (otomatik) ---'];
  for (const lang of LANGS) {
    const localized = localizedPaths(distDir, lang);
    for (const p of pages.sort()) {
      const clean = p === '/index' ? '/' : p;
      if (localized.has(clean) || p === '/404') continue;
      // Sayfanın bu dilde başka adlı bir sürümü varsa (çevrilmiş blog slug'ı) oraya: /tr/blog/how-to-x → /tr/blog/x-nasil
      const en = fs.readFileSync(path.join(distDir, `${p.slice(1)}.html`), 'utf8');
      const alt = en.match(new RegExp(`<link rel="alternate" hreflang="${lang}" href="https?://[^/"]+(/[^"]*)"`));
      if (alt && alt[1] !== `/${lang}${clean}`) {
        lines.push(`/${lang}${p}.html ${alt[1]} 301`, `/${lang}${p} ${alt[1]} 301`);
        continue;
      }
      // Hedef temiz adres: "/x.html" hedefi Cloudflare'de bir 308 daha ekliyordu (Search Console "Yönlendirmeli sayfa")
      lines.push(`/${lang}${p}.html ${clean} 301`, `/${lang}${p} ${clean} 301`);
    }
  }
  const file = path.join(distDir, '_redirects');
  const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const marker = lines[1];
  const base = prev.includes(marker) ? prev.slice(0, prev.indexOf(marker)).replace(/\n+$/, '') : prev.replace(/\n+$/, '');
  fs.writeFileSync(file, base + '\n' + lines.join('\n') + '\n');
  return lines.length - 2;
}

export function localizeIntegration() {
  let publicDir = path.resolve('public');
  return {
    name: 'ww-localize',
    hooks: {
      'astro:config:done': ({ config }) => { publicDir = fileURLToPath(config.publicDir); },
      'astro:build:done': async ({ dir }) => {
        const distDir = typeof dir === 'string' ? dir : fileURLToPath(dir);
        localizeDist(distDir, fs.readFileSync(path.join(publicDir, 'index-i18n.js'), 'utf8'));
      },
    },
  };
}
