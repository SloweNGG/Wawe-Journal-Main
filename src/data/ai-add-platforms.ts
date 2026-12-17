// Home page, "Add trades from a screenshot" section: the platforms listed one by one.
//  - ok:   the live AI read at least one REAL screenshot of this platform completely right (measured 2026-12-16).
//  - rest: the in-app guide knows which screen to capture, but the AI has not been proven on a real screenshot yet.
// Move a name from rest to ok only after such a test. Every name must exist in the in-app guide
// (public/interface/quick-add/js/ai-platforms.js); tests/landing-ai-add.test.js checks it.
// Binary option platforms are readable too but left off the home page on purpose.
import COLORS from './ai-logo-colors.json' with { type: 'json' };
export type PlatformGroup = { id: string; ok: string[]; rest: string[] };

// Logos: public/images/platforms/ai/<slug>.webp (104 px, one plate shape for all). Found 2026-12-16 on each company's own
// site or its App Store page (publisher checked), each one looked at before it was added. They only say which platform is
// readable; the trademark note is in the footer.
const SLUGS: Record<string, string> = { 'SBI証券': 'sbi', '三菱UFJ eスマート証券': 'mufg-esmart', '楽天証券': 'rakuten', 'GMOクリック証券': 'gmo-click', '키움증권': 'kiwoom', '东方财富': 'eastmoney', '同花顺': 'tonghuashun' };
export const logoSlug = (n: string) => SLUGS[n] || n.toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** The colour of a platform's light on its way to the W. */
export const logoColor = (n: string) => (COLORS as Record<string, string>)[logoSlug(n)] || '#a78bfa';

export const AI_PLATFORMS: PlatformGroup[] = [
  {
    id: 'crypto',
    ok: ['Binance', 'Bybit', 'OKX', 'BingX', 'KuCoin', 'Gate', 'Paribu'],
    rest: ['Bitget', 'MEXC', 'Hyperliquid', 'Coinbase Advanced', 'Kraken Pro', 'HTX', 'Phemex', 'Deribit', 'Crypto.com', 'dYdX', 'GMX', 'BtcTurk', 'Binance TR', 'OKX TR', 'Bitlo', 'Icrypex', 'Bitvavo', 'Bitpanda', 'Bitstamp', 'Gemini ActiveTrader', 'WEEX', 'BloFin', 'Bitunix', 'ApeX', 'Jupiter Perps', 'XT.com', 'Backpack', 'Upbit', 'Bithumb', 'Coincheck'],
  },
  {
    id: 'forex',
    ok: ['MetaTrader 5', 'MetaTrader 4', 'cTrader', 'TradingView', 'DXtrade', 'TradeLocker', 'XTB', 'Exness', 'eToro', 'Trading 212', 'Pepperstone', 'HFM', 'Admirals', 'AMarkets', 'LiteFinance', 'Swissquote'],
    rest: ['Match-Trader', 'OANDA', 'IG', 'Plus500', 'Capital.com', 'Saxo', 'FOREX.com', 'CMC Markets', 'Libertex', 'FxPro', 'JustMarkets', 'ThinkTrader', 'OctaTrader', 'ProRealTime'],
  },
  {
    id: 'futures',
    ok: ['Tradovate', 'TopstepX', 'NinjaTrader 8', 'WealthCharts', 'MotiveWave', 'MultiCharts', 'MetroTrade', 'FTMO'],
    rest: ['Rithmic R | Trader Pro', 'Sierra Chart', 'Quantower', 'ATAS', 'Bookmap', 'Jigsaw', 'Volumetrica', 'The5ers', 'FundedNext', 'FundingPips', 'E8 Markets', 'Alpha Capital Group', 'Take Profit Trader'],
  },
  {
    id: 'stocks',
    ok: ['Interactive Brokers', 'thinkorswim', 'tastytrade', 'TradeStation', 'Sterling Trader Pro', 'Lightspeed', 'moomoo / Futu', 'flatex'],
    rest: ['Charles Schwab', 'Fidelity', 'E*TRADE', 'Robinhood', 'Webull', 'DAS Trader', 'TC2000', 'Wealthsimple', 'Questrade', 'Tiger Brokers', 'Trade Republic', 'Scalable Capital', 'DEGIRO', 'comdirect', 'Bourse Direct', 'Revolut', 'Freetrade', 'Hargreaves Lansdown', 'CommSec', 'SelfWealth', 'Stake'],
  },
  {
    id: 'turkey',
    ok: ['İş Yatırım TradeMaster', 'İş Bankası', 'Garanti BBVA', 'Gedik Trader', 'GCM Yatırım', 'YF Trade', 'Matriks', 'Foreks FXPlus', 'InvestAZ'],
    rest: ['Midas', 'QNB Invest', 'Ak Yatırım TradeAll', 'DenizTrader', 'İntegral'],
  },
  {
    id: 'asia',
    ok: ['SBI証券', '三菱UFJ eスマート証券', 'Upstox'],
    rest: ['Zerodha', 'Groww', 'Dhan', 'Fyers', 'Angel One', 'ICICI Direct', '5paisa', '楽天証券', 'GMOクリック証券', 'DMM FX', '키움증권', 'Mirae Asset', '东方财富', '同花顺', 'Wenhua', 'Stockbit', 'Ajaib', 'Nelogica Profit', 'XP Investimentos', 'Rico', 'Clear Corretora'],
  },
];
export const AI_PLATFORM_COUNT = AI_PLATFORMS.reduce((n, g) => n + g.ok.length + g.rest.length, 0);

// The example reads: three platforms with their own column names and looks, one journal format. Prices, size and P&L add up
// (point value per lot, coin or contract in `unit`; tests/landing-ai-add.test.js checks it). Invented trades, marked "example".
export const SHOTS = [
  {
    id: 'mt5', name: 'MetaTrader 5', light: true, cols: ['Symbol', 'Type', 'Volume', 'Price', 'Price', 'Profit'],
    rows: [
      { sym: 'XAUUSD', side: 'Long', raw: 'buy', lot: '0.50', entry: '2,641.20', exit: '2,648.70', pnl: '+375.00', unit: 100 },
      { sym: 'EURUSD', side: 'Short', raw: 'sell', lot: '1.00', entry: '1.05240', exit: '1.05010', pnl: '+230.00', unit: 100000 },
      { sym: 'NAS100', side: 'Long', raw: 'buy', lot: '2.00', entry: '21,480.5', exit: '21,452.0', pnl: '-57.00', unit: 1 },
    ],
  },
  {
    id: 'bybit', name: 'Bybit', light: false, cols: ['Contracts', 'Direction', 'Qty', 'Entry Price', 'Exit Price', 'Closed P&L'],
    rows: [
      { sym: 'BTCUSDT', side: 'Long', raw: 'Long', lot: '0.150', entry: '96,420.0', exit: '97,180.0', pnl: '+114.00', unit: 1 },
      { sym: 'ETHUSDT', side: 'Short', raw: 'Short', lot: '2.00', entry: '3,412.50', exit: '3,380.10', pnl: '+64.80', unit: 1 },
      { sym: 'SOLUSDT', side: 'Long', raw: 'Long', lot: '40.0', entry: '214.20', exit: '212.85', pnl: '-54.00', unit: 1 },
    ],
  },
  {
    id: 'tradovate', name: 'Tradovate', light: true, cols: ['Symbol', 'Side', 'Qty', 'Buy Price', 'Sell Price', 'P/L'],
    rows: [
      { sym: 'MESH7', side: 'Long', raw: 'Long', lot: '3', entry: '6,120.25', exit: '6,126.75', pnl: '+97.50', unit: 5 },
      { sym: 'MNQH7', side: 'Long', raw: 'Long', lot: '2', entry: '21,480.25', exit: '21,455.25', pnl: '-100.00', unit: 2 },
      { sym: 'MGCG7', side: 'Long', raw: 'Long', lot: '1', entry: '2,640.10', exit: '2,652.30', pnl: '+122.00', unit: 10 },
    ],
  },
];
