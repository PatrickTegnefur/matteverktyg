/* Bygg muren: sidan. Reglerna finns i spel.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, tal } = PX, brak = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;
  const text = s => s.visa === 'brak' ? brak(s.t, s.n) : s.visa === 'decimal' ? tal(s.t / s.n) : `${100 * s.t / s.n}\u00A0%`;
  let val, p, fas = '', borjar = 0, sagt = '', tid = 0, rad = null, forsok = 0, ny = null, valt = null;
  const dator = i => val.mot === 'dator' && i === 1, N = () => Mur.NIVAER[p.niva], DEL = { 8: 'åttondelar', 12: 'tolftedelar', 20: 'procent' };

  const s = PX.sida({
    namn: 'Bygg muren', titel: 'BYGG MUREN', under: 'Lägg stenarna så att varje rad blir exakt en hel.', minne: 'pm-mur',
    grupper: [
      { id: 'niva', namn: 'Välj stenar', val: [['attondelar', 'Åttondelar', 'Halvor, fjärdedelar och åttondelar'], ['tolftedelar', 'Tolftedelar', 'Halvor, tredjedelar, sjättedelar med mera'], ['procent', 'Blandat', 'Bråk, decimaltal och procent']] },
      { id: 'mot', namn: 'Vem spelar du mot?', val: [['kompis', 'En kompis', 'På samma dator'], ['dator', 'Datorn', 'Öva på egen hand']] }
    ],
    regler: v => ['Två stenar kommer fram. Den som står på tur väljer en, och den andra spelaren får den som blir kvar.', 'Lägg stenen i en av dina fyra rader. En full rad är exakt en hel.', `Svara på hur stor del som saknas i raden${v.niva === 'procent' ? ', i procent' : ''}. Vid två fel ramlar stenen ner.`, 'En sten som inte får plats går förlorad.', 'Först med fyra fulla rader vinner. Tänk på vad du ger bort!'],
    starta: v => { val = { ...v }; borjar = 0; nytt(); }, vy: (c, b, h) => { PX.himmel(c, b, h); const y = Math.round(h * .68); PX.gras(c, 0, y, b, h - y); for (const x of [6, b - 76]) { const T = (a, d, br, ho) => { PX.ruta(c, PX.K, x + a, y - d, br, ho); PX.ruta(c, '#B9C0D0', x + a + 2, y - d + 2, br - 4, ho - 2); PX.ruta(c, '#8C93A8', x + a + br - 8, y - d + 2, 6, ho - 2); for (let i = 0; i < br - 6; i += 10) { PX.ruta(c, PX.K, x + a + i, y - d - 7, 8, 9); PX.ruta(c, '#B9C0D0', x + a + i + 2, y - d - 5, 4, 7); } }; T(10, 44, 50, 52); T(0, 66, 22, 74); T(48, 66, 22, 74); PX.ruta(c, PX.K, x + 27, y - 18, 16, 26); PX.ruta(c, '#7A4524', x + 29, y - 16, 12, 24); } }
  });
  function nytt() { clearTimeout(tid); p = Mur.nytt(val.niva, borjar); sagt = ''; ny = null; s.visa('spel'); steg(); }
  $('avsluta').onclick = () => { clearTimeout(tid); fas = ''; s.hem(); };

  function ritaMurar() {
    const n = N().delar, stang = fas === 'lagg' && !dator(p.tur);
    $('murar').innerHTML = [0, 1].map(i => `<section class="mur${p.vinnare === null && p.tur === i ? ' tur' : ''}${stang && p.tur === i ? ' kan' : ''}"><h3>${PX.namn(val, i)}</h3><div class="borg">${p.murar[i].map((r, k) => {
      const har = p.tur === i && rad === k && fas === 'svar', alla = har ? [...r, p.sten] : r, sum = alla.reduce((a, q) => a + Mur.langd(N(), q), 0);
      return `<button type="button" class="murrad${sum === n ? ' hel' : ''}${har ? ' vald' : ''}" data-mur="${i}" data-rad="${k}"${stang && p.tur === i && sum < n ? '' : ' disabled'} aria-label="Rad ${k + 1}, ${alla.length ? alla.length + ' stenar' : 'tom'}">${har && forsok ? `<span class="streck" style="--n:${n}"></span>` : ''}${alla.map((q, z) => { const l = Mur.langd(N(), q); return `<span class="sten${l / n < .14 ? ' liten' : ''}${l / n < .07 ? ' smal' : ''}${z === alla.length - 1 && ny === i + ',' + k ? ' ny' : ''}" style="width:${100 * l / n}%">${l / n < .07 ? text(q).replace('\u00A0', '<br>') : text(q)}</span>`; }).join('')}</button>`;
    }).join('')}</div><p class="spill">${p.spill[i] ? `${p.spill[i]} ${p.spill[i] === 1 ? 'sten' : 'stenar'} i högen` : ''}</p></section>`).join('');
  }
  function visa(h) { $('stall').innerHTML = PX.stallning(val, [0, 1].map(i => `${Mur.hela(p, i)} av ${Mur.RADER}`), p.vinnare === null ? p.tur : p.vinnare); $('panel').innerHTML = (sagt || '') + h; ritaMurar(); }
  const vem = i => dator(i) ? 'Datorn' : val.mot === 'dator' ? 'Du' : PX.namn(val, i);
  /* Går vidare efter varje sten: välj en ny, lägg den man har fått, eller slut */
  function steg() {
    rad = null; forsok = 0; clearTimeout(tid);
    if (p.vinnare !== null) { fas = 'slut'; visa(`<p class="utrop">${PX.vann(val, p.vinnare)}</p><p>Muren är klar, och varje rad är exakt en hel.</p><button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true }); return; }
    const i = p.tur, d = dator(i);
    if (p.fas === 'valj') {
      fas = 'valj'; valt = null; const knappar = () => `<div class="valet">${p.par.map((q, k) => `<button type="button" class="stenknapp${valt === k ? ' valt' : ''}" data-sten="${k}"${d ? ' disabled' : ''}>${text(q)}</button>`).join('')}</div>`, rubrik = `<h4>${vem(i)} väljer en sten</h4>`;
      visa(`${rubrik}${knappar()}<p>${d ? 'Du får den som blir kvar.' : val.mot === 'dator' ? 'Datorn får den som blir kvar.' : `${vem(1 - i)} får den som blir kvar.`}</p>`); if (d) tid = setTimeout(() => { valt = Mur.datornValjer(p); visa(rubrik + knappar()); tid = setTimeout(() => { Mur.valj(p, valt); sagt = ''; steg(); }, 900); }, 1100); return;
    }
    const plats = Mur.ryms(p, i, p.sten).some(Boolean), sten = `<div class="stenknapp ensam">${text(p.sten)}</div>`; fas = 'lagg';
    if (!plats) { fas = 'full'; visa(`<h4>${vem(i)} får inte plats</h4>${sten}<p>Stenen är för stor för alla rader och hamnar i högen.</p><button class="knapp stor" type="button" id="vidare">Gå vidare</button>`); const v = () => { clearTimeout(tid); Mur.lagg(p, null); sagt = ''; steg(); }; $('vidare').onclick = v; $('vidare').focus({ preventScroll: true }); if (d) tid = setTimeout(v, 2200); return; }
    visa(`<h4>${d ? 'Datorn lägger sin sten' : val.mot === 'dator' ? 'Lägg din sten' : vem(i) + ', lägg din sten'}</h4>${sten}${d ? '' : '<p>Klicka på en rad i din mur.</p>'}<p id="fel"></p>`);
    if (d) tid = setTimeout(() => { const r = Mur.bastaRad(p, i, p.sten).rad; ny = i + ',' + r; Mur.lagg(p, r); sagt = ''; steg(); ny = null; }, 1100);
  }
  $('panel').addEventListener('click', e => { const k = e.target.closest('[data-sten]'); if (!k || fas !== 'valj' || dator(p.tur)) return; Mur.valj(p, Number(k.dataset.sten)); sagt = ''; steg(); });
  $('murar').onclick = e => {
    const k = e.target.closest('[data-rad]'); if (!k || fas !== 'lagg' || dator(p.tur) || Number(k.dataset.mur) !== p.tur) return; const r = Number(k.dataset.rad), kvar = Mur.saknas(p, p.tur, r) - Mur.langd(N(), p.sten);
    if (kvar < 0) { $('fel').textContent = 'Stenen är för stor för den raden. Välj en annan.'; return; }
    rad = r; ny = p.tur + ',' + r; if (kvar === 0) { const i = p.tur; Mur.lagg(p, r); sagt = `<p class="hjalp">${vem(i)} fyllde en hel rad!</p>`; steg(); } else { fas = 'svar'; fraga(''); } ny = null;
  };
  /* Svaret godtas i alla former, till exempel 2/8 för 1/4 */
  function fraga(hj) {
    const i = p.tur, n = N().delar, kvar = Mur.saknas(p, i, rad) - Mur.langd(N(), p.sten), proc = N().svar === 'procent'; sagt = hj;
    visa(`${hj ? '' : '<h4>Hur stor del saknas i raden?</h4>'}<div id="svar"></div>`);
    PX.svar($('svar'), { mall: proc ? '<span><i data-falt="Procent"></i> %</span>' : '<span class="svarsbrak"><i data-falt="Täljare"></i><i data-falt="Nämnare"></i></span>', klar: v => {
      const svar = proc ? PX.varde(v[0]) / 100 : Number(v[0]) / Number(v[1]); let a = kvar, b = n; for (let k = 2; k <= a; k++) while (a % k === 0 && b % k === 0) { a /= k; b /= k; } const ratt = proc ? `${100 * kvar / n} %` : brak(a, b);
      if (Math.abs(svar - kvar / n) < 1e-9) { Mur.lagg(p, rad); sagt = `<p class="hjalp">Rätt, det saknas ${ratt}.</p>`; steg(); }
      else if (!forsok++) fraga(`<p class="hjalp">Inte riktigt. ${proc ? 'Skriv alla stenar i procent. Varje streck är 5 %. Hur mycket saknas?' : `Räkna i ${DEL[n]}, som strecken visar.`}</p>`);
      else { Mur.lagg(p, null); sagt = `<p class="hjalp">Stenen ramlade ner. Det skulle ha saknats ${ratt}.</p>`; steg(); }
    } });
  }
})();
