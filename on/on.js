/* Erövra ön: sidan. Reglerna finns i spel.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, tal } = PX, R = 16, karta = $('karta');
  let val, p, fas = '', kast = [1, 1], form = null, syns = false, ligger = false, grepp = null, forsok = 0, sagt = '', tid = 0;
  const dator = () => val.mot === 'dator' && p.tur === 1, niva = () => On.NIVAER[val.niva], km = n => tal(n * niva().sida), yta = n => tal(n * niva().sida ** 2);

  const s = PX.sida({
    namn: 'Erövra ön', titel: 'ERÖVRA ÖN', under: 'Kasta två tärningar, rita din rektangel och räkna ut arean.', minne: 'pm-on',
    grupper: [
      { id: 'niva', namn: 'Välj nivå', val: [['hela', 'Hela', 'Rutans sida är 1 km'], ['halva', 'Halva', 'Rutans sida är 0,5 km'], ['omkrets', 'Omkrets', 'Räkna ut både area och omkrets']] },
      { id: 'o', namn: 'Välj ö', val: [['liten', 'Liten ö', 'Ungefär 7 kast var'], ['stor', 'Stor ö', 'Ungefär 10 kast var']] },
      { id: 'mot', namn: 'Vem spelar du mot?', val: [['kompis', 'En kompis', 'På samma dator'], ['dator', 'Datorn', 'Öva på egen hand']] }
    ],
    regler: () => ['Tärningarna visar hur lång och hur bred din rektangel är.', 'Den första rektangeln ska täcka ditt hörn. Alla andra ska ligga kant i kant med din egen mark.', 'Räkna ut arean. Vid fel svar får du ett försök till, sedan går marken förlorad.', 'Får rektangeln inte plats går turen vidare. När det händer båda i rad är spelet slut.', 'Den som äger störst area vinner. Försök att stänga ute den andra!'],
    starta: v => { val = { ...v }; borjar = 0; nytt(); }, vy: (c, b, h) => { PX.hav(c, b, h); }, extra: [['Skriv ut och spela på papper', skrivut]]
  });
  let borjar = 0;
  function nytt() { clearTimeout(tid); p = On.nytt(val.o, borjar); karta.width = (p.kol + 2) * R; karta.height = (p.rad + 2) * R; sagt = ''; s.visa('spel'); PX.passa(karta); tur(); }
  addEventListener('resize', () => { if (p && !$('spel').hidden) PX.passa(karta); });
  $('avsluta').onclick = () => { clearTimeout(tid); fas = ''; s.hem(); };

  /* ---------- Kartan ---------- */
  function flagga(c, x, y, i) { const f = PX.SPELARE[i]; ruta(c, K, x + 3, y + 1, 2, 14); ruta(c, K, x + 5, y + 1, 9, 8); ruta(c, f.bas, x + 5, y + 2, 8, 6); ruta(c, f.ljus, x + 5, y + 2, 8, 1); }
  function mark(c, q, nytt) {
    const f = PX.SPELARE[q.i], x = (q.x + 1) * R, y = (q.y + 1) * R, b = q.b * R, h = q.h * R; ruta(c, K, x, y, b, h); ruta(c, f.mork, x + 1, y + 1, b - 2, h - 2); ruta(c, f.bas, x + 2, y + 2, b - 4, h - 4);
    /* spelarna skiljs åt av mönstret också: fåror för den ena och plantor för den andra */
    for (let r = 0; r < q.h; r++) for (let k = 0; k < q.b; k++) { const a = x + k * R, d = y + r * R; if (q.i === 0) { ruta(c, f.ljus, a + 3, d + 5, 10, 1); ruta(c, f.ljus, a + 3, d + 11, 10, 1); } else { ruta(c, f.ljus, a + 7, d + 5, 2, 6); ruta(c, f.ljus, a + 5, d + 7, 6, 2); } if (k) ruta(c, f.mork, a, d + 2, 1, R - 4); if (r) ruta(c, f.mork, a + 2, d, R - 4, 1); }
    const t = yta(q.b * q.h); if (t.length * 6 + 5 < b) { const l = t.length * 6 + 3, a = Math.round(x + b / 2 - l / 2), d = Math.round(y + h / 2 - 5); ruta(c, K, a - 1, d - 1, l + 2, 13); ruta(c, nytt ? '#FDD04E' : '#FFFFFF', a, d, l, 11); PX.text(c, t, a + 2, d + 2, K); }
  }
  function rita() {
    const c = karta.getContext('2d'), B = karta.width, H = karta.height; PX.hav(c, B, H, 5);
    ruta(c, '#8FC1EE', 8, 7, B - 16, H - 14); ruta(c, '#8FC1EE', 7, 8, B - 14, H - 16); ruta(c, '#F0DFA8', 11, 10, B - 22, H - 20); ruta(c, '#F0DFA8', 10, 11, B - 20, H - 22); ruta(c, '#CDAE74', 12, H - 12, B - 24, 2);
    PX.gras(c, R, R, p.kol * R, p.rad * R); for (let x = 0; x <= p.kol; x++) ruta(c, '#4C9A40', (x + 1) * R, R, 1, p.rad * R); for (let y = 0; y <= p.rad; y++) ruta(c, '#4C9A40', R, (y + 1) * R, p.kol * R, 1);
    p.rutor.forEach((q, n) => mark(c, q, n === p.rutor.length - 1)); [0, 1].forEach(i => { const [x, y] = On.horn(p, i); if (p.mark[y][x] === null) flagga(c, (x + 1) * R, (y + 1) * R, i); });
    if (form && (syns || fas === 'svar')) {
      const ok = On.far(p, p.tur, form.x, form.y, form.b, form.h), f = PX.SPELARE[p.tur], x = (form.x + 1) * R, y = (form.y + 1) * R, b = form.b * R, h = form.h * R;
      c.globalAlpha = .6; ruta(c, ok ? f.bas : '#4A4757', x, y, b, h); c.globalAlpha = 1; [[0, 0, b, 2], [0, h - 2, b, 2], [0, 0, 2, h], [b - 2, 0, 2, h]].forEach(([a, d, l, g]) => ruta(c, ok ? '#FDD04E' : '#E8443A', x + a, y + d, l, g));
      for (let i = 1; i < form.b; i++) ruta(c, K, x + i * R, y + 2, 1, h - 4); for (let i = 1; i < form.h; i++) ruta(c, K, x + 2, y + i * R, b - 4, 1);
    }
  }

  /* ---------- Turen: kasta, lägg och räkna ---------- */
  const tarn = () => { $('panel').querySelectorAll('[data-t]').forEach((k, i) => PX.tarning(k, kast[i], PX.SPELARE[p.tur].ljus, PX.SPELARE[p.tur].bas)); };
  const T = '<div class="tarningar"><canvas data-t></canvas><canvas data-t></canvas></div>';
  const visaPanel = h => { $('stall').innerHTML = PX.stallning(val, [0, 1].map(i => yta(On.area(p, i)) + ' km²'), p.slut ? On.vinnare(p) : p.tur); $('panel').innerHTML = (sagt || '') + h; tarn(); rita(); };
  function tur() {
    form = null; syns = false; ligger = false; grepp = null; forsok = 0;
    if (p.slut) { fas = 'slut'; const [a, b] = [0, 1].map(i => On.area(p, i)); visaPanel(`<p class="utrop">${PX.vann(val, On.vinnare(p))}</p><p>${a === b ? 'Ni äger lika stor area.' : `Skillnaden är ${yta(Math.abs(a - b))} km².`}</p><button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true }); return; }
    fas = 'kasta'; visaPanel(`<h4>${dator() ? 'Datorn kastar' : val.mot === 'dator' ? 'Din tur' : PX.namn(val, p.tur) + 's tur'}</h4>${T}${dator() ? '' : '<button class="knapp stor" type="button" id="kasta">Kasta</button>'}`);
    if (dator()) tid = setTimeout(kasta, 900); else { $('kasta').onclick = kasta; $('kasta').focus({ preventScroll: true }); }
  }
  function kasta() {
    if (fas !== 'kasta') return; fas = 'rullar'; if ($('kasta')) $('kasta').disabled = true; const ny = On.kasta();
    PX.rulla(() => { kast = On.kasta(); tarn(); }, () => { if (fas !== 'rullar') return; kast = ny; tarn(); efterKast(); });
  }
  function efterKast() {
    const pl = On.platser(p, p.tur, kast);
    if (!pl.length) { fas = 'passa'; sagt = ''; visaPanel(`<h4>Får inte plats</h4>${T}<p>Rektangeln ${kast[0]} gånger ${kast[1]} går inte att lägga någonstans.</p><button class="knapp stor" type="button" id="vidare">Gå vidare</button>`); $('vidare').onclick = () => { On.passa(p); tur(); }; $('vidare').focus({ preventScroll: true }); return; }
    if (dator()) { fas = 'dator'; const q = On.datorns(p, kast); tid = setTimeout(() => { form = q; syns = true; rita(); tid = setTimeout(() => { sagt = `<p class="hjalp">Datorns mark: ${km(q.b)} · ${km(q.h)} = ${yta(q.b * q.h)} km²</p>`; On.lagg(p, q); tur(); }, 1000); }, 500); return; }
    fas = 'lagg'; sagt = ''; form = { ...pl[0], b: kast[0], h: kast[1] }; if (form.y + form.h > p.rad) form.y = p.rad - form.h; if (form.x + form.b > p.kol) form.x = p.kol - form.b;
    visaPanel(`<h4>Lägg din mark</h4>${T}<p>${p.rutor.some(q => q.i === p.tur) ? 'Tryck där rektangeln ska ligga, kant i kant med din egen mark. Du kan flytta den tills du bekräftar.' : 'Tryck så att rektangeln täcker hörnet med din flagga. Du kan flytta den tills du bekräftar.'}</p><p id="fel"></p><div class="rad"><button class="knapp ljus" type="button" id="vrid"${kast[0] === kast[1] ? ' disabled' : ''}>Vrid (R)</button><button class="knapp" type="button" id="lagg" disabled>Lägg här</button></div>`); $('vrid').onclick = vrid; $('lagg').onclick = lagg; karta.focus({ preventScroll: true });
  }
  const inne = () => { form.x = Math.max(0, Math.min(p.kol - form.b, form.x)); form.y = Math.max(0, Math.min(p.rad - form.h, form.y)); };
  function vrid() { if (fas !== 'lagg') return; form = { ...form, b: form.h, h: form.b }; inne(); syns = ligger = true; visaLage(); }
  /* Rektangeln följer musen tills man trycker. Sedan ligger den kvar och går att dra eller flytta med ett nytt tryck, tills man bekräftar. */
  function visaLage() { rita(); const ok = On.far(p, p.tur, form.x, form.y, form.b, form.h); $('lagg').disabled = !ligger || !ok; $('fel').textContent = !ligger || ok ? '' : p.rutor.some(q => q.i === p.tur) ? 'Marken måste vara ledig och ligga kant i kant med din egen.' : 'Rektangeln måste täcka ditt hörn.'; }
  function sikta(e) { const [a, b] = PX.iCanvas(karta, e), [u, v] = grepp || [form.b / 2, form.h / 2]; form.x = Math.round(a / R - 1 - u); form.y = Math.round(b / R - 1 - v); inne(); syns = true; visaLage(); }
  karta.onpointerdown = e => {
    if (fas !== 'lagg') return; const [a, b] = PX.iCanvas(karta, e), u = a / R - 1 - form.x, v = b / R - 1 - form.y;
    grepp = ligger && u >= 0 && v >= 0 && u < form.b && v < form.h ? [u, v] : [form.b / 2, form.h / 2]; ligger = true; karta.setPointerCapture(e.pointerId); sikta(e);
  };
  karta.onpointermove = e => { if (fas === 'lagg' && (grepp || (!ligger && e.pointerType === 'mouse'))) sikta(e); };
  karta.onpointerup = karta.onpointercancel = () => { grepp = null; };
  karta.onpointerleave = () => { if (fas === 'lagg' && !ligger) { syns = false; rita(); } };
  addEventListener('keydown', e => {
    if (fas !== 'lagg' || e.ctrlKey || e.metaKey) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { if (syns) { form.x += d[0]; form.y += d[1]; inne(); } syns = ligger = true; visaLage(); } else if (e.key.toLowerCase() === 'r') vrid(); else if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button') && ligger) lagg(); else return; e.preventDefault();
  });
  function lagg() { if (!On.far(p, p.tur, form.x, form.y, form.b, form.h)) { visaLage(); return; } fas = 'svar'; grepp = null; fraga(''); }
  function fraga(hj) {
    const o = niva().omkrets; sagt = hj; visaPanel(`<p>Sidorna är <b>${km(form.b)} km</b> och <b>${km(form.h)} km</b>.</p><div id="svar"></div>`);
    PX.svar($('svar'), { komma: niva().sida !== 1, mall: `<span>${o ? 'Area ' : ''}<i data-falt="Area"></i> km²</span>${o ? '<span>Omkrets <i data-falt="Omkrets"></i> km</span>' : ''}`, klar: v => {
      const A = form.b * form.h * niva().sida ** 2, O = 2 * (form.b + form.h) * niva().sida, ratt = Math.abs(PX.varde(v[0]) - A) < 1e-9 && (!o || Math.abs(PX.varde(v[1]) - O) < 1e-9);
      const losning = `${km(form.b)} · ${km(form.h)} = ${tal(A)} km²${o ? `<br>2 · (${km(form.b)} + ${km(form.h)}) = ${tal(O)} km` : ''}`;
      if (ratt) { sagt = `<p class="hjalp">Rätt! ${losning}</p>`; On.lagg(p, form); tur(); }
      else if (!forsok++) fraga(`<p class="hjalp">Inte riktigt, försök en gång till.${niva().sida !== 1 && Math.abs(PX.varde(v[0]) - form.b * form.h) < 1e-9 ? ' Du har räknat rutorna. Hur stor är en ruta?' : o ? ' Arean är ytan och omkretsen är vägen runt om.' : ' Arean är längden gånger bredden.'}</p>`);
      else { sagt = `<p class="hjalp">Marken går förlorad. ${losning}</p>`; p.tur = 1 - p.tur; p.pass = 0; tur(); }
    } });
  }

  /* ---------- Utskriften ---------- */
  function skrivut(v) {
    const o = On.OAR[v.o], S = On.NIVAER[v.niva].sida, rot = document.documentElement, tema = rot.dataset.theme, linjer = [...Array(o.kol + 1)].map((_, x) => `M${x} 0V${o.rad}`).join('') + [...Array(o.rad + 1)].map((_, y) => `M0 ${y}H${o.kol}`).join('');
    $('utskrift').innerHTML = `<div><svg viewBox="-.1 -.1 ${o.kol + .2} ${o.rad + .2}"><path d="${linjer}" fill="none" stroke="#8A8798" stroke-width=".03"/><rect width="${o.kol}" height="${o.rad}" fill="none" stroke="#100E28" stroke-width=".09"/><text x=".5" y="${o.rad - .3}" font-size=".6" font-weight="700" text-anchor="middle">1</text><text x="${o.kol - .5}" y=".7" font-size=".6" font-weight="700" text-anchor="middle">2</text></svg></div>
      <div><h2>Erövra ön</h2><p>Ni behöver två tärningar och två pennor i olika färg. Rutans sida är ${tal(S)} km.</p><ol><li>Kasta båda tärningarna. De visar hur många rutor lång och bred din rektangel är.</li><li>Rita rektangeln. Den första ska täcka ditt hörn, 1 eller 2. Alla andra ska ligga kant i kant med din egen mark.</li><li>Räkna ut arean${v.niva === 'omkrets' ? ' och omkretsen' : ''} och skriv den i rektangeln. Den andra kontrollerar.</li><li>Får rektangeln inte plats går turen vidare. När det händer båda i rad är spelet slut.</li><li>Störst sammanlagd area vinner.</li></ol></div><img class="logga" src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" alt="">`;
    rot.dataset.theme = 'light'; addEventListener('afterprint', () => { rot.dataset.theme = tema; }, { once: true }); $('utskrift').querySelector('.logga').decode().catch(() => {}).then(() => print());
  }
})();
