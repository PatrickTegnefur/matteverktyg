/* Greedy Pig: sidan. Reglerna och simuleringen finns i spel.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, tal } = PX, gard = $('gard'), OMGANGAR = 5;
  /* p = partiet för två. klass = helklassens omgång. gris = det som syns på gården */
  let val, p, klass, elever = null, fas = '', borjar = 0, sagt = '', tid = 0, gris = { storlek: 0, x: 0, min: 'glad' }, blink = 0;
  const dator = () => val.mot === 'dator' && p.tur === 1, helklass = () => val.mot === 'klass';

  const s = PX.sida({
    namn: 'Greedy Pig', titel: 'GREEDY PIG', under: 'Samla poäng så länge du vågar. En etta, och allt är borta!', minne: 'pm-gris',
    grupper: [
      { id: 'mot', namn: 'Vilka spelar?', val: [['klass', 'Klassen', 'Alla är med på samma kast'], ['kompis', 'Två spelare', 'Turas om på samma dator'], ['dator', 'Mot datorn', 'Öva på egen hand']] },
      { id: 'mal', namn: 'Först till, när två spelar', val: [['50', '50 poäng', 'Ett kort parti'], ['100', '100 poäng', 'Ett längre parti']] }
    ],
    regler: v => v.mot === 'klass' ? ['Alla ställer sig upp. Läraren kastar tärningen.', 'Tärningens tal läggs till i potten, som gäller för alla som står.', 'Sätt dig när du vill, men före nästa kast. Då får du det som finns i potten, och läraren markerar ditt namn.', 'Kommer det en etta får alla som fortfarande står 0 poäng, och omgången är slut.', `Ni spelar ${OMGANGAR} omgångar. Högst summa vinner.`]
      : ['Kasta tärningen så många gånger du vill. Talen läggs i potten.', 'Stanna när du vill. Då blir potten dina poäng och turen går över.', 'Kommer det en etta förlorar du hela potten, men inte de poäng du redan har sparat.', 'Först till målet vinner.'],
    starta: v => { val = { ...v }; borjar = 0; if (helklass()) valjKlass(); else { elever = null; nytt(); } }, vy: gardsvy, extra: [['Prova olika taktiker', () => { s.visa('prova'); diagram(); }]]
  });
  document.querySelectorAll('[data-hem]').forEach(k => { k.onclick = () => { clearTimeout(tid); fas = ''; kast = null; s.hem(); }; });
  addEventListener('resize', () => { if (!$('spel').hidden) PX.passa(gard); });

  /* ---------- Gården ---------- */
  function staket(c, y, b) { for (let x = -4; x < b; x += 16) { ruta(c, K, x, y - 2, 7, 26); ruta(c, '#F3E2B3', x + 1, y - 1, 5, 24); ruta(c, '#CDAE74', x + 4, y - 1, 2, 24); } [4, 14].forEach(d => { ruta(c, K, 0, y + d - 1, b, 6); ruta(c, '#F3E2B3', 0, y + d, b, 4); ruta(c, '#CDAE74', 0, y + d + 3, b, 1); }); }
  function lada(c, x, y) {
    for (let i = 0; i < 26; i++) { ruta(c, K, x + 34 - i * 1.4 - 2 | 0, y + i, i * 2.8 + 6 | 0, 1); if (i > 1) ruta(c, '#7A2A22', x + 34 - i * 1.4 | 0, y + i, i * 2.8 + 2 | 0, 1); }
    ruta(c, K, x + 1, y + 26, 70, 44); ruta(c, '#C4452F', x + 3, y + 26, 66, 42); for (let i = 0; i < 9; i++) ruta(c, '#A3361F', x + 9 + i * 7, y + 26, 1, 42); ruta(c, K, x + 23, y + 38, 26, 32); ruta(c, '#F3E2B3', x + 25, y + 40, 22, 30); ruta(c, '#7A2A22', x + 27, y + 42, 18, 28); for (let i = 0; i < 18; i++) { ruta(c, '#F3E2B3', x + 27 + i, y + 42 + (i * 1.5 | 0), 2, 2); ruta(c, '#F3E2B3', x + 44 - i, y + 42 + (i * 1.5 | 0), 2, 2); }
    ruta(c, K, x + 30, y + 12, 12, 11); ruta(c, '#FDD04E', x + 32, y + 14, 8, 7); ruta(c, K, x + 35, y + 14, 2, 7);
  }
  function gardsvy(c, b, h) { PX.himmel(c, b, h); const y = Math.round(h * .55); ruta(c, '#7CCB60', 0, y - 8, b, 12); PX.gras(c, 0, y, b, h - y); staket(c, y - 14, b); }
  /* Grisen är ritad med ellipser rad för rad, så att den kan växa med potten */
  function rund(c, x, y, a, b, f, g) { for (let j = -b; j <= b; j++) { const w = Math.round(a * Math.sqrt(1 - (j / (b + .5)) ** 2)); ruta(c, K, x - w - 1, y + j, 2 * w + 3, 1); } const e = Math.round(a * .2); ruta(c, K, x - e, y - b - 1, 2 * e + 1, 1); ruta(c, K, x - e, y + b + 1, 2 * e + 1, 1); for (let j = -b + 1; j < b; j++) { const w = Math.round((a - 1) * Math.sqrt(1 - (j / b) ** 2)); ruta(c, j > b * .45 ? g : f, x - w, y + j, 2 * w + 1, 1); } }
  function ritaGris(c, x, y, n, min) {
    const a = Math.round(22 + Math.min(n, 60) * .62), b = Math.round(16 + Math.min(n, 60) * .5), ro = '#FF9DB8', mo = '#E8708F', ly = '#FFC4D4', cy = y - b - 6;
    ruta(c, 'rgba(16,40,20,.3)', x - a, y - 1, 2 * a, 4);[-.55, -.2, .25, .55].forEach(k => { ruta(c, K, x + a * k - 4 | 0, y - 12, 9, 13); ruta(c, mo, x + a * k - 3 | 0, y - 12, 7, 10); ruta(c, '#7A3348', x + a * k - 3 | 0, y - 3, 7, 3); });
    [[-a - 3, -4], [-a - 6, -6], [-a - 7, -3], [-a - 5, -1]].forEach(([u, v]) => ruta(c, K, x + u - 1, cy + v - 1, 5, 4)); [[-a - 3, -4], [-a - 6, -6], [-a - 7, -3]].forEach(([u, v]) => ruta(c, mo, x + u, cy + v, 3, 2));
    rund(c, x, cy, a, b, ro, mo); ruta(c, ly, x - a * .5 | 0, cy - b * .7 | 0, a * .7 | 0, 2);
    const hx = x + Math.round(a * .72), hy = cy - Math.round(b * .25), h = Math.round(13 + Math.min(n, 60) * .1);
    [-1, 1].forEach(k => { ruta(c, K, hx + k * (h - 6) - 4, hy - h - 4, 9, 9); ruta(c, mo, hx + k * (h - 6) - 3, hy - h - 3, 7, 7); });
    rund(c, hx, hy, h, h - 1, ro, ro); ruta(c, K, hx - 2, hy + 1, 13, 9); ruta(c, ly, hx - 1, hy + 2, 11, 7); ruta(c, '#7A3348', hx + 1, hy + 4, 2, 3); ruta(c, '#7A3348', hx + 6, hy + 4, 2, 3);
    if (min === 'radd') { [-5, 6].forEach(k => { ruta(c, K, hx + k - 2, hy - 7, 5, 6); ruta(c, '#fff', hx + k - 1, hy - 6, 3, 4); ruta(c, K, hx + k, hy - 5, 1, 2); }); } else if (min === 'nojd') { [-5, 6].forEach(k => { ruta(c, K, hx + k - 2, hy - 4, 5, 1); ruta(c, K, hx + k - 1, hy - 5, 3, 1); }); } else if (blink) [-5, 6].forEach(k => ruta(c, K, hx + k - 1, hy - 4, 3, 1)); else [-5, 6].forEach(k => { ruta(c, K, hx + k - 1, hy - 6, 3, 4); ruta(c, '#fff', hx + k - 1, hy - 6, 1, 1); });
  }
  function rita() {
    const c = gard.getContext('2d'), B = gard.width, H = gard.height; PX.himmel(c, B, H); ruta(c, '#7CCB60', 0, 92, B, 12); PX.gras(c, 0, 100, B, H - 100); lada(c, 14, 28); staket(c, 88, B);
    const gx = Math.round(B * .42), l0 = gx - 96; ruta(c, '#8A5A33', l0, 176, 192, 22); ruta(c, '#8A5A33', l0 + 10, 172, 172, 30); ruta(c, '#6E4526', l0 + 24, 184, 120, 3); ruta(c, '#6E4526', l0 + 90, 192, 70, 3);
    const nu = performance.now(), hopp = fx && fx.typ === 'guld' ? Math.max(0, Math.sin(Math.PI * Math.min(1, (nu - fx.t0 - 380) / 260))) * 9 | 0 : 0, darr = kast && gris.storlek >= 12 ? (nu / 45 | 0) % 2 : 0;
    ritaGris(c, gx + gris.x + darr, 190 - hopp, gris.storlek, kast && gris.storlek >= 12 ? 'radd' : gris.min);
    if (gris.x > 10) for (let i = 0; i < 6; i++) { const u = gx + gris.x - 50 - i * 14; ruta(c, '#F3E2B3', u, 180 - (i * 7) % 11, 7 - i / 2 | 0, 6 - i / 2 | 0); }
    ritaKast(c, B, H, nu, gx);
  }
  setInterval(() => { if (!PX.lugnt.matches && !$('spel').hidden && !document.hidden) { blink = Math.random() < .25 ? 1 : 0; if (!gris.x && !kast && !fx) rita(); } }, 420);
  /* Vid en etta springer grisen iväg med potten */
  function spring() { gris.min = 'radd'; if (PX.lugnt.matches) { rita(); return; } const denna = gris, steg = () => { if (gris !== denna) return; gris.x += 7; rita(); if (gris.x < 330) setTimeout(steg, 40); }; setTimeout(steg, 450); }

  /* ---------- Kastet ----------
     Tärningen kastas in över gården, studsar tre gånger, vacklar på kanten mellan två sidor och slår i marken.
     Ju mer som ligger i potten, desto längre vacklar den och desto mörkare blir det. Ett tryck på bilden eller mellanslag hoppar fram. */
  let kast = null, fx = null, ligger = null; const lapp = document.createElement('canvas'), TK = 2;
  const STUDS = [[0, .3, 96], [.3, .5, 44], [.5, .64, 16]];
  function ritaTarning(c, x, y, n, vinkel) { PX.tarning(lapp, n); const s = 24 * TK; c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y - s / 2)); c.rotate(vinkel); c.drawImage(lapp, -s / 2, -s / 2, s, s); c.restore(); }
  function skylt2(c, s, x, y) { const l = s.length * 12 + 10; ruta(c, K, x - l / 2 | 0, y, l, 26); ruta(c, '#FDD04E', (x - l / 2 | 0) + 2, y + 2, l - 4, 22); const m = document.createElement('canvas'); m.width = s.length * 6; m.height = 8; PX.text(m.getContext('2d'), s, 0, 0, K); c.imageSmoothingEnabled = false; c.drawImage(m, (x - l / 2 | 0) + 6, y + 6, m.width * 2, 16); }
  function ritaKast(c, B, H, nu, gx) {
    const X = B - 32, Y = H - 8;
    if (kast) {
      const u = Math.min(1, (nu - kast.t0) / kast.L), m = kast.mork * Math.min(1, u * 2.5); if (m > .02) { ruta(c, `rgba(16,12,45,${m.toFixed(2)})`, 0, 0, B, H); }
      const st = STUDS.find(q => u < q[1]), x = u < .64 ? -30 + (X + 30) * (1 - (1 - u / .64) ** 1.6) : X, h = st ? Math.sin(Math.PI * (u - st[0]) / (st[1] - st[0])) * st[2] : 0;
      let n, v; if (st) { n = 1 + (Math.floor(u * 34) * 5 + kast.t) % 6; v = u / .64 * Math.PI * 5; } else { const w = (u - .64) / .36, k = Math.floor(w ** .7 * kast.vack); n = k % 2 === kast.vack % 2 ? kast.t : kast.annan; v = Math.sin(w ** .7 * kast.vack * Math.PI) * .42 * (1 - w * .55); }
      ruta(c, 'rgba(16,20,30,.4)', x - 22 + h / 8, Y - 2, 44 - h / 4, 5); ritaTarning(c, x, Y - h, n, v);
      if (st && st[0] && u - st[0] < .05) for (let i = 0; i < 6; i++) ruta(c, '#F3E2B3', x - 34 + i * 12, Y - 3 - (i * 5) % 7, 5, 4);
      return;
    }
    if (ligger) { ruta(c, 'rgba(16,20,30,.4)', X - 22, Y - 2, 46, 5); ritaTarning(c, X, Y, ligger, 0); if (!fx || fx.typ !== 'guld' || nu - fx.t0 > 350) skylt2(c, ligger === 1 ? '1' : '+' + ligger, X, Y - 84); }
    if (!fx) return; const w = nu - fx.t0;
    if (fx.typ === 'guld') for (let i = 0; i < ligger; i++) { const q = (w - i * 45) / 420; if (q > 0 && q < 1) { const a = X + (gx + 20 - X) * q, d = Y - 30 + (150 - Y) * q - Math.sin(Math.PI * q) * 46; ruta(c, K, a - 5, d - 5, 10, 10); ruta(c, '#FDD04E', a - 4, d - 4, 8, 8); ruta(c, '#FFF3B8', a - 3, d - 3, 2, 5); } }
    else { const a = .45 * (1 - w / 700); if (a > 0) ruta(c, `rgba(196,44,26,${a.toFixed(2)})`, 0, 0, B, H); for (let i = 0; i < 16; i++) { const q = w / 1000, a2 = gx + (i - 7.5) * 17 * q * 2, d = 160 - (70 + (i * 37) % 60) * 4 * q * (1 - q) + 40 * q * q; if (q < 1) { ruta(c, K, a2 - 4, d - 4, 9, 9); ruta(c, '#FDD04E', a2 - 3, d - 3, 7, 7); } } }
  }
  function slinga() {
    const nu = performance.now(); if ($('spel').hidden) { kast = fx = null; return; }
    if (kast && nu - kast.t0 >= kast.L + 130) { const k = kast; kast = null; landa(k.t, k.efter); }
    if (fx && nu - fx.t0 > (fx.typ === 'guld' ? 800 : 1050)) fx = null;
    rita(); const skak = fx && nu - fx.t0 < (fx.typ === 'guld' ? 140 : 420); gard.style.transform = skak ? `translate(${(nu / 40 | 0) % 2 ? 4 : -4}px, ${(nu / 60 | 0) % 2 ? 3 : -2}px)` : '';
    if (kast || fx) requestAnimationFrame(slinga);
  }
  function landa(t, efter) { ligger = t; if (!PX.lugnt.matches) fx = { typ: t === 1 ? 'etta' : 'guld', t0: performance.now() }; efter(t); }
  /* Kastet rullar, och sedan får efter(t) resultatet */
  function kasta(efter) {
    if (fas !== 'val') return; fas = 'rullar'; $('panel').querySelectorAll('button').forEach(k => { k.disabled = true; }); $('elever').querySelectorAll('button').forEach(k => { k.disabled = true; });
    const t = Gris.kasta(); if (PX.lugnt.matches) { landa(t, efter); return; }
    const spanning = Math.min(1, gris.storlek / 30), igang = !!fx, vack = 5 + Math.round(spanning * 4); let annan; do annan = Gris.kasta(); while (annan === t); if (t !== 1 && Math.random() < .25 + spanning * .3) annan = 1;
    fx = null; ligger = null; kast = { t, efter, annan, vack, t0: performance.now(), L: (dator() ? 1000 : 1500) + spanning * 1100, mork: .12 + spanning * .4 };
    if (!igang) requestAnimationFrame(slinga);
  }
  const hoppa = () => { if (kast) kast.t0 = -1e9; }; gard.onclick = hoppa;
  addEventListener('keydown', e => { if (kast && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hoppa(); } });

  /* ---------- Panelen ---------- */
  function visa(h) { $('stall').innerHTML = helklass() ? `<p class="omgang">Omgång ${klass.nr} av ${OMGANGAR}</p>` : PX.stallning(val, p.poang, p.vinnare === null ? p.tur : p.vinnare); $('panel').innerHTML = h; ritaElever(); rita(); }
  const potten = (n, kast) => `<p class="potten"><small>I potten</small>${n}</p><p class="kasten">${kast.length ? kast.join(' + ') : ''}</p>`;
  function nytt() { clearTimeout(tid); sagt = ''; kast = fx = ligger = null; const lista = helklass() && elever; $('spel').classList.toggle('medlista', !!lista); $('elever').hidden = !lista; gard.width = lista ? 264 : 312; s.visa('spel'); PX.passa(gard); if (helklass()) { if (lista) elever.forEach(e => { e.summa = 0; e.satt = null; }); klass = { nr: 1, potten: 0, kast: [] }; klassTur(); } else { p = Gris.nytt(Number(val.mal), borjar); tur(); } }
  const nyGris = () => { gris = { storlek: 0, x: 0, min: 'glad' }; if (!fx) ligger = null; };

  /* ---------- Hela klassen ---------- */
  const star = () => elever ? elever.filter(e => e.satt === null) : [], esc = x => x.replace(/[&<>"]/g, k => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[k]));
  /* Namnen: tryck på den som sätter sig, så får hen potten. Tryck igen för att ångra. */
  function ritaElever() {
    if (!helklass() || !elever) return; const klar = klass.slut && klass.nr === OMGANGAR, l = klar ? [...elever].sort((a, b) => b.summa - a.summa || a.namn.localeCompare(b.namn, 'sv')) : elever, las = fas !== 'val' || !klass.kast.length;
    $('elever').style.setProperty('--rader', Math.ceil(l.length / 2));
    $('elever').innerHTML = l.map(e => `<button type="button" data-id="${elever.indexOf(e)}" aria-pressed="${e.satt !== null}"${las ? ' disabled' : ''} class="${klass.slut && !e.satt ? 'noll' : ''}"><span>${esc(e.namn)}</span><b>${e.satt !== null && !klar ? `+${e.satt}` : e.summa}</b></button>`).join('');
  }
  $('elever').onclick = h => { const k = h.target.closest('button'); if (!k || fas !== 'val' || !klass.kast.length) return; const e = elever[k.dataset.id]; e.satt = e.satt === null ? klass.potten : null; klassTur(k.dataset.id); };
  function klassTur(fokus) {
    fas = 'val'; if (!klass.kast.length) nyGris(); const n = star().length, alla = elever && klass.kast.length && !n;
    visa(`${potten(klass.potten, klass.kast)}${elever ? `<p><b>${n === 1 ? 'En står' : alla ? 'Ingen står' : `${n} står`}.</b> ${klass.kast.length ? 'Tryck på namnen på dem som sätter sig.' : 'Kasta första gången.'}</p>` : ''}${alla ? '' : '<button class="knapp stor" type="button" id="kasta">Kasta</button>'}${klass.kast.length ? `<button class="knapp ${alla ? 'stor' : 'ljus'}" type="button" id="sitter">${alla ? 'Avsluta omgången' : elever ? 'Resten sätter sig' : 'Alla har satt sig'}</button>` : elever ? '' : '<p>Alla ställer sig upp.</p>'}`);
    if ($('kasta')) $('kasta').onclick = () => kasta(t => { klass.kast.push(t); if (t === 1) { klass.potten = 0; const f = star(); spring(); klassSlut(`<p class="utrop">Etta!</p><p>${!elever ? 'Alla som står får 0 poäng.' : f.length === 1 ? `${esc(f[0].namn)} stod kvar och får 0 poäng.` : `${f.length} stod kvar och får 0 poäng.`}</p>`); } else { klass.potten += t; gris.storlek = klass.potten; klassTur(); } });
    if ($('sitter')) $('sitter').onclick = () => { star().forEach(e => { e.satt = klass.potten; }); gris.min = 'nojd'; klassSlut(`<p class="utrop">Bra stannat!</p><p>${elever ? 'Alla hann sätta sig i tid.' : 'Ni som satte er behåller poängen ni skrev upp.'}</p>`); };
    const m = fokus !== undefined && $('elever').querySelector(`[data-id="${fokus}"]`) || $('kasta') || $('sitter'); m.focus({ preventScroll: true });
  }
  function klassSlut(h) {
    fas = 'slut'; klass.slut = true; const sista = klass.nr === OMGANGAR; if (elever) elever.forEach(e => { e.summa += e.satt || 0; });
    const b = elever ? Math.max(...elever.map(e => e.summa)) : 0, v = elever ? elever.filter(e => e.summa === b) : [];
    visa(`${h}<p class="kasten">${klass.kast.join(' + ')}</p>${!sista ? '' : elever ? `<p class="vinnare"><small>${v.length > 1 ? 'Delad seger' : 'Vinnare'}</small>${v.length > 4 ? `${v.length} elever` : v.map(e => esc(e.namn)).join(', ')}<small>${b} poäng</small></p>` : '<p><b>Spelet är slut.</b> Räkna ihop era omgångar. Vem fick mest?</p>'}<button class="knapp stor" type="button" id="nasta">${sista ? 'Spela igen' : 'Nästa omgång'}</button>`);
    $('nasta').onclick = () => { if (elever) elever.forEach(e => { e.satt = null; if (sista) e.summa = 0; }); klass = { nr: sista ? 1 : klass.nr + 1, potten: 0, kast: [] }; fx = null; klassTur(); }; $('nasta').focus({ preventScroll: true });
  }

  /* Välj klass och vilka som är med */
  let klasser = [], vald = null, borta = new Set();
  function valjKlass() {
    klasser = Klass.alla(); const t = Klass.tolka(Klass.egna()); $('namnen').value = Klass.egna(); if (t.length) klasser.push({ id: 'egna', namn: 'Egen lista', elever: t.map((n, i) => ({ id: 'e' + i, namn: n })) });
    const id = vald && klasser.some(k => k.id === vald.id) ? vald.id : Klass.aktiv(); $('klistra').open = !klasser.length;
    $('ingen').innerHTML = klasser.some(k => k.id !== 'egna') ? '' : 'Här visas klasserna från <a href="https://patricktegnefur.github.io/lararverktyg/klasser/">klasslistorna</a>, om de finns i samma webbläsare.';
    $('klasser').innerHTML = klasser.map(k => `<button type="button" data-id="${esc(k.id)}">${esc(k.namn)}</button>`).join(''); s.visa('valj'); ta(klasser.find(k => k.id === id) || klasser[0] || null);
  }
  function ta(k) {
    vald = k; borta = Klass.borta(); $('klasser').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!k && b.dataset.id === k.id));
    const n = k ? Klass.korta(k.elever.map(e => e.namn)) : []; $('med').style.setProperty('--rader', Math.ceil(n.length / 3)); $('med').innerHTML = n.map((x, i) => `<button type="button" data-i="${i}"><span>${esc(x)}</span></button>`).join(''); raknaMed();
  }
  function raknaMed() { $('med').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !borta.has(vald.elever[b.dataset.i].id))); const n = vald ? vald.elever.filter(e => !borta.has(e.id)).length : 0; $('narvarande').textContent = vald ? `${n} av ${vald.elever.length} är med` : 'Vilka är med?'; $('borja').disabled = !n; }
  $('klasser').onclick = h => { const b = h.target.closest('button'); if (b) ta(klasser.find(k => k.id === b.dataset.id)); };
  $('med').onclick = h => { const b = h.target.closest('button'); if (!b) return; const id = vald.elever[b.dataset.i].id; if (!borta.delete(id)) borta.add(id); raknaMed(); };
  $('anvand').onclick = () => { Klass.spara($('namnen').value); vald = { id: 'egna' }; valjKlass(); };
  $('utan').onclick = () => { elever = null; nytt(); };
  $('borja').onclick = () => { const n = Klass.korta(vald.elever.map(e => e.namn)); elever = vald.elever.map((e, i) => ({ id: e.id, namn: n[i], summa: 0, satt: null })).filter(e => !borta.has(e.id)); nytt(); };

  function tur() {
    if (p.vinnare !== null) { fas = 'slut'; gris.min = 'nojd'; visa(`<p class="utrop">${PX.vann(val, p.vinnare)}</p><p>${p.poang[p.vinnare]} poäng mot ${p.poang[1 - p.vinnare]}.</p><button class="knapp stor" type="button" id="igen">Spela igen</button><button class="knapp ljus" type="button" id="taktik">Prova olika taktiker</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('taktik').onclick = () => { s.visa('prova'); diagram(); }; $('igen').focus({ preventScroll: true }); return; }
    fas = 'val'; if (!p.kast.length) nyGris(); const d = dator();
    visa(`${sagt}<h4>${d ? 'Datorns tur' : val.mot === 'dator' ? 'Din tur' : PX.namn(val, p.tur) + 's tur'}</h4>${potten(p.potten, p.kast)}${d ? '' : `<div class="rad"><button class="knapp" type="button" id="kasta">Kasta</button><button class="knapp ljus" type="button" id="stanna"${p.potten ? '' : ' disabled'}>Stanna</button></div>`}`);
    if (d) { tid = setTimeout(() => { if (p.potten && Gris.datornStannar(p, grans)) stanna(); else kasta(efter); }, p.kast.length ? 850 : 1100); return; }
    $('kasta').onclick = () => kasta(efter); $('stanna').onclick = stanna; $('kasta').focus({ preventScroll: true });
  }
  let grans = 20;
  function efter(t) {
    sagt = ''; Gris.kast(p, t); if (t !== 1) { gris.storlek = p.potten; tur(); return; }
    fas = 'etta'; spring(); visa(`<p class="utrop">Etta!</p><p>Grisen sprang iväg med hela potten.</p><p class="kasten">${p.kast.join(' + ')}</p><button class="knapp stor" type="button" id="nasta">Nästa spelare</button>`);
    const vidare = () => { clearTimeout(tid); Gris.over(p); grans = 17 + Math.floor(Math.random() * 7); tur(); }; $('nasta').onclick = vidare; $('nasta').focus({ preventScroll: true }); if (dator()) tid = setTimeout(vidare, 2600);
  }
  function stanna() { const n = p.potten, i = p.tur; Gris.stanna(p); grans = 17 + Math.floor(Math.random() * 7); sagt = p.vinnare === null ? `<p class="hjalp">${val.mot === 'dator' ? ['Du sparade', 'Datorn sparade'][i] : `Spelare ${i + 1} sparade`} ${n} poäng.</p>` : ''; tur(); }

  /* ---------- Prova taktiker: medelvärdet för varje gräns som eleven har provat ---------- */
  const provat = {}; let g = 10;
  function diagram(ny) {
    $('grans').textContent = `Stanna vid ${g}`; const B = 760, H = 330, x = n => 46 + (n - 2) * (B - 66) / 38, y = v => H - 34 - v * 29;
    $('diagram').innerHTML = `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="Stapeldiagram över medelvärdet för de gränser du har provat">${[0, 2, 4, 6, 8, 10].map(v => `<path d="M40 ${y(v)}H${B - 8}" stroke="${v ? '#D9CFAE' : '#100E28'}" stroke-width="${v ? 1.5 : 2.5}"/><text x="24" y="${y(v) + 5}">${v}</text>`).join('')}${[5, 10, 15, 20, 25, 30, 35, 40].map(n => `<text x="${x(n)}" y="${H - 14}">${n}</text>`).join('')}<text x="${B / 2}" y="${H - .5}">Gränsen där man stannar</text>${Object.entries(provat).map(([n, q]) => { const m = q.summa / q.antal, nu = Number(n) === ny; return `<rect x="${x(+n) - 7}" y="${y(m)}" width="14" height="${y(0) - y(m)}" fill="${nu ? '#FDD04E' : '#EC6095'}" stroke="#1B1433" stroke-width="2.5"/>${nu ? `<text class="varde" x="${x(+n)}" y="${y(m) - 8}">${tal(m.toFixed(2))}</text>` : ''}`; }).join('')}</svg>`;
    $('varfor').hidden = Object.keys(provat).length < 4;
  }
  document.querySelectorAll('[data-steg]').forEach(k => { k.onclick = () => { g = Math.max(2, Math.min(40, g + Number(k.dataset.steg))); diagram(); }; });
  $('kor').onclick = () => { const r = Gris.prova(g, 10000), q = provat[g] = provat[g] || { summa: 0, noll: 0, antal: 0 }; ['summa', 'noll', 'antal'].forEach(k => { q[k] += r[k]; }); $('utfall').innerHTML = `<b>${tal((q.summa / q.antal).toFixed(2))} poäng</b> per omgång i medeltal när man stannar vid ${g}. ${Math.round(100 * q.noll / q.antal)} % av omgångarna slutade med en etta.`; diagram(g); };
  $('rensa').onclick = () => { Object.keys(provat).forEach(k => delete provat[k]); $('utfall').textContent = ''; $('forklaring').hidden = true; diagram(); };
  $('varfor').onclick = () => { const f = $('forklaring'); f.hidden = !f.hidden; f.innerHTML = '<p>Tänk dig att potten är 20 och att du kastar sex gånger, en gång av varje tal. Fem av kasten ger tillsammans 2 + 3 + 4 + 5 + 6 = 20 poäng till. Ettan kostar dig de 20 du redan har.</p><p>Vid 20 är vinsten och förlusten alltså lika stora. Har du mindre lönar det sig i längden att kasta, och har du mer lönar det sig att stanna. I ett parti kan det ändå vara klokt att chansa när du ligger långt efter.</p>'; };
})();
