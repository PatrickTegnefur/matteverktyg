/* Prisjakten: sidan. Uppgifterna finns i spel.js, bilderna i varor.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, tal } = PX, scen = $('scen'), W = 312, TID = 15;
  let val, p, u, fas = '', borjar = 0, tid = 0, sagt = '', gissat = [null, null], oppen = 0, klocka = null, svep = null, spelnr = 0;
  const klass = () => val.mot === 'klass', dator = i => val.mot === 'dator' && i === 1, visaTal = x => u.enhet === '%' ? `${tal(x)}\u00A0%` : `${Varor.kr(x)}\u00A0kr`;
  const brak = ([t, n]) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;

  const s = PX.sida({
    namn: 'Prisjakten', titel: 'PRISJAKTEN', under: 'Titta snabbt, gör ett överslag och gissa närmast!', minne: 'pm-pris',
    grupper: [
      { id: 'niva', namn: 'Vad ska ni gissa?', kol: 4, val: [['vagn', 'Notan', 'Överslag med priser'], ['rea', 'Rean', 'Rabatt i procent'], ['andel', 'Andelen', 'Hur stor del?'], ['blandat', 'Blandat', 'Allt i en påse']] },
      { id: 'mot', namn: 'Vilka spelar?', val: [['kompis', 'Två spelare', 'På samma dator'], ['dator', 'Mot datorn', 'Öva på egen hand'], ['klass', 'Klassen', 'Alla skriver sin gissning']] },
      { id: 'tid', namn: 'Hur länge syns varorna?', val: [['kort', `${TID} sekunder`, 'Då hinner man bara göra ett överslag'], ['fri', 'Hela tiden', 'Ta den tid ni behöver']] }
    ],
    regler: v => [v.tid === 'kort' ? `Ridån öppnas i ${TID} sekunder. Titta och gör ett överslag.` : 'Ridån öppnas. Titta och gör ett överslag.', ...(v.mot === 'klass' ? ['Alla skriver sin gissning på papper eller tavla, utan att visa.', 'Jämför två och två. Den som är närmast får 2 poäng.'] : ['Gissa i tur och ordning. Den som gissar sist får se den första gissningen, och ni turas om att vara först.', 'Den som är närmast får 2 poäng.']), 'Den som är nästan mitt i prick får 1 poäng till, även om någon annan är närmare.', ...(v.mot === 'klass' ? [] : ['En gång per spel får du satsa dubbelt, men du måste bestämma dig innan ridån öppnas.']), `Ni spelar ${Pris.RUNDOR} rundor. Priserna är påhittade.`],
    starta: v => { val = { ...v }; borjar = 0; nytt(); }, vy: (c, b, h) => { ruta(c, '#2D2275', 0, 0, b, h); for (let i = 0; i < b; i++) { const v = i % 22; ruta(c, v < 3 ? '#7A1626' : v < 9 ? '#A82636' : v < 16 ? '#C93A48' : '#DB505B', i, 0, 1, h - 16); } ruta(c, '#FDD04E', 0, h - 22, b, 5); ruta(c, '#8A5A33', 0, h - 16, b, 16); ruta(c, '#B97A44', 0, h - 16, b, 2); }
  });
  function stopp() { clearTimeout(tid); klocka = svep = null; spelnr++; }
  function nytt() { stopp(); p = Pris.nytt(val.niva, borjar); s.visa('spel'); PX.passa(scen); redo(); }
  addEventListener('resize', () => { if (p && !$('spel').hidden) { PX.passa(scen); rita(); } });
  $('avsluta').onclick = () => { stopp(); fas = ''; s.hem(); };

  /* ---------- Scenen: ridån, varorna och skalan där gissningarna jämförs ---------- */
  function rita() {
    const c = scen.getContext('2d'); if (u) Varor.uppgift(c, W, u, fas === 'svar' && !svep); else Varor.studio(c, W); if (oppen < 1) Varor.rida(c, W, oppen); else Varor.rida(c, W, 1);
    ruta(c, K, 0, 148, W, 60); ruta(c, '#1F2A5C', 0, 150, W, 58); ruta(c, '#FDD04E', 0, 150, W, 2); for (let i = 0; i < 20; i++) ruta(c, (i + (svep ? performance.now() / 120 | 0 : 0)) % 2 ? '#FFF3B8' : '#C98A1E', 6 + i * 15.7 | 0, 154, 3, 3);
    if (klocka) { const q = Math.max(0, 1 - (performance.now() - klocka) / TID / 1000); ruta(c, K, 26, 174, 260, 16); ruta(c, '#3A4A8C', 28, 176, 256, 12); ruta(c, q < .25 ? '#E8443A' : '#FDD04E', 28, 176, Math.round(256 * q / 4) * 4, 12); return; }
    if (fas !== 'svar') return; const { lo, hi } = skala(), X = v => Math.round(24 + 264 * (v - lo) / (hi - lo));
    ruta(c, '#fff', 14, 192, 284, 2); [lo, (lo + hi) / 2, hi].forEach(v => { ruta(c, '#fff', X(v), 189, 1, 8); const t = String(Math.round(v)); PX.text(c, t, X(v) - t.length * 3, 199, '#CFE3FB'); });
    gissat.forEach((g, i) => { if (g === null) return; const f = PX.SPELARE[i], t = String(g), b = t.length * 6 + 5, x = Math.max(2, Math.min(W - b - 2, X(g) - (b >> 1))), lapp = Math.abs(X(gissat[0]) - X(gissat[1])) < 44 && gissat[1] !== null ? (gissat[i] > gissat[1 - i] ? Math.min(W - b - 2, X(g)) : Math.max(2, X(g) - b)) : x; ruta(c, K, X(g) - 1, 172, 3, 20); ruta(c, f.bas, X(g), 173, 1, 19); ruta(c, K, lapp, 161, b, 12); ruta(c, f.ljus, lapp + 1, 162, b - 2, 10); PX.text(c, t, lapp + 3, 163, K); });
    const v = svep ? svep.nu : u.svar, x = X(v); for (let i = 0; i < 7; i++) { ruta(c, K, x - i - 1, 190 - i, 2 * i + 3, 1); } for (let i = 0; i < 5; i++) ruta(c, '#FDD04E', x - i, 189 - i, 2 * i + 1, 1);
  }
  function skala() { const l = [u.svar, ...gissat.filter(g => g !== null)]; if (u.enhet === '%') return { lo: 0, hi: 100 }; const a = Math.min(...l), b = Math.max(...l), m = Math.max((b - a) * .35, u.svar * .15), steg = u.svar > 400 ? 50 : 10; let lo = Math.max(0, Math.floor((a - m) / steg) * steg), hi = Math.ceil((b + m) / steg) * steg; if ((lo + hi) % 2) hi++; return { lo, hi }; }
  /* Kör en rörelse i ms. steg(0 till 1) ritar, klart körs efteråt om spelet inte har avslutats */
  function ror(ms, steg, klart) { if (PX.lugnt.matches) { steg(1); rita(); klart(); return; } const t0 = performance.now(), nr = spelnr, bild = () => { if (nr !== spelnr) return; const q = Math.min(1, (performance.now() - t0) / ms); steg(q); rita(); if (q < 1) requestAnimationFrame(bild); else klart(); }; bild(); }
  const ridaTill = (till, klart) => { const fran = oppen; ror(fran === till ? 0 : 600, q => { oppen = fran + (till - fran) * q; }, klart); };

  /* ---------- Turen ---------- */
  const namn = i => dator(i) ? 'Datorn' : val.mot === 'dator' ? 'Du' : PX.namn(val, i);
  function visa(h, tur = -1) { $('stall').innerHTML = klass() ? `<p class="runda">Runda ${Math.min(p.nr + 1, Pris.RUNDOR)} av ${Pris.RUNDOR}</p>` : PX.stallning(val, p.poang.map((x, i) => x + (p.dubbel[i] ? '<i>×2</i>' : '')), tur); $('panel').innerHTML = sagt + h; rita(); }
  function redo() {
    fas = 'redo'; u = p.rundor[p.nr]; gissat = [null, null]; oppen = 0; sagt = ''; const f = Pris.forst(p); if (val.mot === 'dator' && p.kort[1] && Math.random() < 1 / (Pris.RUNDOR - p.nr)) { p.dubbel[1] = true; p.kort[1] = false; }
    const rad = () => {
      const kan = [0, 1].filter(i => !klass() && !dator(i) && (p.kort[i] || p.dubbel[i]));
      visa(`<h4>${klass() ? 'Gör er redo!' : `Runda ${p.nr + 1} av ${Pris.RUNDOR}`}</h4>${klass() ? '<p>Ta fram något att skriva på.</p>' : `<p>${namn(f)} gissar först.${p.dubbel[1] && val.mot === 'dator' ? ' Datorn satsar dubbelt!' : ''}</p>`}${kan.length ? `<div class="satsa">${kan.map(i => `<button type="button" class="s${i}" data-dubbel="${i}" aria-pressed="${p.dubbel[i]}">${val.mot === 'dator' ? 'Satsa' : namn(i) + ' satsar'} dubbelt</button>`).join('')}</div>` : ''}<button class="knapp stor" type="button" id="oppna">Öppna ridån</button>`, f);
      $('panel').querySelectorAll('[data-dubbel]').forEach(k => { k.onclick = () => { const i = Number(k.dataset.dubbel); p.dubbel[i] = !p.dubbel[i]; p.kort[i] = !p.dubbel[i]; rad(); $('panel').querySelector(`[data-dubbel="${i}"]`).focus({ preventScroll: true }); }; }); $('oppna').onclick = titta;
    }; rad(); $('oppna').focus({ preventScroll: true });
  }
  function titta() {
    if (fas !== 'redo') return; fas = 'titta'; visa(`<h4>${u.fraga}</h4>`); 
    ridaTill(1, () => {
      if (val.tid === 'fri') { gissa(); return; }
      visa(`<h4>${u.fraga}</h4><p>Gör ett överslag i huvudet.</p><button class="knapp stor" type="button" id="klar">Jag är klar</button>`.replace('Jag är', klass() || val.mot === 'kompis' ? 'Vi är' : 'Jag är').replace('klar</', (klass() || val.mot === 'kompis' ? 'klara' : 'klar') + '</')); $('klar').focus({ preventScroll: true });
      klocka = performance.now(); const nr = spelnr; let slut = false; const stang = () => { if (slut || nr !== spelnr) return; slut = true; klocka = null; clearTimeout(tid); $('panel').innerHTML = `<h4>${u.fraga}</h4>`; ridaTill(0, gissa); }; $('klar').onclick = stang; tid = setTimeout(stang, TID * 1000);
      const bild = () => { if (!klocka || nr !== spelnr) return; rita(); setTimeout(bild, 200); }; bild();
    });
  }
  function gissa() {
    fas = 'gissa'; sagt = '';
    if (klass()) { visa(`<h4>${u.fraga}</h4><p>Skriv din gissning, men visa den inte än.</p><button class="knapp stor" type="button" id="svaret">Visa svaret</button>`); $('svaret').onclick = avslojar; $('svaret').focus({ preventScroll: true }); return; }
    const a = Pris.forst(p), i = gissat[a] === null ? a : 1 - a; if (gissat[i] !== null) { avslojar(); return; }
    const andra = gissat[1 - i], rad = andra === null ? '' : `<p>${namn(1 - i)} gissade <b>${visaTal(andra)}</b>.</p>`;
    if (dator(i)) { visa(`<h4>${u.fraga}</h4>${rad}<p>Datorn funderar …</p>`, 1); tid = setTimeout(() => { gissat[1] = Pris.datorns(u, andra); gissa(); }, 1300); return; }
    const fel = t => { visa(`<h4>${u.fraga}</h4>${rad}${t ? `<p class="hjalp">${t}</p>` : ''}<div id="svar"></div>`, i); PX.svar($('svar'), { mall: `<span><i data-falt="Gissning"></i> ${u.enhet}</span>`, knapp: val.mot === 'dator' ? 'Gissa' : `${namn(i)} gissar`, klar: v => { const g = PX.varde(v[0]); if (g === andra) { fel('Den gissningen är redan tagen. Välj ett annat tal.'); return; } if (u.enhet === '%' && g > 100) { fel('En del kan vara högst 100 %.'); return; } gissat[i] = g; gissa(); } }); }; fel('');
  }
  /* Pilen sveper över skalan, bromsar in och stannar på svaret */
  function avslojar() {
    fas = 'svar'; visa(`<h4>${u.fraga}</h4><p>${klass() ? 'Visa era gissningar!' : 'Svaret är …'}</p>`);
    ridaTill(1, () => {
      const { lo, hi } = skala(); svep = { nu: lo }; const over = lo + (hi - lo) * .97;
      ror(2600, q => { svep.nu = q < .45 ? lo + (over - lo) * Math.sin(q / .45 * Math.PI / 2) : over + (u.svar - over) * (1 - (1 - (q - .45) / .55) ** 3); if (q === 1) svep = null; }, resultat);
    });
  }
  function resultat() {
    svep = null; const g = Pris.grans(u), nara = `högst ${tal(g)} ${u.enhet === '%' ? (g === 1 ? 'procentenhet' : 'procentenheter') : g === 1 ? 'krona' : 'kronor'} ifrån`; let h = `<p class="utrop">${visaTal(u.svar)}</p>`;
    if (klass()) h += `<p>Närmast får <b>2 poäng</b>. ${nara[0].toUpperCase() + nara.slice(1)} ger <b>1 poäng till</b>.</p>`;
    else { const r = Pris.rakna(p, gissat); h += `<div class="utfall">${[0, 1].map(i => `<p class="s${i}"><span>${namn(i)}: ${visaTal(gissat[i])}</span><b>+${r.fick[i]}</b></p>`).join('')}</div>`; }
    const sista = p.nr === Pris.RUNDOR - 1; visa(`${h}<p class="losning">${losning()}</p><button class="knapp stor" type="button" id="nasta">${sista ? klass() ? 'Avsluta spelet' : 'Se vem som vann' : 'Nästa runda'}</button>`); $('nasta').focus({ preventScroll: true });
    $('nasta').onclick = () => { if (Pris.nasta(p)) redo(); else slut(); };
  }
  function losning() {
    const N = '\u00A0'; const r10 = x => Math.max(10, Math.round(x / 10) * 10), r5 = x => Math.round(x / 5) * 5;
    if (u.sort === 'vagn') { const l = u.varor.map(q => [q.antal, r5(q.pris)]); return `Överslag: ${l.map(([a, b]) => a === 1 ? b : `${a}\u00A0·\u00A0${b}`).join(' + ')} = ${l.reduce((x, [a, b]) => x + a * b, 0)}${N}kr`; }
    if (u.sort === 'rea') { const q = r10(u.pris), t = q / 10; return `Överslag: 10${N}% av ${q}${N}kr är ${tal(t)}${N}kr. ${u.proc}${N}% är ungefär ${tal(Math.round(t * u.proc / 10))}${N}kr, så priset blir ungefär ${tal(q - Math.round(t * u.proc / 10))}${N}kr.`; }
    if (u.sort === 'rabatt') { const q = r10(u.pris), d = u.pris - u.nytt; return `Priset har sänkts med ${d}${N}kr. 10${N}% av ${q}${N}kr är ${tal(q / 10)}${N}kr, och det får plats ungefär ${tal((d / q * 10).toFixed(1).replace(/\.0$/, ''))} gånger i ${d}${N}kr.`; }
    const b = Pris.brak(u.svar / 100); return `${u.sort === 'godis' ? `${u.del} av ${u.antal} är hjärtan. ` : ''}Det är ${Math.abs(b[0] / b[1] * 100 - u.svar) < .01 ? 'lika med' : 'ungefär'} <span class="ihop">${brak(b)}.</span>`;
  }
  function slut() {
    fas = 'slut'; p.nr = Pris.RUNDOR - 1; oppen = 0; sagt = ''; const [a, b] = p.poang, v = a === b ? -1 : a > b ? 0 : 1;
    visa(`${klass() ? '<p class="utrop">Spelet är slut!</p><p>Räkna ihop poängen. Vem fick mest?</p>' : `<p class="utrop">${PX.vann(val, v)}</p><p>${Math.max(a, b)} poäng mot ${Math.min(a, b)}.</p>`}<button class="knapp stor" type="button" id="igen">Spela igen</button>`, v); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true });
  }
})();
