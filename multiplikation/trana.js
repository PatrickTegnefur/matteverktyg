/* Träningen i multiplikationstabellen. Själva passet sköts av ../gemensamt/traningspass.js, här finns det som hör till talen. */
const Trana = (() => {
  const blad = p => { let [a, b] = Tal.delar(p); if (Math.random() < .5) [a, b] = [b, a]; return { p, a, b }; };
  /* sort: gang = 7 · 8, saknad = 7 · ? = 56, div = 56 delat med 7. x är ett par eller, i Fyrtio uppgifter, två faktorer i given ordning. */
  function uppgift(x, form) {
    const f = form === 'b' ? (Math.random() < .5 ? 'g' : 'd') : form, q = Array.isArray(x) ? { p: Tal.par(...x), a: x[0], b: x[1] } : blad(x);
    const sort = f === 'g' ? 'gang' : Math.random() < .5 ? 'saknad' : 'div';
    return { ...q, f, sort, v: f === 'g' ? q.a * q.b : q.b, c: q.a * q.b };
  }
  const uttryck = (q, [r]) => q.sort === 'gang' ? `${q.a} · ${q.b} = ${r}` : q.sort === 'saknad' ? `${q.a} · ${r} = ${q.c}` : `${Bild.brak(q.c, q.a)} = ${r}`;
  const tabell = q => `${Tal.ANS[q.a].toLowerCase()}s tabell`;
  const knepet = q => { const k = Tal.knep(q.a, q.b); return k.led ? `${k.namn}: ${k.led}.` : `${k.namn}.`; };
  function ledtrad(q) {
    const k = Tal.knep(q.a, q.b), x = q.b > 5 ? 5 : 2;
    return q.f === 'g' ? `${k.namn}.${k.start ? ` Börja med ${k.start}.` : ''}` : `Tänk på ${tabell(q)}. ${q.a} · ${x} = ${q.a * x}. Hur långt är det kvar till ${q.c}?`;
  }
  return Traningspass({
    minne: Minne, alla: () => Tal.ALLA, formnamn: { g: 'Gånger', d: 'Baklänges' }, uppgift, uttryck, ledtrad,
    facit: (q, fet) => uttryck(q, [fet ? `<b>${q.v}</b>` : q.v]),
    visa: p => { const { a, b } = blad(p); return `${a} · ${b} = ${a * b}`; },
    fraga: q => q.sort === 'gang' ? `Vad är ${q.a} · ${q.b}?` : q.sort === 'saknad' ? `${q.a} gånger vad är ${q.c}?` : `Vad är ${q.c} delat med ${q.a}?`,
    fel: (q, [s]) => q.f === 'g' ? `Inte ${s}. ${knepet(q)} Vad blir det?` : `Inte ${s}. Tänk på ${tabell(q)}: ${q.a} · ? = ${q.c}.`,
    bild: (q, fel) => q.f === 'g' || fel > 1 ? Bild.rektangel(q.a, q.b) : '',
    karta: Bild.karta,
    prov: { namn: 'Fyrtio uppgifter', felnamn: 'Felen från Fyrtio uppgifter', form: 'g', adress: 'fyrtio', lista: Tal.fyrtio }
  });
})();
