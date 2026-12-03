// Trading sözlüğünün Türkçesi: /tr/glossary ve /tr/glossary/<slug>. Anahtar = İngilizce kaydın slug'ı (src/data/glossary.ts).
// slug, related ve calc İngilizce kayıttan gelir; burada yalnızca metin var. Sayılar İngilizce örneklerle AYNI, yalnızca
// Türkçe biçimde yazılır (1.234,56 · %12,5 · 100 $). Hitap "sen"; terimler Türk trader'ların kullandığı gibi
// (win rate / kazanma oranı, drawdown, R:R, lot, pip, spread, kaldıraç, marjin).
// inWawe.href İngilizce adres olarak yazılır; şablon onu Türkçe sürümü varsa /tr/... adresine çevirir (localHref).

import type { GlossaryText } from './glossary';

// R:R tablosu (İngilizcesiyle aynı hesap, Türkçe biçim): başa baş kazanma oranı ve üç win rate'te işlem başına beklenti (R)
const dec = (s: string) => s.replace('.', ',');
const pctTxt = (x: number) => '%' + dec((Math.round(x * 1000) / 10).toFixed(1));
const rTxt = (x: number) => (x > 0.0001 ? '+' : x < -0.0001 ? '−' : '') + dec(Math.abs(Math.round(x * 100) / 100).toFixed(2)) + 'R';
const RR_ROWS_TR = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5].map((r) => [
  '1:' + dec(String(r)),
  pctTxt(1 / (1 + r)),
  ...[0.3, 0.4, 0.5].map((w) => rTxt(w * r - (1 - w))),
]);

export const GLOSSARY_TR: Record<string, GlossaryText> = {
  'win-rate': {
    term: 'Win rate (kazanma oranı)',
    h1: 'Trading’de win rate (kazanma oranı) nedir?',
    title: 'Win Rate (Kazanma Oranı): Formül ve Örnek',
    description: 'Trading’de win rate ne demek, nasıl hesaplanır, risk-ödülüne göre hangi kazanma oranı yeterli ve neden tek başına yüksek bir win rate para kazandırmaz.',
    short: 'Kapanan işlemlerinin kârla biten kısmı, yüzde olarak.',
    formula: ['Win rate = kazançlı işlemler ÷ kapanan tüm işlemler × 100'],
    formulaNote: 'Başabaş işlemler paydaya dahildir: kapanmış işlemlerdir, yalnızca kazançlı değildirler.',
    example: {
      intro: 'EURUSD ve altında bir aylık işlem:',
      rows: [['Kapanan işlem', '42'], ['Kazançlı', '24'], ['Zararlı', '16'], ['Başabaş', '2']],
      result: 'Win rate = 24 ÷ 42 × 100 = %57,1',
    },
    good: [
      'Tek bir iyi rakam yok: kazançlarının kayıplarına göre ne kadar büyük olduğuna bağlı.',
      'Başabaş için gereken win rate 1 ÷ (1 + payoff oranı). Kazançların kayıplarının iki katıysa %33,3 yeter; kazanç ve kayıplar eşitse %50 gerekir.',
      'Küçük hedefli scalper’lar çoğu zaman %55–70 arasında çalışır; trend takipçileri büyük kazançlarla %30–40’ta bile kârlı olabilir.',
    ],
    pitfalls: [
      'Win rate’i korumak için kârı erken almak, ortalama kazancı genellikle win rate’e kattığından fazla küçültür.',
      '30–50’den az işlemden çıkan bir win rate her yeni işlemle çok oynar; daha büyük bir örneklemle değerlendir.',
      'Win rate’i yalnızca hesabın tamamı için değil, strateji ve seans bazında da karşılaştır.',
    ],
    inWawe: { text: 'Wawe Journal win rate’ini dashboard’da gösterir ve strateji, haftanın günü ve seans bazında böler; rakamı hangi setup’ların taşıdığını görürsün.', href: '/#analytics', label: 'Analizlere göz at' },
    faq: [
      { q: '%50 win rate iyi mi?', a: 'Ancak ortalama kazancın ortalama kaybından büyükse, maliyetlerden sonra kârlıdır. Payoff oranı 1,5 iken %50 win rate pozitif bir expectancy verir.' },
      { q: 'Başabaş işlemler win rate’imi düşürür mü?', a: 'Evet. Kazançlı olmayan kapanmış işlemler oldukları için toplama girerler. Pek çok trader, stop’u girişe ne sıklıkla çektiğini görmek için onları ayrıca etiketler.' },
    ],
    ctaP: 'Wawe Journal win rate’ini ve diğer bütün rakamlarını kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
  'profit-factor': {
    term: 'Profit factor',
    h1: 'Profit factor nedir?',
    title: 'Profit Factor: Formül, Örnek ve İyi Değerler',
    description: 'Profit factor, brüt kârın brüt zarara bölümüdür. Örnek hesaplamalı formülü, iyi bir profit factor’ün kaç olduğunu ve win rate ile nasıl okunacağını gör.',
    short: 'Brüt kârın brüt zarara bölümü: kaybettiğin her dolar için kaç dolar kazandığın.',
    formula: ['Profit factor = brüt kâr ÷ brüt zarar'],
    formulaNote: 'Brüt kâr bütün kazançlı işlemlerin toplamı, brüt zarar bütün zararlı işlemlerin pozitif sayı olarak toplamıdır. Hiç zararlı işlem yoksa profit factor sonsuzdur.',
    example: {
      intro: 'Bir ayda kapanan 20 işlem:',
      rows: [['11 kazançlı işlemin toplamı', '3.000 $'], ['9 zararlı işlemin toplamı', '−2.000 $'], ['Net K/Z', '+1.000 $']],
      result: 'Profit factor = 3.000 ÷ 2.000 = 1,50',
    },
    good: [
      '1,0’ın altı: strateji para kaybettiriyor.',
      '1,0–1,3: kâğıt üzerinde kârlı ama ince. Maliyetler, slippage ya da kötü bir hafta bunu silebilir.',
      '1,5–2,0: manuel (discretionary) işlem yapan çoğu trader için sağlam bir avantaj.',
      'Büyük bir örneklemde 2,5’in üstü nadirdir; küçük örneklemde genellikle henüz yeterli işlem olmadığı anlamına gelir.',
    ],
    pitfalls: [
      'Komisyon ve swap sonrası net K/Z kullan; yoksa profit factor hesabından daha iyi görünür.',
      'Tek bir dev kazanç bütün rakamı taşıyabilir. En büyük işlemin dahil ve hariç olarak kontrol et.',
      'Profit factor kayıp serilerinin ne kadar derin olduğunu söylemez: onu max drawdown ile birlikte oku.',
    ],
    inWawe: { text: 'Wawe Journal profit factor’ü kapanan işlemlerinden komisyon ve swap sonrası hesaplar; hesabın tamamı ve her strateji için, önceki dönemle karşılaştırarak.', href: '/#analytics', label: 'Analizlere göz at' },
    faq: [
      { q: 'Day trading için iyi bir profit factor kaç?', a: 'En az 50–100 işlem boyunca 1,5 civarı veya üstü, maliyetlerden sonra sağlıklı bir avantajdır. Örneklem büyükse 2’nin üstü mükemmeldir.' },
      { q: 'Profit factor payoff oranından nasıl farklı?', a: 'Profit factor toplamları kullanır (bütün kazançlara karşı bütün kayıplar), bu yüzden win rate’ini de içerir. Payoff oranı ortalamaları kullanır (ortalama kazanca karşı ortalama kayıp) ve ne sıklıkla kazandığını hesaba katmaz.' },
    ],
    ctaP: 'Wawe Journal profit factor’ünü ve diğer bütün rakamlarını kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
  'expectancy': {
    term: 'Expectancy (beklenen değer)',
    h1: 'Trading’de expectancy (beklenen değer) nedir?',
    title: 'Expectancy (Beklenen Değer): Formül ve Örnek',
    description: 'Expectancy, işlem başına ortalama kazancın ya da kaybındır. Win rate ve ortalama kazanç/kayıpla formülü, örnek hesaplama ve setup’ları onunla karşılaştırma.',
    short: 'İşlem başına ortalama kâr ya da zarar: bir stratejinin avantajı olup olmadığını söyleyen tek rakam.',
    formula: [
      'Expectancy = toplam net K/Z ÷ işlem sayısı',
      'Eşdeğeri: (win rate × ortalama kazanç) − (kayıp oranı × ortalama kayıp)',
    ],
    formulaNote: 'Başabaş işlemler sıfır sayıldığında iki biçim aynı sonucu verir. R cinsinden expectancy için sonucu işlem başına olağan riskine böl.',
    example: {
      intro: 'İşlem başına sabit 100 $ riskle 50 işlem:',
      rows: [['Win rate', '%40'], ['Ortalama kazanç', '250 $'], ['Kayıp oranı', '%60'], ['Ortalama kayıp', '100 $']],
      result: 'Expectancy = 0,40 × 250 − 0,60 × 100 = işlem başına 40 $ (+0,4R), 50 işlemde yaklaşık 2.000 $',
    },
    good: [
      'Maliyetlerden sonra sıfırın üstündeki her şey bir avantajdır; asıl soru, drawdown’larını atlatacak kadar büyük olup olmadığı.',
      'R cinsinden yazınca hesaplar ve pozisyon büyüklükleri arasında karşılaştırılabilir olur: işlem başına +0,2R ile +0,5R, manuel işlemde iyi bir avantajdır.',
    ],
    pitfalls: [
      '15 işlemden çıkan pozitif bir expectancy şans olabilir. Örneklem büyüdükçe pozitif kalıp kalmadığına bak.',
      'Expectancy yolu gizler: aynı expectancy’ye sahip iki stratejinin drawdown’ları çok farklı olabilir.',
      'Expectancy’yi setup bazında karşılaştır. Negatif expectancy’li tek bir setup, iki iyi setup’ı silebilir.',
    ],
    inWawe: { text: 'Wawe Journal hesabın ve her stratejin için işlem başına expectancy’yi gösterir; AI koç da expectancy’si negatif olan setup’ları işaretler.', href: '/ai-trading-coach', label: 'AI koç bunu nasıl kullanır' },
    faq: [
      { q: 'Win rate’i düşük bir stratejinin expectancy’si pozitif olabilir mi?', a: 'Evet. %35 win rate’te ortalama kazanç ortalama kaybın üç katıysa işlem başına 0,35 × 3 − 0,65 × 1 = +0,40R çıkar.' },
      { q: 'Expectancy’ye güvenmek için kaç işlem gerekir?', a: 'Kesin bir sayı yok, ama 30 işlemin altında sonuç her işlemle çok değişir. Benzer piyasa koşullarında 100 veya daha fazla işlem çok daha istikrarlı bir tahmin verir.' },
    ],
    ctaP: 'Wawe Journal expectancy’ni ve diğer bütün rakamlarını kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
  'max-drawdown': {
    term: 'Maksimum drawdown',
    h1: 'Maksimum drawdown nedir?',
    title: 'Maksimum Drawdown: Formül ve Örnek',
    description: 'Maksimum drawdown, bir bakiye zirvesinden sonraki en dip noktaya olan en büyük düşüştür. İşlemlerinden nasıl hesaplanır, prop firma kurallarından farkı ne?',
    short: 'Kümülatif K/Z’ndeki bir zirveden, yeni bir zirve gelmeden önceki en düşük noktaya olan en büyük düşüş.',
    formula: ['Bir noktadaki drawdown = bakiye − o ana kadarki en yüksek bakiye', 'Maksimum drawdown = bu düşüşlerin en büyüğü'],
    formulaNote: 'Para olarak ya da zirvenin yüzdesi olarak ölçülebilir. Prop firmalar kendi drawdown limitlerini tanımlar; çoğu zaman başlangıç bakiyesine göre ve günlük sıfırlamayla.',
    example: {
      intro: 'Altı işlemin her birinden sonra kümülatif K/Z:',
      rows: [['+500 $', 'bakiye 500 $'], ['+300 $', 'bakiye 800 $ (yeni zirve)'], ['−200 $', 'bakiye 600 $'], ['−400 $', 'bakiye 200 $ (en dip nokta)'], ['+100 $', 'bakiye 300 $'], ['+700 $', 'bakiye 1.000 $ (yeni zirve)']],
      result: 'Maksimum drawdown = 800 $ − 200 $ = 600 $',
    },
    good: [
      'Onu expectancy’ne göre değerlendir: çoğu strateji için 10–20 ortalama kayıp büyüklüğünde bir drawdown normaldir.',
      'Funded bir hesapta önemli olan rakam senin geçmiş drawdown’ın değil, firmanın limitidir: en kötü kayıp serini bu limitin rahatça içinde tut.',
    ],
    pitfalls: [
      'Backtest’ten çıkan maksimum drawdown genellikle canlıda karşılaşacağından küçüktür. Daha kötüsüne göre plan yap.',
      'Drawdown’dan sonra pozisyon büyütmek, onu derinleştirmenin en hızlı yoludur.',
      'Açık işlemler dahil equity drawdown’ı, kapanan işlemlerle ölçülen drawdown’dan daha derin olabilir.',
    ],
    inWawe: { text: 'Wawe Journal kümülatif K/Z eğrini drawdown’larıyla birlikte çizer ve prop firma drawdown kurallarını, statik ya da gün sonu trailing, gerçek zamanlı takip eder.', href: '/prop-firm-tracker', label: 'Prop firma drawdown takibi' },
    faq: [
      { q: 'Maksimum drawdown, prop firmanın max loss kuralıyla aynı mı?', a: 'Tam olarak değil. Prop firma genellikle başlangıç bakiyenden (statik) ya da en yüksek gün sonu bakiyenden (trailing) ölçer ve çoğu zaman ayrıca bir günlük kayıp limiti vardır. Belirli bir firmaya göre ne kadar alanın kaldığını görmek için ücretsiz drawdown hesaplayıcıyı kullan.' },
      { q: 'Recovery factor nedir?', a: 'Net kârın maksimum drawdown’a bölümü. Recovery factor’ün 3 ise en kötü drawdown’ının üç katını kazanmışsın demektir.' },
    ],
    ctaP: 'Wawe Journal maksimum drawdown’ını ve diğer bütün rakamlarını kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
  'r-multiple': {
    term: 'R-multiple',
    h1: 'R-multiple nedir?',
    title: 'R-Multiple (R Katı) Nedir? Formül ve Örnek',
    description: 'R-multiple bir işlemi başlangıç riskinin katı olarak ölçer. R nasıl hesaplanır, incelemede neden dolar K/Z’den iyidir ve −1R’yi aşan kayıplar ne anlama gelir?',
    short: 'Bir işlemin sonucunun, o işlemde riske ettiğin tutara bölümü: her işlem risk birimiyle (R) ölçülür.',
    formula: ['1R = |giriş fiyatı − ilk stop loss| × pozisyon büyüklüğü', 'R-multiple = net K/Z ÷ 1R'],
    formulaNote: 'Sonradan taşıdığın stop’u değil, işleme girdiğindeki stop’u kullan. İlk stop yoksa R de yoktur.',
    example: {
      intro: 'Her biri 100 $ (1R) riskli üç EURUSD işlemi:',
      rows: [['İşlem 1: hedef geldi, +250 $', '+2,5R'], ['İşlem 2: stop oldu, −100 $', '−1,0R'], ['İşlem 3: stop taşındı, −150 $', '−1,5R']],
      result: 'Toplam = +2,5 − 1,0 − 1,5 = 0R: taşınan stop kazancı sildi',
    },
    good: [
      'Kayıplar −1R civarında olmalı. −1R’yi aşan kayıplar slippage, gap ya da taşınmış veya hiç konmamış bir stop demektir.',
      'İşlem başına ortalama R’n, R cinsinden expectancy’ndir ve her hesap büyüklüğünde karşılaştırılabilir.',
    ],
    pitfalls: [
      'R’yi takip etmeden işlem başına riski değiştirmek, dolar sonuçlarını karşılaştırılamaz yapar.',
      'Girişten sonra taşınmış bir stop’a göre hesaplanan R, zararlı işlemlerini olduğundan iyi gösterir.',
    ],
    inWawe: { text: 'Wawe Journal’ın AI koçu R’yi stop loss’larından okur, kayıplarının ne sıklıkla −1R’yi aştığını ve bunun neye mal olduğunu gösterir; backtest emir paneli de tıklamadan önce riski, ödülü ve R:R’yi gösterir.', href: '/ai-trading-coach', label: 'AI koç R’yi nasıl okur' },
    faq: [
      { q: '−2R ne demek?', a: 'Riske etmeyi planladığın tutarın iki katını kaybettin. Genellikle bir gap’e, slippage’a ya da genişletilmiş veya kaldırılmış bir stop’a işaret eder.' },
      { q: 'Pozisyonları R’ye göre mi büyüklendirmeliyim?', a: 'İşlem başına hesabın sabit bir kısmını riske etmek (örneğin %0,5–1) 1R’yi sabit tutar ve R-multiple’ları doğrudan karşılaştırılabilir kılar.' },
    ],
    ctaP: 'Wawe Journal R-multiple’larını ve diğer bütün rakamlarını kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
  'risk-reward-ratio': {
    term: 'Risk-ödül oranı (R:R)',
    h1: 'Risk-ödül oranı (R:R) nedir?',
    title: 'Risk-Ödül Oranı (R:R): Hesaplama ve Formül',
    description: 'Bir işlemin risk-ödül oranını giriş, stop ve hedeften hesapla. Formül, her oran için başabaş win rate tablosu, örnekler ve sık yapılan hatalar.',
    short: 'Bir işlemin planlanan kârının planlanan zararına oranı; hedefe ve stop’a olan mesafeyle belirlenir.',
    formula: ['Risk = |giriş − stop loss|', 'Ödül = |take profit − giriş|', 'R:R = ödül ÷ risk (1:2 ya da 2,0 diye yazılır)'],
    formulaNote: 'Belirli bir R:R için başabaş win rate = 1 ÷ (1 + R:R), maliyetlerden önce.',
    example: {
      intro: 'Long bir EURUSD işlemi:',
      rows: [['Giriş', '1,1000'], ['Stop loss', '1,0950 (50 pip risk)'], ['Take profit', '1,1100 (100 pip ödül)'], ['Başabaş win rate', '1 ÷ (1 + 2) = %33,3']],
      result: 'R:R = 100 ÷ 50 = 1:2 (2,0)',
    },
    good: [
      'Manuel setup’larda 1:1,5 ile 1:3 arası yaygındır. Daha yüksek oranlar ancak fiyat hedefe yeterince sık ulaşıyorsa işe yarar.',
      'R:R’yi gerçek win rate’inle birlikte oku: hedefine işlemlerin %20’sinde ulaşan 1:3’lük bir setup para kaybettirir.',
    ],
    pitfalls: [
      'Planlanan R:R, gerçekleşen R:R değildir. Gerçekte ne aldığını payoff oranın gösterir.',
      'Spread ve komisyon ödülü küçültür ve riski büyütür, özellikle kısa zaman dilimlerinde.',
      'R:R’yi “iyileştirmek” için hedefi sebepsiz yere uzaklaştırmak hedefe ulaşma oranını düşürür.',
    ],
    inWawe: { text: 'Wawe Journal’da her işlemin planlanan R:R’sini kaydedebilir ve ortalamanı görebilirsin; backtest replay’de emir paneli, emri vermeden önce riski, ödülü ve R:R’yi gösterir.', href: '/backtesting', label: 'Backtest replay’de dene' },
    faq: [
      { q: '1:2 risk-ödül her zaman 1:1’den iyi midir?', a: 'Ancak win rate çok fazla düşmezse. %60’ta 1:1 işlem başına +0,2R verir; %30’da 1:2 ise −0,1R.' },
      { q: 'Risk-ödül payoff oranından nasıl farklı?', a: 'Risk-ödül, işlemden önce stop ve hedeften planlanır. Payoff oranı ise işlemlerden sonra gerçek ortalama kazanç ve kaybından ölçülür.' },
      { q: 'Risk-ödül oranının 2 olması ne demek?', a: 'Hedef, girişe stop’un iki katı uzaklıkta. 100 $ riske edersen işlem hedefte 200 $ kazandırır, stop’ta 100 $ kaybettirir. Maliyetlerden önce kârda çıkmak için bu tür işlemlerin %33,3’ünden fazlasını kazanman gerekir.' },
      { q: 'Risk-ödül 1:2 mi yazılır, 2:1 mi?', a: 'İkisi de kullanılır. “Risk/ödül 1:2” ile “ödül/risk 2:1” aynı işlemi anlatır: bir birim riske karşı iki birim ödül. Pek çok trader ve platform yalnızca ödül katını yazar: 2,0 ya da 2R. Bir sayı tek başına verildiğinde hangi yönde kastedildiğini kontrol et.' },
      { q: 'TradingView’da risk-ödül oranını nasıl görürüm?', a: 'Long Position ya da Short Position (Uzun/Kısa Pozisyon) çizim aracını kullan. Aracı girişe yerleştir, sonra stop ve hedef kenarlarını sürükle; araç risk-ödül oranını kutunun ortasında gösterir. Ayarlarından hesap büyüklüğünü ve riskini girip miktarı da görebilirsin.' },
      { q: 'Day trading için iyi bir risk-ödül oranı kaç?', a: 'Tek bir sayı yok. Day trader’lar çoğu zaman 1:1,5 ile 1:2 hedefler, ama küçük hedeflerde spread ve komisyon daha büyük pay alır; bu yüzden gerçekleşen oran planlanandan düşük olur. Günlüğüne bak: maliyetlerden sonra gerçek win rate’in o oranın başabaş seviyesinin üstündeyse oran iyidir.' },
    ],
    table: {
      h: 'Risk-ödül oranı tablosu',
      intro: 'Her oran için başabaş win rate ve üç farklı win rate’te işlem başına ortalama sonuç (R cinsinden; 1R riske ettiğin tutar). Spread ve komisyon hariç.',
      head: ['Risk : ödül', 'Başabaş win rate', '%30 kazançta', '%40 kazançta', '%50 kazançta'],
      rows: RR_ROWS_TR,
      note: 'İşlem başına beklenen sonuç = win rate × R:R − (1 − win rate). +0,20R, ortalamada işlem başına riskinin %20’sini kazandığın anlamına gelir: 100 $ riske ediyorsan işlem başına 20 $.',
    },
    guide: [
      {
        h: 'Risk-ödül oranı nasıl hesaplanır',
        p: [
          'Giriş fiyatından iki mesafe ölç: stop loss’a (risk) ve take profit’e (ödül). Ödülü riske böl. Fiyatlar pip, puan ya da dolar olabilir; yeter ki iki mesafe de aynı birimde olsun.',
          'Short bir altın işlemi: giriş 4.000,00, stop 4.010,00, hedef 3.970,00. Risk = 10,00, ödül = 30,00, yani oran 30 ÷ 10 = 1:3. Short işlemde stop girişin üstünde, hedef altındadır; hesap aynıdır.',
          'Oran lot büyüklüğüne bağlı değildir. Lot büyüklüğü bir birim riskin kaç dolar ettiğini belirler; pozisyon büyüklüğü hesaplayıcı stop mesafesini ve işlem başına riskini lota çevirir.',
        ],
      },
      {
        h: 'Risk-ödül oranı ve win rate',
        p: [
          'Oran resmin yalnızca yarısı. Oran yükseldikçe hedef uzaklaşır ve fiyat oraya daha seyrek ulaşır. %20 isabetle 1:3 para kaybettirir (işlem başına −0,20R); %60 ile 1:1 para kazandırır (+0,20R).',
          'Tablodaki başabaş win rate’i o setup için gerçek win rate’inle karşılaştır. Günlüğün 1:1,5’lik işlemlerde %45 kazanç gösteriyorsa %40’lık başabaş seviyesinin üstündesin ve maliyetlerden önce işlem başına +0,13R avantajın var.',
        ],
      },
      {
        h: 'Planlanan ve gerçekleşen risk-ödül',
        p: [
          'Planladığın oran her zaman aldığın oran değildir. Stop’u başabaşa çekmek, erken kapatmak, kısmi çıkışlar ve slippage sonucu değiştirir. Gerçekleşen rakamı payoff oranın (ortalama kazanç ÷ ortalama kayıp) gösterir.',
          'Maliyetler de sayılır. 10 pip stop, 20 pip hedef ve 1 pip spread ile komisyonla gerçek risk yaklaşık 11 pip, gerçek ödül yaklaşık 19 pip olur; planlanan 1:2 aslında 1:1,7’ye yakındır.',
        ],
      },
    ],
    ctaP: 'Wawe Journal risk-ödül oranını ve diğer bütün rakamlarını kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
  'payoff-ratio': {
    term: 'Payoff oranı',
    h1: 'Payoff oranı nedir?',
    title: 'Payoff Oranı (Ortalama Kazanç ÷ Kayıp)',
    description: 'Payoff oranı, ortalama kazancının ortalama kaybına bölümüdür. Formülü, ihtiyacın olan win rate’i nasıl belirlediğini ve R:R’den farkını öğren.',
    short: 'Gerçek sonuçlarından, ortalama kazançlı işleminin ortalama zararlı işlemine bölümü.',
    formula: ['Payoff oranı = ortalama kazanç ÷ ortalama kayıp'],
    formulaNote: 'Ortalama kazanç = brüt kâr ÷ kazançlı işlem sayısı; ortalama kayıp = brüt zarar ÷ zararlı işlem sayısı (pozitif sayı olarak).',
    example: {
      intro: 'Bir aylık sonuçlar:',
      rows: [['Ortalama kazançlı işlem', '180 $'], ['Ortalama zararlı işlem', '−120 $'], ['Başabaş için gereken win rate', '1 ÷ (1 + 1,5) = %40']],
      result: 'Payoff oranı = 180 ÷ 120 = 1,5',
    },
    good: [
      '1’in üstü, ortalama kazancının ortalama kaybından büyük olduğu anlamına gelir.',
      'Onu win rate’inle birlikte oku: payoff 1,5 için %40’tan fazla kazanç gerekir, payoff 1,0 için %50’den fazla.',
    ],
    pitfalls: [
      'Yüksek win rate ile 1’in altında bir payoff, çoğu zaman kazançları erken kesip zararları koşturmak demektir.',
      'Birkaç büyük kazanç ortalamayı yükseltebilir; medyan kazanca da bak.',
    ],
    inWawe: { text: 'Wawe Journal ortalama kazancını, ortalama kaybını ve ikisinin oranını analizlerde ve PDF raporunda, hesap ve strateji bazında gösterir.', href: '/#analytics', label: 'Analizlere göz at' },
    faq: [
      { q: 'İyi bir payoff oranı kaç?', a: 'Win rate’ine bağlı. Trend stratejilerinde çoğu zaman %45’in altında win rate ile 2 veya daha yüksek payoff görülür; scalping stratejileri win rate yeterince yüksekse 1’in altındaki bir payoff ile de çalışabilir.' },
      { q: 'Payoff oranı profit factor ile aynı mı?', a: 'Hayır. Profit factor = payoff oranı × (kazançlı işlem sayısı ÷ zararlı işlem sayısı). Profit factor ne sıklıkla kazandığını içerir; payoff oranı içermez.' },
    ],
    ctaP: 'Wawe Journal payoff oranını ve diğer bütün rakamlarını kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
  'sharpe-ratio': {
    term: 'Sharpe oranı',
    h1: 'Sharpe oranı nedir?',
    title: 'Sharpe Oranı: Formül, İyi Değerler ve Örnek',
    description: 'Sharpe oranı formülü, iyi bir Sharpe oranının kaç olduğu, nasıl yıllıklandırıldığı ve trading günlüklerindeki işlem başı sürümün nasıl çalıştığı, örnekle.',
    short: 'Ortalama getirinin, getirilerin standart sapmasına bölümü: oynaklığın her birimi için ne kadar sonuç aldığın.',
    formula: ['Klasik: (ortalama getiri − risksiz faiz) ÷ getirilerin standart sapması', 'İşlem başına: işlem başı ortalama K/Z ÷ işlem başı K/Z’nin standart sapması'],
    formulaNote: 'Wawe Journal’da kullanılan işlem başı sürümde risksiz faiz yoktur ve yıllıklandırılmaz; bu yüzden onu yalnızca başka işlem başı Sharpe değerleriyle karşılaştır. En az iki işlem gerekir.',
    example: {
      intro: 'Beş işlem: +200 $, −100 $, +150 $, −50 $, +100 $',
      rows: [['İşlem başı ortalama K/Z', '300 ÷ 5 = 60 $'], ['Sapmaların kareleri', '19.600 + 25.600 + 8.100 + 12.100 + 1.600 = 67.000'], ['Varyans (÷ 5)', '13.400'], ['Standart sapma', '√13.400 ≈ 115,76 $']],
      result: 'İşlem başı Sharpe = 60 ÷ 115,76 ≈ 0,52',
    },
    table: {
      h: 'İyi bir Sharpe oranı kaç?',
      intro: 'Bu aralıklar, fonların ve çoğu backtest raporunun kullandığı yıllık Sharpe oranı için yaygın pratik kurallardır.',
      head: ['Yıllık Sharpe', 'Genel yorum'],
      rows: [
        ['0’ın altı', 'Zararda: ortalama getiri negatif (ya da risksiz faizin altında).'],
        ['0 ile 1 arası', 'Pozitif, ama getiriye göre dalgalanmalar büyük. Tek stratejilerde yaygın.'],
        ['1 ile 2 arası', 'İyi. Çoğu yatırımcı bunu birkaç yıl boyunca görmekten memnun olur.'],
        ['2 ile 3 arası', 'Çok iyi. Kısa dönemler ya da piyasa-nötr stratejiler dışında nadir.'],
        ['3’ün üstü', 'Olağanüstü. Örneklemi kontrol et: kısa bir geçmiş ya da maliyetsiz bir backtest çoğu zaman bunu açıklar.'],
      ],
      note: 'Bir standart değil, pratik bir kural. Sharpe oranlarını yalnızca aynı zaman ölçeğinde, yeterince uzun bir dönemde ve maliyetler dahil karşılaştır.',
    },
    guide: [
      {
        h: 'Sharpe oranı nasıl yıllıklandırılır',
        p: [
          'Bir dönemin Sharpe oranını, bir yıldaki dönem sayısının kareköküyle çarp. Günlük getiriler: × √252 ≈ 15,87. Haftalık: × √52 ≈ 7,21. Aylık: × √12 ≈ 3,46. Günlük 0,10’luk bir Sharpe yılda yaklaşık 1,59 eder.',
          'Bu, bir dönemin getirisinin bir öncekine bağlı olmadığını varsayar. İşlem başı Sharpe için aynı fikir, × √(yıllık işlem sayısı), ancak işlemlerin bağımsız ve büyüklükleri benzerse işe yarar; sonucu kaba bir yol gösterici olarak gör.',
        ],
      },
      {
        h: 'Sharpe oranı ve Sortino oranı',
        p: [
          'Sharpe oranı bütün getirilerin standart sapmasına böler; bu yüzden büyük kazançlı bir gün de büyük kayıplı bir gün gibi risk sayılır. Sortino oranı yalnızca aşağı yönlü sapmaya, yani zararlı getirilerin dağılımına böler.',
          'Sonuçları dengesiz olan bir trader için, yani birkaç büyük kazanç ve çok sayıda küçük kayıp varsa, Sortino genellikle Sharpe’tan yüksek çıkar ve riski daha iyi anlatır. İkisini de kullan ve max drawdown’a da bak; çünkü iki oran da en kötü kayıp serisinin ne kadar derin olduğunu söylemez.',
        ],
      },
    ],
    good: [
      'Yüksek olması daha istikrarlı sonuç demektir. Kârlı manuel trader’larda işlem başına 0,2 ile 0,5 arası değerler yaygındır.',
      'Aynı hesaptaki stratejileri karşılaştırmak için kullan: yüksek olan sana aynı sonucu daha küçük dalgalanmalarla verir.',
    ],
    pitfalls: [
      'Sharpe büyük kazançları da risk sayar, çünkü bütün sapmaları kullanır. Sortino oranı yalnızca aşağı yönü kullanır.',
      'İşlem başı ve yıllık Sharpe oranları birbiriyle karşılaştırılamaz.',
      'Bir avuç işlemle standart sapma, dolayısıyla oran da güvenilmezdir.',
    ],
    inWawe: { text: 'Wawe Journal işlem başı Sharpe oranını analizlerde profit factor’ün yanında gösterir ve önceki dönemle karşılaştırır.', href: '/#analytics', label: 'Analizlere göz at' },
    faq: [
      { q: 'Sharpe oranım neden “—” görünüyor?', a: 'İkiden az kapanmış işlem varsa ya da her işlem tam olarak aynı sonucu verdiyse standart sapma sıfırdır ve oran hesaplanamaz.' },
      { q: 'İyi bir Sharpe oranı kaç?', a: 'Bir fonun yıllık Sharpe’ında 1’in üstü iyi, 2’nin üstü çok iyidir. İşlem başı Sharpe farklı bir ölçektir; onu yalnızca kendi stratejilerin ya da dönemlerinle karşılaştır.' },
      { q: 'Sharpe oranı denklemi nedir?', a: 'Sharpe oranı = (ortalama getiri − risksiz faiz) ÷ getirilerin standart sapması. Aylık getirilerin ortalaması %1,5, risksiz faiz ayda %0,3 ve standart sapma %4 ise aylık Sharpe (1,5 − 0,3) ÷ 4 = 0,30, yıllık yaklaşık 1,04’tür (× √12).' },
      { q: 'Sharpe oranı çok yüksek olabilir mi?', a: 'Evet, şu anlamda: çok yüksek bir değer çoğu zaman bir uyarı işaretidir. Uzun ve gerçek bir geçmişte 3’ün üstü nadirdir; kısa bir geçmişte ya da backtest’te genellikle çok az veri noktası, eksik maliyetler ya da nadir ama büyük kayıplar taşıyan bir strateji demektir. Opsiyon satmak ya da martingale büyüklendirme böyledir: bozulana kadar pürüzsüz görünürler.' },
    ],
    ctaP: 'Wawe Journal Sharpe oranını ve diğer bütün rakamlarını kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
  'pip': {
    term: 'Pip',
    h1: 'Forex’te pip nedir?',
    title: 'Pip Nedir? Pip Değeri Hesaplama ve Örnek',
    description: 'Pip, forex’te fiyat hareketinin standart birimidir. USD ve JPY paritelerinde pip büyüklüğü, lot başına pip değeri hesaplama ve pip’in paraya dönüşmesi.',
    short: 'Bir paritenin fiyat hareketindeki standart birim: çoğu paritede 0,0001, yen ile kote edilen paritelerde 0,01.',
    formula: [
      'Pip büyüklüğü = 0,0001 (çoğu parite) ya da 0,01 (JPY ile kote edilenler)',
      '1 lotun pip değeri = pip büyüklüğü × 100.000 birim, kote para biriminde',
      'Kâr ya da zarar = pip × 1 lotun pip değeri × lot',
    ],
    formulaNote: 'Pip değeri kote para biriminde çıkar: kote para birimi USD ise lot başına tam 10 $. Diğer paritelerde güncel kurdan çevir: USD/JPY’de bir pip lot başına 1.000 yen eder, USD/JPY 150’deyken yaklaşık 6,67 $. Çoğu broker beşinci haneyi de gösterir: pipette, yani pip’in onda biri.',
    example: {
      intro: '0,50 lotluk long bir EUR/USD işlemi:',
      rows: [['Giriş', '1,0850'], ['Çıkış', '1,0885'], ['Hareket', '1,0885 − 1,0850 = 0,0035 = 35 pip'], ['Pip değeri', 'lot başına 10 $ × 0,50 = pip başına 5 $']],
      result: 'Kâr = 35 pip × 5 $ = 175 $',
    },
    good: [
      'Pip bir birimdir, puan tablosu değil. 20 pip’lik stop hızlı bir paritede dar, sakin bir paritede geniş olabilir; stop’u sabit bir pip sayısından değil, grafikten belirle.',
      'Pariteler arası sonuçları pip ile değil, para ya da R ile karşılaştır: USD/JPY’de bir pip, EUR/USD’dekinden daha az eder.',
      'Altın ve endeksler çoğu zaman pip yerine puan ya da fiyatla (altında 1,00 $) ölçülür. Bir stop büyüklüğünü kopyalamadan önce platformunun hangi birimi kullandığını kontrol et.',
    ],
    pitfalls: [
      'Pip ile point’i karıştırmak. 5 haneli bir EUR/USD kotasyonunda MetaTrader’daki bir point 0,00001’dir, yani 10 point 1 pip eder.',
      'Her pip’in lot başına 10 $ ettiğini sanmak. Bu yalnızca kote para birimi USD iken geçerli.',
      'İşlemleri lot büyüklüğü olmadan “+30 pip” diye değerlendirmek: parasal sonuç ikisine birden bağlı.',
    ],
    inWawe: { text: 'Wawe Journal işlemlerini cTrader’dan ve MetaTrader 4/5’ten otomatik senkronize eder; giriş, stop loss ve komisyon ile swap sonrası K/Z ile birlikte. Böylece her işlemi yalnızca pip ile değil, para ve R ile incelersin.', href: '/#journal', label: 'Günlüğe göz at' },
    faq: [
      { q: '1 pip kaç dolar?', a: 'Standart bir lotta (100.000 birim) kote para birimi USD ise, EUR/USD ya da GBP/USD’deki gibi, bir pip 10 $ eder. 0,10 lotta 1 $, 0,01 lotta 0,10 $. Diğer paritelerde değer kurla birlikte değişir.' },
      { q: 'Altında pip nedir?', a: 'Tek bir standart yok. Pek çok broker XAU/USD’de 0,10 $’ı pip sayar, bazıları 0,01 $’ı ya da 1,00 $’ı. 100 onsluk bir lotta altın fiyatındaki her 1,00 $’lık hareket, broker’ın buna ne dediğinden bağımsız olarak lot başına 100 $ eder.' },
      { q: 'Pip ile point arasındaki fark ne?', a: 'MetaTrader’da point, broker’ın kote ettiği en küçük fiyat adımıdır. 5 haneli bir EUR/USD kotasyonunda point 0,00001’dir, yani 10 point 1 pip eder. Endekslerde ve altında “puan” çoğu zaman tam fiyat birimi anlamına gelir.' },
    ],
    ctaP: 'Wawe Journal senkronize ettiğin ya da içe aktardığın her işlemi, parite fark etmeksizin win rate, expectancy ve R-multiple’a çevirir. Başlamak ücretsiz.',
  },
  'lot-size': {
    term: 'Lot büyüklüğü',
    h1: 'Trading’de lot büyüklüğü nedir?',
    title: 'Lot Hesaplama: Forex’te Lot Büyüklüğü',
    description: 'Forex’te lot nedir (standart, mini, mikro) ve lot büyüklüğü stop loss ile işlem başına riskten nasıl hesaplanır: örnek hesaplama ve sık yapılan hatalar.',
    short: 'Bir pozisyonun büyüklüğü. Forex’te bir standart lot baz para biriminden 100.000 birimdir; 0,10 mini lot, 0,01 mikro lottur.',
    formula: [
      'Risk tutarı = hesap bakiyesi × işlem başına risk (%)',
      'Lot = risk tutarı ÷ (pip cinsinden stop loss × 1 lotun pip değeri)',
    ],
    formulaNote: 'Broker’ının lot adımına, genellikle 0,01’e, aşağı yuvarla; böylece gerçek risk limitinin altında kalır. Altında stop’u fiyat mesafesi olarak ve lot başına 1,00 $’lık hareketin değerini kullan: 100 onsluk lotta 100 $.',
    example: {
      intro: '10.000 $’lık hesapta %1 riskle, 30 pip stop’lu bir GBP/USD işlemi:',
      rows: [['Risk tutarı', '10.000 $ × %1 = 100 $'], ['1 lotun pip değeri', '10 $'], ['Stop’ta 1 lotun zararı', '30 × 10 $ = 300 $'], ['Tam büyüklük', '100 $ ÷ 300 $ = 0,333 lot']],
      result: 'Lot = 0,33 (aşağı yuvarlandı): stop’ta zarar 99 $',
    },
    good: [
      'Doğru lot büyüklüğü sabit tuttuğun bir sayı değil, stop’ta planladığın riski kaybettiren büyüklüktür. Stop genişledikçe lot azalır.',
      'Pek çok trader işlem başına hesabın %0,5 ile %2’sini riske eder. Prop firma challenge’ında küçük risk, günlük kayıp ve max drawdown limitlerinin altında daha fazla alan bırakır.',
    ],
    pitfalls: [
      'Stop değişirken aynı lotla işlem açmak: 50 pip’lik stop bu durumda 10 pip’lik stop’un beş katını riske eder.',
      'Aşağı yerine yukarı yuvarlamak; her zarar planladığından biraz büyük olur.',
      'Bir lotun her yerde aynı olduğunu sanmak: altında genellikle 100 ons, gümüşte 5.000 ons; endeks ve kriptoda broker’a göre değişir.',
    ],
    inWawe: { text: 'Wawe Journal R-multiple’ları her işlemin stop loss’undan hesaplar; böylece lot büyüklüğün değişse de sonuçların karşılaştırılabilir kalır. AI koç da kayıplarının ne sıklıkla −1R’yi aştığını gösterir.', href: '/#analytics', label: 'Analizlere göz at' },
    faq: [
      { q: 'Forex’te 0,01 lot ne demek?', a: 'Mikro lot: baz para biriminden 1.000 birim. EUR/USD’de 0,01 lotta bir pip 0,10 $ eder, yani 20 pip’lik stop 2 $ riske eder.' },
      { q: '1.000 $’lık hesapta kaç lot açmalıyım?', a: 'Yalnızca hesaba değil, stop’una bağlı. EUR/USD’de 20 pip stop ile %1 (10 $) riske edersen 10 $ ÷ (20 × 10 $) = 0,05 lot; 50 pip stop ile 0,02 lot.' },
      { q: 'Kaldıraç lot büyüklüğümü değiştirir mi?', a: 'Hayır. Kaldıraç bir pozisyonun ne kadar marjin istediğini belirler, yani açabileceğin en büyük pozisyonu sınırlar. Açman gereken lot ise stop’undan ve işlem başına riskinden gelir.' },
    ],
    ctaP: 'Wawe Journal her işlemi stop’undan R ile ölçer; lot hesabının zararlarını planladığın yerde tutup tutmadığını görürsün. Başlamak ücretsiz.',
  },
  'spread': {
    term: 'Spread',
    h1: 'Trading’de spread nedir?',
    title: 'Spread Nedir? Maliyeti ve Örnek Hesaplama',
    description: 'Spread, alış ve satış fiyatı arasındaki farktır. İşlem başına maliyetini nasıl hesaplayacağını ve neden en çok kısa vadeli işlemlerde ağır bastığını gör.',
    short: 'Alırken ödediğin ask fiyatı ile satarken aldığın bid fiyatı arasındaki fark: her işlemde ödediğin bir maliyet.',
    formula: [
      'Spread = ask fiyatı − bid fiyatı',
      'Spread maliyeti = pip cinsinden spread × 1 lotun pip değeri × lot',
    ],
    formulaNote: 'Long işlem ask’tan açılır, bid’den kapanır; yani her işlem spread kadar ekside başlar. Raw spread hesaplar ayrıca lot başına komisyon alır; toplam maliyet için ikisini topla.',
    example: {
      intro: 'EUR/USD 1,08500 bid / 1,08512 ask, 2 lot:',
      rows: [['Spread', '1,08512 − 1,08500 = 0,00012 = 1,2 pip'], ['Lot başına maliyet', '1,2 × 10 $ = 12 $'], ['2 lotun maliyeti', '2 × 12 $ = 24 $'], ['10 pip stop’taki payı', '1,2 ÷ 10 = riskin %12’si']],
      result: 'İşlem 24 $ ekside başlar: 10 pip stop’ta riskin %12’si, 50 pip stop’ta yalnızca %2,4’ü',
    },
    good: [
      'En dar spread’ler likit saatlerde majör paritelerdedir; çapraz pariteler, egzotikler ve altın daha geniştir ve büyük haberlerde her piyasada spread açılır.',
      'Spread’i stop ve hedefine göre değerlendir. İşlem ne kadar kısaysa spread’in aldığı pay o kadar büyük olur.',
    ],
    pitfalls: [
      'Haber açıklamalarında ve günlük rollover’da, spread’ler birkaç kat açılabilirken dar stop’la beklemek: stop’u tek başına spread vurabilir.',
      'Broker’ları yalnızca spread’e göre karşılaştırmak. Raw spread artı komisyon, komisyonsuz daha geniş bir spread’den pahalı da olabilir ucuz da; lot başına toplamı karşılaştır.',
      'Short işlemin ask’tan kapandığını unutmak: grafik genellikle bid’i gösterir, bu yüzden short stop’un grafik oraya değmeden tetiklenebilir.',
    ],
    inWawe: { text: 'Spread zaten broker’ının doldurduğu fiyatların içinde; bu yüzden Wawe Journal’ın cTrader ve MetaTrader 4/5’ten senkronize ettiği her işlemin K/Z’sinde vardır. Komisyon ve swap da sayılır; profit factor ve expectancy bu net sonuçtan hesaplanır.', href: '/#analytics', label: 'Analizlere göz at' },
    faq: [
      { q: '2 pip spread yüksek mi?', a: 'Likit saatlerde EUR/USD için yüksek tarafta; çapraz bir paritede, egzotikte ya da haber sırasında normal olabilir. Önemli olan stop’undaki payı: 2 pip, 10 pip’lik stop’un %20’si ama 50 pip’lik stop’un yalnızca %4’üdür.' },
      { q: 'Spread gece neden açılıyor?', a: 'Günlük rollover civarında, New York saatiyle 17:00 dolayında, likidite zayıftır ve pek çok banka fiyatlarını yeniler; broker’lar da birkaç dakikalığına spread’i açar. Aynısı büyük haber açıklamalarında da olur.' },
      { q: 'Spread’i açarken mi ödüyorum, kapatırken mi?', a: 'Bir açılış-kapanış turunda bir kez. Alış ask’tan açılır, bid’den kapanır; ikisi arasındaki fark spread’dir, onu açılışta ya da kapanışta ödenmiş saysan da.' },
    ],
    ctaP: 'Wawe Journal rakamlarını maliyetler sonrası net K/Z’den hesaplar; yalnızca spread ve komisyondan önce işe yarayan bir strateji böylece ortaya çıkar. Başlamak ücretsiz.',
  },
  'leverage': {
    term: 'Kaldıraç',
    h1: 'Trading’de kaldıraç nedir?',
    title: 'Kaldıraç Nedir? Marjin, Oran ve Örnek',
    description: 'Kaldıraç, marjininden büyük pozisyon açmanı sağlar. Marjin ve efektif kaldıraç hesaplama, AB, İngiltere ve ABD limitleri ve kaldıracın neyi değiştirmediği.',
    short: 'Broker’ının tuttuğu marjine göre ne kadar büyük pozisyon açabileceğin: 1:30’da 1.000 $ marjin 30.000 $’lık pozisyon açar.',
    formula: [
      'Pozisyon değeri = lot × sözleşme büyüklüğü × fiyat',
      'Gereken marjin = pozisyon değeri ÷ kaldıraç',
      'Efektif kaldıraç = pozisyon değeri ÷ hesap bakiyesi',
    ],
    formulaNote: 'Hesap kaldıracı (1:30, 1:500) yalnızca marjini belirler. Efektif kaldıraç gerçekte kullandığındır ve stop’unla birlikte her hareketin sana ne kadara mal olacağına karar verir.',
    example: {
      intro: '10.000 $’lık hesapta 1,1600’dan 1 lot EUR/USD:',
      rows: [['Pozisyon değeri', '1 × 100.000 × 1,1600 = 116.000 $'], ['1:30’da marjin', '116.000 ÷ 30 = 3.866,67 $'], ['1:100’de marjin', '116.000 ÷ 100 = 1.160 $'], ['Efektif kaldıraç', '116.000 ÷ 10.000 = 11,6:1']],
      result: '20 pip’lik hareket 1:30’da da 1:100’de de 200 $ kazandırır ya da kaybettirir: kaldıraç riski değil, marjini değiştirir',
    },
    good: [
      'AB ve İngiltere’de bireysel yatırımcı limitleri: majör paritelerde 1:30, diğer paritelerde, altında ve majör endekslerde 1:20. ABD’de bireysel forex kaldıracı majörlerde 1:50, diğerlerinde 1:20 ile sınırlı.',
      'Pek çok trader açık pozisyonlarını bakiyenin yaklaşık 5 ile 10 katının altında tutar ve işlem başına %0,5 ile %2 riske eder. Prop firma hesapları kendi kaldıraçlarını belirler.',
    ],
    pitfalls: [
      'Yüksek hesap kaldıracını daha büyük işlem açmak için bir sebep saymak. Kaldıraç yalnızca marjini düşürür; riski lot büyüklüğü belirler.',
      'Serbest marjini göz ardı etmek: açık pozisyonlar onu tüketir ve stop-out seviyesinde (çoğu zaman %50) broker işlemleri kapatmaya başlar.',
      'Korelasyonlu pozisyonların toplandığını unutmak: her biri 1 lot olan üç EUR’lu işlem, yaklaşık 3 lot euro pozisyonu demektir.',
    ],
    inWawe: { text: 'Wawe Journal bir işlemi hesabın kaldıracına göre değil, stop’una göre değerlendirir: R-multiple’lar her işlemin neyi riske edip ne kazandırdığını gösterir, prop firma takipçisi de günlük kayıp ve max drawdown limitlerini gerçek zamanlı izler.', href: '/prop-firm-tracker', label: 'Prop firma kural takibi' },
    faq: [
      { q: '1:100 kaldıraç ne demek?', a: 'Her 1 $ marjin için 100 $’lık pozisyon açabilirsin. 1,1600’dan 116.000 $ eden 1 lot EUR/USD, 1:100’de 1.160 $ marjin ister.' },
      { q: 'Yüksek kaldıraç daha mı riskli?', a: 'Tek başına hayır. Aynı lot ve aynı stop ile bir işlem 1:30’da da 1:500’de de aynı parayı kaybettirir. Yüksek kaldıraç daha büyük pozisyon açmana izin verir; risk oradan gelir.' },
      { q: 'Kaldıraç ile marjin arasındaki fark ne?', a: 'Marjin, pozisyon açıkken broker’ın tuttuğu paradır; kaldıraç ise pozisyon ile bu marjin arasındaki orandır. Marjin = pozisyon değeri ÷ kaldıraç; yani 1:30’da 30.000 $’lık pozisyon 1.000 $ marjin tutar.' },
    ],
    ctaP: 'Wawe Journal, hesabın kaldıracı ne olursa olsun, işlemlerinin gerçekte neyi riske ettiğini R ile ve prop firma limitlerine göre gösterir. Başlamak ücretsiz.',
  },
  'risk-of-ruin': {
    term: 'İflas riski (risk of ruin)',
    h1: 'Trading’de iflas riski (risk of ruin) nedir?',
    title: 'İflas Riski (Risk of Ruin): Formül ve Örnek',
    description: 'İflas riski, bir kayıp serisinin hesabını geri dönemeyeceğin bir seviyeye indirme olasılığıdır. Formül, örnek hesaplama ve işlem başına riskin etkisi.',
    short: 'Bir kayıp serisinin hesabını iflas seviyesine indirme olasılığı: sıfır, bakiyenin yarısı ya da bir prop firmanın max drawdown’ı gibi.',
    formula: [
      'Avantaj (edge) = win rate − kayıp oranı',
      'Birim = iflas drawdown’ı ÷ işlem başına risk',
      'İflas riski ≈ ((1 − avantaj) ÷ (1 + avantaj)) ^ birim',
    ],
    formulaNote: 'Bu klasik formül; aynı tutarı kazanan ya da kaybeden işlemler (1:1; burada avantaj, R cinsinden expectancy’ne eşittir), işlem başına sabit risk ve sınırsız işlem sayısı içindir. Başka risk-ödül oranlarında, bileşik riskte ya da belirli bir işlem sayısında Monte Carlo simülasyonu, iflas seviyesine inen simüle hesapları sayar.',
    example: {
      intro: '1:1 işlemlerde %55 win rate, iflas seviyesi başlangıç bakiyesinden %20 drawdown:',
      rows: [['Avantaj', '0,55 − 0,45 = 0,10'], ['Taban', '(1 − 0,10) ÷ (1 + 0,10) = 0,818'], ['İşlem başına %2 risk (10 birim)', '0,818^10 ≈ %13,4'], ['İşlem başına %1 risk (20 birim)', '0,818^20 ≈ %1,8']],
      result: 'İşlem başına riski yarıya indirmek, iflas riskini yaklaşık %13,4’ten yaklaşık %1,8’e düşürür',
    },
    good: [
      'Kabul edemeyeceğin drawdown için iflas riskini sıfıra yakın tut: %1 bile, senin rakamlarınla işlem yapan her yüz trader’dan birinin o seviyeye indiği anlamına gelir.',
      'İşlem başına risk, doğrudan kontrol ettiğin rakamdır; win rate ve payoff oranın ise trading’in geliştikçe yavaş yavaş değişir.',
    ],
    pitfalls: [
      'Kısa bir dönemden ya da backtest’ten gelen win rate’i kullanmak. %2 riskte %55 yerine %52 kazanç, örnekteki iflas riskini %13,4’ten %44,9’a çıkarır.',
      'Kayıpları geri almak için riski artırmak: bakiye azaldıkça her kayıp seni iflas seviyesine daha çok yaklaştırır.',
      'Sonucu kesin saymak. Gerçek işlemlerin büyüklüğü değişir, kayıplar seri hâlinde gelir ve slippage bazı kayıpları büyütür; gerçek risk daha yüksektir.',
    ],
    inWawe: { text: 'Wawe Journal hesaba gereken rakamları kendi işlemlerinden verir: win rate, payoff oranı ve expectancy, hesap ve strateji bazında. Böylece tahmin yerine gerçek sonuçlarla hesaplarsın.', href: '/#analytics', label: 'Analizlere göz at' },
    faq: [
      { q: 'Kârlı bir strateji de batabilir mi?', a: 'Evet. 1:1 işlemlerde %55 win rate gerçek bir avantajdır; yine de işlem başına %2 riskle tam bu rakamlara sahip hesapların yaklaşık %13’ü bir noktada başlangıç bakiyesinin %20 altına düşer. En doğrudan çözüm, işlem başına riski düşürmektir.' },
      { q: 'Prop firma challenge’ı için hangi iflas seviyesini kullanmalıyım?', a: 'Firmanın max drawdown’ını; çoğu zaman başlangıç bakiyesinin %10’u. İşlem başına %1 riskte bu limit yalnızca 10 kayıp birimi uzakta; %0,5’te 20.' },
      { q: 'Risk-ödül oranı iflas riskini değiştirir mi?', a: 'Evet, avantaj üzerinden: kazançlar büyüdükçe daha az kazançlı işleme ihtiyaç duyarsın ve işlem başına avantaj büyür. Ama yüksek oran genellikle daha düşük win rate ve daha uzun kayıp serileriyle gelir; ikisini birlikte kontrol et.' },
    ],
    ctaP: 'Wawe Journal gerçek win rate’ini, payoff oranını ve expectancy’ni, yani iflas riskinin bağlı olduğu rakamları gösterir. Başlamak ücretsiz.',
  },
  'consistency-rule': {
    term: 'Tutarlılık kuralı',
    h1: 'Prop trading’de tutarlılık kuralı nedir?',
    title: 'Prop Firma Tutarlılık Kuralı: Formül ve Örnek',
    description: 'Tutarlılık kuralı, kârının ne kadarının tek bir günden gelebileceğini sınırlar. Formül, en iyi günün fazla büyükse ne kadar daha kâr gerektiği ve bir örnek.',
    short: 'En iyi gününün kârını toplam kârının (ya da kâr hedefinin) bir payıyla sınırlayan prop firma kuralı: tek bir şanslı gün challenge’ı tek başına geçiremesin diye.',
    formula: [
      'En iyi gün payı = en iyi günün kârı ÷ taban × 100',
      'Taban = toplam net kâr, yalnızca kârlı günlerin kârı ya da kâr hedefi (firmaya göre)',
      'Gereken ek kâr = en iyi gün ÷ (limit ÷ 100) − taban',
    ],
    formulaNote: 'Taban kâr hedefi olduğunda (Topstep), limiti aşmak hedefi en iyi gün ÷ (limit ÷ 100) seviyesine yükseltir. Çoğu firmada limiti aşmak ihlal değildir: pay yeniden limitin altına inene kadar işleme devam edersin.',
    example: {
      intro: 'Toplam net kâr üzerinden %40 tutarlılık kuralı olan bir challenge:',
      rows: [['Günlük sonuçlar', '+1.200 $, −300 $, +400 $, +200 $'], ['Toplam net kâr', '1.500 $'], ['En iyi gün payı', '1.200 ÷ 1.500 = %80'], ['Gereken toplam kâr', '1.200 ÷ 0,40 = 3.000 $'], ['Yalnızca kârlı günlere göre pay (diğer firmalar)', '1.200 ÷ 1.800 = %66,7']],
      result: 'Gereken ek kâr = 3.000 $ − 1.500 $ = 1.500 $, 1.200 $’dan küçük günlerle',
    },
    good: [
      'Limitler toplam kârın yaklaşık %15’i (sıkı) ile %50’si arasında değişir. FTMO 1-Step toplam kârın %50’sini, Topstep’in Trading Combine’ı kâr hedefinin %55’ini kullanır.',
      'Sabit risk kuralı kendiliğinden sağlar: %50 limitte yaklaşık iki, %30’da dört, %15’te yedi eşit kârlı güne ihtiyacın olur.',
    ],
    pitfalls: [
      'İyi bir günde lotu ikiye katlamak: tek bir aşırı büyük kazanç, kuralı bozmanın en yaygın yoludur.',
      'Yanlış tabanı okumak: toplam net kârın, kârlı günlerin ya da kâr hedefinin %40’ı aynı günler için farklı sonuç verir.',
      'Açığı kapatmak için tek bir büyük güne yüklenmek: eski en iyi günden büyük bir gün yeni en iyi gün olur ve çıtayı yeniden yükseltir.',
    ],
    inWawe: { text: 'Wawe Journal’ın prop firma takipçisi tutarlılık kuralını günlük kayıp, max drawdown, kâr hedefi ve minimum işlem günüyle birlikte kontrol eder ve kural sağlanmadığında seni uyarır. Ne kadar daha kâr gerektiğini ücretsiz hesaplayıcı gösterir.', href: '/prop-firm-tracker', label: 'Prop firma kural takibi' },
    faq: [
      { q: 'Tutarlılık kuralını aşmak challenge’ı kaybettirir mi?', a: 'Çoğu firmada hayır. Limiti aşmak ihlal değildir: kural yeniden sağlanana kadar işleme devam edersin, bu da pratikte hedefini yükseltir. Birkaç firma kuralı yalnızca ödemede uygular; firmanın şartlarını kontrol et.' },
      { q: 'Tutarlılık kuralı nasıl hesaplanır?', a: 'En iyi gününün kârını toplam kârına böl. 2.000 $ toplam kârda 900 $’lık en iyi gün %45 eder: %50 kuralını sağlar ama %40 kuralını sağlamaz.' },
      { q: 'Kuralı bozmadan tek günde en fazla ne kadar kazanabilirim?', a: 'Toplam kârın P ve limitin L ise sonraki gün en fazla L × P ÷ (1 − L) kazanabilirsin. 2.000 $ kâr ve %40 limitle bu 0,40 × 2.000 ÷ 0,60 ≈ 1.333 $ eder.' },
    ],
    ctaP: 'Wawe Journal, challenge’ının günlük kayıp, max drawdown, kâr hedefi ve tutarlılık kurallarını senkronize olan kendi işlemlerinden takip eder. Başlamak ücretsiz.',
  },
};
