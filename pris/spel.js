/* Prisjakten: uppgifterna, poängen och datorns gissning. Går att köra i node. */
const Pris = (() => {
  const RUNDOR = 8, slump = n => Math.floor(Math.random() * n), ur = l => l[slump(l.length)], mellan = (a, b) => a + slump(b - a + 1);
  /* Påhittade priser i kronor, [lägst, högst] */
  const MAT = { mjolk: ['mjölk', 13, 19], brod: ['bröd', 26, 41], ost: ['ost', 62, 94], juice: ['juice', 21, 36], choklad: ['choklad', 16, 29], glass: ['glass', 37, 58], lask: ['läsk', 14, 23], chips: ['chips', 22, 34] };
  const SAKER = { troja: 'tröjan', keps: 'kepsen', boll: 'bollen', horlurar: 'hörlurarna', kontroll: 'handkontrollen', ryggsack: 'ryggsäcken', lampa: 'lampan' };
  const PRISER = [149, 199, 249, 299, 349, 399, 449, 499, 599, 699, 799, 899];
  const tva = x => Math.round(x * 100) / 100, NIVAER = { vagn: ['vagn'], rea: ['rea', 'rabatt'], andel: ['godis', 'tank', 'pizza'], blandat: ['vagn', 'rea', 'rabatt', 'godis', 'tank', 'pizza'] };
  const blanda = l => { for (let i = l.length - 1; i > 0; i--) { const j = slump(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  const GOR = {
    vagn() {
      const varor = blanda(Object.keys(MAT)).slice(0, 4).map(v => ({ v, namn: MAT[v][0], antal: mellan(1, 4), pris: mellan(MAT[v][1], MAT[v][2]) + ur([.5, .9, .9]) }));
      return { varor, svar: tva(varor.reduce((s, q) => s + q.antal * q.pris, 0)), enhet: 'kr', fraga: 'Vad kostar allt tillsammans?' };
    },
    rea() { const vara = ur(Object.keys(SAKER)), pris = ur(PRISER), proc = ur([15, 20, 25, 30, 35, 40, 45, 60, 70]); return { vara, pris, proc, svar: tva(pris * (100 - proc) / 100), enhet: 'kr', fraga: `Vad kostar ${SAKER[vara]} efter rabatten?` }; },
    rabatt() { const vara = ur(Object.keys(SAKER)), pris = ur(PRISER), nytt = Math.round(pris * (100 - mellan(12, 78)) / 100); return { vara, pris, nytt, svar: Math.round(1000 * (pris - nytt) / pris) / 10, enhet: '%', fraga: `Hur många procent har ${SAKER[vara]} sänkts med?` }; },
    godis() { const antal = mellan(28, 60), del = mellan(Math.ceil(antal * .12), Math.floor(antal * .85)); return { antal, del, ordning: blanda([...Array(antal)].map((_, i) => i < del ? 1 : 0)), svar: Math.round(1000 * del / antal) / 10, enhet: '%', fraga: 'Hur många procent av godiset är hjärtan?' }; },
    tank() { const svar = mellan(8, 93); return { svar, enhet: '%', fraga: 'Hur många procent av tanken är fylld?' }; },
    pizza() { const svar = mellan(8, 93); return { svar, start: Math.random() * 6.28, enhet: '%', fraga: 'Hur många procent av pizzan är kvar?' }; }
  };
  const uppgift = sort => ({ sort, ...GOR[sort]() });
  /* Alla rundor på en gång, så att sorterna kommer jämnt fördelade */
  const rundor = niva => { const l = []; while (l.length < RUNDOR) l.push(...blanda([...NIVAER[niva]])); return l.slice(0, RUNDOR).map(uppgift); };
  const nytt = (niva, borjar = 0) => ({ niva, rundor: rundor(niva), nr: 0, borjar, poang: [0, 0], kort: [true, true], dubbel: [false, false] });
  const forst = p => (p.borjar + p.nr) % 2;
  /* Så nära måste man vara för den extra poängen: 5 % av priset, eller 2 procentenheter */
  const grans = u => u.enhet === '%' ? 2 : Math.max(1, Math.round(u.svar * .05));
  function rakna(p, g) {
    const u = p.rundor[p.nr], a = g.map(x => tva(Math.abs(x - u.svar))), ut = a.map((d, i) => ((d <= a[1 - i] ? 2 : 0) + (d <= grans(u) ? 1 : 0)) * (p.dubbel[i] ? 2 : 1));
    ut.forEach((x, i) => { p.poang[i] += x; }); return { ifran: a, fick: ut };
  }
  const nasta = p => { p.dubbel = [false, false]; p.nr++; return p.nr < p.rundor.length; };
  /* Datorn ser ungefär rätt. Vet den vad du har gissat lägger den sig på den sida där den tror att svaret finns. */
  function datorns(u, andra) {
    const normal = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random()), proc = u.enhet === '%'; let g = proc ? u.svar + normal * 7 : u.svar * (1 + normal * .11);
    g = proc ? Math.max(1, Math.min(99, Math.round(g))) : Math.max(1, u.svar > 60 ? Math.round(g / 5) * 5 : Math.round(g)); if (g === andra) g += g > 50 && proc ? -1 : 1; return g;
  }
  /* Ett enkelt bråk nära andelen */
  function brak(x) { let b = [1, 2]; for (const n of [2, 3, 4, 5, 8, 10]) for (let t = 1; t < n; t++) if (Math.abs(t / n - x) < Math.abs(b[0] / b[1] - x) - .004) b = [t, n]; return b; }
  return { RUNDOR, NIVAER, uppgift, nytt, forst, grans, rakna, nasta, datorns, brak };
})();
if (typeof module !== 'undefined') module.exports = Pris;
