/* Uppställningarna: räknar ut alla rutor och alla steg i en uppgift. Vet inget om sidan.

   En uppgift är ett rutnät: { kol, rader, fast, streck, steg, svar, minne, facit, kontroll }
   fast:  det som står där från början, { r, c, t } (rad, kolumn, text)
   steg:  det eleven gör, i ordning. Antingen en siffra i en ruta { r, c, v, fraga, tips, visa, fel }
          eller ett val { val: [text, text], v: 0 eller 1, ... }. fel(v) förklarar vad som kan ha hänt.
          stryk = rutor som stryks över, ny = text som dyker upp (den lilla tian vid växling).
   ser = det som räknas i steget och ringas in, en eller flera ringar från ringa().
   svar och minne: rutorna som är öppna när eleven räknar på egen hand. Minnesrutorna rättas aldrig.
   Platserna räknas från höger: 0 är entalen, 1 är tiotalen. */
const Uppstallning = (() => {
  const PLATS = ['ental', 'tiotal', 'hundratal', 'tusental', 'tiotusental', 'hundratusental'];
  const stor = t => t[0].toUpperCase() + t.slice(1);
  const siffror = n => [...String(n)].reverse().map(Number);
  const skriv = (n, r, C) => siffror(n).map((t, p) => ({ r, c: C(p), t }));
  // En ring runt rutorna från (r, c) till (r2, c2)
  const ringa = (r, c, r2 = r, c2 = c) => ({ r, c, r2, c2 });
  const ruta = (r, c, extra) => ({ r, c, ...extra });

  // Två siffror som blir tio tillsammans, om det finns några
  const tiokompisar = l => { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (l[i] + l[j] === 10) return [l[i], l[j]]; };

  /* Adderar talen kolumn för kolumn. talen är en lista med siffror per tal. Med tre tal kan minnessiffran bli 2. Används både i addition och sist i multiplikation. */
  function addera(talen, C, rMinne, rSvar, steg) {
    const w = Math.max(...talen.map(t => t.length)); let m = 0, minnen = 0;
    for (let p = 0; p < w; p++) {
      const termer = talen.map(t => t[p]).filter(t => t !== undefined), fore = m;
      const summa = termer.reduce((a, b) => a + b, 0) + m, d = summa % 10, n = Math.floor(summa / 10);
      const tal = [...termer, ...(m ? [m] : [])].join(' + '), tio = termer.length > 2 && tiokompisar([...termer, m]), ensam = termer.length === 1 && !m;
      const ser = [ringa(rMinne + (m ? 0 : 1), C(p), rMinne + talen.length)];
      steg.push(ruta(rSvar, C(p), {
        v: d, ser, fraga: ensam ? `${stor(PLATS[p])}en: där står bara ${tal}. Vad skriver du under strecket?` : `${stor(PLATS[p])}en: ${tal}. Vilken siffra skriver du under strecket?`,
        tips: ensam ? 'Finns det inget att addera blir siffran likadan.' : tio ? `Börja med ${tio.join(' + ')}, det blir 10. ${tal} = ${summa}.` : `${tal} = ${summa}. ${n ? 'Bara den sista siffran får plats under strecket.' : ''}`,
        visa: ensam ? `${stor(PLATS[p])}en: ${tal} flyttas ner.` : `${stor(PLATS[p])}en: ${tal} = ${summa}. Skriv ${d} under strecket.`,
        fel: v => fore && v === (summa - fore) % 10 ? 'Kom ihåg att räkna med minnessiffran.'
          : n && v === n ? 'Summan har två siffror. Den sista ska stå här, den första är minnessiffra.' : `Inte riktigt. Räkna ${tal} en gång till.`
      }));
      m = n;
      if (!n) continue;
      if (p + 1 < w) { minnen++; steg.push(ruta(rMinne, C(p + 1), { minne: true, v: n, ser, fraga: `Vilken minnessiffra skriver du över ${PLATS[p + 1]}en?`, tips: `${tal} = ${summa}. Den första siffran är minnessiffran.`, visa: `Skriv ${n} som minnessiffra över ${PLATS[p + 1]}en.`, fel: () => `Summan var ${summa}. Vilken siffra har du inte skrivit än?` })); }
      else steg.push(ruta(rSvar, C(p + 1), { v: n, ser, fraga: `Summan var ${summa}. Vad skriver du längst till vänster?`, tips: 'Det finns inget mer att addera, så siffran ska in i svaret.', visa: `Inget mer att addera. Skriv ${n} längst till vänster.`, fel: () => `Summan var ${summa}. Vilken siffra har du inte skrivit än?` }));
    }
    return minnen;
  }

  // Två eller tre termer
  function add(...tal) {
    const w = Math.max(...tal.map(t => siffror(t).length)), n = tal.length, C = p => w - p, steg = [], summa = tal.reduce((a, b) => a + b);
    const antal = addera(tal.map(siffror), C, 0, n + 1, steg);
    return { sort: 'add', tal, kol: w + 1, rader: n + 2, steg, antal, facit: summa, kontroll: `${[summa, ...tal.slice(1).reverse()].join(' − ')} = ${tal[0]}`,
      fast: [...tal.flatMap((t, i) => skriv(t, i + 1, C)), { r: n, c: 0, t: '+' }], streck: [{ r: n + 1, c: 0, antal: w + 1 }],
      minne: rad(0, 1, w - 1, C), svar: rad(n + 1, 0, w, C) };
  }
  // Rutorna på en rad, från plats till plats
  const rad = (r, fran, till, C) => Array.from({ length: till - fran + 1 }, (_, i) => ({ r, c: C(fran + i) }));

  function sub(a, b, { fraga = true } = {}) {
    const O = siffror(a), T = [...O], B = siffror(b), w = O.length, C = p => w - p, steg = [], langd = siffror(a - b).length;
    let antal = 0, overNoll = false;
    for (let p = 0; p < langd; p++) {
      const har = B[p] !== undefined, bort = B[p] || 0, lanat = T[p] < O[p], vaxla = T[p] < bort, P = PLATS[p], kvar = T[p];
      const ser = [ringa(lanat ? 1 : 2, C(p), 3)];
      if (har && fraga) steg.push({ val: ['Det räcker', 'Växla'], v: +vaxla, c: C(p), ser, fraga: `${stor(P)}en: ${kvar} − ${bort}. Räcker det eller behöver du växla?`,
        tips: `Du har ${kvar} ${P} och ska ta bort ${bort}.`, visa: vaxla ? `${stor(P)}en: ${kvar} − ${bort}. Det räcker inte, så vi växlar.` : `${stor(P)}en: ${kvar} − ${bort}. Det räcker.`,
        fel: () => vaxla ? `Du har bara ${kvar} ${P} och ska ta bort ${bort}. Det räcker inte.` : `Du har ${kvar} ${P} och ska ta bort ${bort}. Det räcker utan att växla.` });
      if (vaxla) {
        antal++;
        let q = p + 1; while (!T[q]) q++;
        if (q > p + 1) overNoll = true;
        for (let k = q; k > p; k--) {
          const forst = k === q, fore = forst ? T[k] : 10; T[k] = fore - 1;
          steg.push(ruta(1, C(k), { v: T[k], stryk: [[2, C(k)], ...(forst ? [] : [[0, C(k)]])], ny: { r: 0, c: C(k - 1), t: 10 }, ser: [ringa(forst ? 2 : 0, C(k))],
            fraga: forst ? `${k > p + 1 ? `Det finns inga ${PLATS[k - 1]} att växla. Gå till ${PLATS[k]}en. ` : ''}Växla ett ${PLATS[k]}. Hur många ${PLATS[k]} blir kvar?` : `Nu finns det 10 ${PLATS[k]}. Växla ett av dem. Hur många ${PLATS[k]} blir kvar?`,
            tips: `Du hade ${fore} ${PLATS[k]} och tar bort ett.`, visa: `Växla ett ${PLATS[k]}. ${T[k]} blir kvar, och du får 10 ${PLATS[k - 1]}.`,
            fel: v => v === fore ? 'Du har växlat bort ett. Hur många är kvar då?' : `Du hade ${fore} ${PLATS[k]} och växlar bort ett.` }));
        }
        T[p] += 10;
      }
      const t = T[p], d = t - bort;
      steg.push(ruta(4, C(p), { v: d, ser: vaxla ? [ringa(0, C(p), 3)] : ser,
        fraga: !har ? `${stor(P)}en: ${t === 1 ? 'det är 1 kvar' : `det är ${t} kvar`} och inget ska bort. Vad skriver du?` : vaxla ? `Nu har du ${t} ${P}. Vad är ${t} − ${bort}?` : `${stor(P)}en: vad är ${t} − ${bort}?`,
        tips: har ? `Räkna från ${bort} upp till ${t}.` : 'Tar du inte bort något blir siffran likadan.',
        visa: har ? `${t} − ${bort} = ${d}. Skriv ${d} under strecket.` : `Inget ska bort från ${P}en. ${t} flyttas ner.`,
        fel: v => har && O[p] < bort && v === bort - O[p] ? `Du räknade ${bort} − ${O[p]}, men det är ${bort} som ska tas bort. Växla först.`
          : lanat && v === t + 1 - bort ? `Du har växlat bort ett ${P}, så det är ett färre kvar.` : `Inte riktigt. Räkna ${t} − ${bort} en gång till.` }));
    }
    return { sort: 'sub', tal: [a, b], kol: w + 1, rader: 5, steg, antal, overNoll, facit: a - b, kontroll: `${a - b} + ${b} = ${a}`,
      fast: [...skriv(a, 2, C), ...skriv(b, 3, C), { r: 3, c: 0, t: '−' }], streck: [{ r: 4, c: 0, antal: w + 1 }],
      minne: rad(1, 0, w - 1, C), svar: rad(4, 0, w - 1, C) };
  }

  /* En rad i multiplikationen: talet A gånger en siffra f. skift = 1 när f är tiotal.
     Minnessiffrorna skrivs under varandra till höger om uppställningen, i kolumn cMinne, och stryks när de har adderats. */
  function ganger(A, f, skift, C, cMinne, rSvar, steg) {
    let anvand = null;       // minnessiffran som väntar på att adderas
    let m = 0;
    A.forEach((x, i) => {
      const fore = m, prod = f * x + m, d = prod % 10, n = Math.floor(prod / 10), tal = `${f} · ${x}${m ? ` + ${m}` : ''}`, sist = i === A.length - 1;
      const ser = [ringa(0, C(i)), ringa(1, C(skift)), ...(anvand ? [ringa(...anvand)] : [])];
      steg.push(ruta(rSvar, C(i + skift), { v: d, ser, stryk: anvand ? [anvand] : [], fraga: `${f} · ${x}${m ? `, plus ${m} i minne` : ''}. Vilken siffra skriver du under strecket?`,
        tips: `${tal} = ${prod}. ${n ? 'Bara den sista siffran får plats.' : ''}`, visa: `${tal} = ${prod}. Skriv ${d} under strecket${fore ? ' och stryk minnessiffran' : ''}.`,
        fel: v => fore && v === (prod - fore) % 10 ? 'Kom ihåg att lägga till minnessiffran.' : n && v === n ? 'Produkten har två siffror. Den sista ska stå här, den första är minnessiffra.'
          : v === (f + x + fore) % 10 ? `Här ska du multiplicera ${f} med ${x}, inte addera.` : `Inte riktigt. Räkna ${tal} en gång till.` }));
      m = n; anvand = null; if (!n) return;
      const plats = [steg.filter(s => s.minne).length, cMinne]; if (!sist) anvand = plats;
      const fel = () => `Det blev ${prod}. Vilken siffra har du inte skrivit än?`;
      steg.push(sist ? ruta(rSvar, C(i + 1 + skift), { v: n, ser, fraga: `Det blev ${prod}. Vad skriver du längst till vänster?`, tips: 'Det finns inget mer att multiplicera, så siffran ska in i svaret.', visa: `Inget mer att multiplicera. Skriv ${n} längst till vänster.`, fel })
        : ruta(...plats, { minne: true, v: n, ser, fraga: 'Vilken minnessiffra skriver du till höger?', tips: `Det blev ${prod}. Den första siffran är minnessiffran.`, visa: `Skriv ${n} som minnessiffra till höger.`, fel }));
    });
  }
  const hoger = (antal, c) => Array.from({ length: antal }, (_, r) => ({ r, c }));
  function mul(a, b) {
    const A = siffror(a), B = siffror(b), l = A.length, steg = [], bas = { sort: 'mul', tal: [a, b], steg, facit: a * b };
    if (B.length === 1) {
      const C = p => l - p; ganger(A, b, 0, C, l + 2, 2, steg);
      return { ...bas, kol: l + 3, rader: 3, fast: [...skriv(a, 0, C), { r: 1, c: C(0), t: b }, { r: 1, c: 0, t: '·' }], streck: [{ r: 2, c: 0, antal: l + 1 }], minne: hoger(l - 1, l + 2), svar: rad(2, 0, l, C) };
    }
    const w = l + 2, C = p => w - p, tio = B[1];
    ganger(A, B[0], 0, C, w + 2, 3, steg);
    steg.push(ruta(4, C(0), { v: 0, ser: [ringa(1, C(1))], fraga: `Nu är det ${tio} tiotal, alltså ${tio * 10}. Vilken siffra ska stå längst till höger?`,
      tips: `Allt som multipliceras med ${tio * 10} slutar på samma siffra.`, visa: `Nu är det ${tio} tiotal, alltså ${tio * 10}. Börja med en nolla längst till höger.`, fel: () => `Du multiplicerar med ${tio * 10}, inte med ${tio}. Vad slutar svaret på då?` }));
    ganger(A, tio, 1, C, w + 2, 4, steg);
    addera([siffror(a * B[0]), siffror(a * tio * 10)], C, 2, 5, steg);
    return { ...bas, kol: w + 3, rader: 6, fast: [...skriv(a, 0, C), ...skriv(b, 1, C), { r: 1, c: C(l), t: '·' }, { r: 4, c: 0, t: '+' }],
      streck: [{ r: 2, c: C(l), antal: l + 1 }, { r: 5, c: 0, antal: w + 1 }],
      minne: [...hoger(2 * (l - 1), w + 2), ...rad(2, 1, w - 1, C)], svar: [...rad(3, 0, l, C), ...rad(4, 0, l + 1, C), ...rad(5, 0, w - 1, C)] };
  }

  /* Kort division. Täljarens siffror står i kolumn 0, 2, 4 och resten hör till kolumnen före nästa siffra, där den visas snett ovanför. */
  function div(a, d, { fraga = true, medRest = false } = {}) {
    const D = [...String(a)].map(Number), l = D.length, K = 2 * l, steg = []; let rest = 0, plats = 0;
    const namnare = ringa(1, 0, 1, K - 2);
    D.forEach((x, i) => {
      const hela = rest * 10 + x, sist = i === l - 1, medForsta = i === 1 && !plats;
      const talet = { ...ringa(0, medForsta ? 0 : 2 * i - (rest ? 1 : 0), 0, 2 * i), hog: rest > 0 && !medForsta };
      if (!i && fraga) steg.push({ val: ['Ja', 'Nej, ta med nästa siffra'], v: +(hela < d), c: 0, ser: [talet, namnare], fraga: `Börja med första siffran. Går ${d} i ${x}?`, tips: `Är ${x} minst lika stort som ${d}?`,
        visa: hela < d ? `${d} går inte i ${x}. Ta med nästa siffra.` : `${d} går i ${x}.`, fel: () => hela < d ? `${x} är mindre än ${d}, så det går inte.` : `${x} är minst lika stort som ${d}, så det går.` });
      if (!i && hela < d) { rest = hela; return; }
      const q = Math.floor(hela / d), kvar = hela - q * d;
      steg.push({ r: 0, c: K + plats++, hog: true, v: q, ser: [talet, namnare], fraga: `Hur många gånger går ${d} i ${hela}?`, tips: q ? `Räkna ${d}-hopp: ${[1, 2, 3].map(n => n * d).join(', ')} … Hur långt kommer du utan att gå över ${hela}?` : `${hela} är mindre än ${d}. Hur många gånger får ${d} plats?`,
        visa: q ? `${d} går ${q} ${q === 1 ? 'gång' : 'gånger'} i ${hela}. Skriv ${q} i svaret.` : `${d} går inte i ${hela}. Skriv 0 i svaret.`,
        fel: v => v * d > hela ? `${v} · ${d} = ${v * d}. Det är mer än ${hela}.` : `${v} · ${d} = ${v * d}. Det får plats fler.` });
      if (kvar) steg.push(ruta(sist ? 2 : 0, sist ? K + 2 : 2 * i + 1, { minne: !sist, v: kvar, ser: [talet], fraga: `${q} · ${d} = ${q * d}. Hur mycket är kvar av ${hela}?`, tips: `Räkna ${hela} − ${q * d}.`,
        visa: `${hela} − ${q * d} = ${kvar}. ${sist ? 'Det är resten.' : `Skriv ${kvar} snett ovanför nästa siffra, till vänster.`}`, fel: () => `Räkna ${hela} − ${q * d} en gång till.` }));
      rest = kvar;
    });
    const q = Math.floor(a / d);
    return { sort: 'div', tal: [a, d], kol: K + Math.max(l, 3), rader: medRest ? 3 : 2, siffror: l, steg, facit: q, rest, medRest, nollor: String(q).slice(1).includes('0'), start2: D[0] < d,
      restPaVagen: steg.filter(s => s.minne).length, kontroll: `${q} · ${d}${rest ? ` + ${rest}` : ''} = ${a}`,
      fast: [...D.map((t, i) => ({ r: 0, c: 2 * i, t })), { r: 1, c: 0, t: d, bredd: K - 1 }, { r: 0, c: K - 1, t: '=', hog: true }, ...(medRest ? [{ r: 2, c: K, t: 'rest', bredd: 2, ord: true }] : [])],
      streck: [{ r: 1, c: 0, antal: K - 1 }],
      minne: D.slice(1).map((_, i) => ({ r: 0, c: 2 * i + 1 })), svar: [...D.map((_, i) => ({ r: 0, c: K + i, hog: true })), ...(medRest ? [{ r: 2, c: K + 2 }] : [])] };
  }

  /* Rättar det eleven skrivit på egen hand. skrivet('r,c') ger rutans text. Ger { ratt, fel: [rutor], text }. */
  function ratta(u, skrivet) {
    const nyckel = s => `${s.r},${s.c}`, stegen = new Map(u.steg.filter(s => !s.val).map(s => [nyckel(s), s]));
    if (u.sort === 'div') {
      const rutor = u.svar.filter(s => s.r === 0), text = rutor.map(s => skrivet(nyckel(s))).join('').replace(/^0+(?=\d)/, ''), facit = String(u.facit);
      if (text !== facit) {
        const i = [...facit].findIndex((t, n) => t !== text[n]), s = u.steg.filter(x => x.hog)[i];
        return { ratt: false, fel: rutor.filter(x => skrivet(nyckel(x))), text: !s ? 'Svaret har för många siffror.' : u.nollor && text === facit.replace(/(?!^)0/g, '') ? 'Har du glömt en nolla? När talet inte går ska det stå 0 i svaret.' : text[i] === undefined ? 'Svaret har för få siffror.' : `Titta på siffra ${i + 1} i svaret. ${s.fel(+text[i])}` };
      }
      const r = u.svar.find(s => s.r === 2);
      if (r && +(skrivet(nyckel(r)) || 0) !== u.rest) return { ratt: false, fel: [r], text: 'Resten stämmer inte. Hur mycket är kvar när du har delat klart?' };
      return { ratt: true, fel: [] };
    }
    // En tom ruta och en nolla längst till vänster är samma sak
    const fel = u.svar.filter(s => { const t = skrivet(nyckel(s)), f = stegen.get(nyckel(s)); return f ? t !== String(f.v) : t && t !== '0'; });
    if (!fel.length) return { ratt: true, fel };
    const f = fel[0], s = stegen.get(nyckel(f)), t = skrivet(nyckel(f));
    return { ratt: false, fel, text: !s ? 'Det har blivit en siffra för mycket.' : t ? s.fel(+t) : 'Det saknas en siffra i svaret.' };
  }
  /* Konturen runt en siffra och resten snett ovanför: en stor båge runt siffran och en mindre runt resten. Måtten är andelar av en ruta. */
  const KONTUR = 'M0.951 0.179A0.44 0.44 0 1 1 0.273 0.726L-0.133 0.050A0.33 0.33 0 0 1 0.376 -0.361Z';
  return { add, sub, mul, div, ratta, KONTUR };
})();
if (typeof module !== 'undefined') module.exports = Uppstallning;
