/* Fyra i rad med produkter: reglerna. Vet inget om sidan och går att köra i node.
   Alla tal är bråk [täljare, nämnare] i enklaste form. Planen har 6 gånger 6 rutor. */
const Spel = (() => {
  const SIDA = 6, hel = l => l.map(x => [x, 1]);
  /* Faktorerna är valda så att de ger exakt 36 olika produkter, en för varje ruta */
  const NIVAER = [
    { id: 'tabeller', namn: 'Multiplikationstabellerna', kort: 'Faktorer från 1 till 9', faktorer: hel([1, 2, 3, 4, 5, 6, 7, 8, 9]) },
    { id: 'decimaltal', namn: 'Decimaltal', kort: 'Tiondelar gånger tiondelar', dec: true, faktorer: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => forkorta(x, 10)) },
    { id: 'negativa', namn: 'Negativa tal', kort: 'Vilket tecken får produkten?', faktorer: hel([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]) },
    { id: 'brak', namn: 'Bråk', kort: 'Bråk och heltal, svar i enklaste form', faktorer: [[1, 4], [1, 3], [2, 5], [1, 2], [2, 3], [3, 2], [2, 1], [3, 1], [4, 1]] }
  ];
  function forkorta(t, n) { let a = Math.abs(t), b = n; while (b) [a, b] = [b, a % b]; return [t / a, n / a]; }
  const ganger = (a, b) => forkorta(a[0] * b[0], a[1] * b[1]), lika = (a, b) => a[0] === b[0] && a[1] === b[1];

  function produkter(n) {
    const ut = []; n.faktorer.forEach((a, i) => n.faktorer.slice(i).forEach(b => { const p = ganger(a, b); if (!ut.some(x => lika(x, p))) ut.push(p); }));
    return ut;
  }
  const RADER = [];
  for (let r = 0; r < SIDA; r++) for (let k = 0; k < SIDA; k++) for (const [dr, dk] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const l = [0, 1, 2, 3].map(i => [r + dr * i, k + dk * i]); if (l.every(([a, b]) => a >= 0 && b >= 0 && a < SIDA && b < SIDA)) RADER.push(l.map(([a, b]) => a * SIDA + b));
  }

  /* mark: numren på de två markerade faktorerna. null betyder att spelaren får välja fritt. */
  function nytt(id, borjar = 0, slump = Math.random) {
    const niva = NIVAER.find(n => n.id === id), rutor = produkter(niva).map(p => [slump(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return { id, niva, rutor, agare: Array(36).fill(null), mark: [Math.floor(slump() * niva.faktorer.length), null], tur: borjar, vinnare: null, rad: null };
  }
  const rutan = (p, a, b) => p.rutor.findIndex(x => lika(x, ganger(p.niva.faktorer[a], p.niva.faktorer[b])));
  const giltigt = (p, [a, b]) => (p.mark[0] === null || p.mark[1] === null) ? (p.mark[0] === null || a === p.mark[0]) && (p.mark[1] === null || b === p.mark[1]) : (a === p.mark[0]) !== (b === p.mark[1]);

  /* Alla drag som ger en ledig ruta */
  function drag(p) {
    const ut = [], n = p.niva.faktorer.length;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (giltigt(p, [a, b])) { const r = rutan(p, a, b); if (p.agare[r] === null) ut.push({ val: [a, b], ruta: r }); }
    return ut;
  }
  /* Spelaren har valt två faktorer och pekar på rutan med produkten. Fel ruta: turen går över och markeringarna ligger kvar. */
  function svara(p, val, ruta) {
    const facit = rutan(p, ...val), ratt = facit === ruta;
    if (ratt) {
      p.agare[ruta] = p.tur; p.mark = [...val];
      const rad = RADER.find(l => l.includes(ruta) && l.every(i => p.agare[i] === p.tur));
      if (rad) { p.vinnare = p.tur; p.rad = RADER.filter(l => l.every(i => p.agare[i] === p.tur)).flat(); return ratt; }
      if (p.agare.every(x => x !== null)) { p.vinnare = -1; return ratt; }
    }
    p.tur = 1 - p.tur;
    if (!drag(p).length) p.mark = [null, null];
    return ratt;
  }
  /* Datorn vinner om den kan, stoppar oftast motståndaren och bygger annars vidare på sina egna rader */
  function datorns(p, slump = Math.random) {
    const jag = p.tur, varde = d => {
      let s = slump() * 2;
      for (const l of RADER) if (l.includes(d.ruta)) {
        const mina = l.filter(i => p.agare[i] === jag).length, dina = l.filter(i => p.agare[i] === 1 - jag).length;
        if (mina && dina) continue;
        s += dina ? [0, 1, 6, 200][dina] : [1, 3, 10, 1000][mina];
      }
      return s;
    };
    const alla = drag(p); if (slump() < .15) return alla[Math.floor(slump() * alla.length)];
    return alla.map(d => [varde(d), d]).sort((a, b) => b[0] - a[0])[0][1];
  }

  /* HTML för ett tal: stående bråk, decimaltal med kommatecken eller heltal */
  function html(t, dec) {
    const m = t[0] < 0 ? '−' : '', a = Math.abs(t[0]);
    if (dec) return m + String(Number((a / t[1]).toFixed(2))).replace('.', ',');
    return t[1] === 1 ? m + a : `${m}<span class="pt-brak"><span>${a}</span><span>${t[1]}</span></span>`;
  }
  return { SIDA, NIVAER, RADER, produkter, ganger, nytt, rutan, giltigt, drag, svara, datorns, html };
})();
if (typeof module !== 'undefined') module.exports = Spel;
