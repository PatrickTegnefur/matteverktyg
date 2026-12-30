/* Tjugofyra: talen, lösaren och poängen. Går att köra i node. Alla värden är exakta bråk [täljare, nämnare]. */
const Tjugo = (() => {
  const MAL = 24, TECKEN = ['+', '−', '·', '/'];
  const sgd = (a, b) => b ? sgd(b, a % b) : Math.abs(a), kort = ([a, b]) => { if (b < 0) { a = -a; b = -b; } const g = sgd(a, b) || 1; return [a / g, b / g]; };
  /* null = går inte att räkna ut (division med noll) */
  function rakna([a, b], t, [c, d]) { if (t === '/') return c === 0 ? null : kort([a * d, b * c]); return kort(t === '·' ? [a * c, b * d] : [t === '+' ? a * d + c * b : a * d - c * b, b * d]); }
  const lika = v => v[1] === 1 && v[0] === MAL;

  /* Uttryck: { v: värde, s: text, p: prioritet } där 3 = tal, 2 = gånger och delat, 1 = plus och minus. Parenteser sätts bara när de behövs. */
  const blad = n => ({ v: [n, 1], s: n < 0 ? `−${-n}` : String(n), p: n < 0 ? 0 : 3, ops: '' });
  const par = x => `(${x.s})`;
  function ihop(x, t, y) {
    const v = rakna(x.v, t, y.v); if (!v) return null; const p = t === '+' || t === '−' ? 1 : t === '·' ? 2 : 3;
    const neg = e => e.s[0] === '−'; let s;
    if (t === '/') s = `<span class="pt-brak"><span>${x.s}</span><span>${y.s}</span></span>`;
    else { const V = p === 2 && x.p === 1 ? par(x) : x.s, H = neg(y) || (p === 2 && y.p === 1) || (t === '−' && y.p === 1) ? par(y) : y.s; s = `${V} ${t} ${H}`; }
    return { v, s, p, ops: x.ops + t + y.ops };
  }
  /* Alla lösningar till en uppsättning tal, en per sätt att räkna */
  function losningar(tal, max = 400) {
    const ut = new Map(), sok = l => { if (ut.size >= max) return; if (l.length === 1) { if (lika(l[0].v)) ut.set(l[0].s, l[0]); return; } for (let i = 0; i < l.length; i++) for (let j = 0; j < l.length; j++) { if (i === j) continue; const rest = l.filter((_, k) => k !== i && k !== j); for (const t of TECKEN) { if ((t === '+' || t === '·') && i > j) continue; const r = ihop(l[i], t, l[j]); if (r) sok([...rest, r]); } } };
    sok(tal.map(blad)); return [...ut.values()];
  }
  /* Lättaste lösningen först: hellre plus och gånger, utan bråk på vägen */
  const krav = l => [...l.ops].reduce((s, t) => s + { '+': 0, '·': 1, '−': 2, '/': 5 }[t], 0) + (l.s.match(/\(/g) || []).length;
  const basta = tal => losningar(tal).sort((a, b) => krav(a) - krav(b))[0];
  const slump = n => Math.floor(Math.random() * n);
  function dra(niva) {
    for (;;) {
      const t = [0, 0, 0, 0].map(() => 1 + slump(niva === 'latt' ? 8 : 9)); if (niva === 'negativa') { const n = 1 + slump(2); for (let i = 0; i < n; i++) t[i] = -t[i]; t.sort(() => Math.random() - .5); }
      const l = losningar(t); if (!l.length) continue; const k = Math.min(...l.map(krav)), n = l.length;
      if (niva === 'latt' ? k <= 2 && n >= 6 : niva === 'medel' ? k >= 2 && k <= 5 : niva === 'svar' ? k >= 5 && n <= 8 : k <= 5) return t;
    }
  }
  return { MAL, TECKEN, rakna, lika, blad, ihop, losningar, basta, krav, dra };
})();
if (typeof module !== 'undefined') module.exports = Tjugo;
