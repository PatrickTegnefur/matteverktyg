/* Räknar med bråk och vet inget om sidan. Används av Bråktavlan och Bråkbrickor. */
const Brak = (() => {
  const sgd = (a, b) => b ? sgd(b, a % b) : a;                       // största gemensamma delare
  const lika = (t1, n1, t2, n2) => t1 * n2 === t2 * n1;
  const html = (t, n) => n === 1 ? String(t) : `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;

  /* Vad delarna heter: Brak.namn(3) är "tredjedelar" */
  const NAMN = { 1: 'hela', 2: 'halvor', 3: 'tredjedelar', 4: 'fjärdedelar', 5: 'femtedelar', 6: 'sjättedelar', 7: 'sjundedelar', 8: 'åttondelar', 9: 'niondelar', 10: 'tiondelar', 11: 'elftedelar', 12: 'tolftedelar',
    14: 'fjortondelar', 15: 'femtondelar', 16: 'sextondelar', 18: 'artondelar', 20: 'tjugondelar', 24: 'tjugofjärdedelar', 30: 'trettiondelar', 36: 'trettiosjättedelar' };
  const namn = n => NAMN[n];

  /* t/n med högst så många decimaler. exakt är false när talet är avrundat. */
  function avrunda(t, n, decimaler) {
    const p = 10 ** decimaler, hela = Math.round(t * p / n);
    return { text: String(hela / p).replace('.', ','), exakt: hela * n === t * p };
  }
  /* "= 0,75 = 75 %" eller "≈ 0,667 ≈ 66,7 %". Talet 1 behöver ingen decimalform. */
  function varde(t, n) {
    const d = avrunda(t, n, 3), p = avrunda(100 * t, n, 1);
    return (t === n ? '' : `${d.exakt ? '=' : '≈'} ${d.text} `) + `${p.exakt ? '=' : '≈'} ${p.text}\u00a0%`;
  }

  /* Skjuter isär etiketter som annars skulle täcka varandra.
     Tar [{ x: önskad mitt, b: bredd }] sorterade på x och ger mittpunkterna. */
  function isar(etiketter, fran, till, lucka) {
    const v = [];                                                    // vänsterkanter
    etiketter.forEach((e, i) => { v[i] = Math.max(e.x - e.b / 2, i ? v[i - 1] + etiketter[i - 1].b + lucka : fran); });
    for (let i = v.length - 1, stopp = till; i >= 0; i--) { v[i] = Math.min(v[i], stopp - etiketter[i].b); stopp = v[i] - lucka; }
    return v.map((x, i) => x + etiketter[i].b / 2);
  }
  return { sgd, lika, html, namn, avrunda, varde, isar };
})();
if (typeof module !== 'undefined') module.exports = Brak;
