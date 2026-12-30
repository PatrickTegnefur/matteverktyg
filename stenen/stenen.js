/* Sista stenen: sidan. Reglerna finns i spel.js, figurerna i ../algebraloppet/pixel.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const siffran = document.createElement('canvas'); siffran.width = 40; siffran.height = 14;
  const { $, K, ruta } = PX, plan = $('plan'), B = 424, H = 224;
  let val, p, fas = '', tid = 0, borjar = 0, peka = 0, segrar = [0, 0], bort = null, markta = new Set(), q = null, n0 = 0;
  const dator = () => val.mot !== 'kompis' && p.tur === 1, namn = i => val.mot === 'mastare' && i ? 'Mästaren' : PX.namn(val, i), sen = (f, ms) => { clearTimeout(tid); tid = setTimeout(f, ms); };

  /* ---------- Stranden ---------- */
  const stranden = document.createElement('canvas'); stranden.width = B; stranden.height = H;
  (() => {
    const c = stranden.getContext('2d'), r = PX.fast(17); ruta(c, '#8CCBF2', 0, 0, B, 40); ruta(c, '#C9E9FA', 0, 26, B, 14); [[40, 8], [170, 14], [320, 6]].forEach(([x, y]) => { ruta(c, '#fff', x, y + 4, 34, 6); ruta(c, '#fff', x + 7, y, 16, 5); }); ruta(c, '#2C77BE', 0, 40, B, 26); for (let i = 0; i < 40; i++) ruta(c, i % 3 ? '#4C95D8' : '#BFE3F7', r() * B | 0, 43 + r() * 20 | 0, 6 + r() * 12 | 0, 1);
    for (let x = 0; x < B; x++) { const y = 64 + Math.round(Math.sin(x / 19) * 2 + Math.sin(x / 7)); ruta(c, '#fff', x, y, 1, 3); ruta(c, '#E3C88E', x, y + 3, 1, 5); ruta(c, '#F0DFA8', x, y + 8, 1, H); }
    for (let i = 0; i < 260; i++) ruta(c, r() < .5 ? '#E3C88E' : '#FAEFC9', r() * B | 0, 76 + r() * 146 | 0, 2, 1); ruta(c, K, 340, 44, 40, 2); ruta(c, '#8A5A33', 344, 46, 32, 5); ruta(c, K, 359, 18, 2, 27); ruta(c, '#F6F4EC', 361, 20, 14, 18); ruta(c, '#E8443A', 361, 26, 14, 4);
  })();
  function sten(c, x, y, i, sort) {
    const r = PX.fast(i * 97 + 5), b = 11 + (r() * 3 | 0), h = 7 + (r() * 2 | 0), [f, l, m] = sort === 'sist' ? (p.vinner ? ['#FDD04E', '#FFF3B8', '#C98A1E'] : ['#5A3F94', '#9A7CD8', '#2D1E58']) : [['#8E8BA3', '#B9B6CB', '#6A677F'], ['#A58F7A', '#CDB9A2', '#7D6A57'], ['#7F9AA8', '#AFC5D0', '#5D7683']][r() * 3 | 0];
    ruta(c, 'rgba(80,50,20,.25)', x - b, y + h - 1, 2 * b + 2, 3); for (let j = -h; j <= h; j++) { const w = Math.round(b * Math.sqrt(1 - (j / (h + .6)) ** 2)); ruta(c, K, x - w - 1, y + j, 2 * w + 3, 1); if (Math.abs(j) < h) ruta(c, j > h - 4 ? m : f, x - w + 1, y + j, 2 * w - 1, 1); } ruta(c, K, x - b + 4, y - h, 2 * b - 7, 1); ruta(c, l, x - b + 5, y - h + 2, b - 3, 2);
    if (sort === 'sist' && !p.vinner) { ruta(c, '#fff', x - 4, y - 2, 3, 3); ruta(c, '#fff', x + 2, y - 2, 3, 3); ruta(c, '#fff', x - 3, y + 3, 7, 1); } if (sort === 'sist' && p.vinner) { ruta(c, '#fff', x + 3, y - 4, 1, 5); ruta(c, '#fff', x + 1, y - 2, 5, 1); }
  }
  function figur(c, nr, i, x, y, vand) { const d = document.createElement('canvas'), g = d.getContext('2d'); d.width = 20; d.height = 22; for (const m of Pixel.FIGURER[nr].rita(i).matchAll(/x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="3" fill="([^"]+)"/g)) ruta(g, m[4], +m[1] / 3 + 10, +m[2] / 3 + 21, +m[3] / 3, 1); c.imageSmoothingEnabled = false; ruta(c, 'rgba(80,50,20,.25)', x - 15, y - 3, 30, 4); c.save(); c.translate(x, y - 44); if (vand) c.scale(-1, 1); c.drawImage(d, -20, 0, 40, 44); c.restore(); }
  /* Sista stenen ligger längst fram till vänster. Stenarna tas från slutet. */
  const plats = i => [92 + (i % 8) * 34 + (Math.floor(i / 8) % 2) * 6, 206 - Math.floor(i / 8) * 26];
  function rita() {
    const c = plan.getContext('2d'), t = performance.now(); c.drawImage(stranden, 0, 0); if (!p) return;
    const hopp = i => p.vinnare === i && !PX.lugnt.matches ? Math.abs(Math.sin(t / 150)) * 8 | 0 : 0; figur(c, 1, 0, 40, 176 - hopp(0)); figur(c, 4, 1, 388, 176 - hopp(1), true);
    if (p.vinnare === null && fas !== 'fraga') { const x = p.tur ? 388 : 40; for (let j = 0; j < 5; j++) { ruta(c, K, x - 6 + j, 118 + j, 13 - 2 * j, 2); if (j < 4) ruta(c, '#FDD04E', x - 4 + j, 118 + j, 9 - 2 * j, 1); } }
    for (let i = fas === 'fraga' ? -1 : p.kvar - 1; i >= 0; i--) { const [x, y] = plats(i), tas = peka && i >= p.kvar - peka; sten(c, x, y - (tas ? 5 : 0), i, i ? '' : 'sist'); if (tas) { ruta(c, '#fff', x - 1, y - 18, 3, 3); } }
    if (bort) { const d = Math.min(1, (t - bort.t) / 420); for (let k = 0; k < bort.n; k++) { const [x, y] = plats(p.kvar + k), X = bort.vem ? 388 : 40; sten(c, Math.round(x + (X - x) * d), Math.round(y + (150 - y) * d - Math.sin(d * Math.PI) * 30), p.kvar + k, p.kvar + k ? '' : 'sist'); } if (d < 1) requestAnimationFrame(rita); else bort = null; }
    const g = siffran.getContext('2d'); g.clearRect(0, 0, 40, 14); PX.skylt(g, String(fas === 'fraga' ? q.antal : p.kvar), 20, 3, '#FFFFFF'); c.imageSmoothingEnabled = false; c.drawImage(siffran, 212 - 80, 76, 160, 56);
  }
  function liv() { if ($('spel').hidden || fas !== 'slut') return; rita(); if (!PX.lugnt.matches) requestAnimationFrame(liv); }

  const s = PX.sida({
    namn: 'Sista stenen', titel: 'SISTA STENEN', under: 'Turas om att ta stenar. Finns det ett knep som alltid vinner?', minne: 'pm-stenen',
    grupper: [
      { id: 'niva', namn: 'Välj spel', val: [['klassisk', 'Förbannad sten', '21 stenar, ta 1 till 3. Den som tar den sista förlorar'], ['guld', 'Guldstenen', '20 stenar, ta 1 till 3. Den som tar den sista vinner'], ['slump', 'Nya regler', 'Antalet och reglerna ändras varje gång']] },
      { id: 'mot', namn: 'Vem spelar du mot?', val: [['kompis', 'En kompis', 'På samma dator'], ['dator', 'Datorn', 'Gör fel ibland'], ['mastare', 'Mästaren', 'Kan knepet. Du väljer vem som börjar']] }
    ],
    regler: v => ['På din tur tar du minst en sten. Du får inte stå över.', v.niva === 'slump' ? 'Hur många du får ta och vad den sista stenen betyder står i rutan till höger.' : v.niva === 'guld' ? 'Den gyllene stenen tas alltid sist. Den som får den vinner.' : 'Den lila stenen tas alltid sist. Den som måste ta den förlorar.', 'Spela några gånger och fundera: vilka antal vill du aldrig ha framför dig när det är din tur?', 'Tryck på <b>Hitta knepet</b> när du tror att du vet. Då får du prova din idé.'],
    extra: [['Hitta knepet', v => { val = { ...v }; p = Sten.nytt(v.niva); s.visa('spel'); PX.passa(plan); knepet(); }]],
    starta: v => { val = { ...v }; segrar = [0, 0]; borjar = 0; s.visa('spel'); PX.passa(plan); nytt(); }, vy: (c, b, h) => { const k = Math.max(1, Math.ceil(Math.max(b / B, h / H) * 2) / 2); c.imageSmoothingEnabled = false; c.drawImage(stranden, (b - B * k) / 2, 0, B * k, H * k); ruta(c, '#F0DFA8', 0, H * k - 1, b, h); }
  });
  addEventListener('resize', () => { if (!$('spel').hidden) PX.passa(plan); });
  $('avsluta').onclick = () => { clearTimeout(tid); fas = ''; s.hem(); };
  const regel = () => `<p class="regel">Ta 1 ${p.max === 2 ? 'eller' : 'till'} ${p.max}. Den som tar den sista <b>${p.vinner ? 'vinner' : 'förlorar'}</b>.</p>`;
  function visa(h) { $('spel').dataset.fas = fas; $('stall').innerHTML = fas === 'knep' || fas === 'fraga' ? '<div class="ovanfor"><b>Hitta knepet</b></div>' : `<div class="stallning">${[0, 1].map(i => `<div class="${(p.vinnare === null ? p.tur : p.vinnare) === i ? 'tur' : ''}"><span>${namn(i)}</span><b>${segrar[i]}</b></div>`).join('')}</div>`; $('panel').innerHTML = h; rita(); }

  /* ---------- Spelet ---------- */
  function nytt() {
    clearTimeout(tid); bort = null; peka = 0; p = Sten.nytt(val.niva, borjar);
    if (val.mot === 'mastare') { fas = 'vem'; visa(`${regel()}<h4>Vem ska börja?</h4><p>Det är ${p.antal} stenar.</p><div class="rad"><button class="knapp" type="button" data-vem="0">Jag</button><button class="knapp" type="button" data-vem="1">Mästaren</button></div>`); $('panel').querySelectorAll('[data-vem]').forEach(k => { k.onclick = () => { p.tur = Number(k.dataset.vem); tur(); }; }); } else tur();
  }
  function tur() {
    peka = 0; if (p.vinnare !== null) return slut(); fas = 'ta'; const d = dator();
    visa(`${regel()}<h4>${d ? `${namn(1)} tänker` : `${val.mot === 'kompis' ? namn(p.tur) : 'Du'}, hur många tar du?`}</h4><div class="ta">${Array.from({ length: p.max }, (_, i) => `<button type="button" data-ta="${i + 1}"${d || i + 1 > p.kvar ? ' disabled' : ''}>${i + 1}</button>`).join('')}</div>${historia()}`);
    if (d) sen(() => ta(Sten.datorns(p, val.mot === 'mastare')), 1100);
  }
  const historia = () => p.drag.length ? `<div class="historia" aria-label="Antal stenar som har legat kvar">${p.drag.reduce((l, [v, n]) => [...l, [v, l[l.length - 1][1] - n]], [[-1, p.antal]]).map(([v, n]) => `<span class="${v < 0 ? '' : 's' + v}">${n}</span>`).join('')}</div>` : '';
  function ta(n) { const vem = p.tur; n = Sten.ta(p, n); peka = 0; bort = PX.lugnt.matches ? null : { n, vem, t: performance.now() }; tur(); }
  $('panel').addEventListener('click', e => { const k = e.target.closest('[data-ta]'); if (k && fas === 'ta' && !dator()) ta(Number(k.dataset.ta)); });
  $('panel').addEventListener('pointerover', e => { if (fas !== 'ta' || dator()) return; const k = e.target.closest('[data-ta]'); peka = k ? Number(k.dataset.ta) : 0; rita(); });
  function slut() {
    fas = 'slut'; segrar[p.vinnare]++; const v = p.vinnare; visa(`<p class="utrop">${val.mot === 'kompis' ? PX.vann(val, v) : v ? `${namn(1)} vann!` : 'Du vann!'}</p><p>${namn(p.drag[p.drag.length - 1][0])} tog den sista stenen.</p>${historia()}<p class="liten">Siffrorna visar hur många som låg kvar. Färgen visar vem som lämnade dem.</p><button class="knapp stor" type="button" id="igen">Spela igen</button><button class="knapp ljus" type="button" id="knep">Hitta knepet</button>`);
    $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true }); $('knep').onclick = knepet; liv();
  }

  /* ---------- Knepet: eleven markerar de farliga antalen och får sedan ett nytt problem ---------- */
  function knepet() { clearTimeout(tid); fas = 'knep'; markta = new Set(); p = { ...p, kvar: p.antal, vinnare: null, tur: 0, drag: [] }; bort = null; rutnat(''); }
  function rutnat(h) {
    visa(`${regel()}<p>Vilka antal vill du <b>inte</b> ha framför dig när det är din tur? Markera alla.</p><div class="talen">${Array.from({ length: p.antal }, (_, i) => `<button type="button" data-n="${i + 1}" aria-pressed="${markta.has(i + 1)}">${i + 1}</button>`).join('')}</div>${h}<button class="knapp stor" type="button" id="kolla"${markta.size ? '' : ' disabled'}>Kontrollera</button>`);
    $('panel').querySelectorAll('[data-n]').forEach(k => { k.onclick = () => { const n = Number(k.dataset.n); if (!markta.delete(n)) markta.add(n); rutnat(''); }; });
    $('kolla').onclick = () => { const F = Sten.farliga(p), fel = [...markta].filter(n => !F.includes(n)), saknas = F.filter(n => !markta.has(n)); if (!fel.length && !saknas.length) return fragan('<p class="hjalp">Precis! Lämna alltid ett sådant antal, så vinner du.</p>'); rutnat(`<p class="hjalp">${fel.length ? `${Math.max(...fel) === Math.min(...fel) ? 'Ett' : fel.length} av talen är inte farligt.`.replace(/^(\d+)(.*)farligt/, '$1$2farliga') : 'Alla du markerat är farliga.'} ${saknas.length ? `Det saknas ${saknas.length}.` : ''} Börja nära ${p.vinner ? p.max + 1 : 1} och räkna uppåt.</p>`); };
  }
  function fragan(h) {
    fas = 'fraga'; q = Sten.fraga(); n0 = 0; const stall = hj => { visa(`${hj}<p>Nu ligger det <b>${q.antal}</b> stenar. Man får ta 1 till ${q.max}, och den som tar den sista <b>${q.vinner ? 'vinner' : 'förlorar'}</b>. Hur många ska du ta först?</p><div id="svar"></div>`); PX.svar($('svar'), { mall: '<span><i data-falt="Antal"></i> stenar</span>', klar: v => { if (PX.varde(v[0]) === q.svar) klart('<p class="utrop">Rätt!</p>'); else if (!n0++) stall(`<p class="hjalp">Inte ${v[0]}. Hur långt är det mellan de farliga antalen när man får ta högst ${q.max}?</p>`); else klart('<p class="utrop">Inte riktigt</p>'); } }); }; stall(h);
  }
  function klart(h) { visa(`${h}<p class="hjalp">${q.losning}</p><button class="knapp stor" type="button" id="ny">En till</button><button class="knapp ljus" type="button" id="spela">Till spelet</button>`); $('ny').onclick = () => fragan(''); $('spela').onclick = () => { segrar = [0, 0]; nytt(); }; }
})();
