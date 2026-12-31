/* Utskrift i A4: samma uppgifter som på skärmen, att öva på för hand. Arken och panelen har samma utseende som i Uppställningar.
   brakrakning.js anropar Utskrift.visa(val, spara) när adressen är #utskrift. Valen sparas i val.utskrift. */
const Utskrift = (() => {
  const $ = id => document.getElementById(id);
  const STEGEN = STEG.filter(s => s.id !== 'blandat');
  let val, spara, ut, tal = {};      // tal[steg] = uppgifterna, så att de är kvar när man ändrar stödet

  /* ---------- En uppgift ----------
     rutor: alla led finns som tomma rutor. mellan: bara mellanledet och svaret. tomt: uppgiften och rutat papper. blank: uppgiften och tomt skrivutrymme.
     Den gemensamma nämnaren är aldrig ifylld, så eleven kan välja en annan än den minsta. */
  const R = '<span class="tal ar-tom"></span>', LIK = '<span class="tk lik">=</span>', LUFT = '<span class="tk lik"></span>';
  const bb = (t, n) => `<span class="bb"><span>${t}</span><span>${n}</span></span>`, siffra = v => `<span class="tal">${v}</span>`, hel = v => `<span class="hel">${v}</span>`;
  // I invertera och multiplicera skriver man svaret direkt, utan att först skriva ut täljare gånger täljare
  const utanLed = r => { const i = r.bitar.findIndex(b => b.typ === 'brak' && b.t[0].id === 'pt'); return i > 0 ? { ...r, bitar: r.bitar.filter((_, j) => j !== i && j !== i - 1) } : r; };
  const generella = (u, L) => L.rader.map(utanLed).map(Visning.ritare(99, { tomma: true }).rad).join('') + (u.fraga && u.g === 1 ? rad(LIK, bb(R, R), not('Går det att<br>förkorta? Med')) : '');
  const term = ([h, t, n]) => t ? (h ? hel(siffra(h)) : '') + bb(siffra(t), siffra(n)) : hel(siffra(h));
  const tecken = u => `<span class="tk">${Rakna.TK[u.s]}</span>`, rad = (...bitar) => `<div class="brad">${bitar.join('')}</div>`, not = text => `<span class="not"><span>${text}</span>${R}</span>`;
  const fraga = u => Visning.uppgiften(u);

  function rutor(u) {
    if (u.sort !== 'as') return generella(u, Rakna.losning(u));
    const lika = u.A[1] === u.C[1], namnare = lika ? '' : not('Gemensam<br>nämnare'), tk = tecken(u), ut = [rad(LUFT, fraga(u), u.omskriv ? '' : namnare)];
    if (u.omskriv) ut.push(rad(LIK, u.a[0] ? bb(R, R) : term(u.a), tk, u.b[0] ? bb(R, R) : term(u.b), namnare));
    if (!lika) {
      // Talen från raden ovanför är svar som eleven har räknat fram, så de skrivs inte ut
      const g = '<i class="gg">·</i>', forl = (q, [t, n]) => q[0] ? bb(R + g + R, R + g + R) : u.N === n ? term(q) : bb(siffra(t) + g + R, siffra(n) + g + R);
      ut.push(rad(LIK, forl(u.a, u.A), tk, forl(u.b, u.C)), rad(LIK, bb(R, R), tk, bb(R, R), LIK, bb(R, R)));
    } else ut.push(rad(LIK, bb(R, R)));
    if (u.fraga || u.g > 1) ut.push(rad(LIK, bb(R, R), not(u.fraga ? 'Går det att<br>förkorta? Med' : 'Förkorta<br>med')));
    if (u.t > u.n) ut.push(rad(LIK, hel(R), bb(R, R)));
    return ut.join('');
  }
  const mellan = u => {
    const led = u.metod === 'invertera' ? '<span class="tk">·</span>' : u.sort === 'as' && u.A[1] !== u.C[1] ? tecken(u) : '';
    return rad(fraga(u), LIK, led && bb(R, R) + led + bb(R, R) + LIK, u.t > u.n || u.n === 1 ? hel(R) : '', u.n > 1 ? bb(R, R) : '');
  };
  const losning = u => { const L = Rakna.losning(u); return { L, html: Visning.rader(L, L.steg.length) }; };
  function papper(u, sort) {
    if (sort === 'facit') return `<div class="brakpapper ar-liten">${losning(u).html}</div>`;
    if (sort === 'tomt' || sort === 'blank') return `<div class="brakpapper">${rad(fraga(u), LIK)}</div><div class="${sort === 'tomt' ? 'rutat' : 'skrivplats'}" style="--hojd:${ut.plats}mm"></div>`;
    // Raderna i Delning eller innehåll skulle avslöja svaret, så där finns bara plats för svaret
    return `<div class="brakpapper" style="--ruta:${ut.ruta}mm">${sort === 'rutor' && !u.valj ? rutor(u) : mellan(u)}</div>`;
  }
  const text = (u, sort) => sort === 'facit' ? (u.valj ? `<p class="uppg__text ar-sort">${['Delningsdivision', 'Innehållsdivision'][Rakna.losning(u).steg[0].v]}</p>` : '') : [Rakna.historia(u), u.valj ? 'Ringa in: delningsdivision / innehållsdivision' : ''].filter(Boolean).map(t => `<p class="uppg__text">${t}</p>`).join('');
  const uppgift = (x, sort) => `<div class="uppg ar-${sort}"><p class="uppg__nr"><b>${x.nr}</b></p><div>${text(x.u, sort)}${papper(x.u, sort)}</div></div>`;
  // Texten tar bara med stegen som behöver förklaras. Resten syns i uträkningen bredvid.
  function exempel(u) {
    const { L, html } = losning(u);
    return `<div class="exempel"><div><div class="brakpapper ar-exempel">${html}</div>${val.bild && Visning.bild(u, L, 99) || ''}</div><div><p class="exempel__rubrik">Så här går det till</p><ol>${L.steg.filter(s => !s.kort).map(s => `<li>${s.visa}</li>`).join('')}</ol></div></div>`;
  }

  /* ---------- Arken ----------
     Raderna läggs på ett ark tills det är fullt, sedan börjar ett nytt. */
  function ark(rubrik, namnrad) {
    const a = document.createElement('section'); a.className = 'ark';
    a.innerHTML = `<header><h2>${rubrik}</h2>${namnrad ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in"></div><footer><img src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" width="32" height="32" alt="Patrick Tegnefur"></footer>`;
    $('arken').append(a); return a.querySelector('.ark__in');
  }
  function lagg(delar, rubrik, namnrad) {
    let yta = ark(rubrik, namnrad);
    delar.forEach(({ html }, i) => {
      yta.insertAdjacentHTML('beforeend', html);
      if (yta.scrollHeight <= yta.clientHeight + 1 || yta.children.length === 1) return;
      const flytta = [yta.lastElementChild];
      if (delar[i - 1]?.foljer) flytta.unshift(flytta[0].previousElementSibling);      // en rubrik lämnas inte ensam längst ner
      if (flytta.length === yta.children.length) return;
      yta = ark(rubrik, false); yta.append(...flytta);
    });
  }
  const rader = (lista, n) => Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, i * n + n));
  /* Så många uppgifter i bredd som får plats, högst tre. Mäts på ett ark som sedan tas bort. */
  function perRad(uppg, sort) {
    const yta = ark('', false); yta.innerHTML = `<div class="matt">${uppg.map(x => uppgift(x, sort)).join('')}</div>`;
    const bredast = Math.max(...[...yta.querySelectorAll('.uppg')].map(e => e.getBoundingClientRect().width)), n = Math.floor(yta.getBoundingClientRect().width / (bredast * 1.015));
    yta.parentElement.remove(); return Math.max(1, Math.min(3, n));
  }
  const raden = (r, n, sort) => ({ html: `<div class="uppgrad" style="--n:${n}">${r.map(x => uppgift(x, sort)).join('')}</div>` });

  function rita() {
    const valda = STEGEN.filter(s => ut.steg.includes(s.id)), flera = valda.length > 1, namn = s => `${s.grupp}: ${s.namn.toLowerCase()}`;
    $('arken').innerHTML = ''; skala();
    valda.forEach(s => {
      const t = tal[s.id] ||= []; let forsok = 0;
      while (t.length < 13) {      // den första är exemplet, och det visar alltid det som är nytt i steget
        const u = s.ny();
        if (!t.length && u.fraga && u.g === 1) continue;
        if (forsok++ > 200 || !t.some(x => Rakna.uttryck(x) === Rakna.uttryck(u))) t.push(u);
      }
    });
    let nr = 0; const blad = [], facit = [];
    valda.forEach(s => {
      const uppg = tal[s.id].slice(1, 1 + ut.antal).map(u => ({ u, nr: ++nr })), n = perRad(uppg, ut.stod), m = perRad(uppg, 'facit');
      if (flera) { const h = { html: `<h3>${namn(s)}</h3>`, foljer: true }; blad.push(h); facit.push(h); }
      if (ut.exempel) blad.push({ html: exempel(tal[s.id][0]) });
      rader(uppg, n).forEach(r => blad.push(raden(r, n, ut.stod)));
      rader(uppg, m).forEach(r => facit.push(raden(r, m, 'facit')));
    });
    lagg(blad, flera ? 'Räkna med bråk' : namn(valda[0]), true); const sidor = $('arken').children.length;
    if (ut.facit) lagg(facit, 'Facit', false);
    const f = $('arken').children.length - sidor;
    $('ut-sidor').textContent = `${sidor} ${sidor === 1 ? 'sida' : 'sidor'}${f ? ` och ${f} med facit` : ''}.`;
  }
  /* Arken visas i mm och krymps så att de får plats bredvid inställningarna */
  function skala() { const b = $('arken').clientWidth; if (b) $('arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);

  function knappar() {
    let grupp = '';
    $('utstegen').innerHTML = STEGEN.map(s => `${s.grupp !== grupp ? `${grupp ? '</div>' : ''}<p class="utgrupp">${grupp = s.grupp}</p><div class="pt-pillar">` : ''}<button class="pt-pill" type="button" data-steg="${s.id}" aria-pressed="${ut.steg.includes(s.id)}">${s.namn}</button>`).join('') + '</div>';
    document.querySelectorAll('[data-ut] [data-v]').forEach(k => k.setAttribute('aria-pressed', String(ut[k.parentElement.dataset.ut]) === k.dataset.v));
    $('ut-exempel').checked = ut.exempel; $('ut-facit').checked = ut.facit; $('ut-rutval').hidden = ['tomt', 'blank'].includes(ut.stod); $('ut-platsval').hidden = !$('ut-rutval').hidden;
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
    ut = { antal: 6, stod: 'rutor', ruta: 10, plats: 50, exempel: true, facit: true, ...val.utskrift };
    ut.steg = (ut.steg || []).filter(id => STEGEN.some(x => x.id === id));
    // Den som kommer från en övning får det steget förvalt
    if (!ut.steg.length || val.senast !== senast && STEGEN.some(x => x.id === val.senast)) ut.steg = [STEGEN.some(x => x.id === val.senast) ? val.senast : 'add1'];
    senast = val.senast;
    knappar(); rita();
    await document.fonts.ready; if (!$('utskrift').hidden) rita();      // rätt höjder när typsnitten har laddats
  }
  return { visa };
})();
