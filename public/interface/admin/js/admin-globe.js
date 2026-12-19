// ============================================================
// ADMIN: ZİYARETÇİ KÜRESİ (Genel panel)
// Cloudflare Web Analytics ülke verisini 3B bir dünya üzerinde gösterir: son 30 dakika (canlı) ya da son 7 / 30 gün.
// Cloudflare yalnızca ülke verir; işaretler ülkenin ortasına konur. Veri site-visits fonksiyonundan gelir
// ({ globe: 'live' | 7 | 30 }); Three.js, d3-geo, topojson ve dünya haritası yalnızca bu kart açılınca yüklenir.
// ============================================================
(function () {
  'use strict';

  var CDN = 'https://cdn.jsdelivr.net/npm/';
  var LIBS = {
    three: CDN + 'three@0.170.0/build/three.module.min.js',
    geo: CDN + 'd3-geo@3.1.1/+esm',
    topo: CDN + 'topojson-client@3.1.0/+esm',
    atlas: CDN + 'world-atlas@2.0.2/countries-110m.json'
  };
  var LIVE_REFRESH_MS = 60 * 1000;
  var RANGES = [['live', 'Canlı · 30 dk'], ['7', '7 Gün'], ['30', '30 Gün']];

  // ISO alfa-2 : ISO sayısal : boylam : enlem (ülkenin en büyük kara parçasının ortası; world-atlas 50m'den üretildi)
  var COUNTRY_TABLE = 'AF:4:65.9:33.8,AL:8:20.1:41.1,DZ:12:2.6:28.1,AS:16:-170.7:-14.3,AD:20:1.6:42.5,AO:24:17.6:-12.3,AI:660:-63.1:18.2,AQ:10:83:-84.7,AG:28:-61.8:17.1,AR:32:-64.7:-34.5,AM:51:44.9:40.3,AW:533:-70:12.5,AU:36:134.2:-25.6,AT:40:14.1:47.6,AZ:31:47.7:40.3,BS:44:-78:24.7,BH:48:50.5:26,BD:50:90.2:23.9,BB:52:-59.6:13.2,BY:112:28:53.5,BE:56:4.6:50.6,BZ:84:-88.7:17.2,BJ:204:2.3:9.6,BM:60:-64.8:32.3,BT:64:90.4:27.4,BO:68:-64.7:-16.7,BA:70:17.8:44.2,BW:72:23.8:-22.2,BR:76:-53.2:-10.7,IO:86:72.4:-7.3,BN:96:114.6:4.5,BG:100:25.2:42.8,BF:854:-1.8:12.3,BI:108:29.9:-3.4,KH:116:104.9:12.7,CM:120:12.7:5.7,CA:124:-99:58.6,CV:132:-23.6:15.1,KY:136:-81.3:19.3,CF:140:20.5:6.6,TD:148:18.6:15.3,CL:152:-70.9:-34.4,CN:156:103.3:36.8,CO:170:-73.1:3.9,KM:174:43.3:-11.7,CG:178:15.2:-0.8,CD:180:23.6:-2.9,CK:184:-159.8:-21.2,CR:188:-84.2:10,CI:384:-5.6:7.6,HR:191:16.4:45.2,CU:192:-78.9:21.6,CY:196:33:34.9,CZ:203:15.3:49.7,DK:208:9.3:56.2,DJ:262:42.6:11.7,DM:212:-61.4:15.4,DO:214:-70.5:18.9,EC:218:-78.4:-1.4,EG:818:29.9:26.5,SV:222:-88.9:13.7,GQ:226:10.5:1.6,ER:232:38.8:15.4,EE:233:25.8:58.7,ET:231:39.6:8.6,FK:238:-58.8:-51.7,FO:234:-6.9:62.2,FJ:242:178:-17.8,FI:246:26.2:64.3,FR:250:2.5:46.6,PF:258:-149.4:-17.7,TF:260:69.5:-49.3,GA:266:11.8:-0.6,GM:270:-15.4:13.5,GE:268:43.5:42.2,DE:276:10.4:51,GH:288:-1.2:7.9,GR:300:22.6:39.5,GL:304:-41.8:73.1,GD:308:-61.7:12.1,GU:316:144.8:13.4,GT:320:-90.4:15.7,GN:324:-10.9:10.4,GW:624:-14.9:12.1,GY:328:-59:4.8,HT:332:-72.7:18.9,HM:334:73.5:-53.1,VA:336:12.4:41.9,HN:340:-86.6:14.8,HK:344:114.1:22.4,HU:348:19.4:47.2,IS:352:-18.6:65,IN:356:79.5:22.8,ID:360:114:-0.2,IR:364:54.4:32.5,IQ:368:43.8:33,IE:372:-8.1:53.2,IL:376:35:31.5,IT:380:12.3:43.5,JM:388:-77.3:18.2,JP:392:137.9:36.6,JO:400:36.8:31.2,KZ:398:67.2:48.4,KE:404:37.8:0.6,KI:296:-157.4:1.9,KP:408:127.2:40.1,KR:410:127.9:36.5,KW:414:47.6:29.3,KG:417:74.5:41.5,LA:418:103.8:18.5,LV:428:24.9:56.9,LB:422:35.9:33.9,LS:426:28.2:-29.6,LR:430:-9.3:6.5,LY:434:18.1:27,LI:438:9.5:47.1,LT:440:23.9:55.3,LU:442:6.1:49.8,MO:446:113.5:22.2,MG:450:46.7:-19.3,MW:454:34.3:-13.2,MY:458:114.7:3.6,MV:462:73.5:4.2,ML:466:-3.6:17.3,MT:470:14.4:35.9,MH:584:171.2:7.1,MR:478:-10.4:20.2,MU:480:57.6:-20.3,MX:484:-102.2:23.9,FM:583:158.2:6.9,MD:498:28.5:47.2,MC:492:7.4:43.8,MN:496:103.1:47,MS:500:-62.2:16.7,MA:504:-8.7:29.8,MZ:508:35.6:-17.2,MM:104:96.5:21.1,NA:516:17.2:-22.1,NR:520:166.9:-0.5,NP:524:83.9:28.3,NL:528:5.6:52.3,NC:540:165.5:-21.3,NZ:554:170.6:-43.9,NI:558:-85:12.8,NE:562:9.3:17.4,NG:566:8.1:9.6,NU:570:-169.9:-19,NF:574:167.9:-29.1,MP:580:145.7:15.2,MK:807:21.7:41.6,NO:578:12.2:63.8,OM:512:56.1:20.6,PK:586:69.2:29.9,PW:585:134.6:7.5,PS:275:35.2:31.9,PA:591:-80.1:8.5,PG:598:144.2:-6.6,PY:600:-58.4:-23.2,PE:604:-74.4:-9.1,PH:608:121.4:15.9,PN:612:-128.3:-24.4,PL:616:19.4:52.1,PT:620:-8:39.7,PR:630:-66.5:18.2,QA:634:51.2:25.3,RO:642:25:45.8,RU:643:95.5:65.9,RW:646:29.9:-2,SH:654:-5.7:-16,KN:659:-62.7:17.3,LC:662:-61:13.9,PM:666:-56.3:46.9,VC:670:-61.2:13.3,WS:882:-172.4:-13.6,SM:674:12.5:43.9,ST:678:6.6:0.2,SA:682:44.7:24.1,SN:686:-14.5:14.4,SC:690:55.5:-4.7,SL:694:-11.8:8.6,SG:702:103.8:1.4,SK:703:19.5:48.7,SI:705:14.8:46.1,SB:90:160.2:-9.6,SO:706:45.7:4.7,ZA:710:25.2:-29,GS:239:-36.7:-54.4,ES:724:-3.6:40.4,LK:144:80.7:7.6,SD:729:29.9:16,SR:740:-55.9:4.1,SZ:748:31.5:-26.6,SE:752:16.2:62.4,CH:756:8.2:46.8,SY:760:38.5:35,TW:158:121:23.7,TJ:762:71:38.5,TZ:834:34.8:-6.3,TH:764:101:15.1,TL:626:125.9:-8.8,TG:768:1:8.5,TO:776:-175.2:-21.2,TT:780:-61.3:10.4,TN:788:9.6:34.1,TR:792:35.4:39.1,TM:795:59.4:39.1,TC:796:-71.7:21.8,UG:800:32.4:1.3,UA:804:31.3:49.2,AE:784:54.3:23.9,GB:826:-2.4:53.8,US:840:-98.8:39.9,UY:858:-56:-32.8,UZ:860:63.3:41.8,VU:548:166.8:-15.2,VE:862:-66.2:7.1,VN:704:106.3:16.5,VG:92:-64.6:18.4,VI:850:-64.8:17.7,WF:876:-178.1:-14.3,EH:732:-12.3:24.2,YE:887:47.5:15.9,ZM:894:27.8:-13.5,ZW:716:29.9:-19,AX:248:19.9:60.2,CW:531:-69:12.2,GG:831:-2.6:49.5,IM:833:-4.5:54.2,JE:832:-2.1:49.2,ME:499:19.2:42.8,BL:652:-62.8:17.9,MF:663:-63.1:18.1,RS:688:20.8:44.2,SX:534:-63.1:18.1,SS:728:30.3:7.3,XK:0:20.9:42.6,RE:0:55.5:-21.1,GP:0:-61.5:16.2,MQ:0:-61:14.6,GF:0:-53.1:3.9,GI:0:-5.4:36.1';
  var COUNTRIES = {};
  COUNTRY_TABLE.split(',').forEach(function (s) {
    var p = s.split(':');
    COUNTRIES[p[0]] = { num: Number(p[1]), lon: Number(p[2]), lat: Number(p[3]) };
  });

  var regionNames = null;
  try { regionNames = new Intl.DisplayNames(['tr'], { type: 'region' }); } catch (e) {}
  function countryName(code) {
    try { return (regionNames && regionNames.of(code)) || code; } catch (e) { return code; }
  }

  var state = { range: 'live', view: null, lastData: null };
  var libsPromise = null;

  function loadLibs() {
    if (!libsPromise) {
      libsPromise = Promise.all([
        import(LIBS.three), import(LIBS.geo), import(LIBS.topo),
        fetch(LIBS.atlas).then(function (r) { if (!r.ok) throw new Error('atlas ' + r.status); return r.json(); })
      ]).then(function (m) {
        var topo = m[3];
        var land = m[2].feature(topo, topo.objects.countries);
        return { THREE: m[0], geo: m[1], features: land.features, borders: m[2].mesh(topo, topo.objects.countries, function (a, b) { return a !== b; }) };
      }).catch(function (e) { libsPromise = null; throw e; });
    }
    return libsPromise;
  }

  function cssVar(name, fallback) {
    try { return getComputedStyle(document.body).getPropertyValue(name).trim() || fallback; } catch (e) { return fallback; }
  }
  function escapeText(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function fmt(n) { return Number(n || 0).toLocaleString('tr-TR'); }
  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  async function fetchGlobe(range) {
    var client = window.sb;
    var sessionRes = client ? await client.auth.getSession() : null;
    var session = sessionRes && sessionRes.data && sessionRes.data.session;
    if (!session || !window.SUPABASE_URL) throw new Error('Oturum bulunamadı');
    var res = await fetch(window.SUPABASE_URL + '/functions/v1/site-visits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + session.access_token, 'apikey': window.SUPABASE_ANON_KEY || '' },
      body: JSON.stringify({ globe: range === 'live' ? 'live' : Number(range) })
    });
    var data = await res.json().catch(function () { return null; });
    if (res.status === 404) throw new Error('not_deployed');
    if (data && data.error === 'not_configured') throw new Error('not_configured');
    if (!res.ok || !data || data.ok === false || !Array.isArray(data.countries)) throw new Error((data && data.error) || ('HTTP ' + res.status));
    return data;
  }

  // ---------- kart iskeleti ----------
  function cardMarkup() {
    var pills = RANGES.map(function (r) {
      return '<button type="button" class="period-pill-btn' + (state.range === r[0] ? ' active' : '') + '" aria-pressed="' + (state.range === r[0]) + '" data-globe-range="' + r[0] + '">' + r[1] + '</button>';
    }).join('');
    return '<div class="s-card-header"><div class="header-icon tone-blue"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></div>' +
        '<div><h2>Ziyaretçi Haritası</h2><p>Ülkelere göre ziyaret · sürükleyerek döndür</p></div>' +
        '<div class="header-actions"><div class="period-switcher-pill" role="group" aria-label="Aralık">' + pills + '</div></div></div>' +
      '<div class="s-card-body globe-body">' +
        '<div class="globe-stage"><canvas class="globe-canvas" aria-label="Ziyaretçi küresi"></canvas>' +
          '<div class="globe-tip" hidden></div><div class="globe-status">Harita yükleniyor...</div></div>' +
        '<div class="globe-side"></div>' +
      '</div>';
  }

  function minutesAgo(iso) {
    var t = Date.parse(iso || '');
    if (!isFinite(t)) return '';
    var m = Math.max(0, Math.round((Date.now() - t) / 60000));
    return m < 1 ? 'şimdi' : m + ' dk önce';
  }

  function sideMarkup(data) {
    var live = data.range === 'live';
    var rows = data.countries.slice(0, 8);
    var max = rows.reduce(function (m, r) { return Math.max(m, r.visits || r.views); }, 0) || 1;
    var head = '<div class="globe-totals">' +
      '<div><span class="globe-total-val">' + fmt(data.totals.visits) + '</span><span class="globe-total-lbl">Ziyaret</span></div>' +
      '<div><span class="globe-total-val">' + fmt(data.totals.views) + '</span><span class="globe-total-lbl">Sayfa</span></div>' +
      '<div><span class="globe-total-val">' + fmt(data.countries.length) + '</span><span class="globe-total-lbl">Ülke</span></div>' +
    '</div>';
    var list = rows.length === 0
      ? '<div class="visits-list-empty">' + (live ? 'Son 30 dakikada ziyaret yok.' : 'Bu aralıkta ziyaret yok.') + '</div>'
      : rows.map(function (r) {
          var v = r.visits || r.views;
          return '<div class="visits-row" data-globe-country="' + escapeText(r.key) + '">' +
            '<span class="visits-row-bar" style="width:' + Math.max(2, Math.round(v / max * 100)) + '%"></span>' +
            '<span class="visits-row-label">' + escapeText(countryName(r.key)) + (live && r.last ? ' <span class="globe-ago">' + minutesAgo(r.last) + '</span>' : '') + '</span>' +
            '<span class="visits-row-val">' + fmt(r.visits) + '</span></div>';
        }).join('');
    var note = live
      ? 'Son 30 dakika. Cloudflare veriyi birkaç dakika gecikmeyle verir; dakikada bir yenilenir.'
      : 'Son ' + data.range + ' gün (UTC). Uzun aralıklarda sayılar Cloudflare tahminidir.';
    return head + '<div class="visits-list-title">Ülkeler</div>' + list + '<p class="visits-note">' + note + '</p>';
  }

  // ---------- 3B sahne ----------
  function latLonToVec(THREE, lat, lon, r) {
    var phi = (lon + 180) / 360 * Math.PI * 2;
    var theta = (90 - lat) / 180 * Math.PI;
    return new THREE.Vector3(-Math.cos(phi) * Math.sin(theta) * r, Math.cos(theta) * r, Math.sin(phi) * Math.sin(theta) * r);
  }

  function themeColors() {
    var light = document.body.classList.contains('light-theme');
    return {
      ocean: light ? '#c9d3e0' : '#0b0d14',
      land: light ? '#f7f8fb' : '#1d2230',
      border: light ? 'rgba(15,23,42,0.22)' : 'rgba(255,255,255,0.10)',
      accent: cssVar('--accent', '#8b5cf6'),
      hot: cssVar('--green', '#22c55e')
    };
  }

  function mixHex(a, b, t) {
    function rgb(h) {
      var m = /^#?([0-9a-f]{6})$/i.exec(String(h).trim());
      if (!m) return [139, 92, 246];
      var n = parseInt(m[1], 16);
      return [n >> 16 & 255, n >> 8 & 255, n & 255];
    }
    var x = rgb(a), y = rgb(b);
    return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')';
  }

  function createView(card, libs) {
    var THREE = libs.THREE, geo = libs.geo;
    var stage = card.querySelector('.globe-stage');
    var canvas = card.querySelector('.globe-canvas');
    var tip = card.querySelector('.globe-tip');

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) {
      return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 3.9);

    scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    var sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(-3, 2.5, 4);
    scene.add(sun);

    // Doku: eşdikdörtgen dünya haritası (okyanus, kara, sınırlar, ziyaret alan ülkeler vurgulu)
    var texCanvas = document.createElement('canvas');
    texCanvas.width = 2048; texCanvas.height = 1024;
    var ctx = texCanvas.getContext('2d');
    var projection = geo.geoEquirectangular().scale(2048 / (2 * Math.PI)).translate([1024, 512]);
    var path = geo.geoPath(projection, ctx);
    var texture = new THREE.CanvasTexture(texCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    var tilt = new THREE.Group();
    var spin = new THREE.Group();
    tilt.add(spin);
    scene.add(tilt);
    var earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshPhongMaterial({ map: texture, shininess: 8, specular: 0x111111 }));
    spin.add(earth);
    var markers = new THREE.Group();
    spin.add(markers);

    // Türkiye öne gelsin
    function face(lat, lon) {
      var v = latLonToVec(THREE, 0, lon, 1);
      spin.rotation.y = -Math.atan2(v.x, v.z);
      tilt.rotation.x = lat / 180 * Math.PI * 0.55;
    }
    face(39, 35);

    var byNum = {};
    var data = null, rings = [], visitsByCode = {};

    function paintTexture() {
      var c = themeColors();
      var max = 0;
      Object.keys(visitsByCode).forEach(function (k) { max = Math.max(max, visitsByCode[k]); });
      ctx.fillStyle = c.ocean; ctx.fillRect(0, 0, 2048, 1024);
      libs.features.forEach(function (f) {
        var code = byNum[Number(f.id)];
        var v = code ? visitsByCode[code] || 0 : 0;
        ctx.beginPath(); path(f);
        ctx.fillStyle = v > 0 ? mixHex(c.land, c.accent, 0.35 + 0.5 * Math.sqrt(v / (max || 1))) : c.land;
        ctx.fill();
      });
      ctx.beginPath(); path(libs.borders);
      ctx.strokeStyle = c.border; ctx.lineWidth = 1.2; ctx.stroke();
      texture.needsUpdate = true;
    }
    Object.keys(COUNTRIES).forEach(function (k) { if (COUNTRIES[k].num) byNum[COUNTRIES[k].num] = k; });

    function clearMarkers() {
      while (markers.children.length) {
        var m = markers.children.pop();
        if (m.geometry) m.geometry.dispose();
        if (m.material) m.material.dispose();
      }
      rings = [];
    }

    var UP = new THREE.Vector3(0, 1, 0);
    var barGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 10);
    barGeo.translate(0, 0.5, 0);

    function setData(d) {
      data = d;
      visitsByCode = {};
      clearMarkers();
      var c = themeColors();
      var max = d.countries.reduce(function (m, r) { return Math.max(m, r.visits || r.views); }, 0) || 1;
      d.countries.forEach(function (r) {
        var info = COUNTRIES[r.key];
        var v = r.visits || r.views;
        visitsByCode[r.key] = v;
        if (!info || v <= 0) return;
        var normal = latLonToVec(THREE, info.lat, info.lon, 1).normalize();
        var bar = new THREE.Mesh(barGeo.clone(), new THREE.MeshBasicMaterial({ color: new THREE.Color(c.accent) }));
        bar.position.copy(normal);
        bar.quaternion.setFromUnitVectors(UP, normal);
        bar.scale.y = 0.04 + 0.26 * Math.sqrt(v / max);
        bar.userData.code = r.key;
        markers.add(bar);
        if (d.range === 'live') {
          var age = (Date.now() - Date.parse(r.last || '')) / 60000;
          for (var i = 0; i < 2; i++) {
            var ring = new THREE.Mesh(new THREE.RingGeometry(0.022, 0.027, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(c.hot), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
            ring.position.copy(normal.clone().multiplyScalar(1.002));
            ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
            ring.userData = { phase: i * 0.5, strength: isFinite(age) ? Math.max(0.35, 1 - age / 30) : 0.5 };
            markers.add(ring);
            rings.push(ring);
          }
        }
      });
      paintTexture();
    }

    // Boyut
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    var ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // Sürükleme + üstüne gelince ülke bilgisi
    var dragging = false, lastX = 0, lastY = 0, velX = 0, hover = false, pointer = null;
    var raycaster = new THREE.Raycaster();
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX; lastY = e.clientY; velX = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    canvas.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer = { x: (e.clientX - rect.left) / rect.width * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1, px: e.clientX - rect.left, py: e.clientY - rect.top };
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      spin.rotation.y += dx * 0.006;
      velX = dx * 0.006;
      tilt.rotation.x = Math.max(-1.1, Math.min(1.1, tilt.rotation.x + dy * 0.006));
    });
    function endDrag() { dragging = false; }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerenter', function () { hover = true; });
    canvas.addEventListener('pointerleave', function () { hover = false; pointer = null; tip.hidden = true; });

    var countryCache = {};
    function countryAt(lon, lat) {
      for (var i = 0; i < libs.features.length; i++) {
        var f = libs.features[i];
        if (geo.geoContains(f, [lon, lat])) return byNum[Number(f.id)] || null;
      }
      return null;
    }
    function updateTip() {
      if (!pointer || dragging) { tip.hidden = true; return; }
      raycaster.setFromCamera(pointer, camera);
      var hit = raycaster.intersectObject(earth, false)[0];
      if (!hit) { tip.hidden = true; return; }
      var local = spin.worldToLocal(hit.point.clone()).normalize();
      var lat = 90 - Math.acos(Math.max(-1, Math.min(1, local.y))) * 180 / Math.PI;
      var phi = Math.atan2(local.z, -local.x);
      var lon = phi * 180 / Math.PI - 180;
      if (lon < -180) lon += 360;
      var key = Math.round(lon * 2) + ':' + Math.round(lat * 2);
      var code = key in countryCache ? countryCache[key] : (countryCache[key] = countryAt(lon, lat));
      if (!code) { tip.hidden = true; return; }
      var row = data && data.countries.filter(function (r) { return r.key === code; })[0];
      tip.innerHTML = '<strong>' + escapeText(countryName(code)) + '</strong>' +
        (row ? '<span>' + fmt(row.visits) + ' ziyaret · ' + fmt(row.views) + ' sayfa' + (row.last ? ' · ' + minutesAgo(row.last) : '') + '</span>' : '<span>Ziyaret yok</span>');
      tip.style.transform = 'translate(' + Math.round(pointer.px + 14) + 'px,' + Math.round(pointer.py + 14) + 'px)';
      tip.hidden = false;
    }

    // Döngü: görünmüyorsa durur
    var visible = true, raf = 0, disposed = false, still = reducedMotion(), lastTip = 0;
    var lastLight = document.body.classList.contains('light-theme');
    var themeObs = new MutationObserver(function () {
      var light = document.body.classList.contains('light-theme');
      if (light === lastLight) return;
      lastLight = light;
      if (data) setData(data); else paintTexture();
    });
    themeObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    var io = new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; if (visible) kick(); });
    io.observe(stage);
    function frame(t) {
      raf = 0;
      if (disposed) return;
      if (!canvas.isConnected) { dispose(); return; }
      if (!visible || document.hidden) return;
      if (!dragging) {
        if (Math.abs(velX) > 0.0002) { spin.rotation.y += velX; velX *= 0.94; }
        else if (!hover && !still) spin.rotation.y += 0.0012;
      }
      var s = t / 1000;
      rings.forEach(function (r) {
        var p = still ? 0.5 : ((s * 0.6 + r.userData.phase) % 1);
        r.scale.setScalar(1 + p * 2.6);
        r.material.opacity = (1 - p) * r.userData.strength;
      });
      if (t - lastTip > 60) { lastTip = t; updateTip(); }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && !disposed) raf = requestAnimationFrame(frame); }
    document.addEventListener('visibilitychange', kick);

    function dispose() {
      if (disposed) return;
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', kick);
      ro.disconnect(); io.disconnect(); themeObs.disconnect();
      clearMarkers();
      barGeo.dispose(); earth.geometry.dispose(); earth.material.dispose(); texture.dispose();
      renderer.dispose();
    }

    paintTexture();
    kick();
    return { setData: setData, dispose: dispose, kick: kick, focus: function (code) { var c = COUNTRIES[code]; if (c) { face(c.lat, c.lon); velX = 0; } } };
  }

  // ---------- bağlama ----------
  var timer = null, loadSeq = 0;

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function unmount() {
    stopTimer();
    if (state.view) { state.view.dispose(); state.view = null; }
  }

  async function loadData(card) {
    var seq = ++loadSeq;
    var side = card.querySelector('.globe-side');
    var status = card.querySelector('.globe-status');
    try {
      var data = await fetchGlobe(state.range);
      if (seq !== loadSeq || !card.isConnected) return;
      state.lastData = data;
      if (state.view) state.view.setData(data);
      side.innerHTML = sideMarkup(data);
      if (status && state.view) status.hidden = true;
    } catch (e) {
      if (seq !== loadSeq || !card.isConnected) return;
      var msg = e.message === 'not_deployed' || e.message === 'not_configured'
        ? 'Ziyaret sayıları henüz bağlanmadı.'
        : 'Ziyaret verisi şu an alınamadı.';
      side.innerHTML = '<div class="visits-list-empty">' + msg + '</div>';
      if (e.message !== 'not_deployed' && e.message !== 'not_configured' && window.wwLog) wwLog.warn('globe:', e.message);
    }
  }

  function schedule(card) {
    stopTimer();
    if (state.range !== 'live') return;
    timer = setInterval(function () {
      if (!card.isConnected) { stopTimer(); return; }
      if (document.hidden) return;
      loadData(card);
    }, LIVE_REFRESH_MS);
  }

  async function mount(card) {
    unmount();
    if (!card) return;
    card.innerHTML = cardMarkup();
    card.onclick = function (e) {
      var b = e.target.closest('[data-globe-range]');
      if (b) {
        state.range = b.getAttribute('data-globe-range');
        card.querySelectorAll('[data-globe-range]').forEach(function (x) {
          var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on));
        });
        loadData(card); schedule(card);
        return;
      }
      var row = e.target.closest('[data-globe-country]');
      if (row && state.view) state.view.focus(row.getAttribute('data-globe-country'));
    };
    var status = card.querySelector('.globe-status');
    state.lastData = null;
    loadData(card);
    schedule(card);
    try {
      var libs = await loadLibs();
      if (!card.isConnected) return;
      var view = createView(card, libs);
      if (!view) { status.textContent = 'Bu tarayıcı 3B çizimi desteklemiyor.'; status.hidden = false; return; }
      state.view = view;
      if (state.lastData) view.setData(state.lastData);   // veri kütüphanelerden önce geldiyse
      status.hidden = !!state.lastData;
    } catch (e) {
      if (status && card.isConnected) { status.textContent = 'Harita yüklenemedi.'; status.hidden = false; }
      if (window.wwLog) wwLog.warn('globe libs:', e && e.message);
    }
  }

  window.adminGlobe = { mount: mount, unmount: unmount };
})();
