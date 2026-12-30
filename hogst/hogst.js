/* Högst vinner: sidan. Reglerna finns i spel.js, det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, SPELARE } = PX, plan = $('plan'), ov = $('ovanpa');
  let val, r, fas = '', poang = [0, 0], nr = 0, borjar = 0, tid = 0, svarar = 0, vann = null, extra = null;
  const dator = i => val.mot === 'dator' && i === 1, namn = i => PX.namn(val, i), sen = (f, ms) => { clearTimeout(tid); tid = setTimeout(f, ms); };

  /* ---------- Riddarsalen ---------- */
  const salen = document.createElement('canvas'); salen.width = 424; salen.height = 224;
  function krona(c, x, y) { [[0, 0], [9, -3], [18, 0]].forEach(([a, b]) => { ruta(c, K, x + a - 1, y + b - 1, 7, 12); ruta(c, '#FDD04E', x + a, y + b, 5, 10); ruta(c, '#E8443A', x + a + 1, y + b + 1, 3, 3); }); ruta(c, K, x - 2, y + 7, 27, 10); ruta(c, '#FDD04E', x - 1, y + 8, 25, 7); ruta(c, '#C98A1E', x - 1, y + 13, 25, 2); [[3, '#5B9BE6'], [10, '#EC6095'], [17, '#66C7C2']].forEach(([a, f]) => ruta(c, f, x + a, y + 10, 3, 2)); }
  (() => {
    const c = salen.getContext('2d'), s = PX.fast(9); ruta(c, '#4A4668', 0, 0, 424, 224); for (let y = 0; y < 176; y += 16) for (let x = (y / 16 % 2) * -16; x < 424; x += 32) ruta(c, ['#55507A', '#5B5682', '#514C74'][s() * 3 | 0], x + 1, y + 1, 30, 14);
    ruta(c, K, 0, 174, 424, 3); ruta(c, '#6E4526', 0, 177, 424, 47); for (let y = 177; y < 224; y += 12) { ruta(c, '#5B371D', 0, y, 424, 1); for (let x = (y * 5) % 60; x < 424; x += 60) ruta(c, '#5B371D', x, y, 1, 12); }
    ruta(c, '#8E2436', 176, 177, 72, 47); ruta(c, '#FDD04E', 180, 177, 2, 47); ruta(c, '#FDD04E', 242, 177, 2, 47);
    [0, 1].forEach(i => { const x = i ? 318 : 38, f = SPELARE[i]; ruta(c, K, x - 6, 0, 80, 5); ruta(c, K, x - 1, 4, 70, 32); ruta(c, f.bas, x, 4, 68, 30); ruta(c, f.mork, x, 4, 5, 30); ruta(c, f.mork, x + 63, 4, 5, 30); for (let k = 0; k < 7; k++) { ruta(c, K, x - 1 + k * 10, 34, 10, 7); ruta(c, f.bas, x + k * 10, 33, 8, 6); } });
    [152, 262].forEach(x => { ruta(c, K, x, 46, 10, 18); ruta(c, '#8A5A33', x + 2, 48, 6, 14); ruta(c, '#F08A2E', x - 1, 30, 12, 16); ruta(c, '#FDD04E', x + 2, 34, 6, 11); ruta(c, '#FFF3B8', x + 4, 39, 2, 5); }); krona(c, 201, 14);
  })();

  const s = PX.sida({
    namn: 'Högst vinner', titel: 'HÖGST VINNER', under: 'Dra ett kort och placera det smart, hos dig själv eller hos den andra.', minne: 'pm-hogst',
    grupper: [
      { id: 'niva', namn: 'Vad ska ni bygga?', kol: 2, val: [['brak', 'Bråk', 'Täljare och nämnare'], ['potens', 'Potenser', 'Bas och exponent'], ['uttryck', 'Uttryck', 'Parentes och negativa tal'], ['blandat', 'Blandat', 'Nytt varje runda']] },
      { id: 'mot', namn: 'Vem spelar du mot?', val: [['kompis', 'En kompis', 'På samma dator'], ['dator', 'Datorn', 'Öva på egen hand']] }
    ],
    regler: () => ['Dra ett kort i tur och ordning och lägg det i en tom ruta. Ett kort som ligger får inte flyttas.', 'Du får lägga kortet hos dig själv <b>eller hos den andra</b>. Var gör det mest nytta?', 'När alla rutor är fyllda jämför en av er talen. Rätt tecken ger 1 poäng.', 'Störst värde ger 2 poäng. Ibland gäller <b>omvänt</b>, och då vinner det minsta.', `Flest poäng efter ${Hogst.RUNDOR} rundor vinner.`],
    starta: v => { val = { ...v }; borjar = 0; nytt(); }, vy: (c, b, h) => { const k = Math.max(1, Math.ceil(Math.max(b / 424, h / 224) * 2) / 2); c.imageSmoothingEnabled = false; c.drawImage(salen, (b - 424 * k) / 2, h - 224 * k, 424 * k, 224 * k); }
  });
  function storlek() { ov.style.width = plan.style.width; ov.style.height = plan.style.height; ov.style.setProperty('--u', parseFloat(plan.style.width) / 424 + 'px'); }
  addEventListener('resize', () => { if (!$('spel').hidden) { PX.passa(plan); storlek(); } });
  $('avsluta').onclick = () => { clearTimeout(tid); fas = ''; s.hem(); };
  function nytt() { clearTimeout(tid); poang = [0, 0]; nr = 0; s.visa('spel'); PX.passa(plan); storlek(); runda(); }
  function runda() { if (nr >= Hogst.RUNDOR) return slut(); r = Hogst.runda(val.niva, (borjar + nr) % 2); svarar = 1 - r.tur; nr++; vann = extra = null; fas = 'dra'; tur(); }

  /* ---------- Turen ---------- */
  const mal = () => r.lagst ? '<p class="mal omvant">Omvänt! Minst vinner.</p>' : '<p class="mal">Störst vinner.</p>';
  function tur() {
    if (!r.kvar) { fas = 'jamfor'; return jamfor(); } fas = 'dra'; visa(`<h4>${dator(r.tur) ? 'Datorns tur' : val.mot === 'dator' ? 'Din tur' : namn(r.tur)}</h4>${mal()}${dator(r.tur) ? '' : '<button class="knapp stor" type="button" id="dra">Dra ett kort</button>'}`);
    if (dator(r.tur)) sen(dra, 700); else { $('dra').onclick = dra; $('dra').focus({ preventScroll: true }); }
  }
  function dra() { Hogst.dra(r); fas = 'lagg'; const d = dator(r.tur); visa(`<h4>${d ? 'Datorn drog' : `${val.mot === 'dator' ? 'Du' : namn(r.tur)} drog`} ${r.kort}</h4>${mal()}<p>${d ? '' : 'Klicka på en tom ruta, din egen eller den andras.'}</p>`); if (d) sen(() => lagg(...Hogst.datorns(r)), 1000); }
  function lagg(i, j) { Hogst.lagg(r, i, j); extra = [i, j]; tur(); }
  ov.addEventListener('click', e => { const k = e.target.closest('[data-r]'); if (k && fas === 'lagg' && !dator(r.tur)) lagg(...k.dataset.r.split(',').map(Number)); });

  function jamfor() {
    const d = dator(svarar), [a, b] = Hogst.varden(r), ratt = Math.abs(a - b) < 1e-9 ? '=' : a > b ? '>' : '<';
    visa(`<h4>${d ? 'Datorn jämför' : `${val.mot === 'dator' ? 'Du' : namn(svarar)} jämför`}</h4><p>Vilket tecken ska stå mellan det blå och det rosa?</p><div class="jamfor">${['<', '=', '>'].map(t => `<button type="button" data-j="${t}"${d ? ' disabled' : ''}>${t.replace('<', '&lt;')}</button>`).join('')}</div>`);
    const svar = t => {
      const ok = t === ratt; if (ok) poang[svarar]++; vann = Hogst.vinnare(r); if (vann >= 0) poang[vann] += 2; fas = 'klar'; const F = Hogst.NIVAER[r.sorten].forklara;
      visa(`<h4>${ok ? 'Rätt tecken!' : `Det ska vara ${ratt.replace('<', '&lt;')}`}</h4><div class="forklara">${r.brad.map((x, i) => `<p class="s${i}">${F(x)}</p>`).join('')}</div><p class="utrop liten">${vann < 0 ? 'Lika, ingen vinner rundan' : `${val.mot === 'dator' && !vann ? 'Du' : namn(vann)} vinner rundan`}</p><button class="knapp stor" type="button" id="vidare">${nr < Hogst.RUNDOR ? 'Nästa runda' : 'Se resultatet'}</button>`, ratt); $('vidare').onclick = runda; $('vidare').focus({ preventScroll: true });
    };
    if (d) sen(() => svar(Math.random() < .8 ? ratt : ratt === '>' ? '<' : '>'), 1500); else $('panel').querySelectorAll('[data-j]').forEach(k => { k.onclick = () => svar(k.dataset.j); });
  }
  function slut() { fas = 'slut'; const v = poang[0] === poang[1] ? -1 : poang[0] > poang[1] ? 0 : 1; vann = v; visa(`<p class="utrop">${PX.vann(val, v)}</p><p>${Math.max(...poang)} mot ${Math.min(...poang)}</p><button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true }); }

  /* ---------- Allt som syns ---------- */
  function visa(h, tecken) {
    $('spel').dataset.fas = fas; $('stall').innerHTML = `<div class="stallning">${[0, 1].map(i => `<div class="${(fas === 'slut' ? vann === i : fas === 'jamfor' ? svarar === i : fas === 'klar' ? vann === i : r.tur === i) ? 'tur' : ''}"><span>${namn(i)}</span><b>${poang[i]}</b></div>`).join('')}</div><p class="rundan">Runda ${nr} av ${Hogst.RUNDOR}</p>`; $('panel').innerHTML = h;
    const lagger = fas === 'lagg' && !dator(r.tur), N = Hogst.NIVAER[r.sorten];
    ov.innerHTML = `${r.brad.map((b, i) => `<div class="brad s${i} ${r.sorten}">${N.html(b.map((t, j) => t === null ? `<button type="button" class="plats" data-r="${i},${j}"${lagger ? '' : ' disabled'} aria-label="Tom ruta hos ${namn(i).toLowerCase()}"></button>` : `<span class="kortet${extra && extra[0] === i && extra[1] === j && fas !== 'klar' ? ' nytt' : ''}">${t}</span>`))}</div>`).join('')}<div class="mitten">${tecken ? `<b class="tecken">${tecken.replace('<', '&lt;')}</b>` : r.kort ? `<span class="kortet draget s${r.tur}k">${r.kort}</span>` : fas === 'dra' ? '<span class="kortlek"></span>' : fas === 'jamfor' ? '<b class="tecken">?</b>' : ''}</div>`;
    const c = plan.getContext('2d'); c.drawImage(salen, 0, 0); if (fas === 'klar' && vann >= 0 || fas === 'slut' && vann >= 0) krona(c, vann ? 341 : 61, 46);
  }
})();
