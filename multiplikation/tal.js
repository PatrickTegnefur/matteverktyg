/* Multiplikationstabellen: talen, knepen och urvalet. Vet inget om sidan.
   Ett par är två faktorer med den minsta först, till exempel "7-8". 7 · 8 och 8 · 7 är samma par, så eleven behöver bara kunna 45 par (2 till 10). */
const Tal = (() => {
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

  /* ---------- Nivåerna ----------
     0 inte provad, 1 öva, 2 på väg, 3 till 5 sitter. Ett par som sitter kommer tillbaka efter 3, 7 och 21 dagar.
     Det krävs rätt utan hjälp på två olika dagar för att ett par ska sitta. I kartläggningen räcker en gång.
     post = { n: nivå, d: dagen det senast övades } */
  const VANTA = [0, 0, 1, 3, 7, 21], SNABBT = 6000, SITTER = 3;
  const idag = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
  function nyNiva(post, { ratt, ms, hjalp, karta }, dag = idag()) {
    const n = post?.n || 0, d = post?.d;
    if (!ratt) return { n: 1, d: dag };
    if (hjalp) return { n: Math.max(1, Math.min(n, 2)), d: dag };
    if (ms > SNABBT) return { n: n < SITTER ? 2 : karta ? 2 : n, d: dag };      // rätt men uträknat: på väg
    if (karta) return { n: Math.max(SITTER, n), d: dag };
    if (n < 2) return { n: 2, d: dag };
    return dag - d >= VANTA[n] ? { n: Math.min(5, n + 1), d: dag } : { n, d };      // samma dag igen ändrar inget, så att återkomsten inte skjuts upp
  }
  const dags = (post, dag = idag()) => post && dag - post.d >= VANTA[post.n];

  /* ---------- Ett pass ----------
     Tolv uppgifter: högst tre par att lära, som återkommer med mellanrum, och däremellan par som eleven kan eller som ska repeteras. */
  const MONSTER = [0, 'k', 1, 0, 'k', 2, 1, 'k', 0, 2, 'k', 1];
  const blanda = (l, slump = Math.random) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(slump() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function pass(fakta, pool = ALLA, dag = idag()) {
    const n = p => fakta[p]?.n || 0, med = f => pool.filter(f);
    const svaga = blanda(med(p => n(p) === 1)), nya = med(p => !n(p)), vag = blanda(med(p => n(p) === 2)).sort((a, b) => dags(fakta[b], dag) - dags(fakta[a], dag));
    // En elev som inte har kartlagt sig får högst två helt nya åt gången, annars blir allt nytt på en gång
    const fokus = [...svaga, ...nya, ...vag].slice(0, 3);
    const sitter = blanda(med(p => n(p) >= SITTER)), dagsen = sitter.filter(p => dags(fakta[p], dag)), vila = sitter.filter(p => !dags(fakta[p], dag));
    // Räcker inte de valda talen till fylls passet på med lätta tal
    const kanda = [...new Set([...dagsen, ...vag, ...vila, ...(pool.length < ALLA.length ? blanda(pool) : []), ...blanda(ALLA.slice(0, 6)), ...ALLA.slice(6)])].filter(p => !fokus.includes(p));
    let i = 0, ko = MONSTER.map(x => x === 'k' ? kanda[i++] : fokus[x] || kanda[i++]);
    return { ko, fokus };
  }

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
})();
if (typeof module !== 'undefined') module.exports = Tal;
