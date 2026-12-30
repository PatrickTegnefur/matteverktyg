/* Sista stenen: reglerna, datorn och knepet. Går att köra i node. */
const Sten = (() => {
  const slump = n => Math.floor(Math.random() * n);
  const NIVAER = { klassisk: () => ({ antal: 21, max: 3, vinner: false }), guld: () => ({ antal: 20, max: 3, vinner: true }), slump: () => { const max = 2 + slump(4); return { antal: 14 + slump(11), max, vinner: slump(2) === 1 }; } };
  const nytt = (niva, tur = 0) => { const r = NIVAER[niva](); return { ...r, kvar: r.antal, tur, drag: [], vinnare: null }; };
  /* Farligt antal: den som ska ta när det är så många kvar förlorar om den andra spelar rätt */
  const farligt = (r, n) => n % (r.max + 1) === (r.vinner ? 0 : 1);
  const farliga = r => Array.from({ length: r.antal }, (_, i) => i + 1).filter(n => farligt(r, n));
  function ta(p, n) { n = Math.min(n, p.kvar, p.max); p.drag.push([p.tur, n]); p.kvar -= n; if (!p.kvar) p.vinnare = p.vinner ? p.tur : 1 - p.tur; else p.tur = 1 - p.tur; return n; }
  /* Rätt drag lämnar ett farligt antal. Finns inget sådant tas ett litet antal på måfå. */
  function basta(p) { for (let n = 1; n <= Math.min(p.max, p.kvar); n++) if (p.kvar - n > 0 ? farligt(p, p.kvar - n) : p.vinner) return n; return 0; }
  function datorns(p, mastare) { const b = basta(p); return b && (mastare || p.kvar <= p.max + 2 || Math.random() < .35) ? b : 1 + slump(Math.min(p.max, p.vinner ? p.kvar : Math.max(1, p.kvar - 1))); }
  /* Följdfrågan när knepet är hittat: ett stort antal och ett nytt högsta antal */
  function fraga() { for (;;) { const max = 3 + slump(5), vinner = slump(2) === 1, antal = 30 + slump(60), p = { max, vinner, kvar: antal, antal }, svar = basta(p); if (svar) { const m = max + 1, rest = vinner ? 0 : 1; return { max, vinner, antal, svar, losning: `Du vill lämna ett farligt antal. De farliga ligger ${m} steg isär: ${[0, 1, 2].map(i => rest + (i + (vinner ? 1 : 0)) * m).join(', ')} och så vidare. Närmast under ${antal} är ${antal - svar}, så du tar ${svar}.` }; } } }
  return { NIVAER, nytt, farligt, farliga, ta, basta, datorns, fraga };
})();
if (typeof module !== 'undefined') module.exports = Sten;
