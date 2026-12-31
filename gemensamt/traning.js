/* Motorn för träning av sådant som ska sitta: vad eleven kan, dagens pass och minnet. Vet inget om sidan eller ämnet.
   Används av multiplikation/ och omvandla/. Ett tal att lära är en text (id), till exempel "7-8" eller "1/4". */
const Traning = (() => {
  /* ---------- Nivåerna ----------
     0 inte provad, 1 öva, 2 på väg, 3 till 5 sitter. Ett tal som sitter kommer tillbaka efter 3, 7 och 21 dagar.
     Det krävs rätt utan hjälp på två olika dagar för att ett tal ska sitta. I kartläggningen räcker en gång.
     post = { n: nivå, d: dagen det senast övades } */
  const VANTA = [0, 0, 1, 3, 7, 21], SNABBT = 6000, SITTER = 3;
  const idag = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
  function nyNiva(post, { ratt, ms, hjalp, karta, snabbt = SNABBT }, dag = idag()) {
    const n = post?.n || 0, d = post?.d;
    if (!ratt) return { n: 1, d: dag };
    if (hjalp) return { n: Math.max(1, Math.min(n, 2)), d: dag };
    if (ms > snabbt) return { n: n < SITTER ? 2 : karta ? 2 : n, d: dag };      // rätt men uträknat: på väg
    if (karta) return { n: Math.max(SITTER, n), d: dag };
    if (n < 2) return { n: 2, d: dag };
    return dag - d >= VANTA[n] ? { n: Math.min(5, n + 1), d: dag } : { n, d };      // samma dag igen ändrar inget, så att återkomsten inte skjuts upp
  }
  const dags = (post, dag = idag()) => post && dag - post.d >= VANTA[post.n];

  /* ---------- Ett pass ----------
     Tolv uppgifter: högst tre tal att lära, som återkommer med mellanrum, och däremellan tal som eleven kan eller som ska repeteras.
     alla = alla tal i den ordning som nya ska komma, med de lättaste först. pool = de tal som passet gäller. */
  const MONSTER = [0, 'k', 1, 0, 'k', 2, 1, 'k', 0, 2, 'k', 1];
  const blanda = (l, slump = Math.random) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(slump() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function pass(fakta, alla, pool = alla, dag = idag()) {
    const n = p => fakta[p]?.n || 0, med = f => pool.filter(f);
    const svaga = blanda(med(p => n(p) === 1)), nya = med(p => !n(p)), vag = blanda(med(p => n(p) === 2)).sort((a, b) => dags(fakta[b], dag) - dags(fakta[a], dag));
    const fokus = [...svaga, ...nya, ...vag].slice(0, 3);
    const sitter = blanda(med(p => n(p) >= SITTER)), dagsen = sitter.filter(p => dags(fakta[p], dag)), vila = sitter.filter(p => !dags(fakta[p], dag));
    // Räcker inte de valda talen till fylls passet på med lätta tal
    const kanda = [...new Set([...dagsen, ...vag, ...vila, ...(pool.length < alla.length ? blanda(pool) : []), ...blanda(alla.slice(0, 6)), ...alla.slice(6)])].filter(p => !fokus.includes(p));
    let i = 0, ko = MONSTER.map(x => x === 'k' ? kanda[i++] : fokus[x] || kanda[i++]);
    return { ko, fokus };
  }

  /* ---------- Minnet ----------
     Sparas bara i webbläsaren, under nyckeln. former = sätten att fråga, som sparas var för sig. 'b' är alla blandade: då avgör det svagaste.
     finns(p, form) är falskt för ett tal som inte övas i den formen. */
  function minne({ nyckel, former, alla, val: standard = {}, finns = () => true }) {
    const tomt = () => Object.fromEntries(former.map(f => [f, {}])), val = { ...tomt(), form: former[0], ...standard };
    try { Object.assign(val, JSON.parse(Demo.minne.getItem(nyckel))); } catch (e) { /* första gången */ }
    const spara = () => { try { Demo.minne.setItem(nyckel, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
    const svagast = p => former.filter(f => finns(p, f)).map(f => val[f][p]).reduce((a, b) => (b?.n || 0) < (a?.n || 0) ? b : a);
    const fakta = form => form !== 'b' ? val[form] : Object.fromEntries(alla.map(p => [p, svagast(p)]));
    return { val, spara, fakta, former, tom() { Object.assign(val, tomt()); spara(); } };
  }

  /* ---------- Så visas nivåerna ---------- */
  const NIVA = ['ny', 'ova', 'vag', 'sitter'], NAMN = { sitter: 'Sitter', vag: 'På väg', ova: 'Öva', ny: 'Inte provad' };
  const niva = post => NIVA[Math.min(3, post?.n || 0)];
  function summa(fakta, alla) { const s = { sitter: 0, vag: 0, ova: 0, ny: 0 }; alla.forEach(p => s[niva(fakta[p])]++); return s; }
  const forklaring = (fakta, alla) => { const s = summa(fakta, alla); return Object.keys(NAMN).map(k => `<li><span class="kc ar-${k}" aria-hidden="true"></span>${NAMN[k]} <b>${s[k]}</b></li>`).join(''); };
  return { nyNiva, dags, idag, pass, blanda, minne, NAMN, niva, summa, forklaring, SITTER, SNABBT };
})();
if (typeof module !== 'undefined') module.exports = Traning;
