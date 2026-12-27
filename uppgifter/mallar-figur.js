if (typeof require !== 'undefined' && typeof Mallar === 'undefined') { globalThis.Algebra = require('./mallar.js'); globalThis.Mallar = require('./mallar-fler.js'); }
/* Delmål där uppgiften har en figur. De läggs sist i målen från mallar.js och mallar-fler.js, eller blir egna mål.
   fig är figuren: { typ, … }. Talen fylls i på samma sätt som i texten. Figurerna och deras inställningar finns i figurer.js. */
(() => {
  const FIG = 'Använd figuren.', DEC = 'Använd figuren. Svara med en decimal.', KVAR2 = 'Räknar bara med de sidor som har mått', LAGESAF = 'Blandar ihop vilken vinkel som är lika stor';
  /* Pythagoreiska tripplar: a och b kateter, c hypotenusa */
  const TRIPPEL = { u: '1,2,3', k: '1,2,3', a: '=k*if(u==1,3,if(u==2,5,8))', b: '=k*if(u==1,4,if(u==2,12,15))', c: '=k*if(u==1,5,if(u==2,13,17))' };

  /* Nya delmål i mål som redan finns */
  const till = {
    'g7-vinkel': [
      ['Vinkel i en triangel, med figur', [
        { p: { a: '35..100', b: '35..100', c: '=180-a-b' }, v: 'c>=30 && c!=90 && a!=90 && b!=90 && a!=b', t: 'Hur stor är vinkeln\u00a0x?', s: '{c}°', l: '180° − {a}° − {b}° = {c}°', fig: { typ: 'tri', vA: '{a}', vB: '{b}', vt: '{a}°;{b}°;x' }, f: [['{360-a-b}°', 'Räknar med att vinkelsumman är 360°'], ['{a+b}°', 'Adderar de två vinklarna'], ['{180-a}°', 'Drar bara bort en av vinklarna']] }]],
      ['Vinkel vid en rät linje, med figur', [
        { p: { a: '35..145' }, v: 'a!=90', t: 'Hur stor är vinkeln\u00a0x?', s: '{180-a}°', l: '180° − {a}° = {180-a}°', fig: { typ: 'angl', a1: '{a}', a2: '{180-a}', rot: '0', deg: '0', l1: '{a}°', l2: 'x' }, f: [['{360-a}°', 'Räknar med ett helt varv i stället för ett halvt'], ['{a}°', 'Tror att vinklarna är lika stora']] }]],
      ['Vinklar vid parallella linjer', [
        { p: { a: '40..70', n: '5,7' }, t: 'De två vågräta linjerna är parallella. Hur stor är vinkeln\u00a0x?', s: '{a}°', l: 'Vinklarna är lika stora.', fig: { typ: 'parl', th: '{a}', lab: '1,{n}', xs: '{n}', par: '1' }, f: [['{180-a}°', LAGESAF], ['{90-a}°', 'Räknar med att vinklarna är 90° tillsammans']] },
        { p: { a: '40..70', n: '6,8' }, t: 'De två vågräta linjerna är parallella. Hur stor är vinkeln\u00a0x?', s: '{180-a}°', l: '180° − {a}° = {180-a}°', fig: { typ: 'parl', th: '{a}', lab: '1,{n}', xs: '{n}', par: '1' }, f: [['{a}°', LAGESAF], ['{90-a}°', 'Räknar med att vinklarna är 90° tillsammans']] }]]],
    'g7-omkr': [
      ['Med figur', [
        { p: { b: '3..9', a: 'b+1..b+7' }, v: 'a*b!=2*a+2*b', t: 'Hur stor är omkretsen?', s: '{2*(a+b)} cm', l: '{a} + {b} + {a} + {b} = {2*(a+b)}', fig: { typ: 'rect', w: '{a}', h: '{b}' }, f: [['{a+b} cm', KVAR2], ['{a*b} cm', 'Räknar ut arean']] },
        { p: { a: '5..12', b: '5..12', c: '5..12' }, v: 'a+b>c+4 && a+c>b+4 && b+c>a+4 && a!=b', t: 'Hur stor är omkretsen?', s: '{a+b+c} cm', l: '{a} + {b} + {c} = {a+b+c} cm', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}' }, f: [['{b+c} cm', 'Glömmer en sida'], ['{n(b*c/2)} cm', 'Försöker räkna ut arean']] }]],
      ['Sammansatt figur', [
        { p: { w: '7..12', h: '5..9', x: '3..w-3', y: '2..h-2' }, t: 'Hur stor är omkretsen? Alla hörn är räta.', s: '{2*(w+h)} cm', l: 'Sidorna utan mått är {w-x} cm och {h-y} cm.\n{w} + {y} + {w-x} + {h-y} + {x} + {h} = {2*(w+h)}', fig: { typ: 'lform', w: '{w}', h: '{h}', iw: '{x}', ih: '{y}' }, f: [['{w+h+x+y} cm', KVAR2], ['{w*h-(w-x)*(h-y)} cm', 'Räknar ut arean']] }]]],
    'g7-area': [
      ['Triangel med figur', [
        { p: { b: '6..12', h: '3..8', x: '1..b-1' }, v: 'x!=b/2 && b*h%2==0 && b>h+1', t: 'Hur stor är arean?', s: '{b*h/2} cm²', l: '⟦{b} · {h}|2⟧ = {b*h/2}', fig: { typ: 'trih', b: '{b}', h: '{h}', fot: '{x}' }, f: [['{b*h} cm²', 'Glömmer att dela på två'], ['{b+h} cm²', 'Adderar basen och höjden']] },
        { p: TRIPPEL, t: 'Hur stor är arean?', s: '{a*b/2} cm²', l: '⟦{a} · {b}|2⟧ = {a*b/2}', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}', bs: '2' }, f: [['{a*b} cm²', 'Glömmer att dela på två'], ['{n(b*c/2)} cm²', 'Använder den längsta sidan som höjd'], ['{a+b+c} cm²', 'Räknar ut omkretsen']] }]],
      ['Parallellogram med figur', [
        { p: { h: '3..7', s: 'h+1..h+2', b: 's+1..12' }, t: 'Hur stor är arean?', s: '{b*h} cm²', l: '{b} · {h} = {b*h}', fig: { typ: 'para', b: '{b}', s: '{s}', hojd: '{h}' }, f: [['{b*s} cm²', 'Använder sidan i stället för höjden'], ['{n(b*h/2)} cm²', 'Delar på två som för en triangel'], ['{2*(b+s)} cm²', 'Räknar ut omkretsen']] }]],
      ['Sammansatt figur', [
        { p: { w: '7..12', h: '5..9', x: '3..w-3', y: '2..h-2' }, t: 'Hur stor är arean? Alla hörn är räta.', s: '{w*y+x*(h-y)} cm²', l: '{w} · {y} + {x} · {h-y} = {w*y+x*(h-y)}', fig: { typ: 'lform', w: '{w}', h: '{h}', iw: '{x}', ih: '{y}' }, f: [['{w*h} cm²', 'Räknar som om figuren var en hel rektangel'], ['{w*y+x*h} cm²', 'Räknar en del av figuren två gånger'], ['{2*(w+h)} cm²', 'Räknar ut omkretsen']] }]]],
    'g7-volym': [
      ['Rätblock med figur', [
        { p: { d: '2..5', w: 'd+1..8', h: '2..6' }, v: 'h!=w && h!=d', t: 'Hur stor är volymen?', s: '{w*d*h} cm³', l: '{w} · {d} · {h} = {w*d*h}', fig: { typ: 'box', w: '{w}', d: '{d}', h: '{h}' }, f: [['{w+d+h} cm³', 'Adderar sidorna'], ['{2*(w*d+w*h+d*h)} cm³', 'Räknar ut begränsningsytan'], ['{w*d} cm³', 'Räknar bara ut basytan']] },
        { p: { d: '2..5', w: 'd+1..8', h: '2..6' }, v: 'h!=w && h!=d', t: 'Hur stor är begränsningsytan?', s: '{2*(w*d+w*h+d*h)} cm²', l: '2 · ({w*d} + {w*h} + {d*h}) = {2*(w*d+w*h+d*h)}', fig: { typ: 'box', w: '{w}', d: '{d}', h: '{h}' }, f: [['{w*d*h} cm²', 'Räknar ut volymen'], ['{w*d+w*h+d*h} cm²', 'Räknar bara med de tre ytor som syns']] }]]],
    'g8-cirkel': [
      ['Med figur', [
        { p: { r: '2..12' }, v: 'r!=2', t: 'Hur stor är cirkelns area?', s: '{dec(pi*r*r,1)} cm²', l: 'π · {r}² ≈ {dec(pi*r*r,1)}', fig: { typ: 'circ', r: '{r}', lr: '{r} cm' }, f: [['{dec(2*pi*r,1)} cm²', 'Räknar ut omkretsen'], ['{dec(pi*4*r*r,1)} cm²', 'Tror att måttet är diametern i kvadrat']] },
        { p: { d: '6..24' }, v: 'd%2==0', t: 'Hur stor är cirkelns area?', s: '{dec(pi*d*d/4,1)} cm²', l: 'r = {d/2} cm\nπ · {d/2}² ≈ {dec(pi*d*d/4,1)}', fig: { typ: 'circ', r: '{d/2}', lr: '{d} cm', mt: '2' }, f: [['{dec(pi*d*d,1)} cm²', 'Använder diametern som radie'], ['{dec(pi*d,1)} cm²', 'Räknar ut omkretsen']] }], DEC]],
    'g8-comkr': [
      ['Med figur', [
        { p: { r: '3..12' }, t: 'Hur stor är cirkelns omkrets?', s: '{dec(2*pi*r,1)} cm', l: '2 · π · {r} ≈ {dec(2*pi*r,1)}', fig: { typ: 'circ', r: '{r}', lr: '{r} cm' }, f: [['{dec(pi*r,1)} cm', 'Använder radien som diameter'], ['{dec(pi*r*r,1)} cm', 'Räknar ut arean']] },
        { p: { d: '5..20' }, t: 'Hur stor är cirkelns omkrets?', s: '{dec(pi*d,1)} cm', l: 'π · {d} ≈ {dec(pi*d,1)}', fig: { typ: 'circ', r: '{n(d/2)}', lr: '{d} cm', mt: '2' }, f: [['{dec(2*pi*d,1)} cm', 'Använder diametern som radie'], ['{dec(pi*d*d/4,1)} cm', 'Räknar ut arean']] }], DEC]],
    'g8-sektor': [
      ['Med figur', [
        { p: { r: '3..12', v: '45,60,90,120' }, t: 'Hur stor är cirkelsektorns area?', s: '{dec(v/360*pi*r*r,1)} cm²', l: '⟦{v}|360⟧ · π · {r}² ≈ {dec(v/360*pi*r*r,1)}', fig: { typ: 'circ', r: '{r}', lr: '{r} cm', ra: '0', sc: '1', s1: '0', s2: '{v}', lv: '{v}°' }, f: [['{dec(pi*r*r,1)} cm²', 'Räknar ut hela cirkelns area'], ['{dec(v/360*2*pi*r,1)} cm²', 'Räknar ut bågens längd']] },
        { p: { r: '3..12', v: '45,60,90,120' }, t: 'Hur lång är cirkelsektorns båge?', s: '{dec(v/360*2*pi*r,1)} cm', l: '⟦{v}|360⟧ · 2 · π · {r} ≈ {dec(v/360*2*pi*r,1)}', fig: { typ: 'circ', r: '{r}', lr: '{r} cm', ra: '0', sc: '1', s1: '0', s2: '{v}', lv: '{v}°', bg: '1' }, f: [['{dec(2*pi*r,1)} cm', 'Räknar ut hela omkretsen'], ['{dec(v/360*pi*r*r,1)} cm', 'Räknar ut sektorns area']] }], DEC]],
    'g8-volym': [
      ['Med figur', [
        { p: { r: '3..7', h: '4..12' }, v: 'h<=2*r', t: 'Hur stor är cylinderns volym?', s: '{dec(pi*r*r*h,1)} cm³', l: 'π · {r}² · {h} ≈ {dec(pi*r*r*h,1)}', fig: { typ: 'cyl', r: '{r}', h: '{h}', rad: '1' }, f: [['{dec(2*pi*r*h,1)} cm³', 'Räknar med omkretsen i stället för basytan'], ['{dec(pi*r*r*h/3,1)} cm³', 'Delar på tre som för en kon']] },
        { p: { r: '3..8', h: '4..12' }, v: '2*h<=3*r', t: 'Hur stor är konens volym?', s: '{dec(pi*r*r*h/3,1)} cm³', l: '⟦π · {r}² · {h}|3⟧ ≈ {dec(pi*r*r*h/3,1)}', fig: { typ: 'cone', r: '{r}', h: '{h}', rad: '1', hm: '2' }, f: [['{dec(pi*r*r*h,1)} cm³', 'Glömmer att dela på tre'], ['{dec(pi*r*r*h/2,1)} cm³', 'Delar på två i stället för tre']] },
        { p: { w: '4..9', d: '3..6', h: '5..10' }, v: 'w*d*h%3==0', t: 'Hur stor är pyramidens volym?', s: '{w*d*h/3} cm³', l: '⟦{w} · {d} · {h}|3⟧ = {w*d*h/3}', gor: FIG, fig: { typ: 'pyr', w: '{w}', d: '{d}', h: '{h}', hm: '2' }, f: [['{w*d*h} cm³', 'Glömmer att dela på tre'], ['{n(w*d*h/2)} cm³', 'Delar på två i stället för tre']] }], DEC]],
    's8-avlas': [
      ['Läs av i en graf', [
        { p: { k: '10,20', x: '2..9', E: '|bullar|glassar|biljetter' }, t: 'Grafen visar priset y kr för x {E}. Hur många får du för {k*x} kr?', s: '{x} {E}', l: 'Gå från {k*x} på y-axeln till linjen och sedan ner till x-axeln.', fig: { typ: 'graf', xmax: '10', xsteg: '1', ymax: '{k*10}', ysteg: '{k}', k: '{k}', m: '0' }, f: [['{x+1} {E}', 'Läser av en ruta fel'], ['{k*x*k} {E}', 'Multiplicerar i stället för att läsa av']] },
        { p: { m: '20,40,60', k: '10,20', x: '2..8' }, v: 'k*x+m<=200', t: 'Grafen visar priset y kr för x km med taxi. Hur långt kommer du för {k*x+m} kr?', s: '{x} km', l: 'Gå från {k*x+m} på y-axeln till linjen och sedan ner till x-axeln.', fig: { typ: 'graf', xmax: '10', xsteg: '1', ymax: '200', ysteg: '20', k: '{k}', m: '{m}' }, f: [['{n((k*x+m)/k)} km', 'Glömmer startkostnaden'], ['{x+1} km', 'Läser av en ruta fel']] }], FIG]],
    's8-prop': [
      ['Avgör från en graf', [
        { p: { k: '10,20' }, t: 'Är sambandet proportionellt?', s: 'Ja, linjen är rät och går genom origo.', fig: { typ: 'graf', xmax: '10', xsteg: '1', ymax: '200', ysteg: '20', k: '{k}', m: '0' }, f: [['Nej, linjen är inte vågrät.', 'Blandar ihop proportionellt med konstant'], ['Nej, linjen lutar.', 'Tror att en lutning gör att sambandet inte är proportionellt']] },
        { p: { k: '10', m: '20,40,60,80' }, t: 'Är sambandet proportionellt?', s: 'Nej, linjen går inte genom origo.', fig: { typ: 'graf', xmax: '10', xsteg: '1', ymax: '200', ysteg: '20', k: '{k}', m: '{m}' }, f: [['Ja, linjen är rät.', 'Tror att det räcker att linjen är rät'], ['Ja, y ökar när x ökar.', 'Tror att det räcker att y ökar']] }], 'Använd figuren och motivera.']],
    'sa8-upp': [
      ['Träddiagram', [
        { p: { a: '2..6', b: '2..6', N: '=a+b' }, v: 'a!=b', t: 'Du tar två kulor utan att lägga tillbaka. Hur stor är sannolikheten att båda är röda?', s: '{r(a*(a-1)/(N*(N-1)))}', l: '{f(a,N)} · {f(a-1,N-1)} = {f(a*(a-1),N*(N-1))}', fig: { typ: 'tree', tree: 'Röd: {a}/{N}\n  Röd: {a-1}/{N-1}\n  Blå: {b}/{N-1}\nBlå: {b}/{N}\n  Röd: {a}/{N-1}\n  Blå: {b-1}/{N-1}', mk: 'Röd = röd\nBlå = blå', uo: '0', jp: '0', fk: '0' }, f: [['{r((a+a-1)/(N+N-1))}', 'Adderar täljare och nämnare'], ['{r(a/N)}', 'Räknar bara med den första kulan'], ['{r(b*(b-1)/(N*(N-1)))}', 'Följer grenarna för blå kulor']] },
        { p: { a: '2..6', b: '2..6', N: '=a+b' }, v: 'a!=b', t: 'Du tar två kulor utan att lägga tillbaka. Hur stor är sannolikheten att de har olika färg?', s: '{r(2*a*b/(N*(N-1)))}', l: '{f(a*b,N*(N-1))} + {f(b*a,N*(N-1))} = {f(2*a*b,N*(N-1))}', fig: { typ: 'tree', tree: 'Röd: {a}/{N}\n  Röd: {a-1}/{N-1}\n  Blå: {b}/{N-1}\nBlå: {b}/{N}\n  Röd: {a}/{N-1}\n  Blå: {b-1}/{N-1}', mk: 'Röd = röd\nBlå = blå', uo: '0', jp: '0', fk: '0' }, f: [['{r(a*b/(N*(N-1)))}', 'Räknar bara med en av ordningarna'], ['{r(b/(N-1))}', 'Räknar bara med den andra kulan']] }], 'Använd figuren. Svara i enklaste form.']],
    'g9-pyth': [
      ['Med figur', [
        { p: TRIPPEL, t: 'Hur lång är sidan\u00a0x?', s: '{c} cm', l: '{a}² + {b}² = {a*a+b*b}\n√{a*a+b*b} = {c}', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}', lc: 'x', bs: '2' }, f: [['{a+b} cm', 'Adderar kateterna utan att kvadrera'], ['{a*a+b*b} cm', 'Glömmer att dra roten ur']] },
        { p: TRIPPEL, t: 'Hur lång är sidan\u00a0x?', s: '{a} cm', l: '{c}² − {b}² = {a*a}\n√{a*a} = {a}', fig: { typ: 'tri', a: '{a}', b: '{b}', c: '{c}', la: 'x', bs: '2' }, f: [['{c-b} cm', 'Subtraherar utan att kvadrera'], ['{a*a} cm', 'Glömmer att dra roten ur']] }]]],
    'f9-linje': [
      ['Från graf till ekvation', [
        { p: { k: '-3..3', m: '-4..4' }, v: 'k!=0 && m!=0 && k!=m && k!=-m', t: 'Vilken ekvation har linjen?', s: 'y = {x(k)}{pn(m)}', l: 'Linjen skär y-axeln i {n(m)}, så m = {n(m)}.\nNär x ökar med 1 ändras y med {n(k)}, så k = {n(k)}.', fig: { typ: 'grid', xmin: '-5', xmax: '5', ymin: '-5', ymax: '5', glin: 'y={n(k)}x{if(m>0,sym(1),sym(-1))}{n(abs(m))}', ett: '0' }, f: [['y = {x(m)}{pn(k)}', 'Byter plats på k och m'], ['y = {x(-k)}{pn(m)}', 'Får fel tecken på lutningen'], ['y = {x(k)}{pn(-m)}', 'Får fel tecken på m']] }]]],
    'st9-lada': [
      ['Läs av ett låddiagram', [
        { p: { a: '1..4', b: 'a+2..a+4', c: 'b+2..b+4', d: 'c+2..c+5', e: 'd+2..d+4' }, t: 'Vilken är medianen?', s: '{c}', fig: { typ: 'lada', a: '{a}', b: '{b}', c: '{c}', d: '{d}', e: '{e}', max: '20' }, v: 'a+e!=2*c && e<=20', f: [['{n((a+e)/2)}', 'Tar mitten mellan minsta och största värdet'], ['{b}', 'Läser av undre kvartilen']] },
        { p: { a: '1..4', b: 'a+2..a+4', c: 'b+2..b+4', d: 'c+2..c+5', e: 'd+2..d+4' }, v: 'e<=20', t: 'Hur stort är kvartilavståndet?', s: '{d-b}', l: '{d} − {b} = {d-b}', fig: { typ: 'lada', a: '{a}', b: '{b}', c: '{c}', d: '{d}', e: '{e}', max: '20' }, f: [['{e-a}', 'Räknar ut variationsbredden'], ['{d-c}', 'Räknar från medianen']] }]]]
  };

  /* Nya mål */
  const STAPEL = { p: { a: '1..9', b: '1..9', c: '1..9', d: '1..9' }, v: 'a!=b && a!=c && a!=d && b!=c && b!=d && c!=d', fig: { typ: 'stapel', kat: 'Katt;Hund;Fågel;Fisk', val: '{a};{b};{c};{d}', max: '10', steg: '1', yn: 'Antal elever' } };
  const LAGE = { p: { a: '1..6', b: '1..6', c: '1..6', d: '1..6', N: '=a+b+c+d', S: '=b+2*c+3*d' }, fig: { typ: 'stapel', kat: '0;1;2;3', val: '{a};{b};{c};{d}', max: '7', steg: '1', yn: 'Antal elever', xn: 'Antal syskon' } };
  const nya = [
    Algebra.mal('st7-diag', '7', 'Statistik', 'Diagram', FIG, [
      ['Läs av ett stapeldiagram', [
        { ...STAPEL, t: 'Hur många fler elever har valt hund än katt?', v: STAPEL.v + ' && b>a', s: '{b-a}', l: '{b} − {a} = {b-a}', f: [['{b+a}', 'Adderar i stället för att jämföra'], ['{b}', 'Läser bara av den ena stapeln']] },
        { ...STAPEL, t: 'Hur många elever har svarat?', s: '{a+b+c+d}', l: '{a} + {b} + {c} + {d} = {a+b+c+d}', f: [['4', 'Räknar staplarna'], ['{max(max(a,b),max(c,d))}', 'Läser bara av den högsta stapeln']] }]],
      ['Medelvärde från ett diagram', [
        { ...LAGE, v: 'S%N==0 || S*2%N==0 || S*10%N==0', t: 'Vilket är medelvärdet av antalet syskon?', s: '{n(S/N)}', l: '⟦{a} · 0 + {b} · 1 + {c} · 2 + {d} · 3|{N}⟧ = ⟦{S}|{N}⟧ = {n(S/N)}', f: [['{n(N/4)}', 'Räknar ut staplarnas medelhöjd'], ['1,5', 'Räknar medelvärdet av 0, 1, 2 och 3']] }]],
      ['Median och typvärde från ett diagram', [
        { ...LAGE, v: 'N%2==1', t: 'Vilken är medianen för antalet syskon?', s: '{if(a>N/2,0,if(a+b>N/2,1,if(a+b+c>N/2,2,3)))}', l: '{N} elever har svarat. Medianen är värde nummer {(N+1)/2} i storleksordning.', f: [['1,5', 'Tar mitten av 0, 1, 2 och 3'], ['{(N+1)/2}', 'Svarar med platsen i stället för värdet']] },
        { ...LAGE, v: 'c>a && c>b && c>d && c!=2', t: 'Vilket är typvärdet för antalet syskon?', s: '2', f: [['{c}', 'Svarar med hur många elever det är'], ['3', 'Tar det största värdet']] }]]]),
    Algebra.mal('f9-koord', '9', 'Samband', 'Koordinatsystem', FIG, [
      ['Läs av en punkt', [
        { p: { x: '-5..5', y: '-5..5' }, v: 'x!=0 && y!=0 && y!=-1 && y!=-2 && x!=y && x!=-y', t: 'Vilka koordinater har punkten?', s: '({n(x)}; {n(y)})', fig: { typ: 'grid', gpts: 'P({n(x)},{n(y)})' }, f: [['({n(y)}; {n(x)})', 'Byter plats på x och y'], ['({n(-x)}; {n(y)})', 'Får fel tecken på x'], ['({n(x)}; {n(-y)})', 'Får fel tecken på y']] }]],
      ['Hitta det fjärde hörnet', [
        { p: { a: '-5..-2', b: '-5..-2', c: '1..5', d: '1..5' }, v: 'c!=d && a!=b && c!=-a && d!=-b', t: 'A, B och C är hörn i en rektangel. Vilka koordinater har det fjärde hörnet?', s: '({n(a)}; {d})', fig: { typ: 'grid', gpts: 'A({n(a)},{n(b)}) B({c},{n(b)}) C({c},{d})' }, f: [['({d}; {n(a)})', 'Byter plats på x och y'], ['({c}; {d})', 'Svarar med ett hörn som redan finns']] }]]])
  ];

  Object.entries(till).forEach(([id, steg]) => {
    const m = Mallar.find(x => x.id === id), forsta = Math.max(...m.steg.map(s => +s.id.split('-').pop())) + 1;
    steg.forEach((s, i) => m.steg.push({ id: `${id}-${forsta + i}`, namn: s[0], gor: s[2] || FIG, mallar: s[1], figur: true }));
  });
  /* Ett nytt mål hamnar sist i sin årskurs */
  nya.forEach(m => { m.steg.forEach(s => s.figur = true); Mallar.splice(Mallar.findLastIndex(x => x.ak === m.ak) + 1, 0, m); });
})();
if (typeof module !== 'undefined') module.exports = Mallar;
