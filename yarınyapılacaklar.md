# Yarın yapılacaklar

Son durum (2026-12-02): her şey push edildi. Testler 1304/1304, derleme temiz.
Ayrıntılı geçmiş: `PROJECT_OVERVIEW.md` (§4, §5.7, §7.3, §8, §9).

## 1 Aralık gecesi yapılanlar (1→2 Aralık 2026)

Commit'ler: `25c71f9b`, `74574436`, `6ebebc1e`, `d7b817b4`, bu dosyanın güncellemesi (hepsi push edildi).

- **Çapraz parite K/Z** (`public/interface/shared/fx-rates.js`, `WwFx`): EURJPY, GBPJPY, AUDCAD, EURGBP gibi paritelerde
  K/Z hesap para birimine çevrilir (24 saat önbellekli kur + çevrimdışı tablo). Hızlı Ekle ve `/add-trade` kullanır.
- **`/add-trade`**: tüm metinler TR/EN/DE, emojiler yerine SVG ikon.
- **Giriş sayfaları** (`public/auth-core.js`, `WwAuthCore`): login, register ve forgot-password tek çekirdekte
  (~450 satır tekrar silindi). `?plan=` ve `?next=partner` Google dönüşünde de korunur (`ww_oauth_intent`, 15 dk).
- **Hata bildir**: her zaman başarısız olan `system_settings` yedekleri kaldırıldı; gönderim başarısız olursa form
  korunur, "Raporu kopyala" ve e-postayla gönder kutusu çıkar.
- **Backtest Faz E (altyapı, açılmadı)**: `scripts/candles/` içe aktarıcı (ay dosyası, gün defteri, kilit, kalite
  kontrolü, lisans kapısı), gece işi `.github/workflows/candles-archive.yml` (ayar girilene kadar boşta),
  `bt-archive.js` mum kaynağı, hesap penceresinde pasif "Hazır piyasa arşivi" seçeneği,
  migration `202612010001` + rollback (uygulanmadı). Sentetik veri asla piyasa verisi gibi görünmez.
- **Paylaşım kartı** (`public/components/share-card/`): `/trades` ve takvim gün penceresinde "Paylaş"; PNG kart,
  Tutar / R / Pip modları (son ikisinde para yok), "Verified" rozeti yalnızca broker senkronlu işlemlerde.
- **Çeviri sayfaları**: pricing, prop-firm-tracker, backtesting, ai-trading-coach, affiliate → `/tr/` ve `/de/`
  (317 metin × 3 dil), Google için yapılandırılmış veri (SSS şeması) de çevrildi.
- **Ekonomik takvim hatası**: sunucu hata dönünce rozet her saniye yeniden istek atıyordu (10 sn'de 22 istek);
  artık 30 sn'den 15 dk'ya katlanan bekleme var. Ölçüm aracındaki "canlıya kaçak" uyarısı da bu yüzdendi.
- **Hız**: backtest listesi grafik kütüphanesini beklemiyor (8,2 → ~7,7–8,0 sn). Strategies için bildirilen
  3,76 sn tekrarlanmadı (~6,9 sn); asıl hız işi aşağıda açık.
- **Testler**: `fx-rates`, `auth-core`, `candles-archive`, `share-card`, `localize-pages` + takvim ve şema testleri.
  Toplam 1304/1304. `PROJECT_OVERVIEW.md` güncellendi.

## 0. Önce
- [x] `git push` (2026-12-02 gecesi yapıldı) → Cloudflare Pages panelinde deploy'un bittiğini kontrol et
- [ ] Canlıda kontrol:
  - [ ] Google ile giriş: `/login?plan=yearly` → Google → `/settings?plan=yearly#panel-plan` açılıyor mu
  - [ ] `/register?next=partner` → Google → `/my-earnings#apply`
  - [ ] `/trades` → bir işlemde "Paylaş" → PNG indir / görseli kopyala
  - [ ] `/calendar` → bir gün → "Günü paylaş"
  - [ ] `/tr/pricing`, `/de/pricing` ve diğer 4 sayfa Türkçe / Almanca açılıyor mu
  - [ ] `/report-bug` normal gönderim hâlâ çalışıyor mu
  - [ ] Hızlı Ekle'de bir EURJPY işlemi: K/Z hesap para biriminde makul mü
- [ ] Search Console: yeni `/tr/` ve `/de/` sayfalarını dizine ekleme iste (sitemap zaten güncel)

## 1. Hız (asıl iş)
- [ ] Backtest ve Strategies'te LCP'nin neden geç olduğunu bul. Lighthouse'un LCP öğesi denetimi hata veriyor:
      Chrome Performance kaydıyla (aynı makinede, sahte oturum) hangi öğe ve neyi bekliyor bak.
- [ ] Backtest: hesap listesi ekranında replay modüllerini (bt-draw, bt-ind, bt-look, bt-stats, bt-layout, bt-desk,
      bt-fsedit, yaklaşık 5 bin satır) yükleme; hesap açılınca yükle. Backtest smoke testleriyle birlikte yap.
- [ ] Her değişiklikten önce ve sonra aynı makinede en az 4 çalıştırma ölç (tek ölçüme güvenme: 2026-12-01'deki
      "3,76 sn" sonucu tekrarlanmadı).
  - Ölçüm: `node scripts/perf/cf-serve.mjs dist 8788` + `PERF_DIR=../perf-tools node scripts/perf/lighthouse.mjs --mock --pages backtest,strategies --runs 4`
  - Şimdiki değerler: backtest ~7,7–8,0 sn, strategies ~6,9 sn

## 2. Backtest arşivi (Wawe Archive) — karar senin

**Gece işi nedir?** `.github/workflows/candles-archive.yml`: GitHub her gece 02:00'de (UTC) kendi sunucusunda bu işi
çalıştırır, işin görevi arşive bir önceki günün 1 dakikalık mumlarını eklemek. Şu an ayarlar girilmediği için her gece
"atlandı" olarak kapanır: hiçbir şey yazmaz, GitHub dakikası harcamaz, hata e-postası göndermez. Push etmek zararsız.

**Çalışması için girilecek ayarlar** (arşivi açmaya karar verince): GitHub → depo → **Settings** → **Secrets and variables** → **Actions**
- Variables (değişken):
  - `CANDLES_SOURCE` → veri sağlayıcının adapter adı (ör. `custom-http`)
  - `CANDLES_HTTP_PROVIDER` → sağlayıcının kısa adı (dosyalara ve gün defterine yazılır)
- Secrets (gizli):
  - `SUPABASE_URL` → `https://odasapyhtdopbnlfhwde.supabase.co`
  - `SUPABASE_SECRET_KEY` → Supabase service role / secret key (Supabase panelinden; asla depoya yazma)
  - `CANDLES_HTTP_URL` → sağlayıcının veri adresi şablonu (ayrıntı: `scripts/candles/README.md`)
  - `CANDLES_HTTP_TOKEN` → sağlayıcının API anahtarı
- Girdikten sonra ilk çalıştırma elle: Actions → "Candle archive import" → Run workflow → `backfill` + başlangıç ayı.
  İstersen önce `dry_run` işaretli dene (veriyi çeker ve kontrol eder, hiçbir şey yazmaz).
- [ ] Lisanslı veri kaynağını seç (forex/altın için; Binance verisi ticari kullanıma kapalı, Dukascopy yok)
- [ ] Kaynak seçilince: adaptörü yaz (`scripts/candles/lib/sources/`), `bt-symbols.js`'te sembolleri `enabled: true` yap
- [ ] Canlıya alma sırası (her adım onayla):
  1. [ ] Tam yedek
  2. [ ] `supabase/migrations/202612010001_backtest_archive_source.sql`
  3. [ ] GitHub: `CANDLES_SOURCE` değişkeni + `SUPABASE_URL` / `SUPABASE_SECRET_KEY` secret'ları
  4. [ ] Bir kez backfill (Actions → Candle archive import → backfill)
  5. [ ] Arşivi üyelere aç: `202610180007_candles_open_to_members.sql` (lisans onay satırı)

## 3. Küçük işler
- [ ] Hata bildir sayfası: destek durumu rozeti üyelerde hep "çevrimiçi" görünüyor
      (`system_settings` admin-only). Düzeltmek yeni bir RPC = migration ister.
- [ ] Paylaşım kartını telefonda dene (özellikle iPhone'da "Görseli kopyala")
- [ ] Önerilerdeki meta açıklamalardan bazıları 160 karakteri biraz aşıyor (DE pricing, DE/TR prop): istersen kısalt

## 4. Önceki oturumlardan bekleyenler
- [ ] AI koç ve "AI ile Ekle": gerçek bir hesapla ve telefondan gerçek ekran görüntüsüyle dene
- [ ] Admin Web Push: telefonda dene
- [ ] Tradovate: CrossTrade ve NinjaTrader Connect cevaplarını bekle; gerçek bir Performance CSV ile dene
- [ ] MT5 EA'yı MQL5 Market'te yayınla (mql5.com hesabı gerekir)
- [ ] Ekonomik takvim: "Koça sor" etiketi kararı, gerçekleşen değer (actual) için ücretli kaynak kararı
- [ ] SEO: HSTS (Cloudflare paneli), marka profilleri açılınca `sameAs` ve footer
