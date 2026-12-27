/* Räkneregler: ritar sidan och sparar framsteg. Reglerna finns i regler.js och nivåerna i steg.js.
   Sparas i webbläsaren (pm-rakneregler): valt steg, vem som räknar och antal felfria per steg. Inga elevuppgifter. */
(() => {
  const $ = id => document.getElementById(id);
  const MAL = 5, NYCKEL = 'pm-rakneregler';

  /* ---------- Sparade val ---------- */
  let val = { steg: 0, raknar: 'jag', lador: false, felfria: {} };
  try { val = { ...val, ...JSON.parse(Demo.minne.getItem(NYCKEL)) }; } catch (e) { /* första gången */ }
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
  // En länk som slutar på ?steg=5 öppnar steg 5
  const lank = +new URLSearchParams(location.search).get('steg');
  if (STEG[lank - 1]) val.steg = lank - 1;
  if (!STEG[val.steg]) val.steg = 0;

  /* ---------- Läget i uppgiften ---------- */
  let ko = [], nu, rad, vantar, felfri, forsok, tips, klar, valda = [], ladhjalp;
  const algebra = () => STEG[val.steg].typ === 'algebra';
  const fardig = l => algebra() ? Algebra.klar(l) : Regler.ensamt(l);
  /* vantar = det eleven har valt men inte räknat ut än: { falt: { nummer: { varde, fel(svar) } }, nasta }.
     valda = det som är markerat på raden: nummer på uträkningar, eller i algebran grupper av termer */

  function sag(text, sort = '') { const s = $('sager'); s.className = 'sager' + (sort && ' ar-' + sort); s.textContent = text; }

  function nyUppgift() {
    if (!ko.length) ko = Uppgift.ny(STEG[val.steg]);
    nu = ko.shift(); rad = nu.rad; vantar = null; felfri = true; tips = 0; klar = false; valda = []; ladhjalp = false;
    $('kedja').innerHTML = '';
    $('givet').hidden = !nu.x; $('givet').textContent = nu.x ? `x = ${nu.x}` : '';
    nyRad(rad);
    sag(nu.x ? `Räkna ut värdet när x är ${nu.x}. Tryck på x för att byta ut det.` : algebra() ? uppmaning() : (nu.par ? 'Samma tal som nyss, men nu med parentes. ' : '') + 'Tryck på det som ska räknas först.');
    knappar();
  }
  function knappar() {
    const visa = val.lador || ladhjalp;
    $('lador').hidden = !algebra(); $('lador').setAttribute('aria-pressed', visa); $('lador').textContent = visa ? 'Dölj lådor' : 'Visa lådor';
    $('kedja').classList.toggle('visa-lador', algebra() && visa);
    $('ledtrad').disabled = klar || !!vantar;
    $('ny').className = 'pt-knapp' + (klar ? '' : ' pt-knapp--sekundar');
    $('ny').textContent = klar ? 'Nästa uppgift' : 'Ny uppgift';
  }

  /* ---------- Rita ett uttryck ----------
     lage 'aktiv' = det går att trycka, 'last' = vanlig text. vald = det är markerat på raden. */
  const ORD = { '+': 'plus', '−': 'minus', '·': 'gånger' };
  function ruta(av, tecken = false) {
    const f = `<input class="pt-svar svarsruta" data-av="${av}" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="Vad blir det?">`;
    return tecken ? `<button type="button" class="valjtecken" data-tecken-av="${av}" aria-label="Välj plus eller minus">±</button>${f}` : f;
  }
  function rita(l, lage, vald = []) {
    const aktiv = lage === 'aktiv';
    const ensam = x => Regler.ensamt(x);
    const lista = x => x.map((d, i) => {
      const ut = del(d);
      // Markera talen på båda sidor om tecknet som räknades
      const nara = [x[i - 1], x[i + 1]].some(o => o && o.t === 'o' && vald.includes(o.id));
      return nara || vald.includes(d.id) ? `<span class="bit vald">${ut}</span>` : ut;
    }).join('');
    const del = d => {
      if (d.t === 'n') return d.ny && lage === 'fraga' ? ruta(d.av) : `<span class="${d.ny ? 'nytt' : ''}">${d.v}</span>`;
      if (d.t === 'x') return aktiv ? `<button type="button" class="helt bokstav" data-id="${d.id}" aria-label="x">x</button>` : '<span class="bokstav">x</span>';
      if (d.t === 'o' && d.dold) return '';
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

  function nyRad(l, lage = fardig(l) ? 'last' : 'aktiv') {
    const r = document.createElement('div'), forst = !$('kedja').children.length;
    r.className = 'rad';
    r.innerHTML = `<span>${forst ? '' : '='}</span><div class="uttr">${(algebra() ? ritaTermer : rita)(l, lage)}${lage === 'fraga' ? '<button type="button" class="ok" id="ok">Rätta</button>' : ''}</div>`;
    $('kedja').append(r);
    if (!forst) r.scrollIntoView({ block: 'nearest' });
    return r;
  }
  const sista = () => $('kedja').lastElementChild;

  const rutor = () => [...sista().querySelectorAll('.svarsruta')];

  /* ---------- Eleven väljer vad som ska räknas ----------
     Finns det mer att räkna på samma rad får eleven välja det också, eller trycka på Räkna ut. */
  function valj(id, knapp) {
    const svar = Regler.far(rad, id);
    if (!svar.ok) {
      felfri = false; sag(svar.skal, 'fel');
      knapp.classList.remove('skaka'); void knapp.offsetWidth; knapp.classList.add('skaka');
      return;
    }
    if (svar.byt) { las(rita(rad, 'last', [id])); vantar = { nasta: Regler.rakna(rad, id).rad }; return vidare('Nu är x utbytt. '); }
    if (valda.includes(id)) valda = valda.filter(v => v !== id);
    else if (Regler.krock(rad, id, valda)) return sag('Talet är redan med i en uträkning. Ta en i taget där.');
    else valda = [...valda, id];
    if (valda.length && !Regler.fler(rad, valda).length) return raknaUt();
    sista().querySelector('.uttr').innerHTML = rita(rad, 'aktiv', valda) + (valda.length ? KLARKNAPP : '');
    sista().querySelector(`[data-id="${id}"]`).focus({ preventScroll: true });
    sag(valda.length ? MER : 'Vad ska räknas nu?');
  }
  const KLARKNAPP = '<button type="button" class="ok" id="raknaut">Räkna ut</button>';
  const MER = 'Rätt! Kan mer räknas på samma rad? Annars trycker du på Räkna ut.';

  function raknaUt() {
    const fore = rad, falt = {};
    if (algebra()) {
      const { rad: nasta, varden } = Algebra.flera(rad, valda);
      valda.forEach((g, nr) => falt[nr] = { varde: varden[nr], fel: s => Algebra.felsvar(fore, g, s) });
      las(ritaTermer(rad, 'last', valda.flat())); vantar = { falt, nasta };
    } else {
      valda.forEach(id => falt[id] = { varde: Regler.far(rad, id).varde, fel: s => Regler.felsvar(fore, id, s) });
      las(rita(rad, 'last', valda)); vantar = { falt, nasta: Regler.rakna(rad, valda).rad };
    }
    forsok = 0;
    if (val.raknar === 'datorn') return vidare();
    nyRad(vantar.nasta, 'fraga');
    sag(rutor().length > 1 ? 'Rätt val! Räkna ut båda. Vad blir det?'.replace('båda', rutor().length > 2 ? 'alla' : 'båda') : 'Rätt val! Vad blir det?');
    knappar(); rutor()[0].focus();
  }
  function las(html) { sista().classList.add('ar-gammal'); sista().querySelector('.uttr').innerHTML = html; }

  /* Rättar alla rutor på raden. Rätta rutor låses, så att eleven bara ändrar det som blev fel. */
  function ratta() {
    const kvar = rutor().filter(f => !f.disabled);
    const tecken = f => sista().querySelector(`[data-tecken-av="${f.dataset.av}"]`);
    const svar = f => {
      let t = f.value.trim().replace('−', '-'); if (!/^[+-]?\d+$/.test(t)) return NaN;
      const k = tecken(f); return k && !/^[+-]/.test(t) ? (k.textContent === '−' ? -t : +t) : +t;
    };
    const tom = kvar.find(f => isNaN(svar(f))); if (tom) { tom.focus(); return; }
    const utan = kvar.find(f => tecken(f)?.textContent === '±' && !/^[+−-]/.test(f.value.trim()));
    if (utan) { sag('Välj också plus eller minus. Tecknet hör till termen.'); tecken(utan).focus(); return; }
    const fel = kvar.filter(f => svar(f) !== vantar.falt[f.dataset.av].varde);
    kvar.filter(f => !fel.includes(f)).forEach(f => { f.disabled = true; f.classList.add('ar-ratt'); if (tecken(f)) tecken(f).disabled = true; });
    if (!fel.length) { sista().remove(); return vidare(); }
    forsok++;
    fel.forEach(f => f.classList.add('ar-fel'));
    if (forsok < 3) { sag(vantar.falt[fel[0].dataset.av].fel(svar(fel[0])), 'fel'); fel[0].select(); return; }
    // Efter tre försök fyller datorn i, så att eleven kommer vidare med ordningen
    const v = fel.map(f => String(vantar.falt[f.dataset.av].varde).replace('-', '−')).join(' och ');
    sista().remove(); vidare(`Det blir ${v}. `);
  }

  function vidare(forst = '') {
    rad = vantar.nasta; vantar = null; tips = 0; valda = [];
    const r = nyRad(rad);
    if (!fardig(rad)) { sag(forst + (algebra() ? uppmaning() : 'Vad ska räknas nu?')); knappar(); r.querySelector('button')?.focus({ preventScroll: true }); return; }
    klar = true;
    const id = STEG[val.steg].id, fore = val.felfria[id] || 0;
    if (felfri) { val.felfria[id] = fore + 1; spara(); }
    sag(forst + (!felfri ? algebra() ? 'Klart! Uttrycket går inte att förenkla mer. Prova en till.' : 'Klart! Prova en till och se om ordningen sitter direkt.'
      : fore + 1 === MAL ? (STEG[val.steg + 1] ? 'Fem felfria! Du är redo för nästa steg.' : 'Fem felfria! Du kan alla räkneregler.')
      : algebra() ? 'Rätt! Uttrycket går inte att förenkla mer.' : 'Rätt! Du valde rätt ordning hela vägen.'), 'ratt');
    knappar(); prickar(); trappan(); $('ny').focus({ preventScroll: true });
  }

  /* ---------- Algebra: samla termer och multiplicera in ---------- */
  const harParentes = () => rad.some(t => t.inre), harProdukt = () => rad.some(t => Algebra.sort(t) === 'produkt');
  function uppmaning() {
    if (harParentes()) return `Tryck på allt som ${rad.find(t => t.inre).f} ska multipliceras med.`;
    return harProdukt() ? 'Tryck på det som kan räknas ut.' : 'Tryck på två termer som går att slå ihop.';
  }
  function ritaTermer(l, lage, last = []) {
    const aktiv = lage === 'aktiv';
    // Tecknet hör till termen efter och ligger därför i samma låda: 8x − 5 + 2x är [8x] [− 5] [+ 2x]
    const tecken = (t, i) => i || t.s < 0 ? `<span class="tecken">${t.s < 0 ? '−' : '+'}</span>` : '';
    const text = t => Algebra.namn(t).replace('x', '<span class="bokstav">x</span>');
    const bit = (inne, attr, t, klass = '') => aktiv ? `<button type="button" class="helt term ${klass}" ${attr} aria-pressed="${klass.includes('vald')}">${inne}</button>` : `<span class="bit lada ${klass}">${inne}</span>`;
    return l.map((t, i) => {
      if (t.inre) return `${tecken(t, i)}<span class="bit${last.includes(i) ? ' vald' : ''}">${t.f}(${t.inre.map((u, j) => bit(tecken(u, j) + text(u), `data-inre="${j}"`, u, j ? '' : 'forst')).join('')})</span>`;
      if (t.ny && lage === 'fraga' && t.k) return `<span class="bit lada nylada">${t.produkt || !i ? tecken(t, i) + ruta(t.av) : ruta(t.av, true)}${t.x ? '<span class="bokstav">x</span>' : ''}</span>`;
      const inne = tecken(t, i) + (t.f ? `${t.f}<span class="op">·</span>${text(t)}` : text(t));
      return bit(inne, `data-term="${i}"`, t, (last.includes(i) ? 'vald' : t.ny && !aktiv ? 'nytt' : '') + (t.x ? '' : ' ar-tal'));
    }).join('') + (aktiv && l.some(t => t.inre) ? '<button type="button" class="ok" id="multin">Multiplicera in</button>' : '');
  }
  function valjTerm(k) {
    if (k.dataset.inre) { k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') !== 'true'); return; }
    const i = +k.dataset.term, grupp = valda.findIndex(g => g.includes(i));
    if (harParentes()) return sag('Multiplicera in i parentesen först. ' + uppmaning());
    if (!rad[i].f && harProdukt()) return sag('Räkna ut multiplikationerna först.');
    const oppen = valda.find(g => g.length < 2 && !rad[g[0]].f);       // en term som väntar på sin kamrat
    if (grupp >= 0) valda = valda.filter((_, nr) => nr !== grupp);      // tryck igen tar bort markeringen
    else if (oppen) {
      const svar = Algebra.sla(rad, oppen[0], i);
      if (!svar.ok) { felfri = false; valda = valda.filter(g => g !== oppen); ritaVal(i); return sag(svar.skal, 'fel'); }
      oppen.push(i);
    } else valda = [...valda, [i]];
    const vantarKamrat = valda.some(g => g.length < 2 && !rad[g[0]].f), upptagna = valda.flat();
    const mer = harProdukt() ? rad.some((t, j) => t.f && !upptagna.includes(j)) : Algebra.par(rad).some(p => !p.some(j => upptagna.includes(j)));
    if (valda.length && !vantarKamrat && !mer) return raknaUt();
    ritaVal(i, valda.length && !vantarKamrat);
    sag(vantarKamrat ? 'Tecknet framför hör till termen. Välj en term till av samma sort.' : valda.length ? MER : uppmaning());
  }
  function ritaVal(i, klart) {
    sista().querySelector('.uttr').innerHTML = ritaTermer(rad, 'aktiv', valda.flat()) + (klart ? KLARKNAPP : '');
    sista().querySelector(`[data-term="${i}"]`).focus({ preventScroll: true });
  }
  function multiplicera() {
    const i = rad.findIndex(t => t.inre), p = rad[i], saknas = p.inre.filter((t, j) => sista().querySelector(`[data-inre="${j}"]`).getAttribute('aria-pressed') !== 'true');
    if (saknas.length === p.inre.length) return sag(uppmaning());
    if (saknas.length) { felfri = false; return sag(`${p.f} ska multipliceras med varje term i parentesen. ${Algebra.medTecken(saknas[0])} saknas.`, 'fel'); }
    las(ritaTermer(rad, 'last', [i])); vantar = { nasta: Algebra.in(rad, i) }; vidare('Bra, alla termer är med. ');
  }

  /* ---------- Ledtråd: först regeln, sedan platsen ---------- */
  function hjalp() {
    if (valda.some(g => !algebra() || g.length > 1 || rad[g[0]].f)) {      // något är redan rätt valt
      sag(algebra() ? 'Det finns mer att räkna ut på samma rad.' : 'Plus och minus är som väggar. Det som står på varsin sida kan räknas på samma rad.');
      const mer = algebra() ? (harProdukt() ? rad.map((t, j) => t.f ? [j] : []) : Algebra.par(rad)).filter(p => !p.some(j => valda.flat().includes(j))).flat().map(j => `[data-term="${j}"]`) : Regler.fler(rad, valda).map(id => `[data-id="${id}"]`);
      if (mer.length) sista().querySelectorAll(mer.join()).forEach(k => k.classList.add('tips'));
      return;
    }
    const l = (algebra() ? Algebra : Regler).ledtrad(rad); felfri = false; tips++;
    sag(tips === 1 ? l.text : l.text + ' Börja med det som är markerat.');
    if (algebra()) { ladhjalp = true; knappar(); }   // första ledtråden visar också lådorna
    if (tips < 2) return;
    const marke = !algebra() ? `[data-id="${l.id}"]` : l.inre ? '[data-inre]' : l.plats.map(i => `[data-term="${i}"]`).join();
    sista().querySelectorAll(marke).forEach(k => k.classList.add('tips'));
  }

  /* ---------- Trappan och framstegen ---------- */
  const chip = s => `<span class="pt-badge ak${s.ak}">Åk ${s.ak}</span>`;
  function trappan() {
    $('trapptitel').textContent = matchMedia('(max-width: 900px)').matches ? `Steg ${val.steg + 1} av ${STEG.length}` : 'Trappan';
    let grupp = '';
    $('stegen').innerHTML = STEG.map((s, i) => {
      const n = val.felfria[s.id] || 0, rubrik = s.grupp !== grupp ? `<h3>${grupp = s.grupp}</h3>` : '';
      return `${rubrik}<button type="button" class="steg${n >= MAL ? ' ar-klart' : ''}" data-steg="${i}" aria-pressed="${i === val.steg}">
        <span class="steg__nr" style="--farg: var(--ak${s.ak})">${n >= MAL ? '✓' : i + 1}</span><span>${s.namn}${n ? `<small>${n >= MAL ? 'Klart' : `${n} av ${MAL} felfria`}</small>` : ''}</span>${chip(s)}</button>`;
    }).join('');
  }
  function prickar() {
    const n = Math.min(MAL, val.felfria[STEG[val.steg].id] || 0);
    $('prickar').innerHTML = Array.from({ length: MAL }, (_, i) => `<i class="${i < n ? 'pa' : ''}"></i>`).join('') + `<span>${n >= MAL ? 'Steget är klart' : `${n} av ${MAL} felfria`}</span>`;
  }
  function raknare() { document.querySelectorAll('[data-raknar]').forEach(k => k.setAttribute('aria-pressed', k.dataset.raknar === val.raknar)); }
  function visaSteg() {
    const s = STEG[val.steg];
    $('stegnamn').textContent = s.namn; $('stegnytt').innerHTML = chip(s) + s.nytt;
    $('hur').textContent = $('inforubrik').textContent = s.typ || s.x ? 'Så fungerar det' : s.info ? 'Så fungerar potenser' : 'Räkneordningen';
    document.querySelectorAll('[data-info]').forEach(r => r.hidden = r.dataset.info !== s.info);
    $('pemdas').hidden = s.typ === 'algebra';
    $('ova').style.setProperty('--farg', `var(--ak${s.ak})`);
    ko = []; trappan(); prickar(); raknare(); nyUppgift();
  }

  /* ---------- Knappar ---------- */
  $('kedja').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.id === 'ok') ratta();
    else if (k.id === 'raknaut') raknaUt();
    else if (k.id === 'multin') multiplicera();
    else if (k.dataset.teckenAv) { k.textContent = k.textContent === '+' ? '−' : '+'; k.classList.remove('ar-fel'); }
    else if (algebra()) valjTerm(k); else valj(+k.dataset.id, k);
  });
  $('kedja').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('svarsruta')) {
    e.preventDefault();
    const tom = rutor().find(f => !f.disabled && !f.value.trim()); if (tom) tom.focus(); else ratta();
  } });
  $('kedja').addEventListener('input', e => e.target.classList.remove('ar-fel'));
  $('ny').onclick = nyUppgift;
  $('ledtrad').onclick = hjalp;
  $('lador').onclick = () => { val.lador = !(val.lador || ladhjalp); ladhjalp = false; spara(); knappar(); };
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
