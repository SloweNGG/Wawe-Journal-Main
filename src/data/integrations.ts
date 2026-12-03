// Entegrasyon sayfalarının dil sürümleri (hreflang).
//  - EN: src/pages/integrations/*.astro      → /integrations, /integrations/<slug>
//  - TR: src/pages/tr/integrations/*.astro   → /tr/integrations, /tr/integrations/<slug>
// İki dil aynı iddiaları taşır: bir sayfanın içeriği değişirse diğer dildeki karşılığı da güncellenmeli
// (kaynak kod dosyaları İngilizce sayfaların başındaki yorumlarda).
const SITE = 'https://wawejournal.com';

export const INTEGRATION_SLUGS = ['binance', 'bybit', 'csv-excel', 'interactive-brokers', 'metatrader', 'oanda', 'tradingview', 'tradovate', 'xtb'] as const;

/** hreflang bağlantıları: en, tr, x-default (= en). slug yoksa merkez sayfa (/integrations). */
export function integrationAlternates(slug?: (typeof INTEGRATION_SLUGS)[number]) {
  const p = '/integrations' + (slug ? `/${slug}` : '');
  return [
    { hreflang: 'en', href: SITE + p },
    { hreflang: 'tr', href: `${SITE}/tr${p}` },
    { hreflang: 'x-default', href: SITE + p },
  ];
}
