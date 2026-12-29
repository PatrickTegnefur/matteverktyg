/* Metodbladet: en rad per metod, med ett löst exempel till vänster och plats att prova till höger. Alla metoder räknar samma tal.
   flerasatt.js anropar Blad.visa(område, räknesätt, talen, val, spara, favoriter). */
const Blad = (() => {
  const $ = id => document.getElementById(id);
  let O = null, omr = '', sort = '', nyckel = '', form = '', ordning = [], val = {}, spara = () => {}, fav = [], par = {};      // par: exemplet (a) och elevens tal (b). egna = läraren har skrivit dem.
  const inst = () => val.blad ||= { prova: true, metoder: {} };
  const metoder = () => { const v = inst().metoder[nyckel]; return O.LISTA[sort].filter(m => v.includes(m.id)).sort((x, y) => fav.includes(y.id) - fav.includes(x.id) || ordning.indexOf(x.id) - ordning.indexOf(y.id)); };

  /* Tal som så många av metoderna som möjligt klarar: först ur de genomtänkta i FORSLAG, sedan slumpade */
  function gemensamma(lista, ej) {
    const poang = t => lista.filter(m => O.gar(m, t)).length, forslag = O.FORSLAG[sort].filter(t => !form || O.form(sort, t) === form), kan = forslag.filter(t => t.join() !== ej?.join());
    for (let i = 0; i < 200; i++) { const t = O.slump(sort, form && forslag[0]); if (t.join() !== ej?.join() && !O.fel(sort, ...t)) kan.push(t); }
    const bast = Math.max(...kan.map(poang)), ur = l => l.filter(t => poang(t) === bast), val = ur(kan.slice(0, forslag.length - 1)), l = val.length ? val : ur(kan);
    return l[Math.floor(Math.random() * l.length)];
  }

  function ark(rubrik, namnrad) {
    const a = document.createElement('section'); a.className = 'ark';
    a.innerHTML = `<header><h2>${rubrik}</h2>${namnrad ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in"></div><footer><img src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" width="32" height="32" alt="Patrick Tegnefur"></footer>`;
    $('arken').append(a); return a.querySelector('.ark__in');
  }
  /* Bilderna får rätt storlek innan raden mäts. Exemplet blir högst 46 mm högt, så att tre metoder ryms på en sida. Elevens bild fyller sin plats. */
  function passa(del) {
    del.querySelectorAll('.mblad__bild > .metod__in').forEach(e => {
      const y = e.parentElement, tom = y.classList.contains('ar-tomt'); if (!e.offsetWidth) return;
      const s = Math.min(y.clientWidth / e.offsetWidth, tom ? 1.7 : 1, (tom ? y.clientHeight : 46 * 96 / 25.4) / e.offsetHeight);
      e.style.fontSize = `${(3.9 * s).toFixed(2)}mm`;
    });
  }
  function rita() {
    const lista = metoder(), prova = inst().prova; $('arken').innerHTML = '';
    par.a ||= gemensamma(lista); par.b ||= gemensamma(lista, par.a);
    const falt = id => talfalt(omr, `data-tal="${id}"`, `${id[0] === 'a' ? 'Exempel' : 'Din tur'}, ${id[1] === '0' ? 'första' : 'andra'} talet`);
    $('uttalen').innerHTML = [['a', 'Exempel'], ['b', 'Din tur']].filter(([k]) => k === 'a' || prova).map(([k, n]) => `<div><span>${n}</span>${falt(k + 0)}<b>${TECKEN[sort] || 'delat med'}</b>${falt(k + 1)}</div>`).join('');
    $('uttalen').querySelectorAll('[data-tal]').forEach(e => skrivFalt(e, par[e.dataset.tal[0]][e.dataset.tal[1]]));
    const egna = lista.filter(m => !O.gar(m, par.a) || prova && !O.gar(m, par.b)).map(m => m.namn);
    $('uttal-fel').textContent = egna.length ? `${egna.join(', ').replace(/, ([^,]*)$/, ' och $1')} passar inte för alla talen och får egna tal på bladet.` : '';

    const bild = (m, t, tom) => {
      const html = m.gor(...t).html, rutat = tom && (!m.mall || /brakled/.test(html) && !/<svg/.test(html));      // rutat papper när metoden inte har någon bild att fylla i
      return `<div class="mblad__bild${tom ? ` ar-tomt${rutat ? ' ar-rutat' : ''}` : ''}"><div class="metod__in">${rutat ? '' : html}</div></div>`;
    };
    const delar = lista.map(m => {
      const a = O.gar(m, par.a) ? par.a : m.tal, b = O.gar(m, par.b) ? par.b : gemensamma([m], a), r = m.gor(...a);
      // Korta metoder får stegen i ord. De som visar varje led i bilden behöver dem inte.
      const ord = r.steg.length < 5 && !/ar-rader|skala|valj|delarna|ar-tva|monster|brakled/.test(r.html) ? `<ol>${r.steg.map(s => `<li>${s}</li>`).join('')}</ol>` : '';
      return `<div class="mblad"><div><h3>${m.namn}${fav.includes(m.id) ? ' <small>Lärarens favorit</small>' : ''}</h3><p>${m.ide}</p>${bild(m, a)}${ord}</div>${prova ? `<div><p class="mblad__tur"><b>Din tur</b> ${O.text(sort, b)}</p>${bild(m, b, true)}</div>` : ''}</div>`;
    });
    if (prova && lista.length > 1) delar.push('<div class="mblad__fraga"><p>Vilken metod passar bäst för de här talen, tycker du? Varför?</p><i></i><i></i></div>');
    const vad = `${RAKNESATT[sort]}${{ dec: ' med decimaltal', neg: ' med negativa tal', brak: ' med bråk' }[omr] || ''}`, rubrik = lista.length > 1 ? vad[0].toUpperCase() + vad.slice(1) : lista[0].namn;
    let yta = ark(rubrik, true);
    delar.forEach(html => {
      yta.insertAdjacentHTML('beforeend', html); const del = yta.lastElementChild; passa(del);
      if (yta.scrollHeight <= yta.clientHeight + 1 || yta.children.length === 1) return;
      if (del.matches('.mblad__fraga')) return del.remove();      // frågan är inte värd ett eget papper
      yta = ark(rubrik, false); yta.append(del);
    });
    document.querySelectorAll('#arken [data-ring]').forEach(e => e.remove());
    document.querySelectorAll('#arken .mblad__bild:not(.ar-tomt) [data-s]').forEach(e => e.classList.add('ar-struken'));
    document.querySelectorAll('#arken .ar-tomt [data-i]').forEach(e => e.classList.add('ar-kommer'));
    const n = $('arken').children.length; $('ut-sidor').textContent = `${n} ${n === 1 ? 'sida' : 'sidor'}.`;
    skala();
  }
  /* Arken visas i mm och krymps så att de får plats bredvid inställningarna */
  function skala() { const b = $('arken').clientWidth; if (b) $('arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);

  function knappar() {
    $('utmetoder').innerHTML = O.LISTA[sort].map(m => `<button class="pt-pill" type="button" data-metod="${m.id}" aria-pressed="${inst().metoder[nyckel].includes(m.id)}">${fav.includes(m.id) ? '★ ' : ''}${m.namn}</button>`).join('');
    $('ut-prova').checked = inst().prova;
  }
  // Egna tal är kvar när metoderna ändras. Annars väljs nya som passar.
  function andra() { spara(); if (!par.egna) par = {}; knappar(); rita(); }
  $('utmetoder').onclick = e => {
    const id = e.target.closest('[data-metod]')?.dataset.metod; if (!id) return;
    const v = inst().metoder[nyckel], kvar = v.includes(id) ? v.filter(x => x !== id) : [...v, id];
    if (kvar.length) { inst().metoder[nyckel] = kvar; andra(); }      // minst en metod måste vara vald
  };
  $('uttalen').onchange = () => {
    const las = k => [0, 1].map(i => { const e = $('uttalen').querySelector(`[data-tal="${k}${i}"]`); return e ? lasFalt(e) : par[k][i]; }), a = las('a'), b = las('b'), fel = O.fel(sort, ...a) || O.fel(sort, ...b);
    if (fel) return $('uttal-fel').textContent = fel;
    // Rutorna ritas om, så kom ihåg var markören var
    setTimeout(() => { const alla = () => [...$('uttalen').querySelectorAll('input')], nu = alla().indexOf(document.activeElement); par = { a, b, egna: true }; rita(); alla()[nu]?.select(); });
  };
  $('ut-prova').onchange = e => { inst().prova = e.target.checked; spara(); rita(); };
  $('ut-nya').onclick = () => { const l = metoder(), a = gemensamma(l, par.a); par = { a, b: gemensamma(l, a) }; rita(); };
  $('ut-skriv').onclick = () => window.print();

  async function visa(o, s, t, v, sp, f) {
    omr = o; sort = s; O = Omraden[o]; val = v; spara = sp; fav = f;
    form = O.form?.(s, t) || ''; nyckel = o + s + form;      // bråk · heltal har andra metoder än bråk · bråk
    // Förvalda metoder: lärarens favoriter, påfyllt till tre med de första i listan som passar talen
    const id = O.alla(s, ...t).sort((x, y) => !!x.inte - !!y.inte).map(m => m.id), m = inst().metoder, valda = (m[nyckel] || []).filter(x => id.includes(x));
    ordning = O.alla(s, ...t).map(m => m.id);
    m[nyckel] = valda.length ? valda : [...id.filter(x => f.includes(x)), ...id.filter(x => !f.includes(x))].slice(0, 3);
    par = metoder().every(x => O.gar(x, t)) ? { a: t } : {};      // sidans tal blir exemplet om alla valda metoder klarar dem
    knappar(); rita();
    await document.fonts.ready; if (!$('blad').hidden) rita();      // rätt höjder när typsnitten har laddats
  }
  return { visa };
})();
