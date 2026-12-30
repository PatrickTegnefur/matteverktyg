/* Dragkampen: sidan. Reglerna finns i spel.js, figurerna lånas från Algebraloppet och utseendet ligger i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, tal } = PX, plan = $('plan'), B = 424, H = 196, MARK = 136;
  let val, p, fas = '', borjar = 0, valt = null, forsok = 0, sagt = '', tid = 0, visat = 0, markor = null, figurer = [], drar = 0;
  const dator = () => val.mot === 'dator' && p.tur === 1, par = t => t < 0 ? `(${tal(t)})` : tal(t), steg = () => p.mal === 20 ? 8 : 10, X = t => B / 2 + t * steg();

  const s = PX.sida({
    namn: 'Dragkampen', titel: 'DRAGKAMPEN', under: 'Räkna med negativa tal och dra repet till din sida av tallinjen.', minne: 'pm-drag',
    grupper: [
      { id: 'niva', namn: 'Välj nivå', val: [['plus', 'Addition', 'Talen −6 till 6, dra till 15 eller −15'], ['bada', 'Addition och subtraktion', 'Talen −9 till 9, dra till 20 eller −20']] },
      { id: 'mot', namn: 'Vem spelar du mot?', val: [['kompis', 'En kompis', 'På samma dator'], ['dator', 'Datorn', 'Öva på egen hand']] }
    ],
    regler: v => ['Repet börjar på 0. Den blå drar åt de negativa talen och den rosa åt de positiva.', 'Du har fyra kort. Välj ett som ska adderas' + (v.niva === 'bada' ? ' eller subtraheras. Tecknet är redan bestämt.' : ' till talet där repet är.'), 'Klicka på svaret på tallinjen. Vid två fel drar den andra repet i stället.', v.niva === 'bada' ? 'Du ser också ditt nästa tecken. Spara de kort som passar bäst då!' : 'Du får ett nytt kort varje gång. Bli av med dåliga kort när det kostar minst!', `Först till sitt mål vinner. Efter ${Drag.VARV} drag var vinner den som har repet på sin sida.`],
    starta: v => { val = { ...v }; borjar = 0; nytt(); }, vy: (c, b, h) => { PX.himmel(c, b, h); const y = Math.round(h * .55); kullar(c, b, y); PX.gras(c, 0, y, b, h - y); }
  });
  function nytt() { clearTimeout(tid); p = Drag.nytt(val.niva, borjar); visat = 0; sagt = ''; const a = Math.floor(Math.random() * Pixel.FIGURER.length); figurer = [a, (a + 1 + Math.floor(Math.random() * (Pixel.FIGURER.length - 1))) % Pixel.FIGURER.length].map(figur); s.visa('spel'); PX.passa(plan); tur(); }
  addEventListener('resize', () => { if (!$('spel').hidden) PX.passa(plan); });
  $('avsluta').onclick = () => { clearTimeout(tid); fas = ''; s.hem(); };

  /* ---------- Planen ---------- */
  /* Algebraloppets figurer är rutor i svg, tre enheter per pixel. Här blir de en liten bild som går att förstora. */
  function figur(nr, i) { const d = document.createElement('canvas'), c = d.getContext('2d'); d.width = d.height = 20; for (const m of Pixel.FIGURER[nr].rita(i).matchAll(/x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="3" fill="([^"]+)"/g)) ruta(c, m[4], +m[1] / 3 + 10, +m[2] / 3 + 20, +m[3] / 3, 1); return d; }
  function kullar(c, b, y) { for (let i = -20; i < b; i += 70) for (let j = 0; j < 22; j++) ruta(c, j < 2 ? '#8ED06F' : '#7CCB60', i + 34 - Math.sqrt(j) * 9 | 0, y - 22 + j, Math.sqrt(j) * 18 + 6 | 0, 1); }
  function flagga(c, x, y, f, h = 34) { ruta(c, K, x - 1, y - h, 4, h); ruta(c, '#F3E2B3', x, y - h + 1, 2, h - 1); ruta(c, K, x + 3, y - h, 16, 12); ruta(c, f.bas, x + 3, y - h + 1, 15, 10); ruta(c, f.ljus, x + 3, y - h + 1, 15, 2); }
  function rita() {
    const c = plan.getContext('2d'), [s0, s1] = PX.SPELARE; c.imageSmoothingEnabled = false; PX.himmel(c, B, MARK, 9); kullar(c, B, 84); PX.gras(c, 0, 82, B, H - 82);
    ruta(c, '#4FA243', 0, MARK - 8, B, 2); ruta(c, '#6E4526', B / 2 - 30, MARK - 14, 60, 18); ruta(c, '#8A5A33', B / 2 - 28, MARK - 12, 56, 14); ruta(c, '#A97245', B / 2 - 18, MARK - 8, 14, 2); ruta(c, '#A97245', B / 2 + 4, MARK - 5, 16, 2);
    flagga(c, X(-p.mal), MARK - 12, s0, 46); flagga(c, X(p.mal), MARK - 12, s1, 46);
    /* repet och figurerna följer läget */
    const x = X(visat), y = MARK - 24, ryck = drar ? Math.round(Math.sin(drar) * 2) : 0, l = 28; ruta(c, K, x - l - 10, y - 1, 2 * l + 20, 5); for (let i = x - l - 10; i < x + l + 10; i += 4) { ruta(c, '#E0B878', i, y, 3, 3); ruta(c, '#B9794A', i + 3, y, 1, 3); }
    ruta(c, K, x - 2, y - 9, 5, 22); ruta(c, '#FDD04E', x - 1, y - 8, 3, 20);
    c.drawImage(figurer[0], x - l - 34 + ryck, MARK - 46, 40, 40); c.save(); c.translate(x + l + 34 + ryck, MARK - 46); c.scale(-1, 1); c.drawImage(figurer[1], 0, 0, 40, 40); c.restore();
    /* tallinjen */
    const ty = 164; ruta(c, K, 8, ty - 2, B - 16, 5); ruta(c, '#fff', 9, ty - 1, B - 18, 3); [0, 1, 2, 3].forEach(i => { ruta(c, K, B - 9 + i, ty - 4 + i, 1, 9 - 2 * i); ruta(c, K, 8 - i, ty - 4 + i, 1, 9 - 2 * i); });
    for (let t = -p.mal; t <= p.mal; t++) { const fem = t % 5 === 0, h = fem ? 8 : 4; ruta(c, K, X(t) - 1, ty - h - 1, 3, 2 * h + 3); ruta(c, '#fff', X(t), ty - h, 1, 2 * h + 1); if (fem) PX.skylt(c, tal(t), X(t), ty + 13, t === 0 ? '#FDD04E' : '#fff'); }
    const pil = (t, f) => { for (let i = 0; i < 8; i++) ruta(c, K, X(t) - 7 + i, ty - 20 + i, 15 - 2 * i, 2); for (let i = 0; i < 6; i++) ruta(c, f, X(t) - 5 + i, ty - 19 + i, 11 - 2 * i, 1); };
    if (markor !== null) pil(markor, '#fff'); pil(visat, '#FDD04E');
  }
  function flytta(till, klart) {
    if (PX.lugnt.matches || till === visat) { visat = till; rita(); klart(); return; } const fran = visat, t0 = performance.now(), langd = 500 + Math.abs(till - fran) * 60;
    const bild = t => { const d = Math.min(1, Math.max(0, (t - t0) / langd)); drar = d * 30; visat = fran + (till - fran) * (d * d * (3 - 2 * d)); visat = Math.round(visat * steg()) / steg(); if (d < 1) { rita(); requestAnimationFrame(bild); } else { visat = till; drar = 0; rita(); klart(); } }; requestAnimationFrame(bild);
  }

  /* ---------- Turen ---------- */
  function visa(h) {
    $('spel').dataset.fas = fas; $('stall').innerHTML = `<div class="stallning">${[0, 1].map(i => `<div class="${(p.vinnare === null ? p.tur : p.vinnare) === i ? 'tur' : ''}"><span>${PX.namn(val, i)}</span><b>${i ? 'till ' + p.mal : 'till −' + p.mal}</b></div>`).join('')}</div>`;
    $('panel').innerHTML = (sagt || '') + h; rita();
  }
  const hand = (av, dolj) => `<div class="hand">${p.hander[p.tur].map((t, i) => `<button type="button" data-kort="${i}"${av ? ' disabled' : ''} class="${valt === i ? 'valt' : ''}">${dolj && valt !== i ? '?' : tal(t)}</button>`).join('')}</div>`;
  const uttryck = x => `<p class="uttryck"><span>${tal(p.lage)}</span><span class="tecken">${p.ko[p.tur][0]}</span>${x}</p>`;
  function tur() {
    valt = null; forsok = 0; markor = null; clearTimeout(tid);
    if (p.vinnare !== null) { fas = 'slut'; visa(`<p class="utrop">${PX.vann(val, p.vinnare)}</p><p>${Math.abs(p.lage) >= p.mal ? 'Repet nådde målet' : 'Dragen är slut och repet är på ' + tal(p.lage)}${Math.abs(p.lage) >= p.mal ? ` efter ${p.drag} drag.` : '.'}</p><button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true }); return; }
    fas = 'valj'; const d = dator(), kvar = 2 * Drag.VARV - p.drag;
    visa(`<h4>${d ? 'Datorns tur' : val.mot === 'dator' ? 'Din tur, välj ett kort' : PX.namn(val, p.tur) + ', välj ett kort'}</h4>${uttryck('<span class="lucka"></span>')}${hand(d, d)}${p.tecken.length > 1 && !d ? `<p class="nasta">Nästa gång får du tecknet <b>${p.ko[p.tur][1]}</b></p>` : ''}<p class="nasta">Du drar åt ${p.tur ? 'höger, mot ' + p.mal : 'vänster, mot −' + p.mal}. ${kvar <= 6 ? `Bara ${kvar} drag kvar!` : ''}</p>`.replace(d ? /<p class="nasta">Du drar.*$/ : /$^/, ''));
    if (d) tid = setTimeout(() => { valt = Drag.datorns(p); const v = p.hander[1][valt], till = Drag.rakna(p.lage, p.ko[1][0], v), rad = `${tal(p.lage)} ${p.ko[1][0]} ${par(v)} = ${tal(till)}`; visa(`<h4>Datorns tur</h4>${uttryck(`<span>${par(v)}</span>`)}${hand(true, true)}`); tid = setTimeout(() => { const r = Drag.spela(p, valt); sagt = `<p class="hjalp">Datorn räknade ${rad}</p>`; fas = 'drar'; flytta(r.till, tur); }, 1100); }, 1000);
  }
  $('panel').onclick = e => { const k = e.target.closest('[data-kort]'); if (!k || !['valj', 'svar'].includes(fas) || dator() || forsok) return; valt = Number(k.dataset.kort); sagt = ''; fas = 'svar'; markor = null; fraga(); plan.focus({ preventScroll: true }); };
  const forbi = '<p class="nasta">Hamnar svaret förbi målet klickar du på målet.</p>';
  function fraga() { visa(`<h4>Klicka på svaret på tallinjen</h4>${uttryck(`<span>${par(p.hander[p.tur][valt])}</span>`)}${hand(!!forsok)}${forbi}`); }
  function svara(t) {
    const i = p.tur, v = p.hander[i][valt], te = p.ko[i][0], sant = Drag.rakna(p.lage, te, v), mal = Math.max(-p.mal, Math.min(p.mal, sant)), rad = `${tal(p.lage)} ${te} ${par(v)} = ${tal(sant)}`; markor = null;
    if (t === mal) { sagt = `<p class="hjalp">Rätt! ${rad}</p>`; const r = Drag.spela(p, valt); fas = 'drar'; $('spel').dataset.fas = fas; flytta(r.till, tur); return; }
    if (!forsok++) { sagt = `<p class="hjalp">Du klickade på ${tal(t)}. ${v < 0 ? (te === '−' ? `Att subtrahera ${tal(v)} är samma sak som att addera ${-v}.` : `Att addera ${tal(v)} är samma sak som att subtrahera ${-v}.`) : te === '−' ? 'När du subtraherar ett positivt tal går du åt vänster.' : 'När du adderar ett positivt tal går du åt höger.'} Försök en gång till.</p>`; fraga(); return; }
    const r = Drag.spela(p, valt, false), n = Math.abs(r.till - r.fran); sagt = `<p class="hjalp">${rad}. Fel två gånger, så ${val.mot === 'dator' ? 'datorn' : `spelare ${2 - i}`} drar repet ${n} steg.</p>`; fas = 'drar'; $('spel').dataset.fas = fas; flytta(r.till, tur);
  }
  const punkt = e => { const [a, b] = PX.iCanvas(plan, e); return b < 60 ? null : Math.max(-p.mal, Math.min(p.mal, Math.round((a - B / 2) / steg()))); };
  plan.onpointermove = e => { if (fas === 'svar') { markor = punkt(e); rita(); } }; plan.onpointerleave = () => { if (fas === 'svar') { markor = null; rita(); } };
  plan.onclick = e => { if (fas !== 'svar') return; const t = punkt(e); if (t !== null) svara(t); };
  plan.onkeydown = e => { if (fas !== 'svar') return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { markor = markor === null ? 0 : Math.max(-p.mal, Math.min(p.mal, markor + (e.key === 'ArrowLeft' ? -1 : 1))); rita(); } else if ((e.key === ' ' || e.key === 'Enter') && markor !== null) svara(markor); else return; e.preventDefault(); };
})();
