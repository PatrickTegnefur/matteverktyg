/* Räknar med slumpen och vet inget om sidan.
   Ett försök har en lista med utfall. Varje utfall har ett id, ett namn och en vikt.
   Sannolikheten för utfallet är vikten delad med summan av alla vikter (total). */
const Slump = (() => {
  const FARGER = {
    hjul: [{ namn: 'Blå', farg: 'bla' }, { namn: 'Gul', farg: 'gul' }, { namn: 'Orange', farg: 'orange' }, { namn: 'Lila', farg: 'lila' }],
    pase: [{ namn: 'Röd', flera: 'röda', farg: 'rod' }, { namn: 'Blå', flera: 'blå', farg: 'bla' }, { namn: 'Gul', flera: 'gula', farg: 'gul' }]
  };
  const summa = lista => lista.reduce((a, b) => a + b, 0);
  const forsok = utfall => ({ utfall: utfall.filter(u => u.vikt > 0), total: summa(utfall.map(u => u.vikt)) });

  const tarning = () => forsok([1, 2, 3, 4, 5, 6].map(n => ({ id: n, namn: String(n), vikt: 1 })));
  const mynt = () => forsok([{ id: 1, namn: 'Krona', vikt: 1 }, { id: 2, namn: 'Klave', vikt: 1 }]);
  const hjul = delar => forsok(delar.map((d, i) => ({ id: i + 1, namn: FARGER.hjul[i].namn, farger: [FARGER.hjul[i].farg], vikt: d })));

  /* Kulpåsen. Med två kulor är utfallen ordnade par: röd, blå är ett annat utfall än blå, röd. Då är id 11, 12, 13, 21 och så vidare. */
  function pase(kulor, antal, tillbaka) {
    const F = FARGER.pase;
    if (antal === 1) return forsok(kulor.map((k, i) => ({ id: i + 1, namn: F[i].namn, farger: [F[i].farg], vikt: k })));
    const par = [];
    kulor.forEach((a, i) => kulor.forEach((b, j) => {
      const kvar = b - (!tillbaka && i === j ? 1 : 0);
      par.push({ id: (i + 1) * 10 + j + 1, namn: `${F[i].namn}, ${F[j].namn.toLowerCase()}`, farger: [F[i].farg, F[j].farg], vikt: a * kvar, steg: [a, kvar] });
    }));
    return forsok(par);
  }

  /* Drar ett utfall och ger platsen i listan */
  function dra(f, slump = Math.random) {
    let x = slump() * f.total;
    for (let i = 0; i < f.utfall.length; i++) { x -= f.utfall[i].vikt; if (x < 0) return i; }
    return f.utfall.length - 1;
  }
  /* Hur många av möjligheterna som är gynnsamma. valda är en mängd med id. */
  const gynnsamma = (f, valda) => summa(f.utfall.filter(u => valda.has(u.id)).map(u => u.vikt));

  /* Kurvan: relativ frekvens efter 1, 2, 3 ... försök, uttunnad till ungefär max punkter. Ger [[försök, andel]]. */
  function kurva(resultat, antal, lyckat, max = 500) {
    const hopp = Math.max(1, Math.ceil(antal / max)), ut = [];
    let traff = 0;
    for (let i = 0; i < antal; i++) {
      if (lyckat[resultat[i]]) traff++;
      if (i % hopp === 0 || i === antal - 1) ut.push([i + 1, traff / (i + 1)]);
    }
    return ut;
  }
  return { FARGER, summa, tarning, mynt, hjul, pase, dra, gynnsamma, kurva };
})();
if (typeof module !== 'undefined') module.exports = Slump;
