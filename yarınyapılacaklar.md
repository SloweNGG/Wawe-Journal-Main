# Yarın yapılacaklar

Son durum (2026-12-02): iki yerel commit hazır, push edilmedi: `25c71f9b` ve `74574436`. Testler 1304/1304, derleme temiz.
Ayrıntılı geçmiş: `PROJECT_OVERVIEW.md` (§4, §5.7, §7.3, §8, §9).

## 0. Önce
- [ ] `git push` (master → Cloudflare Pages, birkaç dakikada canlı)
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
