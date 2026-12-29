/* Lösta exempel och textproblem för resten av tal och algebra. Skrivs på samma sätt som i innehall.js. */
Object.assign(Innehall, {
  /* ---------- Tal ---------- */
  't7-pos': {
    gor: 'Lös problemet.',
    exempel: {
      't7-pos-1': { p: { a: '1..9', b: '1..9', c: '1..9', d: '1..9' }, v: 'b!=a && b!=c && b!=d', t: 'Vilket värde har siffran {b} i talet {st(a*1000+b*100+c*10+d)}?', s: '{b*100}',
        l: '{a*1000} + {b*100} + {c*10} + {d} ¦ Dela upp talet efter siffrornas platser: tusental, hundratal, tiotal och ental.\n{b*100} ¦ Siffran {b} står på hundratalens plats. Den är värd {b} hundratal.' },
      't7-pos-2': { p: { a: '2..9', b: '2..9', c: '2..9' }, t: '{a} tusental, {b} tiotal och {c} ental', s: '{a*1000+b*10+c}',
        l: '{a*1000} + {b*10} + {c} ¦ Skriv hur mycket varje del är värd.\n= {a*1000+b*10+c} ¦ Det finns inga hundratal, så där skrivs en nolla. Utan nollan blir talet ett helt annat.' }
    },
    text: [
      { kraver: 't7-pos-1', p: { a: '1..9', b: '1..9', c: '1..9' }, v: 'a!=b && b!=c', t: 'Kim säger att siffran {b} i {a},{b}{c} är värd {b}. Förklara vad som är fel och skriv det rätta värdet.', s: '{n(b/10)}', l: 'Siffran {b} står på tiondelarnas plats.\n⟦{b}|10⟧ = {n(b/10)}' },
      { kraver: 't7-pos-1', p: { a: '2..9' }, t: 'I talet {a*1100} finns siffran {a} två gånger. Hur många gånger så mycket är den första värd jämfört med den andra?', s: '10 gånger', l: '⟦{a*1000}|{a*100}⟧ = 10 gånger' },
      { kraver: 't7-pos-2', p: { a: '2..9', b: '2..9', c: '2..9' }, t: 'I en kassa ligger {a} tusenlappar, {b} hundralappar och {c} enkronor. Hur mycket pengar är det?', s: '{a*1000+b*100+c} kr', l: '{a*1000} + {b*100} + {c} = {a*1000+b*100+c} kr' },
      { kraver: 't7-pos-2', p: { a: '1..3', b: '4..6', c: '7..9' }, t: 'Använd siffrorna {b}, {a} och {c} en gång var. Skriv det största och det minsta tresiffriga talet du kan. Hur stor är skillnaden mellan dem?', s: '{99*(c-a)}', l: 'Störst: {c}{b}{a}. Minst: {a}{b}{c}.\n{c*100+b*10+a} − {a*100+b*10+c} = {99*(c-a)}' }
    ]
  },
  't7-dec': {
    gor: 'Lös problemet.',
    exempel: {
      't7-dec-1': { p: { a: '3..9', b: '5..9', c: '2..8', d: '5..9' }, v: 'b!=d && b+d!=10 && a!=c', t: '{a},{b} + {c},{d}', s: '{n(a+c+(b+d)/10)}',
        l: '{b} + {d} = {b+d} ¦ Börja med tiondelarna. {b+d} tiondelar är 1 hel och {b+d-10} tiondelar.\n{a} + {c} + 1 = {a+c+1} ¦ Addera de hela och den hela du växlade till.\n{n(a+c+(b+d)/10)} ¦ ' },
      't7-dec-2': { p: { c: '41..99', a: '101..389' }, v: 'a%10!=0 && c%10!=0 && a%100>10', t: '{dec(c/10,1)} − {dec(a/100,2)}', s: '{n(c/10-a/100)}',
        l: '= {dec(c/10,2)} − {dec(a/100,2)} ¦ Skriv talen med lika många decimaler. {dec(c/10,1)} är lika mycket som {dec(c/10,2)}. Då hamnar rätt siffror under varandra.\n= {n(c/10-a/100)} ¦ Subtrahera hundradelar för sig, tiondelar för sig och hela för sig. Växla när det behövs.' }
    },
    text: [
      { kraver: 't7-dec-1', r: 'add', p: { a: '12..45', b: '12..45' }, v: 'a%10!=0 && b%10!=0', t: 'Du går {n(a/10)} km på förmiddagen och {n(b/10)} km på eftermiddagen. Hur långt går du sammanlagt?', s: '{n((a+b)/10)} km', l: '{n(a/10)} + {n(b/10)} = {n((a+b)/10)} km' },
      { kraver: 't7-dec-1', r: 'sub', p: { a: '372..379', b: '380..396' }, v: 'b%10!=0', t: 'På morgonen har du {n(a/10)} °C i kroppstemperatur. På kvällen är den {n(b/10)} °C. Hur mycket har den stigit?', s: '{n((b-a)/10)} °C', l: '{n(b/10)} − {n(a/10)} = {n((b-a)/10)} °C' },
      { kraver: 't7-dec-2', r: 'sub', p: { a: '15..35', b: '101..399' }, v: 'a%10!=0 && b%10!=0 && a*10>b', t: 'En bräda är {n(a/10)} m lång. Du sågar av {n(b/100)} m. Hur lång är biten som är kvar?', s: '{n(a/10-b/100)} m', l: '{dec(a/10,2)} − {dec(b/100,2)} = {n(a/10-b/100)} m' },
      { kraver: 't7-dec-2', r: 'add', p: { a: '395..450', b: '11..29' }, v: 'a%10!=0', t: 'I längdhopp hoppar Alva {n(a/100)} m i första hoppet. I andra hoppet kommer Alva {n(b/100)} m längre. Hur långt är andra hoppet?', s: '{n((a+b)/100)} m', l: '{dec(a/100,2)} + {dec(b/100,2)} = {n((a+b)/100)} m' },
      { kraver: 't7-dec-2', r: 'add', p: { a: '15..45', b: '105..395' }, v: 'a%10!=0 && b%10!=0', t: 'Leo räknar {n(a/10)} + {n(b/100)} och ställer upp talen så att de sista siffrorna hamnar under varandra. Förklara vad som blir fel och räkna ut summan.', s: '{n(a/10+b/100)}', l: 'Decimaltecknen ska stå under varandra.\n{dec(a/10,2)} + {dec(b/100,2)} = {n(a/10+b/100)}' }
    ]
  },
  't7-tio': {
    gor: 'Lös problemet.',
    exempel: {
      't7-tio-1': { p: { a: '101..989', k: '10,1000' }, v: 'a%10!=0', t: '{n(a/100)} · {k}', s: '{st(a*k/100)}',
        l: '{st(a*k/100)} ¦ När ett tal multipliceras med {k} blir varje siffra värd {k} gånger så mycket. Siffrorna flyttar {if(k==10,1,3)} steg åt vänster i positionssystemet.' },
      't7-tio-2': { p: { a: '12..98', k: '100' }, v: 'a%10!=0', t: '⟦{a}|{k}⟧', s: '{n(a/k)}',
        l: '= {n(a/k)} ¦ När ett tal divideras med 100 blir varje siffra värd en hundradel av vad den var. Siffrorna flyttar 2 steg åt höger, så {a} ental blir {a} hundradelar.' }
    },
    text: [
      { kraver: 't7-tio-1', p: { a: '15..95' }, v: 'a%10!=0', t: 'Ett gem väger {n(a/100)} g. Hur mycket väger 1000 gem?', s: '{a*10} g', l: '1000 · {n(a/100)} = {a*10} g' },
      { kraver: 't7-tio-1', p: { a: '105..195' }, v: 'a%10!=0', t: 'En euro kostar {n(a/10)} kr. Hur många kronor kostar 100 euro?', s: '{a*10} kr', l: '100 · {n(a/10)} = {a*10} kr' },
      { kraver: 't7-tio-2', p: { a: '45..295' }, v: 'a%10!=0', t: '100 likadana papper är tillsammans {n(a/10)} mm tjocka. Hur tjockt är ett papper?', s: '{n(a/1000)} mm', l: '⟦{n(a/10)}|100⟧ = {n(a/1000)} mm' },
      { kraver: 't7-tio-2', p: { a: '125..985' }, v: 'a%10!=0', t: 'En klass samlar in {a} kr till 10 lika stora gåvor. Hur stor blir varje gåva?', s: '{dec(a/10,2)} kr', l: '⟦{a}|10⟧ = {dec(a/10,2)} kr' }
    ]
  },
  't7-avr': {
    gor: 'Lös problemet.',
    exempel: {
      't7-avr-1': { p: { a: '1050..9949', x: '=floor((a+50)/100)*100', g: '=floor(a/100)*100' }, v: 'a%100>55 && a%100<95 && x%1000!=0', t: '{a} till närmaste hundratal', s: '{x}',
        l: '{g} och {x} ¦ Vilka hundratal ligger talet mellan?\n{g+50} ¦ Så stort är talet mitt emellan. {a} är större, så det ligger närmast {x}.\n{x} ¦ ' },
      't7-avr-2': { p: { b: '1..9', c: '1..8', d: '1..9' }, v: 'd!=5', t: '{b},{c}{d} till en decimal', s: '{if(d>=5,n(b+(c+1)/10),n(b+c/10))}',
        l: '{b},{c} och {dec(b+(c+1)/10,1)} ¦ Vilka tal med en decimal ligger talet mellan?\n{if(d>=5,n(b+(c+1)/10),n(b+c/10))} ¦ Titta på siffran efter den decimal du ska ha kvar. Den är {d}. Vid 0 till 4 avrundar man neråt, vid 5 till 9 uppåt.' }
    },
    text: [
      { kraver: 't7-avr-1', p: { a: '12050..48949', x: '=floor((a+500)/1000)*1000' }, v: 'a%1000!=0 && a%1000!=500', t: 'På en fotbollsmatch var det {st(a)} åskådare. En tidning skriver antalet avrundat till närmaste tusental. Vad skriver tidningen?', s: '{st(x)}', l: 'Talet ligger mellan {st(floor(a/1000)*1000)} och {st(floor(a/1000)*1000+1000)}.' },
      { kraver: 't7-avr-1', p: { h: '2..9' }, t: 'Ett tal avrundas till {h*100} när det avrundas till närmaste hundratal. Vilket är det minsta heltal det kan vara, och vilket är det största?', s: '{h*100-50} och {h*100+49}', l: '{h*100-50} avrundas uppåt till {h*100}, och {h*100+49} avrundas neråt till {h*100}.' },
      { kraver: 't7-avr-2', p: { a: '7125..9875' }, v: 'a%10!=0 && a%100!=0', t: 'En löpare får tiden {n(a/1000)} sekunder på 60 meter. Avrunda till hundradelar.', s: '{dec(floor((a+5)/10)/100,2)} sekunder', l: 'Tusendelssiffran är {a%10}.' },
      { kraver: 't7-avr-2', p: { n: '3,6,7', b: '20..60', x: '=floor(b/n*100+1/2)' }, v: 'b%n!=0', t: '{n} vänner delar lika på en nota på {b} kr. Hur mycket ska var och en betala? Avrunda till två decimaler.', s: '{dec(x/100,2)} kr', l: '⟦{b}|{n}⟧ ≈ {dec(x/100,2)} kr' }
    ]
  },
  't7-prim': {
    gor: 'Lös problemet och motivera.',
    exempel: {
      't7-prim-1': { p: { a: '1..9', b: '1..9', c: '1..9', S: '=a+b+c' }, v: 'S%3==0 && S%9!=0', t: 'Är {a}{b}{c} delbart med 3 och med 9?', s: 'Ja, med 3 men inte med 9',
        l: '{a} + {b} + {c} = {S} ¦ Räkna ut siffersumman.\nJa, med 3 men inte med 9 ¦ Ett tal är delbart med 3 när siffersumman är delbar med 3. Samma sak gäller för 9. {S} är delbart med 3 men inte med 9.' },
      't7-prim-2': { p: { p: '2,3', q: '2,3,5', r: '3,5,7,11' }, v: 'p<=q && q<=r && p*q*r>30', t: '{p*q*r}', s: '{p} · {q} · {r}',
        l: '= {p} · {q*r} ¦ Börja med det minsta primtalet som går jämnt upp, här {p}.\n= {p} · {q} · {r} ¦ Fortsätt med {q*r}. Du är klar när alla faktorer är primtal.' }
    },
    text: [
      { kraver: 't7-prim-1', p: { a: '1..9', b: '1..9', x: '=(300-a-b)%3' }, v: 'x>0', t: 'I talet {a}{b}▢ saknas den sista siffran. Vilken är den minsta siffra som gör talet delbart med 3?', s: '{x}', l: '{a} + {b} + {x} = {a+b+x}, som är delbart med 3.' },
      { kraver: 't7-prim-1', p: { k: '24..98', u: '0,1,2', N: '=3*k+u', J: '|Ja', E: '|Nej', S: '=floor(N/100)+floor(N/10)%10+N%10' }, v: 'N>=100', t: 'Går det att dela {N} kr lika mellan tre personer, så att alla får hela kronor? Använd siffersumman.', s: '{if(u==0,J,E)}', l: 'Siffersumman är {S}.' },
      { kraver: 't7-prim-2', p: { n: '12,18,20,24,28,30', A: '|2, 3, 4 och 6', B: '|2, 3, 6 och 9', C: '|2, 4, 5 och 10', D: '|2, 3, 4, 6, 8 och 12', E: '|2, 4, 7 och 14', F: '|2, 3, 5, 6, 10 och 15' }, t: '{n} elever ska delas in i lika stora grupper. Skriv alla gruppstorlekar som går, från 2 till {n/2}.', s: '{if(n==12,A,if(n==18,B,if(n==20,C,if(n==24,D,if(n==28,E,F)))))}', l: 'Leta efter alla tal som går jämnt upp i {n}.' },
      { kraver: 't7-prim-2', p: { p: '11,13,17,19,23' }, t: 'Mira säger att alla udda tal är primtal. Ge ett exempel som visar att det är fel, och förklara varför {p} är ett primtal.', s: 'Till exempel 9 = 3 · 3', l: '{p} är bara delbart med 1 och {p}.' }
    ]
  },
  't8-neg': {
    gor: 'Lös problemet.',
    exempel: {
      't8-neg-1': { p: { a: '-9..9', b: '2..9' }, v: 'a!=0 && a!=-b && a!=b && abs(a)>1', t: '{n(a)} − (−{b})', s: '{n(a+b)}',
        l: '= {n(a)} + {b} ¦ Att ta bort något negativt är samma sak som att lägga till. Två minustecken intill varandra blir plus.\n= {n(a+b)} ¦ Börja på {n(a)} på tallinjen och gå {b} steg åt höger.' },
      't8-neg-2': { p: { a: '3..9', b: '3..9' }, v: 'a!=b', t: '(−{a}) · (−{b})', s: '{a*b}',
        l: '{a} · {b} = {a*b} ¦ Multiplicera utan tecken och bestäm sedan tecknet. Lika tecken ger ett positivt svar, så här blir det {a*b}. Olika tecken ger ett negativt svar.' },
      't8-neg-3': { p: { q: '3..9', d: '3..9' }, v: 'q!=d', t: '⟦−{q*d}|{d}⟧', s: '−{q}',
        l: '⟦{q*d}|{d}⟧ = {q} ¦ Dividera först utan tecken.\n−{q} ¦ Tecknen är olika, så svaret blir negativt. Kontroll: {d} · (−{q}) = −{q*d}.' }
    },
    text: [
      { kraver: 't8-neg-1', r: 'add', p: { a: '2..12', b: '3..15' }, v: 'a!=b', t: 'På morgonen är det −{a} °C. Under dagen stiger temperaturen med {b} grader. Hur varmt blir det?', s: '{n(b-a)} °C', l: '−{a} + {b} = {n(b-a)} °C' },
      { kraver: 't8-neg-1', r: 'sub', p: { a: '2..12', b: '3..15' }, t: 'I Stockholm är det {a} °C och i Kiruna −{b} °C. Hur stor är skillnaden?', s: '{a+b} grader', l: '{a} − (−{b}) = {a} + {b} = {a+b} grader' },
      { kraver: 't8-neg-2', r: 'mul', p: { a: '2..6', b: '3..8' }, t: 'I ett spel får du −{a} poäng för varje fel svar. Du svarar fel på {b} frågor. Hur många poäng ger det?', s: '−{a*b} poäng', l: '{b} · (−{a}) = −{a*b} poäng' },
      { kraver: 't8-neg-3', r: 'div', p: { q: '2..5', d: '3..8' }, t: 'Temperaturen ändras lika mycket varje timme. På {d} timmar har den ändrats med −{q*d} grader. Hur mycket ändras den på en timme?', s: '−{q} grader', l: '⟦−{q*d}|{d}⟧ = −{q} grader' },
      { kraver: 't8-neg-1', r: 'sub', p: { a: '150,180,210,240,275,320', b: '345,390,425,460,510,580' }, t: 'Du har {a} kr på kontot och en räkning på {b} kr dras. Vad står det på kontot då?', s: '−{b-a} kr', l: '{a} − {b} = −{b-a} kr' }
    ]
  },
  't8-decmul': {
    gor: 'Lös problemet.',
    exempel: {
      't8-decmul-1': { p: { a: '2..9', b: '3..9' }, v: 'a*b%10!=0 && a!=b', t: '{n(a/10)} · {n(b/10)}', s: '{n(a*b/100)}',
        l: '= ⟦{a}|10⟧ · ⟦{b}|10⟧ ¦ Skriv decimaltalen som tiondelar.\n= ⟦{a*b}|100⟧ ¦ Tiondelar gånger tiondelar blir hundradelar.\n= {n(a*b/100)} ¦ Svaret är mindre än båda talen, för vi tar en del av något som är mindre än 1.' },
      't8-decmul-2': { p: { q: '3..12', d: '3..9' }, v: 'q!=d', t: '⟦{n(q*d/10)}|{n(d/10)}⟧', s: '{q}',
        l: '= ⟦{n(q*d/10)} · 10|{n(d/10)} · 10⟧ ¦ Gör om nämnaren till ett heltal. Förläng med 10, alltså multiplicera både täljaren och nämnaren med 10.\n= ⟦{q*d}|{d}⟧ ¦ \n= {q} ¦ ' }
    },
    text: [
      { kraver: 't8-decmul-1', r: 'mul', p: { a: '12..39', b: '3..9' }, v: 'a%10!=0', t: 'Ost kostar {a*5} kr per kilo. Hur mycket kostar {n(b/10)} kg?', s: '{dec(a*b/2,2)} kr', l: '{n(b/10)} · {a*5} = {dec(a*b/2,2)} kr' },
      { kraver: 't8-decmul-1', r: 'mul', p: { a: '12..48', b: '12..29' }, v: 'a%10!=0 && b%10!=0', t: 'Ett rektangulärt bord är {n(a/10)} m långt och {n(b/10)} m brett. Hur stor är arean?', s: '{n(a*b/100)} m²', l: '{n(a/10)} · {n(b/10)} = {n(a*b/100)} m²' },
      { kraver: 't8-decmul-2', r: 'div', p: { q: '4..15', d: '2..5' }, t: 'Du har {n(q*d/10)} liter saft och häller upp i glas som rymmer {n(d/10)} liter. Hur många glas blir det?', s: '{q} glas', l: '⟦{n(q*d/10)}|{n(d/10)}⟧ = ⟦{q*d}|{d}⟧ = {q} glas' },
      { kraver: 't8-decmul-2', r: 'div', p: { q: '6..20', d: '4,6,8' }, t: '{n(d/10)} kg godis kostar {n(q*d)} kr. Hur mycket kostar 1 kg?', s: '{q*10} kr', l: '⟦{q*d}|{n(d/10)}⟧ = ⟦{q*d*10}|{d}⟧ = {q*10} kr' }
    ]
  },
  't9-prefix': {
    gor: 'Lös problemet.',
    exempel: {
      't9-prefix-1': { p: { a: '12..98', e: '|W|B|Hz' }, v: 'a%10!=0', t: '{n(a/10)} G{e} = ▢ M{e}', s: '{a*100}',
        l: '1 G{e} = 1000 M{e} ¦ Prefixen går i steg om tusen: kilo, mega, giga, tera.\n{n(a/10)} · 1000 = {a*100} ¦ Mega är mindre än giga, så det blir fler. Multiplicera.' },
      't9-prefix-2': { p: { a: '12..980' }, v: 'a%10!=0', t: '{a} mg = ▢ g', s: '{n(a/1000)}',
        l: '1 g = 1000 mg ¦ Milli betyder tusendel.\n⟦{a}|1000⟧ = {n(a/1000)} ¦ Gram är större än milligram, så det blir färre. Dividera.' }
    },
    text: [
      { kraver: 't9-prefix-1', p: { f: '400,500,800', G: '16,32,64' }, t: 'En film är {f} MB stor. Hur många sådana filmer får plats på ett minne med {G} GB? Räkna med att 1 GB är 1000 MB.', s: '{G*1000/f} filmer', l: '{G} GB = {st(G*1000)} MB\n⟦{st(G*1000)}|{f}⟧ = {G*1000/f} filmer' },
      { kraver: 't9-prefix-1', p: { a: '15..45', n: '10,20,30,40' }, v: 'a%10!=0', t: 'Ett vindkraftverk har effekten {n(a/10)} MW. En vindkraftpark har {n} sådana verk. Hur många megawatt har parken?', s: '{n(a*n/10)} MW', l: '{n} · {n(a/10)} = {n(a*n/10)} MW' },
      { kraver: 't9-prefix-2', p: { a: '40..90' }, t: 'Ett hårstrå är {a} µm tjockt. Hur många millimeter är det?', s: '{n(a/1000)} mm', l: '1 mm = 1000 µm\n⟦{a}|1000⟧ = {n(a/1000)} mm' },
      { kraver: 't9-prefix-2', p: { m: '250,400,500', n: '2..4', d: '5,7,10' }, t: 'En medicin innehåller {m} mg per tablett. Hur många gram får en person som tar {n} tabletter om dagen i {d} dagar?', s: '{n(m*n*d/1000)} g', l: '{d} · {n} · {m} = {m*n*d} mg\n⟦{m*n*d}|1000⟧ = {n(m*n*d/1000)} g' }
    ]
  },
  't9-grund': {
    gor: 'Lös problemet och svara i grundpotensform.',
    start: { 't9-grund-4': 3, 't9-grund-5': 3 },
    exempel: {
      't9-grund-1': { p: { d: '11..99', k: '5..8' }, v: 'd%10!=0', t: '{st(d*10^(k-1))}', s: '{n(d/10)} · 10⟪{k}⟫',
        l: '{n(d/10)} ¦ Det första talet ska vara minst 1 och mindre än 10. Sätt därför decimaltecknet efter den första siffran.\n= {n(d/10)} · 10⟪{k}⟫ ¦ Räkna hur många steg decimaltecknet har flyttats. Det är {k} steg.' },
      't9-grund-2': { p: { d: '11..99', k: '3..6' }, v: 'd%10!=0', t: '{n(d/10^(k+1))}', s: '{n(d/10)} · 10⟪−{k}⟫',
        l: '{n(d/10)} ¦ Det första talet ska vara minst 1 och mindre än 10. Sätt decimaltecknet efter den första siffran som inte är noll.\n= {n(d/10)} · 10⟪−{k}⟫ ¦ Decimaltecknet har flyttats {k} steg. Talet är mindre än 1, så exponenten är negativ.' },
      't9-grund-3': { p: { d: '11..99', k: '4..7' }, v: 'd%10!=0', t: '{n(d/10)} · 10⟪{k}⟫', s: '{st(d*10^(k-1))}',
        l: '= {n(d/10)} · {st(10^k)} ¦ 10⟪{k}⟫ är en etta med {k} nollor.\n= {st(d*10^(k-1))} ¦ Decimaltecknet flyttas {k} steg åt höger. Är exponenten negativ flyttas det åt vänster.' },
      't9-grund-4': { p: { a: '4..9', b: '4..9', m: '2..8', n: '3..9' }, v: 'a*b%10!=0 && m!=n && a!=b', t: '{a} · 10⟪{m}⟫ · {b} · 10⟪{n}⟫', s: '{n(a*b/10)} · 10⟪{m+n+1}⟫',
        l: '= {a*b} · 10⟪{m+n}⟫ ¦ Multiplicera talen för sig: {a} · {b} = {a*b}. Addera exponenterna: {m} + {n} = {m+n}.\n= {n(a*b/10)} · 10⟪{m+n+1}⟫ ¦ {a*b} är större än 10. Skriv det som {n(a*b/10)} · 10, så att exponenten blir ett större.' },
      't9-grund-5': { p: { q: '2..4', b: '2..4', n: '2..5', d: '2..5', m: '=n+d' }, v: 'q*b<10 && q!=b', t: '⟦{q*b} · 10⟪{m}⟫|{b} · 10⟪{n}⟫⟧', s: '{q} · 10⟪{d}⟫',
        l: '⟦{q*b}|{b}⟧ = {q} ¦ Dividera talen för sig.\n{m} − {n} = {d} ¦ Subtrahera exponenterna, eftersom {n} tior i täljaren och nämnaren tar ut varandra.\n= {q} · 10⟪{d}⟫ ¦ ' }
    },
    text: [
      { kraver: 't9-grund-1', p: { a: '102..108' }, t: 'Sverige har ungefär {st(a*100000)} invånare. Skriv antalet i grundpotensform.', s: '{n(a/100)} · 10⟪7⟫', l: '' },
      { kraver: 't9-grund-1', p: { m: '2,3,4,5' }, t: 'Ljuset färdas {st(300000)} km på en sekund. Hur många kilometer färdas det på {m} minuter?', s: '{n(m*18/10)} · 10⟪7⟫ km', l: '{m} minuter = {60*m} sekunder\n{60*m} · 300 000 = {st(m*18000000)}' },
      { kraver: 't9-grund-2', p: { a: '11..79' }, v: 'a%10!=0', t: 'En bakterie är {n(a/10000000)} m lång. Skriv längden i grundpotensform.', s: '{n(a/10)} · 10⟪−6⟫ m', l: '' },
      { kraver: 't9-grund-3', p: { a: '2..9', b: '2..9' }, v: 'a!=b', t: 'Vilket tal är störst: {a} · 10⟪5⟫ eller {b} · 10⟪4⟫? Hur stor är skillnaden? Svara med ett vanligt tal.', s: '{a} · 10⟪5⟫ är störst, skillnaden är {st(a*100000-b*10000)}', l: '{st(a*100000)} − {st(b*10000)} = {st(a*100000-b*10000)}' },
      { kraver: 't9-grund-4', p: { a: '2..3', b: '2..3' }, t: 'I en liter vatten finns {a} · 10⟪9⟫ bakterier. Hur många finns det i en sjö med {b} · 10⟪9⟫ liter vatten?', s: '{a*b} · 10⟪18⟫ bakterier', l: '{a} · {b} = {a*b}\n9 + 9 = 18' },
      { kraver: 't9-grund-5', p: { q: '2..4', b: '2' }, t: 'En stjärna är {q*b} · 10⟪13⟫ km bort. En raket reser {b} · 10⟪8⟫ km på ett år. Hur många år tar resan?', s: '{q} · 10⟪5⟫ år', l: '⟦{q*b}|{b}⟧ = {q}\n13 − 8 = 5' }
    ]
  },
  't9-rot': {
    gor: 'Lös problemet.',
    exempel: {
      't9-rot-1': { p: { a: '4..15' }, v: 'a!=10', t: '√{a*a}', s: '{a}',
        l: '{a} · {a} = {a*a} ¦ Kvadratroten ur {a*a} är det positiva tal som gånger sig självt blir {a*a}.\n√{a*a} = {a} ¦ ' },
      't9-rot-2': { p: { a: '3..12' }, t: 'x² = {a*a}', s: 'x = {a} och x = −{a}',
        l: 'x = {a} ¦ {a} · {a} = {a*a}\nx = −{a} ¦ (−{a}) · (−{a}) är också {a*a}, för minus gånger minus blir plus. Ekvationen har därför två lösningar.\nx = {a} och x = −{a} ¦ ' },
      't9-rot-3': { p: { a: '3..9', b: '2..20', k: '2..4' }, t: '{k}x² + {b} = {k*a*a+b}', s: 'x = {a} och x = −{a}',
        l: '{k}x² = {k*a*a} ¦ Börja med att ta bort talet som står utan x: subtrahera {b} från båda leden.\nx² = {a*a} ¦ Dividera båda leden med {k}, så att x² står ensamt.\nx = {a} och x = −{a} ¦ Båda talen gånger sig själva blir {a*a}.' }
    },
    text: [
      { kraver: 't9-rot-1', p: { a: '5..25' }, t: 'En kvadratisk trädgård har arean {a*a} m². Hur lång är sidan?', s: '{a} m', l: '√{a*a} = {a} m' },
      { kraver: 't9-rot-1', p: { a: '3..9', c: '1..2*a', b: '=a*a+c' }, t: 'Mellan vilka två heltal ligger √{b}? Lös uppgiften utan miniräknare.', s: '{a} och {a+1}', l: '{a}² = {a*a} och {a+1}² = {(a+1)*(a+1)}' },
      { kraver: 't9-rot-2', p: { a: '4..12' }, t: 'En kvadrat har arean {a*a} cm². Ekvationen x² = {a*a} har två lösningar. Vilka är de, och varför passar bara en av dem här?', s: 'x = {a} och x = −{a}', l: 'En sida kan inte ha negativ längd, så sidan är {a} cm.' },
      { kraver: 't9-rot-3', p: { a: '3..9', k: '2..5' }, t: '{k} lika stora kvadratiska plattor täcker tillsammans {k*a*a} dm². Hur lång är sidan på en platta?', s: '{a} dm', l: '{k}x² = {k*a*a}\nx² = {a*a}\nx = {a} dm' },
      { kraver: 't9-rot-3', p: { t: '2..6' }, t: 'En sten faller 5t² meter på t sekunder. Hur lång tid tar det att falla {5*t*t} meter?', s: '{t} sekunder', l: '5t² = {5*t*t}\nt² = {t*t}\nt = {t} sekunder' }
    ]
  },

  /* ---------- Algebra ---------- */
  'a7-num': {
    gor: 'Skriv ett uttryck och räkna sedan ut det.',
    brett: ['a7-num-2'],
    start: { 'a7-num-2': 3 },
    ovning: { 'a7-num-2': { gor: 'Skriv ett numeriskt uttryck. Du behöver inte räkna ut det.', mallar: [
      { p: { k: '2..6', a: '10..25', b: '8..20' }, v: 'a!=b', t: '{k} glassar för {a} kr styck och en dricka för {b} kr', s: '{k} · {a} + {b}' },
      { p: { k: '2..5', a: '12..30', b: '200' }, t: 'Det du får tillbaka på {b} kr när du köper {k} biljetter för {a} kr styck', s: '{b} − {k} · {a}' },
      { p: { a: '3..6', b: '2..6', m: '10..20', n: '20..40' }, v: 'a!=b', t: '{a} pennor för {m} kr styck och {b} block för {n} kr styck', s: '{a} · {m} + {b} · {n}' },
      { p: { k: '3..5', q: '20..60', b: '10..40' }, t: 'Din del när {k} personer delar lika på {k*q} kr, och sedan {b} kr till', s: '⟦{k*q}|{k}⟧ + {b}' }] } },
    exempel: {
      'a7-num-1': { p: { b: '2..9', q: '3..9', a: '=b*q' }, v: 'b!=q', t: 'Kvoten av {a} och {b}', s: '⟦{a}|{b}⟧',
        l: 'kvot ¦ Ordet säger vilket räknesätt det är. Summa är plus, differens är minus, produkt är gånger och kvot är division.\n⟦{a}|{b}⟧ ¦ Talen skrivs i samma ordning som i texten.' },
      'a7-num-2': { p: { k: '2..6', a: '10..25', b: '8..20' }, v: 'a!=b', t: '{k} glassar för {a} kr styck och en dricka för {b} kr', s: '{k} · {a} + {b}',
        l: '{k} · {a} ¦ Börja med glassarna. Det är {k} stycken som kostar {a} kr var.\n{k} · {a} + {b} ¦ Lägg till drickan.' },
      'a7-num-3': { p: { a: '3..12', b: '3..12' }, v: 'a!=b', t: 'Dubbla summan av {a} och {b}', s: '2 · ({a} + {b})',
        l: '{a} + {b} ¦ Börja med det som ska räknas först, summan.\n2 · ({a} + {b}) ¦ Hela summan ska dubblas, så den behöver en parentes. Utan parentes dubblas bara {a}.' }
    },
    text: [
      { kraver: 'a7-num-2', p: { k: '3..6', a: '12..25', b: '100,150,200' }, v: 'b>k*a', t: 'Du har {b} kr och köper {k} bullar för {a} kr styck. Hur mycket har du kvar?', s: '{b-k*a} kr', l: '{b} − {k} · {a} = {b} − {k*a} = {b-k*a} kr' },
      { kraver: 'a7-num-2', p: { a: '2..4', b: '2..5', m: '25..40', n: '12..24' }, v: 'a!=b', t: 'Du köper {a} liter glass för {m} kr litern och {b} paket strutar för {n} kr paketet. Hur mycket kostar det?', s: '{a*m+b*n} kr', l: '{a} · {m} + {b} · {n} = {a*m} + {b*n} = {a*m+b*n} kr' },
      { kraver: 'a7-num-3', p: { k: '3..6', a: '35..60', b: '10..20' }, t: '{k} kompisar köper varsin smörgås för {a} kr och varsin juice för {b} kr. Hur mycket betalar de tillsammans?', s: '{k*(a+b)} kr', l: '{k} · ({a} + {b}) = {k} · {a+b} = {k*(a+b)} kr' },
      { kraver: 'a7-num-3', p: { k: '2..5', q: '12..30', b: '20..45', a: '=k*q-b' }, v: 'a>10 && a!=b', t: '{k} personer delar lika på två notor. Den ena är på {a} kr och den andra på {b} kr. Hur mycket betalar var och en?', s: '{q} kr', l: '⟦{a} + {b}|{k}⟧ = ⟦{k*q}|{k}⟧ = {q} kr' }
    ]
  },
  'a7-alg': {
    gor: 'Skriv ett uttryck och förenkla det om det går.',
    exempel: {
      'a7-alg-1': { p: { a: '3..12' }, t: '{a} mindre än x', s: 'x − {a}',
        l: '10 − {a} ¦ Prova med ett tal först. Hur skriver du {a} mindre än 10?\nx − {a} ¦ Gör likadant med x. Det är från x vi tar bort {a}, inte tvärtom.' },
      'a7-alg-2': { p: { a: '3..9', b: '2..8' }, v: 'a!=b', t: '{a}x + {b}x', s: '{a+b}x',
        l: '{a} + {b} = {a+b} ¦ {a}x betyder {a} stycken x. Lägg till {b} stycken x till.\n{a+b}x ¦ Det blir {a+b} stycken x. Bokstaven ändras inte.' },
      'a7-alg-3': { p: { a: '2..7', b: '2..9', c: '2..7' }, v: 'a!=c', t: '{a}x + {b} + {c}x', s: '{a+c}x + {b}',
        l: '= {a}x + {c}x + {b} ¦ Samla x-termerna för sig och talen för sig.\n= {a+c}x + {b} ¦ Räkna ihop x-termerna. x-termer och tal är olika sorter och går inte att slå ihop.' }
    },
    text: [
      { kraver: 'a7-alg-1', p: { a: '2..9' }, t: 'Omar är x år. Lina är {a} år äldre. Hur gammal är Lina?', s: '(x + {a}) år', l: '' },
      { kraver: 'a7-alg-1', p: { a: '3..8' }, t: 'En biljett kostar x kr. Hur mycket kostar {a} biljetter?', s: '{a}x kr', l: '' },
      { kraver: 'a7-alg-2', p: { a: '2..5', b: '2..5' }, v: 'a!=b', t: 'I varje kartong ligger x böcker. På måndagen packas {a} kartonger upp och på tisdagen {b}. Hur många böcker packas upp?', s: '{a+b}x böcker', l: '{a}x + {b}x = {a+b}x böcker' },
      { kraver: 'a7-alg-2', p: { a: '2..6' }, t: 'En rektangel är x cm bred och {a}x cm lång. Hur stor är omkretsen?', s: '{2*a+2}x cm', l: 'x + {a}x + x + {a}x = {2*a+2}x cm' },
      { kraver: 'a7-alg-3', p: { a: '2..9' }, t: 'Ida har x kr. Sam har {a*10} kr mer än Ida. Hur mycket har de tillsammans?', s: '(2x + {a*10}) kr', l: 'x + x + {a*10} = (2x + {a*10}) kr' },
      { kraver: 'a7-alg-3', p: { a: '2..5', b: '2..5', c: '5..20' }, v: 'a!=b', t: 'En kola kostar x kr. Du köper {a} kolor och en festis för {c} kr. Din kompis köper {b} kolor. Hur mycket kostar allt?', s: '({a+b}x + {c}) kr', l: '{a}x + {c} + {b}x = ({a+b}x + {c}) kr' }
    ]
  },
  'a7-prob': {
    gor: '',
    brett: ['a7-prob-1', 'a7-prob-2'],
    ovning: {
      'a7-prob-1': { gor: 'Skriv en ekvation som passar texten. Du behöver inte lösa den.', mallar: [
        { p: { k: '3..6', x: '8..20', b: '15..40' }, t: '{k} lika dyra pennor och ett block för {b} kr kostar tillsammans {k*x+b} kr. En penna kostar x kr.', s: '{k}x + {b} = {k*x+b}' },
        { p: { k: '3..8', x: '6..15', b: '10..50' }, t: 'Du har {k*x+b} kr och köper {k} lika dyra bullar. Sedan har du {b} kr kvar. En bulle kostar x kr.', s: '{k*x+b} − {k}x = {b}' },
        { p: { k: '3..5', q: '20..60', b: '10..30' }, t: '{k} syskon delar lika på x kr. Sedan får vart och ett {b} kr till. Då har de {q+b} kr var.', s: '⟦x|{k}⟧ + {b} = {q+b}' },
        { p: { a: '3..12', x: '10..20' }, t: 'Noor är {a} år äldre än Tim. Tim är x år och Noor är {x+a} år.', s: 'x + {a} = {x+a}' },
        { p: { k: '15..30', s: '40..80', x: '3..9' }, t: 'En cykel kostar {s} kr att hyra och sedan {k} kr per timme. Du betalar {k*x+s} kr för x timmar.', s: '{k}x + {s} = {k*x+s}' },
        { p: { k: '4..8', x: '5..15' }, t: '{k} lika tunga paket väger tillsammans {k*x} kg. Ett paket väger x kg.', s: '{k}x = {k*x}' }] },
      'a7-prob-2': { gor: 'Skriv en ekvation och lös problemet.', mallar: [
        { p: { a: '3..8', x: '3..12', b: '2..12' }, t: 'Jag tänker på ett tal, multiplicerar det med {a} och lägger till {b}. Svaret är {a*x+b}. Vilket är talet?', s: '{x}', l: '{a}x + {b} = {a*x+b}\n{a}x = {a*x}\nx = {x}' },
        { p: { a: '2..6', q: '4..12', b: '1..q-1' }, t: 'Jag tänker på ett tal, dividerar det med {a} och drar bort {b}. Svaret är {q-b}. Vilket är talet?', s: '{a*q}', l: '⟦x|{a}⟧ − {b} = {q-b}\n⟦x|{a}⟧ = {q}\nx = {a*q}' },
        { p: { k: '2..5', x: '20..45', b: '15..40' }, t: '{k} lika dyra mackor och en juice för {b} kr kostar tillsammans {k*x+b} kr. Vad kostar en macka?', s: '{x} kr', l: 'x kr är priset för en macka.\n{k}x + {b} = {k*x+b}\n{k}x = {k*x}\nx = {x}' },
        { p: { k: '20,25,30,40,50', x: '4..12', b: '50..150' }, v: 'b%10==0', t: 'Elsa har {b} kr och sparar {k} kr varje vecka. Efter hur många veckor har Elsa {k*x+b} kr?', s: '{x} veckor', l: 'x är antalet veckor.\n{k}x + {b} = {k*x+b}\n{k}x = {k*x}\nx = {x}' },
        { p: { a: '3..9', x: '4..12' }, v: 'x>a', t: 'En rektangel är {a} cm bred och har arean {a*x} cm². Hur lång är den?', s: '{x} cm', l: 'x cm är längden.\n{a}x = {a*x}\nx = {x}' },
        { p: { k: '3..6', x: '5..15', b: '2..9' }, t: 'En lärare delar ut lika många kulor till var och en av {k} grupper. Av {k*x+b} kulor blir {b} över. Hur många kulor får varje grupp?', s: '{x} kulor', l: 'x är antalet kulor per grupp.\n{k}x + {b} = {k*x+b}\n{k}x = {k*x}\nx = {x}' }] }
    },
    exempel: {
      'a7-prob-1': { p: { k: '3..6', x: '8..20', b: '15..40' }, t: '{k} lika dyra glassar och en dricka för {b} kr kostar tillsammans {k*x+b} kr. En glass kostar x kr.', s: '{k}x + {b} = {k*x+b}',
        l: '{k}x ¦ Så mycket kostar glassarna. Det är {k} stycken och var och en kostar x kr.\n{k}x + {b} ¦ Så mycket kostar allt, när drickan är med.\n{k}x + {b} = {k*x+b} ¦ Texten säger att det är lika mycket som {k*x+b} kr.' },
      'a7-prob-2': { p: { k: '3..6', x: '8..20', b: '15..40' }, v: 'x!=k', t: '{k} lika dyra glassar och en dricka för {b} kr kostar tillsammans {k*x+b} kr. Vad kostar en glass?', s: '{x} kr',
        l: 'x kr är priset för en glass. ¦ Börja med att bestämma vad x ska vara. Det är oftast det som frågan gäller.\n{k}x + {b} = {k*x+b} ¦ Skriv det som texten säger som en ekvation.\n{k}x = {k*x} ¦ Ta bort talet som står utan x: subtrahera {b} från båda leden.\nx = {x} ¦ Dividera båda leden med {k}.\n{x} kr ¦ Kontrollera mot texten: {k} · {x} + {b} = {k*x+b}.' }
    },
    text: []
  },
  'a7-foljd': {
    gor: 'Lös problemet.',
    exempel: {
      'a7-foljd-1': { p: { s: '2..12', d: '3..9' }, v: 's!=d', t: '{s}, {s+d}, {s+2*d}, {s+3*d}, …', s: '{s+4*d} och {s+5*d}',
        l: '{s+d} − {s} = {d} ¦ Hur mycket ändras det från ett tal till nästa? Kontrollera att det är lika mycket varje gång.\n{s+3*d} + {d} = {s+4*d} ¦ Fortsätt på samma sätt.\n{s+4*d} + {d} = {s+5*d} ¦ \n{s+4*d} och {s+5*d} ¦ ' },
      'a7-foljd-2': { p: { s: '2..9', d: '3..8', n: '10,20,50' }, v: 's!=d', t: 'Vilket är tal nummer {n} i talföljden {s}, {s+d}, {s+2*d}, {s+3*d}, …?', s: '{s+(n-1)*d}',
        l: '{s+d} − {s} = {d} ¦ Talföljden ökar med {d} varje gång.\n{n} − 1 = {n-1} ¦ Från tal nummer 1 till tal nummer {n} är det {n-1} steg, inte {n}.\n{s} + {n-1} · {d} = {s+(n-1)*d} ¦ Börja på {s} och ta {n-1} steg.' },
      'a7-foljd-3': { p: { d: '3..9', m: '1..6', s: '=d+m', N: '|n' }, t: '{s}, {s+d}, {s+2*d}, {s+3*d}, …', s: '{d}n + {m}',
        l: '{s+d} − {s} = {d} ¦ Talföljden ökar med {d} varje gång. Därför börjar formeln med {d}n, som i {d}:ans tabell.\n{s} − {d} = {m} ¦ Jämför med det första talet. {d} · 1 är {d}, men det ska vara {s}. Det fattas {m}.\n{d}n + {m} ¦ Kontrollera med tal nummer 2: {d} · 2 + {m} = {s+d}.' }
    },
    text: [
      { kraver: 'a7-foljd-1', p: { s: '10..40', d: '5,10,15,20' }, t: 'Du springer {s} minuter första veckan och ökar sedan med {d} minuter varje vecka. Hur länge springer du den femte veckan?', s: '{s+4*d} minuter', l: '{s} + 4 · {d} = {s+4*d} minuter' },
      { kraver: 'a7-foljd-2', p: { s: '10..20', d: '2..4', n: '10,15,20' }, t: 'På den första raden i en teater finns {s} stolar. Varje rad har {d} stolar mer än raden framför. Hur många stolar finns på rad {n}?', s: '{s+(n-1)*d} stolar', l: '{s} + {n-1} · {d} = {s+(n-1)*d} stolar' },
      { kraver: 'a7-foljd-3', p: { n: '10,20,50,100' }, t: 'Du bygger kvadrater i rad av tändstickor. En kvadrat kräver 4 stickor, två kräver 7 och tre kräver 10. Skriv en formel för antalet stickor till n kvadrater. Hur många stickor behövs till {n} kvadrater?', s: '3n + 1 och {3*n+1} stickor', l: 'Varje ny kvadrat kräver 3 stickor till.\n3 · {n} + 1 = {3*n+1}' },
      { kraver: 'a7-foljd-3', p: { a: '2..5', b: '1..6' }, t: 'Antalet prickar i figur n i ett mönster är {a}n + {b}. Vilken figur har {a*12+b} prickar?', s: 'Figur 12', l: '{a}n + {b} = {a*12+b}\n{a}n = {a*12}\nn = 12' }
    ]
  },
  'a8-teckna': {
    gor: 'Skriv ett uttryck. Förenkla om det går.',
    brett: ['a8-teckna-4'],
    start: { 'a8-teckna-4': 3 },
    ovning: {
      'a8-teckna-3': { gor: 'Skriv ett uttryck.', mallar: [
        { p: { a: '2..9' }, t: 'Dubbla summan av x och {a}', s: '2(x + {a})' },
        { p: { a: '2..9' }, t: 'Tre gånger differensen av x och {a}', s: '3(x − {a})' },
        { p: { a: '2..9' }, t: 'Hälften av summan av x och {a}', s: '⟦x + {a}|2⟧' },
        { p: { a: '2..9' }, t: 'En fjärdedel av differensen av x och {a}', s: '⟦x − {a}|4⟧' }] },
      'a8-teckna-4': { gor: 'Skriv ett uttryck. Förenkla så långt det går.', mallar: [
        { p: { a: '2..9' }, t: 'En rektangel är x cm bred och {a} cm längre än den är bred. Hur stor är omkretsen?', s: '({pol(4,2*a)}) cm', l: 'x + x + (x + {a}) + (x + {a}) = ({pol(4,2*a)}) cm' },
        { p: { a: '2..9' }, t: 'En triangel har basen x cm. De två andra sidorna är {a} cm längre än basen. Hur stor är omkretsen?', s: '({pol(3,2*a)}) cm', l: 'x + (x + {a}) + (x + {a}) = ({pol(3,2*a)}) cm' },
        { p: { a: '2..9', b: '2..4' }, t: 'Tre kartonger väger x kg, {b}x kg och (x + {a}) kg. Hur mycket väger de tillsammans?', s: '({b+2}x + {a}) kg', l: 'x + {b}x + (x + {a}) = ({b+2}x + {a}) kg' },
        { p: { a: '3..7' }, t: 'En femhörning har fem lika långa sidor. Varje sida är (x + {a}) cm. Hur stor är omkretsen?', s: '(5x + {5*a}) cm', l: '5(x + {a}) = (5x + {5*a}) cm' }] }
    },
    exempel: {
      'a8-teckna-1': { p: { a: '3..15' }, t: '{a} mindre än x', s: 'x − {a}',
        l: '20 − {a} ¦ Prova med ett tal först. Hur skriver du {a} mindre än 20?\nx − {a} ¦ Gör likadant med x. Ordningen är viktig, för {a} − x är något annat.' },
      'a8-teckna-2': { p: { a: '3..12' }, t: '{a} mindre än dubbla x', s: '2x − {a}',
        l: '2x ¦ Börja med dubbla x.\n2x − {a} ¦ Ta sedan bort {a} från det.' },
      'a8-teckna-3': { p: { a: '2..9' }, t: 'Dubbla summan av x och {a}', s: '2(x + {a})',
        l: 'x + {a} ¦ Börja med summan, som ska räknas först.\n2(x + {a}) ¦ Hela summan ska dubblas. Därför behövs en parentes. Utan parentes dubblas bara x.' },
      'a8-teckna-4': { p: { a: '2..9' }, t: 'En rektangel är x cm bred och {a} cm längre än den är bred. Hur stor är omkretsen?', s: '(4x + {2*a}) cm',
        l: 'x och x + {a} ¦ Skriv ett uttryck för varje sida. Rita gärna rektangeln.\nx + x + (x + {a}) + (x + {a}) ¦ Omkretsen är alla fyra sidorna tillsammans.\n= (4x + {2*a}) cm ¦ Räkna ihop x-termerna för sig och talen för sig.' }
    },
    text: [
      { kraver: 'a8-teckna-1', p: { a: '3..9' }, t: 'x personer delar lika på {a*100} kr. Hur mycket får var och en?', s: '⟦{a*100}|x⟧ kr', l: '' },
      { kraver: 'a8-teckna-2', p: { a: '35..60', b: '10..25' }, t: 'En taxi kostar {a} kr i start och {b} kr per kilometer. Hur mycket kostar x kilometer?', s: '({b}x + {a}) kr', l: '' },
      { kraver: 'a8-teckna-2', p: { a: '3..8', b: '100,200,500' }, t: 'Du har {b} kr och köper {a} lunchlådor för x kr styck. Hur mycket har du kvar?', s: '({b} − {a}x) kr', l: '' },
      { kraver: 'a8-teckna-3', p: { a: '3..6', b: '15..30' }, t: '{a} vänner köper varsin biljett för x kr och varsin läsk för {b} kr. Hur mycket kostar det tillsammans?', s: '{a}(x + {b}) kr', l: 'En person betalar (x + {b}) kr.' },
      { kraver: 'a8-teckna-3', p: { a: '3..6' }, t: 'Vad kan uttrycket {a}(x + 10) kr handla om? Hitta på en egen situation.', s: 'Till exempel: {a} personer betalar x kr var för mat och 10 kr var för dricka.', l: '' }
    ]
  },
  'a8-prob': {
    gor: '',
    brett: ['a8-prob-1', 'a8-prob-2', 'a8-prob-3'],
    start: { 'a8-prob-1': 4, 'a8-prob-2': 4, 'a8-prob-3': 4 },
    ovning: {
      'a8-prob-1': { gor: 'Skriv en ekvation som passar texten. Du behöver inte lösa den.', mallar: [
        { p: { a: '2..9', x: '8..20' }, t: 'Lisa är {a} år äldre än Omar. Tillsammans är de {2*x+a} år. Omar är x år.', s: 'x + (x + {a}) = {2*x+a}' },
        { p: { k: '2..4', x: '10..40' }, t: 'Mira har {k} gånger så många kulor som Elias. Tillsammans har de {(k+1)*x} kulor. Elias har x kulor.', s: 'x + {k}x = {(k+1)*x}' },
        { p: { a: '2..8', x: '3..12' }, t: 'En rektangel är x cm bred och {a} cm längre än den är bred. Omkretsen är {4*x+2*a} cm.', s: '2x + 2(x + {a}) = {4*x+2*a}' },
        { p: { a: '20..60', b: '10..30', d: '5..15' }, t: 'Alva har {a} kr och får {b} kr i veckan. Sam har {a+40} kr och får {b-d} kr i veckan. Efter x veckor har de lika mycket.', s: '{a} + {b}x = {a+40} + {b-d}x', v: 'b-d>4' }] },
      'a8-prob-2': { gor: 'Skriv en ekvation och lös problemet.', mallar: [
        { p: { x: '7..60' }, t: 'Tre på varandra följande heltal har summan {3*x+3}. Vilka är talen?', s: '{x}, {x+1} och {x+2}', l: 'x är det minsta talet.\nx + (x + 1) + (x + 2) = {3*x+3}\n3x + 3 = {3*x+3}\n3x = {3*x}\nx = {x}' },
        { p: { a: '2..9', x: '3..15' }, t: 'En rektangel är {a} cm längre än den är bred. Omkretsen är {4*x+2*a} cm. Hur bred är den?', s: '{x} cm', l: 'x cm är bredden.\n4x + {2*a} = {4*x+2*a}\n4x = {4*x}\nx = {x}' },
        { p: { a: '10..40', x: '30..90' }, t: 'Leo har {a} kr mer än Ida. Tillsammans har de {2*x+a} kr. Hur mycket har Ida?', s: '{x} kr', l: 'x kr är det Ida har.\nx + (x + {a}) = {2*x+a}\n2x = {2*x}\nx = {x}' },
        { p: { a: '30,36,42,45,48,54,63,72,75,81,90,99' }, t: 'I en triangel är den andra vinkeln dubbelt så stor som den första. Den tredje är {a}°. Hur stor är den första vinkeln?', s: '{(180-a)/3}°', l: 'x är den första vinkeln.\nx + 2x + {a} = 180\n3x = {180-a}\nx = {(180-a)/3}' }] },
      'a8-prob-3': { gor: 'Skriv en ekvation och lös problemet.', mallar: [
        { p: { p: '30,40,50,60', d: '10,20,30,40', x: '3..12' }, t: 'Gym A kostar {d*x} kr i startavgift och {p} kr per besök. Gym B kostar {p+d} kr per besök och har ingen startavgift. Efter hur många besök har de kostat lika mycket?', s: '{x} besök', l: 'x är antalet besök.\n{d*x} + {p}x = {p+d}x\n{d*x} = {d}x\nx = {x}' },
        { p: { p: '12..18', d: '2..6', x: '4..20', s: '20..40' }, t: 'Taxi A kostar {s+d*x} kr i start och {p} kr per km. Taxi B kostar {s} kr i start och {p+d} kr per km. Vid vilken sträcka kostar de lika mycket?', s: '{x} km', l: 'x är antalet kilometer.\n{s+d*x} + {p}x = {s} + {p+d}x\n{d*x} = {d}x\nx = {x}' },
        { p: { a: '4..7', b: '2..3', x: '4..12', m: '1..9' }, t: 'Jag tänker på ett tal. {a} gånger talet minus {m} är lika mycket som {b} gånger talet plus {(a-b)*x-m}. Vilket är talet?', s: '{x}', v: '(a-b)*x>m', l: 'x är talet.\n{a}x − {m} = {b}x + {(a-b)*x-m}\n{a-b}x = {(a-b)*x}\nx = {x}' },
        { p: { a: '3..5', b: '1..2', x: '5..12', c: '2..10' }, t: 'I en tank finns {(a+b)*x+c} liter vatten och {a} liter rinner ut varje minut. I en annan finns {c} liter och {b} liter fylls på varje minut. Efter hur många minuter är det lika mycket i båda?', s: '{x} minuter', l: 'x är antalet minuter.\n{(a+b)*x+c} − {a}x = {c} + {x(b)}\n{(a+b)*x} = {a+b}x\nx = {x}' }] }
    },
    exempel: {
      'a8-prob-1': { p: { a: '3..9', x: '9..20' }, t: 'Lisa är {a} år äldre än Omar. Tillsammans är de {2*x+a} år. Omar är x år.', s: 'x + (x + {a}) = {2*x+a}',
        l: 'x och x + {a} ¦ Skriv ett uttryck för var och en. Omar är x år, så Lisa är x + {a} år.\nx + (x + {a}) = {2*x+a} ¦ Ordet tillsammans betyder att åldrarna ska adderas.' },
      'a8-prob-2': { p: { a: '3..9', x: '5..15' }, t: 'En rektangel är {a} cm längre än den är bred. Omkretsen är {4*x+2*a} cm. Hur bred är den?', s: '{x} cm',
        l: 'x cm är bredden. ¦ Bestäm vad x ska vara. Då är längden x + {a}.\nx + x + (x + {a}) + (x + {a}) = {4*x+2*a} ¦ Omkretsen är alla fyra sidorna tillsammans.\n4x + {2*a} = {4*x+2*a} ¦ Förenkla vänster led.\n4x = {4*x} ¦ Ta bort talet som står utan x: subtrahera {2*a} från båda leden.\nx = {x} ¦ Dividera båda leden med 4.\n{x} cm ¦ ' },
      'a8-prob-3': { p: { p: '30,40,50,60', d: '10,20,30', x: '3..12' }, t: 'Gym A kostar {d*x} kr i startavgift och {p} kr per besök. Gym B kostar {p+d} kr per besök och har ingen startavgift. Efter hur många besök har de kostat lika mycket?', s: '{x} besök',
        l: 'x är antalet besök. ¦ Bestäm vad x ska vara.\n{d*x} + {p}x = {p+d}x ¦ Skriv kostnaden för A till vänster och för B till höger. De ska vara lika.\n{d*x} = {d}x ¦ Ta bort den minsta x-termen: subtrahera {p}x från båda leden.\n{x} = x ¦ Dividera båda leden med {d}.\n{x} besök ¦ ' }
    },
    text: []
  }
});
