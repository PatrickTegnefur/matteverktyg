/* Arbetsbladen: många uppgifter att räkna, från valda räknesätt och talområden. Uppgifterna kommer från traning.js och textuppgifterna från textuppgifter.js.
   flerasatt.js anropar Arbetsblad.visa(val, spara, favoriter, räknesätt, områden). Valen sparas i webbläsaren, aldrig uppgifterna. */
const Arbetsblad = (() => {
  const $ = id => document.getElementById(id), stor = t => t[0].toUpperCase() + t.slice(1);
  const SORTER = Object.keys(RAKNESATT), OMR = Object.keys(Omraden), MED = { hel: 'heltal', dec: 'decimaltal', neg: 'negativa tal', brak: 'bråk' };
  const ANTAL = { 0: 'Inga', 3: '3', 6: '6', 9: '9', 12: '12' }, TEXT = { 0: 'Inga', 1: '1', 2: '2', 3: '3' }, NIVA = { 0: 'Lättare', 1: 'Lagom', 2: 'Svårare', alla: 'Stigande' }, ORD = { delar: 'En del i taget', blandat: 'Blandat' }, PLATS = { rad: 'Bara svar', liten: 'Rutor, tre per rad', stor: 'Rutor, två per rad' };
  let val = {}, spara = () => {}, fav = [], delar = [];      // delar: en per räknesätt och område, med uppgifterna i u och textuppgifterna i text
  const inst = () => val.trana;
  const och = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} och ${l.at(-1)}`;

  function nya() {
    const { sort, omr, antal, niva } = inst(), tagna = new Set(), en = sort.length === 1;
    const par = en ? omr.map(o => [o, sort[0]]) : omr.flatMap(o => sort.map(s => [o, s]));
    delar = par.map(([o, s]) => ({ omr: o, sort: s, tagna, u: Array.from({ length: antal }, (_, i) => Traning.ny(o, s, niva === 'alla' ? Math.floor(i * 3 / antal) : +niva, tagna)), text: texter(o, s), ex: exempel(o, s) }));
    // Ordningen när allt är blandat bestäms en gång, så att den är kvar när en uppgift byts
    const alla = delar.flatMap(d => [...d.u, ...d.text]); alla.forEach(u => u.ordning = Math.random());
  }
  /* Det tas alltid fram så många som går att välja, så att de andra uppgifterna är kvar när antalet ändras */
  const texter = (o, s) => { const l = []; for (let i = 0; i < 3; i++) l.push(Textuppgifter.ny(o, s, l)); return l; };
  /* Exemplet: lärarens favorit eller den första metoden, med tal som metoden passar för */
  function exempel(o, s) {
    const l = Omraden[o].LISTA[s]; if (!l) return null;
    const m = l.find(m => fav.includes(m.id)) || l[0], t = m.exempel[Math.floor(Math.random() * m.exempel.length)]; return { m, ...m.gor(...t) };
  }

  /* ---------- Uppgifterna och svaren som text ---------- */
  const text = ({ omr, sort, tal: [a, b] }) => { const O = Omraden[omr]; return sort === 'div' ? O.brak(a, b) : `${O.f(a)}\u00a0${TECKEN[sort]}\u00a0${(O.skriv || O.f)(b)}`; };
  const brakt = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;
  function svaret({ omr, svar: [t, n] }) {
    if (omr !== 'brak') return Omraden[omr].f(+(t / n).toFixed(6));
    if (n === 1) return String(t);
    return brakt(t, n) + (t > n ? ` = <span class="blandad">${Math.floor(t / n)} ${brakt(t % n, n)}</span>` : '');
  }

  const rubrik = () => {
    const { sort, omr, namn } = inst(); if (namn) return namn; if (!sort.length && !omr.length) return 'Arbetsblad'; if (!sort.length) return stor(och(omr.map(o => MED[o])));
    const s = sort.length === 4 ? 'de fyra räknesätten' : och(sort.map(x => RAKNESATT[x])), alla = omr.length === OMR.length;
    return stor(alla || !omr.length ? s : `${s} med ${och(omr.map(o => MED[o]))}`);
  };
  const delnamn = d => { const { sort, omr } = inst(); return stor(sort.length === 1 ? MED[d.omr] : omr.length === 1 ? RAKNESATT[d.sort] : `${RAKNESATT[d.sort]} med ${MED[d.omr]}`); };
  const saker = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);

  function ark(titel, namnrad) {
    const a = document.createElement('section'); a.className = 'ark';
    a.innerHTML = `<header><h2>${saker(titel)}</h2>${namnrad ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in"></div><footer><img src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" width="32" height="32" alt="Patrick Tegnefur"></footer>`;
    $('tr-arken').append(a); return a.querySelector('.ark__in');
  }
  /* Lägger bitarna på ark. En rubrik (hall) följer alltid med biten efter till nästa sida. */
  function fyll(bitar, titel, namnrad) {
    let yta = ark(titel, namnrad);
    bitar.forEach(b => {
      yta.insertAdjacentHTML('beforeend', b.html); const del = yta.lastElementChild; b.efter?.(del);
      if (yta.scrollHeight <= yta.clientHeight + 1 || yta.children.length === 1) return;
      const fore = del.previousElementSibling, flytta = fore?.matches('h3') && yta.children.length > 2 ? [fore, del] : [del];
      yta = ark(titel, false); yta.append(...flytta);
    });
  }
  const passa = del => { const y = del.querySelector('.mblad__bild'), e = y.firstElementChild; if (e.offsetWidth) e.style.fontSize = `${(3.9 * Math.min(1, y.clientWidth / e.offsetWidth, 44 * 96 / 25.4 / e.offsetHeight)).toFixed(2)}mm`; };

  function rita() {
    const { sort, omr, ordning, plats, ex, facit } = inst(), kol = plats === 'stor' ? 2 : 3, titel = rubrik(), blandat = ordning === 'blandat';
    $('tr-arken').innerHTML = ''; let nr = 0; delar.forEach(d => d.text.forEach(u => u.nr = 0));
    const uppg = u => { u.nr = ++nr; return `<div class="trupp" data-nr="${nr}"><p><b>${nr}.</b> <span>${u.mall ? Matte.html(u.t) : text(u)}</span>${plats === 'rad' && !u.mall ? '<i> = </i><u></u>' : ''}</p>${plats === 'rad' && u.mall ? '<p class="trupp__svar">Svar:<u></u></p>' : ''}${plats === 'rad' ? '' : '<div class="trupp__rutor"></div>'}<button type="button" class="trupp__byt" data-byt="${nr}" aria-label="Byt uppgift ${nr}" title="Byt uppgift"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.6M20 5v6h-6"/></svg></button></div>`; };
    const rader = l => Array.from({ length: Math.ceil(l.length / kol) }, (_, i) => ({ html: `<div class="trrad plats-${plats}" style="--k:${kol}">${l.slice(i * kol, i * kol + kol).map(uppg).join('')}</div>` }));
    const exempelbit = d => ({ html: `<div class="mblad trex"><div><h3>Exempel: ${d.ex.m.namn.toLowerCase()}</h3><p>${d.ex.m.ide}</p><div class="mblad__bild"><div class="metod__in">${d.ex.html}</div></div></div><ol>${d.ex.steg.map(s => `<li>${s}</li>`).join('')}</ol></div>`, efter: passa });
    const grupper = blandat ? [{ u: delar.flatMap(d => d.u).sort((a, b) => a.ordning - b.ordning) }] : delar;
    const bitar = grupper.flatMap(d => !d.u.length ? [] : [...(blandat || delar.length === 1 ? [] : [{ html: `<h3>${delnamn(d)}</h3>` }]), ...(ex && !blandat && d.ex ? [exempelbit(d)] : []), ...rader(d.u)]);
    // Textuppgifterna ligger blandade sist, så att eleven själv får avgöra vilket räknesätt som behövs
    const texten = delar.flatMap(d => d.text.slice(0, inst().text)).sort((a, b) => a.ordning - b.ordning);
    if (texten.length) bitar.push({ html: '<h3>Textuppgifter</h3>' }, ...texten.map(u => ({ html: `<div class="trrad plats-${plats} ar-text">${uppg(u)}</div>` })));
    // Inget valt ger ett tomt blad med rubrik och namnrad. Texten på det syns bara på skärmen.
    const saknas = !sort.length && !omr.length ? 'Välj räknesätt och tal.' : !sort.length ? 'Välj ett räknesätt.' : !omr.length ? 'Välj vilka tal.' : 'Välj antal uppgifter eller textuppgifter.';
    fyll(bitar.length ? bitar : [{ html: `<p class="trtomt">Bladet är tomt. ${saknas}</p>` }], titel, true);
    if (facit && nr) {
      const svar = l => { const r = []; for (let i = 0; i < l.length; i += 4) r.push({ html: `<div class="trfacit">${l.slice(i, i + 4).map(u => `<p><b>${u.nr}.</b> <span>${svaret(u)}</span></p>`).join('')}</div>` }); return r; };
      const losningar = Array.from({ length: Math.ceil(texten.length / 2) }, (_, i) => ({ html: `<div class="trfacit ar-text">${texten.slice(i * 2, i * 2 + 2).map(u => `<p><b>${u.nr}.</b> <span>${Matte.medLosning(u)}</span></p>`).join('')}</div>` }));
      fyll(grupper.flatMap(d => !d.u.length ? [] : [...(blandat || delar.length === 1 ? [] : [{ html: `<h3>${delnamn(d)}</h3>` }]), ...svar(d.u)]).concat(texten.length ? [{ html: '<h3>Textuppgifter</h3>' }, ...losningar] : []), `Facit: ${titel}`, false);
    }
    $('tr-arken').querySelectorAll('[data-ring]').forEach(e => e.remove());
    $('tr-arken').querySelectorAll('[data-s]').forEach(e => e.classList.add('ar-struken'));
    const n = $('tr-arken').children.length; $('tr-sidor').textContent = !nr ? 'Bladet är tomt.' : `${nr} uppgifter på ${n} ${n === 1 ? 'sida' : 'sidor'}${facit ? ' med facit' : ''}.`;
    const utan = delar.filter(d => !d.ex).map(d => `${RAKNESATT[d.sort]} med ${MED[d.omr]}`);
    $('tr-not').textContent = !ex || !delar.some(d => d.u.length) ? '' : blandat ? 'Exempel visas bara när uppgifterna kommer en del i taget.' : utan.length ? `Exempel saknas än för ${och(utan)}.` : '';
    $('tr-namn').placeholder = rubrik(); malen(); skala();
  }
  /* Länken till Arbetsblad, som utgår från lärandemål. Målen som passar valen är redan valda där. */
  function malen() {
    const { sort, omr } = inst(), mal = Object.entries(MALMETODER).filter(([, [o, ...s]]) => omr.includes(o) && s.some(x => sort.includes(x))).map(([id]) => id);
    $('tr-mal').href = `../arbetsblad/${location.search}${mal.length ? `#mal=${mal.join(',')}` : ''}`;
  }
  function skala() { const b = $('tr-arken').clientWidth; if (b) $('tr-arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);

  /* ---------- Inställningarna ---------- */
  const pillar = (vad, l) => Object.entries(l).map(([v, namn]) => `<button class="pt-pill" type="button" data-tr="${vad}" data-v="${v}">${namn}</button>`).join('');
  $('tr-sort').innerHTML = pillar('sort', Object.fromEntries(SORTER.map(s => [s, stor(RAKNESATT[s])])));
  $('tr-omr').innerHTML = pillar('omr', Object.fromEntries(OMR.map(o => [o, Omraden[o].namn])));
  $('tr-antal').innerHTML = pillar('antal', ANTAL);
  $('tr-text').innerHTML = pillar('text', TEXT);
  $('tr-niva').innerHTML = ['alla', 0, 1, 2].map(n => pillar('niva', { [n]: NIVA[n] })).join('');
  $('tr-ordning').innerHTML = pillar('ordning', ORD); $('tr-plats').innerHTML = pillar('plats', PLATS);
  function knappar() {
    document.querySelectorAll('[data-tr]').forEach(k => { const v = inst()[k.dataset.tr]; k.setAttribute('aria-pressed', Array.isArray(v) ? v.includes(k.dataset.v) : String(v) === k.dataset.v); });
    $('tr-ex').checked = inst().ex; $('tr-facit').checked = inst().facit; $('tr-namn').value = inst().namn;
  }
  $('trana').addEventListener('click', e => {
    const k = e.target.closest('[data-tr]'), byt = e.target.closest('[data-byt]')?.dataset.byt;
    if (byt) {
      const d = delar.find(d => [...d.u, ...d.text].some(u => u.nr === +byt)), i = d.u.findIndex(u => u.nr === +byt), j = d.text.findIndex(u => u.nr === +byt);
      if (i >= 0) d.u[i] = { ...Traning.ny(d.omr, d.sort, d.u[i].niva, d.tagna), ordning: d.u[i].ordning };
      else {
        // Helst en berättelse som inte redan syns på bladet. Var den en av de dolda får den dolda en annan.
        const syns = d.text.slice(0, inst().text), ny = Textuppgifter.ny(d.omr, d.sort, syns), dold = d.text.findIndex((u, k) => k >= syns.length && u.mall === ny.mall);
        d.text[j] = { ...ny, ordning: d.text[j].ordning };
        if (dold >= 0) d.text[dold] = { ...Textuppgifter.ny(d.omr, d.sort, d.text.filter((_, k) => k !== dold)), ordning: d.text[dold].ordning };
      }
      rita(); return $('tr-arken').querySelector(`[data-byt="${byt}"]`).focus({ preventScroll: true });
    }
    if (!k) return;
    const { tr, v } = k.dataset, nu = inst()[tr];
    if (Array.isArray(nu)) {
      const l = (tr === 'sort' ? SORTER : OMR).filter(x => nu.includes(x) !== (x === v));
      inst()[tr] = l; egna();
    } else inst()[tr] = tr === 'antal' || tr === 'text' ? +v : v;
    spara(); knappar(); if (!['plats', 'ordning', 'text'].includes(tr)) nya(); rita();
  });
  $('tr-ex').onchange = e => { inst().ex = e.target.checked; spara(); rita(); };
  $('tr-facit').onchange = e => { inst().facit = e.target.checked; spara(); rita(); };
  $('tr-namn').oninput = e => { inst().namn = e.target.value.trim(); spara(); rita(); };
  $('tr-nya').onclick = () => { nya(); rita(); };
  /* Valen i adressen gäller bara tills läraren ändrar dem, annars kommer de tillbaka när sidan laddas om */
  const egna = () => history.replaceState(null, '', '#trana');
  $('tr-tom').onclick = () => { egna(); Object.assign(inst(), { sort: [], omr: [], namn: '' }); spara(); knappar(); nya(); rita(); };
  $('tr-skriv').onclick = () => window.print();

  async function visa(v, sp, f, sort, omr) {
    val = v; spara = sp; fav = f;
    const t = { sort: SORTER, omr: ['dec'], antal: 6, text: 2, niva: 'alla', ordning: 'delar', plats: 'liten', ex: false, facit: true, namn: '', ...val.trana };
    if (sort || omr) { t.sort = sort || SORTER; t.omr = omr || OMR; t.namn = ''; }
    t.sort = SORTER.filter(x => t.sort.includes(x)); t.omr = OMR.filter(x => t.omr.includes(x));
    val.trana = t; spara(); knappar(); nya(); rita();
    await document.fonts.ready; if (!$('trana').hidden) rita();
  }
  return { visa };
})();
