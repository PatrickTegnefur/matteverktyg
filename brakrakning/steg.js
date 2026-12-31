/* Trappan. Varje steg lägger till EN ny svårighet.
   id: framstegen sparas under det, så ändra det inte.
   ny: slumpar bråk tills uppgiften innehåller just det som steget tränar. */
const STEG = (() => {
  const R = typeof Rakna !== 'undefined' ? Rakna : require('./rakna.js');
  const s = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const brak = (min = 2, max = 10) => { let t, n; do { n = s(min, max); t = s(1, n - 1); } while (R.sgd(t, n) > 1); return [0, t, n]; };
  const bl = (max = 6) => { const [, t, n] = brak(2, max); return [s(1, 3), t, n]; };
  // Facit är alltid större än 0 och aldrig ett helt tal. De två bråken är aldrig lika.
  const tills = (gor, tecken, villkor, val) => () => { let u, a, b; do { [a, b] = gor(); u = R.uppgift(a, b, tecken, val); } while (u.t <= 0 || u.n === 1 || a.join() === b.join() || u.N > 60 || !villkor(u)); return u; };
  const tva = () => [brak(), brak()], samma = () => { const n = s(5, 12); return [[0, s(1, n - 1), n], [0, s(1, n - 1), n]]; };
  const lika = u => u.A[1] === u.C[1], passar = u => !lika(u) && (u.N === u.A[1] || u.N === u.C[1]), olika = u => !lika(u) && !passar(u) && u.N <= 40;
  const enkel = u => u.g === 1 && u.t < u.n, medelstor = u => u.N <= 24;
  const kvar = { fraga: true };
  /* Multiplikation och division: talen dras tills villkoret stämmer och svaret inte är exakt 1 */
  const gor = (sort, metod, dra, villkor, val) => () => { let u, a, b; do { [a, b] = dra(); u = (sort === 'mul' ? R.gang : R.dela)(a, b, metod, val); } while (u.t === u.n || !villkor(u)); return u; };
  const h = (x, y) => [s(x, y), 0, 1], egen = u => u.n > 1, olikaTal = (...t) => new Set(t).size === t.length;      // olika tal, så att man ser vilket som är vilket
  const kors = u => R.sgd(u.A[0], u.C[1]) > 1 || R.sgd(u.C[0], u.A[1]) > 1;
  /* Delning och innehåll. Högst 24 saker, och tre olika tal så att man ser vad som är vad */
  const SAKER = [['kulor', 'påse', 'påsar', 'i', 'läggas'], ['bullar', 'fat', 'fat', 'på', 'läggas'], ['ägg', 'kartong', 'kartonger', 'i', 'läggas'], ['böcker', 'hylla', 'hyllor', 'på', 'ställas'], ['stolar', 'rad', 'rader', 'i', 'ställas'], ['pennor', 'ask', 'askar', 'i', 'läggas']].map(([s, g, gg, p, v]) => ({ s, g, gg, p, v }));
  const hela = metod => () => { let c, q; do { c = s(2, 8); q = s(2, 8); } while (c * q > 24 || c === q); return R.situation(c * q, c, metod, SAKER[s(0, SAKER.length - 1)]); };
  const alla = [
    { id: 'add1', grupp: 'Addition', namn: 'Samma nämnare', nytt: 'Räkna täljarna, behåll nämnaren', ny: tills(samma, 1, enkel) },
    { id: 'add2', grupp: 'Addition', namn: 'Förläng det ena bråket', nytt: 'Den ena nämnaren passar båda', ny: tills(tva, 1, u => passar(u) && enkel(u)) },
    { id: 'add3', grupp: 'Addition', namn: 'Förläng båda bråken', nytt: 'Hitta en gemensam nämnare', ny: tills(tva, 1, u => olika(u) && enkel(u)) },
    { id: 'add4', grupp: 'Addition', namn: 'Förkorta svaret', nytt: 'Går svaret att skriva enklare?', ny: () => tills(() => [brak(2, 12), brak(2, 12)], 1, (vill => u => !lika(u) && u.t < u.n && u.N <= 30 && u.g > 1 === vill)(Math.random() < .75), kvar)() },
    { id: 'add5', grupp: 'Addition', namn: 'Mer än en hel', nytt: 'Skriv svaret i blandad form', ny: tills(tva, 1, u => !lika(u) && u.g === 1 && u.t > u.n && u.N <= 30) },
    { id: 'add6', grupp: 'Addition', namn: 'Blandad form', nytt: 'Skriv om till bråkform först', ny: tills(() => Math.random() < .5 ? [bl(), bl()] : [bl(), brak(2, 6)], 1, u => !lika(u) && medelstor(u) && u.g === 1) },
    { id: 'sub1', grupp: 'Subtraktion', namn: 'Samma nämnare', nytt: 'Räkna täljarna, behåll nämnaren', ny: tills(samma, -1, enkel) },
    { id: 'sub2', grupp: 'Subtraktion', namn: 'Förläng det ena bråket', nytt: 'Den ena nämnaren passar båda', ny: tills(tva, -1, u => passar(u) && enkel(u)) },
    { id: 'sub3', grupp: 'Subtraktion', namn: 'Förläng båda bråken', nytt: 'Hitta en gemensam nämnare', ny: tills(tva, -1, u => olika(u) && enkel(u)) },
    { id: 'sub4', grupp: 'Subtraktion', namn: 'Förkorta svaret', nytt: 'Går svaret att skriva enklare?', ny: () => tills(() => [brak(2, 12), brak(2, 12)], -1, (vill => u => !lika(u) && u.N <= 30 && u.g > 1 === vill)(Math.random() < .75), kvar)() },
    { id: 'sub5', grupp: 'Subtraktion', namn: 'Helt tal minus bråk', nytt: 'Skriv det hela talet som ett bråk', ny: tills(() => [[s(1, 4), 0, 1], brak()], -1, () => true) },
    { id: 'sub6', grupp: 'Subtraktion', namn: 'Blandad form', nytt: 'Skriv om till bråkform först', ny: tills(() => Math.random() < .6 ? [bl(), bl()] : [bl(), brak(2, 6)], -1, u => !lika(u) && medelstor(u) && u.g === 1) },
    { id: 'mul1', grupp: 'Multiplikation', namn: 'Heltal gånger bråk', nytt: 'Ett visst antal bråk', ny: gor('mul', 'antal', () => [h(2, 6), brak(3, 12)], u => egen(u) && u.g === 1 && u.t < u.n && u.a[0] !== u.b[1]) },
    { id: 'mul2', grupp: 'Multiplikation', namn: 'Andel av en helhet', nytt: 'Börja med en del, ta sedan flera', ny: gor('mul', 'helhet', () => { const a = brak(3, 10); return [a, [a[2] * s(2, 12), 0, 1]]; }, u => u.b[0] <= 60 && u.a[1] > 1 && olikaTal(u.a[1], u.a[2], u.b[0], u.b[0] / u.a[2], u.t)) },
    { id: 'mul3', grupp: 'Multiplikation', namn: 'Bråk gånger bråk', nytt: 'En andel av en andel', ny: gor('mul', 'rakt', () => [brak(2, 8), brak(2, 8)], u => u.g === 1 && u.a.join() !== u.b.join()) },
    { id: 'mul4', grupp: 'Multiplikation', namn: 'Förkorta svaret', nytt: 'Går svaret att skriva enklare?', ny: () => gor('mul', 'rakt', () => [brak(2, 9), brak(2, 9)], (vill => u => u.N <= 48 && u.g > 1 === vill)(Math.random() < .75), kvar)() },
    { id: 'mul5', grupp: 'Multiplikation', namn: 'Förkorta först', nytt: 'Mindre tal att multiplicera', ny: gor('mul', 'forst', () => [brak(3, 15), brak(3, 15)], u => egen(u) && kors(u) && u.N >= 40 && u.a.join() !== u.b.join()) },
    { id: 'mul6', grupp: 'Multiplikation', namn: 'Blandad form', nytt: 'Skriv om till bråkform först', ny: gor('mul', 'rakt', () => Math.random() < .5 ? [bl(5), brak(2, 6)] : [brak(2, 6), bl(5)], u => egen(u) && u.N <= 30 && u.g <= 6) },
    { id: 'tank1', grupp: 'Division', namn: 'Delningsdivision', nytt: 'Dela lika. Hur många blir det i varje?', ny: hela('delning') },
    { id: 'tank2', grupp: 'Division', namn: 'Innehållsdivision', nytt: 'Hur många grupper räcker det till?', ny: hela('innehall') },
    // Delning eller innehåll? Hälften med hela tal, hälften med bråk från stegen som kommer sedan
    { id: 'tank3', grupp: 'Division', namn: 'Delning eller innehåll?', nytt: 'Samma tankar fungerar med bråk', ny: () => { const id = ['tank1', 'tank2', 'tank1', 'tank2', 'div3', 'div3', 'div1', 'div2'][s(0, 7)]; return { ...alla.find(x => x.id === id).ny(), valj: true }; } },
    { id: 'div1', grupp: 'Division', namn: 'Hur många ryms?', nytt: 'Heltal delat med stambråk', ny: gor('div', 'ryms', () => [h(2, 8), [0, 1, s(2, 10)]], u => u.t <= 40 && u.a[0] !== u.b[2]) },
    { id: 'div2', grupp: 'Division', namn: 'Räkna i samma delar', nytt: 'Heltal delat med bråk, i grupper', ny: gor('div', 'grupper', () => [h(2, 8), brak(3, 8)], u => u.n === 1 && u.b[1] > 1 && u.a[0] * u.b[2] <= 36) },
    { id: 'div3', grupp: 'Division', namn: 'Dela täljaren', nytt: 'Bråk delat med heltal, som går jämnt', ny: gor('div', 'enhet', () => [brak(3, 12), h(2, 5)], u => u.a[1] % u.b[0] === 0 && u.g === u.b[0]) },
    { id: 'div4', grupp: 'Division', namn: 'Förläng först', nytt: 'När täljaren inte går att dela', ny: gor('div', 'forlang', () => [brak(2, 9), h(2, 6)], u => u.g === 1 && u.a[1] > 1 && u.N <= 40) },
    { id: 'div5', grupp: 'Division', namn: 'Invertera och multiplicera', nytt: 'Vägen som alltid fungerar', ny: gor('div', 'invertera', () => [brak(2, 9), h(2, 9)], u => u.g === 1 && u.N <= 60) },
    { id: 'div6', grupp: 'Division', namn: 'Bråk delat med bråk', nytt: 'Samma väg med två bråk', ny: gor('div', 'invertera', () => [Math.random() < .25 ? h(2, 5) : brak(2, 9), brak(2, 9)], u => egen(u) && u.N <= 40 && u.b[1] > 1 && u.t / u.n < 10 && u.A[1] !== u.C[1]) }
  ];
  // Blandat tar en uppgift från vilket steg som helst med bråk
  const medBrak = alla.filter(x => !x.id.startsWith('tank'));
  return [...alla, { id: 'blandat', grupp: 'Blandat', namn: 'Alla räknesätt', nytt: 'Du vet inte vad som kommer', ny: () => medBrak[s(0, medBrak.length - 1)].ny() }];
})();
if (typeof module !== 'undefined') module.exports = STEG;
