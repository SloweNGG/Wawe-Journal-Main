# Yarın yapılacaklar

## ▶ Sıradaki oturum: önce A (backtest hızı), onaydan sonra B (prop şablonları)

İki iş var, **sırayla**: önce A, A bitip kullanıcı onay verince B. Ayrıntılar bu dosyada: A için §1 (Hız),
B için aşağıdaki "3 Aralık: prop firma şablonları" bölümü.

**Genel kurallar**
- Canlı veritabanına ve Edge Function'lara dokunma.
- Dinamik yüklenen her yerel script `?v=__WW_BUILD_ID__` taşımalı (başta/sonda çift alt çizgi; örnek backtest.js:38).
- Master'a push = birkaç dakikada wawejournal.com'a deploy. Master'a push'tan ve her deploy'dan önce kullanıcıya sor.
- **İşletim sistemi:** Windows'ta Git Bash, `python`, Chrome `C:/Program Files/Google/Chrome/Application/chrome.exe`.
  macOS'ta Terminal, `python3`, Chrome `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
  (Chrome kurulu değilse kullanıcıya sor).

### A. Backtest/LCP hız işi (kod hazır, test edildi)
**Durum (2026-12-03): BİTTİ.** Master'a birleştirildi ve push edildi (`903c330`), deploy canlıda (`backtest.js?v=0eda92e9e7`). Canlıda claude_demo ile 4 kontrol geçti: liste açılıyor (LWC açılıştan önce yüklenmiyor), hesap açılınca grafik + 18 çizim aracı, listeye dönüp yeniden açma, hatırlanan hesapla yenileyince doğrudan replay.

`88317825` tek commit; `wip/prop-firms` dalında prop commit'inin (`26d25e38`) üstünde. Prop commit'i master'a
GELMEMELİ. `88317825` yalnızca backtest/strategies/perf dosyalarına dokunuyor; master'a çakışmasız uygulandığı ve
1311/1311 geçtiği denendi.

1. Dal: `git fetch && git checkout -b perf/backtest-lazy-replay origin/master && git cherry-pick 88317825`,
   sonra `git checkout origin/wip/prop-firms -- yarınyapılacaklar.md` (güncel notlar).
2. `npm run build` + `npm test` (beklenen 1311/1311).
3. Araçlar yoksa depo klasörünün yanına kur:
   `mkdir ../perf-tools && cd ../perf-tools && npm init -y && npm i puppeteer-core@23.11.1 lighthouse@12.2.1 && cd -`
4. Smoke (`run.mjs` kendi sunucusunu açar):
   `npm run build`, `python tests/smoke/make.py` (macOS: `python3`), sonra
   `PP_DIR="$(cd ../perf-tools && pwd)" CHROME="<Chrome yolu>" node tests/smoke/run.mjs`.
   Önceden var olan 7 hata 2026-12-07'de giderildi: smoke tamamen geçmeli (aşağıdaki "Smoke'ta önceden kalan 7 hata").
   Başka hata çıkarsa dur ve bildir.
5. Bu makinede önce/sonra ölç: "önce" = `origin/master` derlemesi, "sonra" = bu dal; ikisi de 4 çalıştırma, sahte
   oturum, canlıya istek 0. Başka makinenin sayılarıyla karşılaştırma. Sunucuyu arka planda açık tut:
   `node scripts/perf/cf-serve.mjs dist 8788`, sonra:
   - `PERF_DIR=../perf-tools node scripts/perf/lighthouse.mjs --mock --pages backtest,strategies --runs 4`
   - aynısı `--no-gpu` ile
   - `PERF_DIR=../perf-tools node scripts/perf/lcp-trace.mjs --pages backtest,strategies --runs 4`
   Her çalıştırma + medyan tabloyla raporla.
6. Bu dosyayı (§1) ve PROJECT_OVERVIEW.md'yi (§5.7 lazy notu, §9 Hız) güncelle, commit et.
7. **Dur, kullanıcıya sor.** Onay gelirse master'a birleştir ve push et. Deploy sonrası canlıda: `/backtest` hesap
   listesi açılıyor mu; hesap açılınca grafik + çizim araçları geliyor mu; listeye dönüp yeniden açınca sorun var mı;
   hatırlanan hesapla yenileyince doğrudan replay açılıyor mu.

Smoke'taki 7 eski hata bu işin parçası değil; ayrı iş (öncelik: look-free, fixes, layout, draw-tools).

### B. Prop firma şablonları (A bitince)
**Durum (2026-12-03): BİTTİ (mt5-bridge / ctrader-sync deploy'u hariç).** Master'a birleştirildi ve push edildi (`903c330..27258d2`), site deploy'u canlıda. `ai-coach` v24 deploy edildi (canlı gövdede yeni prop kodu doğrulandı). Önceki canlı gövdelerin yedeği: `~/WaweJournal-Backups/20261203T093432Z-functions-prop/` (ai-coach v23, mt5-bridge v9, ctrader-sync v23).
**Açık:** `mt5-bridge` (v9) ve `ctrader-sync` (v23) da `_shared/prop-context.ts`'i kullanıyor (senkron sonrası koç uyarıları), ama deploy'ları auto mode tarafından reddedildi. Bu iki fonksiyonun kendi kodu canlıdakiyle aynı; yeniden deploy, yeni prop düzeltmeleriyle birlikte 29 Kasım'da ai-coach'ta zaten canlıya çıkan ortak kodu da (news-perf, econ-calendar, trade-summary, prop haber kuralı) bu iki fonksiyona götürür. Kullanıcı onaylarsa: `npx --yes supabase@3.0.0 functions deploy <ad> --project-ref odasapyhtdopbnlfhwde --use-api --no-verify-jwt --yes`.
`origin/wip/prop-firms` eski (rebase öncesi) hâliyle duruyor; force-push reddedildi. Her şey master'da, dal elle silinebilir.
Dal master'ın (`903c330`) üstüne alındı; çakışmalar (PropRuleFields.astro, drawdown sayfası) master'ın TR/DE çevirileri
korunarak birleştirildi. Commit'ler: `d7e0999` (kod hataları), `e42147b` (şablonlar + motor), koç bağlamı commit'i.
Testler 1333/1333, derleme temiz, araç sayfaları başsız Chrome'da hatasız.

1. `git checkout wip/prop-firms && git pull`. A master'a girdiyse `git rebase origin/master`
   (`88317825` aynı değişiklik olduğu için düşer; bu dosyada çakışma çıkarsa iki bölümü de koru).
2. "3 Aralık: prop firma şablonları" bölümündeki 4 kod hatasını düzelt, her birine test ekle.
3. Şablon değerlerini düzelt: listedeki değerleri doğrudan alma, her firmayı resmi sitesinden yeniden kontrol et.
   Satılmayan ürünleri kaldır, emin olamadığın fazları `verified: false` yap.
4. Pazarlama/SSS'teki şablon ve firma sayılarını güncelle (`index-i18n.js`, `prop-firm-tracker.astro`).
5. `npm test` + `npm run build`, maddeleri işaretle, commit et, `wip/prop-firms`'e push et.
6. Master'a birleştirmeden ve `ai-coach` Edge Function deploy'undan önce kullanıcıya sor.

## 3 Aralık: prop firma şablonları (Gemini'nin işi, DAL: `wip/prop-firms`, master'a ALINMADI)

Gemini şablonları 8'den 34'e çıkardı ve motora yeni kurallar ekledi. Testler 1318/1318 geçiyor, derleme temiz,
ama **bu haliyle canlıya alınmamalı**. Bu dalda ayrıca başka oturumdan kalan backtest/LCP değişiklikleri ayrı
commit olarak duruyor.

Devam etmek için: `git fetch && git checkout wip/prop-firms`

### Kod hataları (düzeltilecek)
- [x] `supabase/functions/_shared/prop-context.ts` `fit(Number(dl.remaining_margin))`: günlük limit yoksa
  `remaining_margin` null → 0 → `avg_losses_until_daily_limit = 0` → koç her eksi günde "limitine 1 kayıp kaldı"
  der (`coach-alerts.ts:105`, `insights.ts:28`). null ise `fit` null dönmeli.
- [x] `prop-calculator.js` `max_calendar_days`: hedefe ulaşmış hesap süre geçince `failed` oluyor. Hedef
  tutturulmuşsa takvim limiti ihlal sayılmamalı. (Şu an hiçbir şablon kullanmıyor.)
- [x] `prop-service.js:652` duraklatma (`daily_loss_action: 'pause'`) hesabında "Günlük limit ihlal edildi"
  bildirimi gidiyor; `daily_loss.action === 'pause'` ise breach bildirimi atlanmalı.
- [x] `prop-templates.js` `makePhase` varsayılanı `verified: true`: önceden FundedNext funded ve Stellar Lite
  `false` idi; "doğrulanmamış kural" uyarısı artık hiç çıkmıyor. Emin olunmayan fazlar `verified: false` olmalı.
- [x] Küçük: min_day_profit varken `max_trading_days` yalnız nitelikli günleri sayıyor; drawdown hesaplayıcı
  tablosu `size_overrides`'ı göstermiyor (Topstep 100K'da %4 yazıyor, doğrusu %3); Monte Carlo pause'u modellemiyor.

### Şablon verisi (resmi kaynaklarla karşılaştırıldı, 2026-12-03)
- [x] Satılmayan ürünler: `e8-classic-2step` (E8'in 2 fazlı ürünü yok), `blueberry-2step` (eski),
  `myfundedfutures-core` (emekli, yalnız 50K), `fundingpips-1step` ("No Longer Offered"). Kaldır veya güncelle.
- [x] FXIFY Classic: hedefler ters (doğrusu F1 %5, F2 %10), min 4 gün; 1-Step min 5 gün.
- [x] GFT 2-Step: F2 hedefi %6. GFT/BrightFunded/Maven/Blueberry: "%0,5 kârlı en az 3 gün" (`min_day_profit_pct: 0.5`).
- [x] Alpha Pro: iki paket karışmış. 8/5 hedef → günlük %4, max %8; 10/5 hedef → günlük %5, max %10.
- [x] Topstep: min 2 gün; tutarlılık = en iyi gün < hedefin %55'i (net kâr değil); günlük limit isteğe bağlı.
- [x] Apex: max kayıp 25K $1.000, 50K $2.000, 100K $3.000, 150K $4.000; PA tutarlılık %50; EOD'da soft günlük limit.
- [x] Tradeify Growth: 150K $5.000; soft günlük limit var; değerlendirmede tutarlılık yok, trailing kilitlenmez; 25K da var.
- [x] TPT: boyutlar 25K/50K/150K, min 3 gün, 25K max $1.000.
- [x] Stellar Lite: min gün 2 (12 Ekim 2026'dan beri; Gemini 5 yazmış).
- [x] The5ers High Stakes: F1 artık %10; boyutlar 2.5K–100K.
- [x] E8: reset UTC değil sunucu saati (UTC+2/+3). Çoğu firmada günlük taban "gün başı bakiye/equity hangisi
  yüksekse"; MT5 sunucuları yaz/kış GMT+2/+3, sabit `Etc/GMT-2/-3` yarım yıl 1 saat kayık.
- [x] Apex, BEM, FundingPips siteleri bot erişimini engelledi; bu değerler orta güvenli → `verified: false`.
- [x] Pazarlama/SSS "33 hazır şablon" diyor (`index-i18n.js`, `prop-firm-tracker.astro`); sayı şablonlarla birlikte güncellenmeli.
- [x] Bitince: testler, derleme, master'a birleştir (`27258d2`), `ai-coach` v24 deploy (2026-12-03). mt5-bridge/ctrader-sync deploy'u açık (yukarıya bak).


**Yeniden kontrolün sonucu (2026-12-03, 4 ajan, resmi siteler/yardım merkezleri; engelleyen sitede engel aşılmadı):**
- Kaldırılan/değişen ürünler: FundingPips 1-Step kaldırıldı; `e8-classic-2step` → `e8-classic-1step` (E8 Classic v2, tek faz
  %8 / %2 / %4); `blueberry-2step` → `blueberry-prime-2step` (%8/%6, %4 günlük, %10); `myfundedfutures-core` →
  `myfundedfutures-pro`; `alpha-pro-2step` → `alpha-pro-8-2step` (%4/%8) + `alpha-pro-10-2step` (%5/%10). Sayı yine 33 / 17 firma.
- Lead'lerden farklı çıkanlar: BrightFunded'da %0,5 kârlı gün kuralı yok (60 sn işlem kuralı); Maven 1-Step'te yok.
  Topstep tutarlılığı hedefin %55'i doğrulandı; günlük limit isteğe bağlı ek ve "pause". Apex PA tutarlılığı %50 (yeni kurallar).
- `verified: false` kalanlar: FundingPips, BEM, Apex, BrightFunded, Tradeify, Take Profit Trader (siteler engelledi),
  E8 One (satın alırken ayarlanıyor), Maven 1-Step (kilit belirsiz), FXIFY 1-Phase (kilit ilk ödemede), MFFU Sim Funded.
- Motora eklenenler: `reset_hour` (gün 17:00/18:00 New York'ta başlar; futures ve FXIFY/GFT/Blueberry), tutarlılık
  `basis: 'profit_target'`, `max_loss_trail_lock_offset` (başlangıç + $100), Monte Carlo'da pause.
- **5 Aralık: eksik kuralların durumu (commit edilmedi, kullanıcı onayı bekliyor):**
  - Kademeli günlük limit `daily_loss_tiers` (Apex PA, 4.0): EOD + Intraday PA, aşılınca `pause`. 100K/150K'nın yalnız ilk kademesi biliniyor.
  - Yumuşak/sert günlük limit `daily_loss_action: 'pause_above_start'`: yeni şablon `takeprofittrader-eod` (34 şablon / 17 firma).
  - Ödeme şartı `payout_rule` (kartta "Ödeme günü x / 5"): Topstep XFA $150+, Apex EOD $100/250/300/350 + asgari bakiye,
    Apex Intraday $100/200/250/300, Tradeify "$100/150/200/250'den fazla" + asgari bakiye. Faz başlangıcından sayılır (son ödeme bilinmiyor).
  - Topstep XFA `balance_display: 'zero_based'`: kart/analitik bakiyeyi $0'dan gösterir, motor gerçek bakiyeyle hesaplar.
  - Yaz saati: Alpha Capital → New York 17:00 (şartlar: "GMT+3 during US daylight saving"). Formda "tz|saat" seçenekleri
    (New York 17:00 / 18:00, Chicago 17:00); şablonun saati artık yalnız kendi saat diliminde uygulanıyor. FundedNext,
    FundingPips, The5ers tarih yayınlamıyor (Europe/Athens kaldı; kullanıcı ABD seçeneğini seçebilir). E8 resmi sayfası karışık.
  - Kalan: "gün başı bakiye/equity hangisi yüksekse" — işlemlerde açılış saati, MT5'te gün başı equity yok; tahmini uyarı kalıyor.
    Mevcut Alpha hesapları DB'de Etc/GMT-2 ile duruyor (hesabı düzenleyip kaydedince düzelir). ai-coach / mt5-bridge /
    ctrader-sync yeniden deploy edilmedikçe koç eski motoru kullanır.
- **Açık kalanlar / modellenmeyenler (3 Aralık listesi):** "gün başı bakiye/equity hangisi yüksekse" tabanı (çoğu forex firması; şimdi
  `day_start_balance` ya da `initial_balance` + `estimated_rules`), Apex PA kademeli günlük limit, Topstep XFA'nın $0
  başlangıç bakiyesi, ödeme şartı olan sabit dolar kârlı günler (Topstep $150, Apex $100–350), TPT EOD planının "başlangıç
  üstünde yumuşak / altında sert" günlük limiti, UTC+2/+3 sunucuların ABD mi AB mi yaz saati kullandığı (resmi kaynak yok).
  Eksik popüler ürünler (istenirse): FTMO Instant, FundedNext Stellar Instant, The5ers 2-Step Plan, Alpha Swing/Direct,
  E8 Pro, BrightFunded 2-Step Classic, Maven Static 1-Step, FXIFY 2-Phase Standard/Pro, GFT 2-Step Premium,
  MFFU Rapid / Rapid EOD, Tradeify Select/Lightning, Blueberry Flex.
---

Önceki durum (2026-12-02): her şey push edildi. Testler 1304/1304, derleme temiz.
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

## 1. Hız (asıl iş) — kod yapıldı, master'a alınmadı

Kod commit `88317825` içinde. Başka bir oturum bunu `wip/prop-firms` dalına, prop commit'inin (`26d25e38`) üstüne
koydu. Bu commit yalnızca backtest/strategies/perf dosyalarına dokunuyor, prop koduna bağımlı değil.

- [x] **LCP'nin nedeni bulundu** (`scripts/perf/lcp-trace.mjs`: CDP ile yavaş 4G + 4x CPU, PerformanceObserver):
  - Backtest: LCP öğesi hesap listesi (boşsa `#bt-accounts-empty > p`). Veriyi bekliyor; `backtest.js` de
    defer sırasında Lightweight Charts ve 8 replay modülünün (~106 KB) arkasında kalıyordu.
  - Strategies: LCP öğesi `h1` başlığı, veri beklemiyor. Görünmez giriş animasyonu (`fadeInContent`, opacity
    .94→1) iki kez başlıyor (CSS'ten, sonra `page-transition.js`'in `.page-enter`'ı). İlk izde başlık 4 çalıştırmanın
    2'sinde 0,5–0,7 sn geç raporlandı; animasyon şüpheli görüldü ama sonraki ölçüm bunu doğrulamadı (aşağıya bkz.).
  - Ölçüm artefaktı: bu Windows makinede başsız Chrome'un GPU yolu ilk kareyi 1–2 sn bloke ediyor (her sayfada,
    çocuk görevi olmayan RunTask). Lighthouse simülasyonu bunu x4 sayıyor (~4 sn). `--disable-gpu` ile kayboluyor;
    `lighthouse.mjs --no-gpu` eklendi. Gerçek kullanıcıda yok; bu yüzden laboratuvar değeri yüksek görünüyor.
- [x] **Backtest:** sayfa yalnızca liste için gerekenleri yüklüyor. LWC ve replay modülleri (bt-layout, desk,
      look, ind, draw, stats, range, fsedit) hesap açılınca `ensureReplayModules()` ile iniyor (WwLazy, sıralı,
      `?v=__WW_BUILD_ID__`). Liste gösterildikten 2,5 sn sonra boşta prefetch var (Save-Data / 2g'de yok).
      Hatırlanan hesapla açılışta yükleme hemen başlar.
- [x] **Strategies:** `.strategies-main` giriş animasyonu kapatıldı (`strategies.css`); etkisi ölçülemedi.
- [x] Testler: 1311/1311 (yeni: `tests/backtest-lazy-replay.test.js`, 7 test), derleme temiz.
- [x] Backtest smoke: 69 senaryonun 62'si temiz (desk, draw, ind, look-pro, stats, orders, multi, layout-phone dahil).
      Canlı istek 0.
- [x] Ölçüm (2026-12-03 gecesi, bu makine, sahte oturum, canlı istek 0; önce = HEAD `6b242c65`, sonra = bu iş,
      ikisi aynı oturumda arka arkaya, 4'er çalıştırma, medyan):

  | | önce | sonra | çalıştırmalar (önce → sonra) |
  |---|---|---|---|
  | Backtest LCP (Lighthouse) | 7,78 sn | 7,87 sn | 7,72 7,86 7,85 7,51 → 7,48 7,94 8,00 7,80 |
  | Backtest LCP (Lighthouse `--no-gpu`) | 7,70 sn | 7,48 sn | 7,76 7,83 7,36 7,64 → 7,58 7,30 7,38 7,87 |
  | Backtest TBT (Lighthouse) | 2881 ms | 2101 ms | |
  | Backtest TBT (`--no-gpu`) | 466 ms | 336 ms | |
  | Backtest LCP (lcp-trace, gerçek Chrome) | 4,82 sn | 4,63 sn | 4,27 4,93 4,83 4,82 → 5,07 4,18 5,22 4,16 |
  | Backtest FCP (lcp-trace) | 3,29 sn | 2,80 sn | |
  | Strategies LCP (Lighthouse) | 6,93 sn | 6,95 sn | 6,96 6,90 4,49 7,04 → 6,93 6,97 6,91 7,08 |
  | Strategies LCP (`--no-gpu`) | 3,40 sn | 3,39 sn | |
  | Strategies LCP (lcp-trace) | 2,83 sn | 3,09 sn | 2,72 3,52 2,66 2,93 → 4,56 3,00 3,18 2,72 |

  **Sonuç:**
  - Backtest: ana iş parçacığı belirgin hafifledi (TBT −%27), FCP −0,5 sn. LCP ise gürültü içinde kaldı
    (−0,2 sn ile +0,1 sn arası). Liste LWC'yi artık beklemiyor; LCP'yi belirleyen şey oturum → veri zinciri.
  - Strategies: ölçülebilir fark yok. Animasyon hipotezi **doğrulanmadı**: "sonra" çalıştırmasının birinde
    (#3), animasyon kapalıyken de h1, FCP'den (navbar metni) 0,6 sn sonra boyandı. CSS değişikliği zararsız ama
    kanıtsız; ya geri al ya da asıl nedeni bulunca yerinde bırak.
  - Ara ölçümdeki "7,91 → 7,37 sn" bu eşli ölçümde tekrarlanmadı. Tek ölçüme güvenmeme kuralı yine haklı çıktı.
- [x] **İkinci ölçüm (2026-12-03, macOS, dal `perf/backtest-lazy-replay`):** önce = `origin/master` (`8e89ebf`) derlemesi
      ayrı worktree'de (port 8789), sonra = bu dal (port 8788); sahte oturum, canlı istek 0, 4'er çalıştırma, medyan.
      Chrome iki kez açılamadı (geçici, kalan süreç yok); o turlar baştan alındı.

  | | önce | sonra | çalıştırmalar (önce → sonra) |
  |---|---|---|---|
  | Backtest LCP (Lighthouse) | 7,33 sn | 6,84 sn | 7,10 7,23 7,46 7,43 → 6,87 6,81 6,65 7,50 |
  | Backtest LCP (Lighthouse `--no-gpu`) | 7,33 sn | 7,08 sn | 7,38 7,29 7,29 7,37 → 6,85 7,04 7,11 7,22 |
  | Backtest TBT (Lighthouse / `--no-gpu`) | 21 / 28 ms | 20 / 33 ms | |
  | Backtest aktarım | 717 KB | 653 KB | sonra #4: 777 KB (2,5 sn ön yükleme ölçüme girdi, LCP 7,50) |
  | Backtest LCP (lcp-trace) | 3,89 sn | 3,35 sn | 3880 3884 3920 3900 → 3336 3368 3344 3360 ms |
  | Backtest FCP (lcp-trace) | 1,34 sn | 1,28 sn | |
  | Strategies LCP (Lighthouse) | 3,71 sn | 3,71 sn | dördü de 3,71 → dördü de 3,71 |
  | Strategies LCP (`--no-gpu`) | 3,70 sn | 3,71 sn | |
  | Strategies LCP (lcp-trace) | 1,21 sn | 1,21 sn | 1212 1220 1208 1212 → 1220 1216 1212 1196 ms |

  **Sonuç:** bu makinede backtest LCP gerçek Chrome izinde −0,54 sn (−%14), çalıştırmalar örtüşmüyor; Lighthouse'ta
  −0,5 sn (`--no-gpu` −0,25 sn). macOS'ta Windows'taki GPU artefaktı yok (TBT ~20 ms, Windows'ta 2881 ms), bu yüzden
  TBT farkı burada görünmüyor. Strategies'te fark yok; burada h1 FCP ile aynı anda boyanıyor, yani "h1 FCP'den geç"
  sorunu bu makinede tekrarlanmadı (Windows'a özgü olabilir). Strategies sayıları Windows'tan çok düşük (3,7 / 1,2 sn);
  makineler arası karşılaştırma yapma.
- [ ] Strategies h1'i neden FCP'den geç boyanıyor? İlk aday: başlığın yazı tipi (font swap) ya da `main`'in
      geç gelen bir CSS'i. `lcp-trace.mjs --verbose` ile font/CSS bitiş zamanlarına bak. (macOS'ta tekrarlanmadı,
      yalnızca Windows makinesinde bak.)
- [ ] `88317825`'i master'a al: dal `perf/backtest-lazy-replay` hazır (origin/master + cherry-pick, 1311/1311, derleme
      temiz, smoke'ta yalnız bilinen 7 hata, canlı istek 0). Kullanıcı onayı bekleniyor; sonra birleştir + push.
      prop commit'i (`26d25e38`) master'a gelmemeli.

**Smoke'ta önceden kalan 7 hata: 2026-12-07'de hepsi giderildi** (smoke artık tamamen geçiyor):
- [x] `layout-free`, `layout-pro`: çizim çubuğu 18 araçla iki sütun (sağ kenarı 91 px); açık pozisyonlar penceresinin ilk
      yeri %5'te (60 px) kalıp üstüne biniyordu. `bt-fsedit.js` `beside`/`clearOf`: kayıtlı yer yoksa dikey çubuğun sağından başlar.
- [x] `look-free`: listeye dönünce `data-replay` 'ready' kalıyordu; hesap yeniden açılırken (işlemler çekilene kadar) grafik
      yokken hazır görünüyordu. `closeReplayState` artık 'loading' yazar (uygulama hatası).
- [x] `fixes-free`, `fixes-pro`: uygulama doğruydu (basılı → saat ilerliyor); yeni aya geçince yüklü pencere kayıp indeks
      küçülüyordu. Test indeksi değil saati karşılaştırıyor.
- [x] `draw-tools`, `draw-tools-en`: uygulama doğruydu; orta tutamaç ekranda iki ucun ortasında çizilir, test zamanın
      ortasına tıklıyordu (arada mumsuz boşluk varsa farklı yer, gövde sürükleniyordu). Test ekran ortasını kullanıyor.

**Sıradaki hız işleri:**
- [ ] Her sayfada yüklenen ortak scriptleri ertele: ai-coach (~31 KB), econ-calendar (~15 KB), prop-* (~11 KB),
      lucide (~60 KB).
- [ ] Oturum zincirini (auth → profil → veri) daha erken başlat (speculative prefetch).

Ölçüm komutları:
- `node scripts/perf/cf-serve.mjs dist 8788`
- `PERF_DIR=../perf-tools node scripts/perf/lighthouse.mjs --mock --pages backtest,strategies --runs 4 [--no-gpu]`
- `PERF_DIR=../perf-tools node scripts/perf/lcp-trace.mjs --pages strategies --runs 4`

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
