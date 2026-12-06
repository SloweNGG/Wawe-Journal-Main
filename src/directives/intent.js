// Astro istemci yönergesi: client:intent
// Ada (React bileşeni) sayfa açılışında YÜKLENMEZ. Kullanıcı gerçekten isteyince yüklenir:
//   - Ctrl/Cmd+K'ya basınca, ya da [data-cmdk-trigger] taşıyan bir öğeye tıklayınca → yükle + çalıştır + aç
//   - Tetikleyicinin üstüne gelince / odaklanınca → yalnızca indirmeye başla (tıklama anında hazır olsun)
// Açma isteği window.__wwCmdkPending ile bileşene iletilir; bileşen kurulunca kendini açar.
// Böylece React ve palet kodu, paleti hiç kullanmayan kullanıcıya ve ölçüm araçlarına (LCP/TBT) yük getirmez.
export default (load) => {
  let loading = null;
  let done = false;
  const start = () => (loading ||= load());

  const isHotkey = (e) =>
    (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'k';
  const trigger = (e) => (e.target && e.target.closest ? e.target.closest('[data-cmdk-trigger]') : null);

  async function hydrateAndOpen() {
    window.__wwCmdkPending = true;
    if (done) return;
    done = true;
    try {
      const hydrate = await start();
      await hydrate();
    } finally {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('pointerover', onWarm, true);
      document.removeEventListener('focusin', onWarm, true);
    }
  }

  // Yükleme sürerken gelen ikinci basış da tarayıcıya (adres çubuğu araması) gitmesin: dinleyiciler kurulum bitince kalkar
  function onKey(e) {
    if (!isHotkey(e)) return;
    e.preventDefault();
    hydrateAndOpen();
  }
  function onClick(e) {
    if (!trigger(e)) return;
    e.preventDefault();
    hydrateAndOpen();
  }
  function onWarm(e) {
    if (trigger(e)) start();
  }

  document.addEventListener('keydown', onKey, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('pointerover', onWarm, { capture: true, passive: true });
  document.addEventListener('focusin', onWarm, true);
};
