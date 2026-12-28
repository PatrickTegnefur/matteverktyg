/* Talområdena på sidan. Varje område har samma delar, så att sidan och metodbladet inte behöver veta vilka tal det gäller.
   Ett nytt område (till exempel negativa tal) läggs till här, med en egen fil som decimaler.js. */
const TECKEN = { add: '+', sub: '−', mul: '·' }, RAKNESATT = { add: 'addition', sub: 'subtraktion', mul: 'multiplikation', div: 'division' };
const Omraden = {
  hel: { ...Metoder, namn: 'Heltal',
    slump: sort => { const s = (x, y) => x + Math.floor(Math.random() * (y - x + 1)); return { add: () => [s(120, 980), s(120, 980)], sub: () => { const b = s(110, 780); return [s(b + 20, 990), b]; }, mul: () => [s(12, 99), s(12, 99)], div: () => { const d = s(2, 9); return [d * s(Math.ceil(110 / d), Math.floor(990 / d)), d]; } }[sort](); } },
  dec: { ...Decimaler, namn: 'Decimaltal' }
};
for (const o of Object.values(Omraden)) {
  // Uppgiften som text, med divisionen som stående bråk
  o.text = (sort, [a, b]) => sort === 'div' ? o.brak(a, b) : `${o.f(a)} ${TECKEN[sort]} ${o.f(b)}`;
  o.gar = (m, t) => !m.gor(...t).inte;
}
/* Läser ett tal som någon har skrivit. Både 2,5 och 2.5 går bra. */
const lasTal = t => { const s = t.replace(/\s/g, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? +s : NaN; };
