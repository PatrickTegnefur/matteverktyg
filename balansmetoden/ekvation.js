/* Reglerna för ekvationer. Vet inget om sidan.
   Ett led är { a, n, b } och betyder ax/n + b. Ledet 14 är alltså { a: 0, n: 1, b: 14 }.
   En ekvation är { v: led, h: led }. En åtgärd är { op, tal } där op är + − · eller / och görs i båda led. */
const Ekvation = (() => {
  const sgd = (a, b) => b ? sgd(b, a % b) : Math.abs(a);
  const led = (a, n, b) => ({ a, n, b });

  function utfor(l, { op, tal }) {
    if (op === '+') return led(l.a, l.n, l.b + tal);
    if (op === '−') return led(l.a, l.n, l.b - tal);
    const t = op === '·' ? l.a * tal : l.a, n = op === '/' ? l.n * tal : l.n, d = l.a ? sgd(t, n) : n;
    return led(t / d, n / d, op === '·' ? l.b * tal : l.b / tal);
  }
  /* Hur många åtgärder som är kvar tills x är ensamt i vänsterledet */
  const kvar = e => (e.v.b ? 1 : 0) + (e.v.a !== 1 || e.v.n !== 1 ? 1 : 0);
  const lost = e => kvar(e) === 0;
  const tal = b => `${b < 0 ? '−' : '+'}\u00a0${Math.abs(b)}`;

  /* Gör åtgärden i båda led. ok: false = den går inte att göra här, och skal säger varför. */
  function gor(e, at) {
    if (!at.tal) return { ok: false, skal: at.op === '/' ? 'Det går inte att dividera med 0.' : at.op === '·' ? 'Gånger 0 gör båda led till 0. Då försvinner x.' : `${at.op} 0 ändrar ingenting. Välj ett annat tal.` };
    const ny = { v: utfor(e.v, at), h: utfor(e.h, at) };
    if (!Number.isInteger(ny.v.b)) return { ok: false, skal: `Hela ledet ska divideras, även ${tal(e.v.b)}. Det går inte jämnt ut. Ta bort ${tal(e.v.b)} först.` };
    if (!Number.isInteger(ny.h.b)) return { ok: false, skal: `${e.h.b} delat med ${at.tal} går inte jämnt ut. Välj ett annat tal.` };
    return { ok: true, ny, narmare: kvar(ny) < kvar(e) };
  }

  const MOTSATS = { '+': 'minus', '−': 'plus' };
  function ledtrad({ v }) {
    if (v.b) {
      const t = tal(v.b), s = t[0];
      return [v.a === 1 && v.n === 1 ? `x är inte ensamt. Vad står tillsammans med x?` : `Börja med det som är längst från x. Det är ${t}.`,
        `${t} försvinner om du gör motsatsen. Motsatsen till ${s === '+' ? 'plus' : 'minus'} är ${MOTSATS[s]}.`];
    }
    if (v.n > 1) return [`x är delat med ${v.n}. Vad är motsatsen till att dividera?`, `Multiplicera båda led med ${v.n}.`];
    return [`${v.a}x betyder ${v.a} · x. Vad är motsatsen till att multiplicera?`, `Dividera båda led med ${v.a}, så blir det ett x kvar.`];
  }

  /* Vad eleven kan ha tänkt när svaret blev fel */
  function felsvar(fore, at, ratt, svar) {
    const { op, tal: t } = at, f = fore;
    const andra = { '+': f - t, '−': f + t, '·': f + t, '/': f - t }[op];
    if (svar === andra) return { '+': 'Titta på tecknet en gång till. Det står plus.', '−': 'Titta på tecknet en gång till. Det står minus.', '·': 'Titta på tecknet en gång till. Det står gånger.', '/': 'Titta en gång till. Bråkstrecket betyder delat med.' }[op];
    if (svar === f) return 'Du behöver göra samma sak i det här ledet också.';
    return Math.abs(svar - ratt) <= 2 ? 'Nästan! Räkna en gång till.' : 'Inte riktigt. Räkna en gång till.';
  }

  return { gor, utfor, kvar, lost, ledtrad, felsvar, tal };
})();
