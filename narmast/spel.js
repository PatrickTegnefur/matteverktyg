/* Närmast 1000: reglerna. Vet inget om sidan och går att köra i node.
   En regel är { tecken: '+', '−' eller '·', tal: antal tal, hel, dec: siffror före och efter decimaltecknet,
   mal, sidor: [minsta, högsta], slask: antal slaskrutor }. Inuti räknas allt i hela tal, i den minsta talsorten. */
const Spel = (() => {
  const LAGEN = [
    { id: '100', namn: 'Närmast 100', mal: 100, tecken: '+', tal: 3, hel: 2, dec: 0 },
    { id: '1000', namn: 'Närmast 1 000', mal: 1000, tecken: '+', tal: 3, hel: 3, dec: 0 },
    { id: '10', namn: 'Närmast 10', mal: 10, tecken: '+', tal: 3, hel: 1, dec: 2 },
    { id: 'minus', namn: 'Närmast 100', mal: 100, tecken: '−', tal: 2, hel: 3, dec: 0 }
  ];
  const MAX_RUTOR = 12;
  const siffror = r => r.hel + r.dec, rutor = r => r.tal * siffror(r), antalKast = r => rutor(r) + r.slask, skala = r => 10 ** r.dec;

  /* Gör en regel giltig: minus och gånger har två tal, gånger har inga decimaler, och rutorna är högst tolv */
  function ratta(r) {
    const u = { ...r }, grans = (v, a, b) => Math.min(b, Math.max(a, Math.round(v) || 0));
    if (u.tecken !== '+') u.tal = 2;
    u.dec = u.tecken === '·' ? 0 : grans(u.dec, 0, 3); u.hel = grans(u.hel, 1, u.tecken === '·' ? 3 : 4 - Math.min(3, u.dec)); u.tal = grans(u.tal, 1, 4);
    while (rutor(u) > MAX_RUTOR) u.tal--;
    u.slask = grans(u.slask, 0, 1);
    return u;
  }
  const kasta = (r, slump = Math.random) => r.sidor[0] + Math.floor(slump() * (r.sidor[1] - r.sidor[0] + 1));

  /* rader: siffrorna rad för rad. Svaret är i minsta talsorten. */
  const talen = rader => rader.map(l => l.reduce((s, x) => s * 10 + x, 0));
  function resultat(r, rader) { const t = talen(rader); return r.tecken === '+' ? t.reduce((a, b) => a + b, 0) : r.tecken === '−' ? t[0] - t[1] : t[0] * t[1]; }
  const avstand = (r, varde) => Math.abs(varde - Math.round(r.mal * skala(r)));

  /* Minsta och största värde som går att få */
  function granser(r) {
    const alla = x => Array(siffror(r)).fill(x), [a, b] = r.sidor, rad = (x, y) => Array.from({ length: r.tal }, (_, i) => alla(i && r.tecken === '−' ? y : x));
    return [resultat(r, rad(a, b)), resultat(r, rad(b, a))];
  }

  /* Det bästa som gick att göra med kasten, om man hade vetat allt från början. Ger { rader, slask, varde, avstand }. */
  function basta(r, kast) { return r.tecken === '·' ? bastaProdukt(r, kast) : bastaSumma(r, kast); }

  /* Platserna med samma värde hör ihop. Kasten läggs ut ett i taget, och varje summa som går att nå sparas en gång. */
  function bastaSumma(r, kast) {
    const n = siffror(r), platser = [];
    for (let k = 0; k < n; k++) {
      const vikt = 10 ** (n - 1 - k);
      if (r.tecken === '−') platser.push({ vikt, rader: [0], k }, { vikt: -vikt, rader: [1], k }); else platser.push({ vikt, rader: Array.from({ length: r.tal }, (_, i) => i), k });
    }
    if (r.slask) platser.push({ vikt: 0, rader: Array(r.slask).fill(-1), k: 0 });
    let bas = 1; platser.forEach(p => { p.bas = bas; bas *= p.rader.length + 1; });
    const NOLL = 50000, nyckel = (summa, lage) => (summa + NOLL) * bas + lage, lager = [new Map([[nyckel(0, 0), -1]])];
    for (const s of kast) {
      const nasta = new Map();
      for (const ny of lager[lager.length - 1].keys()) {
        const lage = ny % bas, summa = Math.floor(ny / bas) - NOLL;
        platser.forEach((p, i) => { if (Math.floor(lage / p.bas) % (p.rader.length + 1) < p.rader.length) { const m = nyckel(summa + p.vikt * s, lage + p.bas); if (!nasta.has(m)) nasta.set(m, i); } });
      }
      lager.push(nasta);
    }
    let vald = null, minst = Infinity;
    for (const ny of lager[kast.length].keys()) { const a = avstand(r, Math.floor(ny / bas) - NOLL); if (a < minst) { minst = a; vald = ny; } }
    const varde = Math.floor(vald / bas) - NOLL, rader = Array.from({ length: r.tal }, () => Array(n).fill(null)), slask = [];
    for (let i = kast.length; i > 0; i--) {
      const p = platser[lager[i].get(vald)], lage = vald % bas, nr = Math.floor(lage / p.bas) % (p.rader.length + 1) - 1;
      if (p.vikt) rader[p.rader[nr]][p.k] = kast[i - 1]; else slask.push(kast[i - 1]);
      vald = nyckel(Math.floor(vald / bas) - NOLL - p.vikt * kast[i - 1], lage - p.bas);
    }
    return { rader, slask, varde, avstand: minst };
  }
  function bastaProdukt(r, kast) {
    const n = siffror(r), tot = rutor(r), kvar = [...kast].sort((a, b) => b - a), lagda = []; let bast = null;
    (function lagg() {
      if (bast && !bast.avstand) return;
      if (lagda.length === tot) { const rader = [lagda.slice(0, n), lagda.slice(n)], varde = resultat(r, rader), a = avstand(r, varde); if (!bast || a < bast.avstand) bast = { rader, slask: [...kvar], varde, avstand: a }; return; }
      for (let i = 0; i < kvar.length; i++) { if (i && kvar[i] === kvar[i - 1]) continue; const [s] = kvar.splice(i, 1); lagda.push(s); lagg(); lagda.pop(); kvar.splice(i, 0, s); }
    })();
    return bast;
  }

  /* 1234,5 blir "1 234,5" med hårda mellanslag. varde är i minsta talsorten. */
  function skriv(varde, dec = 0) {
    const [h, d] = (Math.abs(varde) / 10 ** dec).toFixed(dec).split('.');
    return (varde < 0 ? '−' : '') + h.replace(/\B(?=(\d{3})+$)/g, '\u00A0') + (d ? ',' + d : '');
  }
  return { LAGEN, MAX_RUTOR, siffror, rutor, antalKast, skala, ratta, kasta, resultat, avstand, granser, basta, skriv, talen };
})();
if (typeof module !== 'undefined') module.exports = Spel;
