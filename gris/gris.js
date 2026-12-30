/* Greedy Pig: sidan. Reglerna och simuleringen finns i spel.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, tal } = PX, gard = $('gard'), OMGANGAR = 5;
  /* p = partiet för två. klass = helklassens omgång. gris = det som syns på gården */
  let val, p, klass, fas = '', borjar = 0, sagt = '', tid = 0, visad = 1, gris = { storlek: 0, x: 0, min: 'glad' }, blink = 0;
  const dator = () => val.mot === 'dator' && p.tur === 1, helklass = () => val.mot === 'klass';

  const s = PX.sida({
    namn: 'Greedy Pig', titel: 'GREEDY PIG', under: 'Samla poäng så länge du vågar. En etta, och allt är borta!', minne: 'pm-gris',
    grupper: [
      { id: 'mot', namn: 'Vilka spelar?', val: [['klass', 'Klassen', 'Alla är med på samma kast'], ['kompis', 'Två spelare', 'Turas om på samma dator'], ['dator', 'Mot datorn', 'Öva på egen hand']] },
      { id: 'mal', namn: 'Först till, när två spelar', val: [['50', '50 poäng', 'Ett kort parti'], ['100', '100 poäng', 'Ett längre parti']] }
    ],
    regler: v => v.mot === 'klass' ? ['Alla ställer sig upp. Läraren kastar tärningen.', 'Tärningens tal läggs till i potten, som gäller för alla som står.', 'Sätt dig när du vill, men före nästa kast. Då skriver du upp det som finns i potten.', 'Kommer det en etta får alla som fortfarande står 0 poäng, och omgången är slut.', `Ni spelar ${OMGANGAR} omgångar. Högst summa vinner.`]
      : ['Kasta tärningen så många gånger du vill. Talen läggs i potten.', 'Stanna när du vill. Då blir potten dina poäng och turen går över.', 'Kommer det en etta förlorar du hela potten, men inte de poäng du redan har sparat.', 'Först till målet vinner.'],
    starta: v => { val = { ...v }; borjar = 0; nytt(); }, vy: gardsvy, extra: [['Prova olika taktiker', () => { s.visa('prova'); diagram(); }]]
  });
  document.querySelectorAll('[data-hem]').forEach(k => { k.onclick = () => { clearTimeout(tid); fas = ''; s.hem(); }; });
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
    ruta(c, '#8A5A33', 60, 176, 192, 22); ruta(c, '#8A5A33', 70, 172, 172, 30); ruta(c, '#6E4526', 84, 184, 120, 3); ruta(c, '#6E4526', 150, 192, 70, 3);
    ritaGris(c, 150 + gris.x, 190, gris.storlek, gris.min);
    if (gris.x > 10) for (let i = 0; i < 6; i++) { const u = 150 + gris.x - 50 - i * 14; ruta(c, '#F3E2B3', u, 180 - (i * 7) % 11, 7 - i / 2 | 0, 6 - i / 2 | 0); }
    if (gris.skylt) { const l = gris.skylt.length * 6 + 11, a = 156 - (l >> 1); ruta(c, K, a, 12, l, 19); ruta(c, '#FDD04E', a + 2, 14, l - 4, 15); PX.text(c, gris.skylt, a + 6, 18, K); }
  }
  setInterval(() => { if (!PX.lugnt.matches && !$('spel').hidden && !document.hidden) { blink = Math.random() < .25 ? 1 : 0; if (!gris.x) rita(); } }, 420);
  /* Vid en etta springer grisen iväg med potten */
  function spring() { gris.min = 'radd'; if (PX.lugnt.matches) { rita(); return; } const steg = () => { if (gris.min !== 'radd') return; gris.x += 7; rita(); if (gris.x < 260) setTimeout(steg, 40); }; setTimeout(steg, 350); }

  /* ---------- Panelen ---------- */
  const tarn = () => { const k = $('panel').querySelector('[data-t]'); if (k) PX.tarning(k, visad); };
  function visa(h) { $('stall').innerHTML = helklass() ? `<p class="omgang">Omgång ${klass.nr} av ${OMGANGAR}</p>` : PX.stallning(val, p.poang, p.vinnare === null ? p.tur : p.vinnare); $('panel').innerHTML = h; tarn(); rita(); }
  const potten = (n, kast) => `<div class="tarningar"><canvas data-t></canvas></div><p class="potten"><small>I potten</small>${n}</p><p class="kasten">${kast.length ? kast.join(' + ') : ''}</p>`;
  function nytt() { clearTimeout(tid); sagt = ''; visad = 1; s.visa('spel'); PX.passa(gard); if (helklass()) { klass = { nr: 1, potten: 0, kast: [] }; klassTur(); } else { p = Gris.nytt(Number(val.mal), borjar); tur(); } }
  const nyGris = () => { gris = { storlek: 0, x: 0, min: 'glad' }; };
  /* Kastet rullar, och sedan får efter(t) resultatet */
  function kasta(efter) { if (fas !== 'val') return; fas = 'rullar'; $('panel').querySelectorAll('button').forEach(k => { k.disabled = true; }); const t = Gris.kasta(); PX.rulla(() => { visad = Gris.kasta(); tarn(); }, () => { if (fas !== 'rullar') return; visad = t; efter(t); }, 10); }

  function klassTur() {
    fas = 'val'; if (!klass.kast.length) nyGris();
    visa(`${potten(klass.potten, klass.kast)}<button class="knapp stor" type="button" id="kasta">Kasta</button>${klass.kast.length ? '<button class="knapp ljus" type="button" id="sitter">Alla har satt sig</button>' : '<p>Alla ställer sig upp.</p>'}`);
    $('kasta').onclick = () => kasta(t => { klass.kast.push(t); if (t === 1) { klass.potten = 0; gris.skylt = '1'; spring(); klassSlut('<p class="utrop">Etta!</p><p>Alla som står får 0 poäng.</p>'); } else { klass.potten += t; gris.storlek = klass.potten; gris.skylt = '+' + t; klassTur(); } });
    if ($('sitter')) $('sitter').onclick = () => { gris.min = 'nojd'; gris.skylt = null; klassSlut('<p class="utrop">Bra stannat!</p><p>Ni som satte er behåller poängen ni skrev upp.</p>'); }; $('kasta').focus({ preventScroll: true });
  }
  function klassSlut(h) {
    fas = 'slut'; const sista = klass.nr === OMGANGAR; visa(`<div class="tarningar"><canvas data-t></canvas></div>${h}<p class="kasten">${klass.kast.join(' + ')}</p>${sista ? '<p><b>Spelet är slut.</b> Räkna ihop era omgångar. Vem fick mest?</p>' : ''}<button class="knapp stor" type="button" id="nasta">${sista ? 'Spela igen' : 'Nästa omgång'}</button>`);
    $('nasta').onclick = () => { klass = { nr: sista ? 1 : klass.nr + 1, potten: 0, kast: [] }; klassTur(); }; $('nasta').focus({ preventScroll: true });
  }

  function tur() {
    if (p.vinnare !== null) { fas = 'slut'; gris.min = 'nojd'; gris.skylt = null; visa(`<p class="utrop">${PX.vann(val, p.vinnare)}</p><p>${p.poang[p.vinnare]} poäng mot ${p.poang[1 - p.vinnare]}.</p><button class="knapp stor" type="button" id="igen">Spela igen</button><button class="knapp ljus" type="button" id="taktik">Prova olika taktiker</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('taktik').onclick = () => { s.visa('prova'); diagram(); }; $('igen').focus({ preventScroll: true }); return; }
    fas = 'val'; if (!p.kast.length) nyGris(); const d = dator();
    visa(`${sagt}<h4>${d ? 'Datorns tur' : val.mot === 'dator' ? 'Din tur' : PX.namn(val, p.tur) + 's tur'}</h4>${potten(p.potten, p.kast)}${d ? '' : `<div class="rad"><button class="knapp" type="button" id="kasta">Kasta</button><button class="knapp ljus" type="button" id="stanna"${p.potten ? '' : ' disabled'}>Stanna</button></div>`}`);
    if (d) { tid = setTimeout(() => { if (p.potten && Gris.datornStannar(p, grans)) stanna(); else kasta(efter); }, p.kast.length ? 850 : 1100); return; }
    $('kasta').onclick = () => kasta(efter); $('stanna').onclick = stanna; $('kasta').focus({ preventScroll: true });
  }
  let grans = 20;
  function efter(t) {
    sagt = ''; Gris.kast(p, t); if (t !== 1) { gris.storlek = p.potten; gris.skylt = '+' + t; tur(); return; }
    fas = 'etta'; gris.skylt = '1'; spring(); visa(`<div class="tarningar"><canvas data-t></canvas></div><p class="utrop">Etta!</p><p>Grisen sprang iväg med hela potten.</p><p class="kasten">${p.kast.join(' + ')}</p><button class="knapp stor" type="button" id="nasta">Nästa spelare</button>`);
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
