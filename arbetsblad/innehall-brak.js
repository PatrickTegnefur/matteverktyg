/* Lösta exempel och textproblem för bråk och procent. Skrivs på samma sätt som i innehall.js. */
Object.assign(Innehall, {
  /* ---------- Bråk ---------- */
  'b7-delen': {
    gor: 'Lös problemet.',
    exempel: {
      'b7-delen-1': { p: { b: '3..8', x: '4..12' }, v: 'b!=x', t: '{f(1,b)} av {b*x}', s: '{x}',
        l: '= ⟦{b*x}|{b}⟧ ¦ {f(1,b)} är en av {b} lika stora delar. Dividera med {b}.\n= {x} ¦ ' },
      'b7-delen-2': { p: { b: '4..9', a: '2..b-1', x: '3..12' }, v: 'gcd(a,b)==1 && x!=a && x!=b', t: '{f(a,b)} av {b*x}', s: '{a*x}',
        l: '⟦{b*x}|{b}⟧ = {x} ¦ Börja med att räkna ut hur mycket en del är. Nämnaren är {b}, så dividera med {b}.\n{a} · {x} = {a*x} ¦ Täljaren är {a}, så det ska vara {a} sådana delar.' }
    },
    text: [
      { kraver: 'b7-delen-1', p: { b: '3..6', x: '4..9' }, t: 'I en klass går {b*x} elever. {f(1,b)} av dem åker buss till skolan. Hur många åker buss?', s: '{x} elever', l: '⟦{b*x}|{b}⟧ = {x} elever' },
      { kraver: 'b7-delen-1', p: { b: '3..5', x: '30..90' }, t: 'En jacka kostar {b*x*10} kr. På rean sänks priset med {f(1,b)}. Hur många kronor sänks priset?', s: '{x*10} kr', l: '⟦{b*x*10}|{b}⟧ = {x*10} kr' },
      { kraver: 'b7-delen-2', p: { b: '3..8', a: '2..b-1', x: '3..9' }, v: 'gcd(a,b)==1', t: 'I en ask finns {b*x} chokladbitar. {f(a,b)} av dem har nötter. Hur många bitar har nötter?', s: '{a*x} bitar', l: '⟦{b*x}|{b}⟧ = {x}\n{a} · {x} = {a*x} bitar' },
      { kraver: 'b7-delen-2', p: { b: '4,5,6', a: '2..b-1' }, v: 'gcd(a,b)==1', t: 'Hur många minuter är {f(a,b)} av en timme?', s: '{a*60/b} minuter', l: '⟦60|{b}⟧ = {60/b}\n{a} · {60/b} = {a*60/b} minuter' },
      { kraver: 'b7-delen-2', p: { b: '3..8', a: '2..b-1', x: '6..20' }, v: 'gcd(a,b)==1', t: 'Mira ska läsa en bok på {b*x} sidor och har läst {f(a,b)} av den. Hur många sidor är kvar?', s: '{b*x-a*x} sidor', l: '⟦{b*x}|{b}⟧ = {x}\n{a} · {x} = {a*x}\n{b*x} − {a*x} = {b*x-a*x} sidor' }
    ]
  },
  'b7-form': {
    gor: 'Lös problemet.',
    ovning: { 'b7-form-2': { gor: 'Förläng till den nya nämnaren.', mallar: [{ p: { b: '2..9', a: '1..b-1', k: '2..6' }, v: 'gcd(a,b)==1', t: '{f(a,b)} = ⟦▢|{b*k}⟧', s: '{f(a*k,b*k)}', l: '⟦{a} · {k}|{b} · {k}⟧ = {f(a*k,b*k)}' }] } },
    exempel: {
      'b7-form-1': { p: { b: '3..9', a: '2..b-1', k: '2..6' }, v: 'gcd(a,b)==1', t: '{f(a*k,b*k)}', s: '{f(a,b)}',
        l: '= ⟬⟦{a*k}|{k}⟧‖⟦{b*k}|{k}⟧⟭ ¦ Leta efter ett tal som går jämnt upp i både {a*k} och {b*k}. Dividera täljaren och nämnaren med {k}.\n= {f(a,b)} ¦ Inget tal större än 1 går jämnt upp i både {a} och {b}. Då är bråket i enklaste form.' },
      'b7-form-2': { p: { b: '3..9', a: '2..b-1', k: '2..6' }, v: 'gcd(a,b)==1', t: '{f(a,b)} = ⟦▢|{b*k}⟧', s: '{f(a*k,b*k)}',
        l: '= ⟦{a} · {k}|{b} · {k}⟧ ¦ {b} ska bli {b*k}, alltså {k} gånger så stort. Multiplicera täljaren och nämnaren med {k}.\n= {f(a*k,b*k)} ¦ Bråket är lika stort som förut, men skrivet med fler och mindre delar.' }
    },
    text: [
      { kraver: 'b7-form-1', p: { b: '3..6', a: '1..b-1', k: '4..6' }, v: 'gcd(a,b)==1 && b*k<=30', t: 'I en klass går {b*k} elever. {a*k} av dem har ett husdjur. Hur stor andel har ett husdjur? Svara med ett bråk i enklaste form.', s: '{f(a,b)}', l: '{f(a*k,b*k)} = {f(a,b)}' },
      { kraver: 'b7-form-1', p: { b: '3..8', a: '1..b-1', k: '3..9' }, v: 'gcd(a,b)==1', t: 'Ett fotbollslag har vunnit {a*k} av sina {b*k} matcher. Hur stor andel av matcherna har de vunnit? Svara med ett bråk i enklaste form.', s: '{f(a,b)}', l: '{f(a*k,b*k)} = {f(a,b)}' },
      { kraver: 'b7-form-1', p: { m: '5,10,12,15,20,24,36,40,45,48,50' }, t: 'Hur stor del av en timme är {m} minuter? Svara med ett bråk i enklaste form.', s: '{r(m/60)}', l: '{f(m,60)} = {r(m/60)}' },
      { kraver: 'b7-form-2', p: { b: '3,4,5,6', a: '1..b-1', k: '2..4' }, v: 'gcd(a,b)==1', t: 'En pizza är skuren i {b*k} lika stora bitar. Ali vill äta {f(a,b)} av pizzan. Hur många bitar är det?', s: '{a*k} bitar', l: '{f(a,b)} = {f(a*k,b*k)}\nDet är {a*k} av {b*k} bitar.' },
      { kraver: 'b7-form-2', p: { b: '2,4,5,10,20', a: '1..b-1' }, v: 'gcd(a,b)==1', t: 'Ett prov har 100 poäng. Sara fick {f(a,b)} av poängen. Hur många poäng fick Sara?', s: '{a*100/b} poäng', l: '{f(a,b)} = {f(a*100/b,100)}\nDet är {a*100/b} av 100 poäng.' }
    ]
  },
  'b7-jamf': {
    gor: 'Lös problemet. Visa hur du jämför.',
    exempel: {
      'b7-jamf-1': { p: { a: '2..5', b: 'a+1..8', d: 'b+1..12', u: '0,1' }, t: '{if(u,f(a,b),f(a,d))} eller {if(u,f(a,d),f(a,b))}', s: '{f(a,b)}',
        l: '{f(1,b)} > {f(1,d)} ¦ Täljarna är lika, så jämför hur stora delarna är. Ju mindre nämnare, desto större delar.\n{f(a,b)} > {f(a,d)} ¦ {a} stora delar är mer än {a} små delar.\n{f(a,b)} ¦ ' },
      'b7-jamf-2': { p: { b: '3..8', d: '3..8', a: '2..b-1', c: '2..d-1', L: '=lcm(b,d)' }, v: 'b%d!=0 && d%b!=0 && a!=c && L<=40 && gcd(a,b)==1 && gcd(c,d)==1 && a*d!=b*c', t: '{f(a,b)} eller {f(c,d)}', s: '{if(a/b>c/d,f(a,b),f(c,d))}',
        l: '{f(a,b)} = {f(a*L/b,L)} ¦ Skriv bråken med samma nämnare. Både {b} och {d} går jämnt upp i {L}. Förläng med {L/b}.\n{f(c,d)} = {f(c*L/d,L)} ¦ Förläng med {L/d}.\n{if(a/b>c/d,f(a,b),f(c,d))} ¦ Nu är delarna lika stora. Jämför täljarna: {max(a*L/b,c*L/d)} är mer än {min(a*L/b,c*L/d)}.' }
    },
    text: [
      { kraver: 'b7-jamf-1', p: { a: '2..4', b: 'a+1..6', d: 'b+1..10', u: '0,1', A: '|Leo', B: '|Noor' }, v: 'gcd(a,b)==1 && gcd(a,d)==1', t: 'Leo och Noor har varsin likadan chokladkaka. Leo äter {if(u,f(a,b),f(a,d))} av sin och Noor äter {if(u,f(a,d),f(a,b))} av sin. Vem äter mest?', s: '{if(u,A,B)}', l: 'Lika många delar, men {f(1,b)} är större än {f(1,d)}.' },
      { kraver: 'b7-jamf-1', p: { a: '2..4', b: 'a+1..6', d: 'b+1..10', u: '0,1', A: '|7A', B: '|7B' }, v: 'gcd(a,b)==1 && gcd(a,d)==1', t: 'I klass 7A cyklar {if(u,f(a,b),f(a,d))} av eleverna till skolan och i klass 7B cyklar {if(u,f(a,d),f(a,b))}. I vilken klass är andelen som cyklar störst?', s: '{if(u,A,B)}', l: 'Lika många delar, men {f(1,b)} är större än {f(1,d)}.' },
      { kraver: 'b7-jamf-2', p: { b: '3..6', d: '3..6', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)', A: '|Flaska A', B: '|Flaska B' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1 && a!=c && a/b!=c/d', t: 'Två lika stora flaskor är olika fulla. Flaska A är fylld till {f(c,d)} och flaska B till {f(a,b)}. I vilken flaska finns det mest?', s: '{if(c/d>a/b,A,B)}', l: 'A: {f(c,d)} = {f(c*L/d,L)}\nB: {f(a,b)} = {f(a*L/b,L)}' },
      { kraver: 'b7-jamf-2', p: { b: '4,5,8,10', d: '4,5,8,10', a: '2..b-1', c: '2..d-1', L: '=lcm(b,d)', A: '|Elin', B: '|Omar' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1 && a!=c && a/b!=c/d', t: 'Elin satte {f(a,b)} av sina straffkast och Omar satte {f(c,d)} av sina. Vem satte störst andel?', s: '{if(a/b>c/d,A,B)}', l: 'Elin: {f(a,b)} = {f(a*L/b,L)}\nOmar: {f(c,d)} = {f(c*L/d,L)}' },
      { kraver: 'b7-jamf-2', p: { b: '3,4,5,6', d: '3,4,5,6,8', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)', A: '|Tim', B: '|Maja' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1 && a!=c && a/b!=c/d', t: 'Vägen till badet är lika lång för Tim och Maja. Tim har gått {f(a,b)} av vägen och Maja {f(c,d)}. Vem har kortast väg kvar?', s: '{if(a/b>c/d,A,B)}', l: 'Tim: {f(a,b)} = {f(a*L/b,L)}\nMaja: {f(c,d)} = {f(c*L/d,L)}\nDen som har gått längst har kortast kvar.' }
    ]
  },
  'b7-dec': {
    gor: 'Lös problemet.',
    exempel: {
      'b7-dec-1': { p: { b: '4,5,20,25,50', a: '2..b-1' }, v: 'gcd(a,b)==1', t: '{f(a,b)}', s: '{n(a/b)}',
        l: '= ⟦{a} · {100/b}|{b} · {100/b}⟧ ¦ Gör om till hundradelar. {b} · {100/b} = 100, så förläng med {100/b}.\n= ⟦{a*100/b}|100⟧ ¦ \n= {n(a/b)} ¦ Hundradelar skrivs med två decimaler. En nolla sist behövs inte.' },
      'b7-dec-2': { p: { k: '12..98' }, v: 'k%10!=0 && gcd(k,100)>1', t: '{n(k/100)}', s: '{r(k/100)}',
        l: '= {f(k,100)} ¦ Två decimaler betyder hundradelar.\n= {r(k/100)} ¦ Förkorta. Dividera täljaren och nämnaren med {gcd(k,100)}.' }
    },
    text: [
      { kraver: 'b7-dec-1', p: { b: '4,5,10,20', a: '1..b-1' }, v: 'gcd(a,b)==1', t: 'I ett recept står det {f(a,b)} liter mjölk. Skriv mängden i decimalform.', s: '{n(a/b)} liter', l: '{f(a,b)} = {f(a*100/b,100)} = {n(a/b)} liter' },
      { kraver: 'b7-dec-1', p: { b: '4,5,20,25', a: '1..b-1', d: '1..9' }, v: 'gcd(a,b)==1 && abs(a/b-d/10)<1/5 && a/b!=d/10', t: 'Vad är störst: {f(a,b)} eller {n(d/10)}?', s: '{if(a/b>d/10,f(a,b),n(d/10))}', l: '{f(a,b)} = {n(a/b)}\nJämför {n(a/b)} med {n(d/10)}.' },
      { kraver: 'b7-dec-2', p: { k: '12..95' }, v: 'k%10!=0 && gcd(k,100)>1', t: 'En snigel kryper {n(k/100)} m. Skriv sträckan som ett bråk i enklaste form.', s: '{r(k/100)} m', l: '{f(k,100)} = {r(k/100)} m' },
      { kraver: 'b7-dec-2', p: { k: '15,25,35,45,55,65,75,85,95' }, t: 'En vattenflaska rymmer 1 liter. Det finns {n(k/100)} liter kvar i den. Hur stor del av flaskan är full? Svara med ett bråk i enklaste form.', s: '{r(k/100)}', l: '{f(k,100)} = {r(k/100)}' }
    ]
  },
  't7-brak': {
    gor: 'Lös problemet. Svara i enklaste form.',
    utan: ['t7-brak-7'],
    start: { 't7-brak-4': 0, 't7-brak-5': 0, 't7-brak-6': 0 },
    exempel: {
      't7-brak-1': { p: { b: '6,8,9,10,12', a: '1..b-2', c: '1..b-1' }, v: 'a!=c && a+c<b && gcd(a+c,b)>1', t: '{f(a,b)} + {f(c,b)}', s: '{r((a+c)/b)}',
        l: '= {f(a+c,b)} ¦ Nämnarna är lika, så delarna är lika stora. Addera täljarna och behåll nämnaren.\n= {r((a+c)/b)} ¦ Förkorta. Dividera täljaren och nämnaren med {gcd(a+c,b)}.' },
      't7-brak-2': { p: { b: '2,3,4,5', k: '2,3,4', d: '=b*k', a: '1..b-1', c: '1..d-1' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && a*k+c<d && gcd(a*k+c,d)==1', t: '{f(a,b)} + {f(c,d)}', s: '{r(a/b+c/d)}',
        l: '= {f(a*k,d)} + {f(c,d)} ¦ Börja med att ge bråken samma nämnare. {b} · {k} = {d}, så förläng det första bråket med {k}.\n= {f(a*k+c,d)} ¦ Addera täljarna och behåll nämnaren.' },
      't7-brak-3': { p: { b: '2,3,4,5', d: '3,4,5,7', a: '1..b-1', c: '1..d-1' }, v: 'gcd(b,d)==1 && gcd(a,b)==1 && gcd(c,d)==1 && a/b+c/d<1', t: '{f(a,b)} + {f(c,d)}', s: '{r(a/b+c/d)}',
        l: '= {f(a*d,b*d)} + {f(c*b,b*d)} ¦ Börja med att ge bråken samma nämnare. Förläng det första bråket med {d} och det andra med {b}. Då får båda nämnaren {b*d}.\n= {f(a*d+c*b,b*d)} ¦ Addera täljarna och behåll nämnaren.' },
      't7-brak-4': { p: { b: '4,6,8,9,10', d: '4,6,8,9,10,12', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)' }, v: 'b%d!=0 && d%b!=0 && gcd(b,d)>1 && L<=40 && gcd(a,b)==1 && gcd(c,d)==1 && a/b+c/d<1 && gcd(a*L/b+c*L/d,L)==1', t: '{f(a,b)} + {f(c,d)}', s: '{r(a/b+c/d)}',
        l: '= {f(a*L/b,L)} + {f(c*L/d,L)} ¦ {L} är det minsta tal som både {b} och {d} går jämnt upp i. Förläng det första bråket med {L/b} och det andra med {L/d}.\n= {f(a*L/b+c*L/d,L)} ¦ Addera täljarna och behåll nämnaren.' },
      't7-brak-5': { p: { h: '4..7', g: '1..h-2', b: '2,3,4,5,6', d: '2,3,4,5,6', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)', A: '=a*L/b', C: '=c*L/d' }, v: 'b%d!=0 && d%b!=0 && gcd(a,b)==1 && gcd(c,d)==1 && A<C && L<=20 && gcd(A+L-C,L)==1', t: '{h}{f(a,b)} − {g}{f(c,d)}', s: '{bl(h-g+a/b-c/d)}',
        l: '= {h}{f(A,L)} − {g}{f(C,L)} ¦ Börja med att ge bråken samma nämnare, {L}.\n= {h-1}{f(A+L,L)} − {g}{f(C,L)} ¦ {A} delar räcker inte till att ta bort {C} delar. Växla en hel till {f(L,L)}.\n= {bl(h-g+a/b-c/d)} ¦ Räkna heltalen för sig och bråken för sig.' },
      't7-brak-6': { p: { b: '3,4,5,6', d: '3,4,5,6,8', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && b%d!=0 && d%b!=0 && c/d>a/b && gcd(c*L/d-a*L/b,L)==1', t: '{f(a,b)} + ▢ = {f(c,d)}', s: '{r(c/d-a/b)}',
        l: '▢ = {f(c,d)} − {f(a,b)} ¦ Det som saknas är skillnaden. Subtrahera det du redan har.\n▢ = {f(c*L/d,L)} − {f(a*L/b,L)} ¦ Ge bråken samma nämnare, {L}.\n▢ = {f(c*L/d-a*L/b,L)} ¦ Subtrahera täljarna och behåll nämnaren.' }
    },
    text: [
      { kraver: 't7-brak-1', r: 'add', p: { b: '6,8,10', a: '1..b-2', c: '1..b-1' }, v: 'a!=c && a+c<b', t: 'En pizza är skuren i {b} lika stora bitar. Ali äter {f(a,b)} av pizzan och Mira äter {f(c,b)}. Hur stor del har de ätit tillsammans?', s: '{r((a+c)/b)}', l: '{f(a,b)} + {f(c,b)} = {f(a+c,b)} = {r((a+c)/b)}' },
      { kraver: 't7-brak-1', r: 'sub', p: { b: '5,7,8,9,10', c: '1..b-2', a: 'c+1..b-1' }, t: 'I en kanna finns {f(a,b)} liter saft. Du häller upp {f(c,b)} liter. Hur mycket saft är kvar i kannan?', s: '{r((a-c)/b)} liter', l: '{f(a,b)} − {f(c,b)} = {f(a-c,b)} = {r((a-c)/b)} liter' },
      { kraver: 't7-brak-2', r: 'add', p: { b: '2,3,4,5', k: '2,3', d: '=b*k', a: '1..b-1', c: '1..d-1' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && a/b+c/d<1', t: 'Moa målar {f(a,b)} av ett staket på lördagen och {f(c,d)} på söndagen. Hur stor del av staketet är målad efter helgen?', s: '{r(a/b+c/d)}', l: '{f(a*k,d)} + {f(c,d)} = {f(a*k+c,d)} = {r(a/b+c/d)}' },
      { kraver: 't7-brak-2', r: 'sub', p: { b: '2,3,4,5', k: '2,3', d: '=b*k', a: '1..b-1', c: '1..d-1' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && c/d>a/b', t: 'En bräda är {f(c,d)} m lång. Du sågar av en bit som är {f(a,b)} m. Hur lång är biten som är kvar?', s: '{r(c/d-a/b)} m', l: '{f(c,d)} − {f(a*k,d)} = {f(c-a*k,d)} = {r(c/d-a/b)} m' },
      { kraver: 't7-brak-3', p: { b: '2,3,4,5', d: '3,4,5', a: '1..b-1', c: '1..d-1' }, v: 'gcd(b,d)==1 && gcd(a,b)==1 && gcd(c,d)==1 && a/b+c/d<1', t: 'I en trädgård är {f(a,b)} av marken gräsmatta och {f(c,d)} blommor. Resten är grus. Hur stor del är grus?', s: '{r(1-a/b-c/d)}', l: '{f(a*d,b*d)} + {f(c*b,b*d)} = {f(a*d+c*b,b*d)}\n1 − {f(a*d+c*b,b*d)} = {r(1-a/b-c/d)}' },
      { kraver: 't7-brak-3', r: 'sub', p: { b: '2,3,4,5', d: '3,4,5', a: '1..b-1', c: '1..d-1' }, v: 'gcd(b,d)==1 && gcd(a,b)==1 && gcd(c,d)==1 && a/b>c/d', t: 'Vägen till skolan är {f(a,b)} km för Hugo och {f(c,d)} km för Ida. Hur mycket längre är det för Hugo?', s: '{r(a/b-c/d)} km', l: '{f(a*d,b*d)} − {f(c*b,b*d)} = {f(a*d-c*b,b*d)} = {r(a/b-c/d)} km' },
      { kraver: 't7-brak-4', r: 'add', p: { b: '4,6,8,10', d: '4,6,8,10,12', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)' }, v: 'b%d!=0 && d%b!=0 && L<=40 && gcd(a,b)==1 && gcd(c,d)==1', t: 'Du blandar {f(a,b)} liter juice med {f(c,d)} liter kolsyrat vatten. Hur mycket dryck blir det?', s: '{r(a/b+c/d)} liter', l: '{f(a*L/b,L)} + {f(c*L/d,L)} = {f(a*L/b+c*L/d,L)} = {r(a/b+c/d)} liter' },
      { kraver: 't7-brak-5', r: 'sub', p: { h: '4..6', g: '1..h-2', b: '2,3,4', d: '2,3,4', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)', A: '=a*L/b', C: '=c*L/d' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1 && A<C', t: 'Ett tygstycke är {h}{f(a,b)} m långt. Du klipper av {g}{f(c,d)} m. Hur långt är tyget som är kvar?', s: '{bl(h-g+a/b-c/d)} m', l: '{h-1}{f(A+L,L)} − {g}{f(C,L)} = {bl(h-g+a/b-c/d)} m' },
      { kraver: 't7-brak-6', r: 'sub', p: { b: '3,4,5,6', d: '3,4,5,6,8', a: '1..b-1', c: '1..d-1', L: '=lcm(b,d)' }, v: 'gcd(a,b)==1 && gcd(c,d)==1 && b!=d && c/d>a/b', t: 'En tank är fylld till {f(a,b)}. Hur stor del av tanken måste fyllas på för att den ska vara fylld till {f(c,d)}?', s: '{r(c/d-a/b)}', l: '{f(c*L/d,L)} − {f(a*L/b,L)} = {f(c*L/d-a*L/b,L)} = {r(c/d-a/b)}' }
    ]
  },
  't8-brak': {
    gor: 'Lös problemet. Svara i enklaste form.',
    exempel: {
      't8-brak-1': { p: { k: '2..9', b: '3,4,5,7,8', a: '2..b-1' }, v: 'gcd(k*a,b)==1 && k*a>b && k!=a', t: '{k} · {f(a,b)}', s: '{r(k*a/b)}',
        l: '= ⟦{k} · {a}|{b}⟧ ¦ {k} gånger så många delar, men delarna är lika stora. Multiplicera bara täljaren med {k}.\n= {f(k*a,b)} ¦ ' },
      't8-brak-2': { p: { b: '3..8', d: '3..8', a: '2..b-1', c: '2..d-1' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1 && gcd(a*c,b*d)>1', t: '{f(a,b)} · {f(c,d)}', s: '{r(a*c/(b*d))}',
        l: '= ⟦{a} · {c}|{b} · {d}⟧ ¦ Multiplicera täljarna med varandra och nämnarna med varandra.\n= {f(a*c,b*d)} ¦ \n= {r(a*c/(b*d))} ¦ Förkorta. Dividera täljaren och nämnaren med {gcd(a*c,b*d)}.' },
      't8-brak-3': { p: { b: '2..8', d: '3..8', a: '1..b-1', c: '2..d-1' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1 && gcd(a*d,b*c)==1 && a*d/(b*c)<=6', t: '⟬{f(a,b)}‖{f(c,d)}⟭', s: '{r(a*d/(b*c))}',
        l: '= {f(a,b)} · {f(d,c)} ¦ Att dividera med ett bråk är samma sak som att multiplicera med bråket upp och ner. Vänd på bråket i nämnaren.\n= {f(a*d,b*c)} ¦ Multiplicera täljarna med varandra och nämnarna med varandra.' }
    },
    text: [
      { kraver: 't8-brak-1', r: 'mul', p: { k: '3..9', b: '3,4,5,8', a: '1..b-1' }, v: 'gcd(a,b)==1', t: 'Du springer {f(a,b)} km varje dag i {k} dagar. Hur långt springer du sammanlagt?', s: '{r(k*a/b)} km', l: '{k} · {f(a,b)} = {f(k*a,b)} = {r(k*a/b)} km' },
      { kraver: 't8-brak-1', r: 'mul', p: { k: '3..8', b: '4,5,8,10', a: '1..b-1' }, v: 'gcd(a,b)==1', t: 'Till en sats bullar behövs {f(a,b)} liter mjölk. Hur mycket mjölk behövs till {k} satser?', s: '{r(k*a/b)} liter', l: '{k} · {f(a,b)} = {f(k*a,b)} = {r(k*a/b)} liter' },
      { kraver: 't8-brak-2', r: 'mul', p: { b: '3..6', d: '2..6', a: '1..b-1', c: '1..d-1' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1', t: 'I en klass spelar {f(a,b)} av eleverna ett instrument. {f(c,d)} av dem spelar gitarr. Hur stor del av klassen spelar gitarr?', s: '{r(a*c/(b*d))}', l: '{f(a,b)} · {f(c,d)} = {f(a*c,b*d)} = {r(a*c/(b*d))}' },
      { kraver: 't8-brak-2', r: 'mul', p: { b: '3..8', d: '3..8', a: '1..b-1', c: '1..d-1' }, v: 'b!=d && gcd(a,b)==1 && gcd(c,d)==1', t: 'En rektangel har sidorna {f(a,b)} m och {f(c,d)} m. Hur stor är arean?', s: '{r(a*c/(b*d))} m²', l: '{f(a,b)} · {f(c,d)} = {f(a*c,b*d)} = {r(a*c/(b*d))} m²' },
      { kraver: 't8-brak-3', r: 'div', p: { d: '4,5,8,10', b: '2,3,4,5', a: '1..b-1', q: '=d*a/b' }, v: 'gcd(a,b)==1 && q==floor(q) && b!=d && q>=2', t: 'Du har {f(a,b)} liter saft och häller upp i glas som rymmer {f(1,d)} liter. Hur många glas räcker saften till?', s: '{q} glas', l: '⟬{f(a,b)}‖{f(1,d)}⟭ = {f(a,b)} · {f(d,1)} = {f(a*d,b)} = {q} glas' },
      { kraver: 't8-brak-3', r: 'div', p: { q: '3..9', b: '4,5,8,10', c: '2..b-1', H: '=q*c/b' }, v: 'gcd(c,b)==1 && H==floor(H)', t: 'Ett rep är {H} m långt. Du klipper det i bitar som är {f(c,b)} m. Hur många bitar blir det?', s: '{q} bitar', l: '⟬{H}‖{f(c,b)}⟭ = {H} · {f(b,c)} = {f(H*b,c)} = {q} bitar' }
    ]
  },

  /* ---------- Procent ---------- */
  'p7-form': {
    gor: 'Lös problemet.',
    exempel: {
      'p7-form-1': { p: { p: '11..98' }, v: 'p%10!=0', t: '{p} %', s: '{n(p/100)}',
        l: '= ⟦{p}|100⟧ ¦ Procent betyder hundradelar.\n= {n(p/100)} ¦ Hundradelar skrivs med två decimaler.' },
      'p7-form-2': { p: { b: '4,5,10,20,25,50', a: '2..b-1' }, v: 'gcd(a,b)==1', t: '{f(a,b)}', s: '{100*a/b} %',
        l: '= ⟦{a} · {100/b}|{b} · {100/b}⟧ ¦ Gör om till hundradelar. {b} · {100/b} = 100, så förläng med {100/b}.\n= ⟦{100*a/b}|100⟧ ¦ \n= {100*a/b} % ¦ Hundradelar är samma sak som procent.' }
    },
    text: [
      { kraver: 'p7-form-1', p: { p: '12..88', d: '1..9' }, v: 'p%10!=0 && p/100<d/10 && d/10-p/100<1/5', t: 'Vad är störst: {p} % eller {n(d/10)}?', s: '{n(d/10)}', l: '{p} % = {n(p/100)}\nJämför {n(p/100)} med {n(d/10)}.' },
      { kraver: 'p7-form-1', p: { p: '2..9', d: '1..9' }, t: 'En glass har fetthalten {p} %. Mira skriver det som {n(p/10)}. Förklara vad som är fel och skriv rätt.', s: '{n(p/100)}', l: '{p} % är {p} hundradelar, inte tiondelar.\n⟦{p}|100⟧ = {n(p/100)}' },
      { kraver: 'p7-form-1', p: { p: '3..45' }, v: 'p%10!=0', t: 'En yoghurt innehåller {p} % frukt. Skriv andelen frukt i decimalform.', s: '{n(p/100)}', l: '⟦{p}|100⟧ = {n(p/100)}' },
      { kraver: 'p7-form-2', p: { b: '4,5,10,20', a: '1..b-1' }, v: 'gcd(a,b)==1', t: '{f(a,b)} av eleverna i en skola äter frukost varje dag. Hur många procent är det?', s: '{100*a/b} %', l: '{f(a,b)} = {f(100*a/b,100)} = {100*a/b} %' },
      { kraver: 'p7-form-2', p: { b: '4,5,10,20,25', a: '1..b-1' }, v: 'gcd(a,b)==1', t: 'Mobilen har laddat {f(a,b)} av batteriet. Hur många procent är kvar att ladda?', s: '{100-100*a/b} %', l: '{f(a,b)} = {f(100*a/b,100)} = {100*a/b} %\n100 % − {100*a/b} % = {100-100*a/b} %' },
      { kraver: 'p7-form-2', p: { b: '20,25,50', a: '8..b-1' }, t: 'Ett prov har {b} poäng och Leo får {a} poäng. Hur många procent av poängen får Leo?', s: '{100*a/b} %', l: '{f(a,b)} = {f(100*a/b,100)} = {100*a/b} %' }
    ]
  },
  'p7-del': {
    gor: 'Lös problemet.',
    ovning: { 'p7-del-1': { gor: 'Beräkna.', mallar: [
      { p: { p: '10,20,25,50', k: '2..20', x: '=k*20' }, t: '{p} % av {x}', s: '{p*x/100}', l: '⟦{x}|{100/p}⟧ = {p*x/100}' },
      { p: { p: '10,20,25,50', k: '2..20', x: '=k*20' }, t: '{p} % av {x}', s: '{p*x/100}', l: '⟦{x}|{100/p}⟧ = {p*x/100}' },
      { p: { k: '2..20', x: '=k*20' }, t: '75 % av {x}', s: '{3*x/4}', l: '25 % är {x/4}\n3 · {x/4} = {3*x/4}' }] } },
    exempel: {
      'p7-del-1': { p: { p: '10,20,25,50', k: '3..12', x: '=k*20' }, t: '{p} % av {x}', s: '{n(p*x/100)}',
        l: '= ⟦{x}|{100/p}⟧ ¦ 100 % är {100/p} gånger så mycket som {p} %. Därför är {p} % samma sak som {f(1,100/p)}. Dividera med {100/p}.\n= {n(p*x/100)} ¦ ' },
      'p7-del-2': { p: { p: '3..45', k: '2..9', x: '=k*100' }, v: 'p%5!=0 && p!=k', t: '{p} % av {x}', s: '{n(p*x/100)}',
        l: '1 % är {k} ¦ Börja med 1 %. En procent är en hundradel, så dividera {x} med 100.\n{p} · {k} = {n(p*x/100)} ¦ {p} % är {p} gånger så mycket.' }
    },
    text: [
      { kraver: 'p7-del-1', p: { p: '10,20,25,50', k: '10..40', x: '=k*20' }, t: 'Ett par skor kostar {x} kr. På rean sänks priset med {p} %. Hur många kronor sänks priset?', s: '{p*x/100} kr', l: '⟦{x}|{100/p}⟧ = {p*x/100} kr' },
      { kraver: 'p7-del-1', p: { p: '25,50,75', H: '20,24,28' }, t: 'I en klass går {H} elever. {p} % av dem har syskon på skolan. Hur många är det?', s: '{p*H/100} elever', l: '{p} % = {r(p/100)}\n{r(p/100)} av {H} är {p*H/100}' },
      { kraver: 'p7-del-2', p: { p: '3..18', H: '200,300,400,500' }, v: 'p%5!=0', t: 'På en skola går {H} elever. En dag är {p} % av dem sjuka. Hur många är sjuka?', s: '{p*H/100} elever', l: '1 % är {H/100}\n{p} · {H/100} = {p*H/100} elever' },
      { kraver: 'p7-del-2', p: { p: '3..38', H: '200,300,400,500' }, v: 'p%5!=0', t: 'En müsli innehåller {p} % nötter. Hur många gram nötter finns det i {H} g müsli?', s: '{p*H/100} g', l: '1 % är {H/100} g\n{p} · {H/100} = {p*H/100} g' },
      { kraver: 'p7-del-2', p: { p: '12,15,35,45', H: '200,400,600,800' }, t: 'En väg är {H} m lång. {p} % av den är asfalterad och resten är grus. Hur många meter är grus?', s: '{H-p*H/100} m', l: '1 % är {H/100} m\n{p} · {H/100} = {p*H/100}\n{H} − {p*H/100} = {H-p*H/100} m' }
    ]
  },
  'p7-andel': {
    gor: 'Lös problemet. Svara i procent.',
    utan: ['p7-andel-2'],
    ovning: { 'p7-andel-1': { namn: 'Delen av det hela', gor: 'Hur många procent är det?', mallar: [
      { p: { p: '5,10,15,20,25,30,40,45,50,60,70,75,80,90', H: '20,40,60,80,200,300' }, v: 'p*H/100!=p', t: '{p*H/100} av {H}', s: '{p} %', l: '{f(p*H/100,H)} = {n(p/100)} = {p} %' }] } },
    exempel: {
      'p7-andel-1': { p: { p: '5,15,20,30,35,40,45,60,70,80,90', H: '20,40,60,80,200,300' }, v: 'p*H/100!=p', t: '{p*H/100} av {H}', s: '{p} %',
        l: '= ⟦{p*H/100}|{H}⟧ ¦ Andelen är delen dividerat med det hela. Det hela är {H}.\n= {n(p/100)} ¦ Räkna ut divisionen, eller förkorta och förläng till hundradelar.\n= {p} % ¦ {n(p/100)} är {p} hundradelar, alltså {p} %.' }
    },
    text: [
      { kraver: 'p7-andel-1', p: { p: '10,20,30,40,60,70,80,90', H: '20,30' }, t: 'I en klass går {H} elever. {p*H/100} av dem cyklar till skolan. Hur många procent cyklar?', s: '{p} %', l: '{f(p*H/100,H)} = {n(p/100)} = {p} %' },
      { kraver: 'p7-andel-1', p: { p: '10,20,25,30,40', P: '200,300,400,500,600' }, t: 'En tröja kostar {P} kr. Priset sänks med {P*p/100} kr. Hur många procent sänks priset?', s: '{p} %', l: '{f(P*p/100,P)} = {n(p/100)} = {p} %' },
      { kraver: 'p7-andel-1', p: { p: '35,40,45,55,60,65,75,80', H: '20,40,60' }, t: 'Alva har {H} straffkast på träningen och sätter {p*H/100} av dem. Hur många procent sätter Alva?', s: '{p} %', l: '{f(p*H/100,H)} = {n(p/100)} = {p} %' },
      { kraver: 'p7-andel-1', p: { p: '10,20,30,40,60,70,80', H: '50,200,250,300' }, t: 'I en påse finns {H} kulor. {p*H/100} av dem är röda och resten är blå. Hur många procent är blå?', s: '{100-p} %', l: '{H} − {p*H/100} = {H-p*H/100}\n{f(H-p*H/100,H)} = {n(1-p/100)} = {100-p} %' }
    ]
  },
  'p7-hela': {
    gor: 'Lös problemet.',
    ovning: {
      'p7-hela-1': { gor: 'Hur mycket är 100 %?', mallar: [{ p: { p: '10,20,25,50', x: '2..25', H: '=x*100/p' }, t: '{p} % är {x}', s: '{H}', l: '{100/p} · {x} = {H}' }] },
      'p7-hela-2': { gor: 'Hur mycket är 100 %?', mallar: [
        { p: { p: '30,40,60,70,80', H: '20,30,40,60,70,80,90,120,200,300', x: '=p*H/100' }, v: 'x!=p', t: '{p} % är {x}', s: '{H}', l: '10 % är {H/10}\n10 · {H/10} = {H}' },
        { p: { p: '3,4,6,7,8,9', k: '2..12' }, v: 'p!=k', t: '{p} % är {p*k}', s: '{100*k}', l: '1 % är {k}\n100 · {k} = {100*k}' }] }
    },
    exempel: {
      'p7-hela-1': { p: { p: '10,20,25', x: '6..25', H: '=x*100/p' }, v: 'x!=100/p', t: '{p} % är {x}', s: '{H}',
        l: '{100/p} · {p} % = 100 % ¦ Hur många gånger får {p} % plats i 100 %? Det är {100/p} gånger.\n{100/p} · {x} = {H} ¦ Då är det hela {100/p} gånger så mycket som {x}.' },
      'p7-hela-2': { p: { p: '30,40,60,70,80', H: '20,30,50,60,70,80,90,120', x: '=p*H/100' }, v: 'x!=p && H/10!=p/10', t: '{p} % är {x}', s: '{H}',
        l: '10 % är {H/10} ¦ Börja med 10 %. {p} % är {p/10} gånger så mycket som 10 %, så dividera {x} med {p/10}.\n10 · {H/10} = {H} ¦ 100 % är 10 gånger så mycket som 10 %.' }
    },
    text: [
      { kraver: 'p7-hela-1', p: { p: '20,25,50', x: '3..7' }, t: 'I en klass är {x} elever med i skolans kör. Det är {p} % av klassen. Hur många elever går i klassen?', s: '{x*100/p} elever', l: '{100/p} · {x} = {x*100/p} elever' },
      { kraver: 'p7-hela-1', p: { p: '10,20,25,50', k: '4..15', x: '=k*10' }, t: 'Priset på en jacka sänks med {x} kr. Det är {p} % av priset. Vad kostade jackan före sänkningen?', s: '{x*100/p} kr', l: '{100/p} · {x} = {x*100/p} kr' },
      { kraver: 'p7-hela-2', p: { p: '30,40,60,70,80', H: '50,80,120,150,200,250' }, t: 'Sam har läst {p*H/100} sidor i en bok. Det är {p} % av boken. Hur många sidor har boken?', s: '{H} sidor', l: '10 % är {H/10} sidor\n10 · {H/10} = {H} sidor' },
      { kraver: 'p7-hela-2', p: { p: '30,40,60,70,80', H: '200,300,400,500,600,800' }, t: 'Lina har sparat {p*H/100} kr. Det är {p} % av vad ett par hörlurar kostar. Vad kostar hörlurarna?', s: '{H} kr', l: '10 % är {H/10} kr\n10 · {H/10} = {H} kr' }
    ]
  },
  'p8-dah': {
    gor: 'Avgör först om det är delen, andelen eller det hela som saknas. Lös sedan problemet.',
    ovning: {
      'p8-dah-1': { gor: 'Beräkna.', mallar: [{ p: { p: '3..95', H: '200,300,400,500,600,800' }, v: 'p%10!=0', t: '{p} % av {H}', s: '{p*H/100}', l: '{n(p/100)} · {H} = {p*H/100}' }] },
      'p8-dah-2': { gor: 'Hur många procent är det?', mallar: [{ p: { p: '3..95', H: '50,200,300,400,500' }, v: 'p*H%100==0 && p*H/100!=p', t: '{p*H/100} av {H}', s: '{p} %', l: '⟦{p*H/100}|{H}⟧ = {n(p/100)} = {p} %' }] },
      'p8-dah-3': { gor: 'Hur mycket är 100 %?', mallar: [{ p: { p: '3..95', H: '200,300,400,500,600' }, v: 'p%10!=0', t: '{p} % är {p*H/100}', s: '{H}', l: '⟦{p*H/100}|{n(p/100)}⟧ = {H}' }] }
    },
    exempel: {
      'p8-dah-1': { p: { p: '12..88', H: '200,300,400,600' }, v: 'p%10!=0', t: '{p} % av {H}', s: '{p*H/100}',
        l: '= {n(p/100)} · {H} ¦ Delen saknas. Delen är andelen gånger det hela. Skriv andelen i decimalform.\n= {p*H/100} ¦ ' },
      'p8-dah-2': { p: { p: '12..88', H: '200,300,400,500' }, v: 'p%10!=0', t: '{p*H/100} av {H}', s: '{p} %',
        l: '= ⟦{p*H/100}|{H}⟧ ¦ Andelen saknas. Andelen är delen dividerat med det hela.\n= {n(p/100)} ¦ \n= {p} % ¦ {n(p/100)} är {p} hundradelar.' },
      'p8-dah-3': { p: { p: '12..88', H: '200,300,400,500' }, v: 'p%10!=0', t: '{p} % är {p*H/100}', s: '{H}',
        l: '{n(p/100)} · x = {p*H/100} ¦ Det hela saknas. Kalla det för x. Andelen gånger det hela är delen.\nx = ⟦{p*H/100}|{n(p/100)}⟧ ¦ x ska stå ensamt. Dividera båda leden med {n(p/100)}.\nx = {H} ¦ ' }
    },
    text: [
      { kraver: 'p8-dah-1', p: { p: '12,15,18,24,35,45', H: '200,300,400,600,800' }, t: 'På en skola går {H} elever. {p} % av dem spelar ett instrument. Hur många är det?', s: '{p*H/100} elever', l: '{n(p/100)} · {H} = {p*H/100} elever' },
      { kraver: 'p8-dah-1', p: { p: '12,15,17,24,28,35', H: '200,300,500' }, t: 'En ost väger {H} g och har fetthalten {p} %. Hur många gram fett innehåller osten?', s: '{p*H/100} g', l: '{n(p/100)} · {H} = {p*H/100} g' },
      { kraver: 'p8-dah-2', p: { p: '12,15,24,35,36,45,55,65', H: '200,300,400,500' }, t: 'I en undersökning svarar {p*H/100} av {H} personer ja. Hur många procent svarar ja?', s: '{p} %', l: '⟦{p*H/100}|{H}⟧ = {n(p/100)} = {p} %' },
      { kraver: 'p8-dah-2', p: { p: '12,14,18,22,24,26,34', V: '250,300,350,400' }, v: 'p*V%100==0', t: 'En hink med saltvatten väger {V} g. Vattnet innehåller {p*V/100} g salt. Hur många procent salt innehåller saltvattnet?', s: '{p} %', l: '⟦{p*V/100}|{V}⟧ = {n(p/100)} = {p} %' },
      { kraver: 'p8-dah-3', p: { p: '12,15,24,35,45,55,65', H: '200,300,400,600' }, t: '{p*H/100} elever åker buss till skolan. Det är {p} % av alla elever. Hur många elever går på skolan?', s: '{H} elever', l: '⟦{p*H/100}|{n(p/100)}⟧ = {H} elever' },
      { kraver: 'p8-dah-3', p: { p: '15,24,35,45', H: '20000,24000,28000,30000,32000' }, t: 'En familj betalar {st(p*H/100)} kr i hyra varje månad. Det är {p} % av familjens inkomst. Hur stor är inkomsten?', s: '{st(H)} kr', l: '⟦{st(p*H/100)}|{n(p/100)}⟧ = {st(H)} kr' }
    ]
  },
  'p8-andr': {
    gor: 'Lös problemet.',
    ovning: {
      'p8-andr-1': { gor: 'Beräkna det nya priset.', mallar: [
        { p: { P: '200,300,400,500,600,800', p: '5,10,15,20,25,30,40' }, t: '{P} kr höjs med {p} %', s: '{P+P*p/100} kr', l: '{n(p/100)} · {P} = {P*p/100}\n{P} + {P*p/100} = {P+P*p/100} kr' },
        { p: { P: '200,300,400,500,600,800', p: '5,10,15,20,25,30,40' }, t: '{P} kr sänks med {p} %', s: '{P-P*p/100} kr', l: '{n(p/100)} · {P} = {P*p/100}\n{P} − {P*p/100} = {P-P*p/100} kr' }] },
      'p8-andr-2': { gor: 'Med hur många procent har priset ändrats? Skriv också om det är en höjning eller sänkning.', mallar: [
        { p: { P: '40,50,80,200,250,400,500', p: '5,10,20,25,30,40,50', d: '=P*p/100' }, v: 'd!=p && d==floor(d)', t: 'Från {P} kr till {P+d} kr', s: 'Höjning med {p} %', l: '{P+d} − {P} = {d}\n⟦{d}|{P}⟧ = {n(p/100)} = {p} %' },
        { p: { P: '40,50,80,200,250,400,500', p: '5,10,20,25,30,40,50', d: '=P*p/100' }, v: 'd!=p && d==floor(d)', t: 'Från {P} kr till {P-d} kr', s: 'Sänkning med {p} %', l: '{P} − {P-d} = {d}\n⟦{d}|{P}⟧ = {n(p/100)} = {p} %' }] }
    },
    exempel: {
      'p8-andr-1': { p: { P: '300,400,500,600,800', p: '15,20,25,30,40' }, t: '{P} kr sänks med {p} %', s: '{P-P*p/100} kr',
        l: '{n(p/100)} · {P} = {P*p/100} ¦ Börja med att räkna ut hur många kronor {p} % är.\n{P} − {P*p/100} = {P-P*p/100} ¦ Priset sänks, så subtrahera från det gamla priset. Vid en höjning adderar man i stället.\n{P-P*p/100} kr ¦ ' },
      'p8-andr-2': { p: { P: '80,200,250,400,500', p: '10,20,25,30,40', d: '=P*p/100' }, v: 'd!=p && d==floor(d)', t: 'Från {P} kr till {P-d} kr', s: 'Sänkning med {p} %',
        l: '{P} − {P-d} = {d} ¦ Börja med att räkna ut hur många kronor priset har ändrats.\n⟦{d}|{P}⟧ = {n(p/100)} ¦ Jämför alltid med priset från början. Det är {P} kr som är 100 %.\nSänkning med {p} % ¦ {n(p/100)} är {p} %, och priset har blivit lägre.' }
    },
    text: [
      { kraver: 'p8-andr-1', p: { P: '200,300,400,500,600,800', p: '15,20,25,30,40' }, t: 'En jacka kostar {P} kr. På rean sänks priset med {p} %. Vad kostar jackan på rean?', s: '{P-P*p/100} kr', l: '{n(p/100)} · {P} = {P*p/100}\n{P} − {P*p/100} = {P-P*p/100} kr' },
      { kraver: 'p8-andr-1', p: { P: '400,500,600,800', p: '5,10,15,20' }, t: 'En skola har {P} elever. Nästa år blir elevantalet {p} % större. Hur många elever har skolan då?', s: '{P+P*p/100} elever', l: '{n(p/100)} · {P} = {P*p/100}\n{P} + {P*p/100} = {P+P*p/100} elever' },
      { kraver: 'p8-andr-1', p: { P: '600,800,1000,1200', p: '25' }, t: 'En cykelhjälm kostar {P} kr utan moms. Momsen är {p} %. Vad kostar hjälmen med moms?', s: '{P+P*p/100} kr', l: '{n(p/100)} · {P} = {P*p/100}\n{P} + {P*p/100} = {P+P*p/100} kr' },
      { kraver: 'p8-andr-2', p: { P: '20,40,50,80', p: '10,20,25,30,50', d: '=P*p/100' }, v: 'd!=p && d==floor(d)', t: 'En bulle kostade {P} kr förra året. I år kostar den {P+d} kr. Med hur många procent har priset höjts?', s: '{p} %', l: '{P+d} − {P} = {d}\n⟦{d}|{P}⟧ = {n(p/100)} = {p} %' },
      { kraver: 'p8-andr-2', p: { P: '200,250,400,500', p: '5,10,20,30,40', d: '=P*p/100' }, v: 'd!=p && d==floor(d)', t: 'En förening hade {P} medlemmar. Nu har den {P-d} medlemmar. Med hur många procent har antalet minskat?', s: '{p} %', l: '{P} − {P-d} = {d}\n⟦{d}|{P}⟧ = {n(p/100)} = {p} %' }
    ]
  },
  'p8-ff': {
    gor: 'Lös problemet med förändringsfaktor.',
    exempel: {
      'p8-ff-1': { p: { p: '3..45' }, v: 'p%10!=0', t: 'En minskning med {p} %', s: '{n(1-p/100)}',
        l: '100 % − {p} % = {100-p} % ¦ Det vi har från början är 100 %. Vid en minskning subtraherar vi, vid en ökning adderar vi.\n{100-p} % = {n(1-p/100)} ¦ Skriv i decimalform.' },
      'p8-ff-2': { p: { p: '3..45' }, v: 'p%10!=0', t: '{n(1-p/100)}', s: 'En minskning med {p} %',
        l: '{n(1-p/100)} = {100-p} % ¦ Skriv i procentform. {100-p} % är mindre än 100 %, så det är en minskning.\n100 % − {100-p} % = {p} % ¦ Räkna ut hur mycket som har försvunnit.\nEn minskning med {p} % ¦ ' }
    },
    text: [
      { kraver: 'p8-ff-1', p: { P: '200,300,400,500,800', p: '3..35' }, v: 'p%10!=0', t: 'Ett busskort kostar {P} kr. Priset höjs med {p} %. Vad blir det nya priset?', s: '{P+P*p/100} kr', l: '{n(1+p/100)} · {P} = {P+P*p/100} kr' },
      { kraver: 'p8-ff-1', p: { P: '300,400,500,600,900', p: '12,15,18,24,35,45' }, t: 'Ett par jeans kostar {P} kr. Priset sänks med {p} %. Vad blir det nya priset?', s: '{P-P*p/100} kr', l: '{n(1-p/100)} · {P} = {P-P*p/100} kr' },
      { kraver: 'p8-ff-1', p: { P: '2000,3000,4000,5000', p: '2..9' }, t: 'En by har {P} invånare. På ett år ökar antalet med {p} %. Hur många invånare har byn efter ett år?', s: '{P+P*p/100} invånare', l: '{n(1+p/100)} · {P} = {P+P*p/100} invånare' },
      { kraver: 'p8-ff-2', p: { p: '3..45' }, t: 'I en butik räknar kassan ut nya priser genom att multiplicera de gamla med {n(1-p/100)}. Vad har hänt med priserna?', s: 'De har sänkts med {p} %', l: '{n(1-p/100)} = {100-p} %\n100 % − {100-p} % = {p} %' },
      { kraver: 'p8-ff-2', p: { P: '200,300,400,500', p: '4..45' }, v: 'p%10!=0', t: 'En elräkning ändras från {P} kr till {P+P*p/100} kr. Räkna ut förändringsfaktorn och ändringen i procent.', s: '{n(1+p/100)}, en höjning med {p} %', l: '⟦{P+P*p/100}|{P}⟧ = {n(1+p/100)} = {100+p} %' }
    ]
  },
  'p9-hela': {
    gor: 'Lös problemet.',
    ovning: {
      'p9-hela-1': { gor: 'Vad var priset före sänkningen?', mallar: [{ p: { P: '200,300,400,500,600,800', p: '5,10,15,20,25,30,40', Q: '=P-P*p/100' }, t: 'Sänkt {p} %, nu {Q} kr', s: '{P} kr', l: '{n(1-p/100)} · x = {Q}\nx = ⟦{Q}|{n(1-p/100)}⟧ = {P}' }] },
      'p9-hela-2': { gor: 'Vad var priset före höjningen?', mallar: [{ p: { P: '200,300,400,500,600,800', p: '5,10,15,20,25,30,50', Q: '=P+P*p/100' }, t: 'Höjt {p} %, nu {Q} kr', s: '{P} kr', l: '{n(1+p/100)} · x = {Q}\nx = ⟦{Q}|{n(1+p/100)}⟧ = {P}' }] }
    },
    exempel: {
      'p9-hela-1': { p: { P: '200,300,400,500,600,800', p: '15,20,25,30,40', Q: '=P-P*p/100' }, t: 'Sänkt {p} %, nu {Q} kr', s: '{P} kr',
        l: '{n(1-p/100)} · x = {Q} ¦ Kalla priset före sänkningen för x. Det är 100 %. Nu är {100-p} % kvar, så förändringsfaktorn är {n(1-p/100)}.\nx = ⟦{Q}|{n(1-p/100)}⟧ ¦ x ska stå ensamt. Dividera båda leden med {n(1-p/100)}.\nx = {P} ¦ \n{P} kr ¦ Det går inte att lägga till {p} % av {Q} kr, för de {p} procenten räknades på det gamla priset.' },
      'p9-hela-2': { p: { P: '200,300,400,500,600,800', p: '15,20,25,30,40', Q: '=P+P*p/100' }, t: 'Höjt {p} %, nu {Q} kr', s: '{P} kr',
        l: '{n(1+p/100)} · x = {Q} ¦ Kalla priset före höjningen för x. Det är 100 %. Nu är det {100+p} %, så förändringsfaktorn är {n(1+p/100)}.\nx = ⟦{Q}|{n(1+p/100)}⟧ ¦ x ska stå ensamt. Dividera båda leden med {n(1+p/100)}.\nx = {P} ¦ \n{P} kr ¦ ' }
    },
    text: [
      { kraver: 'p9-hela-1', p: { P: '300,400,500,600,800', p: '20,25,30,40', Q: '=P-P*p/100' }, t: 'På rean är alla priser sänkta med {p} %. En tröja kostar {Q} kr på rean. Vad kostade den före rean?', s: '{P} kr', l: '{n(1-p/100)} · x = {Q}\nx = ⟦{Q}|{n(1-p/100)}⟧ = {P}' },
      { kraver: 'p9-hela-1', p: { P: '400,500,600,800', p: '5,10,15', Q: '=P-P*p/100' }, t: 'Antalet elever på en skola har minskat med {p} %. Nu går det {Q} elever där. Hur många gick där förut?', s: '{P} elever', l: '{n(1-p/100)} · x = {Q}\nx = ⟦{Q}|{n(1-p/100)}⟧ = {P}' },
      { kraver: 'p9-hela-2', p: { P: '400,600,800,1000,1200', p: '25', Q: '=P+P*p/100' }, t: 'En ryggsäck kostar {Q} kr med moms. Momsen är {p} % av priset utan moms. Vad kostar ryggsäcken utan moms?', s: '{P} kr', l: '{n(1+p/100)} · x = {Q}\nx = ⟦{Q}|{n(1+p/100)}⟧ = {P}' },
      { kraver: 'p9-hela-2', p: { P: '20000,25000,30000,32000', p: '3,4,5', Q: '=P+P*p/100' }, t: 'Efter en löneökning med {p} % tjänar Kim {st(Q)} kr i månaden. Vad tjänade Kim före ökningen?', s: '{st(P)} kr', l: '{n(1+p/100)} · x = {st(Q)}\nx = ⟦{st(Q)}|{n(1+p/100)}⟧ = {st(P)}' }
    ]
  },
  'p9-upp': {
    gor: 'Lös problemet med förändringsfaktorer.',
    ovning: {
      'p9-upp-1': { gor: 'Med hur många procent har priset ändrats totalt? Skriv också om det är en höjning eller sänkning.', mallar: [
        { p: { p: '10,20,30,40,50', q: '10,20,30,40,50', T: '=p+q+p*q/100' }, t: 'Höjs med {p} %, höjs sedan med {q} %', s: 'Höjning med {n(T)} %', l: '{n(1+p/100)} · {n(1+q/100)} = {n(1+T/100)}' },
        { p: { p: '10,20,30,40,50', q: '10,20,30,40,50', T: '=p+q-p*q/100' }, t: 'Sänks med {p} %, sänks sedan med {q} %', s: 'Sänkning med {n(T)} %', l: '{n(1-p/100)} · {n(1-q/100)} = {n(1-T/100)}' },
        { p: { p: '10,20,30,40,50', q: '10,20,30,40,50', T: '=q-p+p*q/100' }, v: 'T>0', t: 'Höjs med {p} %, sänks sedan med {q} %', s: 'Sänkning med {n(T)} %', l: '{n(1+p/100)} · {n(1-q/100)} = {n(1-T/100)}' }] },
      'p9-upp-2': { gor: 'Räntan läggs till varje år. Hur mycket pengar blir det? Avrunda till hela kronor.', mallar: [
        { p: { P: '1000,2000,5000,10000', r: '2..6', y: '2,3', X: '=P*(1+r/100)^y' }, t: '{st(P)} kr, {r} % ränta, {y} år', s: '{st(floor(X+1/2))} kr', l: '{st(P)} · {n(1+r/100)}⟪{y}⟫ ≈ {st(floor(X+1/2))} kr' }] }
    },
    exempel: {
      'p9-upp-1': { p: { p: '10,20,30,40', q: '20,30,40,50', T: '=q-p+p*q/100' }, v: 'T>0 && p!=q', t: 'Höjs med {p} %, sänks sedan med {q} %', s: 'Sänkning med {n(T)} %',
        l: '{n(1+p/100)} · {n(1-q/100)} = {n(1-T/100)} ¦ Multiplicera förändringsfaktorerna. Det går inte att räkna {p} − {q}, för sänkningen räknas på det höjda priset.\n100 % − {n(100-T)} % = {n(T)} % ¦ {n(1-T/100)} är {n(100-T)} %. Jämför med 100 %, det som var från början.\nSänkning med {n(T)} % ¦ ' },
      'p9-upp-2': { p: { P: '2000,5000,10000', r: '3..6', y: '3', X: '=P*(1+r/100)^y' }, t: '{st(P)} kr, {r} % ränta, {y} år', s: '{st(floor(X+1/2))} kr',
        l: '{n(1+r/100)}⟪{y}⟫ ¦ Varje år multipliceras pengarna med förändringsfaktorn {n(1+r/100)}. Det händer {y} gånger, så skriv det som en potens.\n{st(P)} · {n(1+r/100)}⟪{y}⟫ ¦ Multiplicera med beloppet från början.\n≈ {st(floor(X+1/2))} kr ¦ ' }
    },
    text: [
      { kraver: 'p9-upp-1', p: { p: '10,20,30,40', q: '10,20,30,40' }, t: 'Priset på en skidjacka sänks först med {p} % och sedan med ytterligare {q} %. Hur många procent har priset sänkts sammanlagt?', s: '{n(p+q-p*q/100)} %', l: '{n(1-p/100)} · {n(1-q/100)} = {n((1-p/100)*(1-q/100))}\n100 % − {n(100-p-q+p*q/100)} % = {n(p+q-p*q/100)} %' },
      { kraver: 'p9-upp-1', p: { p: '10,20,30,40,50', P: '100,200,500' }, t: 'En vara kostar {P} kr. Priset höjs med {p} % och sänks sedan med {p} %. Vad kostar varan då?', s: '{n(P*(1-p*p/10000))} kr', l: '{P} · {n(1+p/100)} · {n(1-p/100)} = {n(P*(1-p*p/10000))} kr' },
      { kraver: 'p9-upp-2', p: { P: '2000,5000,8000,10000', r: '2..5', y: '3,4,5', X: '=P*(1+r/100)^y' }, t: 'Nora sätter in {st(P)} kr på ett konto med {r} % ränta per år. Hur mycket finns på kontot efter {y} år? Avrunda till hela kronor.', s: '{st(floor(X+1/2))} kr', l: '{st(P)} · {n(1+r/100)}⟪{y}⟫ ≈ {st(floor(X+1/2))} kr' },
      { kraver: 'p9-upp-2', p: { P: '40000,60000,80000,100000', r: '10,15,20', y: '2,3', X: '=P*(1-r/100)^y' }, t: 'En moped kostar {st(P)} kr som ny och minskar i värde med {r} % varje år. Vad är den värd efter {y} år? Avrunda till hela kronor.', s: '{st(floor(X+1/2))} kr', l: '{st(P)} · {n(1-r/100)}⟪{y}⟫ ≈ {st(floor(X+1/2))} kr' }
    ]
  },
  'p9-enhet': {
    gor: 'Lös problemet.',
    ovning: {
      'p9-enhet-1': { gor: 'Hur stor är ökningen i procentenheter? Hur stor är den i procent?', mallar: [{ p: { a: '4,5,8,10,20,25,40', k: '10,20,25,50,75', b: '=a+a*k/100' }, v: 'b==floor(b) && b-a>1', t: 'Från {a} % till {b} %', s: '{b-a} procentenheter, {k} %', l: '{b} − {a} = {b-a}\n⟦{b-a}|{a}⟧ = {n(k/100)}' }] },
      'p9-enhet-2': { gor: 'Beräkna.', mallar: [{ p: { a: '2..9', N: '2000,3000,5000,8000,20000' }, t: '{a} ‰ av {st(N)}', s: '{a*N/1000}', l: '⟦{a}|1000⟧ · {st(N)} = {a*N/1000}' }] },
      'p9-enhet-3': { gor: 'Beräkna. Svara i gram.', mallar: [{ p: { a: '2..60', N: '1,2,3,5' }, t: '{a} ppm av {N} ton', s: '{a*N} g', l: '1 ppm av 1 ton är 1 g\n{a} · {N} = {a*N} g' }] }
    },
    exempel: {
      'p9-enhet-1': { p: { a: '8,10,20,40', k: '20,25,50', b: '=a+a*k/100' }, v: 'b==floor(b) && b-a!=k && b-a>1', t: 'Från {a} % till {b} %', s: '{b-a} procentenheter, {k} %',
        l: '{b} − {a} = {b-a} ¦ Skillnaden mellan två procentsatser mäts i procentenheter.\n⟦{b-a}|{a}⟧ = {n(k/100)} ¦ För att få ökningen i procent jämför vi med det som var från början, {a} %.\n{b-a} procentenheter, {k} % ¦ ' },
      'p9-enhet-2': { p: { a: '2..9', N: '2000,3000,5000,8000' }, v: 'a!=N/1000', t: '{a} ‰ av {st(N)}', s: '{a*N/1000}',
        l: '= ⟦{a}|1000⟧ · {st(N)} ¦ Promille betyder tusendelar.\n= {a} · {N/1000} ¦ En tusendel av {st(N)} är {N/1000}.\n= {a*N/1000} ¦ ' },
      'p9-enhet-3': { p: { a: '6..60', N: '2,3,5' }, t: '{a} ppm av {N} ton', s: '{a*N} g',
        l: '1 ton = 1 000 000 g ¦ ppm betyder miljondelar. En miljondel av 1 ton är alltså 1 g.\n{a} · {N} = {a*N} ¦ {a} ppm av 1 ton är {a} g. Här är det {N} ton.\n{a*N} g ¦ ' }
    },
    text: [
      { kraver: 'p9-enhet-1', p: { a: '4,5,8,10,20', k: '20,25,50', b: '=a+a*k/100' }, v: 'b==floor(b) && b-a!=k && b-a>1', t: 'Ett parti ökar från {a} % till {b} % av rösterna. En tidning skriver att partiet ökade med {b-a} %. Förklara vad som är fel och räkna ut ökningen i procent.', s: '{k} %', l: 'Ökningen är {b-a} procentenheter.\n⟦{b-a}|{a}⟧ = {n(k/100)} = {k} %' },
      { kraver: 'p9-enhet-1', p: { a: '4,5,6,8,10', k: '20,25,40,50', b: '=a+a*k/100' }, v: 'b==floor(b) && b-a>1', t: 'Räntan på ett lån höjs från {a} % till {b} %. Hur stor är höjningen i procentenheter och i procent?', s: '{b-a} procentenheter, {k} %', l: '{b} − {a} = {b-a}\n⟦{b-a}|{a}⟧ = {n(k/100)}' },
      { kraver: 'p9-enhet-2', p: { a: '2..9', N: '3000,5000,8000,12000' }, t: 'I en stad med {st(N)} invånare har {a} ‰ en viss sjukdom. Hur många är det?', s: '{a*N/1000} personer', l: '⟦{a}|1000⟧ · {st(N)} = {a*N/1000} personer' },
      { kraver: 'p9-enhet-2', p: { a: '5,6,7,8', N: '2,3,5,10' }, t: 'Vattnet i en havsvik har salthalten {a} ‰. Hur många gram salt finns det i {N} kg vatten?', s: '{a*N} g', l: '{N} kg = {st(N*1000)} g\n⟦{a}|1000⟧ · {st(N*1000)} = {a*N} g' },
      { kraver: 'p9-enhet-3', p: { a: '2..9', N: '2,3,4,5' }, t: 'I {N} ton jord är halten av ett ämne {a} ppm. Hur många gram av ämnet finns i jorden?', s: '{a*N} g', l: '1 ppm av 1 ton är 1 g\n{a} · {N} = {a*N} g' }
    ]
  }
});
