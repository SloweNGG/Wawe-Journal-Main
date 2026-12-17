---
slug: prop-firma-statik-trailing-drawdown
title: "Statik ve Trailing Drawdown Farkı: Prop Firmalar Kayıp Limitini Nasıl Ölçer?"
seoTitle: "Statik ve Trailing Drawdown Farkı: Prop Firma Rehberi"
description: "Statik, gün sonu trailing ve gün içi trailing drawdown aynı dört işlem gününde: taban nerede durur, hangi hesap ayakta kalır, riski neye göre ayarlamalısın?"
date: "2026-12-17"
summary: "Aynı dört işlem günü, üç farklı hesap: kayıp limiti nerede durur, kârdaki bir hesap neden kapanabilir ve riskini neye göre ayarlamalısın?"
cta: { href: "/tr/tools/prop-firm-drawdown-calculator", label: "Kalan drawdown’ını hesapla" }
props: true
---

İki prop hesabının büyüklüğü aynı, 2.000 $’lık maksimum kaybı aynı, içindeki işlemler de aynı olabilir. Buna rağmen biri kapanırken diğeri yoluna devam eder. Farkı yaratan, firmanın limiti nasıl ölçtüğüdür. Fiyatları ve kâr paylaşımını karşılaştırmadan önce aşağıdaki üç drawdown türünden hangisini satın aldığını öğren.

## Üç tür, birer cümleyle

- **Statik drawdown:** Taban bir kez, başlangıç bakiyene göre belirlenir ve hiç değişmez.
- **Gün sonu (EOD) trailing drawdown:** Gün sonundaki bakiyen yeni bir zirve yaptığında taban yukarı kayar. Asla aşağı inmez.
- **Gün içi (intraday) trailing drawdown:** Taban, gün içindeki en yüksek equity’ni izler; açık işlemlerin kârı da buna dahildir. Bu da asla aşağı inmez.

“Trailing” kelimesi yalnızca tabanın seni yukarı doğru izlediğini söyler. Asıl önemli olan *neyi* izlediğidir: gün sonu bakiyesini mi, anlık equity zirvesini mi?

## Aynı dört gün, üç farklı hesap

2.000 $ maksimum kaybı olan 50.000 $’lık bir hesap düşün. Dört sıradan işlem günü:

| Gün | Gün içindeki en yüksek equity | Gün sonu bakiyesi |
|---|---|---|
| 1 | 51.200 $ | 50.600 $ |
| 2 | 51.000 $ | 50.100 $ |
| 3 | 52.300 $ | 51.000 $ |
| 4 | açık işlemde 50.200 $’a geriliyor | |

Her kapanıştan sonra taban şurada durur:

| Hangi günden sonra | Statik | Gün sonu trailing | Gün içi trailing |
|---|---|---|---|
| Başlangıç | 48.000 $ | 48.000 $ | 48.000 $ |
| 1 | 48.000 $ | 48.600 $ | 49.200 $ |
| 2 | 48.000 $ | 48.600 $ | 49.200 $ |
| 3 | 48.000 $ | 49.000 $ | 50.300 $ |

Dördüncü gün equity 50.200 $’a iniyor. Statik hesabın hâlâ 2.200 $ alanı var. Gün sonu trailing hesabın 1.200 $ alanı var. Gün içi trailing hesap ise kapandı; çünkü üçüncü gün açık bir işlem kârdayken taban 50.300 $’a çıkmıştı ve o kâr sonra geri verildi.

Üstelik hesap kaybedildiği anda trader başlangıç bakiyesinin 200 $ **üzerinde**. “Kârdaydım, yine de hesabımı kapattılar” hikâyelerinin çoğunun arkasında bu durum var.

## Sonucu değiştiren ayrıntılar

### Taban kilitleniyor mu?

Birçok trailing limit, başlangıç bakiyesine ya da onun biraz üstüne gelince durur. Ondan sonra statik bir limit gibi davranır. Örnekte taban 50.000 $’da kilitlenseydi gün içi trailing hesap kurtulurdu. Bazı programlar kilitler, bazıları yalnızca funded aşamada kilitler, bazıları hiç kilitlemez. Kurallarda “lock”, “stops trailing” ya da “until it reaches the starting balance” ifadelerini ara.

### Ne, ne zaman kontrol ediliyor?

Tabanın nasıl *hesaplandığı* ile ne zaman *uygulandığı* iki ayrı konudur. Topstep iyi bir örnek: maksimum kayıp limiti yalnızca gün sonunda yükselir, ama anlık uygulanır ve açık zararlar da sayılır. Yani gün sonu trailing, “tabanın altına inip kapanıştan önce geri dönebilirim” demek değildir.

### Üstüne bir de günlük limit var mı?

Günlük kayıp limiti ayrı ölçülür, genellikle gün başındaki bakiye ya da equity’den. Maksimum kayıptan çok uzakken günlük kuralı ihlal edebilirsin.

## Bilinen firmalar hangisini kullanıyor?

| Firma ve program | Maksimum kayıp | Tür |
|---|---|---|
| FTMO 2-Step | Başlangıç bakiyesinin %10’u | Statik |
| FTMO 1-Step | %10 | Gün sonu trailing |
| Topstep Trading Combine (50K) | 2.000 $ | Gün sonu trailing, başlangıç bakiyesinde kilitlenir, anlık kontrol edilir |
| Apex Trader Funding | hesap büyüklüğüne göre | Seçtiğin hesaba göre gün sonu ya da gün içi trailing |

> Bilgiler Aralık 2026’daki son kural kontrolümüzden. Prop firmalar şartlarını değiştirir; ödeme yapmadan önce güncel kuralı firmanın kendi sitesinden doğrula.

## Riskini hesaba göre değil, kalan alana göre ayarla

2.000 $ limiti olan 50.000 $’lık hesap aslında 50.000 $’lık bir hesap değildir. Alım gücü yüksek, 2.000 $’lık bir hesaptır. “%1 risk” kulağa temkinli gelir, ama 50.000 $’ın %1’i 500 $ eder ve dört tam kayıp hesabı bitirir.

Daha doğru temel, kalan alandır:

| İşlem başına risk | 2.000 $ içindeki payı | Limite kadar tam kayıp |
|---|---|---|
| 500 $ | %25 | 4 |
| 200 $ | %10 | 10 |
| 100 $ | %5 | 20 |

Çoğu stratejide beş ila sekiz işlemlik kayıp serileri normaldir ([olasılıklar burada](/tr/blog/ftmo-challenge-nasil-gecilir)). Bu yüzden on kayıplık alan makul bir alt sınırdır. Sonra dolar cinsinden riskten lot büyüklüğüne [pozisyon büyüklüğü hesaplayıcısıyla](/tr/tools/position-size-calculator) geç.

## Trailing hesap için dört alışkanlık

1. **İlk işlemden önce bugünün tabanını yaz.** İyi bir günden sonra bu rakam değişmiştir. [Drawdown hesaplayıcısı](/tr/tools/prop-firm-drawdown-calculator) birkaç saniyede verir.
2. **Gün içi trailing hesapta açık kârı hesaba yazılmış say.** +1.000 $’a çıkıp sıfıra dönen bir işlem sana 1.000 $’lık alana mal olur. Geri dönüşünü izlemek yerine kârın bir kısmını al ya da stopunu taşı.
3. **İyi bir haftadan sonra pozisyon büyütme.** Trailing tabanda iyi bir hafta, taban kilitlenene kadar sana fazladan alan kazandırmaz.
4. **Pay bırak.** Limitin %70-80’inde dur. Kayma (slippage) ve komisyonlar da hesabın içindedir.

## Hesabı günlüğün tutsun

[Wawe Journal’daki prop firma takibi](/tr/prop-firm-tracker) statik, gün sonu ve gün içi trailing limitleri tanır. Firmanın şablonunu seç ya da kendi kurallarını gir; eklediğin, içe aktardığın ya da senkronize ettiğin her işlem günlük kayıp, [maksimum drawdown](/tr/glossary/max-drawdown) ve kâr hedefi göstergelerini günceller. Dürüst bir not: gün içi zirveyi tam olarak yalnızca firmanın kendi platformu ölçebilir. Gün içi trailing hesapta son söz için firmanın paneline bak.

## Önemli çıkarımlar

- Statik taban hiç hareket etmez. Gün sonu trailing taban kapanış bakiyeni, gün içi trailing taban anlık equity zirveni izler.
- Gün içi trailing hesapta geri verdiğin kâr alanını daraltır ve hesap, başlangıç bakiyesinin üzerindeyken bile kapanabilir.
- Tabanın kilitlenip kilitlenmediğini ve limitin anlık uygulanıp uygulanmadığını kontrol et.
- Riskini kalan drawdown’a göre belirle: en az on tam kayıplık alan bırak.

*Firma adları sahiplerinin ticari markasıdır. Wawe Journal bu firmalarla bağlantılı değildir ve onlar tarafından desteklenmez.*
