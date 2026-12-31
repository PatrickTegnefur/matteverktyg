/* Huvudräkning med addition och subtraktion: talen, uppgifterna och knepen. Vet inget om sidan.
   Det som ska sitta (id) är antingen ett bestämt par, "o-7-8", eller en sorts uppgift där talen är nya varje gång, "t-8" (ett tal + 8 över ett tiotal).
   Formerna är p = addition och m = subtraktion. De sparas var för sig. */
const Huvud = (() => {
  /* ---------- Familjerna i den ordning som nya tal kommer ----------
     [id, namn, tal, millisekunder för att svaret ska räknas som direkt]. Större tal får ta längre tid. */
  const over = []; for (let b = 9; b >= 5; b--) for (let a = 2; a < b; a++) if (a + b > 10) over.push(`o-${a}-${b}`);
  const FAMILJER = [
    ['tio', 'Tiokamrater', ['k-5', 'k-1', 'k-2', 'k-3', 'k-4'], 6000],
    ['dubblor', 'Dubblor och halvor', ['d-6', 'd-7', 'd-8', 'd-9', 'd-15', 'd-25', 'd-35', 'd-45'], 6000],
    ['over', 'Över tio', over, 6000],
    ['hundra', 'Hundrakamrater', ['h-0', 'h-5', 'h-1', 'h-2', 'h-3', 'h-4'], 9000],
    ['tiotal', 'Över ett tiotal', ['t-9', 't-8', 't-7', 't-6', 't-5'], 8000],
    ['tvasiffrigt', 'Tvåsiffriga tal', ['v-tio', 'v-utan', 'v-over'], 12000],
    ['smart', 'Smarta genvägar', ['v-nara', 'v-99', 'v-upp'], 10000]
  ];
  const ALLA = FAMILJER.flatMap(f => f[2]), familj = id => FAMILJER.find(f => f[2].includes(id));
  /* Räkna uppåt (82 − 78) finns bara som subtraktion */
  const finns = (id, form) => id !== 'v-upp' || form !== 'p', alla = form => ALLA.filter(id => finns(id, form));

  /* ---------- Talen ----------
     Två termer [a, b]. Som subtraktion blir uppgiften (a + b) − b, så att samma knep fungerar åt båda hållen. */
  function termer(id, slump) {
    const [s, x, y] = id.split('-'), tal = (fran, till) => fran + Math.floor(slump() * (till - fran + 1)), n = +x;
    if (s === 'k') return slump() < .5 ? [n, 10 - n] : [10 - n, n];
    if (s === 'd') return [n, n];
    if (s === 'o') return slump() < .5 ? [n, +y] : [+y, n];
    if (s === 'h') { const a = n ? tal(1, 8) * 10 + (slump() < .5 ? n : 10 - n) : tal(1, 9) * 10; return [a, 100 - a]; }
    if (s === 't') return [tal(2, 8) * 10 + tal(11 - n, 9), n];
    if (x === 'tio') { const a = tal(3, 9); return [a * 10, tal(11 - a, 9) * 10]; }
    if (x === 'utan') { const at = tal(2, 6), ae = tal(1, 7); return [at * 10 + ae, tal(1, 9 - at) * 10 + tal(1, 9 - ae)]; }
    if (x === 'over') { const ae = tal(4, 7); return [tal(2, 5) * 10 + ae, tal(1, 3) * 10 + tal(11 - ae, 7)]; }
    if (x === 'nara') { const b = [19, 29, 39, 18, 28, 38][tal(0, 5)]; return [tal(1, 5) * 10 + tal(3, 7), b]; }
    if (x === '99') return [tal(2, 8) * 10 + tal(2, 8), 99];
    const T = [40, 50, 60, 70, 80, 90, 100, 200][tal(0, 7)], under = tal(1, 4); return [under + tal(1, 4), T - under];      // upp: skillnaden och det mindre talet
  }

  /* ---------- En uppgift ----------
     sort: plus (a + b), saknad (a + ? = b), minus (a − b), halv (hälften av a). v är svaret. */
  function uppgift(id, form, slump = Math.random) {
    const s = id[0]; let [a, b] = termer(id, slump);
    const u = { p: id, f: form, snabbt: familj(id)[3], max: 3 };
    if (form === 'm') return s === 'd' ? { ...u, sort: 'halv', a: a + b, b, v: b } : { ...u, sort: 'minus', a: a + b, b, v: a };
    if (s === 'k' || s === 'h') return { ...u, sort: 'saknad', a, b: a + b, v: b };
    if (s === 't' && slump() < .25) [a, b] = [b, a];      // 8 + 47: eleven kan själv välja att börja med 47
    return { ...u, sort: 'plus', a, b, v: a + b };
  }
  const text = (u, r) => u.sort === 'saknad' ? `${u.a} + ${r} = ${u.b}` : u.sort === 'halv' ? `Hälften av ${u.a} = ${r}` : `${u.a} ${u.sort === 'minus' ? '−' : '+'} ${u.b} = ${r}`;
  /* Samma exempel varje gång, till kartan och resultatet */
  const EX = { 'k-1': [9, 1], 'k-2': [8, 2], 'k-3': [7, 3], 'k-4': [6, 4], 'h-0': [30, 70], 'h-5': [35, 65], 'h-1': [21, 79], 'h-2': [42, 58], 'h-3': [63, 37], 'h-4': [56, 44], 't-9': [46, 9], 't-8': [37, 8], 't-7': [56, 7], 't-6': [27, 6], 't-5': [68, 5], 'v-tio': [80, 60], 'v-utan': [34, 25], 'v-over': [47, 36], 'v-nara': [36, 29], 'v-99': [46, 99], 'v-upp': [4, 78] };
  function exempel(id, form) {
    const u = uppgift(id, form, () => .9), e = EX[id]; if (!e) return u;
    const [a, b] = e; return u.sort === 'minus' ? { ...u, a: a + b, b, v: a } : u.sort === 'saknad' ? { ...u, a, b: a + b, v: b } : { ...u, a, b, v: a + b };
  }

  /* ---------- Knepen ----------
     Ett knep är en text som slutar innan svaret, och en bild:
     ram    tiorutor med prickar. a är fyllda, b läggs till och bort tas bort
     stapel ett tal i två delar, dubblat eller halverat
     linje  hopp på en tallinje: start, hoppen och texten vid varje landning */
  const linje = (start, hopp, punkter, okant) => ({ typ: 'linje', start, hopp, punkter, okant });
  /* Från det mindre talet till det större, med stopp på tiotalet mellan dem */
  function uppat(b, a) {
    const T = Math.ceil(b / 10) * 10, h1 = T - b, h2 = a - T;
    if (!h1) return { text: `Tänk i tiotal: ${b / 10} tiotal och hur många till är ${a / 10} tiotal?`, bild: linje(b, [h2], [b, a], 0) };
    return { text: `Räkna uppåt från ${b}. ${b} + ${h1} = ${T}. Hur långt är det sedan till ${a}? Lägg ihop hoppen.`, bild: linje(b, [h1, h2], [b, T, a], 1) };
  }
  function delat(n) { const t = n > 10 ? Math.floor(n / 10) * 10 : 5; return [t, n - t]; }
  function knep(u) {
    const [s, x] = u.p.split('-'), { a, b, sort } = u;
    if (s === 'k') return sort === 'saknad'
      ? { text: `Rutan har plats för 10. ${a} är fyllda. Hur många är tomma?`, bild: { typ: 'ram', a } }
      : { text: `Tänk tvärtom: ${b} + ? = 10. Vilket tal är tiokamrat med ${b}?`, bild: { typ: 'ram', a: 10, bort: b } };
    if (s === 'd') {
      const [d1, d2] = delat(u.f === 'm' ? u.v : a);
      return sort === 'halv' ? { text: `Dela upp ${a} i ${2 * d1} + ${2 * d2}. Vad är hälften av varje del?`, bild: { typ: 'stapel', d1: 2 * d1, d2: 2 * d2, halv: true } }
        : { text: `${a} är ${d1} + ${d2}. Dubblera delarna var för sig: ${d1} + ${d1} och ${d2} + ${d2}.`, bild: { typ: 'stapel', d1, d2 } };
    }
    if (s === 'h') return sort === 'saknad' ? uppat(a, 100) : uppat(b, 100);
    if (sort === 'plus') {
      const [st, li] = a >= b ? [a, b] : [b, a], borja = a < b ? `Börja med ${st}. ` : '';
      if (x === '99') { const t = Math.min(a, b); return { text: `99 är nästan 100. ${t} + 100 = ${t + 100}. Nu har du lagt till 1 för mycket.`, bild: linje(t, [100, -1], [t, t + 100, '?']) }; }
      if (x === 'nara' || u.p === 't-9') {
        const [t, n] = u.p === 't-9' ? [st, li] : [a, b], R = Math.ceil(n / 10) * 10, d = R - n;
        return { text: `${t === a ? '' : borja}${n} är nästan ${R}. ${t} + ${R} = ${t + R}. Nu har du lagt till ${d} för mycket.`, bild: linje(t, [R, -d], [t, t + R, '?']) };
      }
      if (x === 'utan' || x === 'over') { const T = Math.floor(b / 10) * 10, e = b % 10; return { text: `Ta tiotalen först: ${a} + ${T} = ${a + T}. Lägg sedan till ${e}.`, bild: linje(a, [T, e], [a, a + T, '?']) }; }
      const T = x === 'tio' ? 100 : Math.ceil(st / 10) * 10, h = T - st;
      return { text: `${borja}Fyll på till ${T} först: ${st} + ${h} = ${T}. Hur mycket av ${li} är kvar att lägga till?`, bild: s === 'o' ? { typ: 'ram', a: st, b: li } : linje(st, [h, li - h], [st, T, '?']) };
    }
    // Subtraktion
    if (x === 'upp' || s === 'o' && u.v <= 4) return uppat(b, a);
    if (x === '99' || x === 'nara' || u.p === 't-9') { const R = Math.ceil(b / 10) * 10, d = R - b; return { text: `${b} är nästan ${R}. ${a} − ${R} = ${a - R}. Nu har du tagit bort ${d} för mycket, så lägg tillbaka ${d}.`, bild: linje(a, [-R, d], [a, a - R, '?']) }; }
    if (x === 'utan' || x === 'over') { const T = Math.floor(b / 10) * 10, e = b % 10; return { text: `Ta bort tiotalen först: ${a} − ${T} = ${a - T}. Ta sedan bort ${e}.`, bild: linje(a, [-T, -e], [a, a - T, '?']) }; }
    const T = x === 'tio' ? 100 : Math.floor(a / 10) * 10, h = a - T;
    return { text: `Gå ner till ${T} först: ${a} − ${h} = ${T}. Hur mycket av ${b} är kvar att ta bort?`, bild: linje(a, [-h, h - b], [a, T, '?']) };
  }

  /* ---------- Vad som kan ha blivit fel ---------- */
  function fel(u, svar) {
    const s = +svar, { a, b, v, sort } = u;
    if (sort === 'saknad') return `${a} + ${s} = ${a + s}, inte ${b}.`;
    if (sort === 'halv') return `${s} + ${s} = ${2 * s}, inte ${a}.`;
    if (sort === 'minus') {
      if (s === a + b) return 'Titta på tecknet: det är minus.';
      // 52 − 8 = 56: entalen är vända så att det mindre dras från det större
      const ea = a % 10, eb = b % 10;
      if (ea < eb && s === (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + eb - ea) return `Räknade du ${eb} − ${ea}? Entalen får inte byta plats.`;
      return `Pröva: ${s} + ${b} = ${s + b}, inte ${a}.`;
    }
    if (s === Math.abs(a - b)) return 'Titta på tecknet: det är plus.';
    return s === v - 10 ? `Inte ${s}. Det fattas tio.` : s === v + 10 ? `Inte ${s}. Det är tio för mycket.` : Math.abs(s - v) === 1 ? `Nästan, men inte ${s}.` : `Inte ${s}.`;
  }
  return { FAMILJER, ALLA, alla, finns, uppgift, exempel, text, knep, fel };
})();
if (typeof module !== 'undefined') module.exports = Huvud;
