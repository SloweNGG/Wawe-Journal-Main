# 29 Kasım 2026: Akıllı ekonomik takvim

Ekonomik takvime gelen yeni özellikler. Hepsi 29 Kasım 2026'da canlıya çıktı.

- Site: master `95ba269`
- Edge Function'lar: `econ-calendar` v5, `ai-coach` v23, `econ-push` v1
- Veritabanı: migration `202611290001`

## Panel

- **Hafta özeti şeridi.** Panelin üstünde bu hafta kaç yüksek etkili haber kaldığı, en yoğun gün ve haber işlemlerinizin sonucu görünür.
- **İşlem saatleri dışındaki haberler soluk görünür.** Saatler son işlemlerinizden hesaplanır; 20'den az saatli işlem varsa bu özellik devreye girmez.
- **Aynı saatteki haberler tek satırda toplanır** ("+2 aynı saatte"). Tıklayınca hepsi açılır.
- **Yıldız ve sessize al.** Haberin detayından bir haber türünü yıldızlayabilirsiniz; bu durumda filtre ne olursa olsun her hafta gösterilir ve uyarılır. Sessize alınan haber listede, rozette ve uyarılarda görünmez.

## Haber performansı

- Bir işlem, paritesini etkileyen yüksek etkili bir haberin **15 dk öncesi ile 30 dk sonrası** arasına denk geliyorsa "haber işlemi" sayılır.
  - cTrader ve MT5 işlemlerinde bilinen saat kapanış saatidir.
  - Yalnızca tarihi olan işlemler ve backtest işlemleri sayılmaz.
  - Haber geçmişi 15 Kasım 2026'da başlıyor.
- Haber detayında **"Senin geçmişin"** kutusu çıkar, örneğin: "Bu haberin son 2 açıklamasında: 4 işlem · 1K/3Z · −$260". En az 3 işlem yoksa sayı gösterilmez.
- İşlem listesinde ve takvim sayfasında haber işlemlerinin yanında **"Haber" etiketi** çıkar.
- **AI koç** bu veriyi okur; "haberlerde nasılım?" diye sorulabilir.

## Uyarılar

- **En fazla 3 uyarı süresi** seçilebilir (ör. 60 dk ve 5 dk önce). Her süre için bir kez uyarılır.
- **"Yalnızca işlem saatlerimde"** seçeneği: işlem saatlerinizin dışındaki haberler için uyarı gelmez.
- **"Uygulama kapalıyken de bildir (bu cihaz)":** uyarılar telefona ya da bilgisayara push bildirimi olarak gelir. Bildirime dokununca takvim paneli açılır.
  - iPhone'da yalnızca site ana ekrana eklenmişse çalışır.
- **Pazartesi 08:00 hafta özeti:** o haftanın paritelerinizi etkileyen yüksek etkili haberleri, en yoğun gün ve ilk üç haber push olarak gelir.
- **Ayarlar hesapta:** takvim ayarları her cihazda aynıdır.

## Prop firm haber kuralı

- Hesap sihirbazındaki "Kuralları özelleştir" bölümünde yeni bir alan var: **"Haber kuralı (dk)"**.
  - Firmaların kuralları farklı olduğu ve değişebildiği için hazır bir değer yok; firmanızın güncel kuralını yazın.
- Uyarı kartı ve yüksek etkili haberin detayı **yasak saat aralığını** gösterir ("Prop kuralı: 16:28–16:32 arası işlem yok").
- Kuralı bozan işlemler dashboard'daki **prop uyarılarında** listelenir.
- AI koç kuralı bilir ve yaklaşan haberlerde hangi saatlerde işlem açmamanız gerektiğini söyleyebilir.

## Takvim sayfası

- Haber işlemi olan günlerin hücresinde "Haber işlemi: N" etiketi çıkar.
- Gün penceresindeki işlem listesinde haber işlemleri işaretlenir.

## Henüz olmayanlar

- **Açıklanan sonuç değerleri (actual):** Forex Factory'nin dışa aktarımında yok; ücretli bir veri kaynağı gerekiyor.
- **Haber sonrası ortalama oynaklık:** kendi 1 dakikalık mum verisi arşivimiz (Backtest Faz E) olmadan yapılamıyor.
- Push bildirimi henüz gerçek bir telefonda denenmedi.

## Teknik not

Ayrıntılar `PROJECT_OVERVIEW.md` dosyasında: bölüm 5.9 (Ekonomik takvim) ve bölüm 9 (açık işler).

- Migration'ı geri almak için: `supabase/rollbacks/202611290001_econ_member_push.down.sql`
- Önceki fonksiyon sürümlerinin yedekleri: `~/WaweJournal-Backups/20261129T190452Z-smart-econ-calendar/`
