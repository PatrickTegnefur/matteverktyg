/* Talområdena på sidan. Varje område har samma delar, så att sidan och metodbladet inte behöver veta vilka tal det gäller.
   Ett nytt område (till exempel procent) läggs till här, med en egen fil som decimaler.js. */
const TECKEN = { add: '+', sub: '−', mul: '·' }, RAKNESATT = { add: 'addition', sub: 'subtraktion', mul: 'multiplikation', div: 'division' };
const Omraden = {
  hel: { ...Metoder, namn: 'Heltal',
    slump: sort => { const s = (x, y) => x + Math.floor(Math.random() * (y - x + 1)); return { add: () => [s(120, 980), s(120, 980)], sub: () => { const b = s(110, 780); return [s(b + 20, 990), b]; }, mul: () => [s(12, 99), s(12, 99)], div: () => { const d = s(2, 9); return [d * s(Math.ceil(110 / d), Math.floor(990 / d)), d]; } }[sort](); } },
  dec: { ...Decimaler, namn: 'Decimaltal' },
  neg: { ...Negativa, namn: 'Negativa tal' },
  brak: { ...Brakmetoder, namn: 'Bråk' }
};
for (const o of Object.values(Omraden)) {
  // Texten om när metoden passar, och exemplen, kommer från exempel.js
  for (const m of Object.values(o.LISTA).flat()) { [m.passar, ...m.exempel] = EXEMPEL[m.id]; m.tal = m.exempel[0]; }
  // Uppgiften som text, med divisionen som stående bråk
  o.text = (sort, [a, b]) => sort === 'div' ? o.brak(a, b) : [a, b].map(o.skriv || o.f).join(` ${TECKEN[sort]} `);
  o.gar = (m, t) => !m.gor(...t).inte;
}
// Så som talet skrivs i en ruta
const rutTal = x => String(x).replace('.', ',').replace('-', '−'), TANGENTER = { hel: 'numeric', dec: 'decimal', neg: 'text', brak: 'numeric' };
/* Ett tal att skriva i: en ruta, eller två rutor med bråkstreck emellan. attribut är till exempel id="met-a". */
const talfalt = (omr, attribut, namn) => {
  const ruta = (a, n, max) => `<input ${a} inputmode="${TANGENTER[omr]}" maxlength="${max}" autocomplete="off" aria-label="${n}" size="4">`;
  return omr === 'brak' ? `<span class="brakfalt" ${attribut}>${ruta('', `${namn}, täljare`, 2)}<i></i>${ruta('', `${namn}, nämnare`, 2)}</span>` : ruta(attribut, namn, 7);
};
const rutorna = e => e.matches('input') ? [e] : [...e.querySelectorAll('input')];
const skrivFalt = (e, v) => { const d = String(v).split('/'); rutorna(e).forEach((r, i) => r.value = i ? d[1] || '1' : rutTal(d[0])); };
/* Ett bråk läses som text, '3/4'. Tom nämnare eller nämnaren 1 betyder ett helt tal. */
const lasFalt = e => { const [t, n] = rutorna(e).map(r => lasTal(r.value || (e.matches('input') ? '' : '1'))); return n === undefined ? t : n === 1 ? String(t) : `${t}/${n}`; };
/* Läser ett tal som någon har skrivit. Både 2,5 och 2.5 går bra, och både - och − som minustecken. */
const lasTal = t => { const s = t.replace(/\s/g, '').replace(',', '.').replace('−', '-'); return /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN; };
