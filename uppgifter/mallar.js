/* Alla mål, delmål och mallar som uppgifterna slumpas ur. Hur en mall skrivs står överst i motor.js.
   Mål och delmål har samma id som i planering/start.js (a8-ekv, a8-ekv-1 ...), så att verktygen kan kopplas ihop.
   Bråk, decimaltal, negativa tal, procent och cirkeln bygger på generatorerna i Uppgiftsbanken. */
const Algebra = (() => {
  const mal = (id, ak, omrade, namn, gor, steg) => ({ id, ak, omrade, namn, steg: steg.map((s, i) => s && { id: `${id}-${i + 1}`, namn: s[0], gor: s[2] || gor, mallar: s[1] }).filter(Boolean) });   // null = delmål som behöver en figur, numret hoppas över
  const EKV = 'Lös ekvationen.', UTTRYCK = 'Skriv ett uttryck.', SKRIVEKV = 'Skriv en ekvation som passar texten.';
  const LAGGIHOP = 'Lägger ihop x-termer och tal', FORSTA = 'Multiplicerar bara den första termen i parentesen', TECKEN = 'Ändrar bara tecken på den första termen i parentesen';

  const lista = [
    /* ==================== ÅK 7 ==================== */
    mal('a7-prio', '7', 'Algebra', 'Använda prioriteringsreglerna', 'Beräkna.', [
      ['Multiplikation före addition', [
        { p: { a: '2..12', b: '2..9', c: '2..9' }, t: '{a} + {b} · {c}', s: '{a+b*c}', l: '{a} + {b*c} = {a+b*c}', f: [['{(a+b)*c}', 'Räknar från vänster till höger'], ['{a+b+c}', 'Adderar i stället för att multiplicera']] },
        { p: { b: '2..9', c: '2..9', a: 'b*c+1..b*c+30' }, t: '{a} − {b} · {c}', s: '{a-b*c}', l: '{a} − {b*c} = {a-b*c}', f: [['{(a-b)*c}', 'Räknar från vänster till höger'], ['{a-b-c}', 'Subtraherar i stället för att multiplicera']] }]],
      ['Parentes först', [
        { p: { a: '2..9', b: '2..9', c: '2..9' }, t: '({a} + {b}) · {c}', s: '{(a+b)*c}', l: '{a+b} · {c} = {(a+b)*c}', f: [['{a+b*c}', 'Räknar som om parentesen inte fanns'], ['{a*c+b}', 'Multiplicerar bara det första talet']] },
        { p: { b: '1..8', a: 'b+2..15', c: '2..9' }, t: '{c} · ({a} − {b})', s: '{c*(a-b)}', l: '{c} · {a-b} = {c*(a-b)}', f: [['{c*a-b}', 'Räknar som om parentesen inte fanns'], ['{c+a-b}', 'Adderar i stället för att multiplicera']] }]],
      ['Flera räknesätt och parentes', [
        { p: { b: '2..5', c: '1..6', d: '1..6', a: 'b*(c+d)+1..b*(c+d)+20' }, t: '{a} − {b} · ({c} + {d})', s: '{a-b*(c+d)}', l: '{a} − {b} · {c+d} = {a} − {b*(c+d)} = {a-b*(c+d)}', f: [['{(a-b)*(c+d)}', 'Subtraherar före multiplikationen'], ['{n(a-b*c+d)}', 'Räknar som om parentesen inte fanns']] },
        { p: { c: '2..6', q: '2..9', b: '1..9', a: '=b+c*q', d: '2..6', e: '2..6' }, t: '⟦{a} − {b}|{c}⟧ + {d} · {e}', s: '{q+d*e}', l: '⟦{a-b}|{c}⟧ + {d*e} = {q} + {d*e} = {q+d*e}', f: [['{(q+d)*e}', 'Adderar före multiplikationen'], ['{q+d+e}', 'Adderar i stället för att multiplicera']] }]]]),

    mal('a7-num', '7', 'Algebra', 'Teckna numeriska uttryck', 'Skriv ett numeriskt uttryck.', [
      ['Ett räknesätt', [
        { p: { b: '2..9', a: 'b+2..20' }, t: 'Differensen av {a} och {b}', s: '{a} − {b}', f: [['{a} + {b}', 'Blandar ihop differens och summa'], ['⟦{a}|{b}⟧', 'Blandar ihop differens och kvot'], ['{b} − {a}', 'Vänder på talen']] },
        { p: { a: '2..12', b: '2..12' }, v: 'a!=b', t: 'Produkten av {a} och {b}', s: '{a} · {b}', f: [['{a} + {b}', 'Blandar ihop produkt och summa'], ['⟦{a}|{b}⟧', 'Blandar ihop produkt och kvot']] },
        { p: { b: '2..9', q: '2..9', a: '=b*q' }, t: 'Kvoten av {a} och {b}', s: '⟦{a}|{b}⟧', f: [['{a} − {b}', 'Blandar ihop kvot och differens'], ['{a} · {b}', 'Blandar ihop kvot och produkt'], ['⟦{b}|{a}⟧', 'Vänder på talen']] }]],
      ['Två räknesätt', [
        { p: { k: '2..6', a: '10..25', b: '8..20' }, v: 'a!=b', t: '{k} glassar à {a} kr och en dricka för {b} kr', s: '{k} · {a} + {b}', f: [['{k} · ({a} + {b})', 'Räknar båda priserna flera gånger'], ['{k} + {a} + {b}', 'Adderar i stället för att multiplicera']] },
        { p: { k: '2..6', a: '5..15', b: '20..40' }, t: '{k} pennor à {a} kr och ett block för {b} kr', s: '{k} · {a} + {b}', f: [['{k} · ({a} + {b})', 'Räknar båda priserna flera gånger'], ['{k} + {a} + {b}', 'Adderar i stället för att multiplicera']] },
        { p: { k: '2..5', a: '12..30', b: '200' }, t: 'Så mycket du får tillbaka på {b} kr när du köper {k} biljetter à {a} kr', s: '{b} − {k} · {a}', f: [['({b} − {k}) · {a}', 'Subtraherar antalet från pengarna'], ['{b} − {k} − {a}', 'Subtraherar i stället för att multiplicera']] }]],
      ['Parentes behövs', [
        { p: { a: '2..12', b: '2..12' }, v: 'a!=b', t: 'Dubbla summan av {a} och {b}', s: '2 · ({a} + {b})', f: [['2 · {a} + {b}', 'Glömmer parentesen'], ['2 + {a} + {b}', 'Tolkar dubbla som två mer']] },
        { p: { b: '2..9', a: 'b+3..24' }, t: 'Hälften av differensen av {a} och {b}', s: '⟦{a} − {b}|2⟧', f: [['{a} − ⟦{b}|2⟧', 'Tar hälften av bara det andra talet'], ['2 · ({a} − {b})', 'Dubblar i stället för att halvera']] }]]]),

    mal('a7-alg', '7', 'Algebra', 'Teckna och förenkla algebraiska uttryck', 'Förenkla.', [
      ['Teckna med ett räknesätt', [
        { p: { a: '2..12' }, t: '{a} mer än x', s: 'x + {a}', f: [['{a}x', 'Tolkar mer än som gånger'], ['x − {a}', 'Blandar ihop mer och mindre']] },
        { p: { a: '2..12' }, t: '{a} mindre än x', s: 'x − {a}', f: [['{a} − x', 'Skriver i samma ordning som texten'], ['⟦x|{a}⟧', 'Tolkar mindre än som delat med']] },
        { t: 'Hälften av x', s: '⟦x|2⟧', f: [['2x', 'Blandar ihop hälften och dubbla'], ['x − 2', 'Subtraherar i stället för att dividera']] },
        { p: { a: '2..9' }, t: '{a} gånger så mycket som x', s: '{a}x', f: [['x + {a}', 'Adderar i stället för att multiplicera'], ['⟦x|{a}⟧', 'Dividerar i stället för att multiplicera']] }], UTTRYCK],
      ['Förenkla lika termer', [
        { p: { v: '|x|a|y' }, t: '{v} + {v} + {v}', s: '3{v}', f: [['{v}³', 'Räknar som om det stod gånger'], ['3 + {v}', 'Räknar antalet men adderar det']] },
        { p: { a: '2..9', b: '2..9', v: '|x|a|y' }, t: '{x(a,v)} + {x(b,v)}', s: '{x(a+b,v)}', f: [['{pol2(a+b,0,0,v)}', 'Ändrar exponenten vid addition'], ['{x(a*b,v)}', 'Multiplicerar siffrorna']] },
        { p: { b: '2..7', a: 'b+1..12', v: '|x|a|y' }, t: '{x(a,v)} − {x(b,v)}', s: '{x(a-b,v)}', f: [['{a-b}', 'Tar bort bokstaven'], ['{x(a+b,v)}', 'Adderar i stället för att subtrahera']] }]],
      ['Förenkla bokstavstermer och tal', [
        { p: { a: '2..7', b: '2..9', c: '2..7' }, t: '{a}x + {b} + {c}x', s: '{pol(a+c,b)}', l: '{a}x + {c}x + {b} = {pol(a+c,b)}', f: [['{x(a+b+c)}', LAGGIHOP], ['{pol2(a+c,0,b)}', 'Ändrar exponenten vid addition']] },
        { p: { a: '2..6', c: '1..6', b: 'c+1..12' }, t: '{b} + {a}x − {c} + x', s: '{pol(a+1,b-c)}', l: '{a}x + x + {b} − {c} = {pol(a+1,b-c)}', f: [['{pol(a,b-c)}', 'Räknar inte med att x är 1x'], ['{x(a+1+b-c)}', LAGGIHOP]] }]]]),

    mal('a7-ekv', '7', 'Algebra', 'Lösa ekvationer med balansmetoden', EKV, [
      ['Ett steg', [
        { p: { x: '2..15', a: '2..15' }, t: 'x + {a} = {x+a}', s: 'x = {x}', l: 'x = {x+a} − {a}\nx = {x}', f: [['x = {x+2*a}', 'Adderar i stället för att subtrahera'], ['x = {n(-x)}', 'Subtraherar åt fel håll']] },
        { p: { a: '2..12', x: 'a+1..25' }, t: 'x − {a} = {x-a}', s: 'x = {x}', l: 'x = {x-a} + {a}\nx = {x}', f: [['x = {n(x-2*a)}', 'Subtraherar i stället för att addera']] },
        { p: { a: '3..9', x: '2..12' }, t: '{a}x = {a*x}', s: 'x = {x}', l: 'x = ⟦{a*x}|{a}⟧\nx = {x}', f: [['x = {a*x-a}', 'Subtraherar i stället för att dividera'], ['x = {a*x*a}', 'Multiplicerar i stället för att dividera']] }]],
      ['Två steg', [
        { p: { a: '2..9', x: '2..10', b: '1..12' }, t: '{a}x + {b} = {a*x+b}', s: 'x = {x}', l: '{a}x = {a*x+b} − {b}\n{a}x = {a*x}\nx = {x}', f: [['x = {a*x}', 'Glömmer att dividera med {a}'], ['x = {n(a*x-a)}', 'Subtraherar {a} i stället för att dividera']] },
        { p: { a: '2..9', x: '2..10', b: '1..a*x-1' }, v: 'b<=12', t: '{a}x − {b} = {a*x-b}', s: 'x = {x}', l: '{a}x = {a*x-b} + {b}\n{a}x = {a*x}\nx = {x}', f: [['x = {a*x}', 'Glömmer att dividera med {a}'], ['x = {n(a*x-a)}', 'Subtraherar {a} i stället för att dividera']] }]],
      ['Division och två steg', [
        { p: { a: '2..6', q: '2..9', b: '1..9' }, t: '⟦x|{a}⟧ + {b} = {q+b}', s: 'x = {a*q}', l: '⟦x|{a}⟧ = {q+b} − {b}\n⟦x|{a}⟧ = {q}\nx = {a*q}', f: [['x = {q}', 'Glömmer att multiplicera med {a}'], ['x = {a*(q+2*b)}', 'Adderar {b} i stället för att subtrahera']] },
        { p: { a: '2..6', q: '3..10', b: '1..q-1' }, t: '⟦x|{a}⟧ − {b} = {q-b}', s: 'x = {a*q}', l: '⟦x|{a}⟧ = {q-b} + {b}\n⟦x|{a}⟧ = {q}\nx = {a*q}', f: [['x = {q}', 'Glömmer att multiplicera med {a}'], ['x = {n(a*(q-2*b))}', 'Subtraherar {b} i stället för att addera']] }]]]),

    mal('a7-prob', '7', 'Algebra', 'Lösa problem med ekvationer', 'Lös problemet med en ekvation.', [
      ['Para ihop text och ekvation', [
        { p: { k: '3..6', x: '8..20', b: '15..40' }, t: '{k} lika dyra pennor och ett block för {b} kr kostar {k*x+b} kr. En penna kostar x kr.', s: '{k}x + {b} = {k*x+b}', f: [['{k} + x + {b} = {k*x+b}', 'Adderar antalet i stället för att multiplicera'], ['{k}(x + {b}) = {k*x+b}', 'Räknar blocket lika många gånger som pennorna'], ['{k}x = {k*x+b}', 'Glömmer blocket']] },
        { p: { k: '3..8', x: '6..15', b: '10..50' }, t: 'Du har {k*x+b} kr och köper {k} lika dyra bullar. Sedan har du {b} kr kvar. En bulle kostar x kr.', s: '{k*x+b} − {k}x = {b}', f: [['{k}x = {b}', 'Blandar ihop det som är kvar med det som kostar'], ['{k*x+b} − x = {b}', 'Räknar bara med en bulle']] }], SKRIVEKV],
      ['Ställ upp och lös', [
        { p: { a: '3..8', x: '3..12', b: '2..12' }, t: 'Jag tänker på ett tal, multiplicerar det med {a} och lägger till {b}. Svaret är {a*x+b}. Vilket är talet?', s: '{x}', l: '{a}x + {b} = {a*x+b}\n{a}x = {a*x}\nx = {x}', f: [['{a*x}', 'Glömmer att dividera med {a}'], ['{a*(a*x+b)+b}', 'Räknar framåt från svaret i stället för baklänges']] },
        { p: { a: '2..6', q: '4..12', b: '1..q-1' }, t: 'Jag tänker på ett tal, dividerar det med {a} och drar bort {b}. Svaret är {q-b}. Vilket är talet?', s: '{a*q}', l: '⟦x|{a}⟧ − {b} = {q-b}\n⟦x|{a}⟧ = {q}\nx = {a*q}', f: [['{q}', 'Glömmer att multiplicera med {a}'], ['{n(a*(q-2*b))}', 'Drar bort {b} en gång till']] }]]]),

    mal('a7-foljd', '7', 'Algebra', 'Beskriva talföljder med en formel', 'Vilka är de två nästa talen?', [
      ['Fortsätt talföljden', [
        { p: { s: '1..12', d: '3..9' }, t: '{s}, {s+d}, {s+2*d}, {s+3*d}, …', s: '{s+4*d} och {s+5*d}', l: 'Ökar med {d} varje gång.', f: [['{s+4*d+1} och {s+5*d+3}', 'Räknar med att ökningen växer'], ['{s+3*d+1} och {s+3*d+2}', 'Räknar bara upp ett steg i taget']] },
        { p: { d: '2..7', s: '6*d..6*d+20' }, t: '{s}, {s-d}, {s-2*d}, {s-3*d}, …', s: '{s-4*d} och {s-5*d}', l: 'Minskar med {d} varje gång.', f: [['{s-2*d} och {s-d}', 'Vänder och går uppåt igen'], ['{s-3*d-1} och {s-3*d-2}', 'Räknar bara ned ett steg i taget']] }]],
      ['Räkna ut ett tal längre fram', [
        { p: { s: '1..9', d: '3..8', n: '10,15,20,30,50' }, t: 'Vilket är tal nummer {n} i talföljden {s}, {s+d}, {s+2*d}, {s+3*d}, …?', s: '{s+(n-1)*d}', l: '{s} + {n-1} · {d} = {s+(n-1)*d}', f: [['{s+n*d}', 'Lägger till ökningen en gång för mycket'], ['{n*d}', 'Glömmer vilket tal följden börjar med'], ['{n+d}', 'Adderar ökningen bara en gång']] }], 'Räkna ut.'],
      ['Skriv formeln', [
        { p: { s: '1..12', d: '2..9', v: '|n' }, v: 's!=d', t: '{s}, {s+d}, {s+2*d}, {s+3*d}, …', s: '{pol(d,s-d,v)}', l: 'Ökar med {d}, alltså {d}n. När n = 1 ska det bli {s}.', f: [['n + {d}', 'Beskriver bara ökningen'], ['{pol(d,s,v)}', 'Lägger till det första talet utan att dra bort ökningen'], ['{pol(s,d,v)}', 'Byter plats på ökningen och starttalet']] }], 'Skriv en formel för tal nummer n.']]),

    mal('t7-brak', '7', 'Tal', 'Addera och subtrahera bråk', 'Beräkna och svara i enklaste form.', [
      ['Samma nämnare', [
        { p: { b: '5,7,8,9,10,12', a: '1..b-2', c: '1..b-1' }, v: 'a!=c', t: '{f(a,b)} + {f(c,b)}', s: '{r((a+c)/b)}', l: '{f(a,b)} + {f(c,b)} = {f(a+c,b)}', f: [['{f(a+c,2*b)}', 'Adderar både täljare och nämnare'], ['{f(a*c,b)}', 'Multiplicerar täljarna']] },
        { p: { b: '5,7,8,9,10,12', c: '1..b-2', a: 'c+1..b-1' }, t: '{f(a,b)} − {f(c,b)}', s: '{r((a-c)/b)}', l: '{f(a,b)} − {f(c,b)} = {f(a-c,b)}' }]],
      ['Förläng det ena bråket', [
        { p: { b: '2,3,4,5', k: '2,3,4', d: '=b*k', a: '1..b-1', c: '1..d-1' }, v: 'gcd(a,b)==1 && gcd(c,d)==1', t: '{f(a,b)} + {f(c,d)}', s: '{r(a/b+c/d)}', l: '{f(a*k,d)} + {f(c,d)} = {f(a*k+c,d)}', f: [['{f(a+c,b+d)}', 'Adderar täljare för sig och nämnare för sig'], ['{f(a+c,d)}', 'Förlänger nämnaren men inte täljaren']] },
        { p: { b: '2,3,4,5', k: '2,3,4', d: '=b*k', a: '1..b-1', c: '1..d-1' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && c/d>a/b', t: '{f(c,d)} − {f(a,b)}', s: '{r(c/d-a/b)}', l: '{f(c,d)} − {f(a*k,d)} = {f(c-a*k,d)}' }]],
      ['Förläng båda bråken', [
        { p: { b: '2,3,4,5', d: '3,4,5,7', a: '1..b-1', c: '1..d-1' }, v: 'gcd(b,d)==1 && gcd(a,b)==1 && gcd(c,d)==1', t: '{f(a,b)} + {f(c,d)}', s: '{r(a/b+c/d)}', l: '{f(a*d,b*d)} + {f(c*b,b*d)} = {f(a*d+c*b,b*d)}', f: [['{f(a+c,b+d)}', 'Adderar täljare för sig och nämnare för sig'], ['{f(a+c,b*d)}', 'Förlänger nämnarna men inte täljarna']] },
        { p: { b: '2,3,4,5', d: '3,4,5,7', a: '1..b-1', c: '1..d-1' }, v: 'gcd(b,d)==1 && gcd(a,b)==1 && gcd(c,d)==1 && a/b>c/d', t: '{f(a,b)} − {f(c,d)}', s: '{r(a/b-c/d)}', l: '{f(a*d,b*d)} − {f(c*b,b*d)} = {f(a*d-c*b,b*d)}' }]],
      ['Mindre gemensam nämnare än produkten', [
        { p: { b: '4,6,8,9,10', d: '4,6,8,9,10,12', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)' }, v: 'b%d!=0 && d%b!=0 && gcd(b,d)>1 && L<=40 && gcd(a,b)==1 && gcd(c,d)==1', t: '{f(a,b)} + {f(c,d)}', s: '{r(a/b+c/d)}', l: 'Gemensam nämnare: {L}\n{f(a*L/b,L)} + {f(c*L/d,L)} = {f(a*L/b+c*L/d,L)}', f: [['{f(a+c,b+d)}', 'Adderar täljare för sig och nämnare för sig'], ['{f(a+c,L)}', 'Förlänger nämnarna men inte täljarna']] },
        { p: { b: '4,6,8,9,10', d: '4,6,8,9,10,12', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)' }, v: 'b%d!=0 && d%b!=0 && gcd(b,d)>1 && L<=40 && gcd(a,b)==1 && gcd(c,d)==1 && a/b>c/d', t: '{f(a,b)} − {f(c,d)}', s: '{r(a/b-c/d)}', l: 'Gemensam nämnare: {L}\n{f(a*L/b,L)} − {f(c*L/d,L)} = {f(a*L/b-c*L/d,L)}' }]],
      ['Blandad form med växling', [
        { p: { h: '3..7', g: '1..h-2', b: '2,3,4,5,6', d: '2,3,4,5,6', a: '1..b-1', c: '1..d-1' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && a/b<c/d && lcm(b,d)<=20', t: '{h}{f(a,b)} − {g}{f(c,d)}', s: '{bl(h-g+a/b-c/d)}', l: '{h}{f(a*lcm(b,d)/b,lcm(b,d))} − {g}{f(c*lcm(b,d)/d,lcm(b,d))} = {h-1}{f((a/b+1)*lcm(b,d),lcm(b,d))} − {g}{f(c*lcm(b,d)/d,lcm(b,d))} = {bl(h-g+a/b-c/d)}', f: [['{bl(h-g+c/d-a/b)}', 'Tar den mindre bråkdelen från den större'], ['{bl(h-g+1+a/b-c/d)}', 'Växlar en hel men minskar inte heltalet']] }]],
      ['Okänd term', [
        { p: { b: '3,4,5,6', d: '3,4,5,6,8', a: '1..b-1', c: '1..d-1' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && b!=d && c/d>a/b', t: '{f(a,b)} + ▢ = {f(c,d)}', s: '{r(c/d-a/b)}', l: '▢ = {f(c,d)} − {f(a,b)} = {r(c/d-a/b)}', f: [['{r(c/d+a/b)}', 'Adderar i stället för att subtrahera'], ['{f(c+a,d+b)}', 'Adderar täljare för sig och nämnare för sig']] },
        { p: { b: '2,3,4,5', d: '2,3,4,5,6', a: '1..b-1', c: '1..d-1' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && b!=d', t: '▢ − {f(a,b)} = {f(c,d)}', s: '{r(c/d+a/b)}', l: '▢ = {f(c,d)} + {f(a,b)} = {r(c/d+a/b)}', f: [['{r(abs(c/d-a/b))}', 'Subtraherar i stället för att addera'], ['{f(c+a,d+b)}', 'Adderar täljare för sig och nämnare för sig']] }], 'Vilket tal saknas?'],
      ['Problem', [
        { p: { b: '3,4,5,6,8', d: '3,4,5,6,8', a: '1..b-1', c: '1..d-1' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1 && a/b+c/d<1 && lcm(b,d)<=30', t: 'Ali äter {f(a,b)} av pizzan och Mira äter {f(c,d)}. Hur stor del är kvar?', s: '{r(1-a/b-c/d)}', l: 'Uppätet: {r(a/b+c/d)}\nKvar: 1 − {r(a/b+c/d)} = {r(1-a/b-c/d)}', f: [['{r(a/b+c/d)}', 'Svarar hur mycket som är uppätet'], ['{r(1-(a+c)/(b+d))}', 'Adderar täljare för sig och nämnare för sig']] }], 'Lös problemet.']]),

    mal('t7-dec', '7', 'Tal', 'Addera och subtrahera decimaltal', 'Beräkna.', [
      ['Lika många decimaler', [
        { p: { a: '11..99', c: '11..99', t: '1,-1', s: '=a/10+t*c/10' }, v: 's>0 && a%10!=0 && c%10!=0', t: '{dec(a/10,1)} {sym(t)} {dec(c/10,1)}', s: '{n(s)}' }]],
      ['Olika många decimaler', [
        { p: { a: '101..999', c: '11..99' }, v: 'a%10!=0 && c%10!=0', t: '{dec(a/100,2)} + {dec(c/10,1)}', s: '{n(a/100+c/10)}', l: '{dec(a/100,2)} + {dec(c/10,2)} = {n(a/100+c/10)}', f: [['{n((a+c)/100)}', 'Ställer sista siffran under sista siffran'], ['{n((a+c)/10)}', 'Räknar som om decimaltecknen inte fanns']] },
        { p: { c: '21..99', a: '101..999' }, v: 'a%10!=0 && c%10!=0 && c/10>a/100', t: '{dec(c/10,1)} − {dec(a/100,2)}', s: '{n(c/10-a/100)}', l: '{dec(c/10,2)} − {dec(a/100,2)} = {n(c/10-a/100)}' }]]]),

    mal('p7-del', '7', 'Procent', 'Räkna ut procent av ett tal', 'Beräkna.', [
      ['Enkla procentsatser', [
        { p: { p: '10,20,25,50,75', k: '2..20', x: '=k*20' }, t: '{p} % av {x}', s: '{n(p*x/100)}', l: '1 % är {n(x/100)}\n{p} · {n(x/100)} = {n(p*x/100)}', f: [['{n(x/p)}', 'Dividerar med procentsatsen'], ['{n(x-p)}', 'Subtraherar procentsatsen'], ['{n(x-p*x/100)}', 'Svarar vad som är kvar']] }]],
      ['Alla procentsatser', [
        { p: { p: '2..45', k: '4..80', x: '=k*10' }, v: 'p%5!=0', t: '{p} % av {x}', s: '{n(p*x/100)}', l: '1 % är {n(x/100)}\n{p} · {n(x/100)} = {n(p*x/100)}', f: [['{n(p*x/10)}', 'Räknar 1 % som en tiondel'], ['{n(x-p*x/100)}', 'Svarar vad som är kvar']] }]]]),

    /* ==================== ÅK 8 ==================== */
    mal('a8-teckna', '8', 'Algebra', 'Teckna och tolka uttryck', UTTRYCK, [
      ['Ett räknesätt', [
        { p: { a: '2..15' }, t: '{a} mer än x', s: 'x + {a}', f: [['{a}x', 'Tolkar mer än som gånger'], ['x − {a}', 'Blandar ihop mer och mindre']] },
        { p: { a: '2..15' }, t: '{a} mindre än x', s: 'x − {a}', f: [['{a} − x', 'Skriver i samma ordning som texten'], ['⟦x|{a}⟧', 'Tolkar mindre än som delat med']] },
        { t: 'Tredjedelen av x', s: '⟦x|3⟧', f: [['3x', 'Multiplicerar i stället för att dividera'], ['x − 3', 'Subtraherar i stället för att dividera'], ['⟦3|x⟧', 'Vänder på täljare och nämnare']] },
        { t: 'Fjärdedelen av x', s: '⟦x|4⟧', f: [['4x', 'Multiplicerar i stället för att dividera'], ['x − 4', 'Subtraherar i stället för att dividera'], ['⟦4|x⟧', 'Vänder på täljare och nämnare']] },
        { p: { a: '3..12' }, t: 'Kvoten av {a} och x', s: '⟦{a}|x⟧', f: [['⟦x|{a}⟧', 'Vänder på täljare och nämnare'], ['{a}x', 'Blandar ihop kvot och produkt']] }]],
      ['Två räknesätt', [
        { p: { a: '3..12', b: '2..9' }, v: 'a!=b', t: 'x äpplen à {a} kr och en påse för {b} kr', s: '{a}x + {b}', f: [['{a+b}x', LAGGIHOP], ['{a}(x + {b})', 'Räknar påsen flera gånger'], ['x + {a+b}', 'Adderar i stället för att multiplicera']] },
        { p: { a: '3..12' }, t: '{a} mindre än dubbla x', s: '2x − {a}', f: [['{a} − 2x', 'Skriver i samma ordning som texten'], ['2(x − {a})', 'Dubblar hela differensen']] },
        { p: { a: '3..12' }, t: '{a} mer än hälften av x', s: '⟦x|2⟧ + {a}', f: [['⟦x + {a}|2⟧', 'Tar hälften av hela summan'], ['2x + {a}', 'Blandar ihop hälften och dubbla']] }]],
      ['Parentes behövs', [
        { p: { a: '2..9' }, t: 'Dubbla summan av x och {a}', s: '2(x + {a})', f: [['2x + {a}', 'Glömmer parentesen'], ['x + {2*a}', 'Dubblar bara talet']] },
        { p: { a: '2..9' }, t: 'Tre gånger differensen av x och {a}', s: '3(x − {a})', f: [['3x − {a}', 'Glömmer parentesen'], ['3(x + {a})', 'Blandar ihop differens och summa'], ['3({a} − x)', 'Vänder på differensen']] }]],
      ['Från figur eller situation', [
        { p: { a: '2..9' }, t: 'En rektangel är x cm bred. Den är {a} cm längre än den är bred. Skriv ett uttryck för omkretsen.', s: '{pol(4,2*a)}', l: 'x + x + (x + {a}) + (x + {a}) = {pol(4,2*a)}', f: [['{pol(2,a)}', 'Räknar bara med två av sidorna'], ['{pol(4,a)}', 'Lägger till {a} på bara den ena långsidan']] },
        { p: { a: '2..9' }, t: 'En triangel har basen x cm. De två andra sidorna är {a} cm längre än basen. Skriv ett uttryck för omkretsen.', s: '{pol(3,2*a)}', l: 'x + (x + {a}) + (x + {a}) = {pol(3,2*a)}', f: [['{pol(3,a)}', 'Lägger till {a} på bara en sida'], ['{pol(2,a)}', 'Räknar bara med två av sidorna']] }], 'Förenkla svaret så långt det går.']]),

    mal('a8-varde', '8', 'Algebra', 'Beräkna uttryckets värde', 'Beräkna uttryckets värde.', [
      ['Positivt tal', [
        { p: { a: '2..9', x: '2..9', b: '1..12' }, t: '{a}x + {b} när x = {x}', s: '{a*x+b}', l: '{a} · {x} + {b} = {a*x+b}', f: [['{10*a+x+b}', 'Sätter in {x} som en siffra: {a}x blir {10*a+x}'], ['{a+x+b}', 'Adderar i stället för att multiplicera']] },
        { p: { a: '2..6', x: '2..6', c: 'a*x+1..a*x+15' }, t: '{c} − {a}x när x = {x}', s: '{c-a*x}', l: '{c} − {a} · {x} = {c-a*x}', f: [['{(c-a)*x}', 'Subtraherar före multiplikationen'], ['{n(c-10*a-x)}', 'Sätter in {x} som en siffra: {a}x blir {10*a+x}']] }]],
      ['Negativt tal', [
        { p: { a: '2..6', k: '2..6', c: '1..12' }, v: 'a!=c', t: '{c} − {a}x när x = −{k}', s: '{c+a*k}', l: '{c} − {a} · (−{k}) = {c} + {a*k} = {c+a*k}', f: [['{n(c-a*k)}', 'Missar att minus gånger minus blir plus'], ['{n((c-a)*(-k))}', 'Subtraherar före multiplikationen']] },
        { p: { a: '2..6', k: '2..6', b: '1..12' }, t: '{a}x + {b} när x = −{k}', s: '{n(b-a*k)}', l: '{a} · (−{k}) + {b} = −{a*k} + {b} = {n(b-a*k)}', f: [['{a*k+b}', 'Tappar minustecknet'], ['{n(-a*k-b)}', 'Räknar talet {b} som negativt']] }]],
      ['Potens och två variabler', [
        { p: { a: '2..4', k: '3..5', m: '1..5' }, t: 'x² − {a}y när x = −{k} och y = {m}', s: '{n(k*k-a*m)}', l: '(−{k})² − {a} · {m} = {k*k} − {a*m} = {n(k*k-a*m)}', f: [['{n(-k*k-a*m)}', 'Låter kvadraten av ett negativt tal bli negativ'], ['{n(-2*k-a*m)}', 'Multiplicerar med 2 i stället för att kvadrera']] },
        { p: { q: '2..6', m: '2..9', k: '3..5' }, t: '{q}a − b² när a = {m} och b = −{k}', s: '{n(q*m-k*k)}', l: '{q} · {m} − (−{k})² = {q*m} − {k*k} = {n(q*m-k*k)}', f: [['{q*m+k*k}', 'Låter kvadraten av ett negativt tal bli negativ'], ['{q*m+2*k}', 'Multiplicerar med 2 i stället för att kvadrera']] }]]]),

    mal('a8-forenkla', '8', 'Algebra', 'Förenkla uttryck', 'Förenkla.', [
      ['Samla lika termer', [
        { p: { a: '2..8', b: '2..9', c: '2..8', v: '|x|a|y' }, t: '{x(a,v)} + {b} + {x(c,v)}', s: '{pol(a+c,b,v)}', l: '{x(a,v)} + {x(c,v)} + {b} = {pol(a+c,b,v)}', f: [['{x(a+b+c,v)}', 'Lägger ihop bokstavstermer och tal'], ['{pol2(a+c,0,b,v)}', 'Ändrar exponenten vid addition']] },
        { p: { c: '2..6', a: 'c+1..10', b: '1..9', d: '1..9', v: '|x|a|y' }, v: 'b!=d', t: '{x(a,v)} − {b} − {x(c,v)} + {d}', s: '{pol(a-c,d-b,v)}', l: '{x(a,v)} − {x(c,v)} − {b} + {d} = {pol(a-c,d-b,v)}', f: [['{pol(a-c,-b-d,v)}', 'Tappar tecknet framför den sista termen'], ['{pol(a+c,d-b,v)}', 'Tappar tecknet framför den andra bokstavstermen']] }]],
      ['Plus framför parentes', [
        { p: { a: '2..8', b: '2..8', c: '1..9', v: '|x|a|y' }, t: '{x(a,v)} + ({x(b,v)} − {c})', s: '{pol(a+b,-c,v)}', l: '{x(a,v)} + {x(b,v)} − {c} = {pol(a+b,-c,v)}', f: [['{pol(a+b,c,v)}', 'Ändrar tecken fast det står plus framför'], ['{x(a+b-c,v)}', 'Lägger ihop bokstavstermer och tal']] },
        { p: { a: '2..12', b: '2..8', c: '1..12', v: '|x|a|y' }, v: 'a!=c', t: '{a} + ({x(b,v)} − {c})', s: '{pol(b,a-c,v)}', l: '{a} + {x(b,v)} − {c} = {pol(b,a-c,v)}', f: [['{pol(b,a+c,v)}', 'Ändrar tecken fast det står plus framför'], ['{x(a+b-c,v)}', 'Lägger ihop bokstavstermer och tal']] }]],
      ['Minus framför parentes', [
        { p: { b: '2..6', a: 'b+1..9', c: '1..9', v: '|x|a|y' }, t: '{x(a,v)} − ({x(b,v)} − {c})', s: '{pol(a-b,c,v)}', l: '{x(a,v)} − {x(b,v)} + {c} = {pol(a-b,c,v)}', f: [['{pol(a-b,-c,v)}', TECKEN], ['{pol(a+b,-c,v)}', 'Räknar som om det stod plus framför']] },
        { p: { d: '1..8', c: 'd+1..15', b: '2..8', v: '|x|a|y' }, t: '{c} − ({d} + {x(b,v)})', s: '{pol(-b,c-d,v)}', l: '{c} − {d} − {x(b,v)} = {pol(-b,c-d,v)}', f: [['{pol(b,c-d,v)}', TECKEN], ['{pol(b,c+d,v)}', 'Räknar som om det stod plus framför']] }]],
      ['Två parenteser', [
        { p: { c: '2..6', a: 'c+1..9', b: '1..9', d: '1..9', v: '|x|a|y' }, v: 'b!=d', t: '({x(a,v)} + {b}) − ({x(c,v)} − {d})', s: '{pol(a-c,b+d,v)}', l: '{x(a,v)} + {b} − {x(c,v)} + {d} = {pol(a-c,b+d,v)}', f: [['{pol(a-c,b-d,v)}', TECKEN], ['{pol(a+c,b-d,v)}', 'Räknar som om det stod plus mellan parenteserna']] },
        { p: { a: '2..8', b: '1..9', c: '1..9', v: '|x|a|y' }, v: 'b!=c', t: '({x(a,v)} − {b}) − ({c} − {v})', s: '{pol(a+1,-b-c,v)}', l: '{x(a,v)} − {b} − {c} + {v} = {pol(a+1,-b-c,v)}', f: [['{pol(a-1,-b-c,v)}', TECKEN], ['{pol(a-1,c-b,v)}', 'Räknar som om det stod plus mellan parenteserna']] }]]]),

    mal('a8-mult', '8', 'Algebra', 'Multiplicera med parenteser', 'Multiplicera in och förenkla.', [
      ['Tal gånger parentes', [
        { p: { a: '2..9', b: '2..9' }, t: '{a}(x + {b})', s: '{pol(a,a*b)}', l: '{a} · x + {a} · {b} = {pol(a,a*b)}', f: [['{pol(a,b)}', FORSTA], ['{pol(a,a+b)}', 'Adderar i stället för att multiplicera den andra termen']] },
        { p: { a: '2..9', k: '2..5', b: '1..9' }, t: '{a}({k}x − {b})', s: '{pol(a*k,-a*b)}', l: '{a} · {k}x − {a} · {b} = {pol(a*k,-a*b)}', f: [['{pol(a*k,-b)}', FORSTA], ['{pol(a+k,-a*b)}', 'Adderar siffrorna framför x'], ['{pol(a*k,a*b)}', 'Tappar minustecknet']] }]],
      ['Negativt tal gånger parentes', [
        { p: { a: '2..6', b: '2..9' }, t: '−{a}(x − {b})', s: '{pol(-a,a*b)}', l: '−{a} · x + {a} · {b} = {pol(-a,a*b)}', f: [['{pol(-a,-a*b)}', 'Missar att minus gånger minus blir plus'], ['{pol(-a,-b)}', FORSTA]] },
        { p: { a: '2..6', k: '2..5', b: '2..9' }, t: '−{a}({k}x + {b})', s: '{pol(-a*k,-a*b)}', l: '−{a} · {k}x − {a} · {b} = {pol(-a*k,-a*b)}', f: [['{pol(-a*k,a*b)}', TECKEN], ['{pol(-a*k,b)}', FORSTA]] }]],
      ['Variabel gånger parentes', [
        { p: { a: '2..9', v: '|x|a|y' }, t: '{v}({v} + {a})', s: '{pol2(1,a,0,v)}', l: '{v} · {v} + {v} · {a} = {pol2(1,a,0,v)}', f: [['{x(2+a,v)}', 'Skriver {v} · {v} som 2{v}'], ['{pol2(1,0,a,v)}', FORSTA]] },
        { p: { k: '2..5', a: '2..9', v: '|x|a|y' }, t: '{k}{v}({v} − {a})', s: '{pol2(k,-k*a,0,v)}', l: '{k}{v} · {v} − {k}{v} · {a} = {pol2(k,-k*a,0,v)}', f: [['{pol2(k,0,-a,v)}', FORSTA], ['{pol2(k,0,-k*a,v)}', 'Glömmer bokstaven i den andra termen']] }]],
      ['Två parenteser', [
        { p: { a: '1..7', b: '2..8', v: '|x|a|y' }, t: '({v} + {a})({v} + {b})', s: '{pol2(1,a+b,a*b,v)}', l: '{v}² + {x(b,v)} + {x(a,v)} + {a*b} = {pol2(1,a+b,a*b,v)}', f: [['{pol2(1,0,a*b,v)}', 'Multiplicerar bara första med första och sista med sista'], ['{pol2(1,a*b,a+b,v)}', 'Byter plats på summan och produkten'], ['{pol2(1,a+b,a+b,v)}', 'Adderar talen i stället för att multiplicera']] }]],
      ['Två parenteser med minus', [
        { p: { a: '2..7', k: '2..4', b: '1..7' }, t: '(x − {a})({k}x + {b})', s: '{pol2(k,b-a*k,-a*b)}', l: '{k}x² + {x(b)} − {a*k}x − {a*b} = {pol2(k,b-a*k,-a*b)}', f: [['{pol2(k,0,-a*b)}', 'Multiplicerar bara första med första och sista med sista'], ['{pol2(k,b+a*k,-a*b)}', 'Tappar minustecknet i den mellersta termen']] },
        { p: { a: '2..7', k: '2..4', b: '2..7' }, t: '({k}x − {a})(x − {b})', s: '{pol2(k,-k*b-a,a*b)}', l: '{k}x² − {k*b}x − {a}x + {a*b} = {pol2(k,-k*b-a,a*b)}', f: [['{pol2(k,0,a*b)}', 'Multiplicerar bara första med första och sista med sista'], ['{pol2(k,-k*b-a,-a*b)}', 'Missar att minus gånger minus blir plus']] }]]]),

    mal('a8-ekv', '8', 'Algebra', 'Lösa ekvationer med x i båda led', EKV, [
      ['Positiva x-termer', [
        { p: { c: '1..6', a: 'c+2..9', x: '2..9', b: '1..12', t: '1,-1', d: '=(a-c)*x+t*b' }, v: 'd>0', t: '{a}x{pn(t*b)} = {pol(c,d)}', s: 'x = {x}', l: '{pol(a-c,t*b)} = {d}\n{x(a-c)} = {(a-c)*x}\nx = {x}', f: [['x = {r((d-t*b)/(a+c))}', 'Adderar x-termerna i stället för att subtrahera'], ['x = {r((d+t*b)/(a-c))}', 'Flyttar talet utan att byta tecken']] },
        { p: { c: '2..6', a: 'c+2..9', x: '2..9', b: '1..12', d: '=(a-c)*x+b' }, t: '{c}x + {d} = {a}x + {b}', s: 'x = {x}', l: '{d} = {pol(a-c,b)}\n{(a-c)*x} = {x(a-c)}\nx = {x}', f: [['x = {r((d-b)/(a+c))}', 'Adderar x-termerna i stället för att subtrahera'], ['x = {r((d+b)/(a-c))}', 'Flyttar talet utan att byta tecken']] }]],
      ['Negativ x-term', [
        { p: { b: '1..5', c: '1..6', x: '2..8', a: '1..20', d: '=(b+c)*x-a' }, v: 'd>0 && a!=d', t: '{pol(-b,a)} = {pol(c,-d)}', s: 'x = {x}', l: '{a} = {pol(b+c,-d)}\n{a+d} = {x(b+c)}\nx = {x}', f: [['x = {r((a-d)/(b+c))}', 'Flyttar talet utan att byta tecken'], ['x = {r((a+d)/(c-b))}', 'Flyttar x-termen utan att byta tecken']] }]],
      ['Parentes i ett led', [
        { p: { a: '3..7', c: '1..a-2', x: '2..9', b: '1..6', d: '=(a-c)*x-a*b' }, v: 'd!=0 && d+b!=(a-c)*x', t: '{a}(x − {b}) = {pol(c,d)}', s: 'x = {x}', l: '{pol(a,-a*b)} = {pol(c,d)}\n{x(a-c)} = {d+a*b}\nx = {x}', f: [['x = {r((d+b)/(a-c))}', FORSTA], ['x = {r((d-a*b)/(a-c))}', 'Tappar minustecknet i parentesen']] },
        { p: { a: '2..5', c: 'a+2..9', x: '2..9', b: '1..6', d: '=(c-a)*x-a*b' }, v: 'd>0', t: '{a}(x + {b}) = {c}x − {d}', s: 'x = {x}', l: '{pol(a,a*b)} = {c}x − {d}\n{a*b+d} = {x(c-a)}\nx = {x}', f: [['x = {r((d+b)/(c-a))}', FORSTA], ['x = {r((d-a*b)/(c-a))}', 'Flyttar talet utan att byta tecken']] }]],
      ['Minus framför parentes', [
        { p: { b: '2..4', d: '1..3', m: '2..4', a: '=b+d+m', x: '2..8', c: '1..9', e: '=m*x+c' }, t: '{a}x − ({b}x − {c}) = {pol(d,e)}', s: 'x = {x}', l: '{a}x − {b}x + {c} = {pol(d,e)}\n{pol(a-b,c)} = {pol(d,e)}\n{m}x = {m*x}\nx = {x}', f: [['x = {r((e+c)/m)}', TECKEN], ['x = {r((e-c)/(a+b-d))}', 'Ändrar bara tecken på den andra termen i parentesen']] },
        { p: { b: '1..4', d: '1..3', m: '2..4', a: '=b+d+m', x: '2..8', c: '1..9', e: '=m*x-c' }, v: 'e>0', t: '{a}x − ({x(b)} + {c}) = {pol(d,e)}', s: 'x = {x}', l: '{a}x − {x(b)} − {c} = {pol(d,e)}\n{pol(a-b,-c)} = {pol(d,e)}\n{m}x = {m*x}\nx = {x}', f: [['x = {r((e-c)/m)}', TECKEN], ['x = {r((e+c)/(a+b-d))}', 'Ändrar bara tecken på den andra termen i parentesen']] }]]]),

    mal('a8-prob', '8', 'Algebra', 'Lösa problem med ekvationer', 'Lös problemet med en ekvation.', [
      ['Para ihop text och ekvation', [
        { p: { a: '2..9', x: '8..20' }, t: 'Lisa är {a} år äldre än Omar. Tillsammans är de {2*x+a} år. Omar är x år.', s: 'x + (x + {a}) = {2*x+a}', f: [['x + {a} = {2*x+a}', 'Räknar bara med den ena personen'], ['x + {a}x = {2*x+a}', 'Tolkar äldre än som gånger'], ['x + (x − {a}) = {2*x+a}', 'Gör Lisa yngre i stället för äldre']] },
        { p: { k: '2..4', x: '10..40' }, t: 'Mira har {k} gånger så många kulor som Elias. Tillsammans har de {(k+1)*x} kulor. Elias har x kulor.', s: 'x + {k}x = {(k+1)*x}', f: [['{k}x = {(k+1)*x}', 'Räknar bara med den ena personen'], ['x + (x + {k}) = {(k+1)*x}', 'Tolkar gånger så många som fler än']] }], SKRIVEKV],
      ['x i ena ledet', [
        { p: { x: '7..60' }, t: 'Tre på varandra följande heltal har summan {3*x+3}. Vilka är talen?', s: '{x}, {x+1} och {x+2}', l: 'x + (x + 1) + (x + 2) = {3*x+3}\n3x + 3 = {3*x+3}\nx = {x}' },
        { p: { a: '2..9', x: '3..15' }, t: 'En rektangel är {a} cm längre än den är bred. Omkretsen är {4*x+2*a} cm. Hur bred är den?', s: '{x} cm', l: 'x + x + (x + {a}) + (x + {a}) = {4*x+2*a}\n{pol(4,2*a)} = {4*x+2*a}\nx = {x}', f: [['{n((4*x+a)/2)} cm', 'Räknar bara med en bredd och en längd'], ['{n((4*x+a)/4)} cm', 'Lägger till {a} på bara den ena långsidan'], ['{x+a} cm', 'Svarar med längden']] }]],
      ['x i båda led', [
        { p: { p: '30,40,50,60', d: '10,20,30,40', x: '3..12' }, t: 'Gym A kostar {d*x} kr i startavgift och {p} kr per besök. Gym B kostar {p+d} kr per besök och har ingen startavgift. Efter hur många besök har de kostat lika mycket?', s: '{x} besök', l: '{d*x} + {p}x = {p+d}x\n{d*x} = {d}x\nx = {x}' },
        { p: { p: '12..18', d: '2..6', x: '4..20', s: '20..40' }, t: 'Taxi A kostar {s+d*x} kr i start och {p} kr per km. Taxi B kostar {s} kr i start och {p+d} kr per km. Vid vilken sträcka kostar de lika mycket?', s: '{x} km', l: '{s+d*x} + {p}x = {s} + {p+d}x\n{d*x} = {d}x\nx = {x}' }]]]),

    mal('t8-neg', '8', 'Tal', 'Räkna med negativa tal', 'Beräkna.', [
      ['Addition och subtraktion', [
        { p: { a: '-12..12', b: '-12..-1' }, v: 'a!=0 && a!=b && a+b!=0', t: '{n(a)} − {p(b)}', s: '{n(a-b)}', l: '{n(a)} + {n(-b)} = {n(a-b)}', f: [['{n(a+b)}', 'Missar att två minustecken blir plus'], ['{n(b-a)}', 'Får fel tecken på svaret']] },
        { p: { a: '-12..12', b: '-12..-1' }, v: 'a!=0 && a!=b && a+b!=0', t: '{n(a)} + {p(b)}', s: '{n(a+b)}', l: '{n(a)} − {n(-b)} = {n(a+b)}', f: [['{n(a-b)}', 'Tappar minustecknet i parentesen'], ['{n(-a-b)}', 'Får fel tecken på svaret']] },
        { p: { a: '-12..-1', b: '1..15' }, v: 'a+b!=0', t: '{n(a)} + {b}', s: '{n(a+b)}', f: [['{n(a-b)}', 'Går åt fel håll på tallinjen'], ['{n(-a-b)}', 'Får fel tecken på svaret']] }]],
      ['Multiplikation', [
        { p: { a: '-9..9', b: '-9..9' }, v: 'a!=0 && b!=0 && (a<0 || b<0) && abs(a)>1 && abs(b)>1', t: '{n(a)} · {p(b)}', s: '{n(a*b)}', f: [['{n(-a*b)}', 'Får fel tecken på svaret'], ['{n(a+b)}', 'Adderar i stället för att multiplicera']] }]],
      ['Division', [
        { p: { q: '-9..9', d: '-9..9' }, v: 'abs(q)>1 && abs(d)>1 && (q<0 || d<0)', t: '⟦{n(q*d)}|{n(d)}⟧', s: '{n(q)}', f: [['{n(-q)}', 'Får fel tecken på svaret'], ['{n(q*d-d)}', 'Subtraherar i stället för att dividera']] }]]]),

    mal('t8-brak', '8', 'Tal', 'Multiplicera och dividera bråk', 'Beräkna och svara i enklaste form.', [
      ['Heltal gånger bråk', [
        { p: { k: '2..9', b: '3,4,5,6,7,8,10', a: '1..b-1' }, v: 'gcd(a,b)==1 && k*a/b<=12', t: '{k} · {f(a,b)}', s: '{r(k*a/b)}', l: '{f(k*a,b)} = {r(k*a/b)}', f: [['{f(k*a,k*b)}', 'Multiplicerar både täljare och nämnare'], ['{r(k+a/b)}', 'Adderar i stället för att multiplicera']] }]],
      ['Bråk gånger bråk', [
        { p: { b: '2..8', d: '2..8', a: '1..b-1', c: '1..d-1' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1', t: '{f(a,b)} · {f(c,d)}', s: '{r(a*c/(b*d))}', l: '{f(a*c,b*d)} = {r(a*c/(b*d))}', f: [['{r(a*d/(b*c))}', 'Vänder på det andra bråket som vid division'], ['{r(a/b+c/d)}', 'Adderar i stället för att multiplicera']] }]],
      ['Bråk delat med bråk', [
        { p: { b: '2..8', d: '2..8', a: '1..b-1', c: '1..d-1' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1 && a*d/(b*c)<=6', t: '⟬{f(a,b)}‖{f(c,d)}⟭', s: '{r(a*d/(b*c))}', l: '{f(a,b)} · {f(d,c)} = {f(a*d,b*c)} = {r(a*d/(b*c))}', f: [['{r(a*c/(b*d))}', 'Multiplicerar utan att vända på det andra bråket'], ['{r(b*c/(a*d))}', 'Vänder på fel bråk']] }]]]),

    mal('g8-cirkel', '8', 'Geometri', 'Beräkna cirkelns area', 'Beräkna cirkelns area. Svara med en decimal.', [
      ['Radien given', [
        { p: { r: '2..12', e: '|cm|dm|m' }, t: 'r = {r} {e}', s: '{dec(pi*r*r,1)} {e}²', l: 'π · {r}² ≈ {dec(pi*r*r,1)} {e}²', f: [['{dec(2*pi*r,1)} {e}²', 'Räknar ut omkretsen'], ['{dec(pi*4*r*r,1)} {e}²', 'Använder diametern i stället för radien']] }]],
      ['Diametern given', [
        { p: { d: '3..20', e: '|cm|dm|m' }, t: 'd = {d} {e}', s: '{dec(pi*d*d/4,1)} {e}²', l: 'r = {n(d/2)} {e}\nπ · {n(d/2)}² ≈ {dec(pi*d*d/4,1)} {e}²', f: [['{dec(pi*d*d,1)} {e}²', 'Använder diametern som radie'], ['{dec(pi*d,1)} {e}²', 'Räknar ut omkretsen']] }]]])
  ];
  return { lista, mal };
})();
if (typeof module !== 'undefined') module.exports = Algebra;
