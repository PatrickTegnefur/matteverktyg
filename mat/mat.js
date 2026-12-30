/* Matvagnen: sidan. Reglerna finns i spel.js, figurerna i ../algebraloppet/pixel.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, skylt, text, SPELARE } = PX, plan = $('plan'), B = 424, H = 224, REK = 'pm-mat-rekord', { DAGAR, PORTIONER, VADER, PNAMN, BOT } = Mat;
  let val, fas = '', dag, dagNr, borjar = 0, kassa, planer = [null, null], v = [null, null], res = null, senast = [null, null], ko = [], i = 0, q = null, fel = 0, tid = 0, oppnad = 0, bild = 0;
  const duell = () => val.mot !== 'sjalv', dator = () => val.mot === 'dator' && i === 1, sen = (f, ms) => { clearTimeout(tid); tid = setTimeout(f, ms); }, kr = t => `${t < 0 ? '−' : ''}${String(Math.abs(t)).replace(/\B(?=(\d{3})+$)/g, '\u00A0')}\u00A0kr`;

  /* ---------- Torget ---------- */
  const figurer = {}; function figur(c, nr, sp, x, y) { const n = nr + '-' + sp; if (!figurer[n]) { const d = figurer[n] = document.createElement('canvas'), g = d.getContext('2d'); d.width = 20; d.height = 22; for (const m of Pixel.FIGURER[nr].rita(sp).matchAll(/x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="3" fill="([^"]+)"/g)) ruta(g, m[4], +m[1] / 3 + 10, +m[2] / 3 + 21, +m[3] / 3, 1); } c.drawImage(figurer[n], x - 10, y - 21); }
  const torg = {}; for (const [n, him, ljus] of [['sol', '#8CCBF2', '#C9E9FA'], ['moln', '#A9B9CC', '#C5D0DD'], ['regn', '#6B7C96', '#8393AA']]) {
    const d = torg[n] = document.createElement('canvas'); d.width = B; d.height = H; const c = d.getContext('2d'), r = PX.fast(41); ruta(c, him, 0, 0, B, 130); ruta(c, ljus, 0, 74, B, 56);
    if (n === 'sol') { ruta(c, '#FDD04E', 198, 10, 24, 24); ruta(c, '#FDD04E', 202, 6, 16, 32); ruta(c, '#FDD04E', 194, 14, 32, 16); ruta(c, '#FFF3B8', 203, 14, 8, 8); } for (let k = 0; k < (n === 'sol' ? 2 : 6); k++) { const x = (k * 83 + 20) % 400, y = 8 + k * 17 % 26, f = n === 'regn' ? '#4E5C73' : '#fff'; ruta(c, f, x, y + 5, 46, 8); ruta(c, f, x + 9, y, 22, 8); }
    for (let x = 0, k = 0; x < B; k++) { const b = 30 + r() * 26 | 0, h = 40 + r() * 34 | 0, f = ['#C97B5A', '#D9A066', '#B8687A', '#7D8FB3', '#8FAE7D'][k % 5]; ruta(c, K, x, 129 - h, b + 1, h); ruta(c, f, x + 1, 130 - h, b - 1, h); for (let y = 136 - h; y < 122; y += 12) for (let z = x + 5; z < x + b - 6; z += 10) ruta(c, n === 'regn' ? '#FFE38A' : '#DDF1FC', z, y, 5, 6); x += b; }
    ruta(c, K, 0, 129, B, 1); ruta(c, n === 'regn' ? '#8C8799' : '#C9BFA8', 0, 130, B, 94); for (let y = 130; y < H; y += 9) for (let x = (y % 2) * -12; x < B; x += 24) ruta(c, n === 'regn' ? '#7D788B' : '#B8AD94', x + (y * 7 % 24), y, 1, 9), ruta(c, n === 'regn' ? '#7D788B' : '#B8AD94', x, y, 24, 1);
  }
  const VX = [18, 240], siffran = document.createElement('canvas'); siffran.width = 30; siffran.height = 12;
  function vagn(c, k, t) {
    const x = VX[k], y = 88, f = SPELARE[k], p = planer[k], a = p ? p.ratt.farg : '#F6F4EC'; ruta(c, 'rgba(20,12,60,.3)', x + 2, y + 92, 166, 7); ruta(c, K, x - 1, y - 1, 140, 86); ruta(c, f.bas, x, y, 138, 84); ruta(c, f.ljus, x, y, 138, 3); ruta(c, f.mork, x, y + 66, 138, 18);
    ruta(c, K, x + 138, y + 25, 28, 60); ruta(c, f.bas, x + 138, y + 26, 27, 58); ruta(c, f.mork, x + 138, y + 66, 27, 18); ruta(c, K, x + 144, y + 32, 18, 20); ruta(c, '#DDF1FC', x + 145, y + 33, 16, 18); ruta(c, '#fff', x + 147, y + 35, 3, 10); ruta(c, '#FDD04E', x + 160, y + 70, 5, 6);
    [[24], [112], [146]].slice(0, 3).forEach(([z], n) => { if (n === 1) return; ruta(c, K, x + z - 1, y + 74, 24, 24); ruta(c, K, x + z - 3, y + 78, 28, 16); ruta(c, '#5A5376', x + z + 3, y + 79, 16, 14); ruta(c, '#C9C6D6', x + z + 8, y + 83, 6, 6); });
    ruta(c, K, x + 16, y + 26, 100, 36); ruta(c, '#4A2F2A', x + 18, y + 28, 96, 32); ruta(c, '#FFE9A8', x + 18, y + 28, 96, 6); ruta(c, K, x + 12, y + 59, 108, 6); ruta(c, '#D9A066', x + 13, y + 60, 106, 4); for (let z = 0; z < 9; z++) { ruta(c, z % 2 ? '#fff' : f.mork, x + 12 + z * 12, y + 16, 12, 12); ruta(c, z % 2 ? '#fff' : f.mork, x + 14 + z * 12, y + 28, 8, 2); } ruta(c, K, x + 12, y + 15, 108, 1); figur(c, k ? 4 : 1, k, x + 40, y + 59);
    for (let z = 0; z < 3; z++) { ruta(c, K, x + 66 + z * 15, y + 53, 11, 6); ruta(c, '#fff', x + 67 + z * 15, y + 56, 9, 2); ruta(c, a, x + 68 + z * 15, y + 52, 7, 4); }
    const pr = v[k] && v[k].pris; ruta(c, K, x + 20, y - 17, 96, 20); ruta(c, '#F6F4EC', x + 22, y - 15, 92, 16); const s = pr ? String(pr) : p ? p.ratt.namn.toUpperCase() : ''; if (s) { const b = s.length * 6 - 1; text(c, s, Math.round(x + 68 - b / 2) - (pr ? 6 : 0), y - 10, K); if (pr) { const z = Math.round(x + 68 + b / 2); [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 4], [2, 3], [3, 2], [2, 5], [3, 6], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6], [7, 3], [8, 2]].forEach(([m, n]) => ruta(c, K, z - 2 + m, y - 10 + n, 1, 1)); } }
    if (res) { const d = Math.min(1, PX.lugnt.matches ? 1 : (t - oppnad) / 2600), R = res[k], n = Math.round(R.salda * d); for (let z = 0; z < ko[k]; z++) { const kom = Math.min(1, Math.max(0, d * 1.6 - z * .06)), X = x + 8 + z * 17, start = k ? B + 20 + z * 17 : -30 - z * 17; if (kom > 0) figur(c, (z * 5 + k + dagNr) % 6, (z + k) % 2, Math.round(start + (X - start) * kom), 214 - (kom < 1 && (t / 90 | 0) % 2 ? 2 : 0)); } const g = siffran.getContext('2d'); g.clearRect(0, 0, 30, 12); skylt(g, String(n), 15, 2, '#FDD04E'); c.drawImage(siffran, x + 38, y - 42, 60, 24); }
    if (fas !== 'oppen' && fas !== 'klar' && fas !== 'slut' && duell() && i === k) for (let j = 0; j < 5; j++) { ruta(c, K, x + 62 + j, y - 30 + j, 13 - 2 * j, 2); if (j < 4) ruta(c, '#FDD04E', x + 64 + j, y - 30 + j, 9 - 2 * j, 1); }
  }
  function rita() {
    bild = 0; if (!fas || $('spel').hidden) return; const c = plan.getContext('2d'), t = performance.now(); c.imageSmoothingEnabled = false; c.drawImage(torg[dag.vader], 0, 0); if (dag.vader === 'regn') { const r = PX.fast(9); for (let k = 0; k < 90; k++) { const x = r() * B | 0, y = (r() * H + (PX.lugnt.matches ? 0 : t / 5)) % H | 0; ruta(c, '#C9D8F2', x, y, 1, 5); } }
    if (!duell()) { ruta(c, K, 330, 120, 10, 62); ruta(c, '#8A5A33', 332, 120, 6, 60); [[306, 84, 58, 30], [314, 66, 42, 30], [298, 100, 74, 26]].forEach(([x, y, b, h]) => { ruta(c, K, x - 1, y - 1, b + 2, h + 2); }); [[306, 84, 58, 30], [314, 66, 42, 30], [298, 100, 74, 26]].forEach(([x, y, b, h]) => { ruta(c, '#4FA243', x, y, b, h); ruta(c, '#7CCB60', x + 6, y + 4, 12, 3); }); }
    for (const k of duell() ? [0, 1] : [0]) vagn(c, k, t); if (!PX.lugnt.matches) bild = requestAnimationFrame(rita);
  }

  const s = PX.sida({
    namn: 'Matvagnen', titel: 'MAT VAGNEN', under: 'Laga lagom mycket mat, räkna rätt och tjäna mest pengar.', minne: 'pm-mat',
    grupper: [
      { id: 'niva', namn: 'Välj nivå', val: [['latt', 'Lätt', '50, 75 och 100 %, samma enhet'], ['enhet', 'Enheter', 'Byt till kilo och liter'], ['svar', 'Svår', 'Knepiga recept och procent']] },
      { id: 'mot', namn: 'Vem spelar du mot?', val: [['kompis', 'En kompis', 'På samma dator'], ['dator', 'Datorn', 'Öva på egen hand'], ['sjalv', 'Själv', 'Eller hela klassen ihop']] }
    ],
    regler: v2 => ['Titta på vädret. Gissa hur många gäster som kommer och välj hur många portioner du lagar.', 'Räkna om receptet så att det räcker till alla portioner.', 'Välj pålägg och räkna ut priset. Billig mat lockar fler, dyr mat ger mer per portion.', 'Sedan öppnar luckan. Mat som blir över är bortkastade pengar.', v2.mot === 'sjalv' ? `Hur mycket hinner du tjäna på ${DAGAR} dagar?` : `Den som har tjänat mest efter ${DAGAR} dagar vinner.`],
    starta: x => { val = { ...x }; borjar = 0; s.visa('spel'); PX.passa(plan); nytt(); }, vy: (c, b, h) => { const k = Math.max(1, Math.ceil(Math.max(b / B, h / H) * 2) / 2); c.imageSmoothingEnabled = false; c.drawImage(torg.sol, (b - B * k) / 2, h - H * k, B * k, H * k); }
  });
  addEventListener('resize', () => { if (!$('spel').hidden) PX.passa(plan); });
  $('avsluta').onclick = () => { clearTimeout(tid); fas = ''; $('ovanpa').innerHTML = ''; s.hem(); };
  function nytt() { clearTimeout(tid); kassa = [0, 0]; dagNr = 0; senast = [null, null]; nyDag(); }
  function nyDag() { if (dagNr >= DAGAR) return slut(); dagNr++; dag = Mat.nyDag(); res = null; v = [null, null]; planer = [0, 1].map(k => Mat.nyRatt(val.niva, senast[k])); senast = planer.map(p => p.ratt.namn); i = duell() ? (borjar + dagNr - 1) % 2 : 0; portion(); }

  function visa(h, kort = '') {
    $('spel').dataset.fas = fas; const S = duell() ? `<div class="stallning">${[0, 1].map(k => `<div class="${(fas === 'slut' ? kassa[k] >= kassa[1 - k] : fas === 'oppen' || fas === 'klar' || i === k) ? 'tur' : ''}"><span>${PX.namn(val, k)}</span><b>${kr(kassa[k])}</b></div>`).join('')}</div>` : `<div class="ovanfor"><b>${kr(kassa[0])}</b></div>`;
    $('stall').innerHTML = `${S}<p class="kvar">Dag ${dagNr} av ${DAGAR}. ${VADER[dag.vader].namn}, ${VADER[dag.vader].fran} till ${VADER[dag.vader].till} gäster</p>`; $('panel').innerHTML = h; $('ovanpa').innerHTML = kort; $('ovanpa').className = 'ovanpa' + (duell() && i ? ' vanster' : ''); if (!bild) rita();
  }
  const vem = () => val.mot === 'kompis' ? `${PX.namn(val, i)}, ` : '', stor = t => t[0].toUpperCase() + t.slice(1);

  /* ---------- Planera dagen ---------- */
  function portion() {
    if (dator()) return datorn(); fas = 'portion'; fel = 0; v[i] = { bot: 0 }; const p = planer[i];
    visa(`<h4>${stor(`${vem()}hur många portioner ${p.ratt.namn.toLowerCase()} lagar du?`)}</h4><div class="valen">${PORTIONER.map(n => `<button type="button" data-p="${n}"><b>${n}</b><span>kostar ${kr(n * p.kost)}</span></button>`).join('')}</div>`);
  }
  $('panel').addEventListener('click', e => { const k = e.target.closest('[data-p], [data-pa]'); if (!k) return; if (k.dataset.p && fas === 'portion') { v[i].portioner = Number(k.dataset.p); q = Mat.recept(planer[i], v[i].portioner); fel = 0; recept(''); } else if (k.dataset.pa && fas === 'palagg') { v[i].pa = Number(k.dataset.pa); q = Mat.pris(planer[i], v[i].pa); fel = 0; pris(''); } });
  const papper = () => `<div class="papper"><b>${planer[i].ratt.namn}</b><p>Receptet räcker till ${q.bas} portioner</p><ul>${q.varor.map(([n, m, e], k) => `<li${k === q.i ? ' class="den"' : ''}><span>${n}</span><span>${Mat.tal(m)} ${e}</span></li>`).join('')}</ul></div>`;
  function recept(h) {
    fas = 'recept'; visa(`${h}<p>Du lagar <b>${q.portioner}</b> portioner. Hur många ${{ g: 'gram ', kg: 'kilo ', dl: 'deciliter ', liter: 'liter ', st: '' }[q.enhet]}<b>${q.vara}</b> behöver du?</p><div id="svar"></div>`, papper());
    PX.svar($('svar'), { mall: `<span><i data-falt="Mängd"></i> ${q.enhet}</span>`, komma: true, klar: x => { const t = PX.varde(x[0]); if (Math.abs(t - q.svar) < 1e-6) palagg('<p class="hjalp">Rätt!</p>'); else if (!fel++) recept(`<p class="hjalp">Inte ${x[0]} ${q.enhet}. Hur många gånger ska du ta receptet?${q.los.split('=').length > 2 || q.enhet === 'kg' || q.enhet === 'liter' ? ` Svara i ${q.enhet}.` : ''}</p>`); else { v[i].bot += BOT; fas = 'miss'; visa(`<p class="utrop">Du handlade fel</p><p class="hjalp">${brak(q.los)}</p><p>Du får åka till affären igen. Det kostar ${BOT} kr.</p><button class="knapp stor" type="button" id="vidare">Vidare</button>`, papper()); $('vidare').onclick = () => palagg(''); $('vidare').focus({ preventScroll: true }); } } });
  }
  const brak = t => t.replace(/([\d,\u00A0]+ \w+) \/ (\d+)/, (_, a, b) => `<span class="pt-brak"><span>${a}</span><span>${b}</span></span>`);
  function palagg(h) { fas = 'palagg'; const p = planer[i], N = Mat.NIVAER[val.niva].pa; visa(`${h}<h4>En portion kostar ${p.kost} kr att laga. Hur mycket lägger du på?</h4><div class="valen">${N.map((n, k) => `<button type="button" data-pa="${k}"><b>${n} %</b><span>${PNAMN[k]}<br>${['lockar fler', 'som vanligt', 'färre köper'][k]}</span></button>`).join('')}</div>`); }
  function pris(h) {
    fas = 'pris'; const p = planer[i]; visa(`${h}<p>En portion kostar ${p.kost} kr att laga. Lägg på <b>${q.p} %</b>. Vad ska det stå på skylten?</p><div id="svar"></div>`);
    PX.svar($('svar'), { mall: '<span><i data-falt="Pris"></i> kr</span>', komma: true, klar: x => { const t = PX.varde(x[0]); if (Math.abs(t - q.svar) < 1e-6) { v[i].pris = q.svar; klarPlan(); } else if (!fel++) pris(`<p class="hjalp">Inte ${x[0]} kr. Räkna först ut ${q.p} % av ${p.kost} kr${Math.abs(t - q.svar + p.kost) < 1e-6 ? '. Det har du gjort! Vad blir priset då?' : '.'}</p>`); else { const lag = Mat.pris(p, 0); v[i].pris = Math.min(lag.svar, q.svar); fas = 'miss'; const billigast = v[i].pa === 0; if (billigast) v[i].bot += BOT / 2; visa(`<p class="utrop">Fel på skylten</p><p class="hjalp">${q.los}</p><p>${billigast ? `En ny skylt kostar ${BOT / 2} kr.` : `Du får sälja för ${lag.svar} kr i dag.`}</p><button class="knapp stor" type="button" id="vidare">Vidare</button>`); $('vidare').onclick = klarPlan; $('vidare').focus({ preventScroll: true }); } } });
  }
  function datorn() { fas = 'dator'; const d = Mat.datorns(dag, planer[i]); visa('<h4>Datorn planerar sin dag …</h4>'); sen(() => { v[i] = d; visa(`<h4>Datorn lagar ${d.portioner} portioner ${planer[i].ratt.namn.toLowerCase()}</h4><p>Priset blir ${d.pris} kr.${d.ratt[0] ? '' : ` Den räknade fel på receptet och får betala ${BOT} kr extra.`}</p>`); sen(klarPlan, 1900); }, 900); }
  function klarPlan() { if (duell() && !v[1 - i]) { i = 1 - i; return portion(); } oppna(); }

  /* ---------- Luckan öppnas ---------- */
  function oppna() {
    fas = 'oppen'; res = v.map((x, k) => x && Mat.salj(dag, planer[k], x)); ko = res.map(r => r ? Math.min(9, Math.max(2, Math.round(r.vill / 10))) : 0); oppnad = performance.now(); visa(`<p class="utrop">Luckan öppnas!</p><p>Vädret lockar ${dag.gaster} gäster. Priset avgör hur många som köper hos ${duell() ? 'er' : 'dig'}.</p>`); sen(kvitto, PX.lugnt.matches ? 0 : 2900);
  }
  function kvitto() {
    fas = 'klar'; res.forEach((r, k) => { if (r) kassa[k] += r.vinst; });
    visa(`${duell() ? '' : `<p class="kom">${res[0].vill} gäster ville köpa.</p>`}${res.map((r, k) => r ? `<div class="kvitto s${k}">${duell() ? `<b>${PX.namn(val, k)}, ${r.vill} gäster</b>` : ''}<p>${r.salda} sålda · ${v[k].pris} kr = ${kr(r.inkomst)}</p><p>${v[k].portioner} lagade · ${planer[k].kost} kr = ${kr(r.utgift)}</p>${r.bot ? `<p>Extra kostnad: ${kr(r.bot)}</p>` : ''}<p class="vinst">${r.vinst < 0 ? 'Förlust' : 'Vinst'}: ${kr(Math.abs(r.vinst))}</p>${!duell() ? `<p class="kom">${r.vill > r.salda ? `${r.vill - r.salda} gäster blev utan mat.` : v[k].portioner > r.salda ? `${v[k].portioner - r.salda} portioner blev över.` : 'Precis lagom!'}</p>` : ''}</div>` : '').join('')}<button class="knapp stor" type="button" id="vidare">${dagNr < DAGAR ? 'Nästa dag' : 'Se resultatet'}</button>`); $('vidare').onclick = nyDag; $('vidare').focus({ preventScroll: true });
  }
  function slut() {
    fas = 'slut'; let h; if (duell()) { const w = kassa[0] === kassa[1] ? -1 : kassa[0] > kassa[1] ? 0 : 1; h = `<p class="utrop">${PX.vann(val, w)}</p><p>${kr(Math.max(...kassa))} mot ${kr(Math.min(...kassa))}</p>`; }
    else { let R = {}; try { R = JSON.parse(localStorage.getItem(REK) || '{}'); } catch (e) { /* privat fönster */ } const g = R[val.niva], ny = g === undefined || kassa[0] > g; if (ny) { R[val.niva] = kassa[0]; try { localStorage.setItem(REK, JSON.stringify(R)); } catch (e) { /* privat fönster */ } } h = `<p class="utrop">${ny ? 'Nytt rekord!' : 'Stängt för i år'}</p><p>Du ${kassa[0] < 0 ? 'förlorade' : 'tjänade'} ${kr(Math.abs(kassa[0]))}.</p>${ny ? '' : `<p>Ditt rekord är ${kr(g)}.</p>`}`; }
    visa(`${h}<button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true });
  }
})();
