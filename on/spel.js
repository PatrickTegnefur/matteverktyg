/* Erövra ön: reglerna och datorns drag. Går att köra i node. */
const On = (() => {
  const OAR = { liten: { kol: 14, rad: 10 }, stor: { kol: 20, rad: 12 } };
  const NIVAER = { hela: { sida: 1, omkrets: false }, halva: { sida: .5, omkrets: false }, omkrets: { sida: 1, omkrets: true } };
  const slump = n => Math.floor(Math.random() * n), kasta = () => [1 + slump(6), 1 + slump(6)];
  /* mark[y][x] är 0 eller 1 för ägaren, annars null. Spelare 0 börjar längst ner till vänster och spelare 1 längst upp till höger. */
  const nytt = (o, tur = 0) => ({ ...OAR[o], mark: Array.from({ length: OAR[o].rad }, () => Array(OAR[o].kol).fill(null)), rutor: [], tur, pass: 0, slut: false });
  const horn = (p, i) => i ? [p.kol - 1, 0] : [0, p.rad - 1];
  const agare = (p, x, y) => x < 0 || y < 0 || x >= p.kol || y >= p.rad ? undefined : p.mark[y][x];
  /* Får spelare i lägga en rektangel med bredden b och höjden h med övre vänstra hörnet i (x, y)? */
  function far(p, i, x, y, b, h) {
    if (x < 0 || y < 0 || x + b > p.kol || y + h > p.rad) return false;
    for (let r = y; r < y + h; r++) for (let k = x; k < x + b; k++) if (p.mark[r][k] !== null) return false;
    if (!p.rutor.some(q => q.i === i)) { const [a, c] = horn(p, i); return a >= x && a < x + b && c >= y && c < y + h; }
    for (let k = x; k < x + b; k++) if (agare(p, k, y - 1) === i || agare(p, k, y + h) === i) return true;
    for (let r = y; r < y + h; r++) if (agare(p, x - 1, r) === i || agare(p, x + b, r) === i) return true;
    return false;
  }
  function platser(p, i, [a, c]) {
    const ut = []; for (const [b, h] of a === c ? [[a, c]] : [[a, c], [c, a]]) for (let y = 0; y + h <= p.rad; y++) for (let x = 0; x + b <= p.kol; x++) if (far(p, i, x, y, b, h)) ut.push({ x, y, b, h });
    return ut;
  }
  const area = (p, i) => p.rutor.filter(q => q.i === i).reduce((s, q) => s + q.b * q.h, 0);
  function lagg(p, { x, y, b, h }) { for (let r = y; r < y + h; r++) for (let k = x; k < x + b; k++) p.mark[r][k] = p.tur; p.rutor.push({ i: p.tur, x, y, b, h }); p.pass = 0; p.tur = 1 - p.tur; }
  /* Spelet är slut när båda har fått passa direkt efter varandra */
  function passa(p) { p.pass++; if (p.pass >= 2) p.slut = true; p.tur = 1 - p.tur; }
  const vinnare = p => { const [a, b] = [area(p, 0), area(p, 1)]; return a === b ? -1 : a > b ? 0 : 1; };
  /* Fri mark som spelaren kan nå, räknat i rutor */
  function nar(p, i) {
    const sett = new Set(), ko = []; const in1 = (x, y) => { const k = x + ',' + y; if (agare(p, x, y) === null && !sett.has(k)) { sett.add(k); ko.push([x, y]); } };
    for (let y = 0; y < p.rad; y++) for (let x = 0; x < p.kol; x++) if (p.mark[y][x] === i) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => in1(x + a, y + b));
    const kant = sett.size; while (ko.length) { const [x, y] = ko.pop();[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => in1(x + a, y + b)); }
    return { kant, allt: sett.size };
  }
  /* Datorn går framåt och försöker lämna mer fri mark åt sig själv än åt den andra */
  function datorns(p, t) {
    const i = p.tur, m = 1 - i; let basta = -1e9, val = null;
    for (const q of platser(p, i, t)) {
      for (let r = q.y; r < q.y + q.h; r++) for (let k = q.x; k < q.x + q.b; k++) p.mark[r][k] = i;
      const a = nar(p, i), b = nar(p, m), v = a.kant - .8 * b.kant + .3 * (a.allt - b.allt) + Math.random() * 3;
      for (let r = q.y; r < q.y + q.h; r++) for (let k = q.x; k < q.x + q.b; k++) p.mark[r][k] = null;
      if (v > basta) { basta = v; val = q; }
    }
    return val;
  }
  return { OAR, NIVAER, kasta, nytt, horn, far, platser, area, lagg, passa, vinnare, datorns };
})();
if (typeof module !== 'undefined') module.exports = On;
