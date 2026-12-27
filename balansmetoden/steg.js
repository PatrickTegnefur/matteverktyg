/* Trappan. Varje steg lägger till EN ny sak.
   id: framstegen sparas under det, så ändra det inte.
   ak: årskursen där steget kommer i undervisningen. Följer målen a7-ekv och a8-ekv i planering/start.js.
   fordjupning: steget visas med chipet Fördjupning i stället för en årskurs.
   ny: slumpar en ekvation med heltal. Lösningen x väljs först, så att svaret alltid blir ett positivt heltal. */
const STEG = (() => {
  const s = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const tecken = () => Math.random() < .5 ? 1 : -1;
  // Ekvationen f(ax/n + b)/q = högerled, där högerledet räknas ut från x
  const ekv = (a, n, b, x, f = 1, q = 1) => ({ v: { a, n, b, m: 1, f, q }, h: { a: 0, n: 1, b: f * (a * x / n + b) / q, m: 1, f: 1, q: 1 } });
  // Ekvationen ax/n + b = cx/p + d, där d räknas ut från x. vand byter plats på leden.
  const bada = (a, b, c, x, vand, n = 1, p = 1) => {
    const l = { a, n, b, m: 1, f: 1, q: 1 }, r = { a: c, n: p, b: a * x / n - c * x / p + b, m: 1, f: 1, q: 1 };
    return vand ? { v: r, h: l } : { v: l, h: r };
  };
  const olika = f => () => { let e; do e = f(); while (e.v.a * e.h.n === e.h.a * e.v.n || !e.v.b || !e.h.b || Math.abs(e.v.b) > 40 || Math.abs(e.h.b) > 40); return e; };
  return [
    { id: 'plusminus', namn: 'Plus och minus', nytt: 'Gör samma sak i båda led', grupp: 'Ett steg', ak: 7, ny: () => ekv(1, 1, tecken() * s(2, 12), s(3, 20)) },
    { id: 'ganger', namn: 'Tal framför x', nytt: '4x betyder 4 · x', grupp: 'Ett steg', ak: 7, ny: () => ekv(s(2, 9), 1, 0, s(2, 10)) },
    { id: 'delat', namn: 'x i ett bråk', nytt: 'Bråkstrecket betyder delat med', grupp: 'Ett steg', ak: 7, ny: () => { const n = s(2, 6); return ekv(1, n, 0, n * s(2, 9)); } },
    { id: 'tva', namn: 'Två steg', nytt: 'Vad ska bort först?', grupp: 'Två steg', ak: 7, ny: () => ekv(s(2, 6), 1, tecken() * s(1, 12), s(2, 10)) },
    { id: 'tvadelat', namn: 'Två steg med bråk', nytt: 'Bråket är kvar tills sist', grupp: 'Två steg', ak: 7, ny: () => { const n = s(2, 5); return ekv(1, n, tecken() * s(1, 9), n * s(2, 9)); } },
    { id: 'parentes', namn: 'Parentes', nytt: 'Två vägar, och båda är rätt', grupp: 'Parentes', ak: 7, ny: () => ekv(1, 1, tecken() * s(1, 9), s(2, 10), s(2, 6)) },
    { id: 'badaled', namn: 'x i båda led', nytt: 'Börja ta bort den minsta x-termen', grupp: 'x i båda led', ak: 8, ny: olika(() => bada(s(1, 8), tecken() * s(1, 12), s(1, 8), s(2, 10))) },
    { id: 'minusx', namn: 'Minus framför x', nytt: 'Den negativa x-termen är minst', grupp: 'x i båda led', ak: 8, ny: olika(() => bada(-s(1, 5), s(5, 25), s(1, 5), s(2, 9), Math.random() < .5)) },
    { id: 'tresteg', namn: 'Tre steg med bråk', nytt: 'Bråkstrecket gäller hela täljaren', grupp: 'Fördjupning', fordjupning: true, ny: () => {
      let e; do e = ekv(s(2, 6), 1, tecken() * s(1, 12), s(2, 10), 1, s(2, 5)); while (!Number.isInteger(e.h.b) || e.v.a % e.v.q === 0); return e; } },
    { id: 'brakbada', namn: 'Bråk i båda led', nytt: 'Multiplicera bort båda nämnarna', grupp: 'Fördjupning', fordjupning: true, ny: olika(() => {
      const [n, p, mgn] = [[2, 3, 6], [3, 2, 6], [2, 4, 4], [4, 2, 4], [2, 5, 10], [5, 2, 10], [3, 4, 12], [4, 3, 12], [3, 6, 6], [6, 3, 6]][s(0, 9)];
      return bada(1, tecken() * s(1, 9), 1, mgn * s(1, 3), false, n, p); }) }
  ].map(steg => ({ ...steg, ny: () => { let e; do e = steg.ny(); while (!e.h.a && e.h.b < 1); return e; } }));
})();
