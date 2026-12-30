/* Tjugofyra: sidan. Talen och lösaren finns i spel.js, det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta } = PX, plan = $('plan'), ov = $('ovanpa'), TID = 45, VINST = 5, ANTAL = 10, FARG = [['#5B9BE6', '#2F74C4', '#CFE3FB'], ['#EC6095', '#B92F68', '#FFD3E3'], ['#66C7C2', '#2F8F8A', '#D3F2EF'], ['#B58AE8', '#7D51B8', '#E9DBFA']], GULD = ['#FDD04E', '#C98A1E', '#FFF3B8'];
  let val, fas = '', tal = [], bas = [], spar = [], vald = null, tecken = null, poang = [0, 0], tur = null, provat = [], nr = 0, klarade = 0, hjalp = 0, slutar = 0, klocka = 0, sagt = '', sedda = [];
  const duell = () => val.mot === 'kompis', klass = () => val.mot === 'klass';
  const visaTal = ([a, b]) => { const m = a < 0 ? '−' : ''; a = Math.abs(a); return b === 1 ? m + a : `${m}<span class="pt-brak"><span>${a}</span><span>${b}</span></span>`; };

  /* ---------- Laboratoriet ---------- */
  const labbet = document.createElement('canvas'); labbet.width = 424; labbet.height = 224;
  (() => {
    const c = labbet.getContext('2d'), r = PX.fast(5); ruta(c, '#3B3560', 0, 0, 424, 224); for (let y = 0; y < 160; y += 14) for (let x = (y / 14 % 2) * -14; x < 424; x += 28) { ruta(c, r() < .2 ? '#474073' : '#423B6B', x + 1, y + 1, 26, 12); }
    [[18, 22], [310, 22]].forEach(([x, y], n) => { ruta(c, K, x - 2, y + 32, 100, 7); ruta(c, '#8A5A33', x, y + 33, 96, 4); for (let i = 0; i < 6; i++) { const h = 13 + (r() * 14 | 0), f = ['#E8443A', '#66C7C2', '#FDD04E', '#B58AE8', '#5B9BE6', '#8ED06F'][(i + n * 2) % 6], a = x + 4 + i * 15; if ((i + n) % 3) { ruta(c, K, a, y + 32 - h, 11, h); ruta(c, f, a + 1, y + 33 - h, 9, h - 1); ruta(c, 'rgba(255,255,255,.5)', a + 2, y + 35 - h, 2, h - 5); } else { ruta(c, K, a + 3, y + 14, 5, 6); ruta(c, K, a, y + 19, 11, 13); ruta(c, f, a + 1, y + 24, 9, 7); ruta(c, '#E8F4FA', a + 1, y + 20, 9, 4); } } });
    ruta(c, K, 146, 12, 132, 48); ruta(c, '#2C5A4C', 149, 15, 126, 42); ruta(c, '#37695A', 156, 50, 90, 2); const d = document.createElement('canvas'); d.width = 24; d.height = 8; PX.text(d.getContext('2d'), '= 24', 0, 0, '#FDD04E'); c.imageSmoothingEnabled = false; c.drawImage(d, 164, 20, 96, 32);
    ruta(c, K, 0, 158, 424, 3); ruta(c, '#A9713F', 0, 161, 424, 14); ruta(c, '#C98A55', 0, 161, 424, 3); ruta(c, '#6E4526', 0, 175, 424, 49); for (let x = 0; x < 424; x += 53) { ruta(c, '#5B371D', x, 175, 2, 49); ruta(c, '#7D5230', x + 8, 182, 38, 34); }
    [[40], [384]].forEach(([x]) => { ruta(c, K, x - 8, 142, 16, 16); ruta(c, '#5A5376', x - 6, 144, 12, 14); ruta(c, '#F08A2E', x - 3, 130, 6, 12); ruta(c, '#FDD04E', x - 1, 134, 3, 8); });
  })();

  const s = PX.sida({
    namn: 'Tjugofyra', titel: 'TJUGO FYRA', under: 'Fyra tal, fyra räknesätt. Kan du få det till exakt 24?', minne: 'pm-tjugofyra',
    grupper: [
      { id: 'niva', namn: 'Välj nivå', kol: 2, val: [['latt', 'Lätt', 'Plus och gånger räcker'], ['medel', 'Medel', 'Parenteser och minus'], ['svar', 'Svår', 'Bara några få lösningar'], ['negativa', 'Negativa tal', 'Ett eller två tal är negativa']] },
      { id: 'mot', namn: 'Hur vill ni spela?', val: [['kompis', 'Två spelare', 'Först att trycka får försöka'], ['sjalv', 'Själv', `${ANTAL} uppgifter utan tid`], ['klass', 'Hela klassen', 'På tavlan, alla räknar']] }
    ],
    regler: v => ['Använd alla fyra talen, ett tal bara en gång. Du får använda plus, minus, gånger och delat.', 'Klicka på en flaska, ett räknesätt och en flaska till. Då blandas de och blir ett nytt tal.', 'Målet är att den sista flaskan blir exakt 24.', ...(v.mot === 'kompis' ? [`Tryck på din knapp när du ser en lösning, <b>A</b> eller <b>L</b> på tangentbordet. Då har du ${TID} sekunder.`, `Hinner du inte får den andra försöka. Först till ${VINST} poäng vinner.`] : v.mot === 'klass' ? ['Visa talen och låt alla räkna på papper. En elev får komma fram och blanda.', 'Jämför gärna olika lösningar. Ofta finns det flera.'] : ['Fastnar du kan du få en ledtråd. Varje uppgift går att lösa.'])],
    starta: v => { val = { ...v }; poang = [0, 0]; nr = klarade = 0; sedda = []; s.visa('spel'); PX.passa(plan); storlek(); nasta(); },
    vy: (c, b, h) => { const k = Math.max(1, Math.ceil(Math.max(b / 424, h / 224) * 2) / 2); c.imageSmoothingEnabled = false; c.drawImage(labbet, (b - 424 * k) / 2, h - 224 * k, 424 * k, 224 * k); }
  });
  function storlek() { ov.style.width = plan.style.width; ov.style.height = plan.style.height; ov.style.setProperty('--u', parseFloat(plan.style.width) / 424 + 'px'); }
  addEventListener('resize', () => { if (!$('spel').hidden) { PX.passa(plan); storlek(); } });
  $('avsluta').onclick = () => { stoppa(); fas = ''; s.hem(); };

  /* ---------- Uppgiften ---------- */
  const stoppa = () => { clearInterval(klocka); klocka = 0; };
  function nasta() {
    stoppa(); if (duell() ? Math.max(...poang) >= VINST : !klass() && nr >= ANTAL) return slut();
    do tal = Tjugo.dra(val.niva); while (sedda.includes([...tal].sort().join())); sedda = [...sedda, [...tal].sort().join()].slice(-30); nr++; hjalp = 0; provat = []; tur = null; sagt = ''; borja(); fas = duell() ? 'vanta' : 'blanda'; visa();
  }
  function borja() { bas = tal.map((t, i) => ({ ...Tjugo.blad(t), farg: FARG[i] })); spar = []; vald = tecken = null; }
  function tryck(i) { if (fas !== 'vanta' || provat.includes(i)) return; tur = i; fas = 'blanda'; sagt = ''; borja(); slutar = performance.now() + TID * 1000; stoppa(); klocka = setInterval(tick, 200); visa(); }
  function tick() { const k = Math.max(0, (slutar - performance.now()) / 1000), m = $('tid'); if (m) { m.firstChild.style.width = 100 * k / TID + '%'; m.setAttribute('aria-label', `${Math.ceil(k)} sekunder kvar`); } if (!k) miss(); }
  function miss() { stoppa(); provat.push(tur); if (provat.length > 1) return losning('<p class="utrop">Ingen poäng</p>'); const i = 1 - tur; tur = null; fas = 'vanta'; borja(); tryck(i); sagt = `<p class="hjalp">Tiden är ute. Nu får spelare ${i + 1} försöka!</p>`; visa(); }
  const losta = () => bas.filter(Boolean).length === 1;
  function klar() { stoppa(); fas = 'klar'; if (duell()) poang[tur]++; else klarade++; const l = Tjugo.losningar(tal).length; visa(`<p class="utrop">${duell() ? `Spelare ${tur + 1} får poäng!` : '24!'}</p><p class="los">${bas.find(Boolean).s} = 24</p>${l > 1 ? '<p>Det går att lösa på fler sätt.</p>' : '<p>Det var den enda lösningen!</p>'}`); }
  function losning(h) { stoppa(); fas = 'klar'; const b = Tjugo.basta(tal); borja(); visa(`${h}<p>Så här går det till exempel:</p><p class="los">${b.s} = 24</p>`); }
  function slut() { fas = 'slut'; const v = poang[0] > poang[1] ? 0 : 1; bas = bas.map(() => null); bas[0] = { v: [24, 1], s: '24', farg: GULD }; $('ovanpa').innerHTML = ''; panel(duell() ? `<p class="utrop">${PX.vann(val, v)}</p><p>${poang[v]} mot ${poang[1 - v]}</p><button class="knapp stor" type="button" id="igen">Spela igen</button>` : `<p class="utrop">Klart!</p><p>Du löste ${klarade} av ${ANTAL}.</p><button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { poang = [0, 0]; nr = klarade = 0; nasta(); }; $('igen').focus({ preventScroll: true }); }

  /* ---------- Blanda flaskor ---------- */
  function valjFlaska(i) { if (fas !== 'blanda' || !bas[i]) return; if (vald === null || vald === i) vald = vald === i ? null : i; else if (!tecken) vald = i; else return blanda(i); if (vald === null) tecken = null; visa(); }
  function valjTecken(t) { if (fas !== 'blanda' || vald === null) return; tecken = tecken === t ? null : t; visa(); }
  function blanda(j) {
    const r = Tjugo.ihop(bas[vald], tecken, bas[j]); if (!r) { sagt = '<p class="hjalp">Det går inte att dela med 0.</p>'; tecken = null; visa(); return; }
    spar.push([...bas]); const f = vald; r.farg = bas[j].farg; r.ny = true; bas = bas.map((b, i) => i === j ? r : i === f ? null : b); vald = j; tecken = null; sagt = '';
    if (losta()) { vald = null; if (Tjugo.lika(r.v)) { r.farg = GULD; klar(); return; } sagt = `<p class="hjalp">Det blev ${visaTal(r.v)}, inte 24. Ångra och prova ett annat sätt.</p>`; } visa(); r.ny = false;
  }
  const angra = () => { if (fas === 'blanda' && spar.length) { bas = spar.pop(); vald = tecken = null; sagt = ''; visa(); } };

  /* ---------- Allt som syns ---------- */
  function flaska(c, f, bubblor) {
    const r = (a, x, y, b, h) => ruta(c, a, x, y, b, h), halv = y => y < 18 ? 6 : Math.min(21, 6 + Math.round((y - 17) * 1.05)); r(K, 12, 0, 20, 4); r('#F6F4EC', 13, 1, 18, 2);
    for (let y = 4; y < 50; y++) { const w = halv(y); r(K, 22 - w - 1, y, 2 * w + 2, 1); r('#E8F4FA', 22 - w, y, 2 * w, 1); if (y > 21) { r(f[0], 22 - w, y, 2 * w, 1); r(f[1], 22 + w - 4, y, 4, 1); if (y > 45) r(f[1], 22 - w, y, 2 * w, 1); } r('#fff', 22 - w + 1, y, 2, 1); } r(f[2], 22 - halv(22), 22, 2 * halv(22), 2); r(K, 2, 50, 40, 2);
    if (bubblor) [[16, 12], [24, 8], [20, 16], [27, 14]].forEach(([x, y]) => r(f[0], x, y, 2, 2));
  }
  function visa(h) {
    ov.innerHTML = `<div class="flaskor">${bas.map((b, i) => b ? `<button type="button" data-f="${i}" class="flaska${vald === i ? ' vald' : ''}${b.ny ? ' ny' : ''}"${fas === 'blanda' ? '' : ' disabled'} aria-label="${b.s.replace(/<[^>]+>/g, ' ')}"><canvas width="44" height="52" aria-hidden="true"></canvas><b class="${b.v[1] !== 1 || Math.abs(b.v[0]) > 99 ? 'liten' : ''}">${visaTal(b.v)}</b></button>` : '<span class="flaska"></span>').join('')}</div><div class="tecknen">${Tjugo.TECKEN.map(t => `<button type="button" data-t="${t}" aria-label="${{ '+': 'plus', '−': 'minus', '·': 'gånger', '/': 'delat med' }[t]}" aria-pressed="${tecken === t}"${fas === 'blanda' && vald !== null ? '' : ' disabled'}>${t === '/' ? '<i class="delat"></i>' : t}</button>`).join('')}<button type="button" class="angra" id="angra"${fas === 'blanda' && spar.length ? '' : ' disabled'}>Ångra</button></div>`;
    ov.querySelectorAll('[data-f]').forEach(k => flaska(k.firstChild.getContext('2d'), bas[k.dataset.f].farg, bas[k.dataset.f].farg === GULD)); $('angra').onclick = angra; plan.getContext('2d').drawImage(labbet, 0, 0); panel(h);
  }
  function panel(h) {
    $('spel').dataset.fas = fas; const steg = bas.filter(b => b && b.ops);
    $('stall').innerHTML = duell() ? `<div class="stallning">${[0, 1].map(i => `<div class="${tur === i || (tur === null && !provat.includes(i)) ? 'tur' : ''}"><span>Spelare ${i + 1}</span><b>${poang[i]}</b></div>`).join('')}</div>` : `<div class="ovanfor"><b>${klass() ? `Uppgift ${nr}` : `${nr} av ${ANTAL}`}</b><span>${klass() ? '' : `${klarade} lösta`}</span></div>`;
    if (fas === 'klar') h += '<button class="knapp stor" type="button" id="vidare">Nästa</button>';
    if (!h) h = fas === 'vanta' ? `<h4>Ser du en lösning?</h4><div class="buzz"><button type="button" data-buzz="0">Spelare 1<kbd>A</kbd></button><button type="button" data-buzz="1">Spelare 2<kbd>L</kbd></button></div><button class="lank" type="button" id="ge">Ingen ser någon, visa lösningen</button>`
      : `${duell() ? `<h4>Spelare ${tur + 1} blandar</h4><div class="tid" id="tid" role="img"><i></i></div>` : '<h4>Gör 24 av alla fyra talen</h4>'}${sagt}${steg.length ? `<div class="stegen">${steg.map(b => `<p>${b.s} = <b>${visaTal(b.v)}</b></p>`).join('')}</div>` : sagt ? '' : `<p>${vald === null ? 'Klicka på en flaska.' : tecken ? 'Klicka på flaskan som ska blandas i.' : 'Välj ett räknesätt.'}</p>`}${duell() ? '' : `<div class="rad"><button class="knapp ljus" type="button" id="led"${hjalp > 1 ? ' disabled' : ''}>Ledtråd</button><button class="knapp ljus" type="button" id="ge">Visa lösning</button></div>`}`;
    $('panel').innerHTML = h; const v = $('vidare'); if (v) { v.onclick = nasta; v.focus({ preventScroll: true }); } if ($('ge')) $('ge').onclick = () => losning(''); if ($('tid')) tick();
    if ($('led')) $('led').onclick = () => { const b = Tjugo.basta(tal); hjalp++; sagt = `<p class="hjalp">${hjalp === 1 ? `Det finns en lösning med ${[...new Set(b.ops)].map(t => ({ '+': 'plus', '−': 'minus', '·': 'gånger', '/': 'delat med' }[t])).join(', ').replace(/, ([^,]*)$/, ' och $1')}.` : `En början: räkna ${forst()}.`}</p>`; visa(); };
  }
  /* Det innersta steget i en lösning: två av talen med ett räknesätt emellan */
  function forst() { const l = Tjugo.losningar(tal).sort((a, b) => Tjugo.krav(a) - Tjugo.krav(b))[0]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (i === j) continue; for (const t of Tjugo.TECKEN) { const r = Tjugo.ihop(Tjugo.blad(tal[i]), t, Tjugo.blad(tal[j])); if (r && l.s.includes(r.s) && resten(r, i, j)) return r.s; } } return 'inom parentesen'; }
  function resten(r, i, j) { const sok = l => { if (l.length === 1) return Tjugo.lika(l[0].v); for (let a = 0; a < l.length; a++) for (let b = 0; b < l.length; b++) if (a !== b) for (const t of Tjugo.TECKEN) { const q = Tjugo.ihop(l[a], t, l[b]); if (q && sok([...l.filter((_, k) => k !== a && k !== b), q])) return true; } return false; }; return sok([r, ...tal.filter((_, k) => k !== i && k !== j).map(Tjugo.blad)]); }

  ov.addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; if (k.dataset.f) valjFlaska(Number(k.dataset.f)); else if (k.dataset.t) valjTecken(k.dataset.t); });
  $('panel').addEventListener('click', e => { const k = e.target.closest('[data-buzz]'); if (k) tryck(Number(k.dataset.buzz)); });
  addEventListener('keydown', e => { if ($('spel').hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const t = e.key.toLowerCase(); if (fas === 'vanta' && (t === 'a' || t === 'l')) tryck(t === 'a' ? 0 : 1); else if (fas === 'blanda' && '1234'.includes(t)) valjFlaska(Number(t) - 1); else if (fas === 'blanda' && { '+': 1, '-': 1, '*': 1, '/': 1 }[t]) valjTecken({ '+': '+', '-': '−', '*': '·', '/': '/' }[t]); else if (fas === 'blanda' && t === 'backspace') angra(); else return; e.preventDefault(); });
})();
