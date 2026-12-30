/* Basketduellen: sidan. Reglerna finns i spel.js, planen i planen.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, tal } = PX, plan = $('plan');
  let val, p, fas = '', skott = [], valt = null, forsok = 0, sagt = '', tid = 0, bild = {}, q = null, borjar = 0, domnr = 0, domratt = 0, sedda = [], start = 0;
  const klass = () => val.mot === 'klass', dator = () => val.mot === 'dator' && p.tur === 1, namn = i => PX.namn(val, i), sen = (f, ms) => { clearTimeout(tid); tid = setTimeout(f, ms); };

  const s = PX.sida({
    namn: 'Basketduellen', titel: 'BASKET DUELLEN', under: 'Räkna för att få ett fritt skott, och döm uträkningarna.', minne: 'pm-basket',
    grupper: [
      { id: 'niva', namn: 'Välj uppgifter', kol: 2, val: [['procent', 'Träffprocent', '9 av 15 skott, hur många procent?'], ['snitt', 'Poäng per skott', 'Decimaltal, chans och medelvärde'], ['algebra', 'Ekvationer', 'Hur många skott är x?'], ['blandat', 'Blandat', 'Lite av varje']] },
      { id: 'mot', namn: 'Hur vill ni spela?', val: [['kompis', 'Två spelare', 'På samma dator'], ['dator', 'Mot datorn', 'Öva på egen hand'], ['klass', 'Bara döma', 'Hela klassen eller själv']] }
    ],
    regler: v => v.mot === 'klass' ? [`Ni är domare. Tavlan visar ${Basket.ANTALDOM} uträkningar, en i taget.`, 'Leta efter det första felet. Vilken rad blir fel, eller stämmer allt?', 'Bestäm er först, till exempel genom att visa raden med fingrarna. Klicka sedan på svaret.', 'Prata om varför felet är lätt att göra.']
      : ['Välj ett av tre skott. Ett skott längre bort kan ge 3 poäng men går oftare utanför.', 'Lös uppgiften. Rätt svar ger ett fritt skott. Vid två fel hinner försvararen fram, och då halveras chansen.', 'Sedan avgör slumpen om bollen går i.', 'I slutet av period 2 och 4 är du domare. Hittar du felet i uträkningen får du två straffkast.', 'Flest poäng efter fyra perioder vinner. Vid lika blir det övertid.'],
    starta: v => { val = { ...v }; borjar = 0; nytt(); },
    vy: (c, b, h) => { const k = Math.max(1, Math.ceil(Math.max(b / Planen.B, h / Planen.H) * 2) / 2); c.imageSmoothingEnabled = false; c.drawImage(Planen.sal, (b - Planen.B * k) / 2, h - Planen.H * k, Planen.B * k, Planen.H * k); const y = h - 6; if (b > 440) [[26, 0, 7], [b - 26, 1, 23]].forEach(([x, l, nr]) => Planen.gubbe(c, x | 0, y, { drakt: PX.SPELARE[l], nr, typ: nr, vander: !!l, boll: true })); }
  });
  function nytt() { clearTimeout(tid); start++; sagt = ''; p = Basket.nytt(val.niva, borjar); sedda = []; domnr = domratt = 0; s.visa('spel'); PX.passa(plan); if (klass()) domare(); else tur(); }
  addEventListener('resize', () => { if (!$('spel').hidden) PX.passa(plan); });
  $('avsluta').onclick = () => { clearTimeout(tid); start++; fas = ''; s.hem(); };

  /* ---------- Panelen ---------- */
  const rita = (m = {}) => { bild = { ...bild, ...m }; Planen.rita(plan, bild); };
  function visa(h) {
    $('spel').dataset.fas = fas; const v = p.vinnare;
    $('stall').innerHTML = klass() ? `<div class="ovanfor"><b>${fas === 'slut' ? 'Slutsignal' : `Uträkning ${domnr} av ${Basket.ANTALDOM}`}</b><span>${domratt} rätt dömda</span></div>` : `<div class="stallning">${[0, 1].map(i => `<div class="${(v === null ? p.tur : v) === i ? 'tur' : ''}"><span>${namn(i)}</span><b>${p.poang[i]}</b></div>`).join('')}</div>`;
    $('panel').innerHTML = sagt + h; $('uppgift').hidden = !['dom', 'domt'].includes(fas); if ($('uppgift').hidden) $('uppgift').innerHTML = ''; $('spel').dataset.dom = !$('uppgift').hidden; rita();
  }
  const fokus = id => $(id).focus({ preventScroll: true });
  const chans = x => val.niva === 'procent' ? `${x.antal} av ${x.av} skott` : `${x.chans}\u00A0% går in`;
  const kort = av => `<div class="skotten">${skott.map((x, i) => `<button type="button" data-skott="${i}"${av ? ' disabled' : ''} class="${valt === i ? 'valt' : ''}"><i>${'ABC'[i]}</i><b>${x.namn}</b><em>${x.poang} p</em><span>Nr ${x.nr}, ${chans(x)}</span></button>`).join('')}</div>`;

  /* ---------- Anfallet ---------- */
  function tur() {
    clearTimeout(tid); valt = null; forsok = 0; if (p.vinnare !== null) return slut(); if (p.domar) return domare();
    fas = 'valj'; skott = Basket.erbjud(); bild = { p, lag: p.tur, skott, vald: null, pose: 'sta', domare: 'sta' }; const d = dator();
    visa(`<h4>${d ? 'Datorns anfall' : `${val.mot === 'dator' ? 'Ditt anfall' : namn(p.tur)}, välj ett skott`}</h4>${kort(d)}`); sagt = '';
    if (d) sen(() => { valt = skott.indexOf(Basket.datorns(skott)); const r = Basket.datornRatt(); visa(`<h4>Datorn väljer ${'ABC'[valt]}</h4>${kort(true)}<p>${r ? 'Datorn räknade rätt.' : 'Datorn räknade fel.'}</p>`); rita({ vald: valt }); sen(() => anfall(!r, ''), 1300); }, 1200);
  }
  function valj(i) { valt = i; fas = 'svar'; q = Basket.fraga(val.niva, skott[i]); rita({ vald: i }); fraga(); }
  $('panel').addEventListener('click', e => { const k = e.target.closest('[data-skott]'); if (k && fas === 'valj' && !dator()) valj(Number(k.dataset.skott)); });
  const nara = e => { if (fas !== 'valj' || dator()) return -1; const [x, y] = PX.iCanvas(plan, e); return y < 110 ? -1 : Planen.PLATS.findIndex(a => Math.abs(Planen.vand(p.tur, a) - x) < 28); };
  plan.onclick = e => { const i = nara(e); if (i >= 0) valj(i); }; plan.onpointermove = e => { const i = nara(e); if (i !== (bild.over ?? -1)) { plan.style.cursor = i < 0 ? '' : 'pointer'; rita({ over: i }); } };
  $('panel').addEventListener('pointerover', e => { const k = e.target.closest('[data-skott]'); if (fas === 'valj' && !dator()) rita({ over: k ? Number(k.dataset.skott) : -1 }); });
  function fraga() {
    visa(`<p class="fraga">${q.text}</p><div id="svar"></div>`); sagt = '';
    PX.svar($('svar'), { mall: q.mall, komma: q.komma, klar: v => {
      if (Math.abs(PX.varde(v[0]) - q.svar) < 1e-9) return anfall(false, `<p class="hjalp">Rätt! ${q.losning}</p>`);
      if (!forsok++) { sagt = `<p class="hjalp">Inte ${v[0]}. ${q.ledtrad}</p>`; fraga(); } else anfall(true, `<p class="hjalp">Rätt svar: ${q.losning}</p>`);
    } });
  }
  function anfall(pressat, hj) {
    fas = 'skott'; const x = skott[valt], n = start; sagt = hj; visa(`<h4>${pressat ? 'Försvararen hinner fram!' : 'Fritt skott!'}</h4><p>Chansen är ${tal(pressat ? x.chans / 2 : x.chans)}\u00A0%.</p>`); rita({ forsvar: pressat });
    const i = Basket.skjut(p, x, pressat); sen(() => kasta(valt, i, x.poang, () => { if (n !== start) return; efter(`<p class="utrop">${i ? `${x.poang} poäng!` : 'Miss!'}</p>`); }), hj ? 1100 : 700);
  }
  /* Spelaren får läsa klart innan nästa tur. Efter datorns skott går det vidare av sig självt. */
  function efter(h) { fas = 'efter'; const d = dator(); visa(`${h}${d ? '' : '<button class="knapp stor" type="button" id="vidare">Vidare</button>'}`); sagt = ''; const g = () => { Basket.nasta(p); tur(); }; if (d) sen(g, 1700); else { $('vidare').onclick = g; fokus('vidare'); } }

  /* Bollen flyger. Poängen på tavlan ändras först när bollen är i, därför ritas en kopia av ställningen. */
  function kasta(fran, i, poang, klart) {
    const n = start, fore = [...p.poang]; if (i) fore[p.tur] -= poang; const [kx, ky] = Planen.KORG, X = Planen.vand(p.tur, kx - 1), ut = p.tur ? 1 : -1, y0 = ky - 5;
    const GOLV = 200, klar = () => { rita({ p, boll: i ? null : [X + ut * 62, GOLV - 4, 0], nat: 0, pose: i ? 'jubla' : 'sta', domare: i && poang === 3 ? 'jubla' : 'sta', rop: i ? [`+${poang}`, X, 44, '#FDD04E'] : ['MISS', X, 44, '#fff'] }); klart(); };
    if (PX.lugnt.matches) return klar(); const t0 = performance.now(), T = fran < 0 ? 800 : 850 + 120 * fran; rita({ p: { ...p, poang: fore }, pose: 'skjut', rop: null });
    const steg = t => {
      if (n !== start) return; const d = Math.max(0, t - t0) / T; if (d < 1) rita({ boll: Planen.vag(p.tur, fran, d) });
      else if (i) { const e = (t - t0 - T) / 420; if (e > 1) return klar(); rita({ boll: [X, y0 + e * 74, 1], nat: Math.floor(e * 9) + 1, p }); }
      else { const e = (t - t0 - T) / 620; if (e > 1) return klar(); rita({ boll: [X + ut * e * 62, y0 - 4 - Math.sin(Math.min(1, e * 1.25) * Math.PI) * 26 + e * e * 105, Math.floor(e * 6)] }); }
      requestAnimationFrame(steg);
    }; requestAnimationFrame(steg);
  }

  /* ---------- Domarfrågan ---------- */
  const rader = (av, svar) => `<div class="rader">${q.rader.map((r, i) => `<button type="button" data-rad="${i}"${av ? ' disabled' : ''} class="${av && i === q.fel ? 'fel' : ''}${av && svar === i ? ' min' : ''}"><i>${i + 1}</i><span>${r}</span></button>`).join('')}<button type="button" data-rad="-1"${av ? ' disabled' : ''} class="alla${av && q.fel < 0 ? ' bra' : ''}${av && svar === -1 ? ' min' : ''}"><span>Allt stämmer</span></button></div>`;
  const papper = (av, svar) => { $('uppgift').innerHTML = `<p class="fraga">${q.text}</p>${rader(av, svar)}`; };
  function domare() {
    if (klass() && domnr >= Basket.ANTALDOM) return slut(); domnr++; fas = 'dom'; q = Basket.domarfraga(val.niva, sedda); sedda = [...sedda, q.text].slice(-6); const d = !klass() && dator();
    bild = { p: klass() ? null : p, lag: p.tur, domare: 'sta', domarX: Planen.B / 2, skrift: 'DOMARE' }; visa(`<h4>${d ? 'Datorn dömer' : klass() ? 'Var är felet?' : `${val.mot === 'dator' ? 'Du' : namn(p.tur)} är domare`}</h4><p>${d ? 'Titta efter felet du också!' : 'Klicka på den första raden som är fel, eller på Allt stämmer.'}</p>`); papper(d); sagt = '';
    if (d) sen(() => dom(Basket.datornRatt() ? q.fel : q.fel < 0 ? 1 : -1), 2600);
  }
  $('uppgift').addEventListener('click', e => { const k = e.target.closest('[data-rad]'); if (k && fas === 'dom' && (klass() || !dator())) dom(Number(k.dataset.rad)); });
  function dom(i) {
    const ratt = i === q.fel, d = !klass() && dator(); fas = 'domt'; if (ratt) domratt++; rita({ domare: q.fel < 0 ? 'sta' : 'blas', skrift: ratt ? 'BRA' : 'FEL' });
    visa(`<h4>${ratt ? 'Rätt dömt!' : q.fel < 0 ? 'Fel dömt, allt stämmer' : `Fel dömt, felet är på rad ${q.fel + 1}`}</h4><p class="hjalp">${q.varfor}</p>${d ? '' : `<button class="knapp stor" type="button" id="vidare">${!klass() && ratt ? 'Skjut två straffkast' : klass() ? 'Nästa' : 'Vidare'}</button>`}`);
    papper(true, i); const g = () => { if (klass()) return domare(); if (ratt) return straffar(); Basket.nasta(p); tur(); }; if (d) sen(g, 2600); else { $('vidare').onclick = g; fokus('vidare'); }
  }
  function straffar() {
    fas = 'skott'; const n = start, nr = p.tur ? 11 : 7; let satta = 0; bild = { p, lag: p.tur, straff: nr, pose: 'sta', domare: 'sta' };
    const kast = k => { visa(`<h4>Straffkast ${k} av 2</h4><p>Chansen är ${Basket.STRAFFCHANS * 100}\u00A0%.</p>`); rita({ pose: 'sta', boll: null, rop: null }); sen(() => { const i = Basket.straff(p); if (i) satta++; kasta(-1, i, 1, () => { if (n !== start) return; if (k < 2) sen(() => kast(2), 800); else efter(`<p class="utrop">${['Ingen i!', '1 poäng!', '2 poäng!'][satta]}</p>`); }); }, 800); }; kast(1);
  }

  /* ---------- Slutet ---------- */
  function slut() {
    fas = 'slut'; const v = p.vinnare; bild = klass() ? { ...bild, domare: 'jubla', skrift: 'SLUT' } : { p, lag: Math.max(0, v), straff: v ? 11 : 7, pose: v < 0 ? 'sta' : 'jubla', domare: 'blas', skrift: 'SLUT' };
    visa(klass() ? `<p class="utrop">Matchen är slut!</p><p>${domratt} av ${Basket.ANTALDOM} uträkningar blev rätt dömda.</p><button class="knapp stor" type="button" id="igen">Döm igen</button>`
      : `<p class="utrop">${PX.vann(val, v)}</p><p>${p.poang[0]} mot ${p.poang[1]}</p><p class="hjalp">${[0, 1].map(i => `${namn(i)}: ${p.skott[i][0]} av ${p.skott[i][1]} skott i, alltså ${Math.round(100 * p.skott[i][0] / p.skott[i][1])}\u00A0%.`).join('<br>')}</p><button class="knapp stor" type="button" id="igen">Spela igen</button>`);
    $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; fokus('igen');
  }
})();
