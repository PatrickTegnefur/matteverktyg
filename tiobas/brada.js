/* Reglerna för brädan i Tiobasmaterial. Vet inget om sidan.

   En bräda är fyra listor med block: [stora kuber, plattor, stavar, små kuber].
   Varje block är ett id, så att sidan kan låta rätt block glida när något växlas.
   hel säger vilket block som är en hel: 3 = liten kub, 2 = stav, 1 = platta, 0 = stor kub. */
const Brada = (() => {
  const VARDE = [1000, 100, 10, 1];                                  // räknat i små kuber
  const MAX = [9, 20, 20, 20];                                       // så många ryms i varje kolumn
  const SORT = {                                                     // talsorterna efter tiopotens: [en, flera]
    3: ['tusental', 'tusental'], 2: ['hundratal', 'hundratal'], 1: ['tiotal', 'tiotal'], 0: ['ental', 'ental'],
    '-1': ['tiondel', 'tiondelar'], '-2': ['hundradel', 'hundradelar'], '-3': ['tusendel', 'tusendelar']
  };
  let nasta = 1;
  const nya = n => Array.from({ length: n }, () => nasta++);
  const tom = () => [[], [], [], []];
  const borjaEfter = k => { nasta = Math.max(0, ...k.flat()) + 1; };

  const potens = (kol, hel) => hel - kol;
  const sort = (kol, hel, antal) => SORT[potens(kol, hel)][antal === 1 ? 0 : 1];
  const summa = k => k.reduce((s, b, i) => s + b.length * VARDE[i], 0);

  /* Små kuber till ett tal i text: skriv(1230, 1) är "12,3" */
  function skriv(smaa, hel) {
    const d = 3 - hel, s = String(smaa).padStart(d + 1, '0');
    const heltal = s.slice(0, s.length - d).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), dec = d ? s.slice(-d).replace(/0+$/, '') : '';
    return heltal + (dec ? ',' + dec : '');
  }

  const laggTill = (k, i) => k[i].length < MAX[i] ? k.map((b, j) => j === i ? [...b, ...nya(1)] : b) : null;
  const taBort = (k, i, id) => k[i].length ? k.map((b, j) => j !== i ? b : id ? b.filter(x => x !== id) : b.slice(0, -1)) : null;

  /* Ett block blir tio i kolumnen till höger. Ger null om de inte ryms. */
  function dela(k, i, id = k[i].at(-1)) {
    if (i > 2 || !k[i].includes(id) || k[i + 1].length + 10 > MAX[i + 1]) return null;
    const tio = nya(10);
    return { k: k.map((b, j) => j === i ? b.filter(x => x !== id) : j === i + 1 ? [...b, ...tio] : b), ett: id, tio };
  }
  /* Tio block blir ett i kolumnen till vänster. Ger null om det inte går. */
  function vaxla(k, i) {
    if (i < 1 || k[i].length < 10 || k[i - 1].length >= MAX[i - 1]) return null;
    const [ett] = nya(1), tio = k[i].slice(0, 10);
    return { k: k.map((b, j) => j === i ? b.slice(10) : j === i - 1 ? [...b, ett] : b), ett, tio };
  }

  /* Läser "2,35" och väljer vilket block som är en hel. Det som redan är valt behålls om talet ryms.
     Ger { k, hel } eller { fel }. */
  function las(text, hel) {
    const t = text.replace(/[\s\u00a0]/g, '').replace('.', ',');
    if (!/^\d+(,\d+)?$/.test(t)) return { fel: 'Skriv ett tal med siffror, till exempel 234 eller 2,35.' };
    let [h, d = ''] = t.split(','); h = h.replace(/^0+(?=\d)/, ''); d = d.replace(/0+$/, '');
    const gar = x => d.length <= 3 - x && (h === '0' || h.length <= x + 1);
    const val = [hel, 3, 2, 1, 0].find(gar);
    if (val === undefined) return { fel: d.length > 3 ? 'Talet får ha högst tre decimaler.' : 'Brädan har fyra talsorter, så talet får ha högst fyra siffror.' };
    const siffror = (h + d.padEnd(3 - val, '0')).slice(-4).padStart(4, '0');
    return { k: [...siffror].map(s => nya(+s)), hel: val };
  }
  return { VARDE, MAX, tom, borjaEfter, potens, sort, summa, skriv, laggTill, taBort, dela, vaxla, las };
})();
if (typeof module !== 'undefined') module.exports = Brada;
