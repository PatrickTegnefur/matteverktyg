/* Pricka talet: talen, tallinjerna och poängen. Vet inget om sidan och går att köra i node.
   En fråga är { html, v, min, max, lika, nyckel }: talet som visas, dess värde, tallinjens ändar och förklaringen efteråt. */
const Spel = (() => {
  const ANTAL = 10, MINUS = '−';
  const brak = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;
  /* 1234,5 blir "1 234,5". Överflödiga nollor tas bort. */
  function skriv(v, dec = 3) {
    const [h, d] = String(Number(Math.abs(v).toFixed(dec))).split('.');
    return (Number(v.toFixed(dec)) < 0 ? MINUS : '') + h.replace(/\B(?=(\d{3})+$)/g, '\u00A0') + (d ? ',' + d : '');
  }
  const ar = (v, dec) => `${Math.abs(v - Number(v.toFixed(dec))) < 1e-9 ? '=' : '≈'} ${skriv(v, dec)}`;
  const sgd = (a, b) => b ? sgd(b, a % b) : a;

  const heltal = (s, a, b) => a + Math.floor(s() * (b - a + 1)), valj = (s, l) => l[Math.floor(s() * l.length)];
  const TALBAS = { 10: 'tiondelar', 100: 'hundradelar', 1000: 'tusendelar' };

  const hela = s => { const max = valj(s, [100, 1000, 1000, 10000]), v = heltal(s, 3, 97) * max / 100 + (max === 1000 && s() < .4 ? heltal(s, 1, 9) : 0); return { html: skriv(v), v, min: 0, max, lika: '' }; };
  function decimal(s, max = valj(s, [1, 1, 1, 2])) {
    const n = valj(s, [10, 100, 100, 1000]), t = n === 100 && s() < .4 ? heltal(s, 1, 9) : heltal(s, 1, n * max - 1), v = t / n;
    return { html: skriv(v), v, min: 0, max, lika: v < 1 && t % 10 ? `= ${brak(t, n)} eller ${t === 1 ? '1 ' + TALBAS[n].slice(0, -2) : `${t} ${TALBAS[n]}`}` : '' };
  }
  function brakfraga(s, max = valj(s, [1, 1, 2])) {
    let t, n; do { n = heltal(s, 2, 12); t = heltal(s, 1, n * max - 1); } while (sgd(t, n) > 1 || n === 11);
    const hel = Math.floor(t / n);
    return { html: brak(t, n), v: t / n, min: 0, max, lika: `${hel ? `= ${hel} ${brak(t - hel * n, n)} ` : ''}${ar(t / n, 3)}` };
  }
  function procent(s, max) { const p = s() < .3 ? heltal(s, 1, 9) : heltal(s, 1, 20 * max - 1) * 5; return { html: `${p} %`, v: p / 100, min: 0, max, lika: `= ${brak(p, 100)} = ${skriv(p / 100)}` }; }
  const blandat = s => { const max = valj(s, [1, 1, 2]); return valj(s, [decimal, brakfraga, procent, procent])(s, max); };
  function negativa(s) {
    const g = valj(s, [10, 10, 1, 100]), v = (s() < .75 ? -1 : 1) * (g === 10 ? heltal(s, 1, 19) / 2 : g === 1 ? heltal(s, 1, 19) / 20 : heltal(s, 1, 19) * 5);
    return { html: skriv(v), v, min: -g, max: g, lika: `ligger ${skriv(Math.abs(v))} till ${v < 0 ? 'vänster' : 'höger'} om noll` };
  }
  function rotter(s) {
    if (s() < .6) {
      let n; do n = heltal(s, 2, 99); while (Number.isInteger(Math.sqrt(n)) && s() < .7);
      const r = Math.sqrt(n), g = Math.floor(r); return { html: `√<span class="rot">${n}</span>`, v: r, min: 0, max: 10, lika: Number.isInteger(r) ? `= ${r}, eftersom ${r} · ${r} = ${n}` : `ligger mellan √<span class="rot">${g * g}</span> = ${g} och √<span class="rot">${(g + 1) ** 2}</span> = ${g + 1}` };
    }
    const [b, e, max] = valj(s, [[2, 3, 10], [3, 2, 10], [2, 2, 10], [2, 5, 100], [2, 6, 100], [3, 3, 100], [4, 3, 100], [3, 4, 100], [5, 2, 100], [6, 2, 100], [7, 2, 100], [8, 2, 100], [9, 2, 100], [.5, 2, 1], [.3, 2, 1], [.7, 2, 1], [.9, 2, 1], [.5, 3, 1], [.8, 2, 1]]);
    return { html: `${skriv(b)}<sup>${e}</sup>`, v: b ** e, min: 0, max, lika: `= ${Array(e).fill(skriv(b)).join(' · ')} = ${skriv(b ** e)}` };
  }
  const NIVAER = [
    { id: 'hela', ak: 7, namn: 'Hela tal', kort: 'Från 0 till 100, 1 000 eller 10 000', ex: '370', fraga: hela },
    { id: 'decimaltal', ak: 7, namn: 'Decimaltal', kort: 'Är 0,08 nära 0,8?', ex: '0,08', fraga: decimal },
    { id: 'brak', ak: 7, namn: 'Bråk', kort: 'Mindre och större än en hel', ex: brak(3, 8), fraga: brakfraga },
    { id: 'blandat', ak: 7, namn: 'Bråk, decimaltal och procent', kort: 'Samma tal i olika form', ex: '45 %', fraga: blandat },
    { id: 'negativa', ak: 8, namn: 'Negativa tal', kort: 'På båda sidor om noll', ex: '−3,5', fraga: negativa },
    { id: 'rotter', ak: 9, namn: 'Kvadratrötter och potenser', kort: 'Mellan vilka heltal ligger roten?', ex: '√<span class="rot">30</span>', fraga: rotter }
  ];

  /* Tio olika frågor. Inget tal ligger alldeles intill en ände, och två frågor i rad har inte nästan samma plats. */
  function omgang(id, slump = Math.random) {
    const niva = NIVAER.find(n => n.id === id), ut = [], tagna = new Set();
    for (let forsok = 0; ut.length < ANTAL && forsok < 5000; forsok++) {
      const f = niva.fraga(slump), plats = (f.v - f.min) / (f.max - f.min), forra = ut[ut.length - 1];
      if (plats < .005 || plats > .995 || tagna.has(f.html) || forsok < 4000 && forra && Math.abs(forra.plats - plats) < .06) continue;
      tagna.add(f.html); ut.push({ ...f, plats });
    }
    return ut;
  }
  /* Avståndet räknas som andel av hela tallinjen. Inom en hundradel är det mitt i prick, och en femtedel bort ger inget. */
  const fel = (f, gissning) => Math.abs(gissning - f.plats);
  const poang = x => x <= .01 ? 100 : Math.max(0, Math.round(100 * (1 - (x - .01) / .19)));
  const omdome = x => x <= .01 ? 'Mitt i prick!' : x <= .03 ? 'Nästan perfekt!' : x <= .08 ? 'Nära!' : x <= .2 ? 'En bit ifrån.' : 'Långt ifrån.';
  const MISS = .06;
  return { ANTAL, MISS, NIVAER, omgang, fel, poang, omdome, skriv };
})();
if (typeof module !== 'undefined') module.exports = Spel;
