/* Lösta exempel och textproblem för geometri. Skrivs på samma sätt som i innehall.js. */
Object.assign(Innehall, {
  'g7-vinkel': {
    gor: 'Lös problemet. Rita gärna en figur.',
    start: { 'g7-vinkel-4': 0, 'g7-vinkel-5': 0, 'g7-vinkel-6': 0, 'g7-vinkel-7': 3 },
    ovning: {
      'g7-vinkel-1': { gor: 'Två vinklar bildar tillsammans en rät linje. Den ena är given. Hur stor är den andra?', mallar: [{ p: { a: '12..168' }, v: 'a!=90', t: '{a}°', s: '{180-a}°', l: '180° − {a}° = {180-a}°' }] },
      'g7-vinkel-2': { gor: 'Två av vinklarna i en triangel är givna. Hur stor är den tredje?', mallar: [{ p: { a: '20..95', b: '20..75' }, v: 'a+b<165 && a!=b', t: '{a}° och {b}°', s: '{180-a-b}°', l: '{a}° + {b}° = {a+b}°\n180° − {a+b}° = {180-a-b}°' }] },
      'g7-vinkel-3': { gor: 'Triangeln är likbent. En vinkel är given. Beräkna den vinkel som saknas.', mallar: [
        { p: { h: '10..75' }, v: 'h!=30', t: 'Toppvinkeln är {2*h}°', s: 'Basvinklarna är {90-h}°', l: '180° − {2*h}° = {180-2*h}°\n⟦{180-2*h}°|2⟧ = {90-h}°' },
        { p: { b: '35..80' }, v: 'b!=60', t: 'Basvinklarna är {b}°', s: 'Toppvinkeln är {180-2*b}°', l: '2 · {b}° = {2*b}°\n180° − {2*b}° = {180-2*b}°' }] },
      'g7-vinkel-4': { gor: 'Tre av vinklarna i en fyrhörning är givna. Hur stor är den fjärde?', mallar: [{ p: { a: '50..130', b: '50..130', c: '50..130' }, v: '360-a-b-c>30', t: '{a}°, {b}°, {c}°', s: '{360-a-b-c}°', l: '{a}° + {b}° + {c}° = {a+b+c}°\n360° − {a+b+c}° = {360-a-b-c}°' }] }
    },
    exempel: {
      'g7-vinkel-1': { p: { a: '35..145' }, v: 'a!=90', t: 'Hur stor är vinkeln x?', s: '{180-a}°', fig: { typ: 'angl', a1: '{a}', a2: '{180-a}', rot: '0', deg: '0', l1: '{a}°', l2: 'x' },
        l: '180° − {a}° ¦ Vinklarna bildar tillsammans en rät linje. Ett halvt varv är 180°.\n= {180-a}° ¦ ' },
      'g7-vinkel-2': { p: { a: '35..100', b: '35..100', c: '=180-a-b' }, v: 'c>=30 && c!=90 && a!=90 && b!=90 && a!=b', t: 'Hur stor är vinkeln x?', s: '{c}°', fig: { typ: 'tri', vA: '{a}', vB: '{b}', vt: '{a}°;{b}°;x' },
        l: '{a}° + {b}° = {a+b}° ¦ Börja med att addera de vinklar du vet.\n180° − {a+b}° = {c}° ¦ Vinkelsumman i en triangel är alltid 180°.' },
      'g7-vinkel-3': { p: { h: '15..65' }, v: 'h!=30 && h!=45', t: 'I en likbent triangel är toppvinkeln {2*h}°. Hur stora är basvinklarna?', s: '{90-h}°',
        l: '180° − {2*h}° = {180-2*h}° ¦ Vinkelsumman är 180°. Ta bort toppvinkeln, så är de två basvinklarna kvar.\n⟦{180-2*h}°|2⟧ = {90-h}° ¦ I en likbent triangel är basvinklarna lika stora. Dividera därför med 2.' },
      'g7-vinkel-4': { p: { a: '60..130', b: '60..130', c: '60..130' }, v: '360-a-b-c>30 && a!=b && b!=c && a!=c', t: 'Tre av vinklarna i en fyrhörning är {a}°, {b}° och {c}°. Hur stor är den fjärde?', s: '{360-a-b-c}°',
        l: '{a}° + {b}° + {c}° = {a+b+c}° ¦ Börja med att addera de vinklar du vet.\n360° − {a+b+c}° = {360-a-b-c}° ¦ En fyrhörning kan delas i två trianglar. Vinkelsumman är 2 · 180° = 360°.' },
      'g7-vinkel-5': { p: { a: '35..100', b: '35..100', c: '=180-a-b' }, v: 'c>=30 && c!=90 && a!=90 && b!=90 && a!=b', t: 'Hur stor är vinkeln x?', s: '{c}°', fig: { typ: 'tri', vA: '{a}', vB: '{b}', vt: '{a}°;{b}°;x' },
        l: '{a}° + {b}° = {a+b}° ¦ Börja med att addera de vinklar du vet.\n180° − {a+b}° = {c}° ¦ Vinkelsumman i en triangel är alltid 180°.' },
      'g7-vinkel-6': { p: { a: '35..145' }, v: 'a!=90', t: 'Hur stor är vinkeln x?', s: '{180-a}°', fig: { typ: 'angl', a1: '{a}', a2: '{180-a}', rot: '0', deg: '0', l1: '{a}°', l2: 'x' },
        l: '180° − {a}° ¦ Vinklarna bildar tillsammans en rät linje. Ett halvt varv är 180°.\n= {180-a}° ¦ ' },
      'g7-vinkel-7': { p: { a: '40..70' }, t: 'De två vågräta linjerna är parallella. Hur stor är vinkeln x?', s: '{180-a}°', fig: { typ: 'parl', th: '{a}', lab: '1,6', xs: '6', par: '1' },
        l: '{a}° ¦ Linjerna är parallella, så den sneda linjen skär båda på samma sätt. Vid x finns därför också en vinkel som är {a}°.\n180° − {a}° = {180-a}° ¦ Den vinkeln och x bildar tillsammans en rät linje.' }
    },
    text: [
      { kraver: 'g7-vinkel-1', p: { a: '35..165' }, t: 'En dörr kan öppnas 180°. Nu är den öppnad {a}°. Hur många grader till kan den öppnas?', s: '{180-a}°', l: '180° − {a}° = {180-a}°' },
      { kraver: 'g7-vinkel-2', p: { a: '30..65', b: '30..65' }, v: 'a!=b', t: 'Gaveln på en stuga är en triangel. De två nedre vinklarna är {a}° och {b}°. Hur stor är vinkeln högst upp?', s: '{180-a-b}°', l: '{a}° + {b}° = {a+b}°\n180° − {a+b}° = {180-a-b}°' },
      { kraver: 'g7-vinkel-2', p: { a: '15..75' }, v: 'a!=45', t: 'En stege lutar mot en lodrät vägg. Vinkeln mellan stegen och väggen är {a}°. Hur stor är vinkeln mellan stegen och marken?', s: '{90-a}°', l: '180° − 90° − {a}° = {90-a}°' },
      { kraver: 'g7-vinkel-3', p: { h: '46..70' }, t: 'I en likbent triangel är en av vinklarna {2*h}°. Hur stora är de andra två? Förklara hur du vet vilken vinkel som är toppvinkeln.', s: '{90-h}°', l: 'Två vinklar på {2*h}° blir mer än 180°, så det är toppvinkeln.\n⟦180° − {2*h}°|2⟧ = {90-h}°' },
      { kraver: 'g7-vinkel-3', p: { b: '20..50' }, v: 'b!=45', t: 'Två lika långa takstolar möts i ett tak. Vinkeln mellan taket och golvet är {b}° på båda sidor. Hur stor är vinkeln där takhalvorna möts?', s: '{180-2*b}°', l: '2 · {b}° = {2*b}°\n180° − {2*b}° = {180-2*b}°' },
      { kraver: 'g7-vinkel-4', p: { a: '70..120', b: '70..120' }, v: 'a!=b && 270-a-b>40', t: 'En tomt är en fyrhörning. En av vinklarna är rät och två andra är {a}° och {b}°. Hur stor är den fjärde vinkeln?', s: '{270-a-b}°', l: '90° + {a}° + {b}° = {90+a+b}°\n360° − {90+a+b}° = {270-a-b}°' },
      { kraver: 'g7-vinkel-7', p: { a: '35..80' }, t: 'Två parallella gator korsas av en tredje gata. En av vinklarna i den första korsningen är {a}°. Vilka två olika vinklar finns i den andra korsningen?', s: '{a}° och {180-a}°', l: 'Gatorna är parallella, så {a}° finns i båda korsningarna.\n180° − {a}° = {180-a}°' }
    ]
  },
  'g7-omkr': {
    gor: 'Lös problemet. Rita gärna en figur.',
    start: { 'g7-omkr-3': 3, 'g7-omkr-4': 3 },
    ovning: {
      'g7-omkr-1': { gor: 'Längden och bredden på en rektangel är givna. Beräkna omkretsen.', mallar: [{ p: { b: '2..9', a: 'b+1..15' }, v: 'a*b!=2*a+2*b', t: '{a} cm och {b} cm', s: '{2*(a+b)} cm', l: '2 · {a} + 2 · {b} = {2*a} + {2*b} = {2*(a+b)} cm' }] },
      'g7-omkr-2': { gor: 'Omkretsen och längden på en rektangel är givna. Beräkna bredden.', mallar: [{ p: { b: '2..9', a: 'b+1..15' }, t: 'O = {2*(a+b)} cm, l = {a} cm', s: '{b} cm', l: '⟦{2*(a+b)}|2⟧ = {a+b}\n{a+b} − {a} = {b} cm' }] }
    },
    exempel: {
      'g7-omkr-1': { p: { b: '3..8', a: 'b+1..b+5' }, v: 'a*b!=2*a+2*b', t: 'Hur stor är omkretsen?', s: '{2*(a+b)} cm', fig: { typ: 'rect', w: '{a}', h: '{b}' },
        l: '2 · {a} + 2 · {b} ¦ Omkretsen är vägen runt figuren. Rektangeln har två sidor på {a} cm och två på {b} cm.\n= {2*a} + {2*b} ¦ \n= {2*(a+b)} cm ¦ Omkrets är en längd, så enheten är cm.' },
      'g7-omkr-2': { p: { b: '3..9', a: 'b+1..15' }, t: 'En rektangel har omkretsen {2*(a+b)} cm och längden {a} cm. Hur bred är den?', s: '{b} cm',
        l: '⟦{2*(a+b)}|2⟧ = {a+b} ¦ En längd och en bredd är tillsammans halva omkretsen.\n{a+b} − {a} = {b} ¦ Ta bort längden, så är bredden kvar.\n{b} cm ¦ ' },
      'g7-omkr-3': { p: { a: '5..12', b: '5..12', c: '5..12' }, v: 'a+b>c+4 && a+c>b+4 && b+c>a+4 && a!=b && b!=c && a!=c', t: 'Hur stor är omkretsen?', s: '{a+b+c} cm', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}' },
        l: '{a} + {b} + {c} ¦ Gå runt figuren och addera alla sidor.\n= {a+b+c} cm ¦ ' },
      'g7-omkr-4': { p: { w: '8..12', h: '6..9', x: '3..w-3', y: '2..h-3' }, v: 'x!=w-x && y!=h-y', t: 'Hur stor är omkretsen? Alla hörn är räta.', s: '{2*(w+h)} cm', fig: { typ: 'lform', w: '{w}', h: '{h}', iw: '{x}', ih: '{y}' },
        l: '{w} − {x} = {w-x} ¦ Två sidor saknar mått. Den vågräta räknas ut med de andra vågräta sidorna.\n{h} − {y} = {h-y} ¦ Den lodräta räknas ut med de andra lodräta sidorna.\n{w} + {y} + {w-x} + {h-y} + {x} + {h} = {2*(w+h)} ¦ Gå runt figuren och addera alla sex sidor.\n{2*(w+h)} cm ¦ ' }
    },
    text: [
      { kraver: 'g7-omkr-1', p: { b: '12..30', a: 'b+5..60' }, t: 'En rektangulär hage är {a} m lång och {b} m bred. Hur mycket stängsel behövs för att gå runt hela hagen?', s: '{2*(a+b)} m', l: '2 · {a} + 2 · {b} = {2*a} + {2*b} = {2*(a+b)} m' },
      { kraver: 'g7-omkr-1', p: { b: '40..60', a: '80..110', n: '3..6' }, t: 'En fotbollsplan är {a} m lång och {b} m bred. Hur långt springer du om du springer {n} varv runt planen?', s: '{2*(a+b)*n} m', l: '2 · {a} + 2 · {b} = {2*(a+b)}\n{n} · {2*(a+b)} = {2*(a+b)*n} m' },
      { kraver: 'g7-omkr-2', p: { b: '3..8', a: 'b+1..12' }, t: 'Du har {2*(a+b)} m snöre och lägger ut det till en rektangel som är {a} m lång. Hur bred blir rektangeln?', s: '{b} m', l: '⟦{2*(a+b)}|2⟧ = {a+b}\n{a+b} − {a} = {b} m' },
      { kraver: 'g7-omkr-2', p: { s: '4..25' }, t: 'En kvadratisk tavla har omkretsen {4*s} dm. Hur lång är tavlans sida?', s: '{s} dm', l: '⟦{4*s}|4⟧ = {s} dm' },
      { kraver: 'g7-omkr-3', p: { a: '5..15', b: 'a+1..22' }, v: '2*a>b', t: 'En likbent triangel har två sidor som är {a} cm och en sida som är {b} cm. Hur stor är omkretsen?', s: '{2*a+b} cm', l: '2 · {a} + {b} = {2*a+b} cm' },
      { kraver: 'g7-omkr-4', p: { w: '7..12', h: '6..9', x: '2,3', y: '1,2' }, v: 'x!=y && w!=h', t: 'Ett rum är en rektangel med måtten {w} m och {h} m. I ett hörn byggs en garderob som är {x} m lång och {y} m bred. Förklara varför rummets omkrets är lika stor som förut, och räkna ut den.', s: '{2*(w+h)} m', l: 'Garderobens två nya väggar är lika långa som de två som försvinner.\n2 · {w} + 2 · {h} = {2*(w+h)} m' }
    ]
  },
  'g7-area': {
    gor: 'Lös problemet. Rita gärna en figur.',
    start: { 'g7-area-1': 3, 'g7-area-2': 3, 'g7-area-3': 3, 'g7-area-4': 3, 'g7-area-5': 0, 'g7-area-6': 3 },
    ovning: {
      'g7-area-1': { gor: 'Längden och bredden på en rektangel är givna. Beräkna arean.', mallar: [{ p: { b: '2..9', a: 'b+1..15' }, v: 'a*b!=2*a+2*b', t: '{a} cm och {b} cm', s: '{a*b} cm²', l: '{a} · {b} = {a*b} cm²' }] },
      'g7-area-2': { gor: 'Basen och höjden i en triangel är givna. Beräkna arean.', mallar: [{ p: { b: '3..14', h: '3..14' }, v: 'b*h%2==0 && b!=h', t: 'b = {b} cm, h = {h} cm', s: '{b*h/2} cm²', l: '⟦{b} · {h}|2⟧ = ⟦{b*h}|2⟧ = {b*h/2} cm²' }] },
      'g7-area-3': { gor: 'Basen och höjden i en parallellogram är givna. Beräkna arean.', mallar: [{ p: { b: '4..15', h: '3..9' }, v: 'b!=h', t: 'b = {b} cm, h = {h} cm', s: '{b*h} cm²', l: '{b} · {h} = {b*h} cm²' }] }
    },
    exempel: {
      'g7-area-1': { p: { b: '3..7', a: 'b+1..b+5' }, v: 'a*b!=2*a+2*b', t: 'Hur stor är arean?', s: '{a*b} cm²', fig: { typ: 'rect', w: '{a}', h: '{b}' },
        l: '{a} · {b} ¦ Tänk dig {b} rader med {a} kvadratcentimeter i varje. Arean är längden gånger bredden.\n= {a*b} cm² ¦ Area mäts i kvadrater, så enheten är cm².' },
      'g7-area-2': { p: { b: '6..12', h: '3..8', x: '1..b-1' }, v: 'x!=b/2 && b*h%2==0 && b>h+1', t: 'Hur stor är arean?', s: '{b*h/2} cm²', fig: { typ: 'trih', b: '{b}', h: '{h}', fot: '{x}' },
        l: '⟦{b} · {h}|2⟧ ¦ Triangeln är hälften av en rektangel med samma bas och höjd. Multiplicera basen med höjden och dividera med 2.\n= ⟦{b*h}|2⟧ ¦ Höjden är alltid vinkelrät mot basen.\n= {b*h/2} cm² ¦ ' },
      'g7-area-3': { p: { h: '3..7', s: 'h+1..h+2', b: 's+1..12' }, t: 'Hur stor är arean?', s: '{b*h} cm²', fig: { typ: 'para', b: '{b}', s: '{s}', hojd: '{h}' },
        l: '{b} · {h} ¦ Basen gånger höjden. Klipper man av ena spetsen och flyttar den blir det en rektangel. Den sneda sidan, {s} cm, behövs inte.\n= {b*h} cm² ¦ ' },
      'g7-area-4': { p: { u: '1,2,3', k: '1,2', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' }, t: 'Hur stor är arean?', s: '{a*b/2} cm²', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}', bs: '2' },
        l: '⟦{a} · {b}|2⟧ ¦ Leta efter två sidor som är vinkelräta mot varandra. De är bas och höjd. Sidan på {c} cm behövs inte.\n= ⟦{a*b}|2⟧ ¦ \n= {a*b/2} cm² ¦ ' },
      'g7-area-5': { p: { h: '3..7', s: 'h+1..h+2', b: 's+1..12' }, t: 'Hur stor är arean?', s: '{b*h} cm²', fig: { typ: 'para', b: '{b}', s: '{s}', hojd: '{h}' },
        l: '{b} · {h} ¦ Basen gånger höjden. Den sneda sidan, {s} cm, behövs inte.\n= {b*h} cm² ¦ ' },
      'g7-area-6': { p: { w: '7..12', h: '5..9', x: '3..w-3', y: '2..h-2' }, v: 'h-y!=y', t: 'Hur stor är arean? Alla hörn är räta.', s: '{w*y+x*(h-y)} cm²', fig: { typ: 'lform', w: '{w}', h: '{h}', iw: '{x}', ih: '{y}' },
        l: '{w} · {y} = {w*y} ¦ Dela figuren i två rektanglar. Den nedre är {w} cm lång och {y} cm hög.\n{h} − {y} = {h-y} ¦ Räkna ut hur hög den övre rektangeln är.\n{x} · {h-y} = {x*(h-y)} ¦ Den övre rektangeln är {x} cm lång.\n{w*y} + {x*(h-y)} = {w*y+x*(h-y)} ¦ Addera de två areorna.\n{w*y+x*(h-y)} cm² ¦ ' }
    },
    text: [
      { kraver: 'g7-area-1', p: { b: '3..6', a: 'b+1..9', k: '150,200,250,300' }, t: 'Ett golv är {a} m långt och {b} m brett. Mattan kostar {k} kr per kvadratmeter. Hur mycket kostar det att täcka hela golvet?', s: '{st(a*b*k)} kr', l: '{a} · {b} = {a*b} m²\n{a*b} · {k} = {st(a*b*k)} kr' },
      { kraver: 'g7-area-1', p: { a: '3..12', b: '3..9' }, v: 'a!=b', t: 'En rektangel har arean {a*b} cm². Den ena sidan är {a} cm. Hur lång är den andra?', s: '{b} cm', l: '⟦{a*b}|{a}⟧ = {b} cm' },
      { kraver: 'g7-area-2', p: { b: '4..12', h: '3..10' }, v: 'b*h%2==0 && b!=h', t: 'Ett segel är en triangel med basen {b} m och höjden {h} m. Hur mycket tyg går det åt till seglet?', s: '{b*h/2} m²', l: '⟦{b} · {h}|2⟧ = {b*h/2} m²' },
      { kraver: 'g7-area-3', p: { b: '22..29', h: '5,6' }, t: 'En parkeringsruta har formen av en parallellogram. Basen är {n(b/10)} m och höjden mot basen är {h} m. Hur stor är rutans area?', s: '{n(b*h/10)} m²', l: '{n(b/10)} · {h} = {n(b*h/10)} m²' },
      { kraver: 'g7-area-4', p: { a: '3..12', b: '4..14' }, v: 'a*b%2==0 && a!=b', t: 'En rektangulär macka är {a} cm bred och {b} cm lång. Du delar den från hörn till hörn. Hur stor area har varje del?', s: '{a*b/2} cm²', l: '⟦{a} · {b}|2⟧ = {a*b/2} cm²' },
      { kraver: 'g7-area-6', p: { w: '8..15', h: '6..10', x: '2..4', y: '2..4' }, v: 'x!=y', t: 'En gräsmatta är {w} m lång och {h} m bred. Mitt på den finns en rektangulär damm som är {x} m lång och {y} m bred. Hur stor area har gräset?', s: '{w*h-x*y} m²', l: '{w} · {h} = {w*h}\n{x} · {y} = {x*y}\n{w*h} − {x*y} = {w*h-x*y} m²' }
    ]
  },
  'g7-volym': {
    gor: 'Lös problemet.',
    start: { 'g7-volym-2': 3, 'g7-volym-3': 3, 'g7-volym-4': 3 },
    ovning: {
      'g7-volym-1': { gor: 'Längden, bredden och höjden på ett rätblock är givna. Beräkna volymen.', mallar: [{ p: { a: '3..12', b: '2..9', c: '2..9' }, v: 'a>b', t: '{a} cm, {b} cm, {c} cm', s: '{a*b*c} cm³', l: '{a} · {b} · {c} = {a*b*c} cm³' }] },
      'g7-volym-2': { gor: 'Sidan på en kub är given. Beräkna volymen.', mallar: [{ p: { a: '2..10', e: '|cm|dm|m' }, t: '{a} {e}', s: '{a^3} {e}³', l: '{a} · {a} · {a} = {a^3} {e}³' }] },
      'g7-volym-3': { gor: 'Längden, bredden och höjden på ett rätblock är givna. Beräkna begränsningsytans area.', mallar: [{ p: { a: '3..10', b: '2..9', c: '2..9' }, v: 'a>b && a*b*c!=2*(a*b+a*c+b*c)', t: '{a} cm, {b} cm, {c} cm', s: '{2*(a*b+a*c+b*c)} cm²', l: '{a*b} + {a*c} + {b*c} = {a*b+a*c+b*c}\n2 · {a*b+a*c+b*c} = {2*(a*b+a*c+b*c)} cm²' }] }
    },
    exempel: {
      'g7-volym-1': { p: { d: '2..5', w: 'd+1..8', h: '2..6' }, v: 'h!=w && h!=d', t: 'Hur stor är volymen?', s: '{w*d*h} cm³', fig: { typ: 'box', w: '{w}', d: '{d}', h: '{h}' },
        l: '{w} · {d} = {w*d} ¦ Börja med bottenytan. I ett lager får det plats {w*d} kubikcentimeter.\n{w*d} · {h} = {w*d*h} ¦ Rätblocket är {h} cm högt, så det blir {h} lager.\n{w*d*h} cm³ ¦ Volym mäts i kuber, så enheten är cm³.' },
      'g7-volym-2': { p: { a: '4..9' }, t: 'En kub har sidan {a} cm. Hur stor är volymen?', s: '{a^3} cm³',
        l: '{a} · {a} · {a} ¦ I en kub är längden, bredden och höjden lika.\n= {a^3} cm³ ¦ Förväxla inte med 3 · {a}, som är {3*a}.' },
      'g7-volym-3': { p: { d: '2..5', w: 'd+1..8', h: '2..6' }, v: 'h!=w && h!=d', t: 'Hur stor är begränsningsytans area?', s: '{2*(w*d+w*h+d*h)} cm²', fig: { typ: 'box', w: '{w}', d: '{d}', h: '{h}' },
        l: '{w} · {d} = {w*d} ¦ Botten. Taket är lika stort.\n{w} · {h} = {w*h} ¦ Framsidan. Baksidan är lika stor.\n{d} · {h} = {d*h} ¦ Ena sidan. Den andra sidan är lika stor.\n2 · ({w*d} + {w*h} + {d*h}) = {2*(w*d+w*h+d*h)} ¦ Det finns två av varje, alltså sex ytor.\n{2*(w*d+w*h+d*h)} cm² ¦ ' },
      'g7-volym-4': { p: { d: '2..5', w: 'd+1..8', h: '2..6' }, v: 'h!=w && h!=d', t: 'Hur stor är volymen?', s: '{w*d*h} cm³', fig: { typ: 'box', w: '{w}', d: '{d}', h: '{h}' },
        l: '{w} · {d} · {h} ¦ Läs av de tre måtten. Volymen är längden gånger bredden gånger höjden.\n= {w*d*h} cm³ ¦ Läs frågan noga. Volymen är hur mycket som får plats, begränsningsytan är hur stort skalet är.' }
    },
    text: [
      { kraver: 'g7-volym-1', p: { a: '5..12', b: '3..6', c: '2..5' }, v: 'a>b', t: 'Ett akvarium är {a} dm långt, {b} dm brett och {c} dm högt. Hur många liter vatten får plats? 1 dm³ är 1 liter.', s: '{a*b*c} liter', l: '{a} · {b} · {c} = {a*b*c} dm³\n{a*b*c} dm³ = {a*b*c} liter' },
      { kraver: 'g7-volym-1', p: { a: '3..9', b: '2..6', c: '2..8' }, v: 'a!=b', t: 'Ett rätblock har volymen {a*b*c} cm³. Bottenytan är {a} cm lång och {b} cm bred. Hur högt är rätblocket?', s: '{c} cm', l: '{a} · {b} = {a*b}\n⟦{a*b*c}|{a*b}⟧ = {c} cm' },
      { kraver: 'g7-volym-2', p: { k: '2..5' }, t: 'En kubformad låda har sidan {10*k} cm. Hur många små kuber med sidan 10 cm får plats i lådan?', s: '{k^3} kuber', l: 'Längs varje sida får det plats {k} små kuber.\n{k} · {k} · {k} = {k^3} kuber' },
      { kraver: 'g7-volym-3', p: { a: '20,30,40', b: '10,15,20', c: '5,10' }, v: 'a>b && b>c', t: 'Du ska slå in ett paket som är {a} cm långt, {b} cm brett och {c} cm högt. Hur mycket papper behövs minst?', s: '{2*(a*b+a*c+b*c)} cm²', l: '{a*b} + {a*c} + {b*c} = {a*b+a*c+b*c}\n2 · {a*b+a*c+b*c} = {2*(a*b+a*c+b*c)} cm²' },
      { kraver: 'g7-volym-3', p: { a: '3..9' }, v: 'a!=6', t: 'En tärning är en kub med sidan {a} cm. Hur stor är begränsningsytans area?', s: '{6*a*a} cm²', l: '{a} · {a} = {a*a}\n6 · {a*a} = {6*a*a} cm²' }
    ]
  },
  'g8-comkr': {
    gor: 'Lös problemet. Svara med en decimal.',
    start: { 'g8-comkr-3': 3 },
    exempel: {
      'g8-comkr-1': { p: { d: '5..18' }, t: 'd = {d} cm', s: '{dec(pi*d,1)} cm',
        l: 'π · {d} ¦ Omkretsen är alltid lite mer än tre gånger så lång som diametern. Talet är π, ungefär 3,14.\n≈ {dec(pi*d,1)} cm ¦ Använd π-knappen på miniräknaren och avrunda sist.' },
      'g8-comkr-2': { p: { r: '3..12' }, t: 'r = {r} cm', s: '{dec(2*pi*r,1)} cm',
        l: 'd = 2 · {r} = {2*r} ¦ Börja med att räkna ut diametern. Den är två radier.\nπ · {2*r} ¦ Omkretsen är π gånger diametern.\n≈ {dec(2*pi*r,1)} cm ¦ ' },
      'g8-comkr-3': { p: { r: '3..12' }, t: 'Hur stor är cirkelns omkrets?', s: '{dec(2*pi*r,1)} cm', fig: { typ: 'circ', r: '{r}', lr: '{r} cm' },
        l: 'd = 2 · {r} = {2*r} ¦ Titta efter om det är radien eller diametern som är utsatt. Här är det radien.\nπ · {2*r} ¦ \n≈ {dec(2*pi*r,1)} cm ¦ ' }
    },
    text: [
      { kraver: 'g8-comkr-1', p: { d: '60,65,66,70,71' }, t: 'Ett cykelhjul har diametern {d} cm. Hur långt rullar cykeln när hjulet snurrar ett varv?', s: '{dec(pi*d,1)} cm', l: 'π · {d} ≈ {dec(pi*d,1)} cm' },
      { kraver: 'g8-comkr-1', p: { d: '3..9' }, t: 'En rund studsmatta har diametern {d} m. Hur långt nät behövs för att gå runt hela mattan?', s: '{dec(pi*d,1)} m', l: 'π · {d} ≈ {dec(pi*d,1)} m' },
      { kraver: 'g8-comkr-2', p: { r: '4..15' }, t: 'En häst går i en cirkel med radien {r} m. Hur långt går hästen på ett varv?', s: '{dec(2*pi*r,1)} m', l: 'd = 2 · {r} = {2*r}\nπ · {2*r} ≈ {dec(2*pi*r,1)} m' },
      { kraver: 'g8-comkr-2', p: { O: '20..95' }, v: 'O%5!=0', t: 'En stam på ett träd har omkretsen {O} cm. Hur stor är stammens diameter?', s: '{dec(O/pi,1)} cm', l: 'π · d = {O}\nd = ⟦{O}|π⟧ ≈ {dec(O/pi,1)} cm' }
    ]
  },
  'g8-cirkel': {
    gor: 'Lös problemet. Svara med en decimal.',
    start: { 'g8-cirkel-3': 3 },
    exempel: {
      'g8-cirkel-1': { p: { r: '3..12' }, t: 'r = {r} cm', s: '{dec(pi*r*r,1)} cm²',
        l: 'π · {r}² ¦ Arean är π gånger radien i kvadrat.\n= π · {r*r} ¦ Räkna ut potensen först. {r}² betyder {r} · {r}.\n≈ {dec(pi*r*r,1)} cm² ¦ Använd π-knappen och avrunda sist.' },
      'g8-cirkel-2': { p: { r: '3..10' }, t: 'd = {2*r} cm', s: '{dec(pi*r*r,1)} cm²',
        l: 'r = ⟦{2*r}|2⟧ = {r} ¦ Börja med att räkna ut radien. Den är halva diametern.\nπ · {r}² = π · {r*r} ¦ Arean är π gånger radien i kvadrat.\n≈ {dec(pi*r*r,1)} cm² ¦ ' },
      'g8-cirkel-3': { p: { r: '3..10' }, t: 'Hur stor är cirkelns area?', s: '{dec(pi*r*r,1)} cm²', fig: { typ: 'circ', r: '{r}', lr: '{2*r} cm', mt: '2' },
        l: 'r = ⟦{2*r}|2⟧ = {r} ¦ Titta efter om det är radien eller diametern som är utsatt. Här är det diametern.\nπ · {r}² = π · {r*r} ¦ \n≈ {dec(pi*r*r,1)} cm² ¦ ' }
    },
    text: [
      { kraver: 'g8-cirkel-1', p: { r: '3..12' }, t: 'En vattenspridare når {r} m åt alla håll. Hur stor area vattnar den?', s: '{dec(pi*r*r,1)} m²', l: 'π · {r}² ≈ {dec(pi*r*r,1)} m²' },
      { kraver: 'g8-cirkel-2', p: { d: '24,26,28,30,32,36' }, t: 'En pizza har diametern {d} cm. Hur stor area har pizzan?', s: '{dec(pi*d*d/4,1)} cm²', l: 'r = ⟦{d}|2⟧ = {d/2}\nπ · {d/2}² ≈ {dec(pi*d*d/4,1)} cm²' },
      { kraver: 'g8-cirkel-2', p: { d: '10..20' }, v: 'd%2==0', t: 'Ur en kvadratisk plåt med sidan {d} cm stansas en så stor cirkel som möjligt. Hur stor area har plåten som blir över?', s: '{dec(d*d-pi*d*d/4,1)} cm²', l: 'Kvadraten: {d} · {d} = {d*d}\nCirkeln: π · {d/2}² ≈ {dec(pi*d*d/4,3)}\n{d*d} − {dec(pi*d*d/4,3)} ≈ {dec(d*d-pi*d*d/4,1)} cm²' },
      { kraver: 'g8-cirkel-1', p: { r: '3..6', b: '1..2' }, t: 'En rund damm har radien {r} m. Runt dammen ligger en {b} m bred gång. Hur stor area har gången?', s: '{dec(pi*((r+b)^2-r*r),1)} m²', l: 'Med gången är radien {r+b} m.\nπ · {r+b}² − π · {r}² ≈ {dec(pi*((r+b)^2-r*r),1)} m²' }
    ]
  },
  'g8-sektor': {
    gor: 'Lös problemet. Svara med en decimal.',
    start: { 'g8-sektor-3': 3 },
    ovning: {
      'g8-sektor-1': { gor: 'Radien och medelpunktsvinkeln är givna. Beräkna cirkelbågens längd. Svara med en decimal.', mallar: [{ p: { r: '3..12', v: '30,45,60,90,120,150' }, t: 'r = {r} cm, v = {v}°', s: '{dec(v/360*2*pi*r,1)} cm', l: '⟦{v}|360⟧ · π · {2*r} ≈ {dec(v/360*2*pi*r,1)} cm' }] },
      'g8-sektor-2': { gor: 'Radien och medelpunktsvinkeln är givna. Beräkna cirkelsektorns area. Svara med en decimal.', mallar: [{ p: { r: '3..12', v: '30,45,60,90,120,150' }, t: 'r = {r} cm, v = {v}°', s: '{dec(v/360*pi*r*r,1)} cm²', l: '⟦{v}|360⟧ · π · {r}² ≈ {dec(v/360*pi*r*r,1)} cm²' }] }
    },
    exempel: {
      'g8-sektor-1': { p: { r: '3..12', v: '45,60,120' }, t: 'Hur lång är cirkelsektorns båge?', s: '{dec(v/360*2*pi*r,1)} cm', fig: { typ: 'circ', r: '{r}', lr: '{r} cm', ra: '0', sc: '1', s1: '0', s2: '{v}', lv: '{v}°', bg: '1' },
        l: '⟦{v}|360⟧ ¦ Ett helt varv är 360°. Sektorn är så här stor del av hela cirkeln.\n⟦{v}|360⟧ · π · {2*r} ¦ Bågen är samma del av omkretsen. Diametern är 2 · {r} = {2*r} cm.\n≈ {dec(v/360*2*pi*r,1)} cm ¦ ' },
      'g8-sektor-2': { p: { r: '3..12', v: '45,60,120' }, t: 'Hur stor är cirkelsektorns area?', s: '{dec(v/360*pi*r*r,1)} cm²', fig: { typ: 'circ', r: '{r}', lr: '{r} cm', ra: '0', sc: '1', s1: '0', s2: '{v}', lv: '{v}°' },
        l: '⟦{v}|360⟧ ¦ Ett helt varv är 360°. Sektorn är så här stor del av hela cirkeln.\n⟦{v}|360⟧ · π · {r}² ¦ Arean är samma del av hela cirkelns area.\n≈ {dec(v/360*pi*r*r,1)} cm² ¦ ' },
      'g8-sektor-3': { p: { r: '3..12', v: '45,60,120' }, t: 'Hur stor är cirkelsektorns area?', s: '{dec(v/360*pi*r*r,1)} cm²', fig: { typ: 'circ', r: '{r}', lr: '{r} cm', ra: '0', sc: '1', s1: '0', s2: '{v}', lv: '{v}°' },
        l: '⟦{v}|360⟧ · π · {r}² ¦ Läs frågan noga. Gäller den arean eller bågen? Här är det arean, så använd radien i kvadrat.\n≈ {dec(v/360*pi*r*r,1)} cm² ¦ ' }
    },
    text: [
      { kraver: 'g8-sektor-2', p: { d: '24,28,30,32', n: '4,6,8' }, t: 'En rund pizza med diametern {d} cm delas i {n} lika stora bitar. Hur stor area har en bit?', s: '{dec(pi*d*d/4/n,1)} cm²', l: '⟦{360/n}|360⟧ · π · {d/2}² ≈ {dec(pi*d*d/4/n,1)} cm²' },
      { kraver: 'g8-sektor-2', p: { r: '30..45', v: '100,110,120' }, t: 'En vindrutetorkare är {r} cm lång och sveper över {v}°. Hur stor area torkar den?', s: '{dec(v/360*pi*r*r,1)} cm²', l: '⟦{v}|360⟧ · π · {r}² ≈ {dec(v/360*pi*r*r,1)} cm²' },
      { kraver: 'g8-sektor-1', p: { r: '2..4', v: '40,50,60,70,80' }, t: 'En gunga hänger i {r} m långa rep. Den svänger {v}° från ena sidan till den andra. Hur långt rör sig gungan?', s: '{dec(v/360*2*pi*r,1)} m', l: '⟦{v}|360⟧ · π · {2*r} ≈ {dec(v/360*2*pi*r,1)} m' },
      { kraver: 'g8-sektor-1', p: { r: '8..15', m: '10,15,20,25,40' }, t: 'Minutvisaren på en klocka är {r} cm lång. Hur långt rör sig spetsen på {m} minuter?', s: '{dec(m/60*2*pi*r,1)} cm', l: 'På {m} minuter vrider sig visaren {6*m}°.\n⟦{6*m}|360⟧ · π · {2*r} ≈ {dec(m/60*2*pi*r,1)} cm' }
    ]
  },
  'g8-volym': {
    gor: 'Lös problemet. Svara med en decimal om svaret inte är ett heltal.',
    start: { 'g8-volym-1': 3, 'g8-volym-2': 3, 'g8-volym-3': 3, 'g8-volym-4': 3, 'g8-volym-5': 0 },
    ovning: {
      'g8-volym-1': { gor: 'Radien och höjden på en cylinder är givna. Beräkna volymen. Svara med en decimal.', mallar: [{ p: { r: '2..9', h: '3..15' }, v: 'r!=h', t: 'r = {r} cm, h = {h} cm', s: '{dec(pi*r*r*h,1)} cm³', l: 'π · {r}² · {h} ≈ {dec(pi*r*r*h,1)} cm³' }] },
      'g8-volym-2': { gor: 'Basytans sidor och höjden på en pyramid är givna. Beräkna volymen.', mallar: [{ p: { a: '3..12', b: '3..12', h: '3..15' }, v: 'a*b*h%3==0', t: '{a} cm och {b} cm, h = {h} cm', s: '{a*b*h/3} cm³', l: '⟦{a} · {b} · {h}|3⟧ = {a*b*h/3} cm³' }] },
      'g8-volym-3': { gor: 'Radien och höjden på en kon är givna. Beräkna volymen. Svara med en decimal.', mallar: [{ p: { r: '2..9', h: '3..15' }, v: 'r!=h', t: 'r = {r} cm, h = {h} cm', s: '{dec(pi*r*r*h/3,1)} cm³', l: '⟦π · {r}² · {h}|3⟧ ≈ {dec(pi*r*r*h/3,1)} cm³' }] },
      'g8-volym-4': { gor: 'Radien på ett klot är given. Beräkna volymen. Svara med en decimal.', mallar: [{ p: { r: '2..12' }, t: 'r = {r} cm', s: '{dec(4*pi*r^3/3,1)} cm³', l: '⟦4 · π · {r}³|3⟧ ≈ {dec(4*pi*r^3/3,1)} cm³' }] }
    },
    exempel: {
      'g8-volym-1': { p: { r: '3..7', h: '4..12' }, v: 'h<=2*r && r!=h', t: 'Hur stor är cylinderns volym?', s: '{dec(pi*r*r*h,1)} cm³', fig: { typ: 'cyl', r: '{r}', h: '{h}', rad: '1' },
        l: 'π · {r}² ¦ Börja med bottenytan. Den är en cirkel med radien {r} cm.\nπ · {r}² · {h} ¦ Volymen är bottenytan gånger höjden.\n≈ {dec(pi*r*r*h,1)} cm³ ¦ Avrunda först när allt är uträknat.' },
      'g8-volym-2': { p: { w: '4..9', d: '3..6', h: '5..10' }, v: 'w*d*h%3==0 && w!=d', t: 'Hur stor är pyramidens volym?', s: '{w*d*h/3} cm³', fig: { typ: 'pyr', w: '{w}', d: '{d}', h: '{h}', hm: '2' },
        l: '{w} · {d} = {w*d} ¦ Börja med basytan. Den är en rektangel.\n⟦{w*d} · {h}|3⟧ ¦ En pyramid rymmer en tredjedel av ett rätblock med samma basyta och höjd.\n= {w*d*h/3} cm³ ¦ ' },
      'g8-volym-3': { p: { r: '3..8', h: '4..12' }, v: '2*h<=3*r && r!=h', t: 'Hur stor är konens volym?', s: '{dec(pi*r*r*h/3,1)} cm³', fig: { typ: 'cone', r: '{r}', h: '{h}', rad: '1', hm: '2' },
        l: 'π · {r}² ¦ Börja med bottenytan. Den är en cirkel med radien {r} cm.\n⟦π · {r}² · {h}|3⟧ ¦ En kon rymmer en tredjedel av en cylinder med samma bottenyta och höjd.\n≈ {dec(pi*r*r*h/3,1)} cm³ ¦ ' },
      'g8-volym-4': { p: { r: '3..11' }, t: 'Ett klot har radien {r} cm. Hur stor är volymen?', s: '{dec(4*pi*r^3/3,1)} cm³',
        l: '⟦4 · π · {r}³|3⟧ ¦ Sätt in radien i formeln. {r}³ betyder {r} · {r} · {r}, alltså {r^3}.\n≈ {dec(4*pi*r^3/3,1)} cm³ ¦ ' },
      'g8-volym-5': { p: { r: '3..7', h: '4..12' }, v: 'h<=2*r && r!=h', t: 'Hur stor är cylinderns volym?', s: '{dec(pi*r*r*h,1)} cm³', fig: { typ: 'cyl', r: '{r}', h: '{h}', rad: '1' },
        l: 'π · {r}² · {h} ¦ Volymen är bottenytan gånger höjden. Spetsiga kroppar, som kon och pyramid, divideras dessutom med 3.\n≈ {dec(pi*r*r*h,1)} cm³ ¦ ' }
    },
    text: [
      { kraver: 'g8-volym-1', p: { r: '3..5', h: '10..15' }, t: 'En konservburk är en cylinder med radien {r} cm och höjden {h} cm. Hur stor är burkens volym?', s: '{dec(pi*r*r*h,1)} cm³', l: 'π · {r}² · {h} ≈ {dec(pi*r*r*h,1)} cm³' },
      { kraver: 'g8-volym-1', p: { d: '4,6,8', h: '1..2' }, t: 'En rund pool har diametern {d} m och är {h} m djup. Hur många kubikmeter vatten rymmer den?', s: '{dec(pi*d*d/4*h,1)} m³', l: 'r = ⟦{d}|2⟧ = {d/2}\nπ · {d/2}² · {h} ≈ {dec(pi*d*d/4*h,1)} m³' },
      { kraver: 'g8-volym-2', p: { a: '20..40', h: '12..30' }, v: 'a*a*h%3==0', t: 'Ett tält har formen av en pyramid. Botten är en kvadrat med sidan {n(a/10)} m och höjden är {n(h/10)} m. Hur stor är tältets volym? Avrunda till en decimal.', s: '{dec(a*a*h/3000,1)} m³', l: '⟦{n(a/10)} · {n(a/10)} · {n(h/10)}|3⟧ ≈ {dec(a*a*h/3000,1)} m³' },
      { kraver: 'g8-volym-3', p: { r: '3..5', h: '9..14' }, t: 'En glasstrut är en kon med radien {r} cm och höjden {h} cm. Hur mycket glass ryms i struten om den fylls till kanten?', s: '{dec(pi*r*r*h/3,1)} cm³', l: '⟦π · {r}² · {h}|3⟧ ≈ {dec(pi*r*r*h/3,1)} cm³' },
      { kraver: 'g8-volym-4', p: { d: '20,22,24' }, t: 'En boll har diametern {d} cm. Hur stor är bollens volym?', s: '{dec(4*pi*(d/2)^3/3,1)} cm³', l: 'r = ⟦{d}|2⟧ = {d/2}\n⟦4 · π · {d/2}³|3⟧ ≈ {dec(4*pi*(d/2)^3/3,1)} cm³' }
    ]
  },
  'g8-enhet': {
    gor: 'Lös problemet.',
    exempel: {
      'g8-enhet-1': { p: { a: '12..98' }, v: 'a%10!=0', t: '{n(a/10)} m = ▢ cm', s: '{a*10}',
        l: '1 m = 100 cm ¦ Börja med hur många cm det går på 1 m.\n{n(a/10)} · 100 = {a*10} ¦ En centimeter är mindre än en meter, så det blir fler. Multiplicera.' },
      'g8-enhet-2': { p: { a: '3..60' }, v: 'a!=10', t: '{a} dm² = ▢ cm²', s: '{a*100}',
        l: '1 dm² = 10 cm · 10 cm = 100 cm² ¦ Tänk dig en kvadrat med sidan 1 dm. Sidan är 10 cm, så arean är inte 10 utan 100 cm².\n{a} · 100 = {a*100} ¦ Det blir fler när enheten är mindre. Multiplicera.' },
      'g8-enhet-3': { p: { a: '3..60' }, v: 'a!=10', t: '{a} dm³ = ▢ cm³', s: '{st(a*1000)}',
        l: '1 dm³ = 10 cm · 10 cm · 10 cm = 1000 cm³ ¦ Tänk dig en kub med sidan 1 dm, alltså 10 cm. Den rymmer 1 liter.\n{a} · 1000 = {st(a*1000)} ¦ Det blir fler när enheten är mindre. Multiplicera.' }
    },
    text: [
      { kraver: 'g8-enhet-1', p: { a: '15..45', n: '6..12' }, v: 'a*n%10!=0', t: 'Du klipper {n} band som är {a} cm vardera. Hur många meter band behövs?', s: '{n(a*n/100)} m', l: '{n} · {a} = {a*n} cm\n⟦{a*n}|100⟧ = {n(a*n/100)} m' },
      { kraver: 'g8-enhet-2', p: { a: '2..6', b: '2..9' }, t: 'En bordsskiva är {a*10} cm bred och {b*10+50} cm lång. Hur många kvadratdecimeter är arean?', s: '{a*(b+5)} dm²', l: '{a*10} cm = {a} dm och {b*10+50} cm = {b+5} dm\n{a} · {b+5} = {a*(b+5)} dm²' },
      { kraver: 'g8-enhet-3', p: { a: '40,50,60,70,80', b: '20,30', c: '20,30,40' }, t: 'Ett akvarium är {a} cm långt, {b} cm brett och {c} cm högt. Hur många liter rymmer det?', s: '{a*b*c/1000} liter', l: '{a/10} · {b/10} · {c/10} = {a*b*c/1000} dm³\n1 dm³ = 1 liter, alltså {a*b*c/1000} liter' },
      { kraver: 'g8-enhet-3', p: { n: '4..8', V: '250,300,330,500' }, t: 'Hur många glas som rymmer {V} cm³ kan du fylla ur en dunk med {n(n*V/1000)} liter saft?', s: '{n} glas', l: '{n(n*V/1000)} liter = {n*V} cm³\n⟦{n*V}|{V}⟧ = {n} glas' }
    ]
  },
  'g9-pyth': {
    gor: 'Lös problemet. Rita gärna en figur.',
    start: { 'g9-pyth-3': 3 },
    ovning: {
      'g9-pyth-1': { gor: 'De två kateterna i en rätvinklig triangel är givna. Beräkna hypotenusan.', mallar: [{ p: { u: '1,2,3,4', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,if(u==3,8,7)))', b: '=k*if(u==1,4,if(u==2,12,if(u==3,15,24)))', c: '=k*if(u==1,5,if(u==2,13,if(u==3,17,25)))' }, t: '{a} cm och {b} cm', s: '{c} cm', l: 'x² = {a}² + {b}² = {st(c*c)}\nx = √{st(c*c)} = {c} cm' }] },
      'g9-pyth-2': { gor: 'Hypotenusan c och kateten a i en rätvinklig triangel är givna. Beräkna den andra kateten.', mallar: [{ p: { u: '1,2,3,4', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,if(u==3,8,7)))', b: '=k*if(u==1,4,if(u==2,12,if(u==3,15,24)))', c: '=k*if(u==1,5,if(u==2,13,if(u==3,17,25)))' }, t: 'c = {c} cm, a = {a} cm', s: '{b} cm', l: 'x² = {c}² − {a}² = {b*b}\nx = √{b*b} = {b} cm' }] }
    },
    exempel: {
      'g9-pyth-1': { p: { u: '1,2,3', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' }, t: 'Hur lång är sidan x?', s: 'x = {c}', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}', lc: 'x', bs: '2' },
        l: '{a}² + {b}² = x² ¦ Börja med att hitta hypotenusan. Den står mitt emot den räta vinkeln. Kateterna i kvadrat är tillsammans lika mycket som hypotenusan i kvadrat.\n{a*a} + {b*b} = x² ¦ \n{c*c} = x² ¦ Leta efter talet som gånger sig självt blir {c*c}.\nx = √{c*c} ¦ \nx = {c} ¦ Sidan är {c} cm. Hypotenusan ska alltid vara längst.' },
      'g9-pyth-2': { p: { u: '1,2,3', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' }, t: 'Hur lång är sidan x?', s: 'x = {a}', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}', la: 'x', bs: '2' },
        l: 'x² + {b}² = {c}² ¦ Hypotenusan är {c} cm, så här är x en katet.\nx² + {b*b} = {c*c} ¦ \nx² = {a*a} ¦ Ta bort {b*b}: subtrahera {b*b} från båda leden.\nx = √{a*a} ¦ \nx = {a} ¦ Sidan är {a} cm. En katet ska vara kortare än hypotenusan.' },
      'g9-pyth-3': { p: { u: '1,2,3', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' }, t: 'Hur lång är sidan x?', s: 'x = {a}', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}', la: 'x', bs: '2' },
        l: 'x² + {b}² = {c}² ¦ Avgör först om x är en katet eller hypotenusan. Hypotenusan står mitt emot den räta vinkeln. Här är x en katet.\nx² = {c*c} − {b*b} ¦ \nx² = {a*a} ¦ \nx = {a} ¦ Sidan är {a} cm.' }
    },
    text: [
      { kraver: 'g9-pyth-1', p: { u: '1,2,3', k: '10,20', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' }, t: 'En rektangulär park är {b} m lång och {a} m bred. Hur långt är det att gå rakt över parken från hörn till hörn?', s: '{c} m', l: 'x² = {a}² + {b}² = {st(c*c)}\nx = √{st(c*c)} = {c} m' },
      { kraver: 'g9-pyth-1', p: { u: '1,2,3', k: '2,3', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' }, t: 'Du cyklar {a} km rakt norrut och sedan {b} km rakt österut. Hur långt är det fågelvägen tillbaka till start?', s: '{c} km', l: 'x² = {a}² + {b}² = {st(c*c)}\nx = √{st(c*c)} = {c} km' },
      { kraver: 'g9-pyth-2', p: { u: '1,2,3', k: '1,2', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' }, t: 'En {c} m lång stege står mot en vägg. Stegens nedre ände är {a} m från väggen. Hur högt upp på väggen når stegen?', s: '{b} m', l: 'x² = {c}² − {a}² = {b*b}\nx = √{b*b} = {b} m' },
      { kraver: 'g9-pyth-2', p: { u: '1,2,3', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' }, t: 'En likbent triangel har två sidor som är {c} cm. Basen är {2*a} cm. Hur hög är triangeln?', s: '{b} cm', l: 'Höjden delar basen i två delar som är {a} cm.\nx² = {c}² − {a}² = {b*b}\nx = √{b*b} = {b} cm' }
    ]
  },
  'g9-skala': {
    gor: 'Lös problemet.',
    ovning: {
      'g9-skala-1': { gor: 'Beräkna avståndet i verkligheten eller på kartan.', mallar: [
        { p: { a: '2..12', S: '10000,20000,50000' }, t: 'Skala 1:{st(S)}, kartan {a} cm', s: '{n(a*S/100000)} km', l: '{a} · {st(S)} = {st(a*S)} cm\n{st(a*S)} cm = {n(a*S/100000)} km' },
        { p: { a: '2..12', S: '10000,20000,50000' }, t: 'Skala 1:{st(S)}, verkligheten {n(a*S/100000)} km', s: '{a} cm', l: '{n(a*S/100000)} km = {st(a*S)} cm\n⟦{st(a*S)}|{st(S)}⟧ = {a} cm' }] },
      'g9-skala-2': { gor: 'En figur förstoras. Arean och längdskalan är givna. Beräkna den nya arean.', mallar: [{ p: { A: '2..20', k: '2,3,4,5,10' }, t: '{A} cm², skala {k}:1', s: '{st(A*k*k)} cm²', l: '{k}² = {k*k}\n{k*k} · {A} = {st(A*k*k)} cm²' }] },
      'g9-skala-3': { gor: 'En kropp förstoras. Volymen och längdskalan är givna. Beräkna den nya volymen.', mallar: [{ p: { V: '2..20', k: '2,3,4,5,10' }, t: '{V} cm³, skala {k}:1', s: '{st(V*k*k*k)} cm³', l: '{k}³ = {k*k*k}\n{k*k*k} · {V} = {st(V*k*k*k)} cm³' }] }
    },
    exempel: {
      'g9-skala-1': { p: { a: '3..12', S: '20000,50000' }, t: 'En karta har skalan 1:{st(S)}. Avståndet på kartan är {a} cm. Hur långt är det i verkligheten?', s: '{n(a*S/100000)} km',
        l: '{a} · {st(S)} = {st(a*S)} ¦ Skalan betyder att 1 cm på kartan är {st(S)} cm i verkligheten.\n{st(a*S)} cm = {st(a*S/100)} m ¦ Det går 100 cm på 1 m, så dividera med 100.\n{st(a*S/100)} m = {n(a*S/100000)} km ¦ Det går 1000 m på 1 km, så dividera med 1000.' },
      'g9-skala-2': { p: { A: '3..20', k: '3,4,5' }, v: 'A!=k', t: 'En figur med arean {A} cm² förstoras i skala {k}:1. Hur stor blir arean?', s: '{A*k*k} cm²',
        l: '{k}² = {k*k} ¦ Figuren blir {k} gånger så lång och {k} gånger så bred. Areaskalan är därför {k} · {k}.\n{k*k} · {A} = {A*k*k} ¦ Arean blir {k*k} gånger så stor.\n{A*k*k} cm² ¦ ' },
      'g9-skala-3': { p: { V: '4..20', k: '2,3,4' }, v: 'V!=k', t: 'En kropp med volymen {V} cm³ förstoras i skala {k}:1. Hur stor blir volymen?', s: '{st(V*k^3)} cm³',
        l: '{k}³ = {k^3} ¦ Kroppen blir {k} gånger så lång, {k} gånger så bred och {k} gånger så hög. Volymskalan är därför {k} · {k} · {k}.\n{k^3} · {V} = {st(V*k^3)} ¦ Volymen blir {k^3} gånger så stor.\n{st(V*k^3)} cm³ ¦ ' }
    },
    text: [
      { kraver: 'g9-skala-1', p: { a: '12..45', S: '20,50,100' }, t: 'En modellbil är {n(a/10)} cm lång och byggd i skala 1:{S}. Hur lång är bilen i verkligheten? Svara i meter.', s: '{n(a*S/1000)} m', l: '{n(a/10)} · {S} = {n(a*S/10)} cm\n{n(a*S/10)} cm = {n(a*S/1000)} m' },
      { kraver: 'g9-skala-1', p: { a: '4..12', S: '50,100' }, v: 'a*S/100>=3', t: 'Ett rum är {n(a*S/100)} m långt. Hur långt blir rummet på en ritning i skala 1:{S}?', s: '{a} cm', l: '{n(a*S/100)} m = {a*S} cm\n⟦{a*S}|{S}⟧ = {a} cm' },
      { kraver: 'g9-skala-2', p: { k: '2,3', P: '40,50,60,80' }, t: 'En kvadratisk affisch kostar {P} kr att trycka. En kopia som är {k} gånger så lång och {k} gånger så bred görs av samma papper. Vad kostar den om priset följer arean?', s: '{P*k*k} kr', l: '{k}² = {k*k}\n{k*k} · {P} = {P*k*k} kr' },
      { kraver: 'g9-skala-2', p: { A: '3..12', S: '100,200' }, t: 'På en ritning i skala 1:{S} är golvets area {A} cm². Hur stor är golvets area i verkligheten? Svara i kvadratmeter.', s: '{n(A*S*S/10000)} m²', l: '{S}² = {st(S*S)}\n{A} · {st(S*S)} = {st(A*S*S)} cm²\n{st(A*S*S)} cm² = {n(A*S*S/10000)} m²' },
      { kraver: 'g9-skala-3', p: { k: '2,3', V: '2..9' }, t: 'En flaska rymmer {V} dl. En större flaska har samma form men är {k} gånger så hög. Hur mycket rymmer den?', s: '{V*k^3} dl', l: '{k}³ = {k^3}\n{k^3} · {V} = {V*k^3} dl' }
    ]
  },
  'g9-likf': {
    gor: 'Lös problemet. Rita gärna en figur.',
    ovning: {
      'g9-likf-1': { gor: 'En triangel förstoras eller förminskas till en likformig triangel. Beräkna sidan x.', mallar: [
        { p: { a: '2..8', b: '3..12', h: '3,4,5,6' }, v: 'a!=b && a*h%2==0 && b*h%2==0', t: '{a} cm blir {a*h/2} cm, {b} cm blir x', s: '{b*h/2} cm', l: '⟦{a*h/2}|{a}⟧ = {n(h/2)}\nx = {n(h/2)} · {b} = {b*h/2} cm' },
        { p: { a: '2..8', b: '3..12', h: '2,3,4' }, v: 'a!=b', t: '{a*h} cm blir {a} cm, {b*h} cm blir x', s: '{b} cm', l: '⟦{a*h}|{a}⟧ = {h}\nx = ⟦{b*h}|{h}⟧ = {b} cm' }] }
    },
    exempel: {
      'g9-likf-1': { p: { a: '2..8', b: '3..12', h: '3,4,5,6' }, v: 'a!=b && a*h%2==0 && b*h%2==0', t: 'Två trianglar är likformiga. Den lilla har sidorna {a} cm och {b} cm. I den stora är sidan som motsvarar {a} cm lika med {a*h/2} cm. Hur lång är sidan som motsvarar {b} cm?', s: '{b*h/2} cm',
        l: '⟦{a*h/2}|{a}⟧ = {n(h/2)} ¦ Börja med ett par sidor där du vet båda längderna. Den stora triangeln är {n(h/2)} gånger så stor.\n{n(h/2)} · {b} = {b*h/2} ¦ I likformiga figurer växer alla sidor lika många gånger.\n{b*h/2} cm ¦ ' }
    },
    text: [
      { kraver: 'g9-likf-1', p: { p: '1,2', s: '2,3,4', k: '4..12' }, t: 'En {p} m hög stolpe kastar en {s} m lång skugga. Samtidigt kastar ett träd en {s*k} m lång skugga. Hur högt är trädet?', s: '{p*k} m', l: '⟦{s*k}|{s}⟧ = {k}\n{k} · {p} = {p*k} m' },
      { kraver: 'g9-likf-1', p: { b: '10,12,15', h: '15,18,20', k: '2..5' }, v: 'h>b', t: 'Ett foto är {b} cm brett och {h} cm högt. Det förstoras så att bredden blir {b*k} cm. Hur hög blir bilden?', s: '{h*k} cm', l: '⟦{b*k}|{b}⟧ = {k}\n{k} · {h} = {h*k} cm' },
      { kraver: 'g9-likf-1', p: { a: '2..5', b: '6..9', h: '3,5' }, v: 'a*h%2==0 && b*h%2==0', t: 'Två rektanglar är likformiga. Den lilla är {a} cm bred och {b} cm lång. Den stora är {b*h/2} cm lång. Hur bred är den?', s: '{a*h/2} cm', l: '⟦{b*h/2}|{b}⟧ = {n(h/2)}\n{n(h/2)} · {a} = {a*h/2} cm' },
      { kraver: 'g9-likf-1', p: { a: '3..6', b: '7..10', c: '11..14' }, v: 'a+b>c', t: 'En triangel har sidorna {a} cm, {b} cm och {c} cm. En annan triangel har sidorna {2*a} cm, {2*b} cm och {2*c+1} cm. Är trianglarna likformiga? Motivera.', s: 'Nej', l: '⟦{2*a}|{a}⟧ = 2 och ⟦{2*b}|{b}⟧ = 2\n2 · {c} = {2*c}, men sidan är {2*c+1} cm.' }
    ]
  }
});
