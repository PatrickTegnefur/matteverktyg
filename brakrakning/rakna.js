/* De fyra räknesätten med bråk: räknar ut rader, rutor och steg i en uppgift, och vet inget om sidan.
   En term är [hela, täljare, nämnare]. Ett helt tal är [2, 0, 1].
   Eleven väljer själv gemensam nämnare och vad svaret förkortas med. Därför räknas lösningen om efter varje sådant val. */
const Rakna = (() => {
  const B = typeof Brak !== 'undefined' ? Brak : require('../gemensamt/brak.js');
  const sgd = (a, b) => Math.abs(B.sgd(a, b)), mgn = (a, b) => a / sgd(a, b) * b;
  const S = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;
  const T = ([h, t, n]) => t ? (h ? `${h}\u00a0` : '') + S(t, n) : String(h);
  const delar = n => B.namn(n) || 'delar', del = (antal, n) => antal === 1 ? delar(n).replace(/delar$/, 'del').replace('halvor', 'halv') : delar(n);
  const TK = { 1: '+', '-1': '−', '·': '·' };
  const TAL = { 1: 'ett', 2: 'två', 3: 'tre', 4: 'fyra', 5: 'fem', 6: 'sex', 7: 'sju', 8: 'åtta', 9: 'nio', 10: 'tio', 11: 'elva', 12: 'tolv' };
  const uttryck = u => u.sort === 'div' ? S(T(u.a), T(u.b)) : `${T(u.a)} ${TK[u.s]} ${T(u.b)}`;

  /* s är +1 eller −1. fraga: true ger frågan om svaret går att förkorta, även när svaret är nej. */
  function uppgift(a, b, s, { fraga = false } = {}) {
    const A = [a[0] * a[2] + a[1], a[2]], C = [b[0] * b[2] + b[1], b[2]], N = mgn(A[1], C[1]), z = A[0] * N / A[1] + s * C[0] * N / C[1], g = sgd(z, N);
    return { sort: 'as', a, b, s, A, C, N, t: z / g, n: N / g, g, fraga, omskriv: !!(a[0] || b[0]) };
  }
  /* metod: antal, helhet, rakt eller forst i multiplikation. ryms, grupper, enhet, forlang eller invertera i division (se losning). */
  const produkt = (sort, a, b, metod, { fraga = false } = {}) => {
    const A = [a[0] * a[2] + a[1], a[2]], C = [b[0] * b[2] + b[1], b[2]], [t2, n2] = sort === 'div' ? [C[1], C[0]] : C, z = A[0] * t2, m = A[1] * n2, g = sgd(z, m);
    return { sort, metod, a, b, s: sort === 'div' ? '/' : '·', A, C, N: m, t: z / g, n: m / g, g, fraga, omskriv: metod !== 'helhet' && (sort === 'mul' || metod === 'invertera') && !!(a[0] || b[0]) };
  };
  const gang = (a, b, metod, val) => produkt('mul', a, b, metod, val), dela = (a, b, metod, val) => produkt('div', a, b, metod, val);
  /* Delningsdivision (antalet grupper är känt) och innehållsdivision (storleken på gruppen är känd), med hela tal och en liten berättelse.
     sak: { s: 'kulor', g: 'påse', gg: 'påsar', p: 'i', v: 'läggas' }. valj: true ger först frågan om vilken sorts division det är. */
  const KULOR = { s: 'kulor', g: 'påse', gg: 'påsar', p: 'i', v: 'läggas' };
  const historia = u => { const q = u.sak, [t] = u.a, [c] = u.b; return !q ? '' : u.metod === 'delning' ? `${t} ${q.s} fördelas lika ${q.p} ${c} ${q.gg}. Hur många ${q.s} blir det ${q.p} varje ${q.g}?` : `${t} ${q.s} ska ${q.v} ${q.p} ${q.gg}, ${c} ${q.p} varje ${q.g}. Hur många ${q.gg} blir det?`; };
  const situation = (t, c, metod, sak = KULOR) => ({ ...dela([t, 0, 1], [c, 0, 1], metod), sak });
  const blandad = (t, n) => n === 1 ? [t, 0, 1] : [Math.floor(t / n), t % n, n];
  const svar = u => u.n === 1 ? String(u.t) : T(u.t > u.n ? blandad(u.t, u.n) : [0, u.t, u.n]);

  /* val: { N: gemensam nämnare, delare: [vad eleven har förkortat med] }. Det som saknas får det bästa värdet.
     rader: varje rad är en lista med bitar. Ett tal är { id, v, i }, där i är steget som fyller i det (−1 = står där från början).
     blank: talet står på skärmen men är en tom ruta på arbetsbladet, eftersom eleven har räknat fram det. kort: steget är inte med i det lösta exemplet.
     stryk: talet stryks i det steget, och ny är den lilla siffran som skrivs ovanför.
     En bit syns från steget fran. En not är texten bredvid uträkningen, till exempel Förkorta med 4. */
  function losning(u, val = {}) {
    const { a, b, s, A, C } = u, steg = [], rader = [];
    const fast = (v, id) => ({ v, id, i: -1 }), ruta = id => ({ id, v: steg.find(x => x.id === id).v, i: steg.findIndex(x => x.id === id) });
    const brak = (fran, t, n, h) => ({ typ: 'brak', fran, t: [].concat(t), n: [].concat(n), h: h ? [].concat(h) : null }), tecken = (fran, t) => ({ typ: 'tecken', fran, t });
    const term = ([h, t, n], x) => t ? brak(0, fast(t, x + 't'), fast(n, x + 'n'), h ? fast(h, x + 'h') : null) : { typ: 'tal', fran: 0, t: [fast(h, x + 'h')] };
    const slut = (t0, n0, rad, sist) => {
    /* Förkorta tills det inte går längre. Eleven väljer talet. */
      let t = t0, n = n0, j = 0;
      for (let g; (g = sgd(t, n)) > 1 || (!j && u.fraga); j++) {
        const tt = t, nn = n;
        if (u.fraga) steg.push({ id: 'f' + j, kort: true, v: g > 1 ? 1 : 0, svarsval: ['Nej, det är klart', 'Ja'], ser: sist, fraga: `Går ${S(t, n)} att förkorta?`, tips: `Finns det ett tal, större än 1, som både ${t} och ${n} går att dela med?`, visa: g > 1 ? `Både ${t} och ${n} går att dela med ${g}.` : `Inget tal utom 1 delar både ${t} och ${n}.`, fel: () => g > 1 ? `Titta en gång till. Både ${t} och ${n} går att dela med ett större tal än 1.` : `Inget tal utom 1 delar både ${t} och ${n}.` });
        if (g === 1) break;
        const d = val.delare?.[j] || g, id = 'd' + j;
        steg.push({ id, v: d, val: 'delare', nr: j, ser: sist, ok: v => v > 1 && tt % v === 0 && nn % v === 0, fraga: `Vilket tal går både ${t} och ${n} att dela med?`, tips: g % 2 === 0 ? 'Båda talen är jämna.' : g % 5 === 0 ? 'Båda talen slutar på 0 eller 5.' : `Pröva 3:ans tabell${g % 3 ? ', och sedan 7:ans' : ''}.`, visa: `Både ${t} och ${n} går att dela med ${g}.`, efter: () => '', fel: v => v < 2 ? 'Då ändras inget. Välj ett tal som är större än 1.' : `${[tt, nn].filter(q => q % v).join(' och ')} går inte att dela jämnt med ${v}.` });
        const di = steg.length - 1; rad.bitar.push({ typ: 'not', fran: di, text: 'Förkorta med', t: [ruta(id)] });
        [['p' + j, t, 'täljaren'], ['q' + j, n, 'nämnaren']].forEach(([pid, v0, vad], e) => steg.push({ id: pid, kort: true, v: v0 / d, ser: [sist[e], id], fraga: `Dela ${vad} med ${d}. Vad är ${S(v0, d)}?`, tips: `${d} · ? = ${v0}`, visa: `${S(v0, d)} = ${v0 / d}.`, fel: v => v === v0 - d ? `Du ska dela med ${d}, inte ta bort ${d}.` : `${d} · ${v} är ${d * v}, inte ${v0}.` }));
        sist = ['p' + j, 'q' + j]; t /= d; n /= d;
        rader.push(rad = { lik: di + 1, bitar: [brak(di + 1, ruta(sist[0]), ruta(sist[1]))] });
      }
      /* Mer än en hel: blandad form */
      if (t > n && n > 1) {
        const h = Math.floor(t / n), r = t % n;
        steg.push({ id: 'h', v: h, ser: sist, fraga: `${S(t, n)} är mer än en hel. Hur många hela är det?`, tips: `En hel är ${S(n, n)}.`, visa: `${n} går ${h} ${h === 1 ? 'gång' : 'gånger'} i ${t}.`, fel: v => v > h ? `${v} hela är ${v * n} ${delar(n)}. Så många har du inte.` : `Du har fler hela än så. En hel är ${S(n, n)}.` });
        steg.push({ id: 'r', v: r, ser: [...sist, 'h'], fraga: `Hur många ${delar(n)} blir över?`, tips: `${h} ${h === 1 ? 'hel' : 'hela'} är ${h * n} ${delar(n)}. Du har ${t}.`, visa: `${t} − ${h * n} = ${r}.`, fel: v => v === t ? `Ta bort de hela först. De är ${h * n} ${delar(n)}.` : `${h * n} + ${v} är ${h * n + v}, inte ${t}.` });
        const hi = steg.length - 2; rad.bitar.push(tecken(hi, '='), brak(hi, ruta('r'), { ...fast(n, 'rn'), blank: true }, ruta('h')));
      }
    };
    /* Hela tal och blandad form skrivs om till ett bråk först */
    const skrivOm = (ihop = (f, x, y) => [x, tecken(f, TK[s]), y]) => {
    let ser = { a: ['at', 'an'], c: ['bt', 'bn'] };
    if (u.omskriv || val.alt) {
      const f = steg.length, bitar = [];
      [[a, A, 'a', 'o1'], [b, C, 'b', 'o2']].forEach(([q, [t, n], x, id], j) => {
                if (!q[0]) return bitar.push(brak(f, fast(t, id + 't'), fast(n, id + 'n')));
        if (!q[1]) {
          steg.push({ id, v: 1, ser: [x + 'h'], fraga: `Skriv ${t} som ett bråk. Täljaren är ${t}. Vad är nämnaren?`, tips: `${S(t, '?')} ska vara lika mycket som ${t} hela.`, visa: `${t} hela skrivs ${S(t, 1)}.`, fel: v => v === t ? `${S(t, t)} är 1, inte ${t}.` : `${S(t, v)} är inte ${t} hela.` });
          return bitar.push(brak(steg.length - 1, fast(t, id + 't'), { ...ruta(id), id: id + 'n' }));
        }
        steg.push({ id, v: t, ser: [x + 'h', x + 't', x + 'n'], fraga: `Skriv ${T(q)} i bråkform. Hur många ${delar(n)} är det?`, tips: `${q[0] > 1 ? `Varje hel är ${n} ${delar(n)}` : `En hel är ${n} ${delar(n)}`}. Lägg sedan till ${q[1]}.`, visa: `${q[0]} · ${n} + ${q[1]} = ${t}, alltså ${S(t, n)}.`,
          fel: v => v === q[0] * n ? `Det är bara de hela. Lägg till ${q[1]}.` : v === q[0] + q[1] ? `En hel är ${n} ${delar(n)}, inte 1.` : `Räkna ${q[0]} · ${n} och lägg till ${q[1]}.` });
        bitar.push(brak(steg.length - 1, { ...ruta(id), id: id + 't' }, fast(n, id + 'n')));
      });
      rader.push({ lik: f, bitar: ihop(f, ...bitar) }); ser = { a: ['o1t', 'o1n'], c: ['o2t', 'o2n'] };
    }
    return ser;
    };

    /* ---------- Multiplikation och division ---------- */
    const ord = (fran, text, tal) => ({ typ: 'ord', fran, text, t: tal ? [].concat(tal) : [] }), stor = (fran, t, n) => ({ typ: 'stor', fran, t, n }), blank = (v, id) => ({ v, id, i: -1, blank: true });
    /* Täljare gånger täljare och nämnare gånger nämnare. p och q är talen i de två bråken. tom: vilka av talen som eleven själv har räknat fram (true = alla). */
    const multiplicera = (p, q, rad, tom) => {
      const [t1, n1] = p, [t2, n2] = q, f = steg.length, z = t1 * t2, m = n1 * n2, tal = (v, id) => tom === true || tom?.includes(id) ? blank(v, id) : fast(v, id), g = '·';
      if (!rad) rader.push(rad = { lik: f, bitar: [] }); else rad.bitar.push(tecken(f, '='));
      rad.bitar.push(brak(f, [tal(t1, 'pt'), g, tal(t2, 'qt')], [tal(n1, 'pn'), g, tal(n2, 'qn')]));
      steg.push({ id: 'z', v: z, ser: ['pt', 'qt'], fraga: `Multiplicera täljarna: ${t1} · ${t2}.`, tips: `Täljare gånger täljare. ${t1} · ${t2} = ?`, visa: `Täljare gånger täljare: ${t1} · ${t2} = ${z}.`, fel: v => v === t1 + t2 && v !== z ? `Du har räknat ${t1} + ${t2}. Det ska vara ${t1} · ${t2}.` : `${t1} · ${t2} är inte ${v}.` });
      steg.push({ id: 'm', v: m, ser: ['pn', 'qn'], fraga: `Multiplicera nämnarna: ${n1} · ${n2}.`, tips: `Nämnare gånger nämnare. ${n1} · ${n2} = ?`, visa: `Nämnare gånger nämnare: ${n1} · ${n2} = ${m}.`, fel: v => v === n1 && v === n2 ? 'I multiplikation multipliceras nämnarna också. Det är bara i addition och subtraktion som de är kvar.' : v === n1 + n2 && v !== m ? `Du har räknat ${n1} + ${n2}. Det ska vara ${n1} · ${n2}.` : `${n1} · ${n2} är inte ${v}.` });
      rad.bitar.push(tecken(f, '='), brak(f, ruta('z'), ruta('m')));
      slut(z, m, rad, ['z', 'm']);
      return klar({ z, m });
    };
    const klar = mer => ({ steg, rader, ...mer });

    function annat() {
      const [t1, n1] = A, [t2, n2] = C;
      if (u.sort === 'mul') {
        if (u.metod === 'helhet') return andel();
        if (u.metod === 'forst') return forkortaForst();
        rader.push({ bitar: [term(a, 'a'), tecken(0, '·'), term(b, 'b')] });
        skrivOm();
        const L = multiplicera(A, C, null, [[a, 'p'], [b, 'q']].flatMap(([q, x]) => q[0] ? [x + (q[1] ? 't' : 'n')] : []));
        if (u.metod === 'antal') { const z = steg.find(x => x.id === 'z'); z.fraga = `${a[0]} · ${S(t2, n2)} är ${TAL[a[0]]} stycken ${S(t2, n2)}. Räkna täljarna: ${t1} · ${t2}.`; z.visa = `${TAL[a[0]].replace(/^./, c => c.toUpperCase())} stycken ${S(t2, n2)} är ${t1} · ${t2} = ${t1 * t2} ${del(t1 * t2, n2)}.`; }
        if (u.metod === 'rakt' && t1 < n1 && t2 < n2) { const z = steg.find(x => x.id === 'z'); z.fraga = `${uttryck(u)} är en andel av en andel. ${z.fraga}`; }
        return L;
      }
      const metod = val.alt ? 'invertera' : u.metod;
      rader.push({ bitar: [stor(0, [term(a, 'a')], [term(b, 'b')])] });
      const vagar = { delning: hela, innehall: hela, ryms, grupper, enhet, forlang, invertera };
      if (!u.valj || val.alt) return vagar[metod]();
      /* Först frågan om vilken sorts division det är. Allt efter uppgiften flyttas ett steg framåt. */
      const L = vagar[metod](), skjut = q => Array.isArray(q) ? q.map(skjut) : !q || typeof q !== 'object' ? q : Object.fromEntries(Object.entries(q).map(([k, v]) => [k, ['fran', 'lik', 'stryk'].includes(k) || k === 'i' && v >= 0 ? v + 1 : skjut(v)]));
      const inne = ['innehall', 'ryms', 'grupper'].includes(metod), X = T(a), Y = T(b);
      const varfor = u.sak ? inne ? `Du vet hur många som ska vara ${u.sak.p} varje ${u.sak.g}, och söker antalet ${u.sak.gg}.` : `Du vet antalet ${u.sak.gg}, och söker hur många det blir ${u.sak.p} varje.` : inne ? `Hur många ${Y} går det på ${X}?` : `${X} delas i ${Y} lika stora delar. Hur stor blir varje del?`;
      L.steg.unshift({ id: 's', v: +inne, svarsval: ['Delningsdivision', 'Innehållsdivision'], ser: inne && b[1] ? ['bt', 'bn'] : ['bh'], fraga: u.sak ? `${historia(u)} Vilken sorts division är det?` : `Vilken sorts division hjälper dig med ${uttryck(u)}?`,
        tips: u.sak ? 'Vet du antalet grupper är det delningsdivision. Vet du hur många som ska vara i varje är det innehållsdivision.' : `Pröva att säga båda: ”dela ${X} i ${Y} lika stora delar” och ”hur många ${Y} går det på ${X}?”`, visa: `${inne ? 'Innehållsdivision' : 'Delningsdivision'}: ${varfor}`,
        fel: () => u.sak ? `Titta på vad ${b[0]} är. ${varfor}` : inne ? `Det går inte att dela i ${Y} delar. Fråga i stället hur många ${Y} det går på ${X}.` : `${Y} är mer än ${X}, så det går inte en enda hel gång. Dela ${X} i ${Y} lika stora delar i stället.` });
      return { ...L, rader: [L.rader[0], ...skjut(L.rader.slice(1))] };
    }

    /* Hela tal med enheter: enheterna visar vad svaret betyder. Kontrollen är en multiplikation, antalet grupper · antalet i varje. */
    function hela() {
      const [t] = a, [c] = b, q = t / c, k = u.sak || KULOR, del = u.metod === 'delning', iVarje = `${k.p} varje ${k.g}`;
      steg.push({ id: 'z', v: q, ser: ['ut', 'uc'], fraga: historia({ ...u, sak: k }), tips: del ? `Lägg ut en ${k.p} varje ${k.g}, om och om igen, tills de är slut.` : `Ta ${c} ${k.s} åt gången. Hur många gånger går det?`,
        visa: del ? `Delningsdivision: ${t} ${k.s} fördelas lika ${k.p} ${c} ${k.gg}. Det blir ${q} ${iVarje}.` : `Innehållsdivision: ta ${c} ${k.s} åt gången. Det går ${q} gånger, så det blir ${q} ${k.gg}.`, fel: v => v === t - c ? `Du ska dela med ${c}, inte ta bort ${c}.` : v === t * c ? `Du ska dela med ${c}, inte multiplicera.` : `${c} · ${v} är ${c * v}, inte ${t}.` });
      rader.push({ lik: 0, bitar: [stor(0, [ord(0, k.s, fast(t, 'ut'))], [ord(0, del ? k.gg : k.s, fast(c, 'uc'))]), tecken(0, '='), ord(0, del ? iVarje : k.gg, ruta('z'))] });
      if (!u.valj) {
        const x = { ...blank(q, 'uq'), hop: true }, y = fast(c, 'ux');
        steg.push({ id: 'k', v: t, ser: ['ux', 'uq'], fraga: `Kontrollera: ${del ? c : q} ${k.gg} med ${del ? q : c} ${k.s} ${k.p} varje. Hur många ${k.s} är det?`, tips: `Räkna ${del ? c : q} · ${del ? q : c}.`, visa: `Kontroll: ${del ? c : q} ${k.gg} med ${del ? q : c} ${k.p} varje är ${del ? c : q} · ${del ? q : c} = ${t} ${k.s}.`, fel: () => `Räkna ${del ? c : q} · ${del ? q : c}. Det ska bli lika många ${k.s} som från början.` });
        rader.push({ bitar: [{ typ: 'tal', fran: 1, t: del ? [y, '·', x] : [x, '·', y] }, tecken(1, '='), ord(1, k.s, ruta('k'))] });
      }
      return klar({ z: q });
    }

    /* 3/4 av 20: först en fjärdedel, sedan tre. Delens värde har samma färg på båda raderna. */
    function andel() {
      const [, t, n] = a, h = b[0], q = h / n;
      rader.push({ bitar: [term(a, 'a'), tecken(0, '·'), term(b, 'b')] });
      steg.push({ id: 'e', v: q, ser: ['an', 'bh'], fraga: `${T(a)} · ${h} är ${T(a)} av ${h}. Börja med ${S(1, n)} av ${h}. Hur mycket är det?`, tips: `Dela ${h} i ${n} lika stora delar: ${S(h, n)}.`, visa: `${S(1, n)} av ${h} är ${S(h, n)} = ${q}.`, fel: v => v === h * t / n ? `Det är hela svaret. Vad är bara ${S(1, n)} av ${h}?` : v === h - n ? `Du ska dela ${h} i ${n} lika stora delar, inte ta bort ${n}.` : `${n} · ${v} är ${n * v}, inte ${h}.` });
      const e = { ...ruta('e'), hop: true };
      rader.push({ bitar: [brak(0, fast(1), fast(n)), ord(0, `av ${h}`), tecken(0, '='), { typ: 'tal', fran: 0, t: [e] }] });
      steg.push({ id: 'z', v: q * t, ser: ['ut', 'uq'], fraga: `Hur mycket är då ${T(a)} av ${h}?`, tips: `Du ska ha ${t} sådana delar: ${t} · ${q}.`, visa: `${T(a)} är ${t} sådana delar: ${t} · ${q} = ${q * t}.`, fel: v => v === t + q ? `Du har räknat ${t} + ${q}. Det ska vara ${t} · ${q}.` : `Räkna ${t} · ${q}.` });
      rader.push({ bitar: [brak(1, fast(t), fast(n)), ord(1, `av ${h}`), tecken(1, '='), { typ: 'tal', fran: 1, t: [fast(t, 'ut'), '·', { ...blank(q, 'uq'), hop: true }] }, tecken(1, '='), { typ: 'tal', fran: 1, t: [ruta('z')] }] });
      return klar({ q, z: q * t });
    }

    /* Förkorta korsvis innan multiplikationen. Talen stryks parvis med samma färg. */
    function forkortaForst() {
      const X = { at: A[0], an: A[1], bt: C[0], bn: C[1] }, tal = { at: fast(A[0], 'at'), an: fast(A[1], 'an'), bt: fast(C[0], 'bt'), bn: fast(C[1], 'bn') }, rad = { bitar: [brak(0, tal.at, tal.an), tecken(0, '·'), brak(0, tal.bt, tal.bn)] };
      rader.push(rad); let nr = 0;
      [['at', 'bn'], ['bt', 'an']].forEach(([p, q]) => {
        const x = X[p], y = X[q], g = sgd(x, y); if (g === 1) return;
        const j = nr++, d = val.delare?.[j] || g, id = 'd' + j;
        steg.push({ id, v: d, val: 'delare', nr: j, ser: [p, q], ok: v => v > 1 && x % v === 0 && y % v === 0, fraga: `${j ? 'Titta på det andra paret' : 'Förkorta innan du multiplicerar'}. Vilket tal går både ${x} och ${y} att dela med?`, tips: g % 2 === 0 ? 'Båda talen är jämna.' : g % 5 === 0 ? 'Båda talen slutar på 0 eller 5.' : `Pröva ${g % 3 ? '7' : '3'}:ans tabell.`, visa: `Både ${x} och ${y} går att dela med ${g}.`, efter: () => '', fel: v => v < 2 ? 'Då ändras inget. Välj ett tal som är större än 1.' : `${[x, y].filter(w => w % v).join(' och ')} går inte att dela jämnt med ${v}.` });
        rad.bitar.push({ typ: 'not', fran: steg.length - 1, par: true, text: j ? 'och' : 'Förkorta med', t: [ruta(id)] });
        [[p, x], [q, y]].forEach(([k, v0]) => {
          steg.push({ id: k + 'ny', v: v0 / d, kort: true, ser: [k, id], fraga: `Stryk ${v0} och skriv det nya talet. Vad är ${S(v0, d)}?`, tips: `${d} · ? = ${v0}`, visa: `Stryk ${v0} och skriv ${S(v0, d)} = ${v0 / d}.`, fel: v => `${d} · ${v} är ${d * v}, inte ${v0}.` });
          Object.assign(tal[k], { stryk: steg.length - 1, ny: ruta(k + 'ny'), par: j }); X[k] = v0 / d;
        });
      });
      return multiplicera([X.at, X.an], [X.bt, X.bn], null, true);
    }

    /* Heltal delat med stambråk: hur många ryms det i en hel, och i alla? */
    function ryms() {
      const h = a[0], n = b[2], B1 = S(1, n);
      steg.push({ id: 'e', v: n, ser: ['bt', 'bn'], fraga: `Hur många ${B1} går det på 1 hel?`, tips: `Tänk dig en hel som delas i ${delar(n)}.`, visa: `Det går ${n} stycken ${B1} på 1 hel.`, fel: v => v === h * n ? `Det är antalet på ${h} hela. Hur många går det på bara 1 hel?` : `En hel är ${S(n, n)}.` });
      rader.push({ bitar: [ord(0, '1 hel är'), { typ: 'tal', fran: 0, t: [{ ...ruta('e'), hop: true }] }, ord(0, delar(n))] });
      steg.push({ id: 'z', v: h * n, ser: ['ah', 'uq'], fraga: `Hur många ${B1} går det då på ${h} hela?`, tips: `Varje hel ger ${n} bitar. ${h} hela ger ${h} · ${n}.`, visa: `${n} bitar på varje hel ger ${h} · ${n} = ${h * n} bitar.`, fel: v => v === h + n ? `Varje hel ger ${n} bitar. Räkna ${h} · ${n}, inte ${h} + ${n}.` : `Räkna ${h} · ${n}.` });
      rader.push({ lik: 1, bitar: [{ typ: 'tal', fran: 1, t: [fast(h, 'uh'), '·', { ...blank(n, 'uq'), hop: true }] }, tecken(1, '='), { typ: 'tal', fran: 1, t: [ruta('z')] }] });
      return klar({ z: h * n });
    }

    /* Heltal delat med bråk som går jämnt upp: räkna i samma delar och gör grupper */
    function grupper() {
      const h = a[0], [, t, n] = b, x = h * n;
      steg.push({ id: 'e', v: x, ser: ['ah', 'bn'], fraga: `Räkna i ${delar(n)}. Hur många ${delar(n)} är ${h} hela?`, tips: `En hel är ${n} ${delar(n)}.`, visa: `${h} hela är ${h} · ${n} = ${x} ${delar(n)}.`, fel: v => v === n ? `Det är bara 1 hel. Du har ${h}.` : `Varje hel är ${n} ${delar(n)}. Räkna ${h} · ${n}.` });
      steg.push({ id: 'z', v: x / t, ser: ['e', 'ut'], fraga: `Hur många grupper med ${t} ${delar(n)} blir det?`, tips: `Dela ${x} ${delar(n)} i grupper med ${t} i varje.`, visa: `${x} ${delar(n)} i grupper med ${t} i varje blir ${S(x, t)} = ${x / t} grupper.`, fel: v => v === x * t ? `Du ska dela med ${t}, inte multiplicera.` : `${v} grupper med ${t} i varje är ${v * t} ${delar(n)}, inte ${x}.` });
      rader.push({ lik: 0, bitar: [stor(0, [ord(0, delar(n), ruta('e'))], [ord(0, delar(n), fast(t, 'ut'))]), tecken(1, '='), { typ: 'tal', fran: 1, t: [ruta('z')] }] });
      return klar({ x, z: x / t });
    }

    /* Täljaren går att dela: nämnaren är en enhet, som kronor eller meter */
    const delaTaljaren = (x, y, c, serT, lik) => {
      const f = steg.length, q = x / c, enhet = delar(y);
      steg.push({ id: 'z', v: q, ser: serT, fraga: `${x} ${enhet} ska delas i ${c} lika stora högar. Hur många ${enhet} blir det i varje?`, tips: `Tänk på ${enhet} som en sak du delar upp: ${S(x, c)}.`, visa: `${x} ${enhet} i ${c} lika stora högar ger ${q} ${del(q, y)} i varje.`, fel: v => v === x - c ? `Du ska dela med ${c}, inte ta bort ${c}.` : v === x * c ? `Du ska dela med ${c}, inte multiplicera.` : `${c} · ${v} är ${c * v}, inte ${x}.` });
      steg.push({ id: 'm', v: y, ser: ['an'], fraga: `Delarna är fortfarande ${enhet}. Vad är nämnaren?`, tips: `Högarna blev mindre, men varje del är lika stor som förut.`, visa: `Det är fortfarande ${enhet}, så nämnaren är ${y}.`, fel: v => y % c === 0 && v === y / c ? `Bara täljaren delas. Delarna är fortfarande ${enhet}.` : `Delarna är fortfarande ${enhet}.` });
      const rad = { lik, bitar: [stor(f, [ord(f, enhet, fast(x, 'ux'))], [{ typ: 'tal', fran: f, t: [fast(c, 'uc')] }]), tecken(f, '='), brak(f, ruta('z'), ruta('m'))] };
      rader.push(rad); return rad;
    };
    function enhet() {
      const rad = delaTaljaren(A[0], A[1], b[0], ['ux', 'uc'], 0);
      slut(A[0] / b[0], A[1], rad, ['z', 'm']); return klar({ x: A[0], y: A[1], z: A[0] / b[0] });
    }

    /* Täljaren går inte att dela: förläng bara det bråket. Genvägen är att förlänga med talet man delar med. */
    function forlang() {
      const [t, n] = A, c = b[0], k = val.k || c, x = t * k, y = n * k;
      steg.push({ id: 'k', v: k, val: 'k', ser: ['at', 'bh'], ok: v => v > 1 && v <= 20 && t * v % c === 0, fraga: `${t} går inte att dela jämnt med ${c}. Vad kan du förlänga ${S(t, n)} med så att täljaren går att dela?`, tips: `Genväg: talet du delar med, ${c}, fungerar alltid.`, visa: `${t} går inte att dela jämnt med ${c}. Förläng ${S(t, n)} med ${c}, så går det alltid. Andra tal kan också fungera, men ${c} är ett smart val.`, efter: v => v === c ? 'Smart val! ' : `Det går bra! ${t} · ${v} = ${t * v} går att dela med ${c}. ${v > c ? `Smartast är ${c}, för då blir talen mindre. ` : ''}`, fel: v => v < 2 ? 'Då ändras inget. Välj ett tal som är större än 1.' : v > 20 ? 'Det finns ett mycket mindre tal som fungerar.' : `Då blir täljaren ${t * v}, och den går inte att dela jämnt med ${c}.` });
      // Talet eleven väljer skrivs direkt vid täljaren och nämnaren, så att det syns vad förlängningen gör. Uträkningen kommer på nästa rad.
      rader.push({ lik: 0, bitar: [stor(0, [brak(0, [fast(t, 'kt'), '·', ruta('k')], [fast(n, 'kn'), '·', { ...ruta('k'), id: 'kb' }])], [{ typ: 'tal', fran: 0, t: [fast(c, 'kc')] }])] });
      [['x', t, x, 'täljaren', ['kt', 'k']], ['y', n, y, 'nämnaren', ['kn', 'kb']]].forEach(([id, v0, v, vad, sr]) => steg.push({ id, v, kort: id === 'x', ser: sr, fraga: `Vad blir ${vad}? Räkna ${v0} · ${k}.`, tips: `Både täljaren och nämnaren multipliceras med ${k}.`, visa: id === 'x' ? `${v0} · ${k} = ${v}.` : `${v0} · ${k} = ${v}, så ${S(t, n)} = ${S(x, y)}.`, fel: w => w === v0 ? `${vad === 'täljaren' ? 'Täljaren' : 'Nämnaren'} ska också multipliceras med ${k}.` : `${v0} · ${k} är inte ${w}.` }));
      const rad = { lik: 1, bitar: [stor(1, [brak(1, ruta('x'), ruta('y'))], [{ typ: 'tal', fran: 1, t: [fast(c, 'uc')] }])] }; rader.push(rad);
      const f = steg.length, q = x / c;
      steg.push({ id: 'z', v: q, ser: ['x', 'uc'], fraga: `Nu går det. Dela täljaren: ${S(x, c)}.`, tips: `${c} · ? = ${x}`, visa: `Dela täljaren: ${S(x, c)} = ${q}.`, fel: v => `${c} · ${v} är ${c * v}, inte ${x}.` });
      steg.push({ id: 'm', v: y, kort: true, ser: ['y'], fraga: 'Och nämnaren?', tips: 'Varje del är lika stor som förut.', visa: `Delarna är lika stora som förut, så nämnaren är ${y}.`, fel: v => v === n ? `Du har förlängt, så nämnaren är inte längre ${n}.` : 'Bara täljaren delas. Nämnaren är kvar.' });
      rad.bitar.push(tecken(f, '='), brak(f, ruta('z'), ruta('m')));
      slut(q, y, rad, ['z', 'm']); return klar({ x, y, z: q });
    }

    /* Vägen som alltid fungerar. val.varfor tar med raderna som visar varför man får göra så. */
    function invertera() {
      const [t, n] = A, [t2, n2] = C;
      if (a[0] || b[0]) skrivOm((f, x, y) => [stor(f, [x], [y])]);
      const rena = (f, p, q, x) => [brak(f, fast(t, x + 1), fast(n, x + 2)), tecken(f, '·'), brak(f, fast(p, x + 3), fast(q, x + 4))];
      if (val.varfor) {
        const f = steg.length;
        steg.push({ id: 'w1', v: 0, ser: [], fraga: '', tips: '', visa: `Multiplicera täljaren och nämnaren med samma tal, ${S(n2, t2)}. Då ändras inte värdet.`, fel: () => '' });
        rader.push({ lik: f + 1, bitar: [stor(f + 1, rena(f + 1, n2, t2, 'w'), [brak(f + 1, fast(t2), fast(n2)), tecken(f + 1, '·'), brak(f + 1, fast(n2), fast(t2))])] });
        steg.push({ id: 'w2', v: 0, ser: [], fraga: '', tips: '', visa: `${S(t2, n2)} · ${S(n2, t2)} = 1, så nämnaren blir 1. Det var därför vi valde just ${S(n2, t2)}.`, fel: () => '' });
        rader.push({ lik: f + 2, bitar: [stor(f + 2, rena(f + 2, n2, t2, 'v'), [{ typ: 'tal', fran: f + 2, t: [fast(1)] }])] });
      }
      const f = steg.length, br = b[0] ? ['o2t', 'o2n'] : a[0] ? ['o2t', 'o2n'] : ['bt', 'bn'];
      steg.push({ id: 'i1', v: n2, kort: true, ser: br, fraga: `Lyft ned täljaren ${S(t, n)} och multiplicera med ${S(t2, n2)} inverterat. Vad blir den nya täljaren?`, tips: `Invertera betyder att täljaren och nämnaren byter plats.`, visa: `Lyft ned ${S(t, n)} och multiplicera med det inverterade bråket. Nämnaren ${n2} blir täljare.`, fel: v => v === t2 ? `Då har du inte vänt på ${S(t2, n2)}. Täljaren och nämnaren ska byta plats.` : `Det är ${S(t2, n2)} som ska inverteras.` });
      steg.push({ id: 'i2', v: t2, ser: br, fraga: 'Och den nya nämnaren?', tips: `Det som var täljare i ${S(t2, n2)} blir nämnare.`, visa: `${S(t2, n2)} inverterat är ${S(n2, t2)}. Multiplicera ${S(t, n)} med det.`, fel: v => v === n2 ? `${n2} är redan täljare. Vad stod i täljaren i ${S(t2, n2)}?` : `Det är ${S(t2, n2)} som ska inverteras.` });
      const rad = { lik: f, bitar: [brak(f, fast(t, 'lt'), fast(n, 'ln')), tecken(f, '·'), brak(f, ruta('i1'), ruta('i2'))] }; rader.push(rad);
      return multiplicera(A, [n2, t2], rad, true);
    }

    if (u.sort !== 'as') return annat();
    rader.push({ bitar: [term(a, 'a'), tecken(0, TK[s]), term(b, 'b')] });

    let ser = skrivOm();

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
        steg.push({ id, v: k, kort: true, ser: [sr[1], 'N'], fraga: `Förläng ${S(t, n)} så att nämnaren blir ${N}. Vad ska du multiplicera med?`, tips: `${n} · ? = ${N}`, visa: `${n} · ${k} = ${N}. Täljaren ska multipliceras med samma tal.`, fel: v => v === N - n ? `Du ska multiplicera, inte addera. ${n} · ? = ${N}` : `${n} · ${v} är ${n * v}, inte ${N}.` });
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
    steg.push({ id: 'm', v: N, kort: true, ser: [ser.a[1], ser.c[1]], fraga: 'Och nämnaren?', tips: `Du räknar med ${delar(N) === 'delar' ? 'lika stora delar' : delar(N)} hela tiden. Har delarna ändrat storlek?`, visa: `Delarna är lika stora som förut, så nämnaren är ${N}.`, fel: v => v === 2 * N ? `Nämnarna läggs inte ihop. Delarna är fortfarande ${delar(N) === 'delar' ? `lika stora, så nämnaren är densamma` : delar(N)}.` : v === 0 ? 'Nämnarna subtraheras inte. Nämnaren säger hur stora delarna är.' : 'Nämnaren säger hur stora delarna är. Delarna är lika stora som förut.' });
    const zi = steg.length - 2;
    rad.bitar.push(tecken(zi, '='), brak(zi, ruta('z'), ruta('m')));

    slut(z, N, rad, ['z', 'm']);
    return { steg, rader, N, x, y, z };
  }

  /* Rättar det eleven skrivit på egen hand. s: { t1, n1, t2, n2, h, t, n } med tal, eller null för en tom ruta.
     Mellanledet behöver inte vara ifyllt. mild: eleven är på rätt väg, så uppgiften räknas fortfarande som felfri. */
  function ratta(u, s) {
    const nej = (text, fel, mild = false) => ({ ratt: false, text, fel, mild }), { A, C } = u, tk = TK[u.s];
    if (s.h === null && s.t === null && s.n === null) return nej('Skriv ditt svar efter det sista likhetstecknet.', [], true);
    if (u.sort !== 'as') return rattaAnnat(u, s, nej);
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
  /* Svaret i multiplikation och division, med de vanligaste felen */
  function rattaAnnat(u, s, nej) {
    const { A: [t1, n1], C: [t2, n2] } = u, div = u.sort === 'div', ar = (p, q) => B.lika(t, n, p, q), g0 = s.t ? sgd(s.t, s.n || 1) : 1;
    if (u.n > 1 && (s.t === null) !== (s.n === null)) return nej(s.t === null ? 'Täljaren saknas i svaret.' : 'Nämnaren saknas i svaret.', [s.t === null ? 't' : 'n'], true);
    if (s.n === 0) return nej('Nämnaren kan inte vara 0.', ['n']);
    const n = s.n ?? 1, t = (s.h || 0) * n + (s.t || 0);
    if (ar(u.t, u.n)) {
      if (s.t && g0 > 1) return nej(`Värdet stämmer. Nu kan du förkorta: vilket tal går både ${s.t} och ${n} att dela med?`, ['t', 'n'], true);
      if (s.h && s.t >= n) return nej(`Värdet stämmer, men ${S(s.t, n)} är mer än en hel. Flytta över till de hela.`, ['h', 't'], true);
      return { ratt: true, fel: [], text: !s.h && t > n && n > 1 ? `I blandad form är det ${svar(u)}.` : '' };
    }
    const f = u.n === 1 ? ['h'] : ['t', 'n'];
    if (div) {
      if (u.metod === 'ryms' && ar(n2, 1)) return nej(`Så många går det på 1 hel. Du har ${u.a[0]} hela.`, f);
      if (u.metod === 'grupper' && ar(t1 * n2, 1)) return nej(`Så många ${delar(n2)} är det. Hur många grupper med ${t2} blir det?`, f);
      if (ar(u.n, u.t)) return nej('Du har inverterat fel bråk. Det är bråket i divisionens nämnare som ska vändas.', f);
      if (ar(t1 * t2, n1 * n2)) return nej(u.metod === 'invertera' ? 'Du har multiplicerat utan att invertera. Vänd på bråket i divisionens nämnare först.' : 'Du har multiplicerat i stället för att dela.', f);
      if (n2 === 1 && s.t !== null && n === n1 / t2) return nej('Bara täljaren delas. Nämnaren säger hur stora delarna är.', ['n']);
      if (n2 === 1 && u.sak) return nej(`${t2} · ${t} är ${t2 * t}, inte ${t1}.`, f);
      return nej({ ryms: `Tänk så här: hur många ${S(1, n2)} går det på 1 hel?`, grupper: `Räkna i ${delar(n2)}. Hur många är ${u.a[0]} hela?`, enhet: `Tänk på ${delar(n1)} som en sak du delar upp: ${t1} ${delar(n1)} i ${t2} högar.`, forlang: `Förläng ${S(t1, n1)} så att täljaren går att dela med ${t2}.`, invertera: 'Det stämmer inte. Skriv multiplikationen med det inverterade bråket, så ser du var det blir fel.' }[u.metod], f);
    }
    if (u.metod === 'helhet') return nej(ar(u.b[0] / n1, 1) ? `Det är ${S(1, n1)} av ${u.b[0]}. Du ska ha ${S(t1, n1)}.` : `Börja med ${S(1, n1)} av ${u.b[0]}.`, f);
    if (u.metod === 'antal' && s.t === t1 * t2 && s.n === t1 * n2) return nej(`Du har förlängt ${S(t2, n2)}. Bara täljaren ska multipliceras med ${t1}, för ${t1} = ${S(t1, 1)}.`, ['n']);
    if (n1 === n2 && s.t === t1 * t2 && s.n === n1) return nej('Nämnarna ska också multipliceras. Det är bara i addition och subtraktion som de är kvar.', ['n']);
    if (ar(t1 * n2 + t2 * n1, n1 * n2) || !s.h && s.t === t1 + t2 && s.n === n1 + n2) return nej('Du har adderat. Det här är en multiplikation.', f);
    return nej('Räkna täljare gånger täljare och nämnare gånger nämnare.', f);
  }
  return { uppgift, gang, dela, situation, historia, delar, uttryck, losning, ratta, svar, S, T, sgd, mgn, TK };
})();
if (typeof module !== 'undefined') module.exports = Rakna;
