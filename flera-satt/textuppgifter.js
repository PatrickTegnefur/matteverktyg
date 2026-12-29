/* Textuppgifterna sist på arbetsbladen. De flesta är textproblemen i ../arbetsblad/innehall-*.js, där r säger vilket räknesätt som behövs.
   Här under finns de som bara används här: heltalen, som inte har något eget mål, och några till så att varje sort har minst tre.
   Mallarna skrivs som i ../uppgifter/motor.js. */
const Textuppgifter = (() => {
  const EGNA = {
    'hel-add': [
      { p: { a: '88..139', b: '88..139', c: '88..139' }, v: 'a!=b && b!=c && a!=c && a%10!=0', t: 'På en skola går {a} elever i åk 7, {b} elever i åk 8 och {c} elever i åk 9. Hur många elever är det sammanlagt?', s: '{a+b+c} elever', l: '{a} + {b} + {c} = {a+b+c} elever' },
      { p: { a: '245..980', b: '125..890' }, v: 'a%10!=0 && b%10!=0', t: 'Du har {a} kr på kontot och sätter in {b} kr. Hur mycket pengar har du då?', s: '{st(a+b)} kr', l: '{a} + {b} = {st(a+b)} kr' },
      { p: { a: '47..98', b: '36..89' }, v: 'a!=b && a%10!=0 && b%10!=0', t: 'Moa samlar {a} burkar på lördagen och {b} burkar på söndagen. Hur många burkar blir det tillsammans?', s: '{a+b} burkar', l: '{a} + {b} = {a+b} burkar' }
    ],
    'hel-sub': [
      { p: { a: '214..438', b: '67..189' }, v: 'a%10!=0 && b%10!=0', t: 'En bok har {a} sidor. Du har läst {b} sidor. Hur många sidor har du kvar?', s: '{a-b} sidor', l: '{a} − {b} = {a-b} sidor' },
      { p: { a: '699,749,799,849,899', b: '365..585' }, v: 'b%10!=0', t: 'Ett par skor kostar {a} kr. På rean kostar de {b} kr. Hur mycket billigare är de på rean?', s: '{a-b} kr', l: '{a} − {b} = {a-b} kr' },
      { p: { a: '1954..2019', b: '1782..1899' }, v: 'a%10!=0 && b%10!=0', t: 'En kyrka byggdes år {b} och en skola byggdes år {a}. Hur många år äldre är kyrkan?', s: '{a-b} år', l: '{a} − {b} = {a-b} år' }
    ],
    'hel-mul': [
      { p: { a: '12..24', b: '13..28' }, v: 'a!=b && a%10!=0 && b%10!=0', t: 'I en biosalong finns {a} rader med {b} stolar i varje rad. Hur många stolar finns det?', s: '{a*b} stolar', l: '{a} · {b} = {a*b} stolar' },
      { p: { a: '18..29', b: '35,45,55,65,85' }, v: 'a%10!=0', t: 'En klass med {a} elever åker på utflykt. Det kostar {b} kr per elev. Hur mycket kostar utflykten för hela klassen?', s: '{st(a*b)} kr', l: '{a} · {b} = {st(a*b)} kr' },
      { p: { a: '13..38', b: '3..9' }, v: 'a%10!=0', t: 'Du cyklar {a} km varje dag. Hur långt cyklar du på {b} dagar?', s: '{a*b} km', l: '{b} · {a} = {a*b} km' }
    ],
    'hel-div': [
      { p: { q: '12..19', d: '4..8' }, t: '{q*d} elever delas in i {d} lika stora lag. Hur många elever blir det i varje lag?', s: '{q} elever', l: '⟦{q*d}|{d}⟧ = {q} elever' },
      { p: { q: '7..24', d: '6,12' }, v: 'q!=d', t: 'Ägg packas i kartonger med {d} ägg i varje. Hur många kartonger blir det av {q*d} ägg?', s: '{q} kartonger', l: '⟦{q*d}|{d}⟧ = {q} kartonger' },
      { p: { q: '85..145', d: '3..6' }, v: 'q%10!=0', t: '{d} biobiljetter kostar {q*d} kr. Hur mycket kostar en biljett?', s: '{q} kr', l: '⟦{q*d}|{d}⟧ = {q} kr' }
    ],
    'dec-sub': [{ p: { a: '81..96', b: 'a+3..a+18' }, v: 'a%10!=0 && b%10!=0', t: 'Alva springer 60 meter på {n(a/10)} sekunder. Kim springer samma sträcka på {n(b/10)} sekunder. Hur mycket snabbare är Alva?', s: '{n((b-a)/10)} sekunder', l: '{n(b/10)} − {n(a/10)} = {n((b-a)/10)} sekunder' }],
    'dec-mul': [{ p: { a: '12..48', k: '3..8' }, v: 'a%10!=0 && a*k%10!=0', t: 'Ett motionsspår är {n(a/10)} km långt. Du springer {k} varv. Hur långt springer du?', s: '{n(a*k/10)} km', l: '{k} · {n(a/10)} = {n(a*k/10)} km' }],
    'dec-div': [{ p: { q: '12..48', k: '3..8' }, v: 'q%10!=0 && q*k%10!=0', t: 'Ett band är {n(q*k/10)} m långt. Du klipper det i {k} lika långa bitar. Hur lång blir varje bit?', s: '{n(q/10)} m', l: '⟦{n(q*k/10)}|{k}⟧ = {n(q/10)} m' }],
    'neg-add': [
      { p: { a: '8..25', b: '3..18' }, v: 'b<a && a!=2*b', t: 'Vid havsytan är höjden 0 m. En dykare är på höjden −{a} m och simmar {b} m uppåt. På vilken höjd är dykaren då?', s: '−{a-b} m', l: '−{a} + {b} = −{a-b} m' },
      { p: { a: '3..15', b: '4..12' }, v: 'a!=b', t: 'I ett spel har du −{a} poäng. Nästa runda ger −{b} poäng. Hur många poäng har du då?', s: '−{a+b} poäng', l: '−{a} + (−{b}) = −{a+b} poäng' }
    ],
    'neg-sub': [{ p: { a: '2..12', b: '3..11' }, v: 'a!=b', t: 'På kvällen är det −{a} °C. Under natten sjunker temperaturen med {b} grader. Hur kallt blir det?', s: '−{a+b} °C', l: '−{a} − {b} = −{a+b} °C' }],
    'neg-mul': [
      { p: { a: '2..6', b: '3..8' }, v: 'a!=b', t: 'Temperaturen ändras med −{a} grader varje timme. Hur mycket ändras den på {b} timmar?', s: '−{a*b} grader', l: '{b} · (−{a}) = −{a*b} grader' },
      { p: { a: '12..25', b: '3..6' }, t: 'En ubåt dyker. Höjden ändras med −{a} m varje minut. Hur mycket ändras höjden på {b} minuter?', s: '−{a*b} m', l: '{b} · (−{a}) = −{a*b} m' }
    ],
    'neg-div': [
      { p: { q: '2..9', d: '3..8' }, v: 'q!=d', t: 'I ett spel ger varje fel svar lika många minuspoäng. {d} fel svar ger −{q*d} poäng. Hur många poäng ger ett fel svar?', s: '−{q} poäng', l: '⟦−{q*d}|{d}⟧ = −{q} poäng' },
      { p: { q: '12..25', d: '3..6' }, t: 'En ubåt dyker lika mycket varje minut. På {d} minuter har höjden ändrats med −{q*d} m. Hur mycket ändras höjden på en minut?', s: '−{q} m', l: '⟦−{q*d}|{d}⟧ = −{q} m' }
    ],
    'brak-div': [{ p: { b: '2,3,4,5', k: '3..8' }, v: 'b!=k', t: 'Det tar {f(1,b)} timme att måla en stol. Hur många stolar hinner du måla på {k} timmar?', s: '{k*b} stolar', l: '⟬{k}‖{f(1,b)}⟭ = {k} · {b} = {k*b} stolar' }]
  };
  const mallar = (omr, sort) => [
    ...Object.entries(MALMETODER).filter(([, [o]]) => o === omr).flatMap(([id]) => Innehall[id].text.filter(m => m.r === sort)),
    ...(EGNA[`${omr}-${sort}`] || [])
  ];
  /* En uppgift i taget. tagna är det som redan finns: samma sorts berättelse kommer igen först när alla har varit med. */
  function ny(omr, sort, tagna) {
    const alla = mallar(omr, sort), ganger = m => tagna.filter(u => u.mall === m).length, minst = Math.min(...alla.map(ganger)), lediga = alla.filter(m => ganger(m) === minst);
    const mall = lediga[Math.floor(Math.random() * lediga.length)];
    return { ...Motor.ny({ id: '', gor: '', mallar: [mall] }, { undvik: tagna.map(u => u.t) }), mall, omr, sort };
  }
  return { ny, mallar };
})();
if (typeof module !== 'undefined') module.exports = Textuppgifter;
