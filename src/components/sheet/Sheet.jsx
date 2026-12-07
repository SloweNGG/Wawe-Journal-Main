// Telefonda alttan açılan pencere (Vaul) — React adası. Layout.astro'da <Sheet client:intent="sheet" />,
// #app-scroll-container DIŞINDA (SPA geçişlerinde kalıcı). Sayfa açılışında yüklenmez: ilk isteyen
// (ör. econ-calendar.js, telefonda haber paneli) window.__wwIntent.sheet = true yapıp 'ww:intent' ('sheet') gönderir.
// Ada hazır olunca window.wwSheet kurulur ve 'ww:sheet-ready' olayı gönderilir. Yüklenemezse çağıran eski penceresini açar.
//
//   window.wwSheet.open(el, { label, onClose, restore })
//     el      : sayfadaki VAR OLAN öğe; pencereye taşınır (dinleyicileri ve id'si aynı kalır), kapanınca restore(el) ile
//               çağıran onu eski yerine koyar. İçerik yeniden yazılmaz.
//     label   : ekran okuyucu başlığı (çevrilmiş metin)
//     onClose : kullanıcı kapattı (aşağı kaydırma, arka plana dokunma, Esc)
//   window.wwSheet.close()  → kapanış animasyonundan sonra restore(el) çağrılır
//   window.wwSheet.isOpen() → boolean
import { useCallback, useEffect, useRef, useState } from 'react';
import { Drawer } from 'vaul';
import css from './sheet.css?raw';

function injectStyles() {
  if (document.getElementById('ww-sheet-style')) return;
  const s = document.createElement('style');
  s.id = 'ww-sheet-style';
  // Vaul kendi stilini import anında <head>'e ekler; bu stil ondan SONRA eklendiği için aynı seçicilerde bizimki geçerli olur
  s.setAttribute('data-runtime', '');
  s.textContent = css;
  document.head.appendChild(s);
}

function release(c) {
  if (!c) return;
  try {
    if (typeof c.restore === 'function') c.restore(c.el);
  } catch (e) {
    console.error('[sheet]', e);
  }
}

export default function Sheet() {
  const [state, setState] = useState({ open: false, label: '' });
  const openRef = useRef(false);
  openRef.current = state.open;
  const nodeRef = useRef(null);
  const curRef = useRef(null); // { el, onClose, restore }

  // Pencerenin gövdesi takılınca öğeyi içine al; kapanış animasyonu bitip gövde kalkınca öğeyi sahibine geri ver
  const bodyRef = useCallback((node) => {
    nodeRef.current = node;
    const c = curRef.current;
    if (node) {
      if (c && c.el.parentNode !== node) node.appendChild(c.el);
    } else {
      curRef.current = null;
      release(c);
    }
  }, []);

  const onOpenChange = useCallback((open) => {
    if (open) return;
    setState((s) => (s.open ? { ...s, open: false } : s));
    const c = curRef.current;
    if (c && typeof c.onClose === 'function') {
      try {
        c.onClose();
      } catch (e) {
        console.error('[sheet]', e);
      }
    }
  }, []);

  useEffect(() => {
    injectStyles();
    window.wwSheet = {
      open(el, opts) {
        if (!el) return false;
        const o = opts || {};
        const prev = curRef.current;
        curRef.current = { el, onClose: o.onClose, restore: o.restore };
        if (prev && prev.el !== el) release(prev);
        if (nodeRef.current && el.parentNode !== nodeRef.current) nodeRef.current.appendChild(el);
        setState({ open: true, label: o.label || '' });
        return true;
      },
      close() {
        setState((s) => (s.open ? { ...s, open: false } : s));
      },
      isOpen() {
        return openRef.current;
      },
    };
    window.dispatchEvent(new Event('ww:sheet-ready'));
  }, []);

  return (
    <Drawer.Root open={state.open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="ww-sheet-overlay" />
        <Drawer.Content className="ww-sheet" aria-describedby={undefined}>
          <Drawer.Handle className="ww-sheet-handle" />
          <Drawer.Title className="ww-sheet-title">{state.label}</Drawer.Title>
          <div className="ww-sheet-body" ref={bodyRef} />
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
