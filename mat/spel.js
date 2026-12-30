/* Matvagnen: recepten, vädret, gästerna och kassan. Går att köra i node. */
const Mat = (() => {
  const DAGAR = 4, BOT = 200, PORTIONER = [40, 60, 80], slump = n => Math.floor(Math.random() * n), mellan = (a, b) => a + slump(b - a + 1), av = l => l[slump(l.length)], rund = t => Math.round(t * 1e6) / 1e6, tal = t => { const [h, d] = String(rund(t)).split('.'); return h.replace(/\B(?=(\d{3})+$)/g, '\u00A0') + (d ? ',' + d : ''); };
  /* Mängderna gäller fyra portioner */
  const RATTER = [
    { namn: 'Tacos', farg: '#FDD04E', varor: [['köttfärs', 500, 'g'], ['majs', 200, 'g'], ['gräddfil', 3, 'dl']] },
    { namn: 'Pannkakor', farg: '#F0C27A', varor: [['mjölk', 6, 'dl'], ['vetemjöl', 180, 'g'], ['ägg', 3, 'st']] },
    { namn: 'Tomatsoppa', farg: '#E8443A', varor: [['tomater', 800, 'g'], ['grädde', 2, 'dl'], ['buljong', 5, 'dl']] },
    { namn: 'Falafel', farg: '#8ED06F', varor: [['kikärter', 400, 'g'], ['yoghurt', 2, 'dl'], ['pitabröd', 4, 'st']] },
    { namn: 'Pasta', farg: '#FFE38A', varor: [['pasta', 320, 'g'], ['ost', 120, 'g'], ['tomatsås', 4, 'dl']] },
    { namn: 'Nudlar', farg: '#F08A2E', varor: [['nudlar', 240, 'g'], ['kyckling', 360, 'g'], ['kokosmjölk', 4, 'dl']] }
  ];
  const VADER = { sol: { namn: 'Sol', fran: 60, till: 90 }, moln: { namn: 'Moln', fran: 45, till: 75 }, regn: { namn: 'Regn', fran: 25, till: 55 } };
  const NIVAER = { latt: { bas: [4, 10, 20], byt: false, kost: [20, 40], pa: [50, 75, 100] }, enhet: { bas: [4, 10], byt: true, kost: [20, 40], pa: [60, 80, 110] }, svar: { bas: [5, 8, 12, 16], byt: true, kost: [25, 30, 35, 45], pa: [60, 80, 120] } };
  /* Pålägget avgör hur stor del av gästerna som köper */
  const LUST = [1.4, 1, .7], PNAMN = ['Billigt', 'Lagom', 'Dyrt'], BYT = { g: ['kg', 1000], dl: ['liter', 10], st: ['st', 1] };

  const nyDag = () => { const v = av(Object.keys(VADER)); return { vader: v, gaster: mellan(VADER[v].fran, VADER[v].till) }; };
  /* En ny rätt för en spelare. Kostnaden är jämn så att alla tre priserna blir hela kronor. */
  function nyRatt(niva, senast) { const N = NIVAER[niva], kost = av(N.kost.filter(k => N.pa.every(p => Number.isInteger(rund(k * (1 + p / 100)))))); return { ratt: av(RATTER.filter(r => r.namn !== senast)), kost, niva }; }
  /* Receptfrågan när antalet portioner är valt */
  function recept(plan, portioner) {
    const N = NIVAER[plan.niva]; for (;;) { const bas = av(N.bas), i = slump(3), varor = plan.ratt.varor.map(([n, m, e]) => [n, rund(m * bas / 4), e]), [vara, m, e] = varor[i], [enhet, delat] = N.byt ? BYT[e] : [e, 1], svar = rund(m * portioner / bas / delat), g = portioner / bas; if (varor.some(v => !Number.isInteger(rund(v[1] * 2)) || v[2] !== 'dl' && !Number.isInteger(v[1])) || Math.abs(svar * 100 - Math.round(svar * 100)) > 1e-6 || N.byt && e === 'st' || !N.byt && e === 'g' && svar > 9999 || plan.niva !== 'svar' && !Number.isInteger(g)) continue;
      return { bas, varor, i, vara, enhet, portioner, svar, los: `${Number.isInteger(g) || tal(g).length < 5 ? `${tal(m)} ${e} · ${tal(g)}` : `En portion: ${tal(m)} ${e} / ${bas} = ${tal(m / bas)} ${e}. ${tal(m / bas)} · ${portioner}`} = ${tal(m * g)} ${e}${delat > 1 ? ` = ${tal(svar)} ${enhet}` : ''}` }; }
  }
  function pris(plan, i) { const p = NIVAER[plan.niva].pa[i], svar = rund(plan.kost * (1 + p / 100)); return { p, svar, los: `${p} % av ${plan.kost} kr är ${tal(plan.kost * p / 100)} kr. ${plan.kost} + ${tal(plan.kost * p / 100)} = ${tal(svar)} kr` }; }
  /* v = { portioner, pa (0–2), pris, bot } */
  function salj(dag, plan, v) { const vill = Math.round(dag.gaster * LUST[v.pa]), salda = Math.min(vill, v.portioner), inkomst = salda * v.pris, utgift = v.portioner * plan.kost; return { vill, salda, inkomst, utgift, bot: v.bot, vinst: inkomst - utgift - v.bot }; }
  /* Datorn väljer portioner efter vädret, ofta klokt men inte alltid */
  function datorns(dag, plan) { const V = VADER[dag.vader], m = (V.fran + V.till) / 2, pa = slump(3), onskat = m * LUST[pa]; const portioner = Math.random() < .25 ? av(PORTIONER) : [...PORTIONER].sort((a, b) => Math.abs(a - onskat) - Math.abs(b - onskat))[0], ratt = [Math.random() < .85, Math.random() < .85]; return { portioner, pa, pris: pris(plan, ratt[1] ? pa : 0).svar, bot: ratt[0] ? 0 : BOT, ratt }; }
  return { DAGAR, BOT, PORTIONER, RATTER, VADER, NIVAER, PNAMN, tal, nyDag, nyRatt, recept, pris, salj, datorns };
})();
if (typeof module !== 'undefined') module.exports = Mat;
