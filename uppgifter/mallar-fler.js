if (typeof require !== 'undefined' && typeof Algebra === 'undefined') globalThis.Algebra = require('./mallar.js');
/* Fler mål: tal, procent, geometri, samband, statistik och sannolikhet för åk 7 till 9.
   Målen följer kunskapsmålen på matematiksidan. Hur en mall skrivs står överst i motor.js.
   Delmål med figur ligger i mallar-figur.js. */
const Mallar = (() => {
  const { lista, mal } = Algebra;
  const BERAKNA = 'Beräkna.', SAKNAS = 'Vilket tal saknas?', LOS = 'Lös problemet.', KVAR = 'Svarar med det som är kvar', DEC = 'Svara med en decimal.';

  const fler = [
    /* ==================== ÅK 7 ==================== */
    mal('t7-pos', '7', 'Tal', 'Positionssystemet', 'Svara med ett tal.', [
      ['Siffrans värde', [
        { p: { a: '1..9', b: '1..9', c: '1..9', d: '1..9' }, v: 'b!=a && b!=c && b!=d', t: 'Vilket värde har siffran {b} i talet {st(a*1000+b*100+c*10+d)}?', s: '{b*100}', f: [['{b*10}', 'Tar positionen till höger'], ['{b}', 'Svarar med siffran, inte värdet'], ['{b*1000}', 'Tar positionen till vänster']] },
        { p: { a: '1..9', b: '1..9', c: '1..9' }, v: 'c!=a && c!=b', t: 'Vilket värde har siffran {c} i talet {n(a+b/10+c/100)}?', s: '{n(c/100)}', f: [['{n(c/10)}', 'Blandar ihop tiondelar och hundradelar'], ['{c*100}', 'Blandar ihop hundradelar och hundratal'], ['{c}', 'Svarar med siffran, inte värdet']] }]],
      ['Skriv talet med siffror', [
        { p: { a: '2..9', b: '2..9', c: '2..9' }, t: '{a} tusental, {b} tiotal och {c} ental', s: '{a*1000+b*10+c}', f: [['{a*100+b*10+c}', 'Glömmer nollan på hundratalens plats'], ['{a*1000+b*100+c}', 'Skriver tiotalen på hundratalens plats']] },
        { p: { a: '2..9', b: '2..9' }, t: '{a} ental och {b} hundradelar', s: '{dec(a+b/100,2)}', f: [['{dec(a+b/10,1)}', 'Glömmer nollan på tiondelarnas plats'], ['{b*100+a}', 'Blandar ihop hundradelar och hundratal']] }]]]),

    mal('t7-tio', '7', 'Tal', 'Multiplicera och dividera med 10, 100 och 1 000', BERAKNA, [
      ['Multiplikation', [
        { p: { a: '11..999', d: '10,100', k: '10,100,1000' }, v: 'a%10!=0', t: '{n(a/d)} · {st(k)}', s: '{st(a*k/d)}', f: [['{st(a*k/d/10)}', 'Flyttar ett steg för lite'], ['{st(a*k/d*10)}', 'Flyttar ett steg för mycket'], ['{n(a/d/k)}', 'Flyttar åt fel håll']] }]],
      ['Division', [
        { p: { a: '11..999', k: '10,100,1000' }, v: 'a%10!=0', t: '⟦{a}|{st(k)}⟧', s: '{n(a/k)}', f: [['{n(a/k*10)}', 'Flyttar ett steg för lite'], ['{n(a/k/10)}', 'Flyttar ett steg för mycket'], ['{st(a*k)}', 'Flyttar åt fel håll']] },
        { p: { a: '11..99', k: '10,100' }, v: 'a%10!=0', t: '⟦{n(a/10)}|{k}⟧', s: '{n(a/10/k)}', f: [['{n(a/k)}', 'Flyttar ett steg för lite'], ['{n(a/10*k)}', 'Flyttar åt fel håll']] }]]]),

    mal('t7-avr', '7', 'Tal', 'Avrunda tal', 'Avrunda.', [
      ['Heltal', [
        { p: { a: '1050..9949', x: '=floor((a+50)/100)*100' }, v: 'a%100!=0 && x!=a', t: '{a} till närmaste hundratal', s: '{x}', f: [['{floor(a/100)*100}', 'Avrundar alltid nedåt'], ['{(floor(a/100)+1)*100}', 'Avrundar alltid uppåt'], ['{floor((a+5)/10)*10}', 'Avrundar till tiotal']] },
        { p: { b: '1..9', c: '5..9', d: '1..9', a: '=b*1000+900+c*10+d' }, t: '{a} till närmaste hundratal', s: '{(b+1)*1000}', f: [['{b*1000+900}', 'Avrundar alltid nedåt'], ['{b*1000+100}', 'Växlar inte till nästa tusental']] }]],
      ['Decimaltal', [
        { p: { a: '1011..9989' }, v: 'a%10!=0 && a%100!=0', t: '{n(a/1000)} till två decimaler', s: '{dec(floor((a+5)/10)/100,2)}', f: [['{dec(floor(a/10)/100,2)}', 'Avrundar alltid nedåt'], ['{dec((floor(a/10)+1)/100,2)}', 'Avrundar alltid uppåt'], ['{dec(floor((a+50)/100)/10,1)}', 'Avrundar till en decimal']] },
        { p: { a: '101..998' }, v: 'a%10!=0', t: '{n(a/100)} till en decimal', s: '{dec(floor((a+5)/10)/10,1)}', f: [['{dec(floor(a/10)/10,1)}', 'Avrundar alltid nedåt'], ['{dec((floor(a/10)+1)/10,1)}', 'Avrundar alltid uppåt'], ['{floor((a+50)/100)}', 'Avrundar till heltal']] },
        { p: { b: '1..9', d: '5..9' }, t: '{b},9{d} till en decimal', s: '{b+1},0', f: [['{b},9', 'Avrundar alltid nedåt'], ['{b},10', 'Växlar inte till nästa heltal']] }]]]),

    mal('t7-prim', '7', 'Tal', 'Delbarhet och primtal', 'Svara och motivera.', [
      ['Delbart med 3 och 9', [
        { p: { a: '1..9', b: '0..9', c: '1..9', d: '3,9', J: '|Ja', N: '|Nej', S: '=a+b+c' }, t: 'Är {a*100+b*10+c} delbart med {d}?', s: '{if(S%d==0,J,N)}. Siffersumman är {S}.' }]],
      ['Dela upp i primfaktorer', [
        { p: { p: '2,3', q: '2,3,5', r: '3,5,7,11' }, v: 'p<=q && q<=r', t: '{p*q*r}', s: '{p} · {q} · {r}', l: '{p} · {q*r} = {p} · {q} · {r}', f: [['{p} · {q*r}', 'Slutar innan alla faktorer är primtal'], ['{p*q} · {r}', 'Slutar innan alla faktorer är primtal'], ['{p} + {q} + {r}', 'Skriver en summa i stället för en produkt']] }], 'Dela upp talet i primfaktorer.']]),

    mal('b7-delen', '7', 'Bråk', 'Beräkna delen med bråk', BERAKNA, [
      ['En del', [
        { p: { b: '3..9', x: '3..12' }, t: '{f(1,b)} av {b*x}', s: '{x}', l: '⟦{b*x}|{b}⟧ = {x}', f: [['{b*x-b}', 'Subtraherar nämnaren'], ['{b*x-x}', KVAR]] }]],
      ['Flera delar', [
        { p: { b: '3..9', a: '2..b-1', x: '3..12' }, v: 'gcd(a,b)==1', t: '{f(a,b)} av {b*x}', s: '{a*x}', l: '{f(1,b)} är {x}\n{a} · {x} = {a*x}', f: [['{x}', 'Räknar bara ut en av delarna'], ['{b*x-a*x}', KVAR]] }]]]),

    mal('b7-form', '7', 'Bråk', 'Förkorta och förlänga bråk', 'Skriv i enklaste form.', [
      ['Förkorta', [
        { p: { b: '3..9', a: '1..b-1', k: '2..6' }, v: 'gcd(a,b)==1', t: '{f(a*k,b*k)}', s: '{f(a,b)}', l: 'Dela täljaren och nämnaren med {k}.', f: [['{f(a,b*k)}', 'Dividerar bara täljaren'], ['{f(a*k,b)}', 'Dividerar bara nämnaren']] }]],
      ['Förläng', [
        { p: { b: '2..9', a: '1..b-1', k: '2..6' }, v: 'gcd(a,b)==1', t: '{f(a,b)} så att nämnaren blir {b*k}', s: '{f(a*k,b*k)}', l: 'Multiplicera täljaren och nämnaren med {k}.', f: [['{f(a+b*k-b,b*k)}', 'Adderar lika mycket i täljare och nämnare'], ['{f(a,b*k)}', 'Ändrar bara nämnaren']] }], 'Förläng.']]),

    mal('b7-jamf', '7', 'Bråk', 'Jämföra bråk', 'Vilket bråk är störst?', [
      ['Samma täljare', [
        { p: { a: '1..5', b: 'a+1..10', d: 'b+1..12', u: '0,1' }, t: '{if(u,f(a,b),f(a,d))} eller {if(u,f(a,d),f(a,b))}', s: '{f(a,b)}', l: 'Ju mindre nämnare, desto större delar.' }]],
      ['Olika nämnare', [
        { p: { b: '2..9', d: '2..9', a: '1..b-1', c: '1..d-1' }, v: 'b!=d && a!=c && a*d!=b*c && lcm(b,d)<=40 && gcd(a,b)==1 && gcd(c,d)==1', t: '{f(a,b)} eller {f(c,d)}', s: '{if(a/b>c/d,f(a,b),f(c,d))}', l: '{f(a*lcm(b,d)/b,lcm(b,d))} och {f(c*lcm(b,d)/d,lcm(b,d))}' }]]]),

    mal('b7-dec', '7', 'Bråk', 'Bråkform och decimalform', 'Skriv i decimalform.', [
      ['Från bråk till decimaltal', [
        { p: { b: '2,4,5,10,20,25,50', a: '1..b-1' }, v: 'gcd(a,b)==1', t: '{f(a,b)}', s: '{n(a/b)}', l: '⟦{a*100/b}|100⟧ = {n(a/b)}', f: [['{a},{b}', 'Skriver täljaren före och nämnaren efter decimaltecknet'], ['0,{b}', 'Skriver nämnaren som decimaler'], ['{n(a/b/10)}', 'Flyttar decimaltecknet ett steg fel']] }]],
      ['Från decimaltal till bråk', [
        { p: { k: '2..98' }, v: 'k%10!=0 && gcd(k,100)>1', t: '{n(k/100)}', s: '{r(k/100)}', l: '{f(k,100)} = {r(k/100)}', f: [['{r(k/1000)}', 'Räknar med tusendelar'], ['{r(k/10)}', 'Räknar med tiondelar']] }], 'Skriv som bråk i enklaste form.']]),

    mal('p7-andel', '7', 'Procent', 'Beräkna andelen', 'Svara i procent.', [
      ['Utan text', [
        { p: { p: '5,10,15,20,25,30,40,45,60,70,75,80,90', H: '20,40,60,80,200,300' }, v: 'p!=50 && p*H/100!=p', t: 'Hur många procent är {p*H/100} av {H}?', s: '{p} %', l: '{f(p*H/100,H)} = {n(p/100)} = {p} %', f: [['{n(p*H/100)} %', 'Svarar med delen'], ['{100-p} %', KVAR]] }]],
      ['Med text', [
        { p: { p: '10,20,30,40,60,70,80,90', H: '20,30', h: '=p*H/100' }, t: 'I en klass går {H} elever. {h} av dem cyklar till skolan. Hur många procent cyklar?', s: '{p} %', l: '{f(h,H)} = {n(p/100)} = {p} %', f: [['{h} %', 'Svarar med antalet'], ['{100-p} %', KVAR]] }]]]),

    mal('p7-hela', '7', 'Procent', 'Beräkna det hela', LOS, [
      ['Enkla procentsatser', [
        { p: { p: '10,20,25,50', x: '2..25', H: '=x*100/p' }, t: '{p} % av ett tal är {x}. Vilket är talet?', s: '{H}', l: '100 % är {100/p} gånger så mycket som {p} %\n{100/p} · {x} = {H}', f: [['{n(x*p/100)}', 'Räknar ut {p} % av {x}'], ['{x*p}', 'Multiplicerar med procentsatsen'], ['{x+p}', 'Adderar procentsatsen']] }]],
      ['Gå via 1 % eller 10 %', [
        { p: { p: '15,30,35,40,60,70,75,80', H: '20,40,60,80,120,200,300', x: '=p*H/100' }, t: '{p} % av ett tal är {x}. Vilket är talet?', s: '{H}', l: '1 % är {n(H/100)}\n100 % är {H}', f: [['{n(x*p/100)}', 'Räknar ut {p} % av {x}'], ['{n(H/10)}', 'Räknar ut 10 % men glömmer gå vidare till 100 %']] }]]]),

    mal('p7-form', '7', 'Procent', 'Bråkform, decimalform och procentform', 'Skriv i decimalform.', [
      ['Från procent till decimaltal', [
        { p: { p: '1..99' }, v: 'p%10!=0', t: '{p} %', s: '{n(p/100)}', l: '⟦{p}|100⟧ = {n(p/100)}', f: [['{n(p/10)}', 'Dividerar med 10 i stället för 100'], ['{n(p/1000)}', 'Dividerar med 1000 i stället för 100']] },
        { p: { p: '1..9' }, t: '{p} %', s: '{n(p/100)}', l: '⟦{p}|100⟧ = {n(p/100)}', f: [['{n(p/10)}', 'Dividerar med 10 i stället för 100'], ['{p},0', 'Tar bara bort procenttecknet']] }]],
      ['Från bråk till procent', [
        { p: { b: '2,4,5,10,20,25,50', a: '1..b-1' }, v: 'gcd(a,b)==1', t: '{f(a,b)}', s: '{100*a/b} %', l: '{f(a,b)} = {f(100*a/b,100)} = {100*a/b} %', f: [['{n(a/b)} %', 'Skriver decimalformen med procenttecken'], ['{a*b} %', 'Multiplicerar täljare och nämnare'], ['{100-100*a/b} %', KVAR]] }], 'Skriv i procentform.']]),

    mal('g7-vinkel', '7', 'Geometri', 'Vinklar och vinkelsummor', 'Beräkna vinkeln.', [
      ['På en rak linje', [
        { p: { a: '12..168' }, v: 'a!=90', t: 'Två vinklar bildar tillsammans en rak linje. Den ena är {a}°. Hur stor är den andra?', s: '{180-a}°', l: '180° − {a}° = {180-a}°', f: [['{360-a}°', 'Räknar med ett helt varv'], ['{a}°', 'Tror att vinklarna är lika stora']] }]],
      ['Triangel', [
        { p: { a: '20..95', b: '20..75' }, v: 'a+b<165 && a+b!=90', t: 'Två av vinklarna i en triangel är {a}° och {b}°. Hur stor är den tredje?', s: '{180-a-b}°', l: '180° − {a}° − {b}° = {180-a-b}°', f: [['{a+b}°', 'Svarar med summan av de två vinklarna'], ['{360-a-b}°', 'Tror att vinkelsumman är 360°']] }]],
      ['Likbent triangel', [
        { p: { h: '10..75', t: '=2*h' }, v: 't!=60', t: 'I en likbent triangel är toppvinkeln {t}°. Hur stora är basvinklarna?', s: '{90-h}°', l: '⟦180 − {t}|2⟧ = {90-h}', f: [['{180-t}°', 'Glömmer att dela på två'], ['{t}°', 'Tror att alla vinklar är lika stora']] },
        { p: { b: '35..80' }, v: 'b!=60', t: 'I en likbent triangel är basvinklarna {b}°. Hur stor är toppvinkeln?', s: '{180-2*b}°', l: '180 − 2 · {b} = {180-2*b}', f: [['{180-b}°', 'Drar bara bort den ena basvinkeln'], ['{b}°', 'Tror att alla vinklar är lika stora']] }]],
      ['Fyrhörning', [
        { p: { a: '50..130', b: '50..130', c: '50..130' }, v: '360-a-b-c>30', t: 'Tre av vinklarna i en fyrhörning är {a}°, {b}° och {c}°. Hur stor är den fjärde?', s: '{360-a-b-c}°', l: '360° − {a}° − {b}° − {c}° = {360-a-b-c}°', f: [['{a+b+c}°', 'Svarar med summan av de tre vinklarna'], ['{n(abs(180-a-b-c))}°', 'Tror att vinkelsumman är 180°']] }]]]),

    mal('g7-omkr', '7', 'Geometri', 'Beräkna omkrets', LOS, [
      ['Rektangel', [
        { p: { b: '2..9', a: 'b+1..15' }, v: 'a*b!=2*a+2*b', t: 'En rektangel är {a} cm lång och {b} cm bred. Hur stor är omkretsen?', s: '{2*(a+b)} cm', l: '2 · {a} + 2 · {b} = {2*a} + {2*b} = {2*(a+b)} cm', f: [['{a+b} cm', 'Räknar bara med två av sidorna'], ['{a*b} cm', 'Räknar ut arean']] }]],
      ['Okänd sida', [
        { p: { b: '2..9', a: 'b+1..15' }, t: 'En rektangel har omkretsen {2*(a+b)} cm. Den är {a} cm lång. Hur bred är den?', s: '{b} cm', l: '⟦{2*(a+b)}|2⟧ − {a} = {b}', f: [['{2*b} cm', 'Glömmer att det finns två kortsidor'], ['{a+2*b} cm', 'Drar bara bort en långsida']] }]]]),

    mal('g7-area', '7', 'Geometri', 'Beräkna area', LOS, [
      ['Rektangel', [
        { p: { b: '2..9', a: 'b+1..15' }, v: 'a*b!=2*a+2*b', t: 'En rektangel är {a} cm lång och {b} cm bred. Hur stor är arean?', s: '{a*b} cm²', l: '{a} · {b} = {a*b} cm²', f: [['{2*(a+b)} cm²', 'Räknar ut omkretsen'], ['{a+b} cm²', 'Adderar sidorna']] }]],
      ['Triangel', [
        { p: { b: '3..14', h: '3..14' }, v: 'b*h%2==0 && b!=h && b*h/2!=b+h', t: 'En triangel har basen {b} cm och höjden {h} cm. Hur stor är arean?', s: '{b*h/2} cm²', l: '⟦{b} · {h}|2⟧ = {b*h/2}', f: [['{b*h} cm²', 'Glömmer att dela på två'], ['{b+h} cm²', 'Adderar basen och höjden']] }]],
      ['Parallellogram', [
        { p: { h: '3..9', s: 'h+1..h+3', b: 's+1..15' }, t: 'I en parallellogram är basen {b} cm, den andra sidan {s} cm och höjden mot basen {h} cm. Hur stor är arean?', s: '{b*h} cm²', l: '{b} · {h} = {b*h} cm²', f: [['{b*s} cm²', 'Använder sidan i stället för höjden'], ['{n(b*h/2)} cm²', 'Delar på två som för en triangel'], ['{2*(b+s)} cm²', 'Räknar ut omkretsen']] }]]]),

    mal('g7-volym', '7', 'Geometri', 'Volym och begränsningsyta', LOS, [
      ['Volym av rätblock', [
        { p: { a: '2..12', b: '2..9', c: '2..9' }, v: 'a>b && a*b*c!=2*(a*b+a*c+b*c)', t: 'Ett rätblock är {a} cm långt, {b} cm brett och {c} cm högt. Hur stor är volymen?', s: '{a*b*c} cm³', l: '{a} · {b} · {c} = {a*b*c} cm³', f: [['{a+b+c} cm³', 'Adderar sidorna'], ['{2*(a*b+a*c+b*c)} cm³', 'Räknar ut begränsningsytan']] }]],
      ['Volym av kub', [
        { p: { a: '2,3,4,5,10' }, t: 'En kub har sidan {a} cm. Hur stor är volymen?', s: '{a^3} cm³', l: '{a} · {a} · {a} = {a^3} cm³', f: [['{3*a} cm³', 'Multiplicerar med 3 i stället för att räkna a · a · a'], ['{a*a} cm³', 'Räknar ut arean av en sida'], ['{6*a*a} cm³', 'Räknar ut begränsningsytan']] }]],
      ['Begränsningsyta', [
        { p: { a: '3..10', b: '2..9', c: '2..9' }, v: 'a>b && a*b*c!=2*(a*b+a*c+b*c)', t: 'Ett rätblock är {a} cm långt, {b} cm brett och {c} cm högt. Hur stor är begränsningsytan?', s: '{2*(a*b+a*c+b*c)} cm²', l: '2 · ({a} · {b} + {a} · {c} + {b} · {c}) = {2*(a*b+a*c+b*c)}', f: [['{a*b+a*c+b*c} cm²', 'Räknar bara tre av de sex sidorna'], ['{a*b*c} cm²', 'Räknar ut volymen']] }]]]),

    mal('st7-lage', '7', 'Statistik', 'Lägesmått och spridningsmått', 'Räkna ut.', [
      ['Medelvärde', [
        { p: { a: '1..12', b: '1..12', c: '1..12', d: '1..12', m: '3..10', e: '=5*m-a-b-c-d' }, v: 'e>0 && e<=15', t: 'Medelvärdet av {a}, {b}, {c}, {d} och {e}', s: '{m}', l: '⟦{a} + {b} + {c} + {d} + {e}|5⟧ = ⟦{5*m}|5⟧ = {m}', f: [['{5*m}', 'Glömmer att dividera med antalet'], ['{c}', 'Tar talet i mitten'], ['{n(5*m/4)}', 'Dividerar med fel antal']] }]],
      ['Median', [
        { p: { a: '1..5', b: 'a+1..a+4', c: 'b+1..b+4', d: 'c+1..c+4', e: 'd+1..d+5' }, t: 'Medianen av {c}, {a}, {e}, {b} och {d}', s: '{c}', l: 'I storleksordning: {a}, {b}, {c}, {d}, {e}', f: [['{e}', 'Tar talet i mitten utan att sortera först'], ['{n((a+b+c+d+e)/5)}', 'Räknar ut medelvärdet']] },
        { p: { a: '1..5', b: 'a+1..a+4', c: 'b+1..b+4', d: 'c+1..c+5' }, v: 'a+d!=b+c', t: 'Medianen av {c}, {a}, {d} och {b}', s: '{n((b+c)/2)}', l: 'I storleksordning: {a}, {b}, {c}, {d}\n⟦{b} + {c}|2⟧ = {n((b+c)/2)}', f: [['{n((a+d)/2)}', 'Tar talen i mitten utan att sortera först'], ['{b}', 'Tar bara det ena av talen i mitten']] }]],
      ['Variationsbredd', [
        { p: { a: '1..9', b: 'a+1..a+6', c: 'b+1..b+6', d: 'c+1..c+6' }, v: 'd-a!=c', t: 'Variationsbredden för {b}, {d}, {a} och {c}', s: '{d-a}', l: '{d} − {a} = {d-a}', f: [['{d}', 'Svarar med det största talet'], ['{n(abs(c-b))}', 'Tar sista talet minus första utan att sortera'], ['4', 'Räknar hur många tal det är']] }]],
      ['Hitta ett tal som saknas', [
        { p: { m: '4..12', a: '1..15', b: '1..15', c: '1..15', d: '=4*m-a-b-c' }, v: 'd>0 && d!=m', t: 'Fyra tal har medelvärdet {m}. Tre av talen är {a}, {b} och {c}. Vilket är det fjärde?', s: '{d}', l: 'Summan är 4 · {m} = {4*m}\n{4*m} − {a} − {b} − {c} = {d}', f: [['{m}', 'Tror att det saknade talet är medelvärdet'], ['{n((a+b+c)/3)}', 'Räknar ut medelvärdet av de tre talen']] }]]]),

    /* ==================== ÅK 8 ==================== */
    mal('t8-decmul', '8', 'Tal', 'Multiplicera och dividera tal i decimalform', BERAKNA, [
      ['Decimaltal gånger decimaltal', [
        { p: { a: '2..9', b: '2..9' }, v: 'a*b%10!=0', t: '{n(a/10)} · {n(b/10)}', s: '{n(a*b/100)}', l: '⟦{a}|10⟧ · ⟦{b}|10⟧ = ⟦{a*b}|100⟧ = {n(a*b/100)}', f: [['{n(a*b/10)}', 'Räknar med en decimal för lite i svaret'], ['{n(a*b/1000)}', 'Räknar med en decimal för mycket i svaret']] },
        { p: { a: '11..49', b: '2..9' }, v: 'a%10!=0 && a*b%10!=0', t: '{n(a/10)} · {n(b/10)}', s: '{n(a*b/100)}', l: '⟦{a}|10⟧ · ⟦{b}|10⟧ = ⟦{a*b}|100⟧ = {n(a*b/100)}', f: [['{n(a*b/10)}', 'Räknar med en decimal för lite i svaret'], ['{a*b}', 'Glömmer decimaltecknet']] }]],
      ['Dividera med decimaltal', [
        { p: { q: '2..12', d: '2..9' }, t: '⟦{n(q*d/10)}|{n(d/10)}⟧', s: '{q}', l: '⟦{q*d}|{d}⟧ = {q}', f: [['{n(q/10)}', 'Förlänger bara nämnaren'], ['{n(q/100)}', 'Flyttar decimaltecknet åt fel håll']] },
        { p: { q: '2..12', d: '2..9' }, t: '⟦{q*d}|{n(d/10)}⟧', s: '{10*q}', l: '⟦{10*q*d}|{d}⟧ = {10*q}', f: [['{q}', 'Räknar som om nämnaren vore {d}'], ['{n(q/10)}', 'Tror att svaret alltid blir mindre vid division']] }]]]),

    mal('p8-dah', '8', 'Procent', 'Andelen, delen och det hela', LOS, [
      ['Delen', [
        { p: { p: '12,15,18,24,35,45,55,65', H: '200,300,400,600,800' }, t: 'På en skola går {H} elever. {p} % av dem spelar ett instrument. Hur många är det?', s: '{p*H/100} elever', l: '{n(p/100)} · {H} = {p*H/100}', f: [['{H-p*H/100} elever', KVAR], ['{n(H/p)} elever', 'Dividerar med procentsatsen'], ['{p} elever', 'Svarar med procentsatsen']] }]],
      ['Andelen', [
        { p: { p: '12,15,24,35,36,45,55,65', H: '200,300,400,500' }, t: 'I en undersökning svarar {p*H/100} av {H} personer ja. Hur många procent svarar ja?', s: '{p} %', l: '⟦{p*H/100}|{H}⟧ = {n(p/100)} = {p} %', f: [['{p*H/100} %', 'Svarar med antalet'], ['{100-p} %', KVAR]] }]],
      ['Det hela', [
        { p: { p: '12,15,24,35,45,55,65', H: '200,300,400,600' }, t: '{p*H/100} elever åker buss till skolan. Det är {p} % av alla elever. Hur många elever går på skolan?', s: '{H} elever', l: '⟦{p*H/100}|{n(p/100)}⟧ = {H}', f: [['{n(p*p*H/10000)} elever', 'Räknar ut {p} % av {p*H/100}'], ['{p*H/100+p} elever', 'Adderar procentsatsen']] }]]]),

    mal('p8-andr', '8', 'Procent', 'Förändring i procent', LOS, [
      ['Nytt pris', [
        { p: { P: '200,300,400,500,600,800', p: '15,20,25,30,40' }, t: 'En jacka kostar {P} kr. Priset sänks med {p} %. Vad blir det nya priset?', s: '{P-P*p/100} kr', l: '{n(p/100)} · {P} = {P*p/100}\n{P} − {P*p/100} = {P-P*p/100}', f: [['{P*p/100} kr', 'Svarar med hur mycket priset sänks'], ['{P-p} kr', 'Drar bort procentsatsen som kronor'], ['{P+P*p/100} kr', 'Höjer i stället för att sänka']] },
        { p: { P: '200,300,400,500,600,800', p: '5,10,15,20,30' }, t: 'Ett busskort kostar {P} kr. Priset höjs med {p} %. Vad blir det nya priset?', s: '{P+P*p/100} kr', l: '{n(p/100)} · {P} = {P*p/100}\n{P} + {P*p/100} = {P+P*p/100}', f: [['{P*p/100} kr', 'Svarar med hur mycket priset höjs'], ['{P+p} kr', 'Lägger till procentsatsen som kronor']] }]],
      ['Hur många procent?', [
        { p: { P: '40,50,80,200,250,400', p: '10,20,25,30,40,50', d: '=P*p/100' }, v: 'd!=p', t: 'Priset höjs från {P} kr till {P+d} kr. Med hur många procent höjs priset?', s: '{p} %', l: 'Höjningen är {d} kr.\n⟦{d}|{P}⟧ = {n(p/100)} = {p} %', f: [['{n(d)} %', 'Svarar med höjningen i kronor'], ['{n(100+p)} %', 'Jämför hela det nya priset med det gamla']] },
        { p: { P: '40,50,80,200,250,400', p: '10,20,25,30,40', d: '=P*p/100' }, v: 'd!=p', t: 'Priset sänks från {P} kr till {P-d} kr. Med hur många procent sänks priset?', s: '{p} %', l: 'Sänkningen är {d} kr.\n⟦{d}|{P}⟧ = {n(p/100)} = {p} %', f: [['{n(d)} %', 'Svarar med sänkningen i kronor'], ['{n(100-p)} %', 'Svarar med hur mycket som är kvar']] }]]]),

    mal('p8-ff', '8', 'Procent', 'Förändringsfaktor', 'Vilken är förändringsfaktorn?', [
      ['Från procent till förändringsfaktor', [
        { p: { p: '2..45' }, v: 'p%10!=0', t: 'En ökning med {p} %', s: '{n(1+p/100)}', l: '1 + {n(p/100)} = {n(1+p/100)}', f: [['{n(p/100)}', 'Glömmer de 100 procent som fanns från början'], ['{n(1+p/10)}', 'Räknar {p} % som {n(p/10)}'], ['{n(1-p/100)}', 'Räknar ut faktorn för en minskning']] },
        { p: { p: '2..45' }, v: 'p%10!=0', t: 'En minskning med {p} %', s: '{n(1-p/100)}', l: '1 − {n(p/100)} = {n(1-p/100)}', f: [['{n(p/100)}', 'Skriver minskningen i stället för det som är kvar'], ['{n(1+p/100)}', 'Räknar ut faktorn för en ökning']] }]],
      ['Från förändringsfaktor till procent', [
        { p: { p: '3..45' }, t: '{n(1-p/100)}', s: 'En minskning med {p} %', l: '1 − {n(1-p/100)} = {n(p/100)} = {p} %', f: [['En minskning med {100-p} %', 'Läser av det som är kvar'], ['En ökning med {100-p} %', 'Tror att faktorn alltid betyder en ökning']] },
        { p: { p: '3..45' }, t: '{n(1+p/100)}', s: 'En ökning med {p} %', l: '{n(1+p/100)} − 1 = {n(p/100)} = {p} %', f: [['En ökning med {100+p} %', 'Räknar med de 100 procent som fanns från början'], ['En minskning med {p} %', 'Blandar ihop ökning och minskning']] }], 'Vilken förändring betyder förändringsfaktorn?']]),

    mal('g8-enhet', '8', 'Geometri', 'Omvandla enheter', SAKNAS, [
      ['Längd', [
        { p: { a: '12..98' }, v: 'a%10!=0', t: '{n(a/10)} m = ▢ cm', s: '{a*10}', l: '1 m = 100 cm', f: [['{a}', 'Multiplicerar med 10 i stället för 100'], ['{a*100}', 'Multiplicerar med 1000 i stället för 100']] },
        { p: { a: '12..98' }, v: 'a%10!=0', t: '{a} mm = ▢ cm', s: '{n(a/10)}', l: '1 cm = 10 mm', f: [['{a*10}', 'Multiplicerar i stället för att dividera'], ['{n(a/100)}', 'Dividerar med 100 i stället för 10']] },
        { p: { a: '12..98' }, v: 'a%10!=0', t: '{a*10} m = ▢ km', s: '{n(a/100)}', l: '1 km = 1000 m', f: [['{n(a/10)}', 'Dividerar med 100 i stället för 1000'], ['{n(a/1000)}', 'Dividerar med 10 000 i stället för 1000']] }]],
      ['Area', [
        { p: { a: '2..60' }, t: '{a} dm² = ▢ cm²', s: '{a*100}', l: '1 dm² = 10 cm · 10 cm = 100 cm²', f: [['{a*10}', 'Använder omvandlingen för längd'], ['{st(a*1000)}', 'Använder omvandlingen för volym']] },
        { p: { a: '12..98' }, v: 'a%10!=0', t: '{a*10} dm² = ▢ m²', s: '{n(a/10)}', l: '1 m² = 10 dm · 10 dm = 100 dm²', f: [['{a}', 'Använder omvandlingen för längd'], ['{n(a/100)}', 'Använder omvandlingen för volym']] }]],
      ['Volym', [
        { p: { a: '2..60' }, t: '{a} dm³ = ▢ cm³', s: '{st(a*1000)}', l: '1 dm³ = 10 cm · 10 cm · 10 cm = 1000 cm³', f: [['{a*10}', 'Använder omvandlingen för längd'], ['{a*100}', 'Använder omvandlingen för area']] },
        { p: { a: '12..98' }, v: 'a%10!=0', t: '{n(a/10)} liter = ▢ cm³', s: '{a*100}', l: '1 liter = 1 dm³ = 1000 cm³', f: [['{a*10}', 'Använder omvandlingen för area'], ['{a}', 'Använder omvandlingen för längd']] },
        { p: { a: '2..9' }, t: '{a} dl = ▢ cm³', s: '{a*100}', l: '1 dl = 0,1 dm³ = 100 cm³', f: [['{a*10}', 'Räknar 1 dl som 10 cm³'], ['{a*1000}', 'Räknar 1 dl som 1 dm³']] }]]]),

    mal('g8-comkr', '8', 'Geometri', 'Beräkna cirkelns omkrets', `Beräkna cirkelns omkrets. ${DEC}`, [
      ['Diametern given', [
        { p: { d: '3..25', e: '|cm|dm|m' }, v: 'd!=4', t: 'd = {d} {e}', s: '{dec(pi*d,1)} {e}', l: 'π · {d} ≈ {dec(pi*d,1)}', f: [['{dec(2*pi*d,1)} {e}', 'Använder diametern som radie'], ['{dec(pi*d*d/4,1)} {e}', 'Räknar ut arean']] }]],
      ['Radien given', [
        { p: { r: '3..15', e: '|cm|dm|m' }, t: 'r = {r} {e}', s: '{dec(2*pi*r,1)} {e}', l: '2 · π · {r} ≈ {dec(2*pi*r,1)}', f: [['{dec(pi*r,1)} {e}', 'Använder radien som diameter'], ['{dec(pi*r*r,1)} {e}', 'Räknar ut arean']] }]]]),

    mal('g8-sektor', '8', 'Geometri', 'Cirkelbåge och cirkelsektor', `Lös problemet. ${DEC}`, [
      ['Cirkelbågens längd', [
        { p: { r: '3..12', v: '30,45,60,90,120' }, t: 'En cirkelsektor har radien {r} cm och medelpunktsvinkeln {v}°. Hur lång är cirkelbågen?', s: '{dec(v/360*2*pi*r,1)} cm', l: '⟦{v}|360⟧ · 2 · π · {r} ≈ {dec(v/360*2*pi*r,1)}', f: [['{dec(2*pi*r,1)} cm', 'Räknar ut hela omkretsen'], ['{dec(v/360*pi*r*r,1)} cm', 'Räknar ut arean'], ['{dec(v/360*2*pi*r+2*r,1)} cm', 'Räknar med de två radierna']] }]],
      ['Sektorns area', [
        { p: { r: '3..12', v: '30,45,60,90,120' }, t: 'En cirkelsektor har radien {r} cm och medelpunktsvinkeln {v}°. Hur stor är arean?', s: '{dec(v/360*pi*r*r,1)} cm²', l: '⟦{v}|360⟧ · π · {r}² ≈ {dec(v/360*pi*r*r,1)}', f: [['{dec(pi*r*r,1)} cm²', 'Räknar ut hela cirkelns area'], ['{dec(v/360*2*pi*r,1)} cm²', 'Räknar ut bågens längd']] }]]]),

    mal('g8-volym', '8', 'Geometri', 'Volym av cylinder, kon, pyramid och klot', `Beräkna volymen. ${DEC}`, [
      ['Cylinder', [
        { p: { r: '2..9', h: '3..15' }, v: 'r!=2', t: 'En cylinder har radien {r} cm och höjden {h} cm.', s: '{dec(pi*r*r*h,1)} cm³', l: 'π · {r}² · {h} ≈ {dec(pi*r*r*h,1)}', f: [['{dec(2*pi*r*h,1)} cm³', 'Räknar med omkretsen i stället för basytan'], ['{dec(4*pi*r*r*h,1)} cm³', 'Använder diametern som radie']] }]],
      ['Pyramid', [
        { p: { a: '3..12', b: '3..12', h: '3..15' }, v: 'a*b*h%3==0', t: 'En pyramid har höjden {h} cm. Basytan är en rektangel med sidorna {a} cm och {b} cm.', s: '{a*b*h/3} cm³', l: '⟦{a} · {b} · {h}|3⟧ = {a*b*h/3}', f: [['{a*b*h} cm³', 'Glömmer att dela på tre'], ['{n(a*b*h/2)} cm³', 'Delar på två i stället för tre']] }], 'Beräkna volymen.'],
      ['Kon', [
        { p: { r: '2..9', h: '3..15' }, t: 'En kon har radien {r} cm och höjden {h} cm.', s: '{dec(pi*r*r*h/3,1)} cm³', l: '⟦π · {r}² · {h}|3⟧ ≈ {dec(pi*r*r*h/3,1)}', f: [['{dec(pi*r*r*h,1)} cm³', 'Glömmer att dela på tre'], ['{dec(pi*r*r*h/2,1)} cm³', 'Delar på två i stället för tre']] }]],
      ['Klot', [
        { p: { r: '2..12' }, v: 'r!=3', t: 'Ett klot har radien {r} cm.', s: '{dec(4*pi*r^3/3,1)} cm³', l: '⟦4 · π · {r}³|3⟧ ≈ {dec(4*pi*r^3/3,1)}', f: [['{dec(4*pi*r*r/3,1)} cm³', 'Kvadrerar radien i stället för att ta den upphöjt till tre'], ['{dec(4*pi*r^3,1)} cm³', 'Glömmer att dela på tre']] }]]]),

    /* Samma delmål som i planeringen */
    mal('s8-tabell', '8', 'Samband', 'Göra värdetabell och graf från en formel', 'Beräkna y.', [
      ['Fyll i värdetabellen', [
        { p: { a: '2..6', b: '1..9', x: '0..8' }, t: 'y = {a}x + {b} när x = {x}', s: 'y = {a*x+b}', l: 'y = {a} · {x} + {b} = {a*x+b}', f: [['y = {a+x+b}', 'Adderar i stället för att multiplicera'], ['y = {a*(x+b)}', 'Adderar före multiplikationen']] },
        { p: { a: '2..5', x: '1..5', c: 'a*x+1..a*x+15' }, t: 'y = {c} − {a}x när x = {x}', s: 'y = {c-a*x}', l: 'y = {c} − {a} · {x} = {c-a*x}', f: [['y = {(c-a)*x}', 'Subtraherar före multiplikationen'], ['y = {c+a*x}', 'Tappar minustecknet']] }]],
      null]),

    mal('s8-formel', '8', 'Samband', 'Skriva en formel för ett samband', 'Skriv en formel för sambandet.', [
      ['Från en situation', [
        { p: { s: '35..60', k: '10..25' }, t: 'En taxi kostar {s} kr i start och {k} kr per km. Hur beror kostnaden y kr på sträckan x km?', s: 'y = {k}x + {s}', f: [['y = {s}x + {k}', 'Byter plats på startavgiften och priset per km'], ['y = {s+k}x', 'Lägger ihop startavgiften och priset per km']] },
        { p: { s: '20..40', k: '2..4' }, t: 'Ett stearinljus är {s} cm långt och blir {k} cm kortare varje timme. Hur beror längden y cm på tiden x timmar?', s: 'y = {s} − {k}x', f: [['y = {k}x − {s}', 'Byter plats på start och förändring'], ['y = {s} + {k}x', 'Räknar med att ljuset växer']] }]],
      ['Från en tabell eller ett mönster', [
        { p: { k: '2..7', m: '1..9' }, v: 'k!=m', t: 'x: 0, 1, 2, 3\ny: {m}, {m+k}, {m+2*k}, {m+3*k}', s: 'y = {k}x + {m}', l: 'y ökar med {k} när x ökar med 1. När x = 0 är y = {m}.', f: [['y = {pol(m,k)}', 'Byter plats på ökningen och startvärdet'], ['y = x + {k}', 'Beskriver bara ökningen']] },
        { p: { k: '2..7', m: '1..9' }, v: 'k!=m', t: 'x: 1, 2, 3, 4\ny: {m+k}, {m+2*k}, {m+3*k}, {m+4*k}', s: 'y = {k}x + {m}', l: 'y ökar med {k} när x ökar med 1. När x = 0 är y = {m}.', f: [['y = {k}x + {m+k}', 'Tar första värdet i tabellen som startvärde'], ['y = x + {k}', 'Beskriver bara ökningen']] }]],
      null]),

    mal('s8-avlas', '8', 'Samband', 'Hitta x när y är känt', 'Lös problemet med en ekvation.', [
      null,
      ['Lös som ekvation', [
        { p: { s: '35..60', k: '10..25', x: '3..15' }, t: 'Kostnaden för en taxiresa är y = {k}x + {s}, där x är sträckan i km. Hur långt kommer du för {k*x+s} kr?', s: '{x} km', l: '{k}x + {s} = {k*x+s}\n{k}x = {k*x}\nx = {x}', f: [['{k*x} km', 'Glömmer att dividera med {k}'], ['{k*(k*x+s)+s} km', 'Sätter in kostnaden som x']] },
        { p: { a: '2..9', b: '1..15', x: '2..12' }, t: 'y = {a}x + {b}. Vilket är x när y = {a*x+b}?', s: 'x = {x}', l: '{a}x + {b} = {a*x+b}\n{a}x = {a*x}\nx = {x}', f: [['x = {a*x}', 'Glömmer att dividera med {a}'], ['x = {a*(a*x+b)+b}', 'Sätter in y-värdet som x']] }]]]),

    mal('s8-prop', '8', 'Samband', 'Avgöra om ett samband är proportionellt', 'Är sambandet proportionellt? Motivera.', [
      ['Från en graf eller tabell', [
        { p: { k: '2..9' }, t: 'x: 1, 2, 3, 4\ny: {k}, {2*k}, {3*k}, {4*k}', s: 'Ja, ⟦y|x⟧ är alltid {k}.' },
        { p: { k: '2..9', m: '1..6' }, t: 'x: 1, 2, 3, 4\ny: {k+m}, {2*k+m}, {3*k+m}, {4*k+m}', s: 'Nej, y är {m} när x är 0.' }]],
      ['Från en formel eller situation', [
        { p: { k: '2..9' }, t: 'y = {k}x', s: 'Ja, y är alltid {k} gånger så stort som x.' },
        { p: { k: '2..9', m: '1..9' }, t: 'y = {k}x + {m}', s: 'Nej, y är {m} när x är 0.' },
        { p: { k: '15..40' }, t: 'Äpplen kostar {k} kr per kg. Priset beror på vikten.', s: 'Ja, dubbla vikten kostar dubbelt så mycket.' },
        { p: { s: '35..60', k: '10..25' }, t: 'En taxi kostar {s} kr i start och {k} kr per km. Priset beror på sträckan.', s: 'Nej, startavgiften gör att priset inte är 0 kr för 0 km.' }]]]),

    mal('s8-hast', '8', 'Samband', 'Sträcka, tid och hastighet', LOS, [
      ['Sträcka', [
        { p: { v: '40,50,60,70,80,90', h: '3,4,5,7' }, t: 'En bil kör i {v} km/h i {n(h/2)} timmar. Hur långt kommer den?', s: '{n(v*h/2)} km', l: '{v} · {n(h/2)} = {n(v*h/2)}', f: [['{n(v/(h/2))} km', 'Dividerar i stället för att multiplicera'], ['{n(v+h/2)} km', 'Adderar i stället för att multiplicera']] }]],
      ['Hastighet', [
        { p: { v: '40,50,60,70,80,90', h: '2..5' }, t: 'En bil kör {v*h} km på {h} timmar. Vilken är medelhastigheten?', s: '{v} km/h', l: '⟦{v*h}|{h}⟧ = {v}', f: [['{v*h*h} km/h', 'Multiplicerar i stället för att dividera'], ['{v*h-h} km/h', 'Subtraherar i stället för att dividera']] }]],
      ['Tid', [
        { p: { v: '40,50,60,70,80,90', h: '2..6' }, t: 'Hur lång tid tar det att köra {v*h} km i {v} km/h?', s: '{h} timmar', l: '⟦{v*h}|{v}⟧ = {h}', f: [['{v*h-v} timmar', 'Subtraherar i stället för att dividera'], ['{n(h/10)} timmar', 'Räknar fel på en nolla']] }]],
      ['Minuter', [
        { p: { v: '12,18,24,30,36,60,90', m: '10,15,20,30,40,45' }, v: 'v*m%60==0', t: 'Du åker i {v} km/h i {m} minuter. Hur långt kommer du?', s: '{v*m/60} km', l: '{m} minuter är {r(m/60)} timme\n{r(m/60)} · {v} = {v*m/60}', f: [['{st(v*m)} km', 'Räknar minuterna som timmar'], ['{n(v*m/100)} km', 'Skriver {m} minuter som {n(m/100)} timmar']] }]]]),

    mal('sa8-ber', '8', 'Sannolikhet', 'Beräkningar med sannolikhet', 'Hur stor är sannolikheten? Svara i enklaste form.', [
      ['En händelse', [
        { p: { a: '2..9', b: '2..9' }, v: 'a!=b', t: 'I en påse ligger {a} röda och {b} blå kulor. Du tar en kula utan att titta. Den är röd.', s: '{r(a/(a+b))}', l: '⟦{a}|{a} + {b}⟧ = {f(a,a+b)} = {r(a/(a+b))}', f: [['{f(a,b)}', 'Jämför med de blå kulorna i stället för alla'], ['{f(1,2)}', 'Tror att två färger alltid är lika sannolika'], ['{r(b/(a+b))}', 'Räknar ut sannolikheten för blå']] }]],
      ['Att något inte händer', [
        { p: { b: '5..12', a: '1..b-1' }, v: 'gcd(a,b)==1 && a*2!=b', t: 'Sannolikheten att vinna i ett lotteri är {f(a,b)}. Du vinner inte.', s: '{f(b-a,b)}', l: '1 − {f(a,b)} = {f(b-a,b)}', f: [['{f(a,b)}', 'Svarar med sannolikheten att vinna'], ['{f(b,a)}', 'Vänder på bråket']] }]]]),

    mal('sa8-upp', '8', 'Sannolikhet', 'Upprepade händelser', 'Hur stor är sannolikheten? Svara i enklaste form.', [
      ['Med återläggning', [
        { p: { a: '1..5', b: '2..6', N: '=a+b' }, v: 'a!=b', t: 'I en påse ligger {a} röda och {b} blå kulor. Du tar en kula, lägger tillbaka den och tar en till. Båda är röda.', s: '{r(a*a/(N*N))}', l: '{f(a,N)} · {f(a,N)} = {f(a*a,N*N)}', f: [['{r(2*a/N)}', 'Adderar sannolikheterna'], ['{r(a*(a-1)/(N*(N-1)))}', 'Räknar som om kulan inte läggs tillbaka'], ['{r(a/N)}', 'Räknar bara med en av dragningarna']] },
        { p: { k: '1..6' }, t: 'Du kastar två tärningar. Båda visar {k}.', s: '⟦1|36⟧', l: '⟦1|6⟧ · ⟦1|6⟧ = ⟦1|36⟧', f: [['⟦1|3⟧', 'Adderar sannolikheterna'], ['⟦1|12⟧', 'Adderar nämnarna'], ['⟦1|6⟧', 'Räknar bara med en av tärningarna']] }]],
      ['Utan återläggning', [
        { p: { a: '2..6', b: '2..6', N: '=a+b' }, t: 'I en påse ligger {a} röda och {b} blå kulor. Du tar två kulor utan att lägga tillbaka. Båda är röda.', s: '{r(a*(a-1)/(N*(N-1)))}', l: '{f(a,N)} · {f(a-1,N-1)} = {f(a*(a-1),N*(N-1))}', f: [['{r(a*a/(N*N))}', 'Räknar som om kulan läggs tillbaka'], ['{r(a*(a-1)/(N*N))}', 'Minskar bara antalet röda, inte alla kulor'], ['{r(2/N)}', 'Jämför två kulor med alla kulor']] }]]]),

    mal('sa8-komb', '8', 'Sannolikhet', 'Kombinatorik', LOS, [
      ['Välja en av varje', [
        { p: { a: '3..8', b: '2..6' }, t: 'Du har {a} tröjor och {b} par byxor. Hur många olika klädval kan du göra?', s: '{a*b}', l: '{a} · {b} = {a*b}', f: [['{a+b}', 'Adderar i stället för att multiplicera'], ['{2*a*b}', 'Räknar varje klädval två gånger']] }]],
      ['Ordna i rad', [
        { p: { k: '3,4,5' , s: '=if(k==3,6,if(k==4,24,120))' }, t: 'På hur många sätt kan {k} böcker ställas i rad på en hylla?', s: '{s}', l: 'Första platsen har {k} val, nästa {k-1} och så vidare.', f: [['{k*k}', 'Multiplicerar antalet böcker med antalet platser'], ['{k*(k-1)}', 'Räknar bara med de två första platserna'], ['{k}', 'Räknar bara med den första platsen']] }]],
      ['Par utan ordning', [
        { p: { k: '4..12' }, t: '{k} personer skakar hand med varandra en gång. Hur många handskakningar blir det?', s: '{k*(k-1)/2}', l: '⟦{k} · {k-1}|2⟧ = {k*(k-1)/2}', f: [['{k*(k-1)}', 'Räknar varje handskakning två gånger'], ['{k*k}', 'Räknar med att man hälsar på sig själv'], ['{k-1}', 'Räknar bara handskakningarna för en person']] }]]]),

    /* ==================== ÅK 9 ==================== */
    mal('t9-prefix', '9', 'Tal', 'Prefix för stora och små tal', SAKNAS, [
      ['Stora tal', [
        { p: { a: '12..98', e: '|W|B|Hz' }, v: 'a%10!=0', t: '{n(a/10)} G{e} = ▢ M{e}', s: '{a*100}', l: '1 G{e} = 1000 M{e}', f: [['{a*10}', 'Räknar med faktorn 100 i stället för 1000'], ['{n(a/10000)}', 'Dividerar i stället för att multiplicera']] },
        { p: { a: '12..98', e: '|W|Hz' }, v: 'a%10!=0', t: '{a*10} k{e} = ▢ M{e}', s: '{n(a/100)}', l: '1 M{e} = 1000 k{e}', f: [['{n(a/10)}', 'Räknar med faktorn 100 i stället för 1000'], ['{st(a*10000)}', 'Multiplicerar i stället för att dividera']] }]],
      ['Små tal', [
        { p: { a: '2..60' }, t: '{a} mm = ▢ µm', s: '{st(a*1000)}', l: '1 mm = 1000 µm', f: [['{a*100}', 'Räknar med faktorn 100 i stället för 1000'], ['{n(a/1000)}', 'Dividerar i stället för att multiplicera']] },
        { p: { a: '12..980' }, v: 'a%10!=0', t: '{a} mg = ▢ g', s: '{n(a/1000)}', l: '1 g = 1000 mg', f: [['{n(a/100)}', 'Räknar med faktorn 100 i stället för 1000'], ['{st(a*1000)}', 'Multiplicerar i stället för att dividera']] }]]]),

    mal('t9-grund', '9', 'Tal', 'Grundpotensform', 'Skriv i grundpotensform.', [
      ['Stora tal', [
        { p: { d: '11..99', k: '4..9' }, v: 'd%10!=0', t: '{st(d*10^(k-1))}', s: '{n(d/10)} · 10⟪{k}⟫', f: [['{d} · 10⟪{k-1}⟫', 'Talet framför är inte mellan 1 och 10'], ['{n(d/10)} · 10⟪{k-1}⟫', 'Räknar bara nollorna'], ['{n(d/10)} · 10⟪{k+1}⟫', 'Räknar alla siffror']] }]],
      ['Små tal', [
        { p: { d: '11..99', k: '3..7' }, v: 'd%10!=0', t: '{n(d/10^(k+1))}', s: '{n(d/10)} · 10⟪{n(-k)}⟫', f: [['{n(d/10)} · 10⟪{k}⟫', 'Glömmer minustecknet i exponenten'], ['{d} · 10⟪{n(-k-1)}⟫', 'Talet framför är inte mellan 1 och 10'], ['{n(d/10)} · 10⟪{n(-k+1)}⟫', 'Räknar bara nollorna efter decimaltecknet']] }]],
      ['Tillbaka till vanlig form', [
        { p: { d: '11..99', k: '3..7' }, v: 'd%10!=0', t: '{n(d/10)} · 10⟪{k}⟫', s: '{st(d*10^(k-1))}', f: [['{st(d*10^k)}', 'Skriver dit {k} nollor efter siffrorna'], ['{st(d*10^(k-2))}', 'Flyttar ett steg för lite']] },
        { p: { d: '11..99', k: '2..5' }, v: 'd%10!=0', t: '{n(d/10)} · 10⟪{n(-k)}⟫', s: '{n(d/10^(k+1))}', f: [['{st(d*10^(k-1))}', 'Glömmer minustecknet i exponenten'], ['{n(d/10^(k+2))}', 'Skriver dit {k} nollor efter decimaltecknet']] }], 'Skriv utan tiopotens.'],
      ['Multiplicera', [
        { p: { a: '2..4', b: '2..4', m: '2..8', n: '3..9' }, v: 'a*b<10 && m!=n && a!=b', t: '{a} · 10⟪{m}⟫ · {b} · 10⟪{n}⟫', s: '{a*b} · 10⟪{m+n}⟫', l: '{a} · {b} · 10⟪{m}+{n}⟫ = {a*b} · 10⟪{m+n}⟫', f: [['{a*b} · 10⟪{m*n}⟫', 'Multiplicerar exponenterna'], ['{a+b} · 10⟪{m+n}⟫', 'Adderar talen framför']] },
        { p: { a: '3..9', b: '4..9', m: '2..8', n: '3..9' }, v: 'a*b>10 && a*b%10!=0', t: '{a} · 10⟪{m}⟫ · {b} · 10⟪{n}⟫', s: '{n(a*b/10)} · 10⟪{m+n+1}⟫', l: '{a*b} · 10⟪{m+n}⟫ = {n(a*b/10)} · 10⟪{m+n+1}⟫', f: [['{a*b} · 10⟪{m+n}⟫', 'Talet framför är inte mellan 1 och 10'], ['{n(a*b/10)} · 10⟪{m+n-1}⟫', 'Ändrar exponenten åt fel håll'], ['{n(a*b/10)} · 10⟪{m*n+1}⟫', 'Multiplicerar exponenterna']] }], 'Beräkna och svara i grundpotensform.'],
      ['Dividera', [
        { p: { q: '2..4', b: '2..4', n: '2..5', d: '2..5', m: '=n+d' }, v: 'q*b<10', t: '⟦{q*b} · 10⟪{m}⟫|{b} · 10⟪{n}⟫⟧', s: '{q} · 10⟪{d}⟫', l: '⟦{q*b}|{b}⟧ · 10⟪{m}−{n}⟫ = {q} · 10⟪{d}⟫', f: [['{q} · 10⟪{m+n}⟫', 'Adderar exponenterna'], ['{q*b-b} · 10⟪{d}⟫', 'Subtraherar talen framför']] }], 'Beräkna och svara i grundpotensform.']]),

    mal('t9-rot', '9', 'Tal', 'Kvadratrötter och andragradsekvationer', BERAKNA, [
      ['Kvadratrot', [
        { p: { a: '3..15' }, t: '√{a*a}', s: '{a}', l: '{a} · {a} = {a*a}', f: [['{n(a*a/2)}', 'Dividerar med 2'], ['{2*a}', 'Dubblar roten']] }]],
      ['x² = a', [
        { p: { a: '3..12' }, t: 'x² = {a*a}', s: 'x = {a} och x = −{a}', l: '{a} · {a} = {a*a} och (−{a}) · (−{a}) = {a*a}', f: [['x = {a}', 'Glömmer den negativa lösningen'], ['x = {n(a*a/2)}', 'Dividerar med 2']] }], 'Lös ekvationen.'],
      ['Flera steg', [
        { p: { a: '2..10', b: '1..20' }, t: 'x² + {b} = {a*a+b}', s: 'x = {a} och x = −{a}', l: 'x² = {a*a}', f: [['x = {a}', 'Glömmer den negativa lösningen'], ['x = {a*a} och x = −{a*a}', 'Glömmer att dra roten ur']] },
        { p: { k: '2..5', a: '2..10' }, t: '{k}x² = {k*a*a}', s: 'x = {a} och x = −{a}', l: 'x² = {a*a}', f: [['x = {a}', 'Glömmer den negativa lösningen'], ['x = {a*a} och x = −{a*a}', 'Glömmer att dra roten ur']] }], 'Lös ekvationen.']]),

    mal('p9-hela', '9', 'Procent', 'Beräkna det hela efter en förändring', LOS, [
      ['Priset före en sänkning', [
        { p: { P: '200,300,400,500,600,800', p: '10,20,25,30,40', Q: '=P-P*p/100' }, t: 'Priset på en jacka har sänkts med {p} %. Nu kostar den {Q} kr. Vad kostade den från början?', s: '{P} kr', l: '{n(1-p/100)} · x = {Q}\nx = {P}', f: [['{n(Q+Q*p/100)} kr', 'Lägger på {p} % av det nya priset'], ['{Q+p} kr', 'Lägger till procentsatsen som kronor']] }]],
      ['Priset före en höjning', [
        { p: { P: '200,300,400,500,600,800', p: '10,20,25,30,50', Q: '=P+P*p/100' }, t: 'Hyran för en lokal har höjts med {p} %. Nu är den {Q} kr. Hur hög var den från början?', s: '{P} kr', l: '{n(1+p/100)} · x = {Q}\nx = {P}', f: [['{n(Q-Q*p/100)} kr', 'Drar bort {p} % av den nya hyran'], ['{Q-p} kr', 'Drar bort procentsatsen som kronor']] }]]]),

    mal('p9-upp', '9', 'Procent', 'Upprepade förändringar', LOS, [
      ['Två förändringar', [
        { p: { p: '10,20,30,40,50', q: '10,20,30,40,50', T: '=p-q-p*q/100' }, v: 'T<0', t: 'Ett pris höjs först med {p} % och sänks sedan med {q} %. Hur många procent har priset sänkts totalt?', s: '{n(-T)} %', l: '{n(1+p/100)} · {n(1-q/100)} = {n(1+T/100)}', f: [['{n(abs(p-q))} %', 'Räknar som om procenten gäller samma belopp'], ['{p+q} %', 'Adderar procentsatserna']] }]],
      ['Ränta på ränta', [
        { p: { P: '1000,2000,5000,10000', r: '2..6', y: '2,3', X: '=P*(1+r/100)^y' }, t: 'Du sätter in {st(P)} kr på ett konto med {r} % ränta per år. Hur mycket finns på kontot efter {y} år? Avrunda till hela kronor.', s: '{st(floor(X+1/2))} kr', l: '{st(P)} · {n(1+r/100)}⟪{y}⟫ ≈ {st(floor(X+1/2))}', f: [['{st(P+P*r*y/100)} kr', 'Räknar med samma ränta i kronor varje år'], ['{st(P+P*r/100)} kr', 'Räknar bara med ett år']] }]]]),

    mal('p9-enhet', '9', 'Procent', 'Procentenheter, promille och ppm', LOS, [
      ['Procentenheter', [
        { p: { a: '4,5,8,10,20,25,40', k: '10,20,25,50', b: '=a+a*k/100' }, v: 'b==floor(b)', t: 'Ett parti ökar från {a} % till {b} % av rösterna. Hur stor är ökningen i procentenheter?', s: '{b-a} procentenheter', l: '{b} − {a} = {b-a} procentenheter', f: [['{k} procentenheter', 'Räknar ut ökningen i procent'], ['{b} procentenheter', 'Svarar med den nya andelen']] },
        { p: { a: '4,5,8,10,20,25,40', k: '10,20,25,50', b: '=a+a*k/100' }, v: 'b==floor(b) && b-a!=k', t: 'Ett parti ökar från {a} % till {b} % av rösterna. Hur stor är ökningen i procent?', s: '{k} %', l: '⟦{b-a}|{a}⟧ = {n(k/100)} = {k} %', f: [['{b-a} %', 'Svarar med ökningen i procentenheter'], ['{b} %', 'Svarar med den nya andelen']] }]],
      ['Promille', [
        { p: { a: '2..9', N: '2000,3000,5000,8000,20000' }, t: 'Hur mycket är {a} promille av {st(N)}?', s: '{a*N/1000}', l: '⟦{a}|1000⟧ · {st(N)} = {a*N/1000}', f: [['{st(a*N/100)}', 'Räknar med procent'], ['{n(a*N/10000)}', 'Räknar med tiotusendelar']] }]],
      ['Ppm', [
        { p: { a: '2..60', N: '1,2,3,5' }, t: 'Hur många gram är {a} ppm av {N} ton?', s: '{a*N} g', l: '{N} ton = {N} · 10⟪6⟫ g. En ppm är en miljondel.', f: [['{st(a*N*1000)} g', 'Räknar med promille'], ['{n(a*N/1000)} g', 'Svarar i kilogram']] }]]]),

    mal('g9-pyth', '9', 'Geometri', 'Pythagoras sats', LOS, [
      ['Beräkna hypotenusan', [
        { p: { u: '1,2,3,4', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,if(u==3,8,7)))', b: '=k*if(u==1,4,if(u==2,12,if(u==3,15,24)))', c: '=k*if(u==1,5,if(u==2,13,if(u==3,17,25)))' }, t: 'I en rätvinklig triangel är kateterna {a} cm och {b} cm. Hur lång är hypotenusan?', s: '{c} cm', l: '{a}² + {b}² = {a*a+b*b}\n√{a*a+b*b} = {c}', f: [['{a+b} cm', 'Adderar kateterna'], ['{a*a+b*b} cm', 'Glömmer att dra roten ur']] }]],
      ['Beräkna en katet', [
        { p: { u: '1,2,3,4', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,if(u==3,8,7)))', b: '=k*if(u==1,4,if(u==2,12,if(u==3,15,24)))', c: '=k*if(u==1,5,if(u==2,13,if(u==3,17,25)))' }, t: 'I en rätvinklig triangel är hypotenusan {c} cm och den ena kateten {b} cm. Hur lång är den andra kateten?', s: '{a} cm', l: '{c}² − {b}² = {a*a}\n√{a*a} = {a}', f: [['{c-b} cm', 'Subtraherar sidorna'], ['{a*a} cm', 'Glömmer att dra roten ur']] }]]]),

    mal('g9-skala', '9', 'Geometri', 'Längdskala, areaskala och volymskala', LOS, [
      ['Längdskala', [
        { p: { a: '2..12', S: '10000,20000,50000' }, t: 'En karta har skalan 1:{st(S)}. Avståndet på kartan är {a} cm. Hur långt är det i verkligheten?', s: '{n(a*S/100000)} km', l: '{a} · {st(S)} cm = {st(a*S)} cm = {n(a*S/100000)} km', f: [['{n(a*S/10000)} km', 'Omvandlar fel från cm till km'], ['{n(a*S/1000000)} km', 'Omvandlar fel från cm till km']] },
        { p: { a: '2..12', S: '10000,20000,50000' }, t: 'En karta har skalan 1:{st(S)}. I verkligheten är det {n(a*S/100000)} km. Hur långt är det på kartan?', s: '{a} cm', l: '{n(a*S/100000)} km = {st(a*S)} cm\n⟦{st(a*S)}|{st(S)}⟧ = {a}', f: [['{n(a/10)} cm', 'Omvandlar fel från km till cm'], ['{a*10} cm', 'Omvandlar fel från km till cm']] }]],
      ['Areaskala', [
        { p: { A: '2..20', k: '3,4,5,10' }, t: 'En figur med arean {A} cm² förstoras så att alla längder blir {k} gånger så långa. Hur stor blir arean?', s: '{st(A*k*k)} cm²', l: 'Areaskalan är {k}² = {k*k}\n{k*k} · {A} = {A*k*k}', f: [['{A*k} cm²', 'Använder längdskalan för arean'], ['{st(A*k*k*k)} cm²', 'Använder volymskalan']] }]],
      ['Volymskala', [
        { p: { V: '2..20', k: '2,3,4,5,10' }, t: 'En kropp med volymen {V} cm³ förstoras så att alla längder blir {k} gånger så långa. Hur stor blir volymen?', s: '{st(V*k*k*k)} cm³', l: 'Volymskalan är {k}³ = {k*k*k}\n{k*k*k} · {V} = {V*k*k*k}', f: [['{V*k} cm³', 'Använder längdskalan för volymen'], ['{V*k*k} cm³', 'Använder areaskalan']] }]]]),

    mal('g9-likf', '9', 'Geometri', 'Likformighet', LOS, [
      ['Beräkna en sida', [
        { p: { a: '2..8', b: '3..12', h: '3,4,5,6' }, v: 'a!=b && a*h%2==0 && b*h%2==0', t: 'Två trianglar är likformiga. Den lilla har sidorna {a} cm och {b} cm. Den stora har sidan {a*h/2} cm, som motsvarar {a} cm. Hur lång är sidan som motsvarar {b} cm?', s: '{b*h/2} cm', l: '⟦{a*h/2}|{a}⟧ = {n(h/2)}\n{n(h/2)} · {b} = {b*h/2}', f: [['{b+a*h/2-a} cm', 'Adderar skillnaden i stället för att multiplicera'], ['{n(b/(h/2))} cm', 'Dividerar med skalan i stället för att multiplicera']] }]]]),

    mal('f9-funk', '9', 'Samband', 'Funktioner', BERAKNA, [
      ['Beräkna funktionens värde', [
        { p: { a: '2..9', b: '-9..9', x: '2..8' }, v: 'b!=0', t: 'f({x}) när f(x) = {pol(a,b)}', s: '{n(a*x+b)}', l: '{a} · {x}{pn(b)} = {n(a*x+b)}', f: [['{n(10*a+x+b)}', 'Sätter in {x} som en siffra: {a}x blir {10*a+x}'], ['{n((a+b)*x)}', 'Lägger ihop {a}x och talet innan multiplikationen']] },
        { p: { a: '2..6', b: '-9..9', x: '2..5' }, t: 'f(−{x}) när f(x) = {pol(a,b)}', s: '{n(b-a*x)}', l: '{a} · (−{x}){pn(b)} = {n(b-a*x)}', f: [['{n(a*x+b)}', 'Tappar minustecknet'], ['{n(a-x+b)}', 'Adderar i stället för att multiplicera']] }]],
      ['Hitta x när värdet är känt', [
        { p: { a: '2..9', b: '-9..9', x: '2..9' }, v: 'b!=0', t: 'f(x) = {pol(a,b)}. För vilket x är f(x) = {n(a*x+b)}?', s: 'x = {x}', l: '{pol(a,b)} = {n(a*x+b)}\n{a}x = {a*x}\nx = {x}', f: [['x = {a*x}', 'Glömmer att dividera med {a}'], ['x = {n(a*(a*x+b)+b)}', 'Sätter in värdet som x']] }], 'Lös problemet.']]),

    mal('f9-linje', '9', 'Samband', 'Räta linjens ekvation', 'Vilket är k-värdet och m-värdet?', [
      ['Läs av k och m', [
        { p: { k: '-6..6', m: '-9..9' }, v: 'k!=0 && m!=0 && k!=m && k!=-m', t: 'y = {x(k)}{pn(m)}', s: 'k = {n(k)} och m = {n(m)}', f: [['k = {n(m)} och m = {n(k)}', 'Byter plats på k och m'], ['k = {n(k)} och m = {n(-m)}', 'Får fel tecken på m'], ['k = {n(-k)} och m = {n(m)}', 'Får fel tecken på k']] }]],
      ['Lutning från två punkter', [
        { p: { x: '0..4', y: '0..6', d: '2..4', k: '-4..4' }, v: 'k!=0 && abs(k)!=1', t: 'En rät linje går genom ({x}; {y}) och ({x+d}; {n(y+k*d)}).', s: 'k = {n(k)}', l: '⟦{n(y+k*d)} − {y}|{x+d} − {x}⟧ = {n(k)}', f: [['k = {r(1/k)}', 'Dividerar ändringen i x med ändringen i y'], ['k = {n(k*d)}', 'Räknar bara ut ändringen i y'], ['k = {n(-k)}', 'Får fel tecken']] }], 'Vilken är linjens lutning?'],
      ['Ekvation från två punkter', [
        { p: { m: '-6..8', d: '2..4', k: '-4..4' }, v: 'k!=0 && m!=0 && m!=k', t: 'En rät linje går genom (0; {n(m)}) och ({d}; {n(m+k*d)}).', s: 'y = {x(k)}{pn(m)}', l: 'm = {n(m)}\nk = ⟦{n(k*d)}|{d}⟧ = {n(k)}', f: [['y = {x(m)}{pn(k)}', 'Byter plats på k och m'], ['y = {x(k*d)}{pn(m)}', 'Glömmer att dividera med ändringen i x'], ['y = {x(k)}', 'Glömmer m-värdet']] }], 'Vilken är linjens ekvation?']]),

    mal('st9-lada', '9', 'Statistik', 'Låddiagram', 'Räkna ut.', [
      ['Median och kvartiler', [
        { p: { a: '1..5', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: 'Undre kvartil, median och övre kvartil för {a}, {b}, {c}, {d}, {e}, {f}, {g}', s: '{b}, {d} och {f}', f: [['{a}, {d} och {g}', 'Blandar ihop kvartilerna med minsta och största värdet'], ['{c}, {d} och {e}', 'Tar talen bredvid medianen']] }]],
      ['Kvartilavstånd', [
        { p: { a: '1..5', b: 'a+1..a+3', c: 'b+1..b+3', d: 'c+1..c+3', e: 'd+1..d+3', f: 'e+1..e+3', g: 'f+1..f+4' }, t: 'Kvartilavståndet för {a}, {b}, {c}, {d}, {e}, {f}, {g}', s: '{f-b}', l: 'Övre kvartil {f}, undre kvartil {b}\n{f} − {b} = {f-b}', f: [['{g-a}', 'Räknar ut variationsbredden'], ['{n(e-c)}', 'Tar talen bredvid medianen'], ['{d}', 'Svarar med medianen']] }]]])
  ];
  /* Ordna efter årskurs. Inom årskursen behålls ordningen, med algebran först. */
  const alla = [...lista, ...fler];
  return ['7', '8', '9'].flatMap(ak => alla.filter(m => m.ak === ak));
})();
if (typeof module !== 'undefined') module.exports = Mallar;
