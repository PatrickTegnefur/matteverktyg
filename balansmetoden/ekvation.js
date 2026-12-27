/* Reglerna för ekvationer. Vet inget om sidan.
   Ett led är { a, n, b, m, f } och betyder f(ax/n + b/m). Ledet 14 är { a: 0, n: 1, b: 14, m: 1, f: 1 }.
   En ekvation är { v: led, h: led }. En åtgärd är { op, tal } där op är + − · eller / och görs i båda led.
   Åtgärden { op: 'in' } multiplicerar in i parentesen. Den skriver bara om vänsterledet. */
const Ekvation = (() => {
  const sgd = (a, b) => b ? sgd(b, a % b) : Math.abs(a);
  const led = (a, n, b, m = 1, f = 1) => { const d = a ? sgd(a, n) : n, e = b ? sgd(b, m) : m; return { a: a / d, n: n / d, b: b / e, m: m / e, f }; };

  function utfor(l, { op, tal }) {
    if (op === '+') return led(l.a, l.n, l.b + tal * l.m, l.m);
    if (op === '−') return led(l.a, l.n, l.b - tal * l.m, l.m);
    if (l.f > 1) return { ...l, f: op === '·' ? l.f * tal : l.f / tal };
    return op === '·' ? led(l.a * tal, l.n, l.b * tal, l.m) : led(l.a, l.n * tal, l.b, l.m * tal);
  }
  /* Hur många åtgärder som är kvar tills x är ensamt i vänsterledet */
  const kvar = ({ v }) => (v.f > 1 ? 1 : 0) + (v.b ? 1 : 0) + (v.a !== 1 || v.n !== 1 ? 1 : 0);
  const lost = e => kvar(e) === 0;
  const tal = b => `${b < 0 ? '−' : '+'}\u00a0${Math.abs(b)}`;

  /* Gör åtgärden. ok: false = den går inte att göra här, och skal säger varför.
     narmare: x blev mer ensamt. flagga: åtgärden är riktig, men det finns en enklare väg. brak: talen gick inte jämnt ut. */
  function gor(e, at) {
    const { v, h } = e;
    if (at.op === 'in') return { ok: true, ny: { v: led(v.a * v.f, v.n, v.b * v.f, v.m), h }, narmare: true };
    if (!at.tal) return { ok: false, skal: at.op === '/' ? 'Det går inte att dividera med 0.' : at.op === '·' ? 'Gånger 0 gör båda led till 0. Då försvinner x.' : `${at.op} 0 ändrar ingenting. Välj ett annat tal.` };
    if (v.f > 1 && '+−'.includes(at.op)) return { ok: false, skal: at.tal === Math.abs(v.b)
      ? `${at.tal} står inne i parentesen och är multiplicerat med ${v.f}. Ta hand om parentesen först.` : 'Då är parentesen fortfarande kvar. Ta hand om den först.' };
    if (v.f > 1 && at.op === '/' && v.f % at.tal) return { ok: false, skal: `${v.f} går inte att dividera jämnt med ${at.tal}. Vilket tal tar bort ${v.f}?` };
    const ny = { v: utfor(v, at), h: utfor(h, at) }, narmare = kvar(ny) < kvar(e), brak = ny.v.m > 1 || ny.h.m > 1;
    let flagga = '';
    if (brak && v.m === 1 && h.m === 1) flagga = v.b
      ? `Du får göra så, men nu blev det bråk. Det är enklare att ta bort ${tal(v.b)} först. Ångra och prova!`
      : 'Du får göra så, men det gick inte jämnt ut. Ångra och prova ett annat tal!';
    else if (narmare && v.b && v.m === 1 && v.f === 1 && '·/'.includes(at.op)) flagga = at.op === '/'
      ? `Det går, för alla tal gick jämnt ut den här gången. Oftast är det enklare att ta bort ${tal(v.b)} först.`
      : `Det går, för du multiplicerade alla termer med ${at.tal}. Oftast är det enklare att ta bort ${tal(v.b)} först.`;
    return { ok: true, ny, narmare, brak, flagga };
  }

  const MOTSATS = { '+': 'minus', '−': 'plus' };
  function ledtrad({ v, h }) {
    if (v.f > 1) return [`${v.f} är multiplicerat med hela parentesen. Du kan välja mellan två vägar.`,
      `Dividera båda led med ${v.f}, eller multiplicera in ${v.f} i parentesen. Båda vägarna är rätt.`];
    if (v.m > 1 || h.m > 1) return ['Bråken gör det krångligt. Du kan ångra och börja med något annat.', `Ångra, eller multiplicera båda led med ${Math.max(v.m, h.m)} så försvinner bråken.`];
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
    if (at.op === 'in') return svar === fore ? `${at.f} ska multipliceras med varje term i parentesen, även ${fore}.` : 'Inte riktigt. Multiplicera en gång till.';
    const { op, tal: t } = at, f = fore;
    const andra = { '+': f - t, '−': f + t, '·': f + t, '/': f - t }[op];
    if (svar === andra) return { '+': 'Titta på tecknet en gång till. Det står plus.', '−': 'Titta på tecknet en gång till. Det står minus.', '·': 'Titta på tecknet en gång till. Det står gånger.', '/': 'Titta en gång till. Bråkstrecket betyder delat med.' }[op];
    if (svar === f) return 'Du behöver göra samma sak i det här ledet också.';
    return Math.abs(svar - ratt) <= 2 ? 'Nästan! Räkna en gång till.' : 'Inte riktigt. Räkna en gång till.';
  }

  return { gor, utfor, kvar, lost, ledtrad, felsvar, tal };
})();
