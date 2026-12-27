/* Reglerna för en rad med brickor. Vet inget om sidan.
   En bricka är { id, n, g }: alltid 1/n. Brickor bredvid varandra med samma g hör ihop,
   så tre brickor med n = 4 och samma g är bråket 3/4. En rad är en lista med brickor från talet 0. */
const Rad = (() => {
  let nasta = 1;
  const nyttId = () => nasta++;
  const grupp = (t, n) => { const g = nyttId(); return Array.from({ length: t }, () => ({ id: nyttId(), n, g })); };

  /* Bråken på raden: [{ t, n, g }] */
  function termer(b) {
    const ut = [];
    b.forEach(({ n, g }) => { const s = ut.at(-1); s && s.g === g && s.n === n ? s.t++ : ut.push({ t: 1, n, g }); });
    return ut;
  }
  const mgn = (a, b) => a / Brak.sgd(a, b) * b;                      // minsta gemensamma nämnare
  /* Summan [täljare, nämnare]. Har alla brickor samma nämnare behålls den, annars förkortas svaret. */
  function summa(b) {
    if (!b.length) return [0, 1];
    const n = b.reduce((s, x) => mgn(s, x.n), 1), t = b.reduce((s, x) => s + n / x.n, 0);
    if (b.every(x => x.n === n)) return [t, n];
    const d = Brak.sgd(t, n); return [t / d, n / d];
  }

  /* Byter hela raden mot brickor av storleken 1/n. Bråken på raden behålls var för sig om det går,
     annars byts hela längden på en gång. Ger null när det inte blir ett helt antal brickor. */
  function byt(b, n) {
    const t = termer(b);
    if (t.every(x => x.t * n % x.n === 0)) return t.flatMap(x => grupp(x.t * n / x.n, n));
    const [st, sn] = summa(b);
    return st * n % sn === 0 ? grupp(st * n / sn, n) : null;
  }

  /* Lägger in brickor före plats i. En ny bricka från lådan växer ihop med en granne av samma sort. */
  function laggIn(b, nya, i, vaxIhop) {
    const fore = b[i - 1], efter = b[i];
    if (vaxIhop) { const granne = [fore, efter].find(x => x && x.n === nya[0].n); if (granne) nya = nya.map(x => ({ ...x, g: granne.g })); }
    return [...b.slice(0, i), ...nya, ...b.slice(i)];
  }
  /* Nya id så att en kopia av raden får egna brickor */
  function kopia(b) { return termer(b).flatMap(x => grupp(x.t, x.n)); }
  /* När sparade brickor läses in måste nya id börja efter dem */
  const borjaEfter = rader => { nasta = 1 + Math.max(0, ...rader.flatMap(r => r.b.flatMap(x => [x.id, x.g]))); };
  return { grupp, termer, summa, byt, laggIn, kopia, borjaEfter };
})();
if (typeof module !== 'undefined') module.exports = Rad;
