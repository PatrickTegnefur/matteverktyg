/* Träningen i bråk, decimaltal och procent. Själva passet sköts av ../gemensamt/traningspass.js, här finns det som hör till talen. */
const FORMNAMN = { bp: 'Bråk och procent', bd: 'Bråk och decimaltal', dp: 'Decimaltal och procent', b: 'Blandat' };
const Trana = (() => {
  /* I Blandat övas oftast det par som sitter sämst för talet */
  function uppgift(id, form) {
    if (form !== 'b') return Omv.uppgift(id, form);
    const l = Traning.blanda(Minne.former.filter(f => Omv.finns(id, f))), n = f => Minne.val[f][id]?.n || 0;
    return Omv.uppgift(id, Math.random() < .7 ? l.sort((a, b) => n(a) - n(b))[0] : l[0]);
  }
  const fraga = u => Omv.text(u.p, u.fran, true), I = { b: 'bråk', d: 'decimaltal', p: 'procent' };
  const uttryck = (u, r) => `${fraga(u)} ${Omv.tecken(u.p, u.till)} ${u.till === 'b' ? Omv.brak(...r) : r[0] + (u.till === 'p' ? '%' : '')}`;
  return Traningspass({
    minne: Minne, alla: Omv.alla, formnamn: FORMNAMN, uppgift, uttryck, prova: Omv.prova, ledtrad: Omv.knep, hojd: .82,
    facit: u => `${fraga(u)} ${Omv.tecken(u.p, u.till)} ${Omv.text(u.p, u.till)}`,
    visa: (id, form) => { const [a, b] = Omv.FORMER[form] || Omv.FORMER.bp; return `${Omv.text(id, a)} ${Omv.tecken(id, b)} ${Omv.text(id, b)}`; },
    fraga: u => `Vad är ${fraga(u)} ${u.till === 'b' ? 'som bråk' : `i ${I[u.till]}`}?`,
    fel: (u, svar) => `${Omv.egentligen(u, svar)} ${Omv.knep(u)}`,
    bild: Bild.knep, karta: Bild.karta
  });
})();
