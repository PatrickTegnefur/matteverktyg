/* Multiplikationstabellen: talen, knepen och urvalet. Vet inget om sidan.
   Ett par är två faktorer med den minsta först, till exempel "7-8". 7 · 8 och 8 · 7 är samma par, så eleven behöver bara kunna 45 par (2 till 10). */
const Tal = (Motor => {
  const par = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`, delar = p => p.split('-').map(Number);
  /* Ordningen som nya par kommer i: de som är lättast att bygga på först. Ändra den här om eleverna fastnar på något annat. */
  const TRAPPA = [2, 10, 5, 4, 3, 9, 6, 8, 7];
  const ALLA = TRAPPA.flatMap((t, i) => TRAPPA.slice(0, i + 1).map(s => par(s, t)));      // 45 par

  /* ---------- Knepen ----------
     Ett knep delar rektangeln i två delar som är lättare att räkna. n är faktorn som delas, m är den andra.
     plus: n = x + y. minus: räkna x · m och ta bort y · m. halva: hälften av tio. */
  const KNEP = {
    2: { typ: 'plus', x: 1, y: 1, namn: 'Dubbelt' },
    3: { typ: 'plus', x: 2, y: 1, namn: 'Dubbelt och en gång till' },
    4: { typ: 'plus', x: 2, y: 2, namn: 'Dubbelt och dubbelt igen' },
    5: { typ: 'halva', x: 5, y: 5, namn: 'Hälften av tio gånger' },
    6: { typ: 'plus', x: 5, y: 1, namn: 'Fem gånger och en gång till' },
    7: { typ: 'plus', x: 5, y: 2, namn: 'Fem gånger och två gånger' },
    8: { typ: 'plus', x: 4, y: 4, namn: 'Fyra gånger, dubblat' },
    9: { typ: 'minus', x: 10, y: 1, namn: 'Tio gånger minus en gång' }
  };
  const LATTAST = [1, 10, 2, 5, 9, 4, 3, 6, 7, 8];
  /* Knepet för a · b. forst = första faktorn är den som delas. led är uträkningen, utan svaret i slutet. */
  function knep(a, b) {
    if (a > 10 || b > 10) return stort(a, b);
    const forst = LATTAST.indexOf(a) <= LATTAST.indexOf(b), n = forst ? a : b, m = forst ? b : a, g = x => forst ? `${x} · ${m}` : `${m} · ${x}`;
    if (n === 1) return { n, m, forst, typ: 'inget', namn: 'Gånger ett ändrar inget', led: '' };
    if (n === 10) return { n, m, forst, typ: 'inget', namn: 'Tio gånger: siffran flyttar till tiotalen', led: `${m} tiotal` };
    if (n === 2) return { n, m, forst, ...KNEP[2], led: `${m} + ${m}` };
    return bygg(n, m, forst, KNEP[n], g);
  }
  function bygg(n, m, forst, k, g) {
    const led = k.typ === 'halva' ? `hälften av ${g(10)} = hälften av ${10 * m}` : k.typ === 'minus' ? `${g(k.x)} − ${g(k.y)} = ${k.x * m} − ${k.y * m}` : `${g(k.x)} + ${g(k.y)} = ${k.x * m} + ${k.y * m}`;
    return { n, m, forst, ...k, led, start: k.typ === 'halva' ? `${g(10)} = ${10 * m}` : `${g(k.x)} = ${k.x * m}` };
  }
  /* 11 till 15: tio gånger och resten */
  function stort(a, b) {
    const forst = a > 10, n = forst ? a : b, m = forst ? b : a, g = x => forst ? `${x} · ${m}` : `${m} · ${x}`;
    return bygg(n, m, forst, { typ: 'plus', x: 10, y: n - 10, namn: 'Tio gånger och resten' }, g);
  }

  /* Nivåerna och passen är gemensamma med de andra träningsverktygen */
  const { nyNiva, dags, idag, blanda, SITTER, SNABBT } = Motor, pass = (fakta, pool = ALLA, dag = idag()) => Motor.pass(fakta, ALLA, pool, dag);

  /* ---------- Fyrtio uppgifter med kod ----------
     Samma kod ger samma uppgifter hos alla. E = 2 till 6, B = 2 till 10, S = 3 till 9. */
  const OMRADE = { E: [2, 6], B: [2, 10], S: [3, 9] };
  function slumpare(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const nyKod = l => l + (1000 + Math.floor(Math.random() * 9000));
  function fyrtio(kod) {
    const m = /^([EBS])(\d{4})$/.exec(String(kod).trim().toUpperCase()); if (!m) return null;
    const [fran, till] = OMRADE[m[1]], slump = slumpare(+m[2]), alla = [];
    for (let a = fran; a <= till; a++) for (let b = a; b <= till; b++) alla.push(par(a, b));
    const ut = []; while (ut.length < 40) { const l = blanda(alla, slump); if (l[0] === ut.at(-1)) l.push(l.shift()); ut.push(...l); }
    return ut.slice(0, 40).map(p => { const [a, b] = delar(p); return slump() < .5 ? [a, b] : [b, a]; });
  }
  const ANS = { 1: 'Ettan', 2: 'Tvåan', 3: 'Trean', 4: 'Fyran', 5: 'Femman', 6: 'Sexan', 7: 'Sjuan', 8: 'Åttan', 9: 'Nian', 10: 'Tian' };
  return { ANS, par, delar, ALLA, TRAPPA, KNEP, knep, nyNiva, dags, idag, pass, blanda, fyrtio, nyKod, SITTER, SNABBT };
})(typeof module !== 'undefined' ? require('../gemensamt/traning.js') : Traning);
if (typeof module !== 'undefined') module.exports = Tal;
