/* Linjeförsvaret: sidan. Reglerna finns i spel.js, det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, text, skylt, SPELARE } = PX, plan = $('plan'), B = 424, H = 224, S = 19, OX = 212, OY = 112, REK = 'pm-linjen-rekord';
  let val, fas = '', monster = [], k = [1, 1], m = 0, liv, poang, skott, tur, borjar = 0, strale = null, small = [], tid = 0, flytt = 0;
  const duell = () => val.mot === 'kompis', px = x => OX + x * S, py = y => OY - y * S, sen = (f, ms) => { clearTimeout(tid); tid = setTimeout(f, ms); }, br = (a, b) => `<span class="pt-brak"><span>${a}</span><span>${b}</span></span>`;

  /* ---------- Fältet ---------- */
  const faltet = document.createElement('canvas'); faltet.width = B; faltet.height = H;
  (() => {
    const c = faltet.getContext('2d'), r = PX.fast(23); ruta(c, '#1C2B4A', 0, 0, B, H); for (let i = 0; i < 300; i++) ruta(c, r() < .5 ? '#22345A' : '#182440', r() * B | 0, r() * H | 0, 3, 2);
    for (let x = -Linje.X; x <= Linje.X; x++) ruta(c, '#35507F', px(x), py(Linje.Y) - 4, 1, 2 * Linje.Y * S + 9); for (let y = -Linje.Y; y <= Linje.Y; y++) ruta(c, '#35507F', px(-Linje.X) - 4, py(y), 2 * Linje.X * S + 9, 1);
    ruta(c, '#C9D8F2', px(-Linje.X) - 8, OY - 1, 2 * Linje.X * S + 17, 2); ruta(c, '#8E8BA3', OX - 5, 0, 10, H); ruta(c, K, OX - 6, 0, 1, H); ruta(c, K, OX + 5, 0, 1, H); for (let y = 0; y < H; y += 8) { ruta(c, '#6A677F', OX - 5, y, 10, 1); ruta(c, '#6A677F', OX - 1 + (y % 16 ? 3 : -2), y, 1, 8); }
    for (let x = -Linje.X; x <= Linje.X; x++) if (x) { const s = String(Math.abs(x)); if (x < 0) ruta(c, '#C9D8F2', px(x) - 6, OY + 9, 3, 1); text(c, s, px(x) - (s.length * 6 - 1) / 2 + (x < 0 ? 1 : 0) | 0, OY + 6, '#C9D8F2'); }
    for (let y = -Linje.Y; y <= Linje.Y; y++) if (y) { text(c, String(Math.abs(y)), OX + 9, py(y) - 3, '#FDD04E'); if (y < 0) ruta(c, '#FDD04E', OX + 7, py(y), 1, 1); if (y < 0) ruta(c, '#FDD04E', OX + 6, py(y), 2, 1); }
    [[[0, 0], [4, 0], [0, 1], [4, 1], [1, 2], [3, 2], [2, 3], [2, 4], [1, 5], [0, 6]], [[0, 0], [4, 0], [1, 1], [3, 1], [2, 2], [1, 3], [3, 3], [0, 4], [4, 4]]].forEach((l, i) => l.forEach(([a, b]) => ruta(c, i ? '#C9D8F2' : '#FDD04E', (i ? B - 10 : OX - 14) + a, (i ? OY - 9 : 3) + b, 1, 1)));
  })();
  const FARG = [['#8ED06F', '#C6F0A8', '#4F9140'], ['#F08A2E', '#FFC98A', '#A9551A'], ['#B58AE8', '#E0CBFA', '#7D51B8']];
  function varelse(c, x, y, sort, t) { const [f, l, mo] = FARG[sort], h = (t >> 2) % 2, a = 7, b = 6 - h; for (let j = -b; j <= 6; j++) { const w = j > 3 ? a : Math.round(a * Math.sqrt(Math.max(.15, 1 - ((j - 3) / (b + 4)) ** 2))); ruta(c, K, x - w - 1, y + j - 1, 2 * w + 3, 3); } for (let j = -b; j <= 6; j++) { const w = j > 3 ? a : Math.round(a * Math.sqrt(Math.max(.15, 1 - ((j - 3) / (b + 4)) ** 2))); ruta(c, j > 4 ? mo : f, x - w, y + j, 2 * w + 1, 1); } ruta(c, l, x - 3, y - b + 1, 4, 1); if (sort === 0) { ruta(c, '#fff', x - 3, y - 2, 7, 6); ruta(c, K, x - 1, y - 1, 3, 4); } else { ruta(c, '#fff', x - 5, y - 2, 4, 4); ruta(c, '#fff', x + 2, y - 2, 4, 4); ruta(c, K, x - 3, y - 1, 2, 2); ruta(c, K, x + 2, y - 1, 2, 2); ruta(c, K, x - 2, y + 4, 5, 1); } if (sort === 2) { ruta(c, K, x - 7, y - 8, 3, 4); ruta(c, K, x + 5, y - 8, 3, 4); ruta(c, '#FFF3B8', x - 6, y - 7, 1, 3); ruta(c, '#FFF3B8', x + 6, y - 7, 1, 3); } }
  function kanon(c, y) { const f = duell() ? SPELARE[tur] : { bas: '#66C7C2', mork: '#2F8F8A', ljus: '#D3F2EF' }; ruta(c, K, OX - 9, y - 7, 19, 15); ruta(c, f.bas, OX - 8, y - 6, 17, 13); ruta(c, f.ljus, OX - 8, y - 6, 17, 2); ruta(c, f.mork, OX - 8, y + 5, 17, 2); ruta(c, K, OX - 3, y - 3, 7, 7); ruta(c, '#FDD04E', OX - 2, y - 2, 5, 5); }
  function linje(c, kk, mm, farg, bred, streckad, max = 1) { const v = kk[0] / kk[1], L = Linje.X * S + 14; for (let d = 0; d <= L * max; d++) for (const s of d ? [1, -1] : [1]) { if (streckad && d % 10 > 5) continue; const x = OX + s * d, y0 = OY - mm * S - v * s * d, y1 = OY - mm * S - v * s * (d + 1), a = Math.round(Math.min(y0, y1)), h = Math.max(1, Math.round(Math.abs(y1 - y0))); if (a > H || a + h < 0) continue; ruta(c, farg, x, a - (bred >> 1), 1, h + bred - 1); } }
  let bild = 0; const start = performance.now();
  function rita() {
    const c = plan.getContext('2d'), nu = performance.now(), t = PX.lugnt.matches ? 0 : (nu - start) / 110 | 0; c.drawImage(faltet, 0, 0);
    if (fas === 'sikta' && Linje.NIVAER[val.niva].sikte) linje(c, k, m, '#FDD04E', 1, true);
    if (strale) { const d = PX.lugnt.matches ? 1 : Math.min(1, (nu - strale.t) / 320); linje(c, strale.k, strale.m, '#EC6095', 5, false, d); linje(c, strale.k, strale.m, '#FFF3B8', 1, false, d); }
    if (strale && strale.basta) linje(c, strale.basta.k, strale.basta.m, '#7CFF8A', 1, true);
    const g = flytt && !PX.lugnt.matches ? Math.min(1, (nu - flytt) / 350) : 1; for (const q of monster) varelse(c, Math.round(px(q.x) + (1 - g) * Math.sign(q.x || q.fran || 1) * S), py(q.y), q.sort, t);
    for (const q of small) { const d = Math.min(1, (nu - q.t) / 600); if (d < 1 || PX.lugnt.matches) { const f = FARG[q.sort][0]; for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4, a = 4 + d * 12; ruta(c, i % 2 ? f : '#FFF3B8', px(q.x) + Math.cos(v) * a | 0, py(q.y) + Math.sin(v) * a | 0, 3, 3); } } skylt(c, '+' + q.p, px(q.x), py(q.y) - 6 - d * 6 | 0, '#FDD04E'); }
    kanon(c, py(m));
  }
  /* Bilden rör sig i lugn takt, och snabbare medan något händer */
  function slinga() { bild = 0; if (!fas || $('spel').hidden) return; rita(); if (!PX.lugnt.matches) bild = requestAnimationFrame(slinga); }

  const s = PX.sida({
    namn: 'Linjeförsvaret', titel: 'LINJE FÖRSVARET', under: 'Monstren går mot muren. Stoppa dem med rätt linje, y = kx + m.', minne: 'pm-linjen',
    grupper: [
      { id: 'niva', namn: 'Välj nivå', kol: 2, val: [['sikte', 'Med sikte', 'Linjen syns innan du skjuter'], ['hela', 'Hela lutningar', 'k är ett heltal'], ['halva', 'Halva steg', 'k kan vara 0,5 eller −1,5'], ['brak', 'Bråk', 'k är vilket bråk som helst']] },
      { id: 'mot', namn: 'Hur vill ni spela?', val: [['sjalv', 'Själv', 'Tre liv, slå ditt rekord'], ['kompis', 'Två spelare', `${Linje.SKOTT} skott var`], ['klass', 'Hela klassen', 'Tre liv på tavlan']] }
    ],
    regler: v => ['Kanonen står på y-axeln. Med <b>m</b> väljer du hur högt upp den ska stå.', 'Med <b>k</b> väljer du hur mycket linjen lutar: så många steg upp för varje steg åt höger.', 'Strålen går åt båda hållen. Träffar du flera monster på en gång får du mycket mer: 1, 3 eller 6 poäng.', 'Efter varje skott går monstren ett steg närmare muren.', v.mot === 'kompis' ? 'Ni skjuter varannan gång på samma monster. Flest poäng vinner.' : 'Når ett monster muren förlorar du ett liv. Det kommer fler och fler.'],
    starta: v => { val = { ...v }; borjar = 0; s.visa('spel'); PX.passa(plan); nytt(); }, vy: (c, b, h) => { const q = Math.max(1, Math.ceil(Math.max(b / B, h / H) * 2) / 2), X = (b - B * q) / 2, Y = (h - H * q) / 2; c.imageSmoothingEnabled = false; c.save(); c.translate(X | 0, Y | 0); c.scale(q, q); c.drawImage(faltet, 0, 0); linje(c, [1, 2], 1, '#EC6095', 5); linje(c, [1, 2], 1, '#FFF3B8', 1); [[-8, -3, 0], [8, 5, 1], [9, -2, 2], [-9, 2, 1]].forEach(([x, y, z]) => varelse(c, px(x), py(y), z, 0)); c.restore(); }
  });
  addEventListener('resize', () => { if (!$('spel').hidden) PX.passa(plan); });
  $('avsluta').onclick = () => { clearTimeout(tid); fas = ''; s.hem(); };
  const rekord = () => { try { return JSON.parse(localStorage.getItem(REK) || '{}'); } catch (e) { return {}; } };
  const antal = () => duell() ? 5 : Math.min(8, 3 + Math.floor(skott / 3));

  function nytt() { clearTimeout(tid); liv = Linje.LIV; poang = [0, 0]; skott = 0; tur = borjar; k = [1, 1]; m = 0; strale = null; small = []; monster = Linje.fyll([], antal(), val.niva); sikta(); if (!bild) slinga(); }
  function sikta() { fas = 'sikta'; strale = null; small = []; visa(''); }
  const max = () => { const l = Linje.NIVAER[val.niva].k; return val.niva === 'brak' ? 9 : l[l.length - 1][0]; };
  function andra(vad, d) {
    if (fas !== 'sikta') return; if (vad === 'm') m = Math.max(-Linje.Y, Math.min(Linje.Y, m + d)); else if (vad === 'n') k = [k[0], Math.max(1, Math.min(5, k[1] + d))]; else if (val.niva === 'halva') k = [Math.max(-8, Math.min(8, k[0] * 2 / k[1] + d)), 2]; else k = [Math.max(-max(), Math.min(max(), k[0] + d)), k[1]];
    visa('');
  }
  function skjut() {
    if (fas !== 'sikta') return; fas = 'skott'; const nu = performance.now(), T = Linje.iTraff(monster, k, m), p = Linje.poang(T.length), b = Linje.basta(monster, val.niva), narmast = !T.length && [...monster].sort((a, q) => fel(a) - fel(q))[0]; skott++;
    strale = { k, m, t: nu, basta: T.length < b.n - 0 && T.length < 2 ? b : null }; poang[duell() ? tur : 0] += p; monster = monster.filter(q => !T.includes(q)); small = T.map((q, i) => ({ ...q, t: nu, p: i + 1 }));
    const h = T.length ? `<p class="utrop">${T.length > 1 ? `${T.length} på en gång!` : 'Träff!'}</p><p>${p} poäng</p>` : `<p class="utrop">Miss</p>${forklara(narmast)}`, tips = strale.basta ? `<p class="tips">Den gröna linjen, ${Linje.ekvation(b.k, b.m, br)}, hade träffat ${b.n}.</p>` : '';
    visa(`${h}${tips}<button class="knapp stor" type="button" id="vidare">Vidare</button>`); $('vidare').onclick = vidare; $('vidare').focus({ preventScroll: true });
  }
  const fel = q => Math.abs(q.y - (k[0] / k[1] * q.x + m));
  function forklara(q) { const v = k[0] * q.x / k[1] + m, visat = Math.round(v * 100) / 100, P = t => t < 0 ? `(${PX.tal(t)})` : PX.tal(t); return `<p class="hjalp">I x = ${PX.tal(q.x)} är linjen på höjden<br>${Linje.kText(k, br)} · ${P(q.x)} ${m < 0 ? '−' : '+'} ${Math.abs(m)} ${Math.abs(visat - v) < 1e-9 ? '=' : '≈'} ${PX.tal(visat)}.<br>Monstret är på höjden ${PX.tal(q.y)}.</p>`; }
  function vidare() {
    const fram = Linje.steg(monster); flytt = performance.now(); strale = null; small = [];
    if (duell()) { monster = monster.filter(q => !fram.includes(q)); if (skott >= 2 * Linje.SKOTT) return slut(); tur = 1 - tur; }
    else if (fram.length) { liv -= fram.length; monster = monster.filter(q => !fram.includes(q)); if (liv <= 0) return slut(); }
    monster = Linje.fyll(monster, antal(), val.niva); sikta(); if (fram.length && !duell()) { visa(`<p class="hjalp">${fram.length > 1 ? `${fram.length} monster` : 'Ett monster'} nådde muren!</p>`); }
  }
  function slut() {
    fas = 'slut'; const v = poang[0] === poang[1] ? -1 : poang[0] > poang[1] ? 0 : 1; let h;
    if (duell()) h = `<p class="utrop">${PX.vann(val, v)}</p><p>${Math.max(...poang)} mot ${Math.min(...poang)}</p>`;
    else { const R = rekord(), gammalt = R[val.niva] || 0, nyttR = poang[0] > gammalt; if (nyttR && val.mot === 'sjalv') { R[val.niva] = poang[0]; try { localStorage.setItem(REK, JSON.stringify(R)); } catch (e) { /* privat fönster */ } } h = `<p class="utrop">${val.mot === 'sjalv' && nyttR ? 'Nytt rekord!' : 'Muren föll'}</p><p>${poang[0]} poäng på ${skott} skott</p>${val.mot === 'sjalv' && !nyttR ? `<p>Ditt rekord är ${gammalt}.</p>` : ''}`; }
    visa(`${h}<button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true });
  }

  /* ---------- Panelen ---------- */
  const steglage = (vad, namn, v) => `<div class="steg"><span class="vad">${namn}</span><button type="button" data-a="${vad}" data-d="-1" aria-label="Minska ${namn}">−</button><b aria-live="polite">${v}</b><button type="button" data-a="${vad}" data-d="1" aria-label="Öka ${namn}">+</button></div>`;
  function visa(h) {
    $('spel').dataset.fas = fas; $('stall').innerHTML = duell() ? `${PX.stallning(val, poang, fas === 'slut' ? (poang[0] === poang[1] ? -1 : poang[0] > poang[1] ? 0 : 1) : tur)}<p class="kvar">${Math.min(Linje.SKOTT, Math.floor(skott / 2) + (fas === 'sikta' ? 1 : 0)) || 1} av ${Linje.SKOTT} skott</p>` : `<div class="ovanfor"><b>${poang[0]} poäng</b><span class="liv" aria-label="${Math.max(0, liv)} liv kvar">${'♥'.repeat(Math.max(0, liv))}<i>${'♥'.repeat(Linje.LIV - Math.max(0, liv))}</i></span></div>`;
    if (fas === 'sikta') h += `<div class="ekv">${Linje.ekvation(k, m, br)}</div>${val.niva === 'brak' ? steglage('k', 'k, täljare', PX.tal(k[0])) + steglage('n', 'k, nämnare', k[1]) : steglage('k', 'k', Linje.kText(k))}${steglage('m', 'm', PX.tal(m))}<button class="knapp stor" type="button" id="skjut">Skjut</button>`;
    const f = document.activeElement, a = f && f.dataset && f.dataset.a ? `[data-a="${f.dataset.a}"][data-d="${f.dataset.d}"]` : ''; $('panel').innerHTML = h; if ($('skjut')) $('skjut').onclick = skjut; if (a && $('panel').querySelector(a)) $('panel').querySelector(a).focus({ preventScroll: true }); if (PX.lugnt.matches) rita();
  }
  $('panel').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) andra(b.dataset.a, Number(b.dataset.d)); });
  addEventListener('keydown', e => { if ($('spel').hidden || fas !== 'sikta' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('.pt-banner')) return; const d = { ArrowUp: ['m', 1], ArrowDown: ['m', -1], ArrowRight: ['k', 1], ArrowLeft: ['k', -1] }[e.key]; if (d) andra(...d); else if (e.key === 'Enter' && !e.target.closest('button')) skjut(); else return; e.preventDefault(); });
})();
