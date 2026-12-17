---
slug: drawdown-nasil-toparlanir
title: "Drawdown’dan Nasıl Çıkılır: Durumu Kötüleştirmeden Toparlanma Planı"
seoTitle: "Trading Drawdown’ından Nasıl Çıkılır? Adım Adım Plan"
description: "Drawdown’dan çıkmak için adım adım plan: şanssızlığı bozulan stratejiden ayır, önce riski düşür, sonra net kurallarla normal pozisyon büyüklüğüne dön."
date: "2026-12-17"
summary: "Drawdown’dan çıkmak gerçekte kaça mal olur, şanssızlıkla bozulmuş strateji nasıl ayırt edilir ve normal büyüklüğüne adım adım nasıl dönersin?"
cta: { href: "/tr/tools/drawdown-recovery-calculator", label: "Dönüş yolunu hesapla" }
---

Para kazandıran her strateji, ömrünün büyük kısmını son zirvesinin altında geçirir. Drawdown, bir şeyin bozulduğunun kanıtı değildir. Bir drawdown olarak mı kalacağını, yoksa hesabın sonu mu olacağını o sırada yaptıkların belirler.

## Toparlanmak gerçekte kaça mal olur?

Kayıplarla kazançlar simetrik değildir, çünkü parayı daha küçük bir bakiyeyle geri kazanırsın:

**Gereken kazanç = kayıp ÷ (1 − kayıp)**

| Drawdown | Başa dönmek için gereken kazanç |
|---|---|
| %5 | %5,3 |
| %10 | %11,1 |
| %20 | %25 |
| %30 | %42,9 |
| %50 | %100 |

Yaklaşık %10’a kadar fark pek önemli değildir. %20’den sonra hızla dikleşir. Bir drawdown’da yapabileceğin en değerli şey, onun derinleşmesini durdurmaktır. Hızlı dönmek ikinci sırada gelir.

## Tuzak: çabuk dönmek için daha çok risk

Mantıklı gelir: riski ikiye katlarsan yarı sayıda işlem yeter. Ama sıradaki kayıp serisi de ikiye katlanır. Art arda on kaybın bir hesaba yaptığı:

| İşlem başına risk | Art arda 10 kayıptan sonra |
|---|---|
| %2 | −%18,3 |
| %1 | −%9,6 |
| %0,5 | −%4,9 |

Riski artırma dürtüsü yalnızca yeni başlayanların sorunu değil. Coval ve Shumway, Chicago Board of Trade’deki profesyonel vadeli işlem trader’larını inceledi. [Sabahı zararla kapatan trader’ların](https://ideas.repec.org/a/bla/jfinan/v60y2005i1p1-34.html) öğleden sonra ortalamanın üzerinde risk alma olasılığı, sabahı kârla kapatanlara göre yaklaşık %16 daha yüksekti. Geçimini bundan sağlayanların başına geliyorsa senin de başına geleceğini varsay ve planını ona göre yap.

## 1. adım: Bir iki gün dur

Planında olmayan ne varsa kapat ve bir iki seans ara ver. Önemli bir şey kaçırmazsın. Sonraki adım için açık bir zihne ihtiyacın var ve üçüncü kayıptan bir saat sonra kimsede o yoktur.

## 2. adım: Nasıl bir drawdown olduğunu bul

Son zirveden bu yana yaptığın işlemleri al ve ayır. Üç durum var ve her birinin cevabı farklı.

| Ne görüyorsun? | Ne anlama geliyor? | Ne yapmalısın? |
|---|---|---|
| Plana uydun, kayıplar −1R civarında, seri daha önce gördüğün aralıkta | Normal dalgalanma | Riski düşür ve devam et |
| −1R’yi aşan kayıplar, setup’sız işlemler, kayıptan sonra büyüyen pozisyonlar | Sorun stratejide değil, trader’da | Her şeyden önce davranışı düzelt |
| 50 ya da daha fazla işlemde plana uydun ve [expectancy](/tr/glossary/expectancy) eksiye döndü | Avantaj (edge) kaybolmuş olabilir | Gerçek parayla işlemi durdur, teste dön |

İlk durum için neyin normal olduğunu bilmek işe yarar. %50 win rate’te 100 işlem içinde en az bir kez art arda altı kayıp görme olasılığı yaklaşık %55’tir. [Backtest’te](/tr/blog/strateji-backtest-nasil-yapilir) en kötü serin sekiz kayıpsa ve şimdi altıdaysan olağan dışı bir şey olmamıştır.

İlk iki durumu ayırmak için yalnızca plana göre açtığın işlemleri topla. Hesap genelde ekside ama bu grup sıfıra yakın ya da artıdaysa strateji sağlamdır, sorun fazladan işlemlerdedir. Devamı için [revenge trading](/tr/blog/revenge-trading-nasil-onlenir) ve [aşırı işlem](/tr/blog/asiri-islem-nasil-onlenir) rehberlerimize bak.

## 3. adım: Riskini yarıya indir

Hangi durumda olursan ol, işlem başına riskini yarıla. Normalde %1 risk alıyorsan %0,5 ile işlem yap. Bunun bedeli konusunda dürüst ol. Diyelim ki %20 aşağıdasın ve stratejin işlem başına ortalama +0,25R kazandırıyor:

- %1 riskte başa dönmek yaklaşık 90 işlem sürer
- %0,5 riskte yaklaşık 179 işlem sürer

Evet, daha yavaş. Karşılığında on kayıplık yeni bir seri sana %9,6 yerine %4,9’a mal olur ve avantajının hâlâ geçerli olup olmadığını yarı fiyatına öğrenirsin. %10’luk bir drawdown’da aynı hesap yaklaşık 43 ve 85 işlem verir. Erken davranmak için bir sebep daha.

## 4. adım: Tam büyüklüğe dönüş şartlarını önceden yaz

Ne zaman geri döneceğine şimdi ve yazılı olarak karar ver. Yoksa ilk iki kazançtan sonra dönersin. Basit bir sürümü:

1. En az 20 işlem boyunca yarı büyüklükle işlem yap.
2. 20 işlemin en az 18’i plana göre açılmış olsun.
3. Bu 20 işlemin toplam sonucu artıda olsun.
4. Üçü de tamamsa normal riskinin %75’ine çık. Böyle bir 20 işlem daha: %100’e dön.
5. Herhangi bir noktada yeni bir dip: yeniden yarıla.

Dikkat et, şartlardan yalnızca biri parayla ilgili. Yirmi işlem bir avantajı kanıtlamak için az, disiplini kanıtlamak için yeterlidir.

## Prop firma hesabında

Yüzdeler aynı çalışır, ama limit bakiyenle birlikte küçülmez. [Statik %10 maksimum kaybı](/tr/blog/prop-firma-statik-trailing-drawdown) olan 100.000 $’lık bir hesapta %6’lık drawdown geriye 4.000 $ bırakır. Panelde ne yazarsa yazsın, pratikte elinde 4.000 $’lık bir hesap var. Başlangıç bakiyesinin %0,5’i (500 $) riskle bu sekiz kayıp, %0,25’iyle (250 $) on altı kayıp demektir. Her sabah kalan alanına [prop firma drawdown hesaplayıcısıyla](/tr/tools/prop-firm-drawdown-calculator) bak.

## Limitlerini sakinken belirle

En iyi toparlanma planı zirvedeyken yazılır. Üç satır yeter:

- **−%5**’te riskimi yarıya indiririm.
- **−%10**’da bir hafta durur, son 50 işlemimi incelerim.
- **−%15**’te bu stratejiyle gerçek para kullanmayı bırakır, teste dönerim.

Rakamları kendi geçmişine göre ayarla. [Risk of ruin hesaplayıcısı](/tr/tools/risk-of-ruin-calculator), win rate’in ve riskinle her seviyenin ne kadar olası olduğunu gösterir.

## Günlüğün erkenden haber versin

Wawe Journal her işlemden güncel ve [maksimum drawdown’ını](/tr/glossary/max-drawdown) hesaplar. [AI koç](/tr/ai-trading-coach) da kayıp serilerinde ve kayıptan sonra büyüyen pozisyonlarda seni uyarır; drawdown’ların çoğu tam o anda ciddileşir.

## Önemli çıkarımlar

- %20’lik drawdown %25, %50’lik drawdown %100 kazanç ister. Düşüşü durdurmak hızdan önemlidir.
- Önce nedenini bul: normal dalgalanma mı, davranış mı, kaybolan bir avantaj mı? Her birinin çözümü farklıdır.
- Riskini yarıla ve tam büyüklüğe dönüş şartlarını bir sonraki işlemden önce yaz.
- −%5, −%10 ve −%15 kurallarını hesap zirvedeyken belirle.
