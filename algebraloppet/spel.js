/* Algebraloppet: reglerna, nivåerna och korten. Vet inget om sidan.

   Ett parti går från fas till fas:
     kast      spelaren kastar tärningen
     val       spelaren väljer ett av de fyra korten och räknar ut värdet
     kontroll  motståndaren godkänner svaret eller synar det
     facit     lösningen visas och pjäserna flyttas
     slut      någon har gått i mål */
const Spel = (() => {
  const U = typeof Uttryck !== 'undefined' ? Uttryck : require('./uttryck.js');
  const MAL = 49, KORT = 4, SYNA_RATT = 3, SYNA_FEL = 2;
  /* Rutor som flyttar pjäsen vidare, bara när spelaren landar där efter sitt eget drag */
  const HOPP = { 7: 4, 13: -3, 18: 4, 24: -3, 29: 4, 36: -3, 41: 4, 46: -3 };

  /* Bokstäverna a, b, c, d, n byts mot slumpade tal. kn betyder k gånger n, så att bråket alltid går jämnt ut.
     max är det största värde ett kort får ha, och min det minsta. */
  const POS = [1, 2, 3, 4, 5, 6], NEG = [-3, -2, -1, 1, 2, 3];
  const NIVAER = [
    { id: 'varde', ak: 7, namn: 'Uttryckets värde', nytt: 'Sätt in x och räkna', ex: '3x + 2', sidor: POS, min: 0, max: 18,
      tal: { a: [2, 3], b: [1, 9], c: [6, 18] }, kort: ['ax + b', 'ax - b', 'x + b', 'c - x', 'c - ax', 'b + ax', 'ax'] },
    { id: 'parentes', ak: 7, namn: 'Parentes och bråk', nytt: 'Bråkstrecket betyder delat med', ex: '{4x + 6|2}', sidor: POS, min: 0, max: 16,
      tal: { a: [2, 3], b: [1, 6], c: [6, 9], n: [2, 4], k: [1, 3], m: [1, 5] }, kort: ['a(x + b)', 'a(c - x)', '{Kx + M|n}', '{Kx|n}', '{Kx|n} + b', 'c + a(x - 1)', 'c - {Kx|n}'] },
    { id: 'forenkla', ak: 7, namn: 'Förenkla först', nytt: 'Det går fortare om du förenklar', ex: '3x + 2 + x', sidor: POS, min: 0, max: 18, forenkla: true,
      tal: { a: [2, 5], b: [1, 9], c: [1, 4], d: [1, 9] }, kort: ['ax + b - cx', 'x + b + x', 'ax + b - cx + d', 'b + ax - d - x', 'a(x + b) - cx', 'a(x + b) + x - d', 'x + x + b'] },
    { id: 'negativa', ak: 8, namn: 'Negativa tal', nytt: 'x kan vara mindre än noll', ex: '5 - 2x', sidor: NEG, min: -9, max: 15,
      tal: { a: [2, 4], b: [1, 9], c: [3, 9] }, kort: ['c - ax', '-ax + b', 'ax + b', 'x^2 + b', 'c - (x - b)', 'a(x + b)', '-a(x - b)', 'b - x', 'x^2 - x'] },
    { id: 'tva', ak: 8, namn: 'Två variabler', nytt: 'Två tärningar, x och y', ex: 'x^2 - y', sidor: [1, 2, 3, 4], variabler: ['x', 'y'], min: -10, max: 18,
      tal: { a: [2, 3], b: [1, 5], c: [8, 14] }, kort: ['ax + y', 'x + ay', 'ax - y', 'c - x - y', 'c + x - ay', 'a(x + y)', 'xy', 'x^2 - y', 'a(x - y) + b', 'xy - x'] }
  ];
  const variabler = niva => niva.variabler || ['x'];
  const allaKast = niva => variabler(niva).length === 1 ? niva.sidor.map(x => ({ x })) : niva.sidor.flatMap(x => niva.sidor.map(y => ({ x, y })));

  const ett = (slump, l) => l[Math.floor(slump() * l.length)];

  /* Alla kort som duger för ett mönster: rätt storlek och heltal för varje kast. Räknas ut en gång per nivå,
     så att spelet aldrig kan fastna i att leta efter ett kort som inte finns. */
  const forrad = {};
  function allaKort(niva) {
    if (forrad[niva.id]) return forrad[niva.id];
    const kast = allaKast(niva);
    return forrad[niva.id] = niva.kort.map(monster => {
      let val = [{}];
      const namn = [...new Set(monster.replace(/K/g, 'kn').replace(/M/g, 'mn').match(/[a-dnkm]/g) || [])];
      for (const b of namn) { const [fran, till] = niva.tal[b]; val = val.flatMap(v => Array.from({ length: till - fran + 1 }, (_, i) => ({ ...v, [b]: fran + i }))); }
      const kort = val.map(t => {
        const text = monster.replace(/K/g, t.k * t.n).replace(/M/g, t.m * t.n).replace(/[a-d]|n/g, b => t[b]).replace(/(^|\D)1(?=[x(])/g, '$1'), n = U.las(text);
        return { monster, text, n, v: kast.map(k => U.varde(n, k)) };
      }).filter(k => k.v.every(x => Number.isInteger(x) && x >= niva.min && x <= niva.max) && Math.max(...k.v) > 3 && (!niva.forenkla || new Set(k.v).size > 1));   // x får inte försvinna helt
      return { monster, kort };
    });
  }
  /* Fyller på till fyra kort med olika mönster. Vid varje kast ska helst minst ett kort föra pjäsen framåt. */
  function fyll(niva, kort, slump) {
    let nya;
    for (let forsok = 0; forsok < 200; forsok++) {
      nya = [...kort];
      nya.forEach((k, i) => { if (!k) nya[i] = ett(slump, ett(slump, allaKort(niva).filter(m => m.kort.length && !nya.some(x => x && x.monster === m.monster))).kort); });
      if (nya[0].v.every((_, i) => nya.some(k => k.v[i] > 0))) break;
    }
    return nya;
  }

  function nytt(id, borjar = 0, slump = Math.random) {
    const niva = NIVAER.find(n => n.id === id) || NIVAER[0];
    return { niva, slump, plats: [0, 0], tur: borjar, borjar, fas: 'kast', kast: null, vald: null, svar: null, kort: fyll(niva, Array(KORT).fill(null), slump), drag: [], sista: false, vinnare: null };
  }
  function kasta(p) {
    if (p.fas !== 'kast') return;
    p.kast = {}; variabler(p.niva).forEach(v => { p.kast[v] = ett(p.slump, p.niva.sidor); });
    p.fas = 'val'; p.vald = null;
  }
  const ratt = p => U.varde(p.kort[p.vald].n, p.kast);
  function svara(p, svar) { if (p.fas !== 'val' || p.vald === null) return; p.svar = svar; p.fas = 'kontroll'; }

  /* Motståndaren har bestämt sig. Ger alla förflyttningar i ordning: { vem, till, varfor } */
  function avgor(p, synar) {
    if (p.fas !== 'kontroll') return [];
    const vem = p.tur, andra = 1 - vem, r = ratt(p), stammer = p.svar === r, flytt = [];
    const ga = (v, till, varfor) => { till = Math.max(0, Math.min(MAL, till)); if (till !== p.plats[v]) { p.plats[v] = till; flytt.push({ vem: v, till, varfor }); } };
    if (synar && p.plats[andra] < MAL) ga(andra, stammer ? p.plats[andra] - SYNA_FEL : Math.min(MAL - 1, p.plats[andra] + SYNA_RATT), 'syna');   // målgång sker bara med ett eget drag, och den som är i mål står kvar
    if (stammer) { ga(vem, p.plats[vem] + r, 'drag'); const h = r && HOPP[p.plats[vem]]; if (h) ga(vem, p.plats[vem] + h, 'hopp'); }
    p.drag.push({ vem, kort: p.kort[p.vald], kast: p.kast, svar: p.svar, ratt: r, stammer, synad: synar });
    p.fas = 'facit';
    return flytt;
  }
  /* Nästa tur. Går den som började i mål först får den andra ett sista drag, så att båda får lika många. */
  function vidare(p) {
    if (p.fas !== 'facit') return;
    const vem = p.tur, imal = p.plats.map(x => x >= MAL);
    if (vem !== p.borjar && imal.some(Boolean)) { p.vinnare = imal[0] && imal[1] ? 'lika' : imal[0] ? 0 : 1; p.fas = 'slut'; return; }
    p.sista = imal[vem]; p.kort[p.vald] = null; p.kort = fyll(p.niva, p.kort, p.slump);
    p.tur = 1 - vem; p.fas = 'kast'; p.kast = p.vald = p.svar = null;
  }
  return { MAL, HOPP, SYNA_RATT, SYNA_FEL, NIVAER, variabler, allaKast, allaKort, nytt, kasta, ratt, svara, avgor, vidare };
})();
if (typeof module !== 'undefined') module.exports = Spel;
