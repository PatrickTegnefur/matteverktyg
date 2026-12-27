/* Trappan. Varje steg lägger till EN ny sak.
   id: framstegen sparas under det, så ändra det inte.
   ak: årskursen där steget kommer i undervisningen. Följer målet a7-ekv i planering/start.js.
   ny: slumpar en ekvation med heltal. Lösningen x väljs först, så att svaret alltid blir ett positivt heltal. */
const STEG = (() => {
  const s = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const tecken = () => Math.random() < .5 ? 1 : -1;
  // Ekvationen f(ax/n + b) = högerled, där högerledet räknas ut från x
  const ekv = (a, n, b, x, f = 1) => ({ v: { a, n, b, m: 1, f }, h: { a: 0, n: 1, b: f * (a * x / n + b), m: 1, f: 1 } });
  return [
    { id: 'plusminus', namn: 'Plus och minus', nytt: 'Gör samma sak i båda led', grupp: 'Ett steg', ak: 7, ny: () => ekv(1, 1, tecken() * s(2, 12), s(3, 20)) },
    { id: 'ganger', namn: 'Tal framför x', nytt: '4x betyder 4 · x', grupp: 'Ett steg', ak: 7, ny: () => ekv(s(2, 9), 1, 0, s(2, 10)) },
    { id: 'delat', namn: 'x i ett bråk', nytt: 'Bråkstrecket betyder delat med', grupp: 'Ett steg', ak: 7, ny: () => { const n = s(2, 6); return ekv(1, n, 0, n * s(2, 9)); } },
    { id: 'tva', namn: 'Två steg', nytt: 'Vad ska bort först?', grupp: 'Två steg', ak: 7, ny: () => ekv(s(2, 6), 1, tecken() * s(1, 12), s(2, 10)) },
    { id: 'tvadelat', namn: 'Två steg med bråk', nytt: 'Bråket är kvar tills sist', grupp: 'Två steg', ak: 7, ny: () => { const n = s(2, 5); return ekv(1, n, tecken() * s(1, 9), n * s(2, 9)); } },
    { id: 'parentes', namn: 'Parentes', nytt: 'Två vägar, och båda är rätt', grupp: 'Parentes', ak: 7, ny: () => ekv(1, 1, tecken() * s(1, 9), s(2, 10), s(2, 6)) }
  ].map(steg => ({ ...steg, ny: () => { let e; do e = steg.ny(); while (e.h.b < 1); return e; } }));
})();
