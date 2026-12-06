// Astro istemci yönergesi: client:intent
// Ada (React bileşeni) sayfa açılışında YÜKLENMEZ; kullanıcı ya da sayfa gerçekten isteyince yüklenir.
// Böylece React, adayı hiç kullanmayan ziyarete ve ölçüm araçlarına (LCP/TBT) yük getirmez.
//
//   client:intent  (ya da client:intent="cmdk") → komut paleti:
//     - Ctrl/Cmd+K'ya basınca ya da [data-cmdk-trigger] öğesine tıklayınca → yükle + çalıştır + aç
//       (açma isteği window.__wwCmdkPending ile bileşene iletilir)
//     - Tetikleyicinin üstüne gelince / odaklanınca → yalnızca indirmeye başla
//   client:intent="<ad>" → sayfa kodu window.__wwIntent[<ad>] = true yapıp
//     window.dispatchEvent(new CustomEvent('ww:intent', { detail: '<ad>' })) gönderince yüklenir
//     (ör. "feedback": ilk bildirim ya da onay sorusu; köprü Layout.astro'da). İstek ada kurulmadan önce
//     geldiyse bayraktan okunur.
export default (load, opts) => {
  const name = typeof opts.value === 'string' && opts.value ? opts.value : 'cmdk';
  let loading = null;
  let done = false;
  const start = () => (loading ||= load());
  const cleanups = [];
  const on = (target, type, fn, options) => {
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  };

  async function hydrate() {
    if (done) return;
    done = true;
    try {
      const run = await start();
      await run();
    } finally {
      cleanups.forEach((fn) => fn());
    }
  }

  if (name === 'cmdk') {
    const isHotkey = (e) =>
      (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'k';
    const trigger = (e) => (e.target && e.target.closest ? e.target.closest('[data-cmdk-trigger]') : null);
    const open = () => {
      window.__wwCmdkPending = true;
      hydrate();
    };
    // Yükleme sürerken gelen ikinci basış da tarayıcıya (adres çubuğu araması) gitmesin: dinleyiciler kurulum bitince kalkar
    on(document, 'keydown', (e) => {
      if (!isHotkey(e)) return;
      e.preventDefault();
      open();
    }, true);
    on(document, 'click', (e) => {
      if (!trigger(e)) return;
      e.preventDefault();
      open();
    }, true);
    const warm = (e) => {
      if (trigger(e)) start();
    };
    on(document, 'pointerover', warm, { capture: true, passive: true });
    on(document, 'focusin', warm, true);
    return;
  }

  const requested = () => !!(window.__wwIntent && window.__wwIntent[name]);
  if (requested()) {
    hydrate();
    return;
  }
  on(window, 'ww:intent', (e) => {
    if (e.detail === name) hydrate();
  });
};
