# 6–7 Aralık 2026: Yapılanlar

6 Aralık akşamı başlayıp 7 Aralık gecesi biten çalışma. Hepsi canlıda (wawejournal.com, master `a8275dd8` ve bu dosyanın commit'i).

- Veritabanında ve Edge Function'larda değişiklik yok. Yalnızca bir okuma sorgusu çalıştırıldı (admin hesabını kontrol etmek için).
- Bu arada master'a başka bir oturumdan 3 commit geldi (ana sayfadaki canlı widget'lar, prop kuralları). İkisi birleştirildi.
  Tek çakışma hesap sihirbazındaki saat dilimi listesindeydi: yeni sade düzen ve yeni seçenekler (New York 17:00/18:00,
  Chicago 17:00) birlikte korundu.

## 1. Altyapı: React adaları

- Site Astro + vanilla JS olarak kaldı. Yeni ve etkileşimli parçalar için React "adaları" açıldı (`@astrojs/react`, React 19).
  Tamamen React'e ya da Rust'a geçiş konuşuldu ve seçilmedi: aylar sürer, ödeme/senkron/backtest riske girer.
- Adalar sayfa açılışında yüklenmiyor. Yeni bir Astro yönergesi (`client:intent`, `src/directives/intent.js`) adayı ancak
  kullanıcı isteyince yüklüyor. Böylece tanıtım sayfalarında React hiç yok, uygulama sayfalarının açılışı da yavaşlamadı.
- Kurallar: PROJECT_OVERVIEW §7.3 "React adaları".
- `tsconfig.json`: `jsx: react-jsx` (bu olmadan `npm run dev` .jsx dosyalarında hata veriyordu; canlı derleme etkilenmiyordu).

## 2. Yeni özellikler

### Ctrl+K komut paleti (cmdk)
- Ctrl/Cmd+K ya da navbar'daki büyüteç düğmesiyle açılıyor.
- İçinde: sayfalar, yeni işlem, açık/koyu tema, hesap değiştirme, ayarlar (profil, görünüm, abonelik), "Koça sor"
  (yazılan metin doğrudan AI koça gider).
- Arama dil bağımsız ("trades" yazınca İşlemler çıkar). TR/EN/DE. Telefonda tam ekran.
- Ctrl+K artık AI koçu değil paleti açıyor. Koça palet üzerinden ulaşılıyor.
- İlk açılışta ~91 KB (gzip) iner: React ~65 KB, palet ~26 KB.

### Bildirimler (Sonner) ve onay penceresi
- Sitedeki bütün `showToast` çağrıları Sonner'a geçti: üst üste dizilir, telefonda kaydırınca kapanır, içine düğme konabilir
  ("Geri al" gibi). Süresi dolunca kendiliğinden kapanır (başarı/bilgi 3,5 sn, hata/uyarı 5 sn), fare üstündeyken de.
- Tarayıcının gri `confirm()` kutusu hiçbir yerde kalmadı. Yerine temaya uyan onay penceresi (`window.wwConfirm`):
  koç sohbeti silme, cTrader/MT5 bağlantısını kesme, MT5 hesabı taşıma, strateji silme, abonelik iptali, admin silmeleri.
- Yüklenemezse eski bildirim ve tarayıcının onay kutusu devreye girer, hiçbir mesaj kaybolmaz.

### Navbar'da Admin rozeti
- Admin hesaplarda plan rozetinin yerinde kehribar renkli "Admin" yazıyor ve admin paneline gidiyor; ipucunda plan da
  görünüyor ("Admin · Pro"). Mobil menüde de aynı.
- Bilgi Supabase'in tarayıcıdaki oturum kaydından okunuyor (veritabanının yetki kontrolündeki alanla aynı:
  `app_metadata.role`). Çıkışta silindiği için aynı tarayıcıda başka hesap rozeti görmez. Yetki kuralları değişmedi.
- `gulcankadirege@gmail.com` hesabı zaten admin'di; veritabanına yazılmadı.

## 3. Tasarım düzenlemeleri

### Haberler (ekonomik takvim) paneli
- Filtreler tek satırda: Yüksek / + Orta / Tümü ve "Paritelerim ▾" (parite çipleri bu düğmeyle açılıyor).
- Alttaki ayarlar dişli ikonunun arkasına taşındı: uyarılar, dakikalar, işlem saatleri, masaüstü/push, kaynak notu.
- Yeni "Görünüm" bölümü, her kullanıcı kendisi seçiyor: beklenti/önceki değerler (açık), satırda pariteler (kapalı),
  haftalık özet (açık). Tercihler diğer takvim ayarlarıyla hesaba kaydediliyor (şema değişikliği yok).
- "Yaklaşan" başlığı kalktı. Açıklanan haberler kapalı başlıyor. Varsayılan görünümde düğme sayısı 22'den 9'a indi.

### Grafiklerde ortak köşe
- Bütün çubuk grafikler tek kuralı kullanıyor: uç köşesi 6 px, ama hiçbir zaman çubuk kalınlığının üçte birinden büyük değil
  (`WwChart.barRadius`). ApexCharts çizimden sonra gerçek kalınlığı ölçüp köşeyi düzeltiyor.
- Dashboard'daki Günlük K/Z (Lightweight Charts) için yuvarlak uçlu çubuk serisi yazıldı (`WwChart.roundedHistogram`).
- Analizdeki ince çubuklar (Günlük K/Z, Sembol) artık bozuk çizilmiyor. Backtest'teki hacim çubukları bilerek düz.

### "Platforma bağla" penceresi (hesaplar sayfası)
- İlk adım: cTrader, MetaTrader 5, MetaTrader 4 aynı tip kartlar (sağda ok).
- cTrader adımı: yalnız erişimi olan hesaplar listede (erişimi kalkanlar tek satır not). Tek ana düğme: hesap varsa
  "Bu hesabı bağla", yoksa "cTrader ile yetkilendir". Renk geçişli (mor→turkuaz) düğmeler kalktı.
- Koyu temada cTrader hesap kartları ve MetaTrader penceresi saf siyah. MetaTrader'daki turkuaz güvenlik kutusu sade satır oldu,
  sabit mor yerine sitenin vurgu rengi kullanılıyor.
- MetaTrader bağlantı penceresi geniş ekranda yatay: 4 adım 2×2. 1366×768, 1280×720 ve 1920×1080'de kaydırmadan sığıyor.
- Telefonda hesap kartlarında broker adı ve son senkron artık kesilmiyor.

### Hesap oluşturma sihirbazı
- Etiketler normal yazıyla (daktilo fontu ve büyük harf yok). Adım sekmelerini tekrar eden başlıklar kalktı. Pencere 820 px.
- Prop takip: firma | faz | bakiye tek satırda, tarih | saat dilimi ikinci satırda. Saat kaydırma "Gelişmiş kural ayarları"na
  taşındı. Uyarılar ince satır. Prop kapalıyken kesik çizgili kutu ve 💡 kalktı.
- Broker adımı: eski "MetaTrader 4/5 – Yakında" kartı görünüyordu (MT canlıda); gizlendi. Kartlar 2×2.
- Açık temada prop başlığı görünmüyordu, seçim kutuları koyu kalıyordu; düzeltildi.
- Bütün adımlar 1366×768'de kaydırmadan sığıyor (önce 40 / 317 / 127 px kaydırma vardı).

### Geist Mono kaldırıldı
- Sitede eşit genişlikli font yok. `--font-mono` ve tanıtım sayfalarındaki `--mono` artık Geist'i gösteriyor; o kuralların
  hepsine `tabular-nums` eklendi (90 kural, rakamlar hizalı kalıyor).
- Font dosyaları silindi, site artık indirmiyor. Font belirtilmemiş form alanları da Geist.
- 133 paylaşım görseli (OG, link önizlemeleri) Geist ile yeniden üretildi.
- `tests/fonts.test.js` eşit genişlikli font geri gelirse hata verir.

## 4. Düzeltilen hatalar

- **Sayfa açılırken ham çeviri anahtarları:** Yenileyince bir an "dashboard.card.best_trade" gibi anahtarlar görünüyordu.
  `i18n.t()` sözlük inmeden bulunamayan anahtar için artık boş metin döndürüyor (yedek metinler devreye giriyor);
  dashboard mini takvimi sözlük gelince yeniden çiziliyor. Yavaş ağda dashboard'da 12, hesaplarda 2 anahtar → 0.
- **"Object is disposed" (dashboard):** Tema değiştirip hemen başka sayfaya geçince konsola düşüyordu (canlıda da vardı).
  İki ayrı sebep kapatıldı: gecikmeli boyutlandırma ve Kümülatif K/Z grafiğinin gecikmeli aralık ayarı, kaldırılmış
  grafiğe gidiyordu. 8'de 4 → 20'de 0.
- **Backtest tam ekran:** Açık pozisyonlar penceresi çizim araç çubuğunun üstüne biniyordu; artık çubuğun sağından başlıyor.
- **Backtest hesaba geri dönme:** Listeden hesabı yeniden açarken grafik yokken replay "hazır" görünüyordu.
- **Smoke testleri:** Bilinen 7 hata giderildi (yukarıdaki iki uygulama hatası + iki test hatası: kanal orta tutamacı
  ekrandaki yerinde test ediliyor, basılı tutma saatle karşılaştırılıyor). `yarınyapılacaklar.md` güncellendi.

## 5. Kontroller

- Birim testleri: 1356/1356 geçiyor.
- Smoke (backtest, başsız Chrome): 68 senaryonun hepsi geçiyor (önceden 7 senaryo hata veriyordu).
- Hata taraması (sahte oturum, canlı veritabanına istek yok):
  - 12 uygulama sayfası + EN dashboard: sayfa hatası, konsol hatası, eksik dosya yok.
  - Site haritasındaki 145 tanıtım sayfası (TR/DE dahil): hata yok.
  - 171 HTML dosyasında 10.797 iç link/dosya referansı: kırık yok.
  - Uygulama turu (SPA geçişleri, palet, zil, haber paneli, hesap menüsü, AI koç, Hızlı Ekle, tema değişimi):
    TR koyu (admin), EN, DE açık tema ve telefonda hata yok.
- `npm run dev`: bütün sayfalar ve adalar hatasız derleniyor.

## 6. Açık kalanlar / öneriler

- Ana sayfaya hafif efektler (Magic UI / Aceternity tarzı) ve telefonda alttan açılan pencere (Vaul), dashboard rakamları için
  NumberFlow konuşuldu; henüz yapılmadı.
- Düğme stili: site genelinde aksiyon düğmeleri siyah zemin + mor çerçeve (`buttons.css`); "Platforma bağla" penceresindeki ana
  düğme düz mor. Hangisi istenirse site ona göre eşitlenebilir.
- Canlıda bir kez elle bakılması önerilenler: Ctrl+K, bir silme onayı, Haberler paneli, Admin rozeti, hesap sihirbazı.

## Commit'ler

| Commit | Ne |
|---|---|
| `97959464` | Ctrl+K komut paleti, ilk React adası |
| `7b25c479` | Dashboard: kaldırılmış grafiğe gecikmeli boyutlandırma yok |
| `ac6ceffc` | Sonner bildirimleri ve onay penceresi |
| `0e4dc6b7` | Bildirimler süresi dolunca kapanıyor |
| `99114e30` | Sade haber paneli, kullanıcıya özel görünüm seçenekleri |
| `dabe8d81` | Bütün çubuklarda aynı yuvarlak uç |
| `2c48cf0d` | Köşe çubuk kalınlığına göre |
| `b80520a6` | Navbar Admin rozeti |
| `9f5d43be` | Yeni "Platforma bağla" penceresi |
| `dfcd6664` | cTrader adımı ve MetaTrader penceresinde siyah yüzeyler |
| `0eaa8199` | MetaTrader penceresi kaydırmadan sığıyor |
| `c35e5b1b` | Sade hesap sihirbazı |
| `a88fd7b5` | Geist Mono kaldırıldı |
| `b550ed4f` | OG görselleri Geist ile |
| `b3e974b5` | Ham çeviri anahtarları görünmüyor |
| `c4107e29` | master ile birleştirme |
| `094c4846` | Geliştirme sunucusunda JSX |
| `8246dc54` | Kümülatif grafikte "Object is disposed" |
| `2c4c5334` | Backtest: açık pozisyonlar penceresi, "hazır" durumu |
| `a8275dd8` | Smoke: kanal tutamacı ve basılı tutma testleri |
