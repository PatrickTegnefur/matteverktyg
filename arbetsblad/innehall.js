/* Det som arbetsbladen har utöver rutinuppgifterna: lösta exempel och textproblem, ett block per mål.
   Mallarna skrivs som i uppgifter/motor.js.

   exempel   ett per delmål. l är lösningen, en rad per steg: "uträkning ¦ förklaring".
             k är kontrollen, där lösningen sätts in i en ekvation. prov är kontrollen av ett förenklat uttryck.
   gor       instruktionen till textproblemen.
   utan      delmål som inte ska vara med på bladet.   start  antal uppgifter från början, om det inte ska vara 6.
   brett     delmål med längre text, som skrivs i en kolumn.
   ovning    egna rutinuppgifter till ett delmål, när de i uppgifter/ har för mycket text.
   text      textproblem. r är räknesättet, för arbetsbladen i flera-satt/. kraver är delmålet som eleven behöver ha tränat på: problemet kommer bara med om det finns på bladet. */
const Innehall = {
  'a7-prio': {
    gor: 'Skriv ett uttryck och räkna ut det.',
    exempel: {
      'a7-prio-1': { p: { a: '3..12', b: '2..6', c: '3..9' }, t: '{a} + {b} · {c}', s: '{a+b*c}',
        l: '= {a} + {b*c} ¦ Multiplikation går före addition. Börja med {b} · {c}.\n= {a+b*c} ¦ Addera sist.' },
      'a7-prio-2': { p: { a: '2..9', b: '2..9', c: '2..6' }, v: 'a!=b', t: '({a} + {b}) · {c}', s: '{(a+b)*c}',
        l: '= {a+b} · {c} ¦ Det som står i parentesen räknas alltid först.\n= {(a+b)*c} ¦ Multiplicera.' },
      'a7-prio-3': { p: { b: '2..5', c: '2..6', d: '1..5', r: '2..20', a: '=b*(c+d)+r' }, t: '{a} − {b} · ({c} + {d})', s: '{r}',
        l: '= {a} − {b} · {c+d} ¦ Först parentesen.\n= {a} − {b*(c+d)} ¦ Sedan multiplikationen.\n= {r} ¦ Subtrahera sist.' }
    },
    text: [
      { kraver: 'a7-prio-1', p: { k: '2..6', a: '15..30', b: '12..25' }, v: 'a!=b', t: '{k} glassar kostar {a} kr styck och en dricka kostar {b} kr. Hur mycket kostar allt tillsammans?', s: '{k*a+b} kr', l: '{k} · {a} + {b} = {k*a} + {b} = {k*a+b} kr' },
      { kraver: 'a7-prio-1', p: { B: '200,300,500', k: '2..4', a: '25..60' }, v: 'B-k*a>=20', t: 'Du har {B} kr och köper {k} biljetter för {a} kr styck. Hur mycket har du kvar?', s: '{B-k*a} kr', l: '{B} − {k} · {a} = {B} − {k*a} = {B-k*a} kr' },
      { kraver: 'a7-prio-1', p: { v: '2..3', b: '2..5', p: '110,120,130,140', q: '70,80,90' }, v: 'v!=b', t: '{v} vuxna och {b} barn går på bio. En vuxenbiljett kostar {p} kr och en barnbiljett {q} kr. Hur mycket kostar det för alla?', s: '{v*p+b*q} kr', l: '{v} · {p} + {b} · {q} = {v*p} + {b*q} = {v*p+b*q} kr' },
      { kraver: 'a7-prio-2', p: { k: '3..6', b: '65..95', c: '15..25' }, t: '{k} vänner köper varsin hamburgare för {b} kr och varsin läsk för {c} kr. Hur mycket kostar det tillsammans?', s: '{k*(b+c)} kr', l: '{k} · ({b} + {c}) = {k} · {b+c} = {k*(b+c)} kr' },
      { kraver: 'a7-prio-2', p: { k: '3..5', q: '45..90', d: '25..40', P: '=k*q-d' }, v: 'P>=100', t: '{k} kompisar delar lika på en pizza för {P} kr och en stor dricka för {d} kr. Hur mycket ska var och en betala?', s: '{q} kr', l: '⟦{P} + {d}|{k}⟧ = ⟦{k*q}|{k}⟧ = {q} kr' },
      { kraver: 'a7-prio-3', p: { A: '200,300,400', k: '3..5', a: '8..15', b: '20..35' }, v: 'A-k*(a+b)>=10', t: 'Du har {A} kr och köper {k} paket. I varje paket finns en penna för {a} kr och ett block för {b} kr. Hur mycket har du kvar?', s: '{A-k*(a+b)} kr', l: '{A} − {k} · ({a} + {b}) = {A} − {k} · {a+b} = {A} − {k*(a+b)} = {A-k*(a+b)} kr' }
    ]
  },
  'a7-ekv': {
    gor: 'Skriv en ekvation och lös problemet.',
    exempel: {
      'a7-ekv-1': { p: { x: '4..15', a: '3..12' }, v: 'a!=x', t: 'x + {a} = {x+a}', s: 'x = {x}',
        l: 'x = {x+a} − {a} ¦ x ska stå ensamt. Ta bort {a}: subtrahera {a} från båda leden.\nx = {x} ¦ ', k: 'Vänster led: {x} + {a} = {x+a}\nHöger led: {x+a}' },
      'a7-ekv-2': { p: { a: '2..6', x: '3..9', b: '2..12' }, t: '{a}x + {b} = {a*x+b}', s: 'x = {x}',
        l: '{a}x = {a*x} ¦ Börja med att ta bort talet som står utan x: subtrahera {b} från båda leden.\nx = ⟦{a*x}|{a}⟧ ¦ {a}x betyder {a} · x. Dividera båda leden med {a}.\nx = {x} ¦ ', k: 'Vänster led: {a} · {x} + {b} = {a*x+b}\nHöger led: {a*x+b}' },
      'a7-ekv-3': { p: { a: '2..6', q: '3..9', b: '1..9' }, t: '⟦x|{a}⟧ + {b} = {q+b}', s: 'x = {a*q}',
        l: '⟦x|{a}⟧ = {q} ¦ Börja med att ta bort talet som står utan x: subtrahera {b} från båda leden.\nx = {q} · {a} ¦ x är dividerat med {a}. Multiplicera båda leden med {a}.\nx = {a*q} ¦ ', k: 'Vänster led: ⟦{a*q}|{a}⟧ + {b} = {q+b}\nHöger led: {q+b}' }
    },
    text: [
      { kraver: 'a7-ekv-1', p: { a: '45..180', b: '30..200' }, v: 'a!=b', t: 'Ali köper en bok för {a} kr och har sedan {b} kr kvar. Hur mycket hade Ali från början?', s: '{a+b} kr', l: 'x kr är det Ali hade från början.\nx − {a} = {b}\nx = {a+b}' },
      { kraver: 'a7-ekv-1', p: { a: '3..8', x: '12..45' }, t: '{a} lika långa brädor är tillsammans {a*x} dm långa. Hur lång är en bräda?', s: '{x} dm', l: 'x dm är längden på en bräda.\n{a}x = {a*x}\nx = {x}' },
      { kraver: 'a7-ekv-2', p: { a: '20,25,30,35,40', b: '50,60,80,100', x: '2..7' }, t: 'Att hyra en cykel kostar {b} kr i startavgift och {a} kr per timme. Sara betalade {a*x+b} kr. Hur många timmar hyrde Sara cykeln?', s: '{x} timmar', l: 'x är antalet timmar.\n{a}x + {b} = {a*x+b}\n{a}x = {a*x}\nx = {x}' },
      { kraver: 'a7-ekv-2', p: { a: '3..6', x: '9..24', b: '18..40' }, t: '{a} lika dyra pennor och ett block för {b} kr kostar tillsammans {a*x+b} kr. Vad kostar en penna?', s: '{x} kr', l: 'x kr är priset för en penna.\n{a}x + {b} = {a*x+b}\n{a}x = {a*x}\nx = {x}' },
      { kraver: 'a7-ekv-2', p: { a: '3..8', x: '4..12', b: '2..15' }, v: 'a*x>b', t: 'Jag tänker på ett tal, multiplicerar det med {a} och subtraherar {b}. Svaret blir {a*x-b}. Vilket är talet?', s: '{x}', l: 'x är talet.\n{a}x − {b} = {a*x-b}\n{a}x = {a*x}\nx = {x}' },
      { kraver: 'a7-ekv-3', p: { a: '3..5', q: '40..90', b: '20,30,50' }, t: '{a} syskon delar lika på en summa pengar. Sedan får vart och ett av dem {b} kr till av sin farmor. Då har de {q+b} kr var. Hur stor var summan som de delade på?', s: '{a*q} kr', l: 'x kr är summan som de delade på.\n⟦x|{a}⟧ + {b} = {q+b}\n⟦x|{a}⟧ = {q}\nx = {a*q}' }
    ]
  },
  'a8-varde': {
    gor: 'Lös problemet.',
    exempel: {
      'a8-varde-1': { p: { a: '2..9', x: '2..9', b: '1..12' }, v: 'a!=x', t: '{a}x + {b} när x = {x}', s: '{a*x+b}',
        l: '{a} · {x} + {b} ¦ Byt ut x mot {x}. Kom ihåg att {a}x betyder {a} · x.\n= {a*x} + {b} ¦ Multiplicera först.\n= {a*x+b} ¦ ' },
      'a8-varde-2': { p: { a: '2..6', k: '2..6', b: '1..12' }, v: 'b!=a*k', t: '{a}x + {b} när x = −{k}', s: '{n(b-a*k)}',
        l: '{a} · (−{k}) + {b} ¦ Byt ut x mot −{k}. Skriv parentes runt det negativa talet.\n= −{a*k} + {b} ¦ Positivt tal gånger negativt tal blir negativt.\n= {n(b-a*k)} ¦ ' },
      'a8-varde-3': { p: { a: '2..4', k: '3..5', m: '2..5' }, t: 'x² − {a}y när x = −{k} och y = {m}', s: '{n(k*k-a*m)}',
        l: '(−{k})² − {a} · {m} ¦ Byt ut x mot −{k} och y mot {m}. Skriv parentes runt det negativa talet.\n= {k*k} − {a*m} ¦ (−{k})² betyder (−{k}) · (−{k}). Minus gånger minus blir plus.\n= {n(k*k-a*m)} ¦ ' }
    },
    text: [
      { kraver: 'a8-varde-1', p: { a: '40,50,60,70', b: '50,80,100,120', x: '2..6' }, t: 'Att hyra en kajak i x timmar kostar {a}x + {b} kr. Hur mycket kostar det att hyra kajaken i {x} timmar?', s: '{a*x+b} kr', l: '{a} · {x} + {b} = {a*x} + {b} = {a*x+b} kr' },
      { kraver: 'a8-varde-1', p: { a: '2..3', x: '2..6', c: '20..30' }, t: 'Ett ljus är ({c} − {a}x) cm långt när det har brunnit i x timmar. Hur långt är ljuset efter {x} timmar?', s: '{c-a*x} cm', l: '{c} − {a} · {x} = {c} − {a*x} = {c-a*x} cm' },
      { kraver: 'a8-varde-1', p: { a: '3..9', b: '2..8', x: '4..12' }, t: 'I en teatersalong finns {a} lösa stolar och x rader med {b} stolar i varje. Det ger {b}x + {a} platser. Hur många platser finns det om x = {x}?', s: '{b*x+a} platser', l: '{b} · {x} + {a} = {b*x} + {a} = {b*x+a} platser' },
      { kraver: 'a8-varde-2', p: { k: '5,10,15,20,25,30' }, t: 'Formeln 1,8C + 32 gör om temperaturen C grader Celsius till grader Fahrenheit. Hur många grader Fahrenheit är −{k} °C?', s: '{n(32-9*k/5)} °F', l: '1,8 · (−{k}) + 32 = −{9*k/5} + 32 = {n(32-9*k/5)} °F' },
      { kraver: 'a8-varde-2', p: { a: '2..5', b: '3..12', k: '2..5' }, v: 'b!=a*k', t: 'Klockan 12 är det {b} °C. Temperaturen x timmar efter klockan 12 är ({b} + {a}x) °C. Räkna ut vad temperaturen var {k} timmar före klockan 12, alltså när x = −{k}.', s: '{n(b-a*k)} °C', l: '{b} + {a} · (−{k}) = {b} − {a*k} = {n(b-a*k)} °C' },
      { kraver: 'a8-varde-3', p: { t: '2..6' }, t: 'En sten som släpps från en hög höjd har fallit ungefär 5t² meter efter t sekunder. Hur långt har stenen fallit efter {t} sekunder?', s: '{5*t*t} m', l: '5 · {t}² = 5 · {t*t} = {5*t*t} m' }
    ]
  },
  'a8-forenkla': {
    gor: 'Skriv ett uttryck och förenkla det så långt det går.',
    exempel: {
      'a8-forenkla-1': { p: { c: '2..4', m: '2..5', a: '=c+m', b: '1..4', d: '5..9' }, t: '{a}x − {b} − {c}x + {d}', s: '{m}x + {d-b}',
        l: '= {a}x − {c}x − {b} + {d} ¦ Samla x-termerna för sig och talen för sig. Tecknet framför följer alltid med termen.\n= {m}x + {d-b} ¦ Räkna ihop. En x-term och ett tal går inte att slå ihop.', prov: 'Före: {a} · 10 − {b} − {c} · 10 + {d} = {a*10-b-c*10+d}. Efter: {m} · 10 + {d-b} = {m*10+d-b}.' },
      'a8-forenkla-2': { p: { a: '2..8', b: '2..8', c: '2..9' }, t: '{a}x + ({b}x − {c})', s: '{a+b}x − {c}',
        l: '= {a}x + {b}x − {c} ¦ Det står plus framför parentesen. Då kan den tas bort utan att något tecken ändras.\n= {a+b}x − {c} ¦ Räkna ihop x-termerna.', prov: 'Före: {a} · 10 + ({b} · 10 − {c}) = {a*10+b*10-c}. Efter: {a+b} · 10 − {c} = {(a+b)*10-c}.' },
      'a8-forenkla-3': { p: { b: '2..5', m: '2..4', a: '=b+m', c: '2..9' }, t: '{a}x − ({b}x − {c})', s: '{m}x + {c}',
        l: '= {a}x − {b}x + {c} ¦ Minustecknet gäller hela parentesen. Båda termerna i den byter tecken.\n= {m}x + {c} ¦ Räkna ihop x-termerna.', prov: 'Före: {a} · 10 − ({b} · 10 − {c}) = {a*10-b*10+c}. Efter: {m} · 10 + {c} = {m*10+c}.' },
      'a8-forenkla-4': { p: { c: '2..5', m: '2..4', a: '=c+m', b: '2..9', d: '2..9' }, v: 'b!=d', t: '({a}x + {b}) − ({c}x − {d})', s: '{m}x + {b+d}',
        l: '= {a}x + {b} − {c}x + {d} ¦ Den första parentesen kan bara tas bort. Den andra har minus framför sig, så båda termerna i den byter tecken.\n= {a}x − {c}x + {b} + {d} ¦ Samla x-termerna för sig och talen för sig.\n= {m}x + {b+d} ¦ Räkna ihop.', prov: 'Före: ({a} · 10 + {b}) − ({c} · 10 − {d}) = {a*10+b-c*10+d}. Efter: {m} · 10 + {b+d} = {m*10+b+d}.' }
    },
    text: [
      { kraver: 'a8-forenkla-1', p: { a: '2..6', b: '2..9' }, t: 'En rektangel har sidorna {a}x cm och (x + {b}) cm. Hur stor är omkretsen?', s: '({2*a+2}x + {2*b}) cm', l: '{a}x + x + {b} + {a}x + x + {b} = {2*a+2}x + {2*b}' },
      { kraver: 'a8-forenkla-1', p: { a: '2..6', b: '2..6', c: '2..9' }, v: 'a!=b', t: 'En triangel har sidorna {a}x cm, {b}x cm och (x + {c}) cm. Hur stor är omkretsen?', s: '({a+b+1}x + {c}) cm', l: '{a}x + {b}x + x + {c} = {a+b+1}x + {c}' },
      { kraver: 'a8-forenkla-2', p: { b: '5..20', a: 'b+5..60' }, t: 'Ida har x kr. Hugo har {a} kr mer än Ida och Sam har {b} kr mindre än Ida. Hur mycket har de tillsammans?', s: '(3x + {a-b}) kr', l: 'x + (x + {a}) + (x − {b}) = x + x + {a} + x − {b} = 3x + {a-b}' },
      { kraver: 'a8-forenkla-3', p: { a: '3..8', b: '2..9' }, t: 'Ett rep är {a}x m långt. Du klipper av en bit som är (x + {b}) m lång. Hur mycket är kvar av repet?', s: '({a-1}x − {b}) m', l: '{a}x − (x + {b}) = {a}x − x − {b} = {a-1}x − {b}' },
      { kraver: 'a8-forenkla-3', p: { c: '2..4', m: '2..4', a: '=c+m', b: '2..9' }, t: 'En buss har {a}x passagerare. Vid en hållplats går ({c}x − {b}) passagerare av och ingen går på. Hur många är kvar på bussen?', s: '{m}x + {b}', l: '{a}x − ({c}x − {b}) = {a}x − {c}x + {b} = {m}x + {b}' },
      { kraver: 'a8-forenkla-4', p: { c: '2..4', m: '2..4', a: '=c+m', b: '2..9', d: '2..9' }, t: 'Elsa har ({a}x + {b}) kulor och Noah har ({c}x − {d}) kulor. Hur många fler kulor har Elsa än Noah?', s: '{m}x + {b+d}', l: '({a}x + {b}) − ({c}x − {d}) = {a}x + {b} − {c}x + {d} = {m}x + {b+d}' }
    ]
  },
  'a8-mult': {
    gor: 'Skriv ett uttryck med parentes. Multiplicera sedan in och förenkla.',
    exempel: {
      'a8-mult-1': { p: { a: '2..9', b: '2..9' }, t: '{a}(x + {b})', s: '{a}x + {a*b}',
        l: '= {a} · x + {a} · {b} ¦ Multiplicera {a} med båda termerna i parentesen.\n= {a}x + {a*b} ¦ ', prov: 'Före: {a} · (10 + {b}) = {a*(10+b)}. Efter: {a} · 10 + {a*b} = {a*10+a*b}.' },
      'a8-mult-2': { p: { a: '2..6', b: '2..9' }, t: '−{a}(x − {b})', s: '−{a}x + {a*b}',
        l: '= −{a} · x + {a} · {b} ¦ Multiplicera −{a} med båda termerna. Minus gånger minus blir plus, så den andra termen blir positiv.\n= −{a}x + {a*b} ¦ ', prov: 'Före: −{a} · (10 − {b}) = {n(-a*(10-b))}. Efter: −{a} · 10 + {a*b} = {n(-a*10+a*b)}.' },
      'a8-mult-3': { p: { k: '2..5', a: '2..9' }, t: '{k}x(x − {a})', s: '{k}x² − {k*a}x',
        l: '= {k}x · x − {k}x · {a} ¦ Multiplicera {k}x med båda termerna i parentesen.\n= {k}x² − {k*a}x ¦ x · x skrivs x². Termerna x² och x är olika sorter och går inte att slå ihop.', prov: 'Före: {k} · 10 · (10 − {a}) = {k*10*(10-a)}. Efter: {k} · 10² − {k*a} · 10 = {k*100-k*a*10}.' },
      'a8-mult-4': { p: { a: '2..7', b: '2..8' }, v: 'a!=b', t: '(x + {a})(x + {b})', s: 'x² + {a+b}x + {a*b}',
        l: '= x · x + x · {b} + {a} · x + {a} · {b} ¦ Varje term i den första parentesen multipliceras med varje term i den andra. Det blir fyra produkter.\n= x² + {b}x + {a}x + {a*b} ¦ Räkna ut produkterna.\n= x² + {a+b}x + {a*b} ¦ Räkna ihop x-termerna.', prov: 'Före: (10 + {a}) · (10 + {b}) = {(10+a)*(10+b)}. Efter: 10² + {a+b} · 10 + {a*b} = {100+(a+b)*10+a*b}.' },
      'a8-mult-5': { p: { a: '2..6', k: '2..4', b: '2..7' }, v: 'b!=a*k && a*k-b!=1 && b-a*k!=1', t: '(x − {a})({k}x + {b})', s: '{pol2(k,b-a*k,-a*b)}',
        l: '= x · {k}x + x · {b} − {a} · {k}x − {a} · {b} ¦ Fyra produkter. Minustecknet hör ihop med {a}, så de två sista blir negativa.\n= {k}x² + {b}x − {a*k}x − {a*b} ¦ Räkna ut produkterna.\n= {pol2(k,b-a*k,-a*b)} ¦ Räkna ihop x-termerna.', prov: 'Före: (10 − {a}) · ({k} · 10 + {b}) = {(10-a)*(k*10+b)}. Efter blir det också {k*100+(b-a*k)*10-a*b}.' }
    },
    text: [
      { kraver: 'a8-mult-1', p: { a: '3..9', b: '2..9' }, t: 'En rektangel har sidorna {a} cm och (x + {b}) cm. Hur stor är arean?', s: '({a}x + {a*b}) cm²', l: '{a}(x + {b}) = {a}x + {a*b}' },
      { kraver: 'a8-mult-1', p: { a: '3..6', b: '25,30,35,40,45' }, t: '{a} vänner köper varsin biobiljett för x kr och varsin popcorn för {b} kr. Hur mycket kostar det tillsammans?', s: '({a}x + {a*b}) kr', l: '{a}(x + {b}) = {a}x + {a*b}' },
      { kraver: 'a8-mult-3', p: { a: '2..9' }, t: 'En rektangel är x cm bred och {a} cm längre än den är bred. Hur stor är arean?', s: '(x² + {a}x) cm²', l: 'x(x + {a}) = x² + {a}x' },
      { kraver: 'a8-mult-3', p: { k: '2..4', a: '2..6' }, t: 'En rektangel har sidorna {k}x cm och (x − {a}) cm. Hur stor är arean?', s: '({k}x² − {k*a}x) cm²', l: '{k}x(x − {a}) = {k}x² − {k*a}x' },
      { kraver: 'a8-mult-4', p: { a: '2..6', b: '2..8' }, v: 'a!=b', t: 'En kvadrat har sidan x m. Den görs {a} m längre åt ena hållet och {b} m längre åt det andra. Hur stor är den nya rektangelns area?', s: '(x² + {a+b}x + {a*b}) m²', l: '(x + {a})(x + {b}) = x² + {b}x + {a}x + {a*b} = x² + {a+b}x + {a*b}' },
      { kraver: 'a8-mult-5', p: { a: '2..5', k: '2..3', b: '2..5' }, v: 'b!=a*k', t: 'En gräsmatta är en rektangel med sidorna ({k}x + {b}) m och (x − {a}) m. Hur stor är arean?', s: '({pol2(k,b-a*k,-a*b)}) m²', l: '(x − {a})({k}x + {b}) = {k}x² + {b}x − {a*k}x − {a*b} = {pol2(k,b-a*k,-a*b)}' }
    ]
  },
  'a8-ekv': {
    gor: 'Skriv en ekvation och lös problemet.',
    exempel: {
      'a8-ekv-1': {
        p: { c: '2..4', m: '2..4', a: '=c+m', x: '3..7', b: '2..9', d: '=m*x+b' },
        t: '{a}x + {b} = {c}x + {d}', s: 'x = {x}',
        l: '{a-c}x + {b} = {d} ¦ Börja med att ta bort den minsta x-termen. Den är {c}x, så subtrahera {c}x från båda leden.\n{a-c}x = {d-b} ¦ Ta bort talet som står bredvid x-termen: subtrahera {b} från båda leden.\nx = ⟦{d-b}|{a-c}⟧ ¦ Dividera båda leden med {a-c}.\nx = {x} ¦ ',
        k: 'Vänster led: {a} · {x} + {b} = {a*x+b}\nHöger led: {c} · {x} + {d} = {c*x+d}'
      },
      'a8-ekv-2': {
        p: { b: '2..4', c: '2..4', x: '2..6', a: '5..19', d: '=(b+c)*x-a' }, v: 'd>0 && a!=d',
        t: '{a} − {b}x = {c}x − {d}', s: 'x = {x}',
        l: '{a} = {b+c}x − {d} ¦ Ta bort den minsta x-termen. Den är −{b}x, så addera {b}x till båda leden.\n{a+d} = {b+c}x ¦ Ta bort −{d}: addera {d} till båda leden.\n⟦{a+d}|{b+c}⟧ = x ¦ Dividera båda leden med {b+c}.\nx = {x} ¦ Leden får byta plats.',
        k: 'Vänster led: {a} − {b} · {x} = {n(a-b*x)}\nHöger led: {c} · {x} − {d} = {n(c*x-d)}'
      },
      'a8-ekv-3': {
        p: { c: '2..3', m: '2..3', a: '=c+m', x: '3..8', b: '1..5', d: '=m*x+a*b' },
        t: '{a}(x + {b}) = {c}x + {d}', s: 'x = {x}',
        l: '{a}x + {a*b} = {c}x + {d} ¦ Multiplicera {a} med båda termerna i parentesen.\n{a-c}x + {a*b} = {d} ¦ Ta bort den minsta x-termen: subtrahera {c}x från båda leden.\n{a-c}x = {d-a*b} ¦ Subtrahera {a*b} från båda leden.\nx = ⟦{d-a*b}|{a-c}⟧ ¦ Dividera båda leden med {a-c}.\nx = {x} ¦ ',
        k: 'Vänster led: {a} · ({x} + {b}) = {a*(x+b)}\nHöger led: {c} · {x} + {d} = {c*x+d}'
      },
      'a8-ekv-4': {
        p: { b: '2..4', d: '2..3', m: '2..3', a: '=b+d+m', x: '3..8', c: '2..9', e: '=m*x-c' }, v: 'e>0',
        t: '{a}x − ({b}x + {c}) = {d}x + {e}', s: 'x = {x}',
        l: '{a}x − {b}x − {c} = {d}x + {e} ¦ Minustecknet gäller hela parentesen. Båda termerna i den byter tecken.\n{a-b}x − {c} = {d}x + {e} ¦ Förenkla vänster led.\n{m}x − {c} = {e} ¦ Ta bort den minsta x-termen: subtrahera {d}x från båda leden.\n{m}x = {e+c} ¦ Addera {c} till båda leden.\nx = ⟦{e+c}|{m}⟧ ¦ Dividera båda leden med {m}.\nx = {x} ¦ ',
        k: 'Vänster led: {a} · {x} − ({b} · {x} + {c}) = {a*x-b*x-c}\nHöger led: {d} · {x} + {e} = {d*x+e}'
      }
    },
    text: [
      { kraver: 'a8-ekv-1', p: { c: '20,30,40,50', m: '10,20,30', a: '=c+m', x: '3..12', d: '50,100,150,200', b: '=d+m*x' }, t: 'Elsa har {d} kr och sparar {a} kr i veckan. Noah har {b} kr och sparar {c} kr i veckan. Efter hur många veckor har de lika mycket pengar?', s: '{x} veckor', l: 'x är antalet veckor.\n{a}x + {d} = {c}x + {b}\n{m}x + {d} = {b}\n{m}x = {m*x}\nx = {x}' },
      { kraver: 'a8-ekv-1', p: { c: '2..5', m: '2..4', a: '=c+m', x: '3..12', b: '2..9', d: '=m*x+b' }, t: 'Jag tänker på ett tal. Om jag multiplicerar talet med {a} och lägger till {b} får jag samma svar som om jag multiplicerar det med {c} och lägger till {d}. Vilket är talet?', s: '{x}', l: 'x är talet.\n{a}x + {b} = {c}x + {d}\n{m}x + {b} = {d}\n{m}x = {m*x}\nx = {x}' },
      { kraver: 'a8-ekv-1', p: { c: '2..3', m: '1..3', a: '=c+m', x: '8..15', b: '2..9', d: '=m*x+b' }, t: 'I varje påse finns lika många karameller. {a} påsar och {b} lösa karameller är lika många som {c} påsar och {d} lösa karameller. Hur många karameller finns i en påse?', s: '{x} karameller', l: 'x är antalet karameller i en påse.\n{a}x + {b} = {c}x + {d}\n{x(m)} + {b} = {d}\n{x(m)} = {m*x}\nx = {x}' },
      { kraver: 'a8-ekv-1', p: { p: '30,35,40,45', m: '5,10,15', x: '2..6', s: '20,30,40', S: '=s+m*x' }, t: 'I bowlinghall A kostar skorna {S} kr och varje serie {p} kr. I hall B kostar skorna {s} kr och varje serie {p+m} kr. Vid hur många serier kostar det lika mycket i båda hallarna?', s: '{x} serier', l: 'x är antalet serier.\n{p}x + {S} = {p+m}x + {s}\n{S} = {m}x + {s}\n{S-s} = {m}x\nx = {x}' },
      { kraver: 'a8-ekv-2', p: { c: '1..2', m: '1..2', b: '=c+m', x: '2..6', r: '3..8', a: '=b*x+r', d: '=c*x+r' }, t: 'Ett vitt ljus är {a} cm långt och blir {b} cm kortare varje timme. Ett rött ljus är {d} cm långt och blir {c} cm kortare varje timme. Efter hur många timmar är ljusen lika långa?', s: '{x} timmar', l: 'x är antalet timmar.\n{a} − {x(b)} = {d} − {x(c)}\n{a} = {d} + {x(m)}\n{a-d} = {x(m)}\nx = {x}' },
      { kraver: 'a8-ekv-2', p: { b: '3..8', c: '2..7', x: '4..12', d: '10,15,20,25,30', a: '=(b+c)*x+d' }, t: 'I en tank finns {a} liter vatten. Varje minut rinner {b} liter ut. I en annan tank finns {d} liter, och där fylls det på med {c} liter varje minut. Efter hur många minuter är det lika mycket vatten i tankarna?', s: '{x} minuter', l: 'x är antalet minuter.\n{a} − {b}x = {c}x + {d}\n{a} = {b+c}x + {d}\n{a-d} = {b+c}x\nx = {x}' },
      { kraver: 'a8-ekv-3', p: { k: '3..5', x: '6..14', n: '=(k-2)*x' }, v: 'k*x>=27 && k*x<=48', t: 'Leos mamma är {k} gånger så gammal som Leo. Om {n} år är hon dubbelt så gammal som Leo är då. Hur gammal är Leo nu?', s: '{x} år', l: 'x är Leos ålder nu.\n{k}x + {n} = 2(x + {n})\n{k}x + {n} = 2x + {2*n}\n{x(k-2)} + {n} = {2*n}\n{x(k-2)} = {n}\nx = {x}' },
      { kraver: 'a8-ekv-3', p: { b: '2..9' }, t: 'En kvadrat har sidan x cm. En liksidig triangel har sidan (x + {b}) cm. Figurerna har samma omkrets. Hur lång är kvadratens sida?', s: '{3*b} cm', l: '4x = 3(x + {b})\n4x = 3x + {3*b}\nx = {3*b}' },
      { kraver: 'a8-ekv-3', p: { a: '2..5', m: '1..3', c: '=a+m', b: '20,30,40,50,60', x: '=a*b/m' }, v: 'x==floor(x) && x>=30 && x<=150', t: 'En vuxenbiljett kostar {b} kr mer än en barnbiljett. {a} vuxenbiljetter kostar lika mycket som {c} barnbiljetter. Vad kostar en barnbiljett?', s: '{x} kr', l: 'x kr är priset för en barnbiljett.\n{a}(x + {b}) = {c}x\n{a}x + {a*b} = {c}x\n{a*b} = {x(m)}\nx = {x}' },
      { kraver: 'a8-ekv-4', p: { b: '2..3', d: '2..3', m: '1..3', a: '=b+d+m', x: '10..24', c: '2..9', e: '=m*x-c' }, t: 'Det ligger lika många pennor i varje ask. En lärare har {a} askar och delar ut {b} hela askar och dessutom {c} pennor. Då finns det kvar lika många pennor som i {d} askar och {e} lösa pennor. Hur många pennor ligger i en ask?', s: '{x} pennor', l: 'x är antalet pennor i en ask.\n{a}x − ({b}x + {c}) = {d}x + {e}\n{a}x − {b}x − {c} = {d}x + {e}\n{a-b}x − {c} = {d}x + {e}\n{x(m)} − {c} = {e}\n{x(m)} = {m*x}\nx = {x}' }
    ]
  }
};
if (typeof module !== 'undefined') module.exports = Innehall;
