/* Linjeförsvaret: monstren, linjerna och poängen. Går att köra i node. */
const Linje = (() => {
  const X = 10, Y = 5, LIV = 3, SKOTT = 8, slump = n => Math.floor(Math.random() * n), helt = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  /* k är ett bråk [täljare, nämnare], så att linjen aldrig avrundas */
  const NIVAER = { sikte: { k: helt(-3, 3).map(t => [t, 1]), sikte: true }, hela: { k: helt(-4, 4).map(t => [t, 1]) }, halva: { k: helt(-8, 8).map(t => [t, 2]) }, brak: { k: [1, 2, 3, 4, 5].flatMap(n => helt(-9, 9).map(t => [t, n])) } };
  const traffar = (m, k, b) => m.y * k[1] === k[0] * m.x + b * k[1], iTraff = (l, k, b) => l.filter(m => traffar(m, k, b));
  const poang = n => n * (n + 1) / 2;
  /* Skottet som träffar flest, och bland dem det med enklast lutning */
  function basta(l, niva, villkor = () => true) { let b = null; const vikt = k => Math.abs(k[0]) + 3 * k[1]; for (const k of NIVAER[niva].k) if (villkor(k)) for (let m = -Y; m <= Y; m++) { const n = iTraff(l, k, m).length; if (n && (!b || n > b.n || n === b.n && vikt(k) < vikt(b.k))) b = { k, m, n }; } return b; }
  /* Fyll på med monster. Av många förslag väljs ett där ett lutande skott kan träffa minst två, helst tre, och är bättre än ett vågrätt. */
  function fyll(l, antal, niva) {
    let val = null, bastN = -1; for (let f = 0; f < 30; f++) { const n = [...l]; let s = 0; while (n.length < antal && s++ < 200) { const m = { x: (5 + slump(X - 4)) * (slump(2) ? 1 : -1), y: slump(2 * Y + 1) - Y, sort: slump(3), id: Math.random() }; if (!n.some(q => q.x === m.x && q.y === m.y)) n.push(m); } const b = basta(n, niva, k => k[0] !== 0), p = basta(n, niva, k => k[0] === 0), v = (b ? Math.min(3, b.n) : 0) - (p && b && p.n >= b.n ? 1.5 : 0) + Math.random(); if (v > bastN) { bastN = v; val = n; } } return val;
  }
  /* Alla går ett steg mot y-axeln. Svaret är de som kom fram. */
  function steg(l) { l.forEach(m => { m.x -= Math.sign(m.x); }); return l.filter(m => m.x === 0); }
  const kText = ([t, n], br) => { const s = t < 0 ? '−' : ''; t = Math.abs(t); if (t % n === 0) return s + t / n; if (n === 2) return s + String(t / 2).replace('.', ','); const g = (a, b) => b ? g(b, a % b) : a, d = g(t, n); return `${s}${br ? br(t / d, n / d) : `${t / d}/${n / d}`}`; };
  function ekvation(k, m, br) { const v = kText(k, br); return `y = ${k[0] === 0 ? (m < 0 ? '−' + -m : m) : `${v === '1' ? '' : v === '−1' ? '−' : v}x${m ? m > 0 ? ` + ${m}` : ` − ${-m}` : ''}`}`; }
  return { X, Y, LIV, SKOTT, NIVAER, traffar, iTraff, poang, basta, fyll, steg, kText, ekvation };
})();
if (typeof module !== 'undefined') module.exports = Linje;
