/* Nivåtrappan. Varje steg lägger till EN ny sak.
   ak: årskursen där steget kommer i undervisningen. Den styr färg och chip, och följer målen i planering/start.js.
   uttryck: mönster där bokstäver byts mot slumpade tal, med gränser i tal.
   En lista i listan är ett par: samma tal två gånger, först utan och sedan med parentes.
   Hur ett uttryck skrivs står överst i regler.js. */
const STEG = [
  { namn: 'Från vänster till höger', nytt: 'Bara plus och minus', grupp: 'Grunden', ak: 7, ex: '14 - 5 + 8',
    tal: { a: [8, 25], b: [2, 9], c: [2, 9], d: [2, 9] },
    uttryck: ['a - b + c', 'a - b - c', 'a + b - c', 'a - b + c - d'] },
  { namn: 'Gånger före plus och minus', nytt: 'En multiplikation', grupp: 'Grunden', ak: 7, ex: '2 + 3*4',
    tal: { a: [2, 9], b: [2, 9], c: [2, 9], s: [15, 40] },
    uttryck: ['a + b*c', 'a*b + c', 's - b*c', 'a*b - c'] },
  { namn: 'Flera multiplikationer', nytt: 'Fler termer att hålla reda på', grupp: 'Grunden', ak: 7, ex: '12 + 3*4 - 2*5',
    tal: { a: [2, 6], b: [2, 9], c: [2, 5], d: [2, 6], e: [4, 20] },
    uttryck: ['a*b + c*d', 'a*b - c*d', 'e + a*b - c*d', 'a*b - e + c*d'] },
  { namn: 'Division som bråk', nytt: 'Bråkstrecket betyder delat med', grupp: 'Division och parentes', ak: 7, ex: '6 + {8|4}',
    tal: { t: [6, 48], n: [2, 8], a: [3, 15], b: [2, 6], c: [2, 6] },
    uttryck: ['a + {t|n}', '{t|n} + b*c', 'a - {t|n}', 'b*c - {t|n}', '{t|n}*b + a'] },
  { namn: 'Parentesen först', nytt: 'Samma tal med och utan parentes', grupp: 'Division och parentes', ak: 7, ex: '(5 + 3)*2',
    tal: { a: [2, 9], b: [2, 9], c: [2, 6], s: [10, 20] },
    uttryck: [['a + b*c', '(a + b)*c'], ['a*b + c', 'a*(b + c)'], ['s - a - b', 's - (a - b)'], ['c*a - b', 'c*(a - b)']] },
  { namn: 'Flera räknesätt och parentes', nytt: 'Reglerna gäller även inuti parentesen', grupp: 'Division och parentes', ak: 7, ex: '2*(3 + 4*2)',
    tal: { a: [2, 5], b: [2, 8], c: [2, 5], d: [2, 5], s: [15, 60] },
    uttryck: ['a*(b + c*d)', 's - a*(b + c)', '(b + c)*(s - d)', '(b - c)*a + d', 'a*(b*c - d)', '(a + b)*c - d*a'] },
  { namn: 'Bråkstrecket som parentes', nytt: 'Täljare och nämnare räknas var för sig', grupp: 'Division och parentes', ak: 7, ex: '{3 + 5|4 - 2} + 6',
    tal: { a: [2, 20], b: [2, 9], c: [2, 9], d: [2, 6], n: [2, 6] },
    uttryck: ['{a + b|n} + c', '{a - b|n}*c', '{a + b|c - d}', '{a + b|c - d} + n', '{b*c|n + d}', 'c + {a - b|n}'] },
  { namn: 'Potenser', nytt: 'Potensen räknas först', grupp: 'Potenser', ak: 8, ex: '2^3 + 4*3',
    tal: { a: [2, 6], b: [2, 9], c: [2, 5], s: [30, 60] },
    uttryck: ['a^2 + b', 'b + a^2', 'c*a^2', '2^3 + b*c', 's - a^2', 'a^2 - b', 'c^2 + a*b'] },
  { namn: 'Potens och parentes', nytt: 'Vad är det som upphöjs?', grupp: 'Potenser', ak: 8, ex: '(2 + 3)^2',
    tal: { a: [2, 5], b: [2, 5], c: [5, 9] },
    uttryck: [['a + b^2', '(a + b)^2'], ['a*b^2', '(a*b)^2'], ['c^2 - b', '(c - b)^2'], ['a^2 + b^2', '(a + b)^2']] },
  { namn: 'Allt tillsammans', nytt: 'Alla regler i samma uttryck', grupp: 'Blandat', ak: 8, ex: '(3 + 2)^2 - {4 + 2|3}',
    tal: { a: [2, 5], b: [2, 6], c: [2, 5], d: [2, 8], n: [2, 6] },
    uttryck: ['(a + b)^2 - {c + d|n}', 'a^2 + b*(c + d)', '{a^2 + b|n} + c*d', 'a*(b + c) - {d|n}', '{a*(b + c)|n} + d', '(b - a)^2 + c*d'] }
];

const Uppgift = (() => {
  const slump = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const ett = l => l[slump(0, l.length - 1)];

  /* Nästa pass: en eller två uppgifter som hör ihop. Undviker samma mönster två gånger i rad. */
  let forra = null;
  function ny(steg) {
    // Mönstret väljs först och talen slumpas tills de passar, så att alla mönster kommer lika ofta
    const monster = ett(steg.uttryck.filter(u => u !== forra));
    for (;;) {
      const tal = {};
      for (const k in steg.tal) tal[k] = slump(...steg.tal[k]);
      const texter = [].concat(monster).map(m => m.replace(/[a-z]/g, k => tal[k]));
      const rader = texter.map(Regler.las);
      if (!rader.every(r => Regler.duger(r))) continue;
      const svar = rader.map(r => { while (!Regler.ensamt(r)) r = Regler.rakna(r, Regler.mojliga(r)[0].d.id).rad; return r[0].v; });
      if (svar.length > 1 && svar[0] === svar[1]) continue;      // paret ska visa skillnaden
      forra = monster;
      return rader.map((rad, i) => ({ rad, text: texter[i], svar: svar[i], par: i > 0 }));
    }
  }
  return { ny };
})();
if (typeof module !== 'undefined') module.exports = { STEG, Uppgift };
