/* Räkneregler: ritar sidan och sparar framsteg. Reglerna finns i regler.js och nivåerna i steg.js.
   Sparas i webbläsaren (pm-rakneregler): valt steg, vem som räknar och antal felfria per steg. Inga elevuppgifter. */
(() => {
  const $ = id => document.getElementById(id);
  const MAL = 5, NYCKEL = 'pm-rakneregler';

  /* ---------- Sparade val ---------- */
  let val = { steg: 0, raknar: 'jag', felfria: {} };
  try { val = { ...val, ...JSON.parse(Demo.minne.getItem(NYCKEL)) }; } catch (e) { /* första gången */ }
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
  // En länk som slutar på ?steg=5 öppnar steg 5
  const lank = +new URLSearchParams(location.search).get('steg');
  if (STEG[lank - 1]) val.steg = lank - 1;
  if (!STEG[val.steg]) val.steg = 0;

  /* ---------- Läget i uppgiften ---------- */
  let ko = [], nu, rad, vantar, felfri, forsok, tips, klar;
  /* vantar = det eleven har valt men inte räknat ut än: { id, varde, nasta } */

  function sag(text, sort = '') { const s = $('sager'); s.className = 'sager' + (sort && ' ar-' + sort); s.textContent = text; }

  function nyUppgift() {
    if (!ko.length) ko = Uppgift.ny(STEG[val.steg]);
    nu = ko.shift(); rad = nu.rad; vantar = null; felfri = true; tips = 0; klar = false;
    $('kedja').innerHTML = '';
    nyRad(rad);
    sag((nu.par ? 'Samma tal som nyss, men nu med parentes. ' : '') + 'Tryck på det som ska räknas först.');
    knappar();
  }
  function knappar() {
    $('ledtrad').disabled = klar || !!vantar;
    $('ny').className = 'pt-knapp' + (klar ? '' : ' pt-knapp--sekundar');
    $('ny').textContent = klar ? 'Nästa uppgift' : 'Ny uppgift';
  }

  /* ---------- Rita ett uttryck ----------
     lage 'aktiv' = det går att trycka, 'last' = vanlig text. vald = det som räknades på raden. */
  const ORD = { '+': 'plus', '−': 'minus', '·': 'gånger' };
  function rita(l, lage, vald) {
    const aktiv = lage === 'aktiv';
    const ensam = x => Regler.ensamt(x);
    const lista = x => x.map((d, i) => {
      const ut = del(d);
      // Markera talen på båda sidor om tecknet som räknades
      const nara = vald !== undefined && [x[i - 1], x[i + 1]].some(o => o && o.t === 'o' && o.id === vald);
      return nara || d.id === vald && vald !== undefined ? `<span class="bit vald">${ut}</span>` : ut;
    }).join('');
    const del = d => {
      if (d.t === 'n') return d.ny && lage === 'fraga' ? '<input class="pt-svar svarsruta" id="svar" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="Vad blir det?">' : `<span class="${d.ny ? 'nytt' : ''}">${d.v}</span>`;
      if (d.t === 'o') return aktiv ? `<button type="button" class="op" data-id="${d.id}" data-tecken="${d.v}" aria-label="${ORD[d.v]}"></button>` : `<span class="op">${d.v}</span>`;
      if (d.t === 'p') return `<span class="bit">(${lista(d.e)})</span>`;
      if (d.t === 'f') {
        const redo = ensam(d.a) && ensam(d.b), a = `<span class="bit">${lista(d.a)}</span>`, b = `<span class="bit">${lista(d.b)}</span>`, s = '<span class="streck"></span>';
        if (aktiv && redo) return `<button type="button" class="helt brak" data-id="${d.id}" aria-label="${d.a[0].v} delat med ${d.b[0].v}">${a}${s}${b}</button>`;
        return `<span class="brak">${a}${aktiv ? `<button type="button" class="strecket" data-id="${d.id}" aria-label="bråkstrecket">${s}</button>` : s}${b}</span>`;
      }
      const bas = del(d.b);
      if (aktiv && d.b.t === 'n') return `<button type="button" class="helt" data-id="${d.id}" aria-label="${d.b.v} upphöjt till ${d.x}"><span class="pot">${bas}<sup>${d.x}</sup></span></button>`;
      return `<span class="pot">${bas}${aktiv ? `<button type="button" class="pot-exp" data-id="${d.id}" data-tecken="${d.x}" aria-label="upphöjt till ${d.x}"></button>` : `<sup>${d.x}</sup>`}</span>`;
    };
    return lista(l);
  }

  function nyRad(l, lage = Regler.ensamt(l) ? 'last' : 'aktiv') {
    const r = document.createElement('div'), forst = !$('kedja').children.length;
    r.className = 'rad';
    r.innerHTML = `<span>${forst ? '' : '='}</span><div class="uttr">${rita(l, lage)}${lage === 'fraga' ? '<button type="button" class="ok" id="ok">Rätta</button>' : ''}</div>`;
    $('kedja').append(r);
    if (!forst) r.scrollIntoView({ block: 'nearest' });
    return r;
  }
  const sista = () => $('kedja').lastElementChild;

  /* ---------- Eleven väljer vad som ska räknas ---------- */
  function valj(id, knapp) {
    const svar = Regler.far(rad, id);
    if (!svar.ok) {
      felfri = false; sag(svar.skal, 'fel');
      knapp.classList.remove('skaka'); void knapp.offsetWidth; knapp.classList.add('skaka');
      return;
    }
    const nasta = Regler.rakna(rad, id).rad;
    sista().classList.add('ar-gammal');
    sista().querySelector('.uttr').innerHTML = rita(rad, 'last', id);
    vantar = { id, varde: svar.varde, nasta }; forsok = 0;
    if (val.raknar === 'datorn') return vidare();
    nyRad(nasta, 'fraga');
    sag('Rätt val! Vad blir det?');
    knappar(); $('svar').focus();
  }

  function ratta() {
    const f = $('svar'), text = f.value.trim().replace('−', '-');
    if (!/^-?\d+$/.test(text)) { f.focus(); return; }
    if (+text === vantar.varde) { sista().remove(); return vidare(); }
    forsok++;
    f.classList.add('ar-fel'); f.select();
    if (forsok < 3) return sag(Regler.felsvar(rad, vantar.id, +text), 'fel');
    // Efter tre försök fyller datorn i, så att eleven kommer vidare med ordningen
    const v = vantar.varde; sista().remove(); vidare(`Det blir ${v}. `);
  }

  function vidare(forst = '') {
    rad = vantar.nasta; vantar = null; tips = 0;
    const r = nyRad(rad);
    if (!Regler.ensamt(rad)) { sag(forst + 'Vad ska räknas nu?'); knappar(); r.querySelector('button')?.focus({ preventScroll: true }); return; }
    klar = true;
    const fore = val.felfria[val.steg] || 0;
    if (felfri) { val.felfria[val.steg] = fore + 1; spara(); }
    sag(forst + (!felfri ? 'Klart! Prova en till och se om ordningen sitter direkt.'
      : fore + 1 === MAL ? (STEG[val.steg + 1] ? 'Fem felfria! Du är redo för nästa steg.' : 'Fem felfria! Du kan alla räkneregler.')
      : 'Rätt! Du valde rätt ordning hela vägen.'), 'ratt');
    knappar(); prickar(); trappan(); $('ny').focus({ preventScroll: true });
  }

  /* ---------- Ledtråd: först regeln, sedan platsen ---------- */
  function hjalp() {
    const l = Regler.ledtrad(rad); felfri = false; tips++;
    sag(tips === 1 ? l.text : l.text + ' Börja med det som är markerat.');
    if (tips > 1) sista().querySelector(`[data-id="${l.id}"]`).classList.add('tips');
  }

  /* ---------- Trappan och framstegen ---------- */
  const chip = s => `<span class="pt-badge ak${s.ak}">Åk ${s.ak}</span>`;
  function trappan() {
    $('trapptitel').textContent = matchMedia('(max-width: 900px)').matches ? `Steg ${val.steg + 1} av ${STEG.length}` : 'Trappan';
    let grupp = '';
    $('stegen').innerHTML = STEG.map((s, i) => {
      const n = val.felfria[i] || 0, rubrik = s.grupp !== grupp ? `<h3>${grupp = s.grupp}</h3>` : '';
      return `${rubrik}<button type="button" class="steg${n >= MAL ? ' ar-klart' : ''}" data-steg="${i}" aria-pressed="${i === val.steg}">
        <span class="steg__nr" style="--farg: var(--ak${s.ak})">${n >= MAL ? '✓' : i + 1}</span><span>${s.namn}${n ? `<small>${n >= MAL ? 'Klart' : `${n} av ${MAL} felfria`}</small>` : ''}</span>${chip(s)}</button>`;
    }).join('');
  }
  function prickar() {
    const n = Math.min(MAL, val.felfria[val.steg] || 0);
    $('prickar').innerHTML = Array.from({ length: MAL }, (_, i) => `<i class="${i < n ? 'pa' : ''}"></i>`).join('') + `<span>${n >= MAL ? 'Steget är klart' : `${n} av ${MAL} felfria`}</span>`;
  }
  function raknare() { document.querySelectorAll('[data-raknar]').forEach(k => k.setAttribute('aria-pressed', k.dataset.raknar === val.raknar)); }
  function visaSteg() {
    const s = STEG[val.steg];
    $('stegnamn').textContent = s.namn; $('stegnytt').innerHTML = chip(s) + s.nytt;
    const potens = /\^/.test([].concat(...s.uttryck).join());
    $('hur').textContent = $('inforubrik').textContent = potens ? 'Så fungerar potenser' : 'Räkneordningen'; $('infopotens').hidden = !potens;
    $('ova').style.setProperty('--farg', `var(--ak${s.ak})`);
    ko = []; trappan(); prickar(); raknare(); nyUppgift();
  }

  /* ---------- Knappar ---------- */
  $('kedja').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.id === 'ok') ratta(); else valj(+k.dataset.id, k);
  });
  $('kedja').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'svar') { e.preventDefault(); ratta(); } });
  $('kedja').addEventListener('input', e => e.target.classList.remove('ar-fel'));
  $('ny').onclick = nyUppgift;
  $('ledtrad').onclick = hjalp;
  $('hur').onclick = () => { $('info').showModal(); $('info').scrollTop = 0; };
  $('info').onclick = e => { if (e.target === $('info')) $('info').close(); };   // tryck utanför rutan
  $('stegen').onclick = e => {
    const k = e.target.closest('[data-steg]'); if (!k) return;
    val.steg = +k.dataset.steg; spara();
    if (smal.matches) $('trappa').open = false;
    visaSteg();
  };
  document.querySelectorAll('[data-raknar]').forEach(k => k.onclick = () => {
    val.raknar = k.dataset.raknar; spara(); raknare();
    // Byter eleven till datorn mitt i en uträkning fyller datorn i den
    if (vantar && val.raknar === 'datorn') { sista().remove(); vidare(); }
  });
  const smal = matchMedia('(max-width: 900px)');
  const bredd = () => { $('trappa').open = !smal.matches; trappan(); };
  smal.addEventListener('change', bredd);
  bredd(); visaSteg();
})();
