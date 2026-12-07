// Dashboard rakamları için NumberFlow (yumuşak rakam geçişi) — React adası.
// Layout.astro'da <NumberFlowHost client:intent="numbers" />, #app-scroll-container DIŞINDA (SPA geçişlerinde kalıcı).
// Sayfa açılışında yüklenmez: dashboard ilk rakamları kendi (vanilla) yazdıktan sonra boş bir anda
// window.__wwIntent.numbers = true + 'ww:intent' (detail 'numbers') gönderir. Ada hazır olunca window.wwNumberFlow kurulur.
//
//   window.wwNumberFlow.set(el, text, spec) → true: değer NumberFlow ile gösterildi (değiştiyse kayarak geçer)
//                                             false: çağıran düz metni kendisi yazar (el'de NumberFlow kalmaz)
//     text: çağıranın zaten yazacağı metin ("+$1.234,50", "62.5%", "—")
//     spec: { value, prefix, suffix, locales, format }; prefix + Intl.NumberFormat(locales, format).format(value) + suffix
//           text ile BİREBİR aynı değilse NumberFlow kullanılmaz (biçim hiçbir zaman değişmez).
//
// Rakamlar sayfa içindeki öğenin içine portal ile çizilir: öğede ya düz metin ya da bu adanın <span> kabı durur.
// Kap öğeden çıkarılırsa (düz metin yazıldı, SPA ile sayfa gitti) kayıt bir sonraki çağrıda temizlenir.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import NumberFlow from '@number-flow/react';

const fmtCache = new Map();
function formatSpec(spec) {
  const key = JSON.stringify([spec.locales, spec.format]);
  let f = fmtCache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(spec.locales, spec.format);
    fmtCache.set(key, f);
  }
  return (spec.prefix || '') + f.format(spec.value) + (spec.suffix || '');
}

function validSpec(spec, text) {
  if (!spec || typeof spec.value !== 'number' || !isFinite(spec.value)) return false;
  try {
    return formatSpec(spec) === text;
  } catch {
    return false;
  }
}

const sameShape = (a, b) =>
  !!a && !!b && a.prefix === b.prefix && a.suffix === b.suffix &&
  JSON.stringify([a.locales, a.format]) === JSON.stringify([b.locales, b.format]);

// Tek öğe: ilk çizimde önceki (ekrandaki) değer, hemen ardından hedef değer → NumberFlow aradaki farkı kaydırır.
// Öğedeki düz metin, NumberFlow çizildikten sonra ve ekran boyanmadan önce kaldırılır (yanıp sönme olmaz).
function Slot({ entry, onMounted }) {
  const [shown, setShown] = useState(entry.from || entry.spec);
  useLayoutEffect(() => {
    onMounted(entry);
  }, []);
  useEffect(() => {
    setShown(entry.spec);
  }, [entry.spec]);
  return (
    <NumberFlow
      value={shown.value}
      prefix={shown.prefix}
      suffix={shown.suffix}
      locales={shown.locales}
      format={shown.format}
      willChange
      respectMotionPreference
    />
  );
}

export default function NumberFlowHost() {
  const [entries, setEntries] = useState([]);
  const ref = useRef(new Map()); // el → entry

  useEffect(() => {
    const map = ref.current;
    const commit = () => setEntries(Array.from(map.values()));

    function drop(el) {
      const e = map.get(el);
      if (!e) return;
      map.delete(el);
      if (e.host.parentNode === el) e.host.remove();
    }

    function prune() {
      for (const [el, e] of map) {
        if (!el.isConnected || e.host.parentNode !== el) map.delete(el);
      }
    }

    function set(el, text, spec) {
      if (!el) return false;
      prune();
      const cur = map.get(el);
      if (!validSpec(spec, text)) {
        drop(el);
        commit();
        return false;
      }
      if (cur) {
        if (!sameShape(cur.spec, spec)) {
          // Önek/sonek/biçim değişti (ör. "∞" → "1.50", K → M): kaymak yerine yeniden kur
          map.delete(el);
          cur.host.remove();
        } else {
          map.set(el, { ...cur, spec });
          commit();
          return true;
        }
      }
      // İlk kez: ekrandaki düz metnin değeri biliniyorsa oradan başla
      const prev = el.__wwNumSpec;
      const from = prev && sameShape(prev, spec) && validSpec(prev, el.textContent.trim()) ? prev : null;
      const host = document.createElement('span');
      host.className = 'ww-nf';
      host.style.display = 'none';
      el.appendChild(host);
      map.set(el, { el, host, spec, from, key: Math.random().toString(36).slice(2) });
      commit();
      return true;
    }

    window.wwNumberFlow = { set, drop: (el) => { drop(el); commit(); } };
    try {
      window.dispatchEvent(new CustomEvent('ww:numbers-ready'));
    } catch {}
    return () => {
      if (window.wwNumberFlow && window.wwNumberFlow.set === set) delete window.wwNumberFlow;
    };
  }, []);

  // NumberFlow kabın içinde çizildi: öğenin eski düz metnini kaldır, kabı göster (aynı karede, boyamadan önce)
  const onMounted = (entry) => {
    const { el, host } = entry;
    if (host.parentNode !== el) return;
    for (const n of Array.from(el.childNodes)) if (n !== host) n.remove();
    host.style.display = '';
  };

  return entries.map((e) => createPortal(<Slot entry={e} onMounted={onMounted} />, e.host, e.key));
}
