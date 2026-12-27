/* Lösta exempel och textproblem för sannolikhet och statistik. Skrivs på samma sätt som i innehall.js. */
Object.assign(Innehall, {
  /* ---------- Sannolikhet ---------- */
  'sa8-ber': {
    gor: 'Lös problemet.',
    ovning: {
      'sa8-ber-1': { gor: 'Du tar en kula utan att titta. Hur stor är sannolikheten att den är röd? Svara i enklaste form.', mallar: [
        { p: { a: '2..9', b: '2..9' }, v: 'a!=b', t: '{a} röda och {b} blå', s: '{r(a/(a+b))}', l: '⟦{a}|{a} + {b}⟧ = {f(a,a+b)} = {r(a/(a+b))}' },
        { p: { a: '2..8', b: '2..6', c: '2..6' }, v: 'b!=c', t: '{a} röda, {b} blå och {c} gula', s: '{r(a/(a+b+c))}', l: '⟦{a}|{a} + {b} + {c}⟧ = {f(a,a+b+c)} = {r(a/(a+b+c))}' }] },
      'sa8-ber-2': { gor: 'P är sannolikheten att något händer. Hur stor är sannolikheten att det inte händer?', mallar: [
        { p: { b: '5..12', a: '1..11' }, v: 'a<b && gcd(a,b)==1', t: 'P = {f(a,b)}', s: '{f(b-a,b)}', l: '1 − {f(a,b)} = {f(b-a,b)}' },
        { p: { a: '5..95' }, v: 'a!=50', t: 'P = {a} %', s: '{100-a} %', l: '100 % − {a} % = {100-a} %' },
        { p: { a: '1..9' }, v: 'a!=5', t: 'P = {n(a/10)}', s: '{n((10-a)/10)}', l: '1 − {n(a/10)} = {n((10-a)/10)}' }] }
    },
    exempel: {
      'sa8-ber-1': { p: { a: '2..9', b: '2..9' }, v: 'a!=b && gcd(a,b)>1', t: '{a} röda och {b} blå', s: '{r(a/(a+b))}',
        l: '{a} + {b} = {a+b} ¦ Räkna först hur många kulor det finns sammanlagt. Så många möjliga utfall finns det.\nP = ⟦{a}|{a+b}⟧ ¦ {a} av dem är röda. Skriv de gynnsamma utfallen i täljaren och de möjliga i nämnaren.\n= {r(a/(a+b))} ¦ Förkorta.' },
      'sa8-ber-2': { p: { b: '5..12', a: '1..11' }, v: 'a<b && gcd(a,b)==1 && a*2!=b', t: 'P = {f(a,b)}', s: '{f(b-a,b)}',
        l: '1 − {f(a,b)} ¦ Antingen händer det eller så händer det inte. Tillsammans är sannolikheterna 1, alltså 100 %.\n= {f(b,b)} − {f(a,b)} ¦ Skriv 1 som ett bråk med samma nämnare.\n= {f(b-a,b)} ¦ ' }
    },
    text: [
      { kraver: 'sa8-ber-1', p: { a: '2..8', b: '3..9', c: '2..6' }, v: 'a!=b && b!=c', t: 'I en skål ligger {a} hallonkolor, {b} lakritskolor och {c} chokladkolor. Du tar en utan att titta. Hur stor är sannolikheten att du får en lakritskola?', s: '{r(b/(a+b+c))}', l: '⟦{b}|{a} + {b} + {c}⟧ = {r(b/(a+b+c))}' },
      { kraver: 'sa8-ber-1', p: { k: '3..6' }, t: 'Du kastar en vanlig tärning. Hur stor är sannolikheten att den visar {k} eller mer?', s: '{r((7-k)/6)}', l: '{f(7-k,6)} = {r((7-k)/6)}' },
      { kraver: 'sa8-ber-1', p: { q: '5,8,10,12,15,20', k: '200,300,500' }, t: 'Bland {k} lotter finns {q*k/100} vinstlotter. Hur stor är sannolikheten att en lott ger vinst? Svara i procent.', s: '{q} %', l: '⟦{q*k/100}|{k}⟧ = ⟦{q}|100⟧ = {q} %' },
      { kraver: 'sa8-ber-2', p: { a: '10,15,20,30,35,40,60,65,70,75,80,90' }, t: 'Sannolikheten för regn i morgon är {a} %. Hur stor är sannolikheten att det inte regnar?', s: '{100-a} %', l: '100 % − {a} % = {100-a} %' },
      { kraver: 'sa8-ber-2', p: { a: '2..5', n: '20,24,30' }, t: 'I en klass går {n} elever. Läraren lottar vem som ska redovisa först. {a} elever är med i samma grupp. Hur stor är sannolikheten att ingen i gruppen blir lottad?', s: '{r((n-a)/n)}', l: '1 − {f(a,n)} = {f(n-a,n)} = {r((n-a)/n)}' }
    ]
  },
  'sa8-upp': {
    gor: 'Lös problemet.',
    start: { 'sa8-upp-3': 3 },
    ovning: {
      'sa8-upp-1': { gor: 'Du tar en kula, lägger tillbaka den och tar en till. Hur stor är sannolikheten att båda är röda? Svara i enklaste form.', mallar: [
        { p: { a: '2..7', b: '2..7', N: '=a+b' }, v: 'a!=b', t: '{a} röda och {b} blå', s: '{r(a*a/(N*N))}', l: '{f(a,N)} · {f(a,N)} = {f(a*a,N*N)}' }] },
      'sa8-upp-2': { gor: 'Du tar två kulor utan att lägga tillbaka. Hur stor är sannolikheten att båda är röda? Svara i enklaste form.', mallar: [
        { p: { a: '2..7', b: '2..6', N: '=a+b' }, t: '{a} röda och {b} blå', s: '{r(a*(a-1)/(N*(N-1)))}', l: '{f(a,N)} · {f(a-1,N-1)} = {f(a*(a-1),N*(N-1))}' }] }
    },
    exempel: {
      'sa8-upp-1': { p: { a: '2..5', b: '2..6', N: '=a+b' }, v: 'gcd(a,N)==1', t: '{a} röda och {b} blå', s: '{f(a*a,N*N)}',
        l: '{f(a,N)} ¦ Så stor är sannolikheten att den första är röd. Kulan läggs tillbaka, så det är samma sannolikhet nästa gång.\n{f(a,N)} · {f(a,N)} ¦ Båda ska hända. Då multipliceras sannolikheterna.\n= {f(a*a,N*N)} ¦ ' },
      'sa8-upp-2': { p: { a: '3..6', b: '2..6', N: '=a+b' }, v: 'a!=b && gcd(a*(a-1),N*(N-1))>1', t: '{a} röda och {b} blå', s: '{r(a*(a-1)/(N*(N-1)))}',
        l: '{f(a,N)} ¦ Så stor är sannolikheten att den första är röd.\n{f(a-1,N-1)} ¦ Nu är det en röd kula mindre och en kula mindre totalt.\n{f(a,N)} · {f(a-1,N-1)} = {f(a*(a-1),N*(N-1))} ¦ Båda ska hända. Då multipliceras sannolikheterna.\n= {r(a*(a-1)/(N*(N-1)))} ¦ Förkorta.' },
      'sa8-upp-3': { p: { a: '2..5', b: '2..5', N: '=a+b' }, v: 'a!=b', t: 'Du tar två kulor utan att lägga tillbaka. Hur stor är sannolikheten att de har olika färg?', s: '{r(2*a*b/(N*(N-1)))}',
        l: '{f(a,N)} · {f(b,N-1)} = {f(a*b,N*(N-1))} ¦ Följ grenarna för röd och sedan blå. Multiplicera längs grenarna.\n{f(b,N)} · {f(a,N-1)} = {f(a*b,N*(N-1))} ¦ Det kan också bli blå först och sedan röd.\n{f(a*b,N*(N-1))} + {f(a*b,N*(N-1))} = {f(2*a*b,N*(N-1))} ¦ Båda vägarna ger olika färg, så addera dem.\n= {r(2*a*b/(N*(N-1)))} ¦ Förkorta om det går.',
        fig: { typ: 'tree', tree: 'Röd: {a}/{N}\n  Röd: {a-1}/{N-1}\n  Blå: {b}/{N-1}\nBlå: {b}/{N}\n  Röd: {a}/{N-1}\n  Blå: {b-1}/{N-1}', mk: 'Röd = röd\nBlå = blå', uo: '0', jp: '0', fk: '0' } }
    },
    text: [
      { kraver: 'sa8-upp-1', p: { k: '1..6', j: '1..6' }, v: 'k!=j', t: 'Du kastar en tärning två gånger. Hur stor är sannolikheten att den visar {k} första gången och {j} andra gången?', s: '⟦1|36⟧', l: '⟦1|6⟧ · ⟦1|6⟧ = ⟦1|36⟧' },
      { kraver: 'sa8-upp-1', p: { k: '3,4,5', N: '=2^k' }, t: 'Du singlar slant {k} gånger. Hur stor är sannolikheten att det blir klave varje gång?', s: '⟦1|{N}⟧', l: 'Multiplicera ⟦1|2⟧ med sig självt, {k} faktorer.\n(⟦1|2⟧)⟪{k}⟫ = ⟦1|{N}⟧' },
      { kraver: 'sa8-upp-1', p: { a: '6..9' }, t: 'En basketspelare sätter {a*10} % av sina straffkast. Hur stor är sannolikheten att spelaren sätter två i rad? Svara i procent.', s: '{a*a} %', l: '{n(a/10)} · {n(a/10)} = {n(a*a/100)} = {a*a} %' },
      { kraver: 'sa8-upp-2', p: { a: '3..6', b: '2..5', N: '=a+b' }, v: 'a!=b', t: 'I en grupp går {a} elever i 8A och {b} elever i 8B. Två av dem lottas. Hur stor är sannolikheten att båda går i 8A?', s: '{r(a*(a-1)/(N*(N-1)))}', l: '{f(a,N)} · {f(a-1,N-1)} = {f(a*(a-1),N*(N-1))} = {r(a*(a-1)/(N*(N-1)))}' },
      { kraver: 'sa8-upp-2', p: { a: '2..4', b: '5..8', N: '=a+b' }, t: 'I ett paket ligger {N} batterier. {a} av dem är urladdade. Du tar två utan att titta. Hur stor är sannolikheten att båda fungerar?', s: '{r(b*(b-1)/(N*(N-1)))}', l: '{b} batterier fungerar.\n{f(b,N)} · {f(b-1,N-1)} = {f(b*(b-1),N*(N-1))} = {r(b*(b-1)/(N*(N-1)))}' }
    ]
  },
  'sa8-komb': {
    gor: 'Lös problemet.',
    start: { 'sa8-komb-1': 4, 'sa8-komb-2': 4, 'sa8-komb-3': 4 },
    brett: ['sa8-komb-1', 'sa8-komb-2', 'sa8-komb-3'],
    ovning: {
      'sa8-komb-1': { gor: 'Hur många olika kombinationer finns det?', mallar: [
        { p: { a: '3..8', b: '2..6' }, v: 'a!=b', t: '{a} tröjor och {b} par byxor', s: '{a*b}', l: '{a} · {b} = {a*b}' },
        { p: { a: '2..4', b: '3..6', c: '2..4' }, t: '{a} förrätter, {b} varmrätter och {c} efterrätter', s: '{a*b*c}', l: '{a} · {b} · {c} = {a*b*c}' },
        { p: { a: '4..9', b: '2..4' }, t: 'Glass med {a} smaker och {b} sorters strössel, en av varje', s: '{a*b}', l: '{a} · {b} = {a*b}' },
        { p: { a: '3..6', b: '3..5', c: '2..3' }, t: 'Cyklar i {a} färger, {b} storlekar och {c} modeller', s: '{a*b*c}', l: '{a} · {b} · {c} = {a*b*c}' }] },
      'sa8-komb-2': { gor: 'På hur många sätt går det?', mallar: [
        { p: { k: '3,4,5', s: '=if(k==3,6,if(k==4,24,120))', A: '|3 · 2 · 1', B: '|4 · 3 · 2 · 1', C: '|5 · 4 · 3 · 2 · 1' }, t: 'Ställa {k} böcker i rad på en hylla', s: '{s}', l: '{if(k==3,A,if(k==4,B,C))} = {s}' },
        { p: { k: '3,4,5', s: '=if(k==3,6,if(k==4,24,120))', A: '|3 · 2 · 1', B: '|4 · 3 · 2 · 1', C: '|5 · 4 · 3 · 2 · 1' }, t: 'Ordna {k} personer i en kö', s: '{s}', l: '{if(k==3,A,if(k==4,B,C))} = {s}' },
        { p: { n: '5..9' }, t: 'Dela ut guld, silver och brons bland {n} löpare', s: '{n*(n-1)*(n-2)}', l: '{n} · {n-1} · {n-2} = {n*(n-1)*(n-2)}' },
        { p: { n: '6..12' }, t: 'Välja en ordförande och en sekreterare bland {n} personer', s: '{n*(n-1)}', l: '{n} · {n-1} = {n*(n-1)}' }] },
      'sa8-komb-3': { gor: 'Räkna ut antalet.', mallar: [
        { p: { k: '4..12' }, t: '{k} personer skakar hand med varandra en gång. Hur många handskakningar blir det?', s: '{k*(k-1)/2}', l: '⟦{k} · {k-1}|2⟧ = {k*(k-1)/2}' },
        { p: { k: '4..10' }, t: '{k} lag möter varandra en gång. Hur många matcher blir det?', s: '{k*(k-1)/2}', l: '⟦{k} · {k-1}|2⟧ = {k*(k-1)/2}' },
        { p: { k: '5..12' }, t: 'Två av {k} elever ska väljas till elevrådet. Hur många olika par finns det?', s: '{k*(k-1)/2}', l: '⟦{k} · {k-1}|2⟧ = {k*(k-1)/2}' },
        { p: { k: '4..9' }, t: 'Du väljer två olika glassmaker av {k}. Ordningen spelar ingen roll. Hur många val finns det?', s: '{k*(k-1)/2}', l: '⟦{k} · {k-1}|2⟧ = {k*(k-1)/2}' }] }
    },
    exempel: {
      'sa8-komb-1': { p: { a: '3..6', b: '2..4', c: '2..3' }, v: 'a!=b', t: '{a} tröjor, {b} par byxor och {c} par skor', s: '{a*b*c}',
        l: '{a} · {b} = {a*b} ¦ Till var och en av de {a} tröjorna finns {b} par byxor att välja.\n{a*b} · {c} = {a*b*c} ¦ Varje sådan kombination kan få {c} olika par skor. Man multiplicerar antalet val.' },
      'sa8-komb-2': { p: { k: '4' }, t: 'Ställa {k} böcker i rad på en hylla', s: '24',
        l: '4 ¦ Den första platsen har 4 böcker att välja mellan.\n4 · 3 ¦ Till nästa plats finns 3 böcker kvar.\n4 · 3 · 2 · 1 = 24 ¦ Fortsätt tills det bara är en bok kvar.' },
      'sa8-komb-3': { p: { k: '5..10' }, t: '{k} personer skakar hand med varandra en gång. Hur många handskakningar blir det?', s: '{k*(k-1)/2}',
        l: '{k} · {k-1} = {k*(k-1)} ¦ Var och en av de {k} personerna skakar hand med {k-1} andra.\n⟦{k*(k-1)}|2⟧ = {k*(k-1)/2} ¦ Då har varje handskakning räknats två gånger, en gång för varje person. Dela med 2.' }
    },
    text: [
      { kraver: 'sa8-komb-1', p: { a: '2..4' }, t: 'En kod har {a} siffror. Varje siffra kan vara 0 till 9. Hur många olika koder finns det?', s: '{st(10^a)}', l: '10 val för varje siffra, alltså 10⟪{a}⟫ = {st(10^a)}' },
      { kraver: 'sa8-komb-1', p: { a: '4..8', b: '3..6' }, v: 'a!=b', t: 'En pizzeria säljer {a} sorters pizza i tre storlekar med {b} olika såser. Hur många olika beställningar kan man göra?', s: '{a*b*3}', l: '{a} · 3 · {b} = {a*b*3}' },
      { kraver: 'sa8-komb-2', p: { a: '1..3', b: '4..6', c: '7..9' }, t: 'Hur många olika tresiffriga tal kan du bilda av siffrorna {a}, {b} och {c} om varje siffra används en gång? Skriv alla.', s: '6', l: '3 · 2 · 1 = 6\nTalen är {a}{b}{c}, {a}{c}{b}, {b}{a}{c}, {b}{c}{a}, {c}{a}{b} och {c}{b}{a}.' },
      { kraver: 'sa8-komb-3', p: { k: '4..8' }, t: 'I en serie möter {k} lag varandra två gånger, en gång hemma och en gång borta. Hur många matcher blir det?', s: '{k*(k-1)}', l: '{k} · {k-1} = {k*(k-1)}' }
    ]
  },

  /* ---------- Statistik ---------- */
  'st7-lage': {
    gor: 'Lös problemet.',
    ovning: {
      'st7-lage-1': { gor: 'Räkna ut medelvärdet.', mallar: [
        { p: { a: '1..12', b: '1..12', c: '1..12', d: '1..12', m: '3..10', e: '=5*m-a-b-c-d' }, v: 'e>0 && e<=15', t: '{a}, {b}, {c}, {d}, {e}', s: '{m}', l: '⟦{a} + {b} + {c} + {d} + {e}|5⟧ = ⟦{5*m}|5⟧ = {m}' },
        { p: { a: '1..15', b: '1..15', c: '1..15', m: '4..12', d: '=4*m-a-b-c' }, v: 'd>0 && d<=20', t: '{a}, {b}, {c}, {d}', s: '{m}', l: '⟦{a} + {b} + {c} + {d}|4⟧ = ⟦{4*m}|4⟧ = {m}' }] },
      'st7-lage-2': { gor: 'Bestäm medianen.', mallar: [
        { p: { a: '1..5', b: 'a+1..a+4', c: 'b+1..b+4', d: 'c+1..c+4', e: 'd+1..d+5' }, t: '{c}, {a}, {e}, {b}, {d}', s: '{c}', l: 'I storleksordning: {a}, {b}, {c}, {d}, {e}' },
        { p: { a: '1..5', b: 'a+1..a+4', c: 'b+1..b+4', d: 'c+1..c+4', e: 'd+1..d+5' }, t: '{e}, {b}, {a}, {d}, {c}', s: '{c}', l: 'I storleksordning: {a}, {b}, {c}, {d}, {e}' },
        { p: { a: '1..5', b: 'a+1..a+4', c: 'b+1..b+4', d: 'c+1..c+5' }, v: 'a+d!=b+c', t: '{c}, {a}, {d}, {b}', s: '{n((b+c)/2)}', l: 'I storleksordning: {a}, {b}, {c}, {d}\n⟦{b} + {c}|2⟧ = {n((b+c)/2)}' }] },
      'st7-lage-3': { gor: 'Räkna ut variationsbredden.', mallar: [
        { p: { a: '1..9', b: 'a+1..a+6', c: 'b+1..b+6', d: 'c+1..c+6' }, v: 'd-a!=c', t: '{b}, {d}, {a}, {c}', s: '{d-a}', l: '{d} − {a} = {d-a}' },
        { p: { a: '-9..-1', b: 'a+1..a+6', c: 'b+1..b+6', d: '=c+5' }, v: 'd>0 && b!=0 && c!=0', t: '{n(c)}, {n(a)}, {d}, {n(b)}', s: '{d-a}', l: '{d} − ({n(a)}) = {d-a}' }] },
      'st7-lage-4': { gor: 'Medelvärdet är givet. Räkna ut talet som saknas.', mallar: [
        { p: { m: '4..12', a: '1..15', b: '1..15', c: '1..15', d: '=4*m-a-b-c' }, v: 'd>0 && d!=m', t: '{a}, {b}, {c}, ▢ med medelvärdet {m}', s: '{d}', l: '4 · {m} = {4*m}\n{4*m} − {a} − {b} − {c} = {d}' },
        { p: { m: '4..12', a: '1..15', b: '1..15', d: '=3*m-a-b' }, v: 'd>0 && d!=m', t: '{a}, ▢, {b} med medelvärdet {m}', s: '{d}', l: '3 · {m} = {3*m}\n{3*m} − {a} − {b} = {d}' }] }
    },
    exempel: {
      'st7-lage-1': { p: { a: '1..12', b: '1..12', c: '1..12', m: '4..9', d: '=4*m-a-b-c' }, v: 'd>0 && d<=15 && a!=b && b!=c && m!=4 && d!=a', t: '{a}, {b}, {c}, {d}', s: '{m}',
        l: '{a} + {b} + {c} + {d} = {4*m} ¦ Addera alla talen.\n⟦{4*m}|4⟧ = {m} ¦ Det är fyra tal, så dela summan med 4. Medelvärdet är vad alla hade fått om man delat lika.' },
      'st7-lage-2': { p: { a: '1..5', b: 'a+1..a+4', c: 'b+1..b+4', d: 'c+1..c+5' }, v: 'a+d!=b+c && c-b>1', t: '{c}, {a}, {d}, {b}', s: '{n((b+c)/2)}',
        l: '{a}, {b}, {c}, {d} ¦ Skriv talen i storleksordning först. Medianen är talet i mitten.\n⟦{b} + {c}|2⟧ = {n((b+c)/2)} ¦ Här är det ett jämnt antal tal, så två tal står i mitten. Medianen är medelvärdet av dem.' },
      'st7-lage-3': { p: { a: '2..9', b: 'a+1..a+6', c: 'b+1..b+6', d: 'c+1..c+6' }, v: 'd-a!=c && d-a!=b', t: '{b}, {d}, {a}, {c}', s: '{d-a}',
        l: '{d} och {a} ¦ Leta upp det största och det minsta talet.\n{d} − {a} = {d-a} ¦ Skillnaden mellan dem visar hur utspridda talen är.' },
      'st7-lage-4': { p: { m: '5..12', a: '1..15', b: '1..15', c: '1..15', d: '=4*m-a-b-c' }, v: 'd>0 && d!=m && a!=b && b!=c', t: '{a}, {b}, {c}, ▢ med medelvärdet {m}', s: '{d}',
        l: '4 · {m} = {4*m} ¦ Räkna baklänges. Fyra tal med medelvärdet {m} har summan {4*m}.\n{a} + {b} + {c} = {a+b+c} ¦ Så mycket är de tre talen tillsammans.\n{4*m} − {a+b+c} = {d} ¦ Resten är talet som saknas.' }
    },
    text: [
      { kraver: 'st7-lage-1', p: { m: '15..30', a: '10..35', b: '10..35', c: '10..35', d: '=4*m-a-b-c' }, v: 'd>8 && d<40', t: 'Leo cyklar till träningen fyra gånger. Det tar {a}, {b}, {c} och {d} minuter. Hur lång tid tar det i genomsnitt?', s: '{m} minuter', l: '⟦{a} + {b} + {c} + {d}|4⟧ = ⟦{4*m}|4⟧ = {m} minuter' },
      { kraver: 'st7-lage-2', p: { a: '20,22,24', b: '26,27,28', c: '30,31', d: '33,35', e: '150,180,250' }, t: 'Fem kompisar har {c}, {e}, {a}, {d} och {b} kr. Vilken är medianen? Varför passar den bättre än medelvärdet här?', s: '{c} kr', l: 'I storleksordning: {a}, {b}, {c}, {d}, {e}\nMedelvärdet dras upp av en person som har mycket mer än de andra.' },
      { kraver: 'st7-lage-3', p: { a: '2..9', b: '1..6' }, t: 'Under en vecka var den lägsta temperaturen −{a} °C och den högsta {b} °C. Hur stor var variationsbredden?', s: '{a+b} grader', l: '{b} − (−{a}) = {a+b} grader' },
      { kraver: 'st7-lage-4', p: { m: '12..18', a: '8..20', b: '8..20', d: '=3*m-a-b' }, v: 'd>5 && d<=25 && d!=m', t: 'Alva har fått {a} och {b} poäng på två prov. Hur många poäng behövs på det tredje provet för att medelvärdet ska bli {m}?', s: '{d} poäng', l: '3 · {m} = {3*m}\n{3*m} − {a} − {b} = {d} poäng' },
      { kraver: 'st7-lage-4', p: { m: '5..9', k: '5..9' }, v: 'm!=k', t: 'Hitta på fem olika tal som har medianen {k} och medelvärdet {m}. Förklara hur du tänker.', s: 'Till exempel: talet {k} i mitten och summan {5*m}', l: '5 · {m} = {5*m}, så stor ska summan vara.' }
    ]
  },
  'st7-diag': {
    gor: 'Lös problemet.',
    start: { 'st7-diag-1': 3, 'st7-diag-2': 3, 'st7-diag-3': 3 },
    ovning: { 'st7-diag-3': { gor: 'Använd figuren.', mallar: [
      { p: { a: '1..6', b: '1..6', c: '1..6', d: '1..6', N: '=a+b+c+d' }, v: 'N%2==1', t: 'Vilken är medianen för antalet syskon?', s: '{if(a>N/2,0,if(a+b>N/2,1,if(a+b+c>N/2,2,3)))}', l: '{N} elever har svarat. Medianen är värde nummer {(N+1)/2} i storleksordning.',
        fig: { typ: 'stapel', kat: '0;1;2;3', val: '{a};{b};{c};{d}', max: '7', steg: '1', yn: 'Antal elever', xn: 'Antal syskon' } },
      { p: { a: '1..6', b: '1..6', c: '1..6', d: '1..6', M: '=max(max(a,b),max(c,d))' }, v: 'a!=b && a!=c && a!=d && b!=c && b!=d && c!=d', t: 'Vilket är typvärdet för antalet syskon?', s: '{if(a==M,0,if(b==M,1,if(c==M,2,3)))}', l: 'Den högsta stapeln visar {M} elever.',
        fig: { typ: 'stapel', kat: '0;1;2;3', val: '{a};{b};{c};{d}', max: '7', steg: '1', yn: 'Antal elever', xn: 'Antal syskon' } }] } },
    exempel: {
      'st7-diag-1': { p: { a: '1..9', b: '1..9', c: '1..9', d: '1..9' }, v: 'a!=b && a!=c && a!=d && b!=c && b!=d && c!=d && b>a+1', t: 'Hur många fler elever har valt hund än katt?', s: '{b-a}',
        l: '{b} och {a} ¦ Läs av hur hög stapeln är för hund och för katt.\n{b} − {a} = {b-a} ¦ Hur många fler betyder skillnaden mellan dem.',
        fig: { typ: 'stapel', kat: 'Katt;Hund;Fågel;Fisk', val: '{a};{b};{c};{d}', max: '10', steg: '1', yn: 'Antal elever' } },
      'st7-diag-2': { p: { a: '2..6', b: '2..6', c: '2..6', d: '2..6', N: '=a+b+c+d', S: '=b+2*c+3*d' }, v: 'S%N==0 || S*2%N==0 || S*10%N==0', t: 'Vilket är medelvärdet av antalet syskon?', s: '{n(S/N)}',
        l: '{a} + {b} + {c} + {d} = {N} ¦ Stapelns höjd visar antalet elever. Så många har svarat.\n{a} · 0 + {b} · 1 + {c} · 2 + {d} · 3 = {S} ¦ Så många syskon har de tillsammans. {c} elever har 2 syskon var, och så vidare.\n⟦{S}|{N}⟧ = {n(S/N)} ¦ Dela antalet syskon med antalet elever.',
        fig: { typ: 'stapel', kat: '0;1;2;3', val: '{a};{b};{c};{d}', max: '7', steg: '1', yn: 'Antal elever', xn: 'Antal syskon' } },
      'st7-diag-3': { p: { a: '1..6', b: '1..6', c: '1..6', d: '1..6', N: '=a+b+c+d', M: '=(N+1)/2' }, v: 'N%2==1 && a+b<M && a+b+c>=M', t: 'Vilken är medianen för antalet syskon?', s: '2',
        l: '{a} + {b} + {c} + {d} = {N} ¦ Så många elever har svarat.\nVärde nummer {M} ¦ Medianen är det mittersta värdet när alla {N} står i storleksordning.\n{a} + {b} = {a+b} ¦ Räkna staplarna från vänster. De två första räcker till värde nummer {a+b}. Det mittersta ligger alltså i nästa stapel.\n2 ¦ Medianen är antalet syskon, inte stapelns höjd.',
        fig: { typ: 'stapel', kat: '0;1;2;3', val: '{a};{b};{c};{d}', max: '7', steg: '1', yn: 'Antal elever', xn: 'Antal syskon' } }
    },
    text: [
      { kraver: 'st7-diag-1', p: { a: '3..9', b: '3..9', c: '3..9' }, v: 'a!=b && b!=c && a!=c', t: 'I en klass åker {a} elever buss, {b} cyklar och {c} går till skolan. Rita ett stapeldiagram. Hur många elever är det?', s: '{a+b+c} elever', l: '{a} + {b} + {c} = {a+b+c} elever' },
      { kraver: 'st7-diag-1', p: { a: '40..60' }, t: 'I ett stapeldiagram börjar y-axeln på {a} i stället för på 0. Hur kan det lura den som läser?', s: 'Små skillnader ser mycket större ut än de är', l: '' },
      { kraver: 'st7-diag-2', p: { a: '2..5', b: '2..5', c: '2..5', N: '=a+b+c', S: '=b+2*c' }, v: 'S%N==0 || S*2%N==0 || S*10%N==0', t: 'Ett lag har spelat {N} matcher. I {a} matcher gjorde de 0 mål, i {b} gjorde de 1 mål och i {c} gjorde de 2 mål. Hur många mål gjorde de i genomsnitt?', s: '{n(S/N)} mål', l: '⟦{a} · 0 + {b} · 1 + {c} · 2|{N}⟧ = ⟦{S}|{N}⟧ = {n(S/N)} mål' },
      { kraver: 'st7-diag-3', p: { a: '2..5', b: '7..9', c: '2..5' }, t: '{a} elever har storlek 37 i skor, {b} har 38 och {c} har 39. Vilket är typvärdet?', s: 'Storlek 38', l: 'Storlek 38 är vanligast.' }
    ]
  },
  'st9-lada': {
    gor: 'Lös problemet.',
    start: { 'st9-lada-1': 4, 'st9-lada-2': 4, 'st9-lada-3': 3 },
    ovning: {
      'st9-lada-1': { gor: 'Bestäm undre kvartilen, medianen och övre kvartilen.', mallar: [
        { p: { a: '1..5', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: '{a}, {b}, {c}, {d}, {e}, {f}, {g}', s: '{b}, {d} och {f}' },
        { p: { a: '1..5', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: '{d}, {a}, {g}, {b}, {f}, {c}, {e}', s: '{b}, {d} och {f}', l: 'I storleksordning: {a}, {b}, {c}, {d}, {e}, {f}, {g}' }] },
      'st9-lada-2': { gor: 'Räkna ut kvartilavståndet.', mallar: [
        { p: { a: '1..5', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: '{a}, {b}, {c}, {d}, {e}, {f}, {g}', s: '{f-b}', l: '{f} − {b} = {f-b}' },
        { p: { a: '1..5', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: '{e}, {b}, {d}, {g}, {a}, {f}, {c}', s: '{f-b}', l: 'I storleksordning: {a}, {b}, {c}, {d}, {e}, {f}, {g}\n{f} − {b} = {f-b}' }] }
    },
    exempel: {
      'st9-lada-1': { p: { a: '1..5', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: '{d}, {a}, {g}, {b}, {f}, {c}, {e}', s: '{b}, {d} och {f}',
        l: '{a}, {b}, {c}, {d}, {e}, {f}, {g} ¦ Skriv talen i storleksordning.\n{d} ¦ Medianen är talet i mitten. Det står tre tal på varje sida.\n{b} ¦ Undre kvartilen är mitten av den undre halvan: {a}, {b}, {c}.\n{f} ¦ Övre kvartilen är mitten av den övre halvan: {e}, {f}, {g}.\n{b}, {d} och {f} ¦ ' },
      'st9-lada-2': { p: { a: '1..5', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: '{a}, {b}, {c}, {d}, {e}, {f}, {g}', s: '{f-b}',
        l: '{b} och {f} ¦ Bestäm undre och övre kvartilen. De ligger mitt i varsin halva, på var sida om medianen {d}.\n{f} − {b} = {f-b} ¦ Kvartilavståndet är skillnaden. Där ryms den mittersta hälften av talen.' },
      'st9-lada-3': { p: { a: '1..4', b: 'a+2..a+4', c: 'b+2..b+4', d: 'c+2..c+5', e: 'd+2..d+4' }, v: 'e<=20', t: 'Hur stort är kvartilavståndet?', s: '{d-b}',
        l: '{b} ¦ Lådans vänstra kant är undre kvartilen.\n{d} ¦ Lådans högra kant är övre kvartilen. Strecket inne i lådan är medianen.\n{d} − {b} = {d-b} ¦ Kvartilavståndet är hur bred lådan är.',
        fig: { typ: 'lada', a: '{a}', b: '{b}', c: '{c}', d: '{d}', e: '{e}', max: '20' } }
    },
    text: [
      { kraver: 'st9-lada-1', p: { a: '10..14', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: 'Sju elever fick {c}, {g}, {a}, {e}, {b}, {f} och {d} poäng på ett test. Rita ett låddiagram.', s: 'Minst {a}, kvartiler {b} och {f}, median {d}, störst {g}', l: 'I storleksordning: {a}, {b}, {c}, {d}, {e}, {f}, {g}' },
      { kraver: 'st9-lada-1', p: { q: '12,14,15,18', n: '20,24,28,32' }, t: '{n} elever gjorde ett prov. Övre kvartilen var {q} poäng. Ungefär hur många elever fick {q} poäng eller mer?', s: 'Ungefär {n/4} elever', l: 'En fjärdedel ligger ovanför övre kvartilen.\n⟦{n}|4⟧ = {n/4}' },
      { kraver: 'st9-lada-2', p: { m: '12..18', a: '2..4', b: '7..10' }, t: 'Klass 9A och 9B har samma median på ett prov, {m} poäng. 9A har kvartilavståndet {a} och 9B har {b}. Vad säger det om klasserna?', s: 'Resultaten är mer utspridda i 9B', l: '' },
      { kraver: 'st9-lada-2', p: { b: '20..35', k: '5..15' }, v: 'b!=k', t: 'Ett låddiagram över åldrar har undre kvartilen {b} år och kvartilavståndet {k} år. Vilken är den övre kvartilen?', s: '{b+k} år', l: '{b} + {k} = {b+k} år' }
    ]
  }
});
