/* Addition och subtraktion med bråk: räknar ut rader, rutor och steg i en uppgift, och vet inget om sidan.
   En term är [hela, täljare, nämnare]. Ett helt tal är [2, 0, 1].
   Eleven väljer själv gemensam nämnare och vad svaret förkortas med. Därför räknas lösningen om efter varje sådant val. */
const Rakna = (() => {
  const B = typeof Brak !== 'undefined' ? Brak : require('../gemensamt/brak.js');
  const sgd = (a, b) => Math.abs(B.sgd(a, b)), mgn = (a, b) => a / sgd(a, b) * b;
  const S = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;
  const T = ([h, t, n]) => t ? (h ? `${h}\u00a0` : '') + S(t, n) : String(h);
  const delar = n => B.namn(n) || 'delar', del = (antal, n) => antal === 1 ? delar(n).replace(/delar$/, 'del').replace('halvor', 'halv') : delar(n);
  const TK = { 1: '+', '-1': '−' };

  /* s är +1 eller −1. fraga: true ger frågan om svaret går att förkorta, även när svaret är nej. */
  function uppgift(a, b, s, { fraga = false } = {}) {
    const A = [a[0] * a[2] + a[1], a[2]], C = [b[0] * b[2] + b[1], b[2]], N = mgn(A[1], C[1]), z = A[0] * N / A[1] + s * C[0] * N / C[1], g = sgd(z, N);
    return { a, b, s, A, C, N, t: z / g, n: N / g, g, fraga, omskriv: !!(a[0] || b[0]) };
  }
  const blandad = (t, n) => n === 1 ? [t, 0, 1] : [Math.floor(t / n), t % n, n];
  const svar = u => T(u.t > u.n ? blandad(u.t, u.n) : [0, u.t, u.n]);

  /* val: { N: gemensam nämnare, delare: [vad eleven har förkortat med] }. Det som saknas får det bästa värdet.
     rader: varje rad är en lista med bitar. Ett tal är { id, v, i }, där i är steget som fyller i det (−1 = står där från början).
     En bit syns från steget fran. En not är texten bredvid uträkningen, till exempel Förkorta med 4. */
  function losning(u, val = {}) {
    const { a, b, s, A, C } = u, steg = [], rader = [];
    const fast = (v, id) => ({ v, id, i: -1 }), ruta = id => ({ id, v: steg.find(x => x.id === id).v, i: steg.findIndex(x => x.id === id) });
    const brak = (fran, t, n, h) => ({ typ: 'brak', fran, t: [].concat(t), n: [].concat(n), h: h ? [].concat(h) : null }), tecken = (fran, t) => ({ typ: 'tecken', fran, t });
    const term = ([h, t, n], x) => t ? brak(0, fast(t, x + 't'), fast(n, x + 'n'), h ? fast(h, x + 'h') : null) : { typ: 'tal', fran: 0, t: [fast(h, x + 'h')] };
    rader.push({ bitar: [term(a, 'a'), tecken(0, TK[s]), term(b, 'b')] });

    /* Hela tal och blandad form skrivs om till ett bråk först */
    let ser = { a: ['at', 'an'], c: ['bt', 'bn'] };
    if (u.omskriv) {
      const f = steg.length, bitar = [];
      [[a, A, 'a', 'o1'], [b, C, 'b', 'o2']].forEach(([q, [t, n], x, id], j) => {
        if (j) bitar.push(tecken(f, TK[s]));
        if (!q[0]) return bitar.push(brak(f, fast(t, id + 't'), fast(n, id + 'n')));
        if (!q[1]) {
          steg.push({ id, v: 1, ser: [x + 'h'], fraga: `Skriv ${t} som ett bråk. Täljaren är ${t}. Vad är nämnaren?`, tips: `${S(t, '?')} ska vara lika mycket som ${t} hela.`, visa: `${t} hela skrivs ${S(t, 1)}.`, fel: v => v === t ? `${S(t, t)} är 1, inte ${t}.` : `${S(t, v)} är inte ${t} hela.` });
          return bitar.push(brak(steg.length - 1, fast(t, id + 't'), { ...ruta(id), id: id + 'n' }));
        }
        steg.push({ id, v: t, ser: [x + 'h', x + 't', x + 'n'], fraga: `Skriv ${T(q)} i bråkform. Hur många ${delar(n)} är det?`, tips: `${q[0] > 1 ? `Varje hel är ${n} ${delar(n)}` : `En hel är ${n} ${delar(n)}`}. Lägg sedan till ${q[1]}.`, visa: `${q[0]} · ${n} + ${q[1]} = ${t}, alltså ${S(t, n)}.`,
          fel: v => v === q[0] * n ? `Det är bara de hela. Lägg till ${q[1]}.` : v === q[0] + q[1] ? `En hel är ${n} ${delar(n)}, inte 1.` : `Räkna ${q[0]} · ${n} och lägg till ${q[1]}.` });
        bitar.push(brak(steg.length - 1, { ...ruta(id), id: id + 't' }, fast(n, id + 'n')));
      });
      rader.push({ lik: f, bitar }); ser = { a: ['o1t', 'o1n'], c: ['o2t', 'o2n'] };
    }

    /* Gemensam nämnare: alla tal som går att använda godkänns */
    const [t1, n1] = A, [t2, n2] = C, N = val.N || u.N, k1 = N / n1, k2 = N / n2, x = t1 * k1, y = t2 * k2, z = x + s * y, lika = n1 === n2;
    let rad = rader.at(-1);
    if (!lika) {
      const storst = Math.max(n1, n2), minst = Math.min(n1, n2);
      steg.push({ id: 'N', v: N, val: 'N', ser: [ser.a[1], ser.c[1]], ok: v => v > 0 && v <= 200 && v % n1 === 0 && v % n2 === 0,
        fraga: `Delarna är olika stora. Vilken nämnare passar både ${n1} och ${n2}?`,
        tips: minst === 1 || storst % minst === 0 ? `Pröva med ${storst}. Går det att komma dit från ${minst}?` : `Räkna i ${storst}:ans tabell: ${storst}, ${2 * storst}, ${3 * storst} … Vilket tal finns också i ${minst}:ans tabell?`,
        visa: `${u.N} är det minsta talet som både ${n1} och ${n2} går jämnt upp i.`,
        efter: v => v === u.N ? '' : `${v} fungerar. Det går också med ${u.N}, som är mindre. `,
        fel: v => !v ? 'Nämnaren kan inte vara 0.' : v > 200 ? 'Det finns en mycket mindre nämnare som passar.' : v === n1 + n2 && v % n1 && v % n2 ? `Nämnarna ska inte läggas ihop. Sök ett tal som både ${n1} och ${n2} går jämnt upp i.` : `${[n1, n2].filter(n => v % n).join(' och ')} går inte jämnt upp i ${v}.` });
      rad.bitar.push({ typ: 'not', fran: steg.length - 1, text: 'Gemensam nämnare', t: [ruta('N')] });

      const f = steg.length, forl = [], led = [];
      [[t1, n1, k1, 'k1', ser.a], [t2, n2, k2, 'k2', ser.c]].forEach(([t, n, k, id, sr], j) => {
        if (j) forl.push(tecken(f, TK[s]));
        if (k === 1) return forl.push(brak(f, fast(t, id + 't'), fast(n, id + 'n')));
        steg.push({ id, v: k, ser: [sr[1], 'N'], fraga: `Förläng ${S(t, n)} så att nämnaren blir ${N}. Vad ska du multiplicera med?`, tips: `${n} · ? = ${N}`, visa: `${n} · ${k} = ${N}. Täljaren ska multipliceras med samma tal.`, fel: v => v === N - n ? `Du ska multiplicera, inte addera. ${n} · ? = ${N}` : `${n} · ${v} är ${n * v}, inte ${N}.` });
        const r = ruta(id); forl.push(brak(steg.length - 1, [fast(t, id + 't'), '·', r], [fast(n, id + 'n'), '·', { ...r, id: id + 'b' }]));
      });
      const g = steg.length;
      [[t1, n1, k1, 'x', 'k1'], [t2, n2, k2, 'y', 'k2']].forEach(([t, n, k, id, kid], j) => {
        if (j) led.push(tecken(g, TK[s]));
        if (k === 1) return led.push(brak(g, fast(t, id), fast(n, id + 'n')));
        steg.push({ id, v: t * k, ser: [kid + 't', kid], fraga: `Vad blir täljaren? Räkna ${t} · ${k}.`, tips: `${S(t, n)} förlängs med ${k}, så både täljaren och nämnaren multipliceras med ${k}.`, visa: `${t} · ${k} = ${t * k}, så ${S(t, n)} = ${S(t * k, N)}.`, fel: v => v === t ? `Du har bara ändrat nämnaren. Täljaren ska också multipliceras med ${k}.` : v === t + k ? `Du har räknat ${t} + ${k}. Det ska vara ${t} · ${k}.` : `${t} · ${k} är inte ${v}.` });
        led.push(brak(steg.length - 1, ruta(id), fast(N, id + 'n')));
      });
      rader.push({ lik: f, bitar: forl }, rad = { lik: g, bitar: led }); ser = { a: ['x', 'xn'], c: ['y', 'yn'] };
    }

    /* Räkna täljarna. Nämnaren är kvar. */
    steg.push({ id: 'z', v: z, ser: [ser.a[0], ser.c[0]], fraga: `${lika ? 'Delarna är lika stora' : 'Nu är delarna lika stora'}. Räkna täljarna: ${x} ${TK[s]} ${y}.`, tips: s > 0 ? `Du har ${x} ${del(x, N)} och får ${y} till.` : `Du har ${x} ${del(x, N)} och tar bort ${y}.`, visa: `${x} ${TK[s]} ${y} = ${z}. Nämnaren är fortfarande ${N}.`, fel: v => v === x - s * y ? `Titta på räknetecknet. Du ska räkna ${x} ${TK[s]} ${y}.` : `${x} ${TK[s]} ${y} är inte ${v}.` });
    steg.push({ id: 'm', v: N, ser: [ser.a[1], ser.c[1]], fraga: 'Och nämnaren?', tips: `Du räknar med ${delar(N) === 'delar' ? 'lika stora delar' : delar(N)} hela tiden. Har delarna ändrat storlek?`, visa: `Delarna är lika stora som förut, så nämnaren är ${N}.`, fel: v => v === 2 * N ? `Nämnarna läggs inte ihop. Delarna är fortfarande ${delar(N) === 'delar' ? `lika stora, så nämnaren är densamma` : delar(N)}.` : v === 0 ? 'Nämnarna subtraheras inte. Nämnaren säger hur stora delarna är.' : 'Nämnaren säger hur stora delarna är. Delarna är lika stora som förut.' });
    const zi = steg.length - 2;
    rad.bitar.push(tecken(zi, '='), brak(zi, ruta('z'), ruta('m')));

    /* Förkorta tills det inte går längre. Eleven väljer talet. */
    let t = z, n = N, sist = ['z', 'm'], j = 0;
    for (let g; (g = sgd(t, n)) > 1 || (!j && u.fraga); j++) {
      const tt = t, nn = n;
      if (u.fraga) steg.push({ id: 'f' + j, v: g > 1 ? 1 : 0, svarsval: ['Nej, det är klart', 'Ja'], ser: sist, fraga: `Går ${S(t, n)} att förkorta?`, tips: `Finns det ett tal, större än 1, som både ${t} och ${n} går att dela med?`, visa: g > 1 ? `Både ${t} och ${n} går att dela med ${g}.` : `Inget tal utom 1 delar både ${t} och ${n}.`, fel: () => g > 1 ? `Titta en gång till. Både ${t} och ${n} går att dela med ett större tal än 1.` : `Inget tal utom 1 delar både ${t} och ${n}.` });
      if (g === 1) break;
      const d = val.delare?.[j] || g, id = 'd' + j;
      steg.push({ id, v: d, val: 'delare', nr: j, ser: sist, ok: v => v > 1 && tt % v === 0 && nn % v === 0, fraga: `Vilket tal går både ${t} och ${n} att dela med?`, tips: g % 2 === 0 ? 'Båda talen är jämna.' : g % 5 === 0 ? 'Båda talen slutar på 0 eller 5.' : `Pröva 3:ans tabell${g % 3 ? ', och sedan 7:ans' : ''}.`, visa: `Både ${t} och ${n} går att dela med ${g}.`, efter: () => '', fel: v => v < 2 ? 'Då ändras inget. Välj ett tal som är större än 1.' : `${[tt, nn].filter(q => q % v).join(' och ')} går inte att dela jämnt med ${v}.` });
      const di = steg.length - 1; rad.bitar.push({ typ: 'not', fran: di, text: 'Förkorta med', t: [ruta(id)] });
      [['p' + j, t, 'täljaren'], ['q' + j, n, 'nämnaren']].forEach(([pid, v0, vad], e) => steg.push({ id: pid, v: v0 / d, ser: [sist[e], id], fraga: `Dela ${vad} med ${d}. Vad är ${S(v0, d)}?`, tips: `${d} · ? = ${v0}`, visa: `${S(v0, d)} = ${v0 / d}.`, fel: v => v === v0 - d ? `Du ska dela med ${d}, inte ta bort ${d}.` : `${d} · ${v} är ${d * v}, inte ${v0}.` }));
      sist = ['p' + j, 'q' + j]; t /= d; n /= d;
      rader.push(rad = { lik: di + 1, bitar: [brak(di + 1, ruta(sist[0]), ruta(sist[1]))] });
    }
    /* Mer än en hel: blandad form */
    if (t > n && n > 1) {
      const h = Math.floor(t / n), r = t % n;
      steg.push({ id: 'h', v: h, ser: sist, fraga: `${S(t, n)} är mer än en hel. Hur många hela är det?`, tips: `En hel är ${S(n, n)}.`, visa: `${n} går ${h} ${h === 1 ? 'gång' : 'gånger'} i ${t}.`, fel: v => v > h ? `${v} hela är ${v * n} ${delar(n)}. Så många har du inte.` : `Du har fler hela än så. En hel är ${S(n, n)}.` });
      steg.push({ id: 'r', v: r, ser: [...sist, 'h'], fraga: `Hur många ${delar(n)} blir över?`, tips: `${h} ${h === 1 ? 'hel' : 'hela'} är ${h * n} ${delar(n)}. Du har ${t}.`, visa: `${t} − ${h * n} = ${r}.`, fel: v => v === t ? `Ta bort de hela först. De är ${h * n} ${delar(n)}.` : `${h * n} + ${v} är ${h * n + v}, inte ${t}.` });
      const hi = steg.length - 2; rad.bitar.push(tecken(hi, '='), brak(hi, ruta('r'), fast(n, 'rn'), ruta('h')));
    }
    return { steg, rader, N, x, y, z };
  }

  /* Rättar det eleven skrivit på egen hand. s: { t1, n1, t2, n2, h, t, n } med tal, eller null för en tom ruta.
     Mellanledet behöver inte vara ifyllt. mild: eleven är på rätt väg, så uppgiften räknas fortfarande som felfri. */
  function ratta(u, s) {
    const nej = (text, fel, mild = false) => ({ ratt: false, text, fel, mild }), { A, C } = u, tk = TK[u.s];
    if (s.h === null && s.t === null && s.n === null) return nej('Skriv ditt svar efter det sista likhetstecknet.', [], true);
    if ((s.t === null) !== (s.n === null)) return nej(s.t === null ? 'Täljaren saknas i svaret.' : 'Nämnaren saknas i svaret.', [s.t === null ? 't' : 'n'], true);
    if (s.n === 0) return nej('Nämnaren kan inte vara 0.', ['n']);
    const n = s.n ?? 1, t = (s.h || 0) * n + (s.t || 0);
    if (B.lika(t, n, u.t, u.n)) {
      const g = s.t ? sgd(s.t, n) : 1;
      if (s.t && g > 1) return nej(`Värdet stämmer. Nu kan du förkorta: vilket tal går både ${s.t} och ${n} att dela med?`, ['t', 'n'], true);
      if (s.h && s.t >= n) return nej(`Värdet stämmer, men ${S(s.t, n)} är mer än en hel. Flytta över till de hela.`, ['h', 't'], true);
      return { ratt: true, fel: [], text: !s.h && t > n && n > 1 ? `I blandad form är det ${svar(u)}.` : '' };
    }
    const m = [s.t1, s.n1, s.t2, s.n2];
    if (m.every(v => v !== null && v !== undefined)) {
      if (!s.n1 || !s.n2) return nej('Nämnaren kan inte vara 0.', [!s.n1 ? 'n1' : 'n2']);
      const f1 = !B.lika(s.t1, s.n1, ...A), f2 = !B.lika(s.t2, s.n2, ...C);
      if (f1 || f2) { const [q, t0, n0, f] = f1 ? [u.a, s.t1, s.n1, ['t1', 'n1']] : [u.b, s.t2, s.n2, ['t2', 'n2']]; return nej(`${S(t0, n0)} är inte lika mycket som ${T(q)}. Multiplicera täljaren och nämnaren med samma tal.`, f); }
      if (s.n1 !== s.n2) return nej('Bråken har fortfarande olika nämnare. Förläng så att de blir lika.', ['n1', 'n2']);
      if (n === s.n1 + s.n2) return nej('Nämnarna läggs inte ihop. Delarna är lika stora som förut.', ['n']);
      return nej(`Mellanledet stämmer. Räkna ${s.t1} ${tk} ${s.t2} en gång till, och behåll nämnaren.`, ['t', 'n']);
    }
    const lika = A[1] === C[1];
    if (!s.h && t === A[0] + u.s * C[0] && (n === A[1] + C[1] || n === Math.abs(A[1] - C[1]))) return nej(`Du har räknat ihop nämnarna. Nämnaren säger hur stora delarna är${lika ? ' och ändras inte' : ', så gör delarna lika stora först'}.`, ['n']);
    if (lika) return nej(`Räkna täljarna: ${A[0]} ${tk} ${C[0]}. Nämnaren är kvar.`, ['t', 'n']);
    if (!s.h && t === A[0] + u.s * C[0]) return nej('Täljarna går inte att räkna ihop än, för delarna är olika stora. Skriv först bråken med samma nämnare.', ['t', 'n']);
    return nej('Det stämmer inte. Fyll i mellanledet, så ser du var det blir fel.', ['t', 'n']);
  }
  return { uppgift, losning, ratta, svar, S, T, sgd, mgn, TK };
})();
if (typeof module !== 'undefined') module.exports = Rakna;
