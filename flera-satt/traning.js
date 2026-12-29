/* Uppgifterna till arbetsbladen: ett talområde, ett räknesätt och en nivå (0 till 2) ger två tal.
   Vet inget om sidan. Svaret räknas som bråk med heltal i täljare och nämnare, så att det alltid blir exakt.
   Talen har samma form som i metoderna: 2.5 för decimaltal och '3/4' eller '2' för bråk. */
const Traning = (() => {
  const s = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ett = (...l) => l[s(0, l.length - 1)];
  const sgd = (a, b) => b ? sgd(b, a % b) : Math.abs(a), D = (i, d) => +(i / 10 ** d).toFixed(d);
  const las = v => { if (typeof v === 'string') { const [t, n = 1] = v.split('/').map(Number); return [t, n]; } return [Math.round(v * 1e4), 1e4]; };
  const kort = (t, n) => { const g = sgd(t, n) * (n < 0 ? -1 : 1); return [t / g, n / g]; };
  const svar = (sort, a, b) => { const [t, n] = las(a), [p, q] = las(b); return kort(...{ add: [t * q + p * n, n * q], sub: [t * q - p * n, n * q], mul: [t * p, n * q], div: [t * q, n * p] }[sort]); };
  const jamn = (x, tio = 10) => x % tio === 0;      // decimaltal ska ha en sista siffra som inte är noll
  const udda = f => { let x; do x = f(); while (jamn(x)); return x; };
  const tecken = x => ett(-1, 1) * x;
  const text = (t, n) => n === 1 ? String(t) : `${t}/${n}`;
  const akta = (...n) => { const y = ett(...n); let t; do t = s(1, y - 1); while (sgd(t, y) > 1); return [t, y]; };      // ett bråk mindre än 1 i enklaste form

  const TAL = {
    hel: {
      add: [() => [s(13, 89), s(13, 89)], () => [s(120, 890), s(120, 890)], () => [s(1100, 8900), s(150, 990)]],
      sub: [() => { const b = s(12, 68); return [s(b + 11, 99), b]; }, () => { const b = s(110, 680); return [s(b + 80, 990), b]; }, () => [s(1100, 9000), s(150, 990)]],
      mul: [() => [s(12, 39), s(3, 9)], () => [udda(() => s(12, 59)), s(11, 19)], () => [udda(() => s(21, 99)), udda(() => s(21, 99))]],
      div: [() => { const d = s(3, 9); return [d * s(11, 20), d]; }, () => { const d = s(3, 9); return [d * s(21, 140), d]; }, () => { const d = ett(11, 12, 15, 20, 25); return [d * udda(() => s(11, 45)), d]; }]
    },
    dec: {
      add: [() => [D(udda(() => s(11, 98)), 1), D(udda(() => s(11, 98)), 1)], () => [D(udda(() => s(110, 980)), 2), D(udda(() => s(11, 98)), 1)], () => [s(3, 40), D(udda(() => s(105, 4900)), ett(2, 3))]],
      sub: [() => { const b = udda(() => s(11, 60)); return [D(udda(() => s(b + 11, 99)), 1), D(b, 1)]; }, () => { const b = udda(() => s(105, 580)); return [D(udda(() => s(Math.ceil(b / 10) + 5, 98)), 1), D(b, 2)]; }, () => { const b = udda(() => s(105, 880)); return [s(Math.ceil(b / 100) + 1, 20), D(b, 2)]; }],
      mul: [() => [s(3, 9), D(udda(() => s(2, 19)), 1)], () => [D(udda(() => s(2, 15)), 1), D(s(2, 9), 1)], () => [D(udda(() => s(12, 48)), 1), ett(D(udda(() => s(12, 35)), 1), D(udda(() => s(3, 25)), 2))]],
      div: [() => { const d = s(2, 9), q = udda(() => s(3, 32)); return jamn(d * q) ? null : [D(d * q, 1), d]; }, () => { const d = s(2, 9); return [D(d * s(2, 15), ett(0, 1)), D(d, 1)]; }, () => { const d = ett(12, 15, 25, 4, 6, 8); return [D(d * udda(() => s(3, 48)), 2), D(d, d < 10 ? 2 : 1)]; }]
    },
    neg: {
      add: [() => [-s(2, 9), s(2, 12)], () => ett([s(2, 15), -s(2, 19)], [-s(2, 15), -s(2, 15)]), () => [-s(12, 68), tecken(s(12, 68))]],
      sub: [() => { const a = s(1, 9); return ett([a, a + s(2, 9)], [-a, s(2, 9)]); }, () => [tecken(s(2, 15)), -s(2, 15)], () => ett([-s(12, 68), tecken(s(12, 68))], [s(12, 68), -s(12, 68)])],
      mul: [() => ett([-s(2, 9), s(2, 9)], [s(2, 9), -s(2, 9)]), () => [-s(2, 9), tecken(s(3, 12))], () => [-udda(() => s(12, 35)), tecken(s(3, 9))]],
      div: [() => { const d = s(2, 9); return [-d * s(2, 9), d]; }, () => { const d = s(2, 9); return [tecken(d * s(3, 12)), -d]; }, () => { const d = s(3, 12); return [-d * s(11, 25), tecken(d)]; }]
    },
    brak: {
      add: [() => { const n = s(5, 12), t = s(1, n - 2); return [text(t, n), text(s(1, n - 1), n)]; }, () => { const n = s(2, 5), [t, y] = akta(n), [p, q] = akta(n * s(2, 3)); return ett([text(t, y), text(p, q)], [text(p, q), text(t, y)]); }, () => { const [t, n] = akta(3, 4, 5, 6, 7), [p, q] = akta(3, 4, 5, 6, 8); return n % q && q % n ? [text(t, n), text(p, q)] : null; }],
      sub: [() => { const n = s(5, 12), t = s(3, n - 1); return [text(t, n), text(s(1, t - 1), n)]; }, () => { const n = s(2, 5); return ett([akta(n), akta(n * s(2, 3))], [akta(n * s(2, 3)), akta(n)]).map(b => text(...b)); }, () => { const [t, n] = akta(3, 4, 5, 6, 7), [p, q] = akta(3, 4, 5, 6, 8); return n % q && q % n ? [text(t, n), text(p, q)] : null; }],
      mul: [() => { const [t, n] = akta(3, 4, 5, 6, 7, 8, 9), h = ett(s(2, 6), n * s(2, 5)); return h < n ? [String(h), text(t, n)] : [text(t, n), String(h)]; }, () => [text(...akta(2, 3, 4, 5, 7)), text(...akta(3, 4, 5, 6, 8, 9))], () => { const a = akta(7, 8, 9, 10, 12, 14, 15), b = akta(8, 9, 10, 14, 15, 16, 21); return sgd(a[0], b[1]) > 1 && sgd(a[1], b[0]) > 1 ? [text(...a), text(...b)] : null; }],
      div: [() => { const [t, n] = akta(3, 4, 5, 6, 7, 8, 9); return ett([text(t, n), String(s(2, 5))], [String(s(2, 6)), text(1, n)]); }, () => { const n = s(5, 11), t = s(2, n - 1), m = s(2, 5); return ett([text(t, n), text(s(1, t - 1), n)], [text(...akta(m)), text(1, m * s(2, 3))]); }, () => [text(...akta(3, 4, 5, 6, 7, 8)), text(...akta(3, 4, 5, 6, 8, 9))]]
    }
  };
  // I multiplikation med bråk är alla tal olika, så att det går att följa vad som är vad
  const siffror = u => u.flatMap(v => v.split('/'));
  function duger(omr, sort, u) {
    if (!u) return false;
    const [a, b] = u, [t] = svar(sort, a, b); if (sort === 'sub' && omr !== 'neg' && t <= 0 || String(a) === String(b)) return false;
    return !(omr === 'brak' && sort === 'mul' && new Set(siffror(u)).size < siffror(u).length);
  }
  /* En uppgift som inte redan finns i listan tagna. Vänd ordning räknas som samma i addition och multiplikation. */
  const nyckel = (omr, sort, u) => omr + sort + (sort === 'add' || sort === 'mul' ? [...u].map(String).sort() : u).join('_');
  function ny(omr, sort, niva, tagna = new Set()) {
    let u, i = 0; do u = TAL[omr][sort][niva](); while (++i < 400 && (!duger(omr, sort, u) || i < 200 && tagna.has(nyckel(omr, sort, u))));
    tagna.add(nyckel(omr, sort, u)); return { omr, sort, niva, tal: u, svar: svar(sort, ...u) };
  }
  return { ny, svar, nyckel };
})();
if (typeof module !== 'undefined') module.exports = Traning;
