/* Koder som tar fram samma uppgifter igen, till exempel A2K7 9QXM 41T.
   Koden innehåller delmålen och ett frö, ett tal som bestämmer slumpen. Inget sparas någon annanstans, så den fungerar på alla datorer.

   Koden pekar på delmålen med deras nummer i listan NUMMER. Därför gäller:
     nya delmål läggs alltid till SIST i listan, och inga tas bort eller byter plats.
   Ändras talen (p, v) i en mall, eller får ett delmål fler mallar, ger gamla koder andra tal än förut. */
const Kod = (() => {
  const NUMMER = ('a7-prio-1 a7-prio-2 a7-prio-3 a7-num-1 a7-num-2 a7-num-3 a7-alg-1 a7-alg-2 a7-alg-3 a7-ekv-1 a7-ekv-2 a7-ekv-3 a7-prob-1 a7-prob-2 a7-foljd-1 ' +
    'a7-foljd-2 a7-foljd-3 t7-brak-1 t7-brak-2 t7-brak-3 t7-brak-4 t7-brak-5 t7-brak-6 t7-brak-7 t7-dec-1 t7-dec-2 p7-del-1 p7-del-2 t7-pos-1 t7-pos-2 ' +
    't7-tio-1 t7-tio-2 t7-avr-1 t7-avr-2 t7-prim-1 t7-prim-2 b7-delen-1 b7-delen-2 b7-form-1 b7-form-2 b7-jamf-1 b7-jamf-2 b7-dec-1 b7-dec-2 p7-andel-1 ' +
    'p7-andel-2 p7-hela-1 p7-hela-2 p7-form-1 p7-form-2 g7-vinkel-1 g7-vinkel-2 g7-vinkel-3 g7-vinkel-4 g7-vinkel-5 g7-vinkel-6 g7-vinkel-7 g7-omkr-1 ' +
    'g7-omkr-2 g7-omkr-3 g7-omkr-4 g7-area-1 g7-area-2 g7-area-3 g7-area-4 g7-area-5 g7-area-6 g7-volym-1 g7-volym-2 g7-volym-3 g7-volym-4 st7-lage-1 ' +
    'st7-lage-2 st7-lage-3 st7-lage-4 st7-diag-1 st7-diag-2 st7-diag-3 a8-teckna-1 a8-teckna-2 a8-teckna-3 a8-teckna-4 a8-varde-1 a8-varde-2 a8-varde-3 ' +
    'a8-forenkla-1 a8-forenkla-2 a8-forenkla-3 a8-forenkla-4 a8-mult-1 a8-mult-2 a8-mult-3 a8-mult-4 a8-mult-5 a8-ekv-1 a8-ekv-2 a8-ekv-3 a8-ekv-4 ' +
    'a8-prob-1 a8-prob-2 a8-prob-3 t8-neg-1 t8-neg-2 t8-neg-3 t8-brak-1 t8-brak-2 t8-brak-3 g8-cirkel-1 g8-cirkel-2 g8-cirkel-3 t8-decmul-1 t8-decmul-2 ' +
    'p8-dah-1 p8-dah-2 p8-dah-3 p8-andr-1 p8-andr-2 p8-ff-1 p8-ff-2 g8-enhet-1 g8-enhet-2 g8-enhet-3 g8-comkr-1 g8-comkr-2 g8-comkr-3 g8-sektor-1 ' +
    'g8-sektor-2 g8-sektor-3 g8-volym-1 g8-volym-2 g8-volym-3 g8-volym-4 g8-volym-5 s8-tabell-1 s8-formel-1 s8-formel-2 s8-avlas-2 s8-avlas-3 s8-prop-1 ' +
    's8-prop-2 s8-prop-3 s8-hast-1 s8-hast-2 s8-hast-3 s8-hast-4 sa8-ber-1 sa8-ber-2 sa8-upp-1 sa8-upp-2 sa8-upp-3 sa8-komb-1 sa8-komb-2 sa8-komb-3 ' +
    't9-prefix-1 t9-prefix-2 t9-grund-1 t9-grund-2 t9-grund-3 t9-grund-4 t9-grund-5 t9-rot-1 t9-rot-2 t9-rot-3 p9-hela-1 p9-hela-2 p9-upp-1 p9-upp-2 ' +
    'p9-enhet-1 p9-enhet-2 p9-enhet-3 g9-pyth-1 g9-pyth-2 g9-pyth-3 g9-skala-1 g9-skala-2 g9-skala-3 g9-likf-1 f9-funk-1 f9-funk-2 f9-linje-1 f9-linje-2 ' +
    'f9-linje-3 f9-linje-4 st9-lada-1 st9-lada-2 st9-lada-3 f9-koord-1 f9-koord-2').split(' ');
  const TECKEN = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', TYPER = ['start', 'exit', 'blad', 'ark'];   // utan I, L, O och U som är lätta att läsa fel
  const FRO = 15, OMSLAG = 32;                                             // bitar i fröet, och hur många varianter en ruta har per frö

  /* Ett tal av en text (FNV-1a) */
  const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const nyttFro = () => Math.floor(Math.random() * 2 ** FRO);
  const kontroll = t => TECKEN[hash(t) % 32];

  /* pass: { typ, fro, poster: [{ steg, flerval, k }] } eller { typ: 'blad', fro, steg: [[id, antal]] }.
     Ett arbetsblad är { typ: 'ark', fro, steg: [[id, antal]], text: antalet textproblem }.
     Med flera mål: { typ: 'ark', fro, blandat, mal: [{ steg: [[id, antal]], text }] }, se skrivMal. Ger null om något saknar nummer. */
  function skriv(pass) {
    let bitar = ''; const lagg = (v, n) => bitar += v.toString(2).padStart(n, '0');
    if (pass.mal) return skrivMal(pass, lagg) ? tecken(bitar) : null;
    const delar = pass.poster || pass.steg, nr = delar.map(d => NUMMER.indexOf(d.steg ?? d[0])); if (nr.includes(-1)) return null;
    lagg(TYPER.indexOf(pass.typ), 2); lagg(delar.length, 4); lagg(pass.fro, FRO);
    delar.forEach((d, i) => {
      if (i) lagg(+(nr[i] === nr[i - 1]), 1);                              // samma delmål som förra kortar koden
      if (nr[i] !== nr[i - 1]) lagg(nr[i], 10);
      if (pass.poster) { lagg(+!!d.flerval, 1); lagg(d.k, 5); } else lagg(d[1], 5);
    });
    if (pass.typ === 'ark') lagg(pass.text, 5);
    return tecken(bitar);
  }
  function tecken(bitar) {
    const t = bitar.match(/.{1,5}/g).map(b => TECKEN[parseInt(b.padEnd(5, '0'), 2)]).join('');
    return (t + kontroll(t)).match(/.{1,4}/g).join(' ');
  }
  /* Flera mål känns igen på att antalet delmål är 0. Delmålen i ett mål står i följd i NUMMER, så det räcker med det första och hur många de är. */
  function skrivMal({ typ, fro, blandat, mal }, lagg) {
    lagg(TYPER.indexOf(typ), 2); lagg(0, 4); lagg(fro, FRO); lagg(+blandat, 1); lagg(mal.length, 4);
    return mal.every(({ steg, text }) => {
      const nr = NUMMER.indexOf(steg[0][0]), lika = steg.every(s => s[1] === steg[0][1]);
      if (nr < 0 || steg.length > 7 || steg.some((s, i) => NUMMER[nr + i] !== s[0])) return false;
      lagg(nr, 10); lagg(steg.length, 3); lagg(+lika, 1); (lika ? steg.slice(0, 1) : steg).forEach(s => lagg(s[1], 5)); lagg(text, 5); return true;
    });
  }
  /* Läser en kod som någon har skrivit. Ger null om den är fel. */
  function las(text) {
    const t = text.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    if (t.length < 6 || [...t].some(c => !TECKEN.includes(c)) || kontroll(t.slice(0, -1)) !== t.at(-1)) return null;
    const bitar = [...t.slice(0, -1)].map(c => TECKEN.indexOf(c).toString(2).padStart(5, '0')).join('');
    let i = 0; const ta = n => { i += n; return parseInt(bitar.slice(i - n, i), 2); };
    const typ = TYPER[ta(2)], antal = ta(4), fro = ta(FRO), delar = []; let nr;
    if (typ === 'ark' && antal === 0) {
      const blandat = !!ta(1), mal = Array.from({ length: ta(4) || 0 }, () => {
        const forsta = ta(10), n = ta(3), lika = ta(1), tal = Array.from({ length: lika ? 1 : n || 0 }, () => ta(5));
        return { steg: Array.from({ length: n || 0 }, (_, j) => [NUMMER[forsta + j], tal[lika ? 0 : j]]), text: ta(5) };
      });
      return !mal.length || i > bitar.length || mal.some(m => !m.steg.length || m.steg.some(s => !s[0])) ? null : { typ, fro, blandat, mal };
    }
    for (let d = 0; d < antal; d++) { if (!d || !ta(1)) nr = ta(10); delar.push(typ === 'blad' || typ === 'ark' ? [NUMMER[nr], ta(5)] : { steg: NUMMER[nr], flerval: !!ta(1), k: ta(5) }); }
    const problem = typ === 'ark' ? ta(5) : 0;
    if (!typ || !antal || i > bitar.length || delar.some(d => !(d.steg ?? d[0])) || ((typ === 'start' || typ === 'exit') && antal > 4)) return null;
    if (typ === 'ark') return { typ, fro, steg: delar, text: problem };
    return typ === 'blad' ? { typ, fro, steg: delar } : { typ, fro, poster: delar };
  }
  return { NUMMER, OMSLAG, hash, nyttFro, skriv, las };
})();
if (typeof module !== 'undefined') module.exports = Kod;
