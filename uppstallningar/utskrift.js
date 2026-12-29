/* Utskrift i A4: samma uppgifter som på skärmen, att öva på för hand.
   uppstallningar.js anropar Utskrift.visa(val, spara) när adressen är #utskrift. Valen sparas i val.utskrift. */
const Utskrift = (() => {
  const $ = id => document.getElementById(id);
  const STALLBARA = STEG.filter(s => s.id !== 'blandat');
  // En rutas storlek i mm. Läraren väljer 8, 10 eller 12, och antalet uppgifter i bredd följer av det. 10 mm är förvalt, så att en siffra får plats för hand.
  const RUTA = () => ut.ruta, YTA = 184, LUFT = 2;
  // I facit skriver ingen, så där är rutorna små
  const FACIT = u => u.sort === 'div' ? 4.8 : u.sort === 'mul' && u.rader > 3 ? 4.3 : 5.1;
  // Papperets bredd i rutor, med luften runt om (samma mått som i utskrift.css)
  const bredd = u => u.sort === 'div' && ut.stod !== 'tomt' ? u.siffror * .7 + (u.siffror - 1) * .3 + 2 + Math.max(u.siffror, 3) : (u.sort === 'div' ? 7 : u.kol) + 1;
  const perRad = lista => Math.max(1, Math.min(4, Math.floor((YTA + LUFT) / (Math.max(...lista.map(bredd)) * ut.ruta + .6 + LUFT))));
  let val, spara, ut, tal = {};      // tal[steg] = uppgifterna, så att de är kvar när man ändrar stödet

  /* ---------- Ett papper ----------
     sort: rutor (allt eleven kan behöva skriva i), stalld (bara talen), tomt (bara rutat) eller facit */
  function papper(u, sort, mm = RUTA(u)) {
    const ut = [], klar = sort === 'facit', strykta = new Set(klar ? u.steg.flatMap(s => (s.stryk || []).map(p => p.join())) : []);
    const plats = s => `grid-area:${s.r + 1}/${s.c + 1}/span ${s.hog ? 2 : 1}/span ${s.bredd || 1}`;
    const cell = (s, text, klass = '') => ut.push(`<span class="ruta${klass}${s.hog ? ' ar-hog' : ''}${strykta.has(`${s.r},${s.c}`) ? ' ar-struken' : ''}" style="${plats(s)}">${text}</span>`);
    const minne = s => s.minne || u.sort === 'sub' && s.r < 2 ? ' ar-minne' : '';
    if (sort !== 'tomt') {
      u.fast.forEach(s => cell(s, s.t, s.ord ? ' ar-ord' : ''));
      u.streck.forEach(s => ut.push(`<span class="linje" style="${plats({ ...s, bredd: s.antal })}"></span>`));
    }
    if (sort === 'rutor') { u.minne.forEach(s => cell(s, '', ' ar-tom ar-minne')); u.svar.forEach(s => cell(s, '', ' ar-tom')); }
    if (klar) u.steg.filter(s => !s.val).forEach(s => { cell(s, s.v, ' ar-skriven' + minne(s)); if (s.ny) cell(s.ny, s.ny.t, ' ar-skriven ar-minne'); });
    const div = u.sort === 'div' && sort !== 'tomt';
    const kol = div ? Array.from({ length: u.kol }, (_, i) => i >= 2 * u.siffror - 1 ? 'var(--ruta)' : `calc(var(--ruta) * ${i % 2 ? .3 : .7})`).join(' ') : `repeat(${u.sort === 'div' ? 7 : u.kol}, var(--ruta))`;
    return `<div class="papper papper--${div ? 'div' : u.sort === 'div' ? 'add' : u.sort}" style="--ruta:${mm}mm;grid-template:repeat(${u.sort === 'div' && !div ? 5 : u.rader}, var(--ruta)) / ${kol}">${ut.join('')}</div>`;
  }
  const TECKEN = { add: '+', sub: '−', mul: '·' };
  const fraga = u => u.sort === 'div' ? `<span class="brak"><span>${u.tal[0]}</span><span>${u.tal[1]}</span></span> =` : `${u.tal.join(` ${TECKEN[u.sort]} `)} =`;
  const uppgift = (u, nr, sort, mm) => `<div class="uppg"><p class="uppg__nr"><b>${nr}</b>${sort === 'tomt' ? `<span>${fraga(u)}</span>` : ''}</p>${papper(u, sort, mm)}</div>`;
  const exempel = u => `<div class="exempel"><div>${papper(u, 'facit', 7.5)}</div><div><p class="exempel__rubrik">Så här går det till</p><ol${u.steg.length > 9 ? ' class="ar-lang"' : ''}>${u.steg.map(s => `<li>${s.visa}</li>`).join('')}</ol></div></div>`;

  /* ---------- Arken ----------
     Raderna läggs på ett ark tills det är fullt, sedan börjar ett nytt. */
  function ark(rubrik, namnrad) {
    const a = document.createElement('section'); a.className = 'ark';
    a.innerHTML = `<header><h2>${rubrik}</h2>${namnrad ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in"></div><footer><img src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" width="32" height="32" alt="Patrick Tegnefur"></footer>`;
    $('arken').append(a); return a.querySelector('.ark__in');
  }
  function lagg(delar, rubrik, namnrad, efter = () => {}) {
    let yta = ark(rubrik, namnrad);
    delar.forEach(({ html, foljer }, i) => {
      yta.insertAdjacentHTML('beforeend', html); efter(yta.lastElementChild);
      if (yta.scrollHeight <= yta.clientHeight + 1 || yta.children.length === 1) return;
      const flytta = [yta.lastElementChild];
      if (delar[i - 1]?.foljer) flytta.unshift(flytta[0].previousElementSibling);      // en rubrik lämnas inte ensam längst ner
      if (flytta.length === yta.children.length) return;
      yta = ark(rubrik, false); yta.append(...flytta);
    });
  }
  const rader = (lista, n) => Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, i * n + n));

  function rita() {
    const valda = STALLBARA.filter(s => ut.steg.includes(s.id)), flera = valda.length > 1;
    $('arken').innerHTML = '';
    valda.forEach(s => {
      const t = tal[s.id] ||= []; let forsok = 0;
      while (t.length < 13) { const u = s.ny(); if (forsok++ > 200 || !t.some(x => x.tal.join() === u.tal.join())) t.push(u); }      // den första är exemplet
    });
    let nr = 0; const blad = [], facit = [];
    valda.forEach(s => {
      const uppg = tal[s.id].slice(1, 1 + ut.antal).map(u => ({ u, nr: ++nr }));
      if (flera) { const h = { html: `<h3>${s.grupp}: ${s.namn.toLowerCase()}</h3>`, foljer: true }; blad.push(h); facit.push(h); }
      if (ut.exempel) blad.push({ html: exempel(tal[s.id][0]) });
      const n = perRad(tal[s.id].slice(1));
      rader(uppg, n).forEach(r => blad.push({ html: `<div class="uppgrad" style="--n:${n}">${r.map(x => uppgift(x.u, x.nr, ut.stod)).join('')}</div>` }));
      rader(uppg, 4).forEach(r => facit.push({ html: `<div class="uppgrad ar-facit">${r.map(x => uppgift(x.u, x.nr, 'facit', FACIT(x.u))).join('')}</div>` }));
    });
    const rubrik = flera ? 'Uppställningar' : `${valda[0].grupp}: ${valda[0].namn.toLowerCase()}`;
    lagg(blad, rubrik, true); const sidor = $('arken').children.length;
    if (ut.facit) lagg(facit, 'Facit', false);
    const f = $('arken').children.length - sidor;
    $('ut-sidor').textContent = `${sidor} ${sidor === 1 ? 'sida' : 'sidor'}${f ? ` och ${f} med facit` : ''}.`;
    skala();
  }
  /* Arken visas i mm och krymps så att de får plats bredvid inställningarna */
  function skala() { const b = $('arken').clientWidth; if (b) $('arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);

  function knappar() {
    let grupp = '';
    $('utstegen').innerHTML = STALLBARA.map(s => `${s.grupp !== grupp ? `${grupp ? '</div>' : ''}<p class="utgrupp">${grupp = s.grupp}</p><div class="pt-pillar">` : ''}<button class="pt-pill" type="button" data-steg="${s.id}" aria-pressed="${ut.steg.includes(s.id)}">${s.namn}</button>`).join('') + '</div>';
    document.querySelectorAll('[data-ut] [data-v]').forEach(k => k.setAttribute('aria-pressed', String(ut[k.parentElement.dataset.ut]) === k.dataset.v));
    $('ut-exempel').checked = ut.exempel; $('ut-facit').checked = ut.facit;
  }
  function andra() { val.utskrift = ut; spara(); knappar(); rita(); }

  $('utstegen').onclick = e => {
    const id = e.target.closest('[data-steg]')?.dataset.steg; if (!id) return;
    const kvar = ut.steg.filter(x => x !== id);
    if (kvar.length === ut.steg.length) kvar.push(id); else if (!kvar.length) return;      // minst ett steg måste vara valt
    ut.steg = kvar; andra();
  };
  document.querySelectorAll('[data-ut]').forEach(g => g.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v) { ut[g.dataset.ut] = /^\d+$/.test(v) ? +v : v; andra(); } });
  $('ut-exempel').onchange = e => { ut.exempel = e.target.checked; andra(); };
  $('ut-facit').onchange = e => { ut.facit = e.target.checked; andra(); };
  $('ut-nya').onclick = () => { tal = {}; rita(); };
  $('ut-skriv').onclick = () => window.print();

  let senast;
  async function visa(v, s) {
    val = v; spara = s;
    ut = { antal: 6, stod: 'rutor', ruta: 10, exempel: true, facit: true, ...val.utskrift };
    ut.steg = (ut.steg || []).filter(id => STALLBARA.some(x => x.id === id));
    // Den som kommer från en övning får det steget förvalt
    if (!ut.steg.length || val.senast !== senast && STALLBARA.some(x => x.id === val.senast)) ut.steg = [STALLBARA.some(x => x.id === val.senast) ? val.senast : 'add1'];
    senast = val.senast;
    knappar(); rita();
    await document.fonts.ready; if (!$('utskrift').hidden) rita();      // rätt höjder när typsnitten har laddats
  }
  return { visa };
})();
