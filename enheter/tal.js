/* Enheter: omvandlingarna, knepen och felförklaringarna. Vet inget om sidan (gränssnittet står i ../gemensamt/traningsomrade.js).
   Ett tal att lära är ett par, "m-cm". Det som ska sitta är hur många av den mindre enheten det går på den större, så mätetalet är nytt varje gång.
   Formerna: n = till mindre enhet (3 m = 300 cm), u = till större enhet (300 cm = 3 m). */
const Amne = (() => {
  /* [större, mindre, antal på en, mätetal]. Utan egna mätetal används VANLIGA. Lägg till en rad och skriv in paret i FAMILJER för att öva på fler. */
  const VANLIGA = [2, 3, 4, 5, 7, 8, 12, .5, 1.5, 2.5, 3.2, .8], SMA = [2, 3, 5, 7, .5, 1.5, .8], LIKA = [2, 3, 4, 5, 8, 15, 1.5, .5], HELA = [2, 3, 4, 5, 6, 10], N2 = '<sup>2</sup>', N3 = '<sup>3</sup>';
  const PAR = {
    'cm-mm': ['cm', 'mm', 10], 'm-cm': ['m', 'cm', 100], 'm-dm': ['m', 'dm', 10], 'dm-cm': ['dm', 'cm', 10], 'km-m': ['km', 'm', 1000], 'mil-km': ['mil', 'km', 10], 'm-mm': ['m', 'mm', 1000, SMA],
    'kg-g': ['kg', 'g', 1000], 'hg-g': ['hg', 'g', 100], 'kg-hg': ['kg', 'hg', 10], 'ton-kg': ['ton', 'kg', 1000],
    'l-dl': ['l', 'dl', 10], 'dl-cl': ['dl', 'cl', 10], 'l-cl': ['l', 'cl', 100], 'dl-ml': ['dl', 'ml', 100], 'l-ml': ['l', 'ml', 1000],
    'h-min': ['h', 'min', 60, HELA], 'min-s': ['min', 's', 60, HELA], 'dygn-h': ['dygn', 'h', 24, [2, 3, 4, 5, 10]], 'hd-min': ['h', 'min', 60, [.5, .25, .75, 1.5, .1, .2, 2.5]], 'ms-kmh': ['m/s', 'km/h', 3.6, [5, 10, 15, 20, 25, 30]],
    'cm2-mm2': ['cm' + N2, 'mm' + N2, 100], 'dm2-cm2': ['dm' + N2, 'cm' + N2, 100], 'm2-dm2': ['m' + N2, 'dm' + N2, 100], 'm2-cm2': ['m' + N2, 'cm' + N2, 10000, SMA], 'ha-m2': ['ha', 'm' + N2, 10000, SMA],
    'l-dm3': ['l', 'dm' + N3, 1, LIKA], 'cm3-ml': ['cm' + N3, 'ml', 1, LIKA], 'm3-l': ['m' + N3, 'l', 1000, SMA], 'dm3-cm3': ['dm' + N3, 'cm' + N3, 1000, SMA]
  };
  const FAMILJER = [
    ['langd', 'Längd', ['m-cm', 'cm-mm', 'km-m', 'm-dm', 'dm-cm', 'mil-km', 'm-mm']], ['massa', 'Massa', ['kg-g', 'kg-hg', 'hg-g', 'ton-kg']],
    ['volym', 'Volym', ['l-dl', 'dl-cl', 'l-cl', 'dl-ml', 'l-ml']], ['tid', 'Tid och fart', ['h-min', 'min-s', 'dygn-h', 'hd-min', 'ms-kmh']],
    ['area', 'Area', ['cm2-mm2', 'dm2-cm2', 'm2-dm2', 'm2-cm2', 'ha-m2']], ['kubik', 'Kubik och liter', ['l-dm3', 'cm3-ml', 'dm3-cm3', 'm3-l']]
  ];
  const FORMER = { n: 'Till mindre enhet', u: 'Till större enhet' }, finns = () => true, NB = '\u00a0';
  const rund = x => +(+x).toFixed(6), tal = x => { const [h, d] = String(rund(x)).split('.'); return h.replace(/\B(?=(\d{3})+$)/g, NB) + (d ? ',' + d : ''); };
  const SIDA = { 'cm2-mm2': ['cm', 'mm', 10], 'dm2-cm2': ['dm', 'cm', 10], 'm2-dm2': ['m', 'dm', 10], 'm2-cm2': ['m', 'cm', 100], 'ha-m2': ['100 m', 'm', 100] };

  function bygg(id, form, n) {
    const [stor, liten, f] = PAR[id], m = rund(n * f), ner = form === 'n';
    return { p: id, f: form, stor, liten, per: f, n, m, av: ner ? n : m, fran: ner ? stor : liten, till: ner ? liten : stor, v: ner ? m : n, komma: true, max: 6, snabbt: f === 60 || f === 24 || f === 3.6 ? 12000 : 9000 };
  }
  const uppgift = (id, form, slump = Math.random) => { const l = PAR[id][3] || VANLIGA; return bygg(id, form, l[Math.floor(slump() * l.length)]); };
  const EX = { 'hd-min': .75, 'ms-kmh': 10, 'm2-cm2': 3 }, exempel = (id, form) => bygg(id, form, EX[id] || (PAR[id][2] === 1 ? 5 : 3));
  const e = x => `<span class="enhet">${NB}${x}</span>`, svar = u => tal(u.v);
  const uttryck = (u, [r]) => `<span>${tal(u.av)}${e(u.fran)}</span> = <span class="svaret">${r}${e(u.till)}</span>`;
  const ORD = { cm: 'centimeter', mm: 'millimeter', m: 'meter', dm: 'decimeter', km: 'kilometer', mil: 'mil', kg: 'kilogram', g: 'gram', hg: 'hektogram', ton: 'ton', l: 'liter', dl: 'deciliter', cl: 'centiliter', ml: 'milliliter', h: 'timmar', min: 'minuter', s: 'sekunder', dygn: 'dygn', ha: 'hektar', 'm/s': 'meter per sekund', 'km/h': 'kilometer i timmen' };
  const namn = x => ORD[x] || (x.includes(N2) ? 'kvadrat' : 'kubik') + ORD[x.replace(/<.*/, '')];
  const fraga = u => `Hur många ${namn(u.till)} är det?`;

  /* ---------- Knepen ---------- */
  function knep(u) {
    const { p, stor, liten, per, n, m, f } = u, ett = `1${NB}${stor}`, flera = `${tal(per)}${NB}${liten}`, S = SIDA[p];
    const bild = S ? { typ: 'ruta', stor: S[0] === '100 m' ? '100 m' : `1 ${S[0]}`, liten: S[0] === '100 m' ? '' : `${S[2]} ${S[1]}`, nat: S[2] === 10 } : { typ: 'dubbel', stor, liten, per: tal(per), n, nt: f === 'n' ? tal(n) : '?', mt: f === 'n' ? '?' : tal(m) };
    if (per === 1) return { text: `${ett} är precis lika mycket som 1${NB}${liten}. Vad händer då med talet?`, bild };
    const grund = p === 'ha-m2' ? `En hektar är en kvadrat med sidan 100${NB}m: 100 · 100 = ${flera}.` : S ? `${ett} är ${S[2]}${NB}${S[1]} · ${S[2]}${NB}${S[1]} = ${flera}.` : p === 'ms-kmh' ? `Med farten 1${NB}m/s hinner man 3${NB}600${NB}m på en timme, alltså 3,6${NB}km/h.` : `${ett} är ${flera}.`;
    return { text: f === 'n' ? `${grund} Räkna ${tal(n)} · ${tal(per)}.` : p === 'ms-kmh' ? `${grund} Hur många 3,6 går det på ${tal(m)}?` : n < 1 ? `${grund} Hur stor del av ${flera} är ${tal(m)}${NB}${liten}?` : `${grund} Hur många ${flera} går det på ${tal(m)}${NB}${liten}?`, bild };
  }

  /* ---------- Vad som kan ha blivit fel ---------- */
  const las = s => +String(s).replace(',', '.'), nara = (a, b) => Math.abs(a - b) < 1e-9;
  const prova = (u, [s]) => ({ ratt: nara(las(s), u.v) });
  function fel(u, s) {
    const x = las(s), { per, n, m, f, stor, liten, p } = u; if (!(x >= 0)) return `Inte ${s}.`;
    const rot = SIDA[p]?.[2];
    if (rot && nara(x, f === 'n' ? n * rot : m / rot)) return `Med ${rot} omvandlar du längd. En area har två sidor, så det blir ${rot} · ${rot}.`;
    if (per > 1 && f === 'n' && x <= n) return `${liten} är mindre än ${stor}, så det går fler på samma mått.`;
    if (per > 1 && f === 'u' && x >= m) return `${stor} är större än ${liten}, så det går färre på samma mått.`;
    const y = f === 'n' ? x / per : x * per; return nara(y, +y.toFixed(3)) ? `${tal(x)}${NB}${u.till} är ${tal(y)}${NB}${u.fran}.` : `Inte ${tal(x)}${NB}${u.till}.`;
  }
  const kort = (id, form) => { const [s, l, f] = PAR[id], t = id === 'hd-min' ? '0,75 h' : null; return form === 'n' ? [`${t || s} → ${l}`, t ? '45' : `· ${tal(f)}`] : [t ? '45 min → h' : `${l} → ${s}`, t ? '0,75' : f === 1 ? 'lika' : `${tal(f)} på en`]; };
  return { FAMILJER, FORMER, finns, uppgift, exempel, uttryck, svar, fraga, knep, fel, prova, kort };
})();
if (typeof module !== 'undefined') module.exports = Amne;
