---
slug: mt5-islem-gecmisi-disa-aktarma
title: "MT5 İşlem Geçmişi Nasıl Dışa Aktarılır? Excel ve HTML (MT4 Dahil)"
seoTitle: "MT5 İşlem Geçmişi Excel’e Nasıl Aktarılır?"
description: "MT5 işlem geçmişini adım adım dışa aktar: dönemi seç, raporu Excel ya da HTML olarak kaydet, doğru tabloyu kullan, tutmayan toplamları ve saatleri düzelt."
date: "2026-12-17"
summary: "MetaTrader 5 geçmişini Excel ya da HTML raporu olarak kaydet, pozisyon, emir ve deal farkını öğren, tutmayan toplamları ve saatleri düzelt."
cta: { href: "/tr/integrations/metatrader", label: "MetaTrader’ı günlüğüne bağla" }
---

MetaTrader 5 yaptığın her işlemi saklar, ama dışa aktarma bir sağ tık menüsünün içine gizlenmiştir ve çıkan dosyada birbirine benzeyen üç tablo vardır. Bu rehber masaüstündeki adımları, hangi tabloyu kullanacağını ve toplamların neden bazen bakiyenle tutmadığını anlatıyor.

Menü adlarını İngilizce veriyoruz. MetaTrader’ın Türkçe arayüzünde bu adlar çevrilmiş görünebilir, ama yerleri aynıdır.

## Masaüstünde MT5’ten dışa aktarma

1. Ctrl+T ile **Toolbox** panelini aç (View → Toolbox) ve **History** sekmesine geç.
2. Listede herhangi bir yere **sağ tıkla** ve dönemi seç: son ay, son 3 ay, tüm geçmiş ya da özel bir aralık. Rapor yalnızca ekranda gördüğün dönemi içerir.
3. Yeniden sağ tıkla, **Report** seçeneğine gel ve biçimi seç:
   - **Open XML (MS Office Excel)** .xlsx dosyası kaydeder. Hesap yapmak ya da içe aktarmak için en iyisi.
   - **HTML** bir web sayfası kaydeder. Okumak, yazdırmak ya da arşivlemek için en iyisi.
4. Dosyayı kaydet. Excel’de, Google E-Tablolar’da ya da tarayıcında açılır.

Bu menüde ayrı bir CSV seçeneği yoktur. Bir program CSV istiyorsa Excel dosyasını aç ve oradan CSV olarak kaydet.

## Positions mı, Orders mı, Deals mi?

Dışa aktarmaların çoğu burada hata verir. Tek bir işlem üç yerde görünür:

| Tablo | Bir satır nedir? | Ne için kullanılır? |
|---|---|---|
| **Positions** (pozisyonlar) | açılış ve kapanış fiyatıyla tam bir işlem | günlük tutma, win rate, ortalama kazanç ve kayıp |
| **Orders** (emirler) | gönderdiğin talimat, iptal edilenler dahil | ne istediğini kontrol etme |
| **Deals** (gerçekleşmeler) | tek bir gerçekleşme, yani işlem başına en az iki satır | gerçekleşme, komisyon, para yatırma ve çekme kontrolü |

İstatistik için **Positions** tablosunu kullan. Deals satırlarını sayarsan iki parçada kapattığın bir işlem üç satıra dönüşür; hem işlem sayın hem win rate’in yanlış çıkar.

Rapor üç tabloyu aynı sayfada alt alta koyar. Excel’de hesap yapacaksan yalnızca “Positions” başlığının altındaki bölümü kopyala.

Borsada işlem gören vadeliler ve hisselerde yaygın olan netting hesaplarda bir şeyi bilmen gerekir: aynı sembole yapılan birkaç giriş tek pozisyonda birleşir. Yani bir satır birden fazla kararı temsil edebilir.

## Toplam neden bakiyeyle tutmuyor?

- **Profit sütunu maliyetlerden öncesidir.** Net sonucun Profit + Commission + Swap’tır. Komisyon ve swap genellikle eksi değerdir, bu yüzden toplarsın.
- **Para yatırma ve çekme işlem değildir.** Bakiyeyi değiştirir ve deals tablosunda görünür, positions tablosunda görünmez.
- **Açık pozisyonlar yoktur.** Geçmişte yalnızca kapanmış işlemler vardır.
- **Dönem bir işlemi bölmüştür.** Başlangıç tarihinden önce açılan bir pozisyon eksik olabilir. İhtiyacından biraz daha uzun bir dönem aktar.

## Saatler neden yanlış görünüyor?

MT5 senin yerel saatini değil, sunucu saatini yazar. Forex broker’larının çoğunda sunucu kışın GMT+2, yazın GMT+3’tür. Türkiye yıl boyunca GMT+3 kullandığı için saatler yazın tutar, kışın bir saat geri kalır. Sonuçları saate ya da [seansa](/tr/blog/forex-seanslari) göre incelemeye başladığında bu önem kazanır. Broker’ının saat farkını bir kez öğren ve not et.

## Excel sayı yerine metin gösteriyor

İki tipik sebep:

- **Tarihler** 2026.12.01 10:15:00 biçiminde yazılır. Birçok bölge ayarında Excel bunu metin sayar. Tarihteki noktaları tireyle değiştir.
- **Ondalık noktası.** Türkçe Excel ondalık için virgül kullanır; bu yüzden fiyatlar, en çok da HTML dosyasını açtığında, metin olarak gelebilir. Excel’in gelişmiş seçeneklerinden ayırıcıyı değiştir ya da Veri → Metni Sütunlara Dönüştür’ü kullan.

## MT4’ten dışa aktarma

MT4’te tek bir biçim var. Ctrl+T ile **Terminal** panelini aç, **Account History** sekmesine geç, sağ tıklayıp dönemi seç, sonra yeniden sağ tıklayıp **Save as Report** de. Her işlemin tek satır olduğu bir HTML dosyası alırsın; bunu Excel’de de açabilirsin.

## Telefonda

Mobil uygulama geçmişini pozisyon, emir ve deal olarak gösterir, ama veri taşımak için tasarlanmamıştır. Eksiksiz bir dosya için aynı hesaba bilgisayardan gir. Geçmiş broker’ın sunucusunda durur; yalnızca telefondan işlem yaptıysan bile hiçbir şey kaybolmaz.

Bilgisayara ulaşamıyorsan pozisyon listesinin ekran görüntüsü de iş görür: Wawe Journal [işlemleri ekran görüntüsünden okuyabilir](/tr/integrations).

## Dosyayla ne yapacaksın?

Dışa aktarılmış bir dosya tek başına hiçbir soruyu cevaplamaz. Üç yol var:

1. **Excel.** Sonuçların yanına setup ve [R katı](/tr/glossary/r-multiple) sütunlarını ekle. [Ücretsiz günlük şablonumuzda](/trading-journal-template) hazır duruyorlar.
2. **Bir günlüğe aktar.** Raporu olduğu gibi Wawe Journal’a yükle. Hesap bilgilerinin altındaki pozisyon tablosunu bulur, emirler başlamadan durur, komisyon ve swap’ı her işlemin yanında tutar, daha önce aktardığın işlemleri atlar.
3. **Dosyayı tamamen atla.** Ücretsiz ve salt okunur [WaweSync eklentisi](/tr/integrations/metatrader) bilgisayardaki ya da VPS’teki MT4 veya MT5’inde çalışır ve kapanan her işlemi günlüğüne gönderir. Bağladığında son 90 günü de getirir ve şifreni asla istemez.

Üç ayda bir dışa aktarmak sorun değil. Ama [işlemlerini her hafta değerlendirmek](/tr/blog/haftalik-islem-degerlendirmesi) istiyorsan bunu otomatikleştir. Elle yapman gereken adım, ilk bırakacağın adımdır.

## Önemli çıkarımlar

- History sekmesi → sağ tık → dönemi seç → Report → Open XML ya da HTML.
- İstatistik için Positions tablosunu kullan. Orders ve Deals aynı işlemi birden fazla sayar.
- Net sonuç = Profit + Commission + Swap. Farkın kalanını para yatırma, çekme ve açık işlemler açıklar.
- Saatler sunucu saatidir. Sonuçları saate göre incelemeden önce broker’ının saat farkını öğren.

*MetaTrader, sahibinin ticari markasıdır. Wawe Journal bu firmayla bağlantılı değildir ve onun tarafından desteklenmez.*
