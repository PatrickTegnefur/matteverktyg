/* Det som arbetsbladen har utöver rutinuppgifterna: lösta exempel och textproblem, ett block per mål.
   Mallarna skrivs som i uppgifter/motor.js.

   exempel   ett per delmål. l är lösningen, en rad per steg: "uträkning ¦ förklaring".
             k är kontrollen, där lösningen sätts in i uppgiften.
   text      textproblem. kraver är delmålet som eleven behöver ha tränat på: problemet kommer bara med om det finns på bladet. */
const Innehall = {
  'a8-ekv': {
    exempel: {
      'a8-ekv-1': {
        p: { c: '2..4', m: '2..4', a: '=c+m', x: '3..7', b: '2..9', d: '=m*x+b' },
        t: '{a}x + {b} = {c}x + {d}', s: 'x = {x}',
        l: '{a-c}x + {b} = {d} ¦ Subtrahera {c}x från båda leden, så att x bara finns i ett led.\n{a-c}x = {d-b} ¦ Subtrahera {b} från båda leden.\nx = ⟦{d-b}|{a-c}⟧ ¦ Dividera båda leden med {a-c}.\nx = {x} ¦ ',
        k: 'Vänster led: {a} · {x} + {b} = {a*x+b}\nHöger led: {c} · {x} + {d} = {c*x+d}'
      },
      'a8-ekv-2': {
        p: { b: '2..4', c: '2..4', x: '2..6', a: '5..19', d: '=(b+c)*x-a' }, v: 'd>0 && a!=d',
        t: '{a} − {b}x = {c}x − {d}', s: 'x = {x}',
        l: '{a} = {b+c}x − {d} ¦ Addera {b}x till båda leden, så att den negativa x-termen försvinner.\n{a+d} = {b+c}x ¦ Addera {d} till båda leden.\n⟦{a+d}|{b+c}⟧ = x ¦ Dividera båda leden med {b+c}.\nx = {x} ¦ Leden får byta plats.',
        k: 'Vänster led: {a} − {b} · {x} = {n(a-b*x)}\nHöger led: {c} · {x} − {d} = {n(c*x-d)}'
      },
      'a8-ekv-3': {
        p: { c: '2..3', m: '2..3', a: '=c+m', x: '3..8', b: '1..5', d: '=m*x+a*b' },
        t: '{a}(x + {b}) = {c}x + {d}', s: 'x = {x}',
        l: '{a}x + {a*b} = {c}x + {d} ¦ Multiplicera {a} med båda termerna i parentesen.\n{a-c}x + {a*b} = {d} ¦ Subtrahera {c}x från båda leden.\n{a-c}x = {d-a*b} ¦ Subtrahera {a*b} från båda leden.\nx = ⟦{d-a*b}|{a-c}⟧ ¦ Dividera båda leden med {a-c}.\nx = {x} ¦ ',
        k: 'Vänster led: {a} · ({x} + {b}) = {a*(x+b)}\nHöger led: {c} · {x} + {d} = {c*x+d}'
      },
      'a8-ekv-4': {
        p: { b: '2..4', d: '2..3', m: '2..3', a: '=b+d+m', x: '3..8', c: '2..9', e: '=m*x-c' }, v: 'e>0',
        t: '{a}x − ({b}x + {c}) = {d}x + {e}', s: 'x = {x}',
        l: '{a}x − {b}x − {c} = {d}x + {e} ¦ Minustecknet gäller hela parentesen. Båda termerna i den byter tecken.\n{a-b}x − {c} = {d}x + {e} ¦ Förenkla vänster led.\n{m}x − {c} = {e} ¦ Subtrahera {d}x från båda leden.\n{m}x = {e+c} ¦ Addera {c} till båda leden.\nx = ⟦{e+c}|{m}⟧ ¦ Dividera båda leden med {m}.\nx = {x} ¦ ',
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
