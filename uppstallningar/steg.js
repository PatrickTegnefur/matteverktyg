/* Trappan. Varje steg lägger till EN ny svårighet.
   id: framstegen sparas under det, så ändra det inte.
   ny: slumpar tal tills uppgiften innehåller just det som steget tränar. */
const STEG = (() => {
  const s = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const tills = (gor, villkor) => { let u; do u = gor(); while (!villkor(u)); return u; };
  const { add, sub, mul, div } = Uppstallning;
  const minnen = n => u => u.steg.filter(x => x.minne).length >= n;
  const minus = (a1, a2, b1, b2, val) => () => { let a, b; do { a = s(a1, a2); b = s(b1, b2); } while (a <= b); return sub(a, b, val); };
  const delat = (d1, d2, q1, q2, val = {}) => () => { const d = s(d1, d2); return div(d * s(q1, q2) + (val.medRest ? s(1, d - 1) : 0), d, val); };
  const tresiffrig = u => u.siffror <= 3;
  const alla = [
    { id: 'add1', grupp: 'Addition', namn: 'En minnessiffra', nytt: 'Blir det tio eller mer får du en minnessiffra', ny: () => tills(() => add(s(120, 890), s(105, 890)), u => u.antal === 1) },
    { id: 'add2', grupp: 'Addition', namn: 'Flera minnessiffror', nytt: 'Minnessiffror i flera kolumner', ny: () => tills(() => add(s(150, 990), s(150, 990)), u => u.antal >= 2) },
    { id: 'add3', grupp: 'Addition', namn: 'Olika många siffror', nytt: 'Ental under ental', ny: () => tills(() => add(s(1100, 9800), s(45, 980)), u => u.antal >= 2) },
    { id: 'add4', grupp: 'Addition', namn: 'Tre termer', nytt: 'Minnessiffran kan bli 2', ny: () => tills(() => add(s(120, 890), s(105, 890), s(Math.random() < .3 ? 25 : 105, 890)), u => u.antal >= 2 && u.steg.some(x => x.minne && x.v === 2)) },
    { id: 'sub1', grupp: 'Subtraktion', namn: 'Utan växling', nytt: 'Ta bort en kolumn i taget', ny: () => tills(minus(210, 999, 101, 880, { fraga: false }), u => !u.antal && u.facit > 99) },
    { id: 'sub2', grupp: 'Subtraktion', namn: 'Växla en gång', nytt: 'När siffran där uppe inte räcker', ny: () => tills(minus(210, 999, 101, 880), u => u.antal === 1 && !u.overNoll && u.facit > 99) },
    { id: 'sub3', grupp: 'Subtraktion', namn: 'Växla flera gånger', nytt: 'Växla i mer än en kolumn', ny: () => tills(minus(310, 999, 101, 880), u => u.antal === 2 && !u.overNoll) },
    { id: 'sub4', grupp: 'Subtraktion', namn: 'Växla över noll', nytt: 'När det inte finns något att växla bredvid', ny: () => tills(() => { const h = s(2, 9) * 100; return sub(Math.random() < .3 ? h * 10 + s(0, 9) : h + s(0, 8), s(12, h - 20)); }, u => u.overNoll) },
    { id: 'mul1', grupp: 'Multiplikation', namn: 'Två siffror gånger en', nytt: 'Multiplicera först, lägg sedan till minnessiffran', ny: () => tills(() => mul(s(13, 98), s(3, 9)), minnen(1)) },
    { id: 'mul2', grupp: 'Multiplikation', namn: 'Tre siffror gånger en', nytt: 'Fler minnessiffror, ibland en nolla', ny: () => tills(() => mul(s(104, 987), s(3, 9)), minnen(2)) },
    { id: 'mul3', grupp: 'Multiplikation', namn: 'Två siffror gånger två', nytt: 'En rad för entalen och en för tiotalen', ny: () => mul(s(12, 98), s(2, 9) * 10 + s(2, 9)) },
    { id: 'mul4', grupp: 'Multiplikation', namn: 'Tre siffror gånger två', nytt: 'Samma sak med ett längre tal', ny: () => mul(s(104, 987), s(2, 9) * 10 + s(2, 9)) },
    { id: 'div1', grupp: 'Division', namn: 'En siffra i taget', nytt: 'Dela varje siffra för sig', ny: () => tills(delat(2, 4, 21, 444, { fraga: false }), u => tresiffrig(u) && !u.restPaVagen && !u.start2 && !u.nollor) },
    { id: 'div2', grupp: 'Division', namn: 'Rest på vägen', nytt: 'Det som blir över skrivs vid nästa siffra', ny: () => tills(delat(2, 8, 12, 480, { fraga: false }), u => tresiffrig(u) && u.restPaVagen && !u.start2 && !u.nollor) },
    { id: 'div3', grupp: 'Division', namn: 'Börja med två siffror', nytt: 'När första siffran är för liten', ny: () => tills(delat(3, 9, 12, 99), u => u.siffror === 3 && u.start2 && !u.nollor) },
    { id: 'div4', grupp: 'Division', namn: 'Nolla i svaret', nytt: 'När talet inte går skriver du 0', ny: () => tills(delat(2, 9, 101, 480), u => tresiffrig(u) && u.nollor) },
    { id: 'div5', grupp: 'Division', namn: 'Rest i slutet', nytt: 'Allt går inte alltid jämnt upp', ny: () => tills(delat(3, 9, 12, 320, { medRest: true }), tresiffrig) }
  ];
  // Blandat tar en uppgift från vilket steg som helst
  return [...alla, { id: 'blandat', grupp: 'Blandat', namn: 'Alla räknesätt', nytt: 'Du vet inte vad som kommer', ny: () => alla[s(0, alla.length - 1)].ny() }];
})();
if (typeof module !== 'undefined') module.exports = STEG;
