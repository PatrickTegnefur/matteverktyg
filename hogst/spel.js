/* Högst vinner: korten, brädena och datorns drag. Går att köra i node. */
const Hogst = (() => {
  const RUNDOR = 6, slump = n => Math.floor(Math.random() * n), tal = t => String(Math.round(t * 1000) / 1000).replace('-', '−').replace('.', ',');
  const br = (a, b) => `<span class="pt-brak"><span>${a}</span><span>${b}</span></span>`;
  /* rutor = antal platser, max = högsta kortet, varde räknar ut brädet, html ritar det med r[i] på plats i */
  const NIVAER = {
    brak: { rutor: 2, max: 9, varde: ([a, b]) => a / b, html: r => br(r[0], r[1]), forklara: ([a, b]) => `${br(a, b)} ${Number.isInteger(a / b * 1000) ? '=' : '≈'} ${tal(a / b)}` },
    potens: { rutor: 2, max: 5, varde: ([a, b]) => a ** b, html: r => `${r[0]}<sup>${r[1]}</sup>`, forklara: ([a, b]) => `${a}<sup>${b}</sup> = ${b > 1 ? Array(b).fill(a).join(' · ') + ' = ' : ''}${a ** b}` },
    uttryck: { rutor: 3, max: 9, varde: ([a, b, c]) => a * (b - c), html: r => `${r[0]}<i>·</i><i>(</i>${r[1]}<i>−</i>${r[2]}<i>)</i>`, forklara: ([a, b, c]) => `${a} · (${b} − ${c}) = ${a} · ${b < c ? `(${tal(b - c)})` : b - c} = ${tal(a * (b - c))}` }
  };
  const sort = niva => niva === 'blandat' ? Object.keys(NIVAER)[slump(3)] : niva;
  function runda(niva, borjar) { const sorten = sort(niva), n = NIVAER[sorten].rutor; return { sorten, lagst: slump(4) === 0, brad: [Array(n).fill(null), Array(n).fill(null)], tur: borjar, kort: null, kvar: 2 * n }; }
  const dra = r => { r.kort = 1 + slump(NIVAER[r.sorten].max); return r.kort; };
  function lagg(r, i, j) { r.brad[i][j] = r.kort; r.kort = null; r.kvar--; r.tur = 1 - r.tur; }
  const varden = r => r.brad.map(NIVAER[r.sorten].varde);
  /* 0 eller 1 = den spelaren vann rundan, −1 = lika */
  function vinnare(r) { const [a, b] = varden(r); return Math.abs(a - b) < 1e-9 ? -1 : (a > b) !== r.lagst ? 0 : 1; }
  const lediga = r => r.brad.flatMap((b, i) => b.map((t, j) => t === null ? [i, j] : null).filter(Boolean));
  /* Datorn provar varje ledig ruta och fyller resten på måfå många gånger */
  function datorns(r, n = 250) {
    let basta = -1, val = null; const vem = r.tur;
    for (const [i, j] of lediga(r)) { let s = 0; for (let k = 0; k < n; k++) { const q = { ...r, brad: r.brad.map(b => [...b]) }; q.brad[i][j] = r.kort; q.brad = q.brad.map(b => b.map(t => t === null ? 1 + slump(NIVAER[r.sorten].max) : t)); const v = vinnare(q); s += v === vem ? 1 : v < 0 ? .5 : 0; } if (s > basta) { basta = s; val = [i, j]; } }
    return val;
  }
  return { RUNDOR, NIVAER, tal, runda, dra, lagg, varden, vinnare, lediga, datorns };
})();
if (typeof module !== 'undefined') module.exports = Hogst;
