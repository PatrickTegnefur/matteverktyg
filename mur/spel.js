/* Bygg muren: reglerna och datorns drag. Går att köra i node. Alla längder räknas i delar av en hel, till exempel åttondelar. */
const Mur = (() => {
  const RADER = 4, b = (t, n) => ({ t, n, visa: 'brak' }), d = (t, n) => ({ t, n, visa: 'decimal' }), pr = (t, n) => ({ t, n, visa: 'procent' });
  /* vikt = hur många stenar av varje sort som finns i säcken */
  const NIVAER = {
    attondelar: { delar: 8, svar: 'brak', stenar: [[b(1, 2), 3], [b(1, 4), 5], [b(3, 4), 1], [b(1, 8), 6], [b(3, 8), 3], [b(5, 8), 1], [b(2, 4), 1], [b(2, 8), 2]] },
    tolftedelar: { delar: 12, svar: 'brak', stenar: [[b(1, 2), 3], [b(1, 3), 4], [b(2, 3), 1], [b(1, 4), 4], [b(1, 6), 5], [b(1, 12), 5], [b(5, 12), 2], [b(2, 6), 1]] },
    procent: { delar: 20, svar: 'procent', stenar: [[pr(1, 2), 1], [b(1, 2), 1], [b(1, 5), 3], [d(1, 5), 2], [pr(1, 5), 2], [b(1, 4), 2], [d(1, 4), 2], [pr(1, 4), 2], [b(1, 10), 3], [d(1, 10), 3], [pr(1, 10), 3], [pr(3, 20), 2], [pr(1, 20), 5], [pr(3, 10), 1], [d(2, 5), 1], [d(3, 10), 1]] }
  };
  const slump = n => Math.floor(Math.random() * n), langd = (n, s) => s.t * n.delar / s.n;
  function dra(n) { let x = slump(n.stenar.reduce((s, q) => s + q[1], 0)); for (const [s, v] of n.stenar) { x -= v; if (x < 0) return s; } }
  function par(n) { for (;;) { const p = [dra(n), dra(n)]; if (langd(n, p[0]) !== langd(n, p[1])) return p; } }
  /* Den som väljer tar en sten, och den andra får den som blir över. fas: valj, lagg */
  const nytt = (niva, tur = 0) => { const p = { niva, valjer: tur, tur, murar: [0, 1].map(() => Array.from({ length: RADER }, () => [])), spill: [0, 0], par: par(NIVAER[niva]), fas: 'valj', sten: null, kvar: null, vinnare: null }; return p; };
  const N = p => NIVAER[p.niva], fylld = (p, i, r) => p.murar[i][r].reduce((s, q) => s + langd(N(p), q), 0), saknas = (p, i, r) => N(p).delar - fylld(p, i, r);
  const ryms = (p, i, sten) => p.murar[i].map((_, r) => saknas(p, i, r) >= langd(N(p), sten)), hela = (p, i) => p.murar[i].filter((_, r) => saknas(p, i, r) === 0).length;
  function valj(p, k) { p.sten = p.par[k]; p.kvar = p.par[1 - k]; p.fas = 'lagg'; p.tur = p.valjer; }
  /* rad = null när stenen inte ryms eller när svaret var fel: då hamnar den i högen */
  function lagg(p, rad) {
    const i = p.tur; if (rad === null) p.spill[i]++; else p.murar[i][rad].push(p.sten);
    if (hela(p, i) === RADER) { p.vinnare = i; return; }
    if (p.kvar) { p.sten = p.kvar; p.kvar = null; p.tur = 1 - i; } else { p.sten = null; p.valjer = 1 - p.valjer; p.tur = p.valjer; p.par = par(N(p)); p.fas = 'valj'; }
  }
  /* Hur bra en lucka är: tom rad och luckor som många stenar fyller är bra, udda smala luckor är sämre */
  function lucka(n, s) { if (s === 0) return 14; const alla = n.stenar.reduce((a, q) => a + q[1], 0), precis = n.stenar.filter(q => langd(n, q[0]) === s).reduce((a, q) => a + q[1], 0) / alla, gar = n.stenar.filter(q => langd(n, q[0]) <= s).reduce((a, q) => a + q[1], 0) / alla; return 8 * precis + 5 * gar - 6 * s / n.delar; }
  function bastaRad(p, i, sten) { let b1 = -1e9, rad = null; ryms(p, i, sten).forEach((ok, r) => { if (!ok) return; const s = saknas(p, i, r), v = lucka(N(p), s - langd(N(p), sten)) - lucka(N(p), s) + Math.random() * .3; if (v > b1) { b1 = v; rad = r; } }); return { rad, v: rad === null ? -5 : b1 }; }
  function datornValjer(p) { const i = p.valjer, m = 1 - i, v = k => bastaRad(p, i, p.par[k]).v - .7 * bastaRad(p, m, p.par[1 - k]).v; return v(0) >= v(1) ? 0 : 1; }
  return { RADER, NIVAER, langd, nytt, fylld, saknas, ryms, hela, valj, lagg, bastaRad, datornValjer };
})();
if (typeof module !== 'undefined') module.exports = Mur;
