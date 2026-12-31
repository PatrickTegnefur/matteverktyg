/* Träningen i huvudräkning. Själva passet sköts av ../gemensamt/traningspass.js, här finns det som hör till talen. */
const FORMNAMN = { p: 'Addition', m: 'Subtraktion', b: 'Blandat' };
const Trana = (() => {
  /* I Blandat övas oftast det räknesätt som sitter sämst för talet */
  function uppgift(id, form) {
    if (form !== 'b') return Huvud.uppgift(id, form);
    const l = Traning.blanda(Minne.former.filter(f => Huvud.finns(id, f))), n = f => Minne.val[f][id]?.n || 0;
    return Huvud.uppgift(id, Math.random() < .7 ? l.sort((a, b) => n(a) - n(b))[0] : l[0]);
  }
  const uttryck = (u, [r]) => Huvud.text(u, r).replace('Hälften av', '<span class="ord">Hälften av</span>');
  return Traningspass({
    minne: Minne, alla: Huvud.alla, formnamn: FORMNAMN, uppgift, uttryck,
    facit: (u, fet) => Huvud.text(u, fet ? `<b>${u.v}</b>` : u.v),
    visa: (id, form) => { const u = Huvud.exempel(id, Huvud.finns(id, form) ? form : 'm'); return Huvud.text(u, u.v); },
    fraga: u => u.sort === 'saknad' ? `${u.a} plus vad är ${u.b}?` : u.sort === 'halv' ? `Vad är hälften av ${u.a}?` : `Vad är ${Huvud.text(u, '').replace(' = ', '')}?`,
    ledtrad: u => Huvud.knep(u).text,
    fel: (u, [s]) => `${Huvud.fel(u, s)} ${Huvud.knep(u).text}`,
    bild: Bild.knep, karta: Bild.karta
  });
})();
