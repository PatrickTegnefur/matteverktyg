/* Utskrift i A4. Två sorters blad: uppgifter att öva på (samma som på skärmen) och metoder att jämföra (ur metoder.js).
   uppstallningar.js anropar Utskrift.visa(val, spara, sort) när adressen är #utskrift, eller #utskrift-mul för bladet med metoder. Valen sparas i val.utskrift. */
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
  const fraga = u => u.sort === 'div' ? `<span class="brak"><span>${u.tal[0]}</span><span>${u.tal[1]}</span></span> =` : `${u.tal[0]} ${TECKEN[u.sort]} ${u.tal[1]} =`;
  const uppgift = (u, nr, sort, mm) => `<div class="uppg"><p class="uppg__nr"><b>${nr}</b>${sort === 'tomt' ? `<span>${fraga(u)}</span>` : ''}</p>${papper(u, sort, mm)}</div>`;
  const exempel = u => `<div class="exempel"><div>${papper(u, 'facit', 7.5)}</div><div><p class="exempel__rubrik">Så här går det till</p><ol${u.steg.length > 9 ? ' class="ar-lang"' : ''}>${u.steg.map(s => `<li>${s.visa}</li>`).join('')}</ol></div></div>`;

  /* ---------- Arken ----------
     Raderna läggs på ett ark tills det är fullt, sedan börjar ett nytt. */
  function ark(rubrik, namnrad) {
    const a = document.createElement('section'); a.className = 'ark';
    a.innerHTML = `<header><h2>${rubrik}</h2>${namnrad ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in"></div><footer>© Patrick Tegnefur</footer>`;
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
    if (ut.typ === 'metoder') { metodblad(); return skala(); }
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
  /* ---------- Metoder att jämföra ----------
     En rad per metod: löst exempel till vänster och samma metod att fylla i till höger. Alla metoder räknar samma tal. */
  const TECKENRAD = { add: ' + ', sub: ' − ', mul: ' · ' }, NAMN = { add: 'addition', sub: 'subtraktion', mul: 'multiplikation', div: 'division' };
  const text = (sort, [a, b]) => sort === 'div' ? Metoder.brak(a, b) : Metoder.f(a) + TECKENRAD[sort] + Metoder.f(b);
  const metoder = () => { const alla = Metoder.LISTA[ut.sort], v = ut.metoder[ut.sort]; fav = Metodvy.favoriter(val); return alla.filter(m => v.includes(m.id)).sort((x, y) => fav.includes(y.id) - fav.includes(x.id)); };
  const gar = (m, t) => !m.gor(...t).inte;
  /* Tal som alla valda metoder klarar. Finns inga sådana får varje metod sitt eget exempel. */
  function gemensamma(sort, lista, ej) {
    const s = (x, y) => x + Math.floor(Math.random() * (y - x + 1));
    for (let i = 0; i < 2000; i++) {
      const b = s(110, 480), d = s(3, 9), t = { add: () => [s(120, 780), s(110, 480)], sub: () => [s(b + 60, 980), b], mul: () => [s(12, 45), i % 2 ? s(12, 32) : s(3, 9)], div: () => [d * s(12, 98), d] }[sort]();
      // Hela tiotal blir för lätta, och i addition och subtraktion ska det finnas en minnessiffra eller en växling att öva på
      if (t.some(n => n % 10 === 0) || sort === 'add' && t[0] % 10 + t[1] % 10 < 10 || sort === 'sub' && t[0] % 10 >= t[1] % 10) continue;
      if (t.join() !== ej?.join() && lista.every(m => gar(m, t))) return t;
    }
    return null;
  }
  let par = {};      // exemplet och elevens tal, så att de är kvar när man ändrar något annat
  function metodblad() {
    const sort = ut.sort, lista = metoder(), nyckel = sort + lista.map(m => m.id).join();
    if (par.nyckel !== nyckel) {
      const nu = par.sort === sort ? par.a : Metodvy.tal[sort], a = nu && lista.every(m => gar(m, nu)) ? nu : gemensamma(sort, lista);
      const b = par.sort === sort && par.b && lista.every(m => gar(m, par.b)) ? par.b : gemensamma(sort, lista, a); par = { nyckel, sort, a, b };
    }
    const fav = Metodvy.favoriter(val);
    const bild = (m, t, tom) => { const r = m.gor(...t); return `<div class="mblad__bild${tom ? ` ar-tomt${m.mall ? '' : ' ar-rutat'}` : ''}"><div class="metod__in">${tom && !m.mall ? '' : r.html}</div></div>`; };
    const delar = lista.map(m => {
      const a = par.a || m.tal, b = par.b || gemensamma(sort, [m], a) || a, r = m.gor(...a);
      return { html: `<div class="mblad"><div><h3>${m.namn}${fav.includes(m.id) ? ' <small>Lärarens favorit</small>' : ''}</h3><p>${m.ide}</p>${bild(m, a)}${r.steg.length < 5 ? `<ol>${r.steg.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}</div>${ut.prova ? `<div><p class="mblad__tur"><b>Din tur</b> ${text(sort, b)}</p>${bild(m, b, true)}</div>` : ''}</div>` };
    });
    if (ut.prova && lista.length > 1) delar.push({ html: '<div class="mblad__fraga"><p>Vilken metod passar bäst för de här talen, tycker du? Varför?</p><i></i><i></i></div>' });
    // Bilderna får rätt storlek innan raden mäts. Exemplet blir högst 46 mm högt, så att tre metoder ryms på en sida. Elevens bild fyller sin plats.
    const passa = del => del.querySelectorAll('.mblad__bild > .metod__in').forEach(e => {
      const y = e.parentElement, tom = y.classList.contains('ar-tomt'); if (!e.offsetWidth) return;
      const s = Math.min(y.clientWidth / e.offsetWidth, tom ? 1.7 : 1, (tom ? y.clientHeight : 46 * 96 / 25.4) / e.offsetHeight);
      e.style.fontSize = `${(3.9 * s).toFixed(2)}mm`;
    });
    lagg(delar, `${lista.length > 1 ? 'Flera sätt att räkna' : lista[0].namn}: ${NAMN[sort]}`, true, passa);
    // Ryms inte frågan på sista sidan är den inte värd ett eget papper
    const sist = $('arken').lastElementChild.querySelector('.ark__in'); if (sist.children.length === 1 && sist.querySelector('.mblad__fraga')) $('arken').lastElementChild.remove();
    document.querySelectorAll('#arken [data-ring]').forEach(e => e.remove());
    document.querySelectorAll('#arken .mblad__bild:not(.ar-tomt) [data-s]').forEach(e => e.classList.add('ar-struken'));
    document.querySelectorAll('#arken .ar-tomt [data-i]').forEach(e => e.classList.add('ar-kommer'));
    const n = $('arken').children.length; $('ut-sidor').textContent = `${n} ${n === 1 ? 'sida' : 'sidor'}.`;
  }

  /* Arken visas i mm och krymps så att de får plats bredvid inställningarna */
  function skala() { const b = $('arken').clientWidth; if (b) $('arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);

  function knappar() {
    let grupp = '';
    $('utstegen').innerHTML = STALLBARA.map(s => `${s.grupp !== grupp ? `${grupp ? '</div>' : ''}<p class="utgrupp">${grupp = s.grupp}</p><div class="pt-pillar">` : ''}<button class="pt-pill" type="button" data-steg="${s.id}" aria-pressed="${ut.steg.includes(s.id)}">${s.namn}</button>`).join('') + '</div>';
    document.querySelectorAll('[data-ut] [data-v]').forEach(k => k.setAttribute('aria-pressed', String(ut[k.parentElement.dataset.ut]) === k.dataset.v));
    document.querySelectorAll('[data-vid]').forEach(e => e.hidden = e.dataset.vid !== ut.typ);
    const fav = Metodvy.favoriter(val);
    $('utmetoder').innerHTML = Metoder.LISTA[ut.sort].map(m => `<button class="pt-pill" type="button" data-metod="${m.id}" aria-pressed="${ut.metoder[ut.sort].includes(m.id)}">${fav.includes(m.id) ? '★ ' : ''}${m.namn}</button>`).join('');
    $('ut-prova').checked = ut.prova;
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
  $('utmetoder').onclick = e => {
    const id = e.target.closest('[data-metod]')?.dataset.metod; if (!id) return;
    const v = ut.metoder[ut.sort], kvar = v.includes(id) ? v.filter(x => x !== id) : [...v, id];
    if (kvar.length) { ut.metoder[ut.sort] = kvar; andra(); }      // minst en metod måste vara vald
  };
  $('ut-prova').onchange = e => { ut.prova = e.target.checked; andra(); };
  $('ut-exempel').onchange = e => { ut.exempel = e.target.checked; andra(); };
  $('ut-facit').onchange = e => { ut.facit = e.target.checked; andra(); };
  $('ut-nya').onclick = () => { tal = {}; if (ut.typ === 'metoder') { const l = metoder(), a = gemensamma(ut.sort, l, par.a); par = { ...par, a, b: gemensamma(ut.sort, l, a) }; } rita(); };
  $('ut-skriv').onclick = () => window.print();

  let senast;
  async function visa(v, s, sort) {
    val = v; spara = s;
    ut = { typ: 'ova', antal: 6, stod: 'rutor', ruta: 10, exempel: true, facit: true, prova: true, sort: 'mul', ...val.utskrift };
    if (sort in Metoder.LISTA) { ut.typ = 'metoder'; ut.sort = sort; par = {}; }
    // Förvalda metoder: lärarens favoriter, påfyllt till tre med de vanligaste
    const fav = Metodvy.favoriter(val); ut.metoder = { ...ut.metoder };
    for (const k in Metoder.LISTA) { const id = Metoder.LISTA[k].map(m => m.id); ut.metoder[k] = (ut.metoder[k] || []).filter(x => id.includes(x)); if (!ut.metoder[k].length) ut.metoder[k] = [...id.filter(x => fav.includes(x)), ...id.filter(x => !fav.includes(x))].slice(0, 3); }
    ut.steg = (ut.steg || []).filter(id => STALLBARA.some(x => x.id === id));
    // Den som kommer från en övning får det steget förvalt
    if (!ut.steg.length || val.senast !== senast && STALLBARA.some(x => x.id === val.senast)) ut.steg = [STALLBARA.some(x => x.id === val.senast) ? val.senast : 'add1'];
    senast = val.senast;
    knappar(); rita();
    await document.fonts.ready; if (!$('utskrift').hidden) rita();      // rätt höjder när typsnitten har laddats
  }
  return { visa };
})();
