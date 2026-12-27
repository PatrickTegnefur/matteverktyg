/* Nivåtrappan. Varje steg lägger till EN ny sak.
   id: framstegen sparas under det, så ändra det inte.
   ak: årskursen där steget kommer i undervisningen. Den styr färg och chip, och följer målen i planering/start.js.
   uttryck: mönster där bokstäver byts mot slumpade tal, med gränser i tal.
   En lista i listan är ett par: samma tal två gånger, först utan och sedan med parentes.
   typ 'algebra' använder algebra.js, övriga regler.js. x: gränser för värdet på x. info: rutan som visas i dialogen.
   Hur ett uttryck skrivs står överst i regler.js. */
const STEG = [
  { id: 'vanster', namn: 'Från vänster till höger', nytt: 'Bara plus och minus', grupp: 'Grunden', ak: 7, ex: '14 - 5 + 8',
    tal: { a: [8, 25], b: [2, 9], c: [2, 9], d: [2, 9] },
    uttryck: ['a - b + c', 'a - b - c', 'a + b - c', 'a - b + c - d'] },
  { id: 'ganger', namn: 'Gånger före plus och minus', nytt: 'En multiplikation', grupp: 'Grunden', ak: 7, ex: '2 + 3*4',
    tal: { a: [2, 9], b: [2, 9], c: [2, 9], s: [15, 40] },
    uttryck: ['a + b*c', 'a*b + c', 's - b*c', 'a*b - c'] },
  { id: 'flera', namn: 'Flera multiplikationer', nytt: 'Fler termer att hålla reda på', grupp: 'Grunden', ak: 7, ex: '12 + 3*4 - 2*5',
    tal: { a: [2, 6], b: [2, 9], c: [2, 5], d: [2, 6], e: [4, 20] },
    uttryck: ['a*b + c*d', 'a*b - c*d', 'e + a*b - c*d', 'a*b - e + c*d'] },
  { id: 'division', namn: 'Division som bråk', nytt: 'Bråkstrecket betyder delat med', grupp: 'Division och parentes', ak: 7, ex: '6 + {8|4}',
    tal: { t: [6, 48], n: [2, 8], a: [3, 15], b: [2, 6], c: [2, 6] },
    uttryck: ['a + {t|n}', '{t|n} + b*c', 'a - {t|n}', 'b*c - {t|n}', '{t|n}*b + a'] },
  { id: 'parentes', namn: 'Parentesen först', nytt: 'Samma tal med och utan parentes', grupp: 'Division och parentes', ak: 7, ex: '(5 + 3)*2',
    tal: { a: [2, 9], b: [2, 9], c: [2, 6], s: [10, 20] },
    uttryck: [['a + b*c', '(a + b)*c'], ['a*b + c', 'a*(b + c)'], ['s - a - b', 's - (a - b)'], ['c*a - b', 'c*(a - b)']] },
  { id: 'inuti', namn: 'Flera räknesätt och parentes', nytt: 'Reglerna gäller även inuti parentesen', grupp: 'Division och parentes', ak: 7, ex: '2*(3 + 4*2)',
    tal: { a: [2, 5], b: [2, 8], c: [2, 5], d: [2, 5], s: [15, 60] },
    uttryck: ['a*(b + c*d)', 's - a*(b + c)', '(b + c)*(s - d)', '(b - c)*a + d', 'a*(b*c - d)', '(a + b)*c - d*a'] },
  { id: 'brakstreck', namn: 'Bråkstrecket som parentes', nytt: 'Täljare och nämnare räknas var för sig', grupp: 'Division och parentes', ak: 7, ex: '{3 + 5|4 - 2} + 6',
    tal: { a: [2, 20], b: [2, 9], c: [2, 9], d: [2, 6], n: [2, 6] },
    uttryck: ['{a + b|n} + c', '{a - b|n}*c', '{a + b|c - d}', '{a + b|c - d} + n', '{b*c|n + d}', 'c + {a - b|n}'] },
  { id: 'varde', namn: 'Värdet av ett uttryck', nytt: '3x betyder 3 · x', grupp: 'Algebra', ak: 7, info: 'varde', ex: '3(x + 2)',
    tal: { a: [2, 6], b: [2, 9], c: [2, 5], s: [20, 50] }, x: [2, 9],
    uttryck: ['ax + b', 'ax - b', 's - ax', 'b + ax', 'a(x + b)', 'a(x - b)', 'ax + cx', '{x + b|c}', 's - a(x + b)'] },
  { id: 'termer', namn: 'Samla termer', nytt: 'x-termer för sig och tal för sig', grupp: 'Algebra', ak: 7, typ: 'algebra', info: 'termer', ex: '3x + 5 + 2x',
    tal: { a: [2, 9], b: [2, 9], c: [2, 9], d: [2, 9] },
    uttryck: ['ax + bx', 'ax - bx', 'x + ax', 'ax + b + cx', 'ax + b + cx + d', 'ax + b - cx', 'a + bx - c', 'ax - b + cx + d', 'ax - b - cx + d', 'ax + b + x - c'] },
  { id: 'inmult', namn: 'Multiplicera in', nytt: 'Faktorn ska till varje term', grupp: 'Algebra', ak: 7, typ: 'algebra', info: 'inmult', ex: '3(x + 2)',
    tal: { a: [2, 6], b: [2, 9], c: [2, 5], d: [2, 9] },
    uttryck: ['a(x + b)', 'a(x - b)', 'a(b + x)', 'a(cx + b)', 'a(cx - b)', 'a(x + b) + d', 'a(x + b) + cx'] },
  { id: 'potens', namn: 'Potenser', nytt: 'Potensen räknas först', grupp: 'Potenser', ak: 8, info: 'potens', ex: '2^3 + 4*3',
    tal: { a: [2, 6], b: [2, 9], c: [2, 5], s: [30, 60] },
    uttryck: ['a^2 + b', 'b + a^2', 'c*a^2', '2^3 + b*c', 's - a^2', 'a^2 - b', 'c^2 + a*b'] },
  { id: 'potensparentes', namn: 'Potens och parentes', nytt: 'Vad är det som upphöjs?', grupp: 'Potenser', ak: 8, info: 'potens', ex: '(2 + 3)^2',
    tal: { a: [2, 5], b: [2, 5], c: [5, 9] },
    uttryck: [['a + b^2', '(a + b)^2'], ['a*b^2', '(a*b)^2'], ['c^2 - b', '(c - b)^2'], ['a^2 + b^2', '(a + b)^2']] },
  { id: 'allt', namn: 'Allt tillsammans', nytt: 'Alla regler i samma uttryck', grupp: 'Blandat', ak: 8, info: 'potens', ex: '(3 + 2)^2 - {4 + 2|3}',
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
      const texter = [].concat(monster).map(m => m.replace(/[a-z]/g, k => tal[k] ?? k));
      if (steg.typ === 'algebra') { const rad = Algebra.las(texter[0]); if (!Algebra.duger(rad)) continue; forra = monster; return [{ rad, text: texter[0] }]; }
      const x = steg.x && slump(...steg.x);
      const rader = texter.map(t => Regler.las(t, x));
      if (!rader.every(r => Regler.duger(r))) continue;
      const svar = rader.map(r => { while (!Regler.ensamt(r)) r = Regler.rakna(r, Regler.mojliga(r)[0].d.id).rad; return r[0].v; });
      if (svar.length > 1 && svar[0] === svar[1]) continue;      // paret ska visa skillnaden
      forra = monster;
      return rader.map((rad, i) => ({ rad, text: texter[i], svar: svar[i], par: i > 0, x }));
    }
  }
  return { ny };
})();
if (typeof module !== 'undefined') module.exports = { STEG, Uppgift };
