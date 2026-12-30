/* Minigolfen: sidan. Hålen finns i spel.js, det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, skylt, SPELARE } = PX, plan = $('plan'), B = 424, H = 224, REK = 'pm-golf-rekord', { V, TAK, GOLV } = Golf;
  let val, fas = '', h, nr, tur, borjar = 0, slag, summa, forsok, spar = [], rull = null, bild = 0;
  const duell = () => val.mot === 'kompis', antal = () => duell() ? 10 : 9;

  /* ---------- Banan ---------- */
  const X = x => h && h.spegel ? B - x : x, gron = document.createElement('canvas'); gron.width = B; gron.height = H;
  (() => {
    const c = gron.getContext('2d'); PX.gras(c, 0, 0, B, H, 11); ruta(c, 'rgba(20,50,20,.35)', V - 6, TAK - 4, 382, 174); ruta(c, K, V - 12, TAK - 12, 388, GOLV - TAK + 24); ruta(c, '#A9713F', V - 11, TAK - 11, 386, GOLV - TAK + 22); ruta(c, '#D9A066', V - 11, TAK - 11, 386, 3); ruta(c, '#7D4E28', V - 11, GOLV + 8, 386, 3); ruta(c, K, V - 1, TAK - 1, 366, GOLV - TAK + 2);
    for (let y = TAK; y < GOLV; y += 16) for (let x = V; x < V + 364; x += 26) ruta(c, ((x - V) / 26 + (y - TAK) / 16) % 2 ? '#3FA35B' : '#47AF64', x, y, 26, 16); ruta(c, 'rgba(15,60,35,.35)', V, TAK, 364, 4); ruta(c, 'rgba(15,60,35,.35)', V, TAK, 4, GOLV - TAK);
    [[8, 30], [410, 60], [12, 170], [408, 190]].forEach(([x, y], i) => { ruta(c, i % 2 ? '#EC6095' : '#FDD04E', x - 1, y - 1, 5, 5); ruta(c, '#fff', x + 1, y + 1, 1, 1); });
  })();
  function streck(c, a, b, f, bred = 1, prick = 0) { const [x1, y1, x2, y2] = [X(a[0]), a[1], X(b[0]), b[1]], n = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))); for (let i = 0; i <= n; i++) if (!prick || i % (2 * prick) < prick) ruta(c, f, Math.round(x1 + (x2 - x1) * i / n - (bred - 1) / 2), Math.round(y1 + (y2 - y1) * i / n - (bred - 1) / 2), bred, bred); }
  /* Vinkelbåge i p mellan riktningarna mot a och b, med talet utanför bågen */
  function bage(c, { p, a, b, t }, f = '#FFF3B8', R = 20) {
    const P = [X(p[0]), p[1]], v = q => Math.atan2(q[1] - P[1], X(q[0]) - P[0]); let g1 = v(a), d = v(b) - g1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const n = Math.ceil(Math.abs(d) * R * 1.5);
    for (let i = 0; i <= n; i++) { const g = g1 + d * i / n; for (let r = 4; r < R; r += 3) if (i % 3 === 0) ruta(c, 'rgba(255,243,184,.35)', Math.round(P[0] + Math.cos(g) * r), Math.round(P[1] + Math.sin(g) * r), 1, 1); ruta(c, f, Math.round(P[0] + Math.cos(g) * R), Math.round(P[1] + Math.sin(g) * R), 2, 2); }
    const m = g1 + d / 2, L = R + (Math.abs(d) < .8 ? 17 : 13); if (t === 'v') { vet(c, Math.round(P[0] + Math.cos(m) * (L + 2)) - 6, Math.round(P[1] + Math.sin(m) * L) - 7); } else skylt(c, t + '°', Math.round(P[0] + Math.cos(m) * (L + 3)), Math.round(Math.max(TAK + 4, Math.min(GOLV - 9, P[1] + Math.sin(m) * L - 3))), '#FFFFFF');
  }
  /* Bokstaven v, stor och tydlig */
  function vet(c, x, y) { for (const [d, f] of [[1, K], [0, '#FDD04E']]) for (let j = 0; j < 11; j++) { const s = j * .45 | 0; ruta(c, f, x + s + d, y + j + d, 3, 1); ruta(c, f, x + 10 - s + d, y + j + d, 3, 1); } }
  function skiva(c) { const [x, y] = h.boll, R = 84; for (let g = 0; g <= 180; g++) { const a = g * Math.PI / 180, q = r => [x + Math.cos(a) * r, y - Math.sin(a) * r]; const [u, w] = q(R); ruta(c, '#E8F4FA', Math.round(X(u)), Math.round(w), 1, 1); if (g % 10 === 0) { streck(c, q(R - (g % 30 ? 7 : 11)), q(R), '#E8F4FA'); if (g % 30 === 0) { const [k, l] = q(R - 20); skylt(c, String(g), Math.round(X(k)), Math.round(l) - 3, '#FFFFFF'); } } } streck(c, [x - R, y], [x + R, y], '#E8F4FA'); }
  function boll(c, [x, y]) { x = Math.round(x); y = Math.round(y); ruta(c, 'rgba(10,40,20,.4)', x - 2, y + 2, 7, 3); ruta(c, K, x - 3, y - 2, 7, 5); ruta(c, K, x - 2, y - 3, 5, 7); ruta(c, '#fff', x - 2, y - 2, 5, 5); ruta(c, '#C9D8F2', x - 1, y + 2, 4, 1); ruta(c, duell() ? SPELARE[tur].bas : '#EC6095', x, y, 2, 2); }
  function rita() {
    const c = plan.getContext('2d'); c.drawImage(gron, 0, 0); if (!h) return;
    if (h.sned) { const [x1, y1, x2, y2] = h.sned; for (let y = TAK; y < GOLV; y++) { const x = Math.round(x1 + (x2 - x1) * (y - y1) / (y2 - y1)), hoger = Golf.H - x; const a = h.spegel ? B - Golf.H : x; ruta(c, y % 8 ? '#A9713F' : '#8A5A33', a, y, hoger, 1); ruta(c, K, h.spegel ? B - x : x, y, 2, 1); } }
    if (h.skiva) skiva(c); else for (let i = 1; i < h.vag.length; i++) streck(c, h.vag[i - 1], h.vag[i], '#CDEFD6', 1, 3);
    const b = h.boll, ref = h.fran === 'upp' ? [b[0], b[1] - 70] : [b[0] + (h.skiva ? 100 : 74), b[1]]; streck(c, b, ref, '#FDD04E', 1, h.skiva ? 0 : 5); if (h.C) streck(c, b, h.C, '#FDD04E', 1, 5);
    if (h.skiva) { const s = h.spegel ? -1 : 1, x = X(ref[0]); for (let i = 0; i < 5; i++) ruta(c, '#FDD04E', x - s * i, b[1] - i, 1, 2 * i + 1); } else bage(c, { p: b, a: ref, b: h.vag[1], t: 'v' }, '#FDD04E', 24); h.marken.forEach(m => bage(c, m));
    const [kx, ky] = [Math.round(X(h.kopp[0])), Math.round(h.kopp[1])]; ruta(c, '#9FDDB0', kx - 5, ky - 3, 11, 7); ruta(c, K, kx - 4, ky - 2, 9, 5); ruta(c, K, kx - 3, ky - 3, 7, 7);
    spar.forEach(v => { for (let i = 1; i < v.length; i++) streck(c, v[i - 1], v[i], '#F6A6A0', 1, 2); }); ruta(c, '#F6F4EC', kx, ky - 24, 2, 25); ruta(c, K, kx + 2, ky - 24, 1, 25); ruta(c, '#E8443A', kx + 3, ky - 24, 11, 8); ruta(c, '#B52A22', kx + 3, ky - 18, 11, 2);
    if (rull) { let d = (performance.now() - rull.t) * .24, p = null; for (let i = 1; i < rull.vag.length; i++) { const [a, q] = [rull.vag[i - 1], rull.vag[i]], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (d <= L) { p = [a[0] + (q[0] - a[0]) * d / L, a[1] + (q[1] - a[1]) * d / L]; break; } d -= L; } if (p) { boll(c, [X(p[0]), p[1]]); bild = requestAnimationFrame(rita); return; } const f = rull.klar; if (!rull.i) boll(c, [X(rull.vag[rull.vag.length - 1][0]), rull.vag[rull.vag.length - 1][1]]); rull = null; f(); }
    else if (fas !== 'klar') boll(c, [X(b[0]), b[1]]);
  }

  const s = PX.sida({
    namn: 'Minigolfen', titel: 'MINI GOLFEN', under: 'Räkna ut vinkeln så att bollen studsar rakt i hålet.', minne: 'pm-golf',
    grupper: [
      { id: 'niva', namn: 'Välj bana', kol: 3, val: [['rak', 'Gradskivan', 'Läs av och slå'], ['studs', 'En studs', 'Mot en vägg'], ['tva', 'Två studsar', 'Runt hörnet'], ['sned', 'Sned vägg', 'Triangelns vinklar'], ['blandat', 'Blandat', 'Alla studsar']] },
      { id: 'mot', namn: 'Hur vill ni spela?', val: [['sjalv', 'Själv', 'Nio hål, slå ditt rekord'], ['kompis', 'Två spelare', 'Fem hål var'], ['klass', 'Hela klassen', 'Nio hål på tavlan']] }
    ],
    regler: v => [v.niva === 'rak' ? 'Läs av gradskivan och skriv vinkeln till hålet.' : 'Räkna ut vinkeln <b>v</b> med hjälp av vinklarna i bilden.', 'Bollen slås i precis den vinkel du skriver. Du ser direkt om det stämmer.', ...(v.niva === 'rak' ? [] : ['Bollen studsar alltid ut i samma vinkel mot väggen som den kom in.']), 'I hål på första försöket är ett slag. Du får två försök, sedan räknas hålet som tre slag.', v.mot === 'kompis' ? 'Ni spelar varannat hål. <b>Lägst antal slag</b> vinner.' : 'Så få slag som möjligt på nio hål!'],
    starta: v => { val = { ...v }; borjar = 0; s.visa('spel'); PX.passa(plan); nytt(); }, vy: (c, b, hh) => { const k = Math.max(1, Math.ceil(Math.max(b / B, hh / H) * 2) / 2); c.imageSmoothingEnabled = false; c.drawImage(gron, (b - B * k) / 2, (hh - H * k) / 2, B * k, H * k); }
  });
  addEventListener('resize', () => { if (!$('spel').hidden) PX.passa(plan); });
  $('avsluta').onclick = () => { cancelAnimationFrame(bild); rull = null; fas = ''; s.hem(); };
  function nytt() { summa = [0, 0]; nr = 0; nasta(); }
  function nasta() { if (nr >= antal()) return slut(); tur = duell() ? (borjar + nr) % 2 : 0; nr++; h = Golf.hal(val.niva); slag = 1; forsok = 0; spar = []; fas = 'svara'; visa(''); rita(); }
  const svart = t => t.replace(/\((180° − \d+°)\) \/ 2/, (_, a) => `<span class="pt-brak"><span>${a}</span><span>2</span></span>`);

  function visa(x) {
    $('spel').dataset.fas = fas; $('stall').innerHTML = duell() ? `${PX.stallning(val, summa, tur)}<p class="kvar">Hål ${Math.ceil(nr / 2)} av 5, lägst vinner</p>` : `<div class="ovanfor"><b>Hål ${nr} av ${antal()}</b><span>${summa[0]} slag</span></div>`; if (fas !== 'svara') { $('panel').innerHTML = x; return; }
    $('panel').innerHTML = `${x || `<p>${h.fraga}</p>`}<div id="svar"></div>`; PX.svar($('svar'), { mall: `<span>${h.skiva ? '' : 'v = '}<i data-falt="Vinkeln i grader"></i>°</span>`, knapp: 'Slå', klar: v => slaBoll(PX.varde(v[0])) });
  }
  function slaBoll(v) {
    fas = 'rullar'; visa('<h4>Bollen rullar …</h4>'); const r = Golf.sla(h, v); const klar = () => {
      if (r.i) { summa[tur] += slag; fas = 'klar'; rita(); klart(`<p class="utrop">${slag === 1 ? 'Hole in one!' : 'I hål!'}</p><p>${slag === 1 ? 'Ett slag' : `${slag} slag`}${v !== h.svar ? `. Exakt vinkel var ${h.svar}°.` : ''}</p><p class="hjalp">${svart(h.los)}</p>`); }
      else if (!forsok++) { slag++; spar.push(r.vag); fas = 'svara'; visa(`<p class="hjalp">${v}° blev fel. ${h.tips}</p>`); rita(); }
      else { summa[tur] += 3; fas = 'klar'; spar.push(r.vag); rita(); klart(`<p class="utrop">Tre slag</p><p class="hjalp">${svart(h.los)}</p><button class="lank" type="button" id="visaratt">Visa rätt slag</button>`); $('visaratt').onclick = () => { rull = null; cancelAnimationFrame(bild); spar = []; kor(Golf.sla(h, h.svar), () => {}); }; }
    }; kor(r, klar);
  }
  function kor(r, klar) { if (PX.lugnt.matches) { rull = null; klar(); return; } rull = { vag: r.vag, i: r.i, t: performance.now(), klar }; rita(); }
  function klart(x) { visa(`${x}<button class="knapp stor" type="button" id="vidare">${nr < antal() ? 'Nästa hål' : 'Se resultatet'}</button>`); $('vidare').onclick = () => { cancelAnimationFrame(bild); rull = null; nasta(); }; $('vidare').focus({ preventScroll: true }); }
  function slut() {
    fas = 'slut'; let x; if (duell()) { const v = summa[0] === summa[1] ? -1 : summa[0] < summa[1] ? 0 : 1; tur = v; x = `<p class="utrop">${PX.vann(val, v)}</p><p>${Math.min(...summa)} slag mot ${Math.max(...summa)}</p>`; }
    else { let R = {}; try { R = JSON.parse(localStorage.getItem(REK) || '{}'); } catch (e) { /* privat fönster */ } const g = R[val.niva], nyttR = !g || summa[0] < g; if (val.mot === 'sjalv' && nyttR) { R[val.niva] = summa[0]; try { localStorage.setItem(REK, JSON.stringify(R)); } catch (e) { /* privat fönster */ } } x = `<p class="utrop">${val.mot === 'sjalv' && nyttR ? 'Nytt rekord!' : 'Klart!'}</p><p>${summa[0]} slag på nio hål</p>${val.mot === 'sjalv' && !nyttR ? `<p>Ditt rekord är ${g} slag.</p>` : ''}`; }
    visa(`${x}<button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true });
  }
})();
