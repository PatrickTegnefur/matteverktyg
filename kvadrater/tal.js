/* Kvadrater och rötter: talen, knepen och felförklaringarna. Vet inget om sidan (gränssnittet står i ../gemensamt/traningsomrade.js).
   Ett tal är basen, "7" eller "0.3". "m-1" till "m-3" är rötter som inte går jämnt ut, med nya tal varje gång.
   Formerna: k = kvadraten (7² = 49), r = roten (√49 = 7). */
const Amne = (() => {
  const FAMILJER = [
    ['tabellen', 'Upp till tio', ['1', '2', '3', '10', '5', '4', '6', '9', '7', '8']],
    ['elva', 'Elva till femton', ['11', '12', '15', '13', '14']],
    ['tiotal', 'Hela tiotal', ['20', '30', '50', '40', '60', '100']],
    ['decimaltal', 'Decimaltal', ['0.1', '0.5', '0.2', '0.3', '0.9', '1.2']],
    ['mellan', 'Mellan två heltal', ['m-1', 'm-2', 'm-3']]
  ];
  const FORMER = { k: 'Kvadrater', r: 'Rötter' }, GRANS = { 'm-1': [2, 40], 'm-2': [41, 99], 'm-3': [101, 224] };
  const finns = (id, form) => form === 'r' || id[0] !== 'm', NB = '\u00a0';
  const tal = x => { const [h, d] = String(+(+x).toFixed(6)).split('.'); return h.replace(/\B(?=(\d{3})+$)/g, NB) + (d ? ',' + d : ''); };
  const upp = n => `<span>${tal(n)}<sup>2</sup></span>`, rot = n => `<span class="rot" role="img" aria-label="roten ur ${tal(n)}"><svg viewBox="0 0 11 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.5 14l3-1.6 3.6 10L11 .9" fill="none" stroke="currentColor" stroke-width="1.7"/></svg><span>${tal(n)}</span></span>`;
  const kvadrat = n => +(n * n).toFixed(6);

  function uppgift(id, form, slump = Math.random) {
    if (id[0] === 'm') {
      const [fran, till] = GRANS[id]; let q; do q = fran + Math.floor(slump() * (till - fran + 1)); while (Number.isInteger(Math.sqrt(q)));
      return mellan(id, q);
    }
    const n = +id, u = { p: id, f: form, n, q: kvadrat(n), komma: true, max: 6, snabbt: n > 10 || n < 1 ? 8000 : 6000 };
    return { ...u, sort: form, v: form === 'k' ? u.q : n };
  }
  function mellan(id, q) {
    const n = Math.floor(Math.sqrt(q)), s = Math.max(1, n - (q % 3)), par = x => `${x} och ${x + 1}`;      // platsen bland valen beror på talet, inte alltid i mitten
    return { p: id, f: 'r', sort: 'm', n, q, v: par(n), val: [s, s + 1, s + 2].map(par), snabbt: 9000 };
  }
  const EX = { 'm-1': 20, 'm-2': 50, 'm-3': 130 }, exempel = (id, form) => EX[id] ? mellan(id, EX[id]) : uppgift(id, form);
  const uttryck = (u, [r]) => u.sort === 'k' ? `${upp(u.n)} = ${r}` : u.sort === 'r' ? `${rot(u.q)} = ${r}` : `<span class="over">Mellan vilka heltal ligger</span> ${rot(u.q)} ${r}`;
  const svar = u => u.sort === 'm' ? u.v : tal(u.v);
  const papper = (u, f) => u.sort === 'm' ? `${rot(u.q)} ligger mellan<br>${f ? `<b>${u.v}</b>` : '<i class="svarsrad"></i> och <i class="svarsrad"></i>'}` : uttryck(u, [f ? `<b>${svar(u)}</b>` : '<i class="svarsrad"></i>']);
  const fraga = u => u.sort === 'k' ? `Vad är ${tal(u.n)} i kvadrat?` : u.sort === 'r' ? `Vad är roten ur ${tal(u.q)}?` : `Mellan vilka heltal ligger roten ur ${u.q}?`;

  /* ---------- Knepen ---------- */
  function knep(u) {
    const { n, q, sort } = u;
    if (sort === 'm') {
      const fran = Math.max(1, n - 1), l = [fran, fran + 1, fran + 2, fran + 3];
      return { text: `Tänk på kvadrattalen ${l.map(x => x * x).slice(0, 3).join(', ')} och ${l[3] ** 2}. Mellan vilka av dem ligger ${q}? Vad är roten ur dem?`, bild: { typ: 'linje', l, q } };
    }
    if (n < 1 || n % 1) {
      const t = Math.round(n * 10), T = t * t, bild = { typ: 'hundra', t };
      return sort === 'k' ? { text: `${tal(n)} är ${t} ${t === 1 ? 'tiondel' : 'tiondelar'}. ${t} · ${t} = ${T}, och tiondelar gånger tiondelar blir hundradelar.`, bild }
        : { text: `${tal(q)} är ${T} ${T === 1 ? 'hundradel' : 'hundradelar'}. Vilket antal tiondelar gånger sig självt blir det?`, bild };
    }
    if (n >= 20) {
      const t = n / 10; return sort === 'k' ? { text: `${n} är ${t} · 10. Räkna ${t} · ${t} = ${t * t} och 10 · 10 = 100. Multiplicera dem.`, bild: { typ: 'del', a: t, tio: true } }
        : { text: `Skriv ${tal(q)} som ${t * t} · 100. Vad är roten ur ${t * t} och roten ur 100? Multiplicera dem.`, bild: { typ: 'sida', q: tal(q) } };
    }
    if (sort === 'r') {
      if (n < 4) return { text: `Vilket tal gånger sig självt blir ${q}? Räkna rutorna längs en sida.`, bild: { typ: 'rutor', n, fraga: true } };
      const lag = n > 10 ? 10 : n > 5 ? 5 : 2, hog = n >= 10 ? 20 : 10;
      return n === 10 ? { text: 'Vilket tal gånger sig självt blir 100? Tänk på tians tabell.', bild: { typ: 'sida', q } }
        : { text: `Vilket tal gånger sig självt blir ${q}? ${lag} · ${lag} = ${lag * lag} är för litet och ${hog} · ${hog} = ${hog * hog} är för stort.`, bild: { typ: 'sida', q } };
    }
    if (n > 10) { const r = n - 10; return { text: `Dela kvadraten i bitar: 10 · 10 = 100, två gånger 10 · ${r} = ${2 * 10 * r} och ${r} · ${r} = ${r * r}. Lägg ihop.`, bild: { typ: 'del', a: 10, b: r } }; }
    if (n > 5 && n < 9) return { text: `${n} rader med ${n} rutor. 5 rader är 5 · ${n} = ${5 * n}. Lägg till ${n - 5} · ${n} = ${(n - 5) * n}.`, bild: { typ: 'rutor', n, delad: 5 } };
    if (n === 9) return { text: 'Räkna 10 rader med 9 rutor, det är 90. Ta sedan bort en rad med 9.', bild: { typ: 'rutor', n } };
    return { text: `${n}<sup>2</sup> är ${n} · ${n}: ${n} ${n === 1 ? 'rad med 1 ruta' : `rader med ${n} rutor`}. Hur många rutor är det?`, bild: { typ: 'rutor', n } };
  }

  /* ---------- Vad som kan ha blivit fel ---------- */
  const las = s => +String(s).replace(',', '.'), nara = (a, b) => Math.abs(a - b) < 1e-9;
  const prova = (u, [s]) => ({ ratt: u.val ? s === u.v : nara(las(s), u.v) });
  function fel(u, s) {
    const { n, q, sort } = u;
    if (sort === 'm') { const [a, b] = s.split(' och ').map(Number); return q > b * b ? `${b} · ${b} = ${b * b}, så roten ur ${q} är större än ${b}.` : `${a} · ${a} = ${a * a}, så roten ur ${q} är mindre än ${a}.`; }
    const x = las(s); if (!(x >= 0) || x > 1e6) return `Inte ${s}.`;
    if (sort === 'k') return nara(x, 2 * n) && n !== 2 ? `${tal(x)} är 2 · ${tal(n)}. I kvadrat betyder ${tal(n)} · ${tal(n)}.` : n < 2 && n % 1 && nara(x, q * 10) ? `Nästan, men tiondelar gånger tiondelar blir hundradelar.` : n >= 20 && nara(x, q / 10) ? `Det fattas en nolla: ${n} · ${n} har två tior att multiplicera.` : `Inte ${tal(x)}.`;
    return nara(x, q / 2) && !nara(q / 2, n) ? `${tal(x)} är hälften av ${tal(q)}. Roten ur är något annat.` : `${tal(x)} · ${tal(x)} = ${tal(x * x)}, inte ${tal(q)}.`;
  }
  const kort = (id, form) => { const u = exempel(id, form); return [u.sort === 'k' ? upp(u.n) : rot(u.q), u.sort === 'm' ? u.v.replace(' och ', '–') : svar(u)]; };
  return { FAMILJER, FORMER, finns, uppgift, exempel, uttryck, svar, papper, fraga, knep, fel, prova, kort };
})();
if (typeof module !== 'undefined') module.exports = Amne;
