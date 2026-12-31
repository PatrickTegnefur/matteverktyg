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
    { id: 'sub6', grupp: 'Subtraktion', namn: 'Blandad form', nytt: 'Skriv om till bråkform först', ny: tills(() => Math.random() < .6 ? [bl(), bl()] : [bl(), brak(2, 6)], -1, u => !lika(u) && medelstor(u) && u.g === 1) }
  ];
  // Blandat tar en uppgift från vilket steg som helst
  return [...alla, { id: 'blandat', grupp: 'Blandat', namn: 'Plus och minus', nytt: 'Du vet inte vad som kommer', ny: () => alla[s(0, alla.length - 1)].ny() }];
})();
if (typeof module !== 'undefined') module.exports = STEG;
