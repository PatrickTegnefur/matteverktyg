/* Greedy Pig: reglerna, datorns taktik och simuleringen. Går att köra i node. */
const Gris = (() => {
  const kasta = () => 1 + Math.floor(Math.random() * 6);
  const nytt = (mal, tur = 0) => ({ mal, poang: [0, 0], tur, potten: 0, kast: [], vinnare: null });
  /* Ett kast: en etta tömmer potten och turen går över */
  function kast(p, t = kasta()) { p.kast.push(t); if (t === 1) p.potten = 0; else p.potten += t; return t; }
  const over = p => { p.potten = 0; p.kast = []; p.tur = 1 - p.tur; };
  function stanna(p) { p.poang[p.tur] += p.potten; if (p.poang[p.tur] >= p.mal) p.vinnare = p.tur; else over(p); }
  /* Datorn stannar vid ungefär 20, chansar mer när den ligger efter och stannar alltid när det räcker till vinst */
  function datornStannar(p, grans) { const jag = p.poang[p.tur], du = p.poang[1 - p.tur]; if (jag + p.potten >= p.mal) return true; if (du >= p.mal * .85 && jag < du) return p.potten >= grans + 8; return p.potten >= grans; }
  /* En omgång där man stannar så fort potten har nått gränsen */
  function omgang(grans) { let s = 0; while (s < grans) { const t = kasta(); if (t === 1) return 0; s += t; } return s; }
  function prova(grans, antal) { let summa = 0, noll = 0; for (let i = 0; i < antal; i++) { const s = omgang(grans); summa += s; if (!s) noll++; } return { summa, noll, antal }; }
  /* Det exakta medelvärdet, räknat bakifrån */
  function vantat(grans) { const v = []; for (let s = grans + 5; s >= 0; s--) v[s] = s >= grans ? s : [2, 3, 4, 5, 6].reduce((a, t) => a + v[s + t], 0) / 6; return v[0]; }
  return { kasta, nytt, kast, over, stanna, datornStannar, omgang, prova, vantat };
})();
if (typeof module !== 'undefined') module.exports = Gris;
