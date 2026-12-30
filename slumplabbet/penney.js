/* Penneys spel: räknar och vet inget om sidan. En sekvens är tre tecken, F (fågel) eller K (krona).
   Två spelare väljer var sin sekvens. Samma mynt kastas tills en av dem har kommit, tre kast i rad. */
const Penney = (() => {
  const ALLA = ['FFF', 'FFK', 'FKF', 'FKK', 'KFF', 'KFK', 'KKF', 'KKK'];
  const byt = x => x === 'F' ? 'K' : 'F';
  const kasta = (slump = Math.random) => slump() < .5 ? 'F' : 'K';
  /* Bästa svaret: motsatsen till motståndarens andra tecken, följt av motståndarens två första. */
  const svar = s => byt(s[1]) + s[0] + s[1];
  /* Kastar tills någon vinner. */
  function omgang(a, b, slump) {
    let rad = '';
    for (;;) { rad += kasta(slump); const s = rad.slice(-3); if (s === a || s === b) return { rad, vinnare: s === a ? 'a' : 'b' }; }
  }
  /* Conways metod: hur mycket slutet av x passar ihop med början av y. */
  const passar = (x, y) => [1, 2, 3].reduce((n, k) => n + (x.slice(-k) === y.slice(0, k) ? 2 ** (k - 1) : 0), 0);
  const sgd = (a, b) => b ? sgd(b, a % b) : a;
  /* Chansen att b kommer före a, som [täljare, nämnare] i enklaste form. */
  function chans(b, a) {
    const v = passar(a, a) - passar(a, b), f = passar(b, b) - passar(b, a), d = sgd(v, v + f);
    return [v / d, (v + f) / d];
  }
  return { ALLA, byt, kasta, svar, omgang, chans };
})();
if (typeof module !== 'undefined') module.exports = Penney;
