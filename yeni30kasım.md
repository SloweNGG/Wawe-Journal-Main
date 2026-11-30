# 30 Kasım 2026: Footer rozetleri ve affiliate sayfası

30 Kasım akşamı başlayıp 1 Aralık gece yarısı biten çalışma. Hepsi canlıda.

- Site: master `4fcab80` (wawejournal.com)
- Edge Function ve veritabanı değişikliği yok.

## Ana sayfa footer'ı

- **"Featured on LaunchBuff" rozeti** (koyu tema), bağlantı sütunları ile risk açıklaması arasında. Rozet kontrolcüsünün bağlantıyı sayfa kaynağında bulabilmesi için rozet JavaScript'le değil, doğrudan HTML olarak çiziliyor. (`0f40078`)
- **Footer kısaldı.** Alt boşluk masaüstünde 480 px'ten 190 px'e, mobilde 290 px'ten 150 px'e indi. Siyah geçiş yukarı alındı; dağ silueti artık footer yazılarının arkasında duruyor ve yazılar okunabilir kalıyor. (`0f40078`)
- **"Verified on DANG!" rozeti** LaunchBuff rozetinin yanına eklendi. (`bb91a6e`)

## Affiliate programı sayfası: `/affiliate`

Partner programını ziyaretçilere anlatan, herkese açık yeni bir sayfa. Fiyat sayfası gibi yalnızca İngilizce. (`4fcab80`)

- **Giriş:** "Earn with every trader you bring." başlığı, "Apply as a partner" düğmesi ve dört rakam:
  - aylık abone başına $2.40,
  - yıllık abone başına $20,
  - en az $20 çekim (BTC veya LTC),
  - başvuruya 24–48 saatte dönüş.
- **Nasıl çalışır:** başvur → kodunu paylaş → kriptoyla çek.
- **Plan başına komisyon tablosu:** Pro aylık $12 ve yıllık $99. Komisyon yalnızca yeni abonenin ilk satın almasında ödenir; yenilemeler komisyon getirmez.
- **Kimler için:** eğitmenler, içerik üreticileri, Telegram/Discord toplulukları vb. Başvuruda Instagram profili ve takipçi sayısı (1K ve üstü) isteniyor.
- **Kurallar:** kendi kodunu kullanmak yok, kâr vaadi ve yanıltıcı tanıtım yok, iade edilen satışların komisyonu geri alınır. Kullanım Şartları'nın 9. maddesiyle aynı.
- **SSS:** 6 soru. Google'ın arama sonuçlarında gösterebilmesi için soru-cevap şemasıyla işaretli.
- Takipçinin alacağı indirim yüzdesi sayfada yazmıyor, çünkü partnere göre değişiyor (admin panelinde varsayılan %20).

### Tek tıkla başvuru

- Hesabı olmayan ziyaretçi "Apply as a partner"a basınca kayıt sayfasına gider (`/register?next=partner`). Kayıt ya da giriş bitince `/my-earnings` açılır ve **başvuru formu kendiliğinden gelir.**
- Giriş yapmış kullanıcı düğmeye basınca doğrudan forma gider.
- Kayıt ile giriş sayfaları arasında geçiş yapılsa da bu yönlendirme kaybolmaz.
- **Bilinen eksik:** Google ile giriş yapan kişi forma değil Dashboard'a düşer, çünkü Google girişi her zaman Dashboard'a döner.

### Bağlantılar

- Ana sayfa ve içerik sayfalarının footer'ındaki COMPANY sütununda **"Affiliate program"** bağlantısı var (TR: "Partner programı", DE: "Partnerprogramm").
- Sayfa site haritasına kendiliğinden girdi; PROJECT_OVERVIEW'daki sayfa listesine eklendi.

## Kontrol

- 1237 testin hepsi geçti, site sorunsuz derlendi.
- Canlıda `/affiliate` 200 dönüyor; footer bağlantısı ve sitemap kaydı yayında.
- Yapılacak: sayfayı bir kez telefondan açıp kontrol etmek (ekran görüntüsü aracı dar ekranı düzgün çekemedi).
