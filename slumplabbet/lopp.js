/* Hästkapplöpningen: räknar och vet inget om sidan. Två tärningar kastas, och hästen med summans nummer går ett steg. */
const Lopp = (() => {
  const HASTAR = Array.from({ length: 12 }, (_, i) => i + 1), STEG = 10;
  const satt = n => n < 2 || n > 12 ? 0 : 6 - Math.abs(n - 7);            // antal utfall av 36 som ger summan n
  const tarning = (slump = Math.random) => 1 + Math.floor(slump() * 6);
  const nytt = () => ({ steg: Array(13).fill(0), kast: 0, vinnare: null });     // steg[n] är hur långt häst n har kommit
  function flytta(lopp, a, b) {
    const n = a + b;
    lopp.kast++;
    if (++lopp.steg[n] === STEG) lopp.vinnare = n;
    return n;
  }
  function helt(slump) { const l = nytt(); while (!l.vinnare) flytta(l, tarning(slump), tarning(slump)); return l; }
  return { HASTAR, STEG, satt, tarning, nytt, flytta, helt };
})();
if (typeof module !== 'undefined') module.exports = Lopp;
