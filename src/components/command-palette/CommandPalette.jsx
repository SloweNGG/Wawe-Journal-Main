// Komut paleti (Ctrl/Cmd+K) — React adası, cmdk ile.
// Layout.astro'da <CommandPalette client:intent /> olarak, #app-scroll-container'ın DIŞINDA durur: SPA geçişlerinde
// body'nin bu kısmı değişmediği için palet sayfadan sayfaya kalıcıdır. Yükleme zamanı: src/directives/intent.js.
//
// Sitenin geri kalanı vanilla JS; palet onların global fonksiyonlarını çağırır, kendi kopyasını yazmaz:
//   sayfa geçişi → navbar'daki <a>'ya tıklama (page-transition.js + Analiz'in Pro kontrolü aynen çalışır)
//   yeni işlem → window.wwOpenAddTrade, hesap değiştirme → #journal-dropdown .journal-item tıklaması,
//   koç → window.WwAiCoach, tema → window.selectThemeMode (Ayarlar'da) ya da window.WWTheme.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Command } from 'cmdk';
import {
  Bug,
  ChartLine,
  Calendar,
  Crown,
  Folders,
  History,
  LayoutDashboard,
  LifeBuoy,
  List,
  Palette,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
  SunMoon,
  Target,
  User,
  Wallet,
} from 'lucide-react';
import css from './command-palette.css?raw';

// Yedek metinler: çeviri sözlüğü (public/i18n/locales/*.js) yüklenmemişse ya da anahtar yoksa
const FALLBACK = {
  tr: {
    'cmdk.placeholder': 'Sayfa, hesap veya komut ara…',
    'cmdk.empty': 'Sonuç yok',
    'cmdk.group.coach': 'AI Koç',
    'cmdk.ask': 'Koça sor',
    'cmdk.coach_open': 'Koçu aç',
    'cmdk.group.actions': 'Komutlar',
    'cmdk.new_trade': 'Yeni işlem ekle',
    'cmdk.theme_light': 'Açık temaya geç',
    'cmdk.theme_dark': 'Koyu temaya geç',
    'cmdk.group.pages': 'Sayfalar',
    'cmdk.group.journals': 'Hesaplar',
    'cmdk.group.settings': 'Ayarlar',
    'cmdk.appearance': 'Görünüm',
    'cmdk.plan': 'Abonelik',
    'cmdk.active': 'Aktif',
    'cmdk.hint_nav': 'gezin',
    'cmdk.hint_select': 'seç',
    'cmdk.hint_close': 'kapat',
    'nav.dashboard': 'Dashboard',
    'nav.trades': 'İşlemler',
    'nav.strategies': 'Stratejiler',
    'nav.calendar': 'Takvim',
    'nav.backtest': 'Backtest',
    'nav.analysis': 'Analiz',
    'nav.journals': 'Hesaplar',
    'nav.settings': 'Ayarlar',
    'nav.earnings': 'Kazançlarım',
    'nav.report_bug': 'Hata Bildir',
    'nav.help': 'Yardım Merkezi',
    'nav.admin': 'Admin',
    'nav.profile': 'Profil',
  },
  en: {
    'cmdk.placeholder': 'Search pages, accounts or commands…',
    'cmdk.empty': 'No results',
    'cmdk.group.coach': 'AI Coach',
    'cmdk.ask': 'Ask the coach',
    'cmdk.coach_open': 'Open the coach',
    'cmdk.group.actions': 'Actions',
    'cmdk.new_trade': 'Add new trade',
    'cmdk.theme_light': 'Switch to light theme',
    'cmdk.theme_dark': 'Switch to dark theme',
    'cmdk.group.pages': 'Pages',
    'cmdk.group.journals': 'Accounts',
    'cmdk.group.settings': 'Settings',
    'cmdk.appearance': 'Appearance',
    'cmdk.plan': 'Subscription',
    'cmdk.active': 'Active',
    'cmdk.hint_nav': 'navigate',
    'cmdk.hint_select': 'select',
    'cmdk.hint_close': 'close',
    'nav.dashboard': 'Dashboard',
    'nav.trades': 'Trades',
    'nav.strategies': 'Strategies',
    'nav.calendar': 'Calendar',
    'nav.backtest': 'Backtest',
    'nav.analysis': 'Analytics',
    'nav.journals': 'Accounts',
    'nav.settings': 'Settings',
    'nav.earnings': 'My earnings',
    'nav.report_bug': 'Report a bug',
    'nav.help': 'Help center',
    'nav.admin': 'Admin',
    'nav.profile': 'Profile',
  },
};

// Aramada her dilin adı da eşleşsin: "trades" yazan Türkçe kullanıcı da İşlemler'i bulur
const ALIASES = {
  dashboard: 'dashboard panel ana genel bakis overview übersicht',
  trades: 'trades islemler işlemler trade liste list',
  strategies: 'strategies stratejiler strategien setup',
  calendar: 'calendar takvim kalender gun günlük',
  backtest: 'backtest replay test',
  analytics: 'analytics analiz analysen istatistik stats rapor report',
  journals: 'journals accounts hesaplar defter konten account',
  settings: 'settings ayarlar einstellungen preferences tercih',
  earnings: 'earnings kazanc kazançlarım partner affiliate referral',
  bug: 'bug hata bildir report fehler',
  help: 'help yardim yardım destek support hilfe',
  admin: 'admin yönetim yonetim',
  profile: 'profile profil avatar ad name',
  appearance: 'appearance görünüm gorunum tema theme renk color design',
  plan: 'plan subscription abonelik pro premium fatura billing',
  newTrade: 'yeni işlem ekle add new trade hinzufügen n',
  theme: 'tema theme dark light koyu açık design mode',
  coach: 'coach koç koc ai kai mira rex atlas nova sor ask',
};

function lang() {
  try {
    const l = window.i18n?.getCurrentLanguage?.();
    if (l) return String(l).slice(0, 2);
  } catch {}
  return document.documentElement.lang?.slice(0, 2) || 'tr';
}

function translate(key) {
  try {
    const v = window.i18n?.t?.(key);
    if (v && v !== key) return v;
  } catch {}
  const l = lang();
  return (FALLBACK[l] && FALLBACK[l][key]) || FALLBACK.en[key] || key;
}

// Türkçe büyük/küçük harf ve aksan farkı aramayı bozmasın (İ/ı, ş, ü...)
function norm(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

// cmdk süzgeci: her kelime etikette veya anahtar kelimelerde geçmeli; etiketin başıyla eşleşen öne çıkar
function filter(value, search, keywords) {
  const q = norm(search).trim();
  if (!q) return 1;
  const label = norm(value);
  const hay = label + ' ' + norm((keywords || []).join(' '));
  const words = q.split(/\s+/);
  if (!words.every((w) => hay.includes(w))) return 0;
  return label.startsWith(q) ? 1 : label.includes(q) ? 0.8 : 0.5;
}

function isLight() {
  return document.body.classList.contains('light-theme') || document.documentElement.classList.contains('light-theme');
}

function isAdmin() {
  try {
    if (sessionStorage.getItem('ww_user_is_admin') === 'true') return true;
  } catch {}
  const el = document.getElementById('admin-link');
  return !!el && el.style.display !== 'none';
}

// Navbar'daki bağlantıya tıklamak, sitenin kendi geçiş kodunu (SPA, Pro kontrolü) aynen çalıştırır
function go(href) {
  const links = Array.from(document.querySelectorAll('#navbar-container a[href], #nav-menu a[href]'));
  const link = links.find((a) => a.getAttribute('href') === href);
  if (link) {
    link.click();
    return;
  }
  if (window.PageTransition && typeof window.PageTransition.exit === 'function') window.PageTransition.exit(href);
  else window.location.href = href;
}

function toggleTheme() {
  const next = isLight() ? 'dark' : 'light';
  if (typeof window.selectThemeMode === 'function') {
    window.selectThemeMode(next);
    return;
  }
  try {
    window.WWThemeStudio?.flush?.();
  } catch {}
  try {
    localStorage.setItem('ww_theme', next);
  } catch {}
  if (window.WWTheme) window.WWTheme.apply();
  else document.body.classList.toggle('light-theme', next === 'light');
  try {
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { settings: { isLight: next === 'light' } } }));
  } catch {}
}

// Hesap listesi navbar'ın hesap menüsünden okunur (aynı veri, aynı sıra, aynı geçiş animasyonu)
function readJournals() {
  return Array.from(document.querySelectorAll('#journal-dropdown .journal-item')).map((btn) => {
    const wrap = btn.querySelector('.journal-icon-wrap');
    return {
      id: btn.dataset.id,
      name: btn.getAttribute('title') || btn.querySelector('.journal-name')?.textContent?.trim() || '',
      count: btn.querySelector('.journal-count-num')?.textContent || '',
      color: wrap ? wrap.style.color : '',
      active: btn.classList.contains('active'),
      el: btn,
    };
  });
}

function injectStyles() {
  if (document.getElementById('ww-cmdk-style')) return;
  const s = document.createElement('style');
  s.id = 'ww-cmdk-style';
  // data-runtime: SPA router <head> karşılaştırmasında bu stili sunucudan gelmiş saymasın (bkz. Layout.astro)
  s.setAttribute('data-runtime', '');
  s.textContent = css;
  document.head.appendChild(s);
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');

function Item({ icon: Icon, label, hint, keywords, onSelect, children, forceMount }) {
  return (
    <Command.Item value={label} keywords={keywords} onSelect={onSelect} forceMount={forceMount} className="ww-cmdk-item">
      <span className="ww-cmdk-icon">{children || (Icon ? <Icon size={16} strokeWidth={1.8} /> : null)}</span>
      <span className="ww-cmdk-label">{label}</span>
      {hint ? <span className="ww-cmdk-hint">{hint}</span> : null}
    </Command.Item>
  );
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  openRef.current = open;
  const [search, setSearch] = useState('');
  const [, setLangTick] = useState(0);
  const [journals, setJournals] = useState([]);
  const [coachName, setCoachName] = useState('');

  const t = translate;

  const show = useCallback(() => {
    setJournals(readJournals());
    try {
      setCoachName(window.WwAiCoach?.coachName?.() || '');
    } catch {
      setCoachName('');
    }
    setSearch('');
    setOpen(true);
  }, []);

  useEffect(() => {
    injectStyles();

    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        if (openRef.current) setOpen(false);
        else show();
      }
    };
    const onClick = (e) => {
      const tr = e.target && e.target.closest ? e.target.closest('[data-cmdk-trigger]') : null;
      if (!tr) return;
      e.preventDefault();
      show();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);

    let off;
    try {
      off = window.i18n?.onChange?.(() => setLangTick((n) => n + 1));
    } catch {}

    window.wwCommandPalette = { open: show, close: () => setOpen(false) };

    // İlk açılış isteği yükleme yönergesinden (Ctrl+K / tetikleyiciye tıklama) geldi
    if (window.__wwCmdkPending) {
      window.__wwCmdkPending = false;
      show();
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      if (typeof off === 'function') off();
    };
  }, [show]);

  // Seçimden sonra önce pencere kapanır, sonra işlem çalışır (sayfa geçişi kapanan pencereyi beklemesin)
  const run = useCallback((fn) => {
    setOpen(false);
    setTimeout(fn, 0);
  }, []);

  const pages = useMemo(() => {
    const list = [
      { id: 'dashboard', href: '/dashboard', icon: LayoutDashboard, key: 'nav.dashboard' },
      { id: 'trades', href: '/trades', icon: List, key: 'nav.trades' },
      { id: 'strategies', href: '/strategies', icon: Target, key: 'nav.strategies' },
      { id: 'calendar', href: '/calendar', icon: Calendar, key: 'nav.calendar' },
      { id: 'backtest', href: '/backtest', icon: History, key: 'nav.backtest' },
      { id: 'analytics', href: '/analytics', icon: ChartLine, key: 'nav.analysis' },
      { id: 'journals', href: '/journals', icon: Folders, key: 'nav.journals' },
      { id: 'earnings', href: '/my-earnings', icon: Wallet, key: 'nav.earnings' },
      { id: 'bug', href: '/report-bug', icon: Bug, key: 'nav.report_bug' },
      { id: 'help', href: '/support', icon: LifeBuoy, key: 'nav.help' },
    ];
    if (open && isAdmin()) list.push({ id: 'admin', href: '/admin', icon: Shield, key: 'nav.admin' });
    return list;
  }, [open]);

  const settings = [
    { id: 'settings', href: '/settings', icon: Settings, key: 'nav.settings' },
    { id: 'profile', href: '/settings#panel-profile', icon: User, key: 'nav.profile' },
    { id: 'appearance', href: '/settings#panel-appearance', icon: Palette, key: 'cmdk.appearance' },
    { id: 'plan', href: '/settings#panel-plan', icon: Crown, key: 'cmdk.plan' },
  ];

  const hasCoach = open && typeof window !== 'undefined' && !!window.WwAiCoach;
  const q = search.trim();
  // Kapalıyken hiçbir şey çizilmez: derlemede (sunucuda document/window yok) ve sayfada boşuna DOM kurulmaz
  if (!open) return null;

  const kbd = isMac() ? '⌘' : 'Ctrl';

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      filter={filter}
      loop
      overlayClassName="ww-cmdk-overlay"
      contentClassName="ww-cmdk-dialog"
      className="ww-cmdk"
    >
      <div className="ww-cmdk-head">
        <Search size={17} strokeWidth={1.8} className="ww-cmdk-search-icon" aria-hidden="true" />
        <Command.Input value={search} onValueChange={setSearch} placeholder={t('cmdk.placeholder')} className="ww-cmdk-input" />
        <kbd className="ww-cmdk-kbd">esc</kbd>
      </div>

      <Command.List className="ww-cmdk-list">
        {!hasCoach && <Command.Empty className="ww-cmdk-empty">{t('cmdk.empty')}</Command.Empty>}

        <Command.Group heading={t('cmdk.group.actions')} className="ww-cmdk-group">
          <Item
            icon={Plus}
            label={t('cmdk.new_trade')}
            hint="N"
            keywords={[ALIASES.newTrade]}
            onSelect={() => run(() => window.wwOpenAddTrade?.())}
          />
          <Item
            icon={SunMoon}
            label={open && isLight() ? t('cmdk.theme_dark') : t('cmdk.theme_light')}
            keywords={[ALIASES.theme]}
            onSelect={() => run(toggleTheme)}
          />
          {hasCoach && !q && (
            <Item
              icon={Sparkles}
              label={t('cmdk.coach_open')}
              hint={coachName}
              keywords={[ALIASES.coach]}
              onSelect={() => run(() => window.WwAiCoach.open())}
            />
          )}
        </Command.Group>

        <Command.Group heading={t('cmdk.group.pages')} className="ww-cmdk-group">
          {pages.map((p) => (
            <Item
              key={p.id}
              icon={p.icon}
              label={t(p.key)}
              keywords={[ALIASES[p.id] || '', p.href]}
              onSelect={() => run(() => go(p.href))}
            />
          ))}
        </Command.Group>

        {journals.length > 0 && (
          <Command.Group heading={t('cmdk.group.journals')} className="ww-cmdk-group">
            {journals.map((j) => (
              <Item
                key={j.id}
                label={j.name}
                hint={j.active ? t('cmdk.active') : j.count}
                keywords={[ALIASES.journals]}
                onSelect={() => run(() => j.el.isConnected && j.el.click())}
              >
                <span className="ww-cmdk-dot" style={{ background: j.color || 'var(--accent)' }} />
              </Item>
            ))}
          </Command.Group>
        )}

        <Command.Group heading={t('cmdk.group.settings')} className="ww-cmdk-group">
          {settings.map((p) => (
            <Item
              key={p.id}
              icon={p.icon}
              label={t(p.key)}
              keywords={[ALIASES[p.id] || '', ALIASES.settings]}
              onSelect={() => run(() => go(p.href))}
            />
          ))}
        </Command.Group>

        {/* Yazılan metin hiçbir şeyle eşleşmese de koça sorulabilir: süzgeçten bağımsız, hep en altta */}
        {hasCoach && q && (
          <Command.Group heading={t('cmdk.group.coach')} className="ww-cmdk-group" forceMount>
            <Item
              icon={Sparkles}
              label={t('cmdk.ask') + ': “' + q.slice(0, 80) + '”'}
              hint={coachName}
              forceMount
              onSelect={() => run(() => window.WwAiCoach.ask(q))}
            />
          </Command.Group>
        )}
      </Command.List>

      <div className="ww-cmdk-foot" aria-hidden="true">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> {t('cmdk.hint_nav')}
        </span>
        <span>
          <kbd>↵</kbd> {t('cmdk.hint_select')}
        </span>
        <span>
          <kbd>esc</kbd> {t('cmdk.hint_close')}
        </span>
        <span className="ww-cmdk-foot-key">
          <kbd>{kbd}</kbd>
          <kbd>K</kbd>
        </span>
      </div>
    </Command.Dialog>
  );
}
