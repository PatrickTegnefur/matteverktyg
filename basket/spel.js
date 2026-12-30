/* Basketduellen: reglerna, uppgifterna och domarfrågorna. Går att köra i node.
   Varje spelare har åtta turer i fyra perioder: sex anfall och två domarfrågor (sist i period 2 och 4). */
const Basket = (() => {
  const TURER = 8, STRAFFCHANS = .75, OVERTID = 3, ANTALDOM = 10;
  const slump = n => Math.floor(Math.random() * n), ur = l => l[slump(l.length)], tal = t => String(Math.round(t * 1e6) / 1e6).replace('-', '−').replace('.', ','), br = (a, b) => `<span class="pt-brak"><span>${a}</span><span>${b}</span></span>`, N = '\u00A0';
  const sort = niva => niva === 'blandat' ? ur(['procent', 'snitt', 'algebra']) : niva;

  /* ---------- Matchen ---------- */
  const nytt = (niva, borjar = 0) => ({ niva, borjar, n: 0, poang: [0, 0], skott: [[0, 0], [0, 0]], tur: borjar, period: 1, domar: false, vinnare: null });
  function nasta(p) {
    p.n++; const k = Math.floor(p.n / 2), par = p.n % 2 === 0;
    if (par && k >= TURER && (p.poang[0] !== p.poang[1] || k >= TURER + OVERTID)) { p.vinnare = p.poang[0] === p.poang[1] ? -1 : p.poang[0] > p.poang[1] ? 0 : 1; return; }
    p.tur = (p.borjar + p.n) % 2; p.period = k < TURER ? Math.floor(k / 2) + 1 : 5; p.domar = k === 3 || k === 7;                // period 5 är övertid
  }
  /* Tre skott att välja mellan. chans är i procent, av och antal är samma sak som "9 av 15" */
  function erbjud() {
    const nr = [4, 5, 7, 8, 9, 10, 11, 13, 15, 21, 23, 33], ta = () => nr.splice(slump(nr.length), 1)[0], anvand = [];
    return [['Nära korgen', 2, 45, 75], ['Mellandistans', 2, 35, 65], ['Trepoängare', 3, 30, 50]].map(([namn, poang, a, b]) => { let chans; do chans = a + 5 * slump((b - a) / 5 + 1); while (anvand.includes(chans)); anvand.push(chans); const av = ur([10, 15, 20, 25, 30, 40].filter(n => n * chans % 100 === 0)); return { nr: ta(), namn, poang, chans, av, antal: av * chans / 100 }; });
  }
  /* Skottet. pressat = eleven svarade fel, och då halveras chansen */
  function skjut(p, s, pressat, r = Math.random()) { const i = r * 100 < (pressat ? s.chans / 2 : s.chans); p.skott[p.tur][1]++; if (i) { p.skott[p.tur][0]++; p.poang[p.tur] += s.poang; } return i; }
  function straff(p, r = Math.random()) { const i = r < STRAFFCHANS; if (i) p.poang[p.tur]++; return i; }

  /* ---------- Uppgiften inför skottet ---------- */
  const FRAGA = {
    procent: s => ({ text: `Nr ${s.nr} har satt <b>${s.antal} av ${s.av}</b> skott. Hur många procent är det?`, mall: `<span><i data-falt="Procent"></i> %</span>`, svar: s.chans, ledtrad: `Skriv ${br(s.antal, s.av)} som hundradelar.`, losning: `${br(s.antal, s.av)} = ${tal(s.chans / 100)} = ${s.chans}${N}%` }),
    snitt: s => ({ text: `Skottet ger ${s.poang} poäng och går in <b>${s.chans}${N}%</b> av gångerna. Hur många poäng ger det i snitt per skott?`, mall: `<span><i data-falt="Poäng"></i> poäng</span>`, komma: true, svar: s.poang * s.chans / 100, ledtrad: `Skriv ${s.chans}${N}% som decimaltal och multiplicera med ${s.poang}.`, losning: `${s.poang} · ${tal(s.chans / 100)} = ${tal(s.poang * s.chans / 100)}` }),
    algebra: () => {
      const x = 2 + slump(8), b = 2 + slump(7), mall = `<span>x = <i data-falt="x"></i></span>`;
      return ur([
        () => ({ text: `x trepoängare och ${b} tvåpoängare gav ${3 * x + 2 * b} poäng.<b class="ekv">3x + ${2 * b} = ${3 * x + 2 * b}</b>`, mall, svar: x, ledtrad: `Subtrahera ${2 * b} på båda sidor först.`, losning: `3x = ${3 * x}, så x = ${x}` }),
        () => ({ text: `x tvåpoängare och lika många trepoängare gav ${5 * x} poäng.<b class="ekv">2x + 3x = ${5 * x}</b>`, mall, svar: x, ledtrad: 'Lägg ihop 2x och 3x först.', losning: `5x = ${5 * x}, så x = ${x}` }),
        () => ({ text: `x tvåpoängare minus ${b} bortdömda poäng gav ${2 * (x + b) - b} poäng.<b class="ekv">2x − ${b} = ${2 * (x + b) - b}</b>`, mall, svar: x + b, ledtrad: `Addera ${b} på båda sidor först.`, losning: `2x = ${2 * (x + b)}, så x = ${x + b}` })
      ])();
    }
  };
  const fraga = (niva, s) => FRAGA[sort(niva)](s);

  /* ---------- Domarfrågorna: en uträkning med högst ett fel ----------
     rader = det som visas, fel = raden där felet görs (−1 om allt stämmer). Raderna efter felet räknar vidare på det felaktiga. */
  const DOM = {
    procent: [
      v => { const n = ur([5, 20, 25, 50]), a = n * ur([20, 40, 60, 80]) / 100, h = 100 / n * a, f = v === 1 ? a + 100 - n : h; return { text: `En spelare satte ${a} av ${n} skott. Hur många procent är det?`, rader: [`${br(a, n)} = ${br(f, 100)}`, `${br(f, 100)} = ${tal(f / 100)}`, `${tal(f / 100)} = ${tal(v === 2 ? f / 10 : f)}${N}%`], fel: [-1, 0, 2][v], varfor: v === 1 ? `Man ska multiplicera täljaren och nämnaren med ${100 / n}, inte addera. Rätt svar är ${h}${N}%.` : `${tal(h / 100)} är ${h} hundradelar, alltså ${h}${N}%.` }; },
      v => { const q = ur([200, 300, 400, 600]), r = ur([10, 20, 25, 30]), d = v === 1 ? r : q * r / 100, ny = v === 2 ? q + d : q - d; return { text: `En matchtröja kostar ${q}${N}kr. Priset sänks med ${r}${N}%. Vad kostar den nu?`, rader: [`${r}${N}% av ${q}${N}kr = ${d}${N}kr`, `${q} ${v === 2 ? '+' : '−'} ${d} = ${ny}`, `Tröjan kostar ${ny}${N}kr`], fel: v - 1, varfor: v === 1 ? `${r}${N}% är inte ${r}${N}kr. ${r}${N}% av ${q}${N}kr är ${q * r / 100}${N}kr, så tröjan kostar ${q - q * r / 100}${N}kr.` : `Priset sänks, så man ska subtrahera. Tröjan kostar ${q - d}${N}kr.` }; },
      v => { const [a, b] = ur([[40, 50], [20, 25], [60, 75], [80, 100]]), d = b - a, m = v === 1 ? b : a, s = d / m; return { text: `En spelares träffsäkerhet ökar från ${a}${N}% till ${b}${N}%. Med hur många procent har den ökat?`, rader: [`${b} − ${a} = ${d} procentenheter`, `${br(d, m)} = ${tal(s)}`, `Ökningen är ${v === 2 ? d : s * 100}${N}%`], fel: [-1, 1, 2][v], varfor: v === 1 ? `Man jämför med värdet från början, ${a}${N}%. Ökningen är 25${N}%.` : `${d} är antalet procentenheter. ${tal(s)} betyder att ökningen är ${s * 100}${N}%.` }; }
    ],
    snitt: [
      v => { const p = ur([20, 30, 40, 60]), g = ur([2, 3]), d = v === 1 ? p / 1000 : p / 100, s = v === 2 ? g * d / 10 : g * d; return { text: `Ett skott ger ${g} poäng och går in ${p}${N}% av gångerna. Hur många poäng ger det i snitt?`, rader: [`${p}${N}% = ${tal(d)}`, `${g} · ${tal(d)} = ${tal(s)}`, `${tal(s)} poäng per skott`], fel: v - 1, varfor: v === 1 ? `${p}${N}% är ${p} hundradelar, alltså ${tal(p / 100)}. Det blir ${tal(g * p / 100)} poäng per skott.` : `${g} · ${p / 10} tiondelar är ${g * p / 10} tiondelar, alltså ${tal(g * p / 100)}.` }; },
      v => { const p = ur([50, 60, 70, 80, 90]), d = p / 100, s = v === 1 ? 2 * d : d * d, t = s * 100; return { text: `En spelare sätter ${p}${N}% av sina straffkast. Hur stor är chansen att sätta två i rad?`, rader: [`${p}${N}% = ${tal(d)}`, `${tal(d)} ${v === 1 ? '+' : '·'} ${tal(d)} = ${tal(s)}`, `Chansen är ${tal(v === 2 ? t / 10 : t)}${N}%`], fel: [-1, 1, 2][v], varfor: v === 1 ? `Man multiplicerar när båda ska hända. ${tal(d)} · ${tal(d)} = ${tal(d * d)}, alltså ${tal(d * d * 100)}${N}%.` : `${tal(s)} är ${tal(t)} hundradelar, alltså ${tal(t)}${N}%.` }; },
      v => { const m = ur([3, 6, 9]), S = 4 * m, a = 1 + slump(S - 3), b = 1 + slump(S - a - 1), l = [a, b, S - a - b]; l.splice(slump(4), 0, 0); const n = v ? 3 : 4; return { text: `En spelare gjorde ${l.slice(0, 3).join(', ')} och ${l[3]} poäng i fyra matcher. Vad är medelvärdet?`, rader: [`${l.join(' + ')} = ${S}`, `${br(S, n)} = ${S / n}`, `Medelvärdet är ${S / n} poäng`], fel: v ? 1 : -1, varfor: `Matchen med 0 poäng räknas också. Det är fyra matcher, så medelvärdet är ${m} poäng.` }; }
    ],
    algebra: [
      v => { const a = ur([2, 3, 4]), x = 3 + slump(7), b = a * (1 + slump(4)), c = a * x + b, h = v === 1 ? c + b : c - b, s = v === 2 ? h - a : h / a; return { text: `Lös ekvationen ${a}x + ${b} = ${c}`, rader: [`${a}x = ${h}`, v === 2 ? `x = ${h} − ${a}` : `x = ${br(h, a)}`, `x = ${s}`], fel: v - 1, varfor: v === 1 ? `Man ska subtrahera ${b} på båda sidor, så ${a}x = ${a * x} och x = ${x}.` : `${a}x betyder ${a} · x, så man ska dividera med ${a}. Rätt svar är x = ${x}.` }; },
      v => { const a = ur([2, 3, 5]), x = 2 + slump(8), b = a * (1 + slump(3)), c = a * (x + b), k = v === 1 ? b : a * b, h = v === 2 ? c + k : c - k; return { text: `Lös ekvationen ${a}(x + ${b}) = ${c}`, rader: [`${a}x + ${k} = ${c}`, `${a}x = ${h}`, `x = ${h / a}`], fel: v - 1, varfor: v === 1 ? `Båda termerna i parentesen ska multipliceras med ${a}, så det blir ${a}x + ${a * b}. Rätt svar är x = ${x}.` : `Man ska subtrahera ${k} på båda sidor. Rätt svar är x = ${x}.` }; },
      v => { const a = 2 + slump(5), b = 2 + slump(5), d = 1 + slump(3), c = d + 1 + slump(5), k = v === 1 ? c + d : c - d; return { text: `Förenkla uttrycket ${a}x + ${c} + ${b}x − ${d}`, rader: [`${a}x + ${b}x + ${c} − ${d}`, `${a + b}x + ${k}`, v === 2 ? `Svaret är ${a + b + k}x` : `Svaret är ${a + b}x + ${k}`], fel: [-1, 1, 2][v], varfor: v === 1 ? `${c} − ${d} är ${c - d}, så svaret är ${a + b}x + ${c - d}.` : `${a + b}x och ${k} är olika sorters termer och går inte att lägga ihop. Svaret är ${a + b}x + ${k}.` }; }
    ]
  };
  /* En tredjedel av uträkningarna är helt rätt. inte = texten som inte får komma igen direkt */
  function domarfraga(niva, inte = []) { let q; do q = ur(DOM[sort(niva)])(slump(3)); while (inte.includes(q.text)); if (q.fel < 0) q.varfor = 'Alla rader stämmer.'; return q; }

  /* ---------- Datorn ---------- */
  function datorns(skott) { const l = [...skott].sort((a, b) => b.poang * b.chans - a.poang * a.chans); return Math.random() < .7 ? l[0] : ur(l); }
  const datornRatt = () => Math.random() < .8;
  return { TURER, STRAFFCHANS, ANTALDOM, DOM, FRAGA, tal, nytt, nasta, erbjud, skjut, straff, fraga, domarfraga, datorns, datornRatt };
})();
if (typeof module !== 'undefined') module.exports = Basket;
