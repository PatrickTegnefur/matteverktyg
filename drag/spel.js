/* Dragkampen: reglerna och datorns drag. Går att köra i node.
   Spelare 0 drar mot det negativa målet och spelare 1 mot det positiva. */
const Drag = (() => {
  const NIVAER = { plus: { tal: 6, mal: 15, tecken: ['+'] }, bada: { tal: 9, mal: 20, tecken: ['+', '−'] } };
  const STRAFF = 3, VARV = 12;                                                   // högst så många drag var, sedan vinner den som har repet på sin sida
  const slump = n => Math.floor(Math.random() * n);
  const kort = n => (1 + slump(n.tal)) * (slump(2) ? 1 : -1), tecken = n => n.tecken[slump(n.tecken.length)];
  /* En ny hand har alltid minst ett positivt och ett negativt kort */
  function hand(n) { for (;;) { const h = [0, 0, 0, 0].map(() => kort(n)); if (h.some(t => t > 0) && h.some(t => t < 0)) return h; } }
  const nytt = (niva, tur = 0) => { const n = NIVAER[niva]; return { niva, ...n, lage: 0, tur, drag: 0, hander: [hand(n), hand(n)], ko: [[tecken(n), tecken(n)], [tecken(n), tecken(n)]], vinnare: null }; };
  const rakna = (a, t, b) => t === '+' ? a + b : a - b;
  /* Spelaren lägger kortet i handen. ratt = svarade spelaren rätt? Annars drar den andra repet minst tre steg,
     så att det aldrig lönar sig att svara fel för att slippa ett dåligt kort. */
  function spela(p, k, ratt = true) {
    const i = p.tur, n = NIVAER[p.niva], t = p.ko[i][0], v = p.hander[i][k], fran = p.lage;
    let till = rakna(p.lage, t, v); if (!ratt) till = i ? Math.min(till, p.lage - STRAFF) : Math.max(till, p.lage + STRAFF); p.lage = Math.max(-p.mal, Math.min(p.mal, till));
    p.hander[i][k] = kort(n); p.ko[i] = [p.ko[i][1], tecken(n)]; p.drag++; p.tur = 1 - i;
    if (Math.abs(p.lage) >= p.mal) p.vinnare = p.lage < 0 ? 0 : 1; else if (p.drag >= 2 * VARV) p.vinnare = p.lage === 0 ? -1 : p.lage < 0 ? 0 : 1;
    return { fran, t, v, till: p.lage };
  }
  /* Datorn räknar ut hur långt varje kort drar nu och sparar gärna kort som passar nästa tecken */
  function datorns(p) {
    const i = p.tur, r = i ? 1 : -1, [t, nasta] = p.ko[i], varde = (te, v) => (te === '+' ? v : -v) * r; let basta = -1e9, val = 0;
    p.hander[i].forEach((v, k) => { const kvar = Math.max(...p.hander[i].filter((_, q) => q !== k).map(u => varde(nasta, u))), s = varde(t, v) + .4 * kvar + Math.random(); if (s > basta) { basta = s; val = k; } });
    return val;
  }
  return { NIVAER, VARV, STRAFF, nytt, rakna, spela, datorns };
})();
if (typeof module !== 'undefined') module.exports = Drag;
