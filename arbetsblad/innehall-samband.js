/* Lösta exempel och textproblem för samband och funktioner. Skrivs på samma sätt som i innehall.js. */
Object.assign(Innehall, {
  's8-tabell': {
    gor: 'Lös problemet.',
    ovning: { 's8-tabell-1': { gor: 'Räkna ut y.', mallar: [
      { p: { a: '2..6', b: '1..9', x: '0..8' }, t: 'y = {a}x + {b} när x = {x}', s: 'y = {a*x+b}', l: 'y = {a} · {x} + {b} = {a*x+b}' },
      { p: { a: '2..5', x: '1..5', d: '1..15', c: '=a*x+d' }, t: 'y = {c} − {a}x när x = {x}', s: 'y = {d}', l: 'y = {c} − {a} · {x} = {d}' },
      { p: { a: '2..6', b: '1..9', x: '2..8' }, v: 'a*x>b', t: 'y = {a}x − {b} när x = {x}', s: 'y = {a*x-b}', l: 'y = {a} · {x} − {b} = {a*x-b}' },
      { p: { a: '2..5', q: '2..6', b: '1..9' }, t: 'y = ⟦x|{a}⟧ + {b} när x = {a*q}', s: 'y = {q+b}', l: 'y = ⟦{a*q}|{a}⟧ + {b} = {q+b}' }] } },
    exempel: {
      's8-tabell-1': { p: { a: '2..6', b: '1..9', x: '3..8' }, v: 'a!=x', t: 'y = {a}x + {b} när x = {x}', s: 'y = {a*x+b}',
        l: 'y = {a} · {x} + {b} ¦ Byt ut x mot {x}. {a}x betyder {a} gånger x.\ny = {a*x} + {b} ¦ Multiplikation räknas före addition.\ny = {a*x+b} ¦ I en graf blir det punkten ({x}; {a*x+b}).' }
    },
    text: [
      { kraver: 's8-tabell-1', p: { s: '35..60', k: '10..25', x: '3..12' }, t: 'En taxiresa kostar y kr, där y = {k}x + {s} och x är sträckan i kilometer. Hur mycket kostar {x} km?', s: '{k*x+s} kr', l: '{k} · {x} + {s} = {k*x+s} kr' },
      { kraver: 's8-tabell-1', p: { s: '20..30', k: '2..4', x: '2..5' }, t: 'Ett ljus är y cm långt efter x timmar, där y = {s} − {k}x. Hur långt är det efter {x} timmar?', s: '{s-k*x} cm', l: '{s} − {k} · {x} = {s-k*x} cm' },
      { kraver: 's8-tabell-1', p: { a: '2..5', b: '1..6' }, t: 'Gör en värdetabell till y = {a}x + {b} för x = 0, 1, 2 och 3. Rita sedan grafen.', s: 'y är {b}, {a+b}, {2*a+b} och {3*a+b}', l: 'Punkterna (0; {b}), (1; {a+b}), (2; {2*a+b}) och (3; {3*a+b}) ligger på en rät linje.' },
      { kraver: 's8-tabell-1', p: { a: '2..5', b: '1..9', x: '3..8', e: '1,2,3' }, t: 'Omar säger att punkten ({x}; {a*x+b+e}) ligger på grafen till y = {a}x + {b}. Har Omar rätt? Motivera.', s: 'Nej, y är {a*x+b} när x = {x}', l: 'y = {a} · {x} + {b} = {a*x+b}' }
    ]
  },
  's8-formel': {
    gor: 'Lös problemet.',
    brett: ['s8-formel-1'],
    ovning: {
      's8-formel-1': { gor: 'Skriv en formel för sambandet mellan x och y.', mallar: [
        { p: { s: '35..60', k: '10..25' }, t: 'En taxi kostar {s} kr i start och {k} kr per km. Kostnaden är y kr för x km.', s: 'y = {k}x + {s}' },
        { p: { s: '20..40', k: '2..4' }, t: 'Ett ljus är {s} cm långt och blir {k} cm kortare varje timme. Längden är y cm efter x timmar.', s: 'y = {s} − {k}x' },
        { p: { k: '12..45' }, t: 'Äpplen kostar {k} kr per kilo. Priset är y kr för x kg.', s: 'y = {k}x' },
        { p: { s: '100,200,250,300,400,500', k: '50,60,75,80,100,120,150' }, t: 'Kim har {s} kr och sparar {k} kr varje månad. Efter x månader har Kim y kr.', s: 'y = {k}x + {s}' },
        { p: { s: '200,250,300,350,400', k: '5..15' }, t: 'En tank rymmer {s} liter och är full. Varje minut rinner {k} liter ut. Efter x minuter finns y liter kvar.', s: 'y = {s} − {k}x' },
        { p: { s: '5..25', k: '2..6' }, t: 'En planta är {s} cm hög och växer {k} cm i veckan. Efter x veckor är den y cm hög.', s: 'y = {k}x + {s}' }] }
    },
    exempel: {
      's8-formel-1': { p: { s: '35..60', k: '10..25' }, t: 'En taxi kostar {s} kr i start och {k} kr per km. Kostnaden är y kr för x km.', s: 'y = {k}x + {s}',
        l: '{k}x ¦ Leta efter det som ändras. Varje kilometer kostar {k} kr, så x km kostar {k}x kr.\n{s} ¦ Leta efter det som är samma hela tiden. Startavgiften är {s} kr, hur långt man än åker.\ny = {k}x + {s} ¦ Lägg ihop delarna.' },
      's8-formel-2': { p: { k: '2..7', m: '1..9' }, v: 'k!=m', t: 'x: 1, 2, 3, 4\ny: {m+k}, {m+2*k}, {m+3*k}, {m+4*k}', s: 'y = {k}x + {m}',
        l: '{m+2*k} − {m+k} = {k} ¦ Hur mycket ändras y när x ökar med 1? Det blir talet framför x.\n{m+k} − {k} = {m} ¦ Gå ett steg bakåt, till x = 0. Då är y = {m}.\ny = {k}x + {m} ¦ Kontrollera med x = 3: {k} · 3 + {m} = {3*k+m}.' }
    },
    text: [
      { kraver: 's8-formel-1', p: { s: '40..90', k: '15..35', x: '4..9' }, t: 'Att hyra en kajak kostar {s} kr och sedan {k} kr per timme. Skriv en formel för kostnaden y kr för x timmar. Använd den för att räkna ut vad {x} timmar kostar.', s: 'y = {k}x + {s}, {k*x+s} kr', l: '{k} · {x} + {s} = {k*x+s}' },
      { kraver: 's8-formel-1', p: { a: '2..5', b: '10..30' }, t: 'Hitta på en egen situation som passar formeln y = {b}x + {a*10}.', s: 'Till exempel: ett inträde kostar {a*10} kr och varje åktur {b} kr.', l: '' },
      { kraver: 's8-formel-2', p: { k: '2..5', m: '1..5', n: '20,30,50' }, t: 'De tre första figurerna i ett mönster har {k+m}, {2*k+m} och {3*k+m} prickar. Skriv en formel för antalet prickar y i figur x. Hur många prickar har figur {n}?', s: 'y = {k}x + {m}, {k*n+m} prickar', l: '{k} · {n} + {m} = {k*n+m}' },
      { kraver: 's8-formel-2', p: { s: '40..90', k: '10,15,20,25' }, t: 'En cykeluthyrare tar {s+k} kr för 1 timme, {s+2*k} kr för 2 timmar och {s+3*k} kr för 3 timmar. Hur stor är startavgiften?', s: '{s} kr', l: '{s+2*k} − {s+k} = {k}\n{s+k} − {k} = {s} kr' }
    ]
  },
  's8-avlas': {
    gor: 'Lös problemet.',
    start: { 's8-avlas-3': 3 },
    ovning: { 's8-avlas-2': { gor: 'Räkna ut x.', mallar: [
      { p: { a: '2..9', b: '1..15', x: '2..12' }, t: 'y = {a}x + {b} och y = {a*x+b}', s: 'x = {x}', l: '{a}x + {b} = {a*x+b}\n{a}x = {a*x}\nx = {x}' },
      { p: { a: '2..9', b: '1..15', x: '3..12' }, v: 'a*x>b', t: 'y = {a}x − {b} och y = {a*x-b}', s: 'x = {x}', l: '{a}x − {b} = {a*x-b}\n{a}x = {a*x}\nx = {x}' },
      { p: { a: '2..6', d: '1..15', x: '2..9' }, t: 'y = {a*x+d} − {a}x och y = {d}', s: 'x = {x}', l: '{a*x+d} − {a}x = {d}\n{a*x} = {a}x\nx = {x}' }] } },
    exempel: {
      's8-avlas-2': { p: { a: '3..9', b: '2..15', x: '3..12' }, v: 'a!=x', t: 'y = {a}x + {b} och y = {a*x+b}', s: 'x = {x}',
        l: '{a}x + {b} = {a*x+b} ¦ Byt ut y mot {a*x+b}. Då blir det en ekvation med bara x.\n{a}x = {a*x} ¦ Subtrahera {b} från båda leden.\nx = {x} ¦ Dividera båda leden med {a}.' },
      's8-avlas-3': { p: { m: '20,40,60', k: '10,20', x: '3..7' }, v: 'k*x+m<=180 && (k*x+m)%20==0', t: 'Grafen visar priset y kr för x km med taxi. Hur långt kommer du för {k*x+m} kr?', s: '{x} km',
        l: 'y = {k*x+m} ¦ Priset finns på y-axeln. Börja vid {k*x+m} och gå rakt åt höger till linjen.\nx = {x} ¦ Gå sedan rakt ner till x-axeln och läs av sträckan.\n{x} km ¦ ',
        fig: { typ: 'graf', xmax: '10', xsteg: '1', ymax: '200', ysteg: '20', k: '{k}', m: '{m}' } }
    },
    text: [
      { kraver: 's8-avlas-2', p: { s: '35..60', k: '10..25', x: '4..15' }, t: 'Kostnaden för en taxiresa är y = {k}x + {s}, där x är sträckan i km. Hur långt kommer du för {k*x+s} kr?', s: '{x} km', l: '{k}x + {s} = {k*x+s}\n{k}x = {k*x}\nx = {x} km' },
      { kraver: 's8-avlas-2', p: { s: '100,150,200,250', k: '40,50,60,75', x: '6..15' }, t: 'Mira har {s} kr och sparar {k} kr i veckan. Efter hur många veckor räcker pengarna till ett spel för {k*x+s} kr?', s: '{x} veckor', l: '{k}x + {s} = {k*x+s}\n{k}x = {k*x}\nx = {x} veckor' },
      { kraver: 's8-avlas-2', p: { k: '2..4', x: '3..8', d: '5..12' }, t: 'Ett ljus är {k*x+d} cm långt och blir {k} cm kortare varje timme. Efter hur många timmar är det {d} cm långt?', s: '{x} timmar', l: '{k*x+d} − {k}x = {d}\n{k*x} = {k}x\nx = {x} timmar' },
      { kraver: 's8-avlas-2', p: { k: '5,8,10,12', x: '15..30' }, t: 'En tank med {k*x} liter vatten töms med {k} liter i minuten. När är den tom?', s: 'Efter {x} minuter', l: '{k*x} − {k}x = 0\n{k*x} = {k}x\nx = {x}' }
    ]
  },
  's8-prop': {
    gor: 'Lös problemet.',
    start: { 's8-prop-1': 4, 's8-prop-3': 3 },
    exempel: {
      's8-prop-1': { p: { k: '2..9', m: '1..6' }, v: 'k!=m', t: 'x: 1, 2, 3, 4\ny: {k+m}, {2*k+m}, {3*k+m}, {4*k+m}', s: 'Nej, sambandet är inte proportionellt',
        l: '2 · {k+m} = {2*k+2*m} ¦ Om sambandet är proportionellt ska dubbelt så stort x ge dubbelt så stort y. När x går från 1 till 2 borde y bli {2*k+2*m}.\n{2*k+m} ¦ Så stort är y i tabellen när x = 2. Det stämmer inte.\nNej, sambandet är inte proportionellt ¦ ' },
      's8-prop-2': { p: { k: '2..9', m: '1..9' }, v: 'k!=m', t: 'y = {k}x + {m}', s: 'Nej, sambandet är inte proportionellt',
        l: 'y = {k} · 0 + {m} = {m} ¦ Prova med x = 0. I ett proportionellt samband är y noll när x är noll.\nNej, sambandet är inte proportionellt ¦ Här är y = {m} när x = 0. Utan talet {m} hade det varit proportionellt.' },
      's8-prop-3': { p: { k: '10', m: '20,40,60,80' }, t: 'Är sambandet proportionellt?', s: 'Nej, linjen går inte genom origo',
        l: 'rät linje ¦ Grafen måste vara en rät linje. Det är den.\n(0; {m}) ¦ Linjen måste också gå genom origo, (0; 0). Den här linjen börjar i (0; {m}).\nNej, linjen går inte genom origo ¦ ',
        fig: { typ: 'graf', xmax: '10', xsteg: '1', ymax: '200', ysteg: '20', k: '{k}', m: '{m}' } }
    },
    text: [
      { kraver: 's8-prop-1', p: { a: '2..4', b: '5..9', k: '6..15' }, t: '{a} kg potatis kostar {a*k} kr. Priset är proportionellt mot vikten. Hur mycket kostar {b} kg?', s: '{b*k} kr', l: '⟦{a*k}|{a}⟧ = {k}\n{b} · {k} = {b*k} kr' },
      { kraver: 's8-prop-1', p: { k: '15..25', m: '10,20,30' }, v: 'k!=m', t: 'En förpackning med 1 kg kostar {k+m} kr och en med 2 kg kostar {2*k+m} kr. Är priset proportionellt mot vikten? Motivera.', s: 'Nej, dubbla vikten kostar inte dubbelt så mycket', l: '2 · {k+m} = {2*k+2*m}, men 2 kg kostar {2*k+m} kr.' },
      { kraver: 's8-prop-2', p: { a: '40..60' }, t: 'Ett simhallskort kostar {a*10} kr och sedan är varje bad gratis. Är kostnaden proportionell mot antalet bad? Motivera.', s: 'Nej, kostnaden är {a*10} kr hur många gånger man än badar', l: '' },
      { kraver: 's8-prop-2', p: { k: '3..9' }, t: 'Ge ett eget exempel på ett proportionellt samband som passar formeln y = {k}x.', s: 'Till exempel: x hekto godis för {k} kr per hekto kostar y kr.', l: '' }
    ]
  },
  's8-hast': {
    gor: 'Lös problemet.',
    ovning: {
      's8-hast-1': { gor: 'Räkna ut sträckan. v är hastigheten och t är tiden.', mallar: [
        { p: { v: '40,50,60,70,80,90', h: '2..5' }, t: 'v = {v} km/h, t = {h} h', s: '{v*h} km', l: '{v} · {h} = {v*h} km' },
        { p: { v: '40,50,60,70,80,90', h: '3,5,7' }, t: 'v = {v} km/h, t = {n(h/2)} h', s: '{v*h/2} km', l: '{v} · {n(h/2)} = {v*h/2} km' },
        { p: { v: '3..9', h: '20,30,40,50,60' }, t: 'v = {v} m/s, t = {h} s', s: '{v*h} m', l: '{v} · {h} = {v*h} m' }] },
      's8-hast-2': { gor: 'Räkna ut medelhastigheten. s är sträckan och t är tiden.', mallar: [
        { p: { v: '40,50,60,70,80,90', h: '2..5' }, t: 's = {v*h} km, t = {h} h', s: '{v} km/h', l: '⟦{v*h}|{h}⟧ = {v} km/h' },
        { p: { v: '3..9', h: '20,30,40,50' }, t: 's = {v*h} m, t = {h} s', s: '{v} m/s', l: '⟦{v*h}|{h}⟧ = {v} m/s' }] },
      's8-hast-3': { gor: 'Räkna ut tiden. s är sträckan och v är hastigheten.', mallar: [
        { p: { v: '40,50,60,70,80,90', h: '2..6' }, t: 's = {v*h} km, v = {v} km/h', s: '{h} h', l: '⟦{v*h}|{v}⟧ = {h} h' },
        { p: { v: '40,60,80', h: '3,5,7' }, t: 's = {v*h/2} km, v = {v} km/h', s: '{n(h/2)} h', l: '⟦{v*h/2}|{v}⟧ = {n(h/2)} h' },
        { p: { v: '3..9', h: '20,30,40,50' }, t: 's = {v*h} m, v = {v} m/s', s: '{h} s', l: '⟦{v*h}|{v}⟧ = {h} s' }] },
      's8-hast-4': { gor: 'Räkna ut sträckan.', mallar: [
        { p: { v: '12,18,24,30,36,60,90', m: '10,15,20,30,40,45' }, v: 'v*m%60==0', t: 'v = {v} km/h, t = {m} min', s: '{v*m/60} km', l: '{m} min är {r(m/60)} h\n{r(m/60)} · {v} = {v*m/60} km' }] }
    },
    exempel: {
      's8-hast-1': { p: { v: '40,50,60,70,80,90', h: '3,5,7' }, t: 'v = {v} km/h, t = {n(h/2)} h', s: '{v*h/2} km',
        l: 's = v · t ¦ {v} km/h betyder {v} km på varje timme. Sträckan är hastigheten gånger tiden.\n= {v} · {n(h/2)} ¦ \n= {v*h/2} km ¦ ' },
      's8-hast-2': { p: { v: '40,50,60,70,80,90', h: '3..5' }, t: 's = {v*h} km, t = {h} h', s: '{v} km/h',
        l: 'v = ⟦s|t⟧ ¦ Hastigheten är hur långt man kommer på en timme. Dela därför sträckan med antalet timmar.\n= ⟦{v*h}|{h}⟧ ¦ \n= {v} km/h ¦ Enheten visar räknesättet: kilometer per timme.' },
      's8-hast-3': { p: { v: '40,50,60,70,80,90', h: '2..6' }, t: 's = {v*h} km, v = {v} km/h', s: '{h} h',
        l: 't = ⟦s|v⟧ ¦ Hur många gånger ryms {v} km i {v*h} km? Så många timmar tar det.\n= ⟦{v*h}|{v}⟧ ¦ \n= {h} h ¦ ' },
      's8-hast-4': { p: { v: '12,18,24,30,36,60,90', m: '10,15,20,40,45' }, v: 'v*m%60==0', t: 'v = {v} km/h, t = {m} min', s: '{v*m/60} km',
        l: '{m} min = ⟦{m}|60⟧ h = {r(m/60)} h ¦ Hastigheten är per timme, så tiden måste vara i timmar.\n{r(m/60)} · {v} = {v*m/60} km ¦ Sträckan är hastigheten gånger tiden.' }
    },
    text: [
      { kraver: 's8-hast-1', p: { a: '70,80,90', b: '40,50,60', h: '2..4', g: '1' }, t: 'En familj kör {h} timmar i {a} km/h på motorväg och sedan {g} timme i {b} km/h på mindre vägar. Hur långt kör de?', s: '{a*h+b*g} km', l: '{h} · {a} = {a*h}\n{g} · {b} = {b*g}\n{a*h} + {b*g} = {a*h+b*g} km' },
      { kraver: 's8-hast-2', p: { v: '14,15,16,18,20', h: '3,4,5' }, t: 'Ett gäng cyklar från klockan 9 till klockan {9+h} och hinner {v*h} km. Vilken är medelhastigheten?', s: '{v} km/h', l: 'De cyklar i {h} timmar.\n⟦{v*h}|{h}⟧ = {v} km/h' },
      { kraver: 's8-hast-2', p: { v: '5,6,8', t: '50,75,100,125' }, t: 'En löpare springer {v*t} m på {t} sekunder. Hur många meter hinner löparen i genomsnitt på en sekund?', s: '{v} m', l: '⟦{v*t}|{t}⟧ = {v} m' },
      { kraver: 's8-hast-3', p: { v: '80,90,100', h: '3..6', k: '7..10' }, t: 'Ett tåg avgår klockan {k} och ska åka {v*h} km. Medelhastigheten är {v} km/h. När är tåget framme?', s: 'Klockan {k+h}', l: '⟦{v*h}|{v}⟧ = {h}, alltså {h} timmar\n{k} + {h} = {k+h}' },
      { kraver: 's8-hast-4', p: { v: '4,5,6', m: '15,20,30,40' }, v: 'v*m%30==0', t: 'Du går till skolan på {m} minuter. Du går i {v} km/h. Hur långt är det?', s: '{n(v*m/60)} km', l: '{m} minuter är {r(m/60)} timme\n{r(m/60)} · {v} = {n(v*m/60)} km' }
    ]
  },
  'f9-funk': {
    gor: 'Lös problemet.',
    exempel: {
      'f9-funk-1': { p: { a: '2..6', b: '-9..9', x: '2..5' }, v: 'b!=0 && a!=x', t: 'f(−{x}) när f(x) = {pol(a,b)}', s: '{n(b-a*x)}',
        l: 'f(−{x}) = {a} · (−{x}){pn(b)} ¦ Byt ut x mot −{x} i formeln. Sätt parentes runt det negativa talet.\n= −{a*x}{pn(b)} ¦ Multiplicera först. Positivt gånger negativt blir negativt.\n= {n(b-a*x)} ¦ ' },
      'f9-funk-2': { p: { a: '2..9', b: '2..9', x: '3..9' }, v: 'a!=x && a!=b', t: 'f(x) = {a}x + {b}. För vilket x är f(x) = {a*x+b}?', s: 'x = {x}',
        l: '{a}x + {b} = {a*x+b} ¦ Här är funktionens värde känt, inte x. Skriv formeln lika med {a*x+b}.\n{a}x = {a*x} ¦ Subtrahera {b} från båda leden.\nx = {x} ¦ Dividera båda leden med {a}. Kontroll: f({x}) = {a*x+b}.' }
    },
    text: [
      { kraver: 'f9-funk-1', p: { s: '200,250,300,350,400', k: '50,60,80,100,120', x: '3..9' }, t: 'Funktionen f(x) = {k}x + {s} visar hur många kronor Alva har efter x månader. Räkna ut f({x}) och förklara vad svaret betyder.', s: '{k*x+s}', l: 'Efter {x} månader har Alva {k*x+s} kr.\n{k} · {x} + {s} = {k*x+s}' },
      { kraver: 'f9-funk-1', p: { a: '2..6', b: '1..9' }, t: 'f(x) = {a}x + {b}. Räkna ut f(5) − f(4). Var i formeln ser du svaret?', s: '{a}', l: 'f(5) = {5*a+b} och f(4) = {4*a+b}\n{5*a+b} − {4*a+b} = {a}' },
      { kraver: 'f9-funk-2', p: { k: '6,8,10,12', x: '4..6', b: '8..25' }, t: 'Vattnet i en kastrull har temperaturen f(x) = {k}x + {b} grader efter x minuter. Efter hur många minuter är det {k*x+b} grader varmt?', s: '{x} minuter', l: '{k}x + {b} = {k*x+b}\n{k}x = {k*x}\nx = {x} minuter' },
      { kraver: 'f9-funk-2', p: { k: '3..6', x: '4..12', d: '5..20' }, t: 'En vattentunna innehåller f(x) = {k*x+d} − {k}x liter efter x minuter. Efter hur många minuter är det {d} liter kvar?', s: '{x} minuter', l: '{k*x+d} − {k}x = {d}\n{k*x} = {k}x\nx = {x} minuter' }
    ]
  },
  'f9-linje': {
    gor: 'Lös problemet.',
    start: { 'f9-linje-4': 3 },
    exempel: {
      'f9-linje-1': { p: { k: '-6..6', m: '-9..9' }, v: 'abs(k)>1 && m!=0 && k!=m && k!=-m', t: 'y = {x(k)}{pn(m)}', s: 'k = {n(k)} och m = {n(m)}',
        l: 'y = kx + m ¦ Jämför med den allmänna formen.\nk = {n(k)} ¦ k står framför x. Det visar hur mycket y ändras när x ökar med 1. Tecknet framför följer med.\nm = {n(m)} ¦ m står ensamt. Där skär linjen y-axeln.\nk = {n(k)} och m = {n(m)} ¦ ' },
      'f9-linje-2': { p: { x: '1..4', y: '1..6', d: '2..4', k: '2..4', T: '1,-1' }, v: 'd!=k', t: 'En rät linje går genom ({x}; {y}) och ({x+d}; {n(y+T*k*d)}).', s: 'k = {n(T*k)}',
        l: '{n(y+T*k*d)} − {y} = {n(T*k*d)} ¦ Så mycket ändras y från den första punkten till den andra.\n{x+d} − {x} = {d} ¦ Så mycket ändras x.\nk = ⟦{n(T*k*d)}|{d}⟧ ¦ Lutningen är hur mycket y ändras när x ökar med 1. Dela ändringen i y med ändringen i x.\nk = {n(T*k)} ¦ ' },
      'f9-linje-3': { p: { m: '-6..8', d: '2..4', k: '2..4', T: '1,-1' }, v: 'm!=0 && m!=T*k && d!=k && m+T*k*d!=0', t: 'En rät linje går genom (0; {n(m)}) och ({d}; {n(m+T*k*d)}).', s: 'y = {x(T*k)}{pn(m)}',
        l: 'm = {n(m)} ¦ Den första punkten har x = 0. Där skär linjen y-axeln, så m är {n(m)}.\n{n(m+T*k*d)} − {p(m)} = {n(T*k*d)} ¦ Så mycket ändras y när x ökar med {d}.\nk = ⟦{n(T*k*d)}|{d}⟧ = {n(T*k)} ¦ Dela ändringen i y med ändringen i x.\ny = {x(T*k)}{pn(m)} ¦ Sätt in k och m i y = kx + m.' },
      'f9-linje-4': { p: { k: '-3..3', m: '-3..3' }, v: 'abs(k)>1 && m!=0 && k!=m && k!=-m && abs(k+m)<5', t: 'Vilken ekvation har linjen?', s: 'y = {x(k)}{pn(m)}',
        l: 'm = {n(m)} ¦ Läs av var linjen skär y-axeln.\nk = {n(k)} ¦ Gå ett steg åt höger från den punkten. Hur många steg måste du gå uppåt eller neråt för att komma till linjen igen? Neråt ger ett negativt k.\ny = {x(k)}{pn(m)} ¦ Sätt in k och m i y = kx + m.',
        fig: { typ: 'grid', xmin: '-5', xmax: '5', ymin: '-5', ymax: '5', glin: 'y={n(k)}x{if(m>0,sym(1),sym(-1))}{n(abs(m))}', ett: '0' } }
    },
    text: [
      { kraver: 'f9-linje-1', p: { s: '35..60', k: '10..25' }, t: 'Kostnaden för en taxiresa på x km är y = {k}x + {s} kr. Vad betyder {k} och {s} i verkligheten?', s: '{k} kr per kilometer och {s} kr i startavgift', l: '' },
      { kraver: 'f9-linje-1', p: { k: '2..5', a: '1..4', b: '5..9' }, t: 'Vad har linjerna y = {k}x + {a} och y = {k}x + {b} gemensamt? Vad skiljer dem åt?', s: 'De lutar lika mycket men skär y-axeln på olika ställen', l: 'Båda har k = {k}, så linjerna är parallella.' },
      { kraver: 'f9-linje-2', p: { k: '12..25', a: '2,3', b: '5,6,7', s: '40..60' }, t: 'En taxiresa på {a} km kostar {k*a+s} kr. En resa på {b} km med samma taxi kostar {k*b+s} kr. Vad kostar varje kilometer?', s: '{k} kr', l: '⟦{k*b+s} − {k*a+s}|{b} − {a}⟧ = ⟦{k*b-k*a}|{b-a}⟧ = {k} kr' },
      { kraver: 'f9-linje-3', p: { s: '10..25', k: '2..5', d: '3,4,5' }, t: 'En planta är {s} cm hög när du köper den. Efter {d} veckor är den {s+k*d} cm. Den växer lika mycket varje vecka. Skriv ekvationen för höjden y cm efter x veckor.', s: 'y = {k}x + {s}', l: 'm = {s}\nk = ⟦{s+k*d} − {s}|{d}⟧ = {k}' },
      { kraver: 'f9-linje-3', p: { k: '2..5', m: '1..9', x: '6..12' }, v: 'k!=m', t: 'En linje går genom (0; {m}) och (2; {2*k+m}). Ligger punkten ({x}; {k*x+m}) på linjen? Visa hur du vet.', s: 'Ja', l: 'Linjen är y = {k}x + {m}.\n{k} · {x} + {m} = {k*x+m}' }
    ]
  },
  'f9-koord': {
    gor: 'Lös problemet. Rita gärna ett eget koordinatsystem.',
    start: { 'f9-koord-1': 3, 'f9-koord-2': 3 },
    exempel: {
      'f9-koord-1': { p: { x: '-5..-2', y: '2..5' }, v: 'x!=-y', t: 'Vilka koordinater har punkten?', s: '({n(x)}; {y})',
        l: 'x = {n(x)} ¦ Börja i origo. Hur långt åt höger eller vänster ligger punkten? Vänster är negativt.\ny = {y} ¦ Hur långt uppåt eller neråt ligger den? Neråt är negativt.\n({n(x)}; {y}) ¦ Skriv alltid x först och y sist.',
        fig: { typ: 'grid', gpts: 'P({n(x)},{n(y)})' } },
      'f9-koord-2': { p: { a: '-5..-2', b: '-5..-2', c: '1..5', d: '1..5' }, v: 'c!=d && a!=b && c!=-a && d!=-b', t: 'A, B och C är hörn i en rektangel. Vilka koordinater har det fjärde hörnet?', s: '({n(a)}; {d})',
        l: 'x = {n(a)} ¦ Det fjärde hörnet ligger rakt ovanför A. Då har det samma x-koordinat som A.\ny = {d} ¦ Det ligger lika högt som C. Då har det samma y-koordinat som C.\n({n(a)}; {d}) ¦ ',
        fig: { typ: 'grid', gpts: 'A({n(a)},{n(b)}) B({c},{n(b)}) C({c},{d})' } }
    },
    text: [
      { kraver: 'f9-koord-1', p: { x: '-5..5', y: '-5..5', a: '2..6', b: '2..6' }, v: 'x!=0 && y!=0 && x!=y', t: 'Du står i punkten ({n(x)}; {n(y)}) och går {a} steg åt höger och {b} steg neråt. I vilken punkt hamnar du?', s: '({n(x+a)}; {n(y-b)})', l: '{n(x)} + {a} = {n(x+a)}\n{n(y)} − {b} = {n(y-b)}' },
      { kraver: 'f9-koord-1', p: { x: '2..6', y: '2..6' }, v: 'x!=y', t: 'Punkten ({x}; {y}) speglas i y-axeln. Vilka koordinater får spegelbilden?', s: '(−{x}; {y})', l: 'Spegelbilden ligger lika långt från y-axeln, fast på andra sidan.' },
      { kraver: 'f9-koord-2', p: { a: '-5..-1', b: '-5..-1', c: '1..5', d: '1..5' }, v: 'c-a!=d-b', t: 'En rektangel har hörnen ({n(a)}; {n(b)}), ({c}; {n(b)}), ({c}; {d}) och ({n(a)}; {d}). Hur stor är arean?', s: '{(c-a)*(d-b)} areaenheter', l: '{c} − ({n(a)}) = {c-a}\n{d} − ({n(b)}) = {d-b}\n{c-a} · {d-b} = {(c-a)*(d-b)} areaenheter' },
      { kraver: 'f9-koord-2', p: { a: '-4..1', b: '-4..1', s: '3..6' }, v: 'a!=b', t: 'En kvadrat har sidor längs rutnätet. Två av hörnen är ({n(a)}; {n(b)}) och ({n(a+s)}; {n(b+s)}). Vilka är de andra två?', s: '({n(a+s)}; {n(b)}) och ({n(a)}; {n(b+s)})', l: 'Hörnen ligger snett emot varandra, så byt y-koordinater mellan dem.' }
    ]
  }
});
