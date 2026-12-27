/* Balansmetoden: ritar sidan och sparar framsteg. Reglerna finns i ekvation.js och stegen i steg.js.
   Sparas i webbläsaren (pm-balansmetoden): valt steg, vem som räknar och antal felfria per steg. Inga elevuppgifter. */
(() => {
  const $ = id => document.getElementById(id);
  const MAL = 5, NYCKEL = 'pm-balansmetoden';

  /* ---------- Sparade val ---------- */
  let val = { steg: 0, raknar: 'jag', felfria: {} };
  try { val = { ...val, ...JSON.parse(Demo.minne.getItem(NYCKEL)) }; } catch (e) { /* första gången */ }
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
  // En länk som slutar på ?steg=3 öppnar steg 3
  const lank = +new URLSearchParams(location.search).get('steg');
  if (STEG[lank - 1]) val.steg = lank - 1;
  if (!STEG[val.steg]) val.steg = 0;

  /* ---------- Läget i uppgiften ----------
     rader = [{ e: ekvationen, at: åtgärden som gjordes sedan }]. vantar = nästa ekvation, medan eleven räknar. */
  let start, rader, vantar, op, felfri, tips, forsok, klar;
  const nu = () => rader[rader.length - 1];

  function sag(text, sort = '') { const s = $('sager'); s.className = 'sager' + (sort && ' ar-' + sort); s.textContent = text; }

  function nyUppgift() {
    const forra = start && JSON.stringify(start);
    do start = STEG[val.steg].ny(); while (JSON.stringify(start) === forra);
    rader = [{ e: start }]; vantar = null; op = ''; felfri = true; tips = 0; klar = false;
    rita(); sag('Vad kan du göra i båda led för att få x ensamt?'); knappar();
  }
  function knappar() {
    $('ledtrad').disabled = klar || !!vantar;
    $('angra').disabled = klar || (rader.length < 2 && !vantar);
    $('ny').className = 'pt-knapp' + (klar ? '' : ' pt-knapp--sekundar');
    $('ny').textContent = klar ? 'Nästa uppgift' : 'Ny uppgift';
  }

  /* ---------- Rita ---------- */
  const X = '<span class="bokstav">x</span>';
  const brak = (t, n) => `<span class="brak"><span class="bit">${t}</span><span class="streck"></span><span class="bit">${n}</span></span>`;
  const ruta = (plats, varde) => `<input class="pt-svar svarsruta" data-plats="${plats}" data-varde="${varde}" inputmode="numeric" autocomplete="off" maxlength="5" aria-label="Vad blir det?">`;
  /* fraga: { v|h: ledet före åtgärden }. De tal som ändrades och är kvar blir rutor att fylla i. */
  function ritaLed(l, sida, fore) {
    if (l.q > 1) return brak(ritaLed({ ...l, q: 1 }, sida, fore), l.q);
    if (l.f > 1) return `${fore && l.f !== fore.f ? ruta(sida + 'f', l.f) : l.f}(${ritaLed({ ...l, f: 1 })})`;
    // En term som bara skrevs till, som i 12 − 2x, är inget att räkna ut
    const ny = (nu, da) => fore && nu !== da && da !== 0;
    let x = '', tal = '';
    if (l.a) {
      const a = Math.abs(l.a), t = (a === 1 ? '' : ny(l.a, fore?.a) ? ruta(sida + 'a', a) : a) + X;
      x = l.n > 1 ? brak(t, l.n) : t;
    }
    // Bråk behöver eleven inte räkna ut, de visar bara varför vägen blev krånglig
    if (l.b || !l.a) tal = l.m > 1 ? brak(Math.abs(l.b), l.m) : ny(l.b, fore?.b) || fore?.m > 1 ? ruta(sida + 'b', Math.abs(l.b)) : Math.abs(l.b);
    return ihop(l, x, tal);
  }
  /* Sätter ihop x-termen och talet med tecken. 7 − 2x skrivs med talet först. */
  function ihop(l, x, tal) {
    const delar = [[x, l.a < 0], [tal, l.b < 0]].filter(d => d[0] !== '');
    if (l.a < 0 && l.b > 0) delar.reverse();
    return delar.map(([t, minus], i) => (i ? `<span class="op">${minus ? '−' : '+'}</span>` : minus ? '−' : '') + t).join('');
  }
  /* Raden där åtgärden syns i båda led: 3x + 2 − 2 = 14 − 2 */
  function ritaAtgard(l, { op, tal: t, x }) {
    const tal = x ? (t === 1 ? '' : t) + X : t < 0 ? op === '/' ? `−${-t}` : `(−${-t})` : t;
    const inne = ritaLed(l), flera = l.a && l.b && l.f === 1 && l.q === 1, ganger = `<span class="gjort">${l.f}<span class="op">·</span></span>`;
    if (op === 'in' && l.q > 1) return brak(ritaAtgard({ ...l, q: 1 }, { op }), l.q);
    if (op === 'in') return l.a ? `${ganger}${X}<span class="op">${l.b < 0 ? '−' : '+'}</span>${ganger}${Math.abs(l.b)}` : inne;
    if (op === '/') return `<span class="brak"><span class="bit">${inne}</span><span class="streck gjort"></span><span class="bit gjort">${tal}</span></span>`;
    return `${op === '·' && flera ? `(${inne})` : inne}<span class="gjort"><span class="op">${op}</span>${tal}</span>`;
  }
  const rad = (v, h, klass = '', slut = '') => `<div class="ekv ${klass}"><span class="led led--v">${v}</span><span class="lika">=</span><span class="led">${h}${slut}</span></div>`;

  const OPS = [['+', 'Addera', '+'], ['−', 'Subtrahera', '−'], ['·', 'Multiplicera med', '·'], ['/', 'Dividera med', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="1.5" width="8" height="7" rx="1.5"/><path d="M4 12h16"/><rect x="8" y="15.5" width="8" height="7" rx="1.5"/></svg>']];
  const valjare = () => `<div class="atgard" id="atgard"><span class="atgard__namn">Gör i båda led</span>
      <span class="atgard__op" role="group" aria-label="Räknesätt">${OPS.map(([o, namn, bild]) => `<button type="button" data-op="${o}" aria-label="${namn}" aria-pressed="${o === op}">${bild}</button>`).join('')}</span>
      <input class="pt-svar" id="tal" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="Tal">${start.h.a ? `<button type="button" class="tillagg" data-skriv="x" aria-label="Skriv x">${X}</button><button type="button" class="tillagg" data-skriv="−" aria-label="Gör talet negativt">±</button>` : ''}<button type="button" class="ok" id="gor">Gör</button>${nu().e.v.f > 1 ? '<span class="atgard__namn">Eller skriv om vänsterledet</span><button type="button" class="ok" id="in">Multiplicera in</button>' : ''}</div>`;

  function rita() {
    $('kedja').innerHTML = rader.map(({ e, at }, i) => {
      const sista = i === rader.length - 1;
      return rad(ritaLed(e.v), ritaLed(e.h), sista && !at ? 'ar-nu' : 'ar-gammal') + (at ? rad(ritaAtgard(e.v, at), ritaAtgard(e.h, at), 'ar-mellan') : '');
    }).join('')
      + (vantar ? rad(ritaLed(vantar.v, 'v', nu().e.v), ritaLed(vantar.h, 'h', nu().e.h), 'ar-nu', '<button type="button" class="ok" id="ok">Rätta</button>') : klar ? '' : valjare());
    if (rader.length > 1 || vantar) $('kedja').lastElementChild.scrollIntoView({ block: 'nearest' });
  }
  const rutor = () => [...$('kedja').querySelectorAll('.svarsruta')];

  /* ---------- Eleven gör en åtgärd ---------- */
  function gor() {
    const f = $('tal'), text = f.value.replace(/\s/g, '').replace('-', '−').toLowerCase();
    if (!op) return sag('Välj ett räknesätt först.');
    const delar = text.match(/^(−?)(\d*)(x?)$/);
    if (!delar || !delar[2] && !delar[3]) { sag('Skriv vilket tal du vill använda.'); return f.focus(); }
    const at = { op, tal: (delar[1] ? -1 : 1) * (delar[2] || 1), x: !!delar[3] }, svar = Ekvation.gor(nu().e, at);
    if (!svar.ok) { felfri = false; sag(svar.skal, 'fel'); return f.select(); }
    genomfor(at, svar);
  }
  function genomfor(at, svar) {
    nu().at = at; nu().svar = svar; vantar = svar.ny; forsok = 0; op = '';
    if (!svar.narmare || svar.brak) felfri = false;
    if (val.raknar === 'datorn') return vidare();
    rita(); if (!rutor().length) return vidare();
    knappar(); sag(rutor().length > 1 ? 'Räkna ut alla rutor. Vad blir det?' : 'Räkna ut. Vad blir det?'); rutor()[0].focus();
  }

  /* Rättar rutorna. Rätta rutor låses, så att eleven bara ändrar det som blev fel. */
  function ratta() {
    const kvar = rutor().filter(f => !f.disabled), tom = kvar.find(f => !/^\d+$/.test(f.value.trim()));
    if (tom) return tom.focus();
    const fel = kvar.filter(f => +f.value !== +f.dataset.varde);
    kvar.filter(f => !fel.includes(f)).forEach(f => { f.disabled = true; f.classList.add('ar-ratt'); });
    if (!fel.length) return vidare();
    forsok++; fel.forEach(f => f.classList.add('ar-fel'));
    if (forsok < 3) {
      const [sida, del] = fel[0].dataset.plats;
      sag(Ekvation.felsvar(Math.abs(nu().e[sida][del]), nu().at, +fel[0].dataset.varde, +fel[0].value), 'fel'); return fel[0].select();
    }
    vidare(`Det blir ${fel.map(f => f.dataset.varde).join(' och ')}. `);   // efter tre försök fyller datorn i
  }

  function vidare(forst = '') {
    const { narmare, flagga } = nu().svar;
    rader.push({ e: vantar }); vantar = null; tips = 0;
    klar = Ekvation.lost(nu().e);
    rita();
    if (!klar) {
      sag(forst + (flagga || (narmare ? 'Bra, nu är du närmare. Vad gör du härnäst?' : 'Balansen håller, men x blev inte mer ensamt. Ångra eller fortsätt härifrån.')), flagga ? 'flagga' : ''); knappar();
      return;
    }
    const hoger = !nu().e.v.a, x = hoger ? nu().e.v.b : nu().e.h.b, id = STEG[val.steg].id, fore = val.felfria[id] || 0;
    $('kedja').insertAdjacentHTML('beforeend', prova(x));
    if (felfri) { val.felfria[id] = fore + 1; spara(); }
    sag(forst + (!felfri ? 'Löst! Prova en till och se om du hittar vägen direkt.'
      : fore + 1 === MAL ? (STEG[val.steg + 1] ? 'Fem felfria! Du är redo för nästa steg.' : 'Fem felfria! Du kan alla steg i trappan.')
      : start.v.f > 1 ? andraVagen() : hoger ? `Rätt! ${x} = x är samma sak som x = ${x}.` : 'Rätt! Nu är x ensamt.'), 'ratt');
    knappar(); prickar(); trappan(); $('ny').focus({ preventScroll: true });
  }
  const andraVagen = () => rader[0].at.op === 'in' ? `Rätt! Det går också att börja med att dividera med ${start.v.f}.` : 'Rätt! Det går också att börja med att multiplicera in.';
  /* Prövningen: x byts mot svaret i den första ekvationen */
  function prova(x) {
    const satt = l => {
      const a = Math.abs(l.a), t = a > 1 ? `${a}<span class="op">·</span>${x}` : x;
      const inne = ihop(l, l.a ? l.n > 1 ? brak(t, l.n) : t : '', l.b || !l.a ? Math.abs(l.b) : '');
      const hela = l.f > 1 ? `${l.f}<span class="op">·</span>(${inne})` : inne;
      return l.q > 1 ? brak(hela, l.q) : hela;
    };
    const bock = '<b class="stammer">✓</b>', h = start.h, summa = h.a * x / h.n + h.b, visa = summa < 0 ? `−${-summa}` : summa;
    return `<div class="prova"><span>Pröva svaret i den första ekvationen</span>${rad(satt(start.v), satt(h) + (h.a ? '' : bock))}${h.a ? rad(visa, visa + bock) : ''}</div>`;
  }

  function angra() {
    if (vantar) vantar = null; else rader.pop();
    delete nu().at; op = ''; tips = 0;
    rita(); knappar(); sag('Vad vill du göra i stället?');
  }
  function hjalp() {
    felfri = false; sag(Ekvation.ledtrad(nu().e)[Math.min(tips++, 1)]);
  }

  /* ---------- Trappan och framstegen ---------- */
  const chip = s => s.fordjupning ? '<span class="pt-badge fordjupning">Fördjupning</span>' : `<span class="pt-badge ak${s.ak}">Åk ${s.ak}</span>`;
  const farg = s => s.fordjupning ? 'var(--lila)' : `var(--ak${s.ak})`;
  const smal = matchMedia('(max-width: 900px)');
  function trappan() {
    $('trapptitel').textContent = smal.matches ? `Steg ${val.steg + 1} av ${STEG.length}` : 'Trappan';
    let grupp = '';
    $('stegen').innerHTML = STEG.map((s, i) => {
      const n = val.felfria[s.id] || 0, rubrik = s.grupp !== grupp ? `<h3>${grupp = s.grupp}</h3>` : '';
      return `${rubrik}<button type="button" class="steg${n >= MAL ? ' ar-klart' : ''}" data-steg="${i}" aria-pressed="${i === val.steg}">
        <span class="steg__nr" style="--farg: ${farg(s)}">${n >= MAL ? '✓' : i + 1}</span><span>${s.namn}${n ? `<small>${n >= MAL ? 'Klart' : `${n} av ${MAL} felfria`}</small>` : ''}</span>${s.fordjupning ? '' : chip(s)}</button>`;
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
    $('ova').style.setProperty('--farg', farg(s));
    trappan(); prickar(); raknare(); nyUppgift();
  }

  /* ---------- Knappar ---------- */
  $('kedja').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.id === 'ok') ratta();
    else if (k.id === 'gor') gor();
    else if (k.id === 'in') { const at = { op: 'in', f: nu().e.v.f }; genomfor(at, Ekvation.gor(nu().e, at)); }
    else if (k.dataset.skriv) {
      const f = $('tal'), v = f.value;
      f.value = k.dataset.skriv === 'x' ? v.includes('x') ? v.replace('x', '') : v + 'x' : v.startsWith('−') ? v.slice(1) : '−' + v;
      f.focus();
    } else { op = k.dataset.op; document.querySelectorAll('[data-op]').forEach(b => b.setAttribute('aria-pressed', b === k)); $('tal').focus(); }
  });
  $('kedja').addEventListener('keydown', e => {
    if (e.target.id === 'tal' && e.key === '-' && '·/'.includes(op || '+') && !e.target.value) { e.preventDefault(); e.target.value = '−'; return; }
    if (e.target.id === 'tal' && ['+', '-', '*', '/'].includes(e.key)) {        // räknesättet går också att skriva
      e.preventDefault(); document.querySelector(`[data-op="${{ '+': '+', '-': '−', '*': '·', '/': '/' }[e.key]}"]`).click(); return;
    }
    if (e.key !== 'Enter' || !e.target.matches('input')) return;
    e.preventDefault();
    if (e.target.id === 'tal') return gor();
    const tom = rutor().find(f => !f.disabled && !f.value.trim()); if (tom) tom.focus(); else ratta();
  });
  $('kedja').addEventListener('input', e => e.target.classList.remove('ar-fel'));
  $('ny').onclick = nyUppgift;
  $('ledtrad').onclick = hjalp;
  $('angra').onclick = angra;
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
    if (vantar && val.raknar === 'datorn') vidare();   // datorn fyller i en påbörjad uträkning
  });
  const bredd = () => { $('trappa').open = !smal.matches; trappan(); };
  smal.addEventListener('change', bredd);
  bredd(); visaSteg();
})();
