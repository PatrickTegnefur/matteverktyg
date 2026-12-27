/* Reglerna för ekvationer. Vet inget om sidan.
   Ett led är { a, n, b, m, f, q } och betyder f(ax/n + b/m) delat med q. Ledet 14 är { a: 0, n: 1, b: 14, m: 1, f: 1, q: 1 }.
   En ekvation är { v: led, h: led }. En åtgärd är { op, tal, x } där op är + − · eller / och görs i båda led.
   x: true betyder att talet är en x-term, som − 2x.
   Åtgärden { op: 'in' } multiplicerar in i parentesen. Den skriver bara om vänsterledet. */
const Ekvation = (() => {
  const sgd = (a, b) => b ? sgd(b, a % b) : Math.abs(a);
  const led = (a, n, b, m = 1, f = 1, q = 1) => { const d = (a ? sgd(a, n) : Math.abs(n)) * Math.sign(n), e = (b ? sgd(b, m) : Math.abs(m)) * Math.sign(m); return { a: a / d, n: n / d, b: b / e || 0, m: m / e, f, q }; };

  function utfor(l, { op, tal, x }) {
    if (x) return led(l.a + (op === '+' ? tal : -tal) * l.n, l.n, l.b, l.m);
    if (op === '+') return led(l.a, l.n, l.b + tal * l.m, l.m);
    if (op === '−') return led(l.a, l.n, l.b - tal * l.m, l.m);
    if (l.f > 1 || l.q > 1) { const f = op === '·' ? l.f * tal : l.f, q = op === '/' ? l.q * tal : l.q, d = sgd(f, q); return { ...l, f: f / d, q: q / d }; }
    return op === '·' ? led(l.a * tal, l.n, l.b * tal, l.m) : led(l.a, l.n * tal, l.b, l.m * tal);
  }
  const iBada = ({ v, h }) => v.a !== 0 && h.a !== 0;
  const medX = ({ v, h }) => v.a ? v : h;
  const lika = ({ v, h }) => v.n * h.n / sgd(v.n, h.n);      // minsta gemensamma nämnaren till x-termerna
  /* Hur många åtgärder som är kvar tills x är ensamt i ett av leden */
  function kvar(e) {
    const { v, h } = e;
    if (iBada(e)) return 1 + (v.n > 1 ? 1 : 0) + (h.n > 1 ? 1 : 0) + (v.b && h.b ? 1 : 0) + (Math.abs(v.a / v.n - h.a / h.n) !== 1 ? 1 : 0);
    const l = medX(e);
    return (l.f > 1 ? 1 : 0) + (l.q > 1 ? 1 : 0) + (l.b ? 1 : 0) + (l.a !== 1 || l.n !== 1 ? 1 : 0);
  }
  const lost = e => kvar(e) === 0;
  const medMinus = b => `${b < 0 ? '−' : ''}${Math.abs(b)}`;
  const xterm = a => a === 1 ? 'x' : a === -1 ? '−x' : medMinus(a) + 'x';
  const tal = b => `${b < 0 ? '−' : '+'}\u00a0${Math.abs(b)}`;

  /* Gör åtgärden. ok: false = den går inte att göra här, och skal säger varför.
     narmare: x blev mer ensamt. flagga: åtgärden är riktig, men det finns en enklare väg. brak: talen gick inte jämnt ut. */
  function gor(e, at) {
    const { v, h } = e;
    if (at.op === 'in') return { ok: true, ny: { v: led(v.a * v.f, v.n, v.b * v.f, v.m, 1, v.q), h }, narmare: true };
    if (at.x && '·/'.includes(at.op)) return { ok: false, skal: 'Multiplicera eller dividera med ett tal, inte med x.' };
    if (at.tal < 0 && '+−'.includes(at.op)) return { ok: false, skal: 'Skriv talet utan minustecken. Välj plus eller minus med knapparna.' };
    if (!at.tal) return { ok: false, skal: at.op === '/' ? 'Det går inte att dividera med 0.' : at.op === '·' ? 'Gånger 0 gör båda led till 0. Då försvinner x.' : `${at.op} 0 ändrar ingenting. Välj ett annat tal.` };
    if (v.q > 1 && '+−'.includes(at.op)) return { ok: false, skal: !at.x && at.tal === Math.abs(v.b)
      ? `${at.tal} står i täljaren och är delat med ${v.q}. Ta bort nämnaren först.` : 'Då är bråket fortfarande kvar. Ta bort nämnaren först.' };
    if ((v.f > 1 || v.q > 1) && at.tal < 0) return { ok: false, skal: 'Använd ett positivt tal här.' };
    if (v.f > 1 && '+−'.includes(at.op)) return { ok: false, skal: at.tal === Math.abs(v.b)
      ? `${at.tal} står inne i parentesen och är multiplicerat med ${v.f}. Ta hand om parentesen först.` : 'Då är parentesen fortfarande kvar. Ta hand om den först.' };
    if (v.f > 1 && v.q === 1 && at.op === '/' && v.f % at.tal) return { ok: false, skal: `${v.f} går inte att dividera jämnt med ${at.tal}. Vilket tal tar bort ${v.f}?` };
    const ny = { v: utfor(v, at), h: utfor(h, at) }, narmare = kvar(ny) < kvar(e), bada = iBada(e), l = medX(e),
      tal1 = u => u.v.m === 1 && u.h.m === 1, x1 = u => u.v.n === 1 && u.h.n === 1, brak = tal1(e) && !tal1(ny) || bada && x1(e) && !x1(ny);
    let flagga = '';
    if (brak) flagga = bada && !x1(e) ? 'Du får göra så, men nu blev det fler bråk. Det är enklare att multiplicera bort nämnarna. Ångra och prova!' : bada ? 'Du får göra så, men nu blev det bråk. Det är enklare att börja ta bort den minsta x-termen. Ångra och prova!'
      : l.b ? `Du får göra så, men nu blev det bråk. Det är enklare att ta bort ${tal(l.b)} först. Ångra och prova!`
      : 'Du får göra så, men det gick inte jämnt ut. Ångra och prova ett annat tal!';
    else if (at.x && bada && medX(ny).a < 0 && v.a > 0 && h.a > 0) flagga = 'Det går, men nu blev x-termen negativ. Det är enklare att börja ta bort den minsta x-termen.';
    else if (narmare && !bada && l.b && l.m === 1 && l.f === 1 && l.q === 1 && '·/'.includes(at.op)) flagga = at.op === '/'
      ? `Det går, för alla tal gick jämnt ut den här gången. Oftast är det enklare att ta bort ${tal(l.b)} först.`
      : `Det går, för du multiplicerade alla termer med ${medMinus(at.tal)}. Oftast är det enklare att ta bort ${tal(l.b)} först.`;
    return { ok: true, ny, narmare, brak, flagga };
  }

  const MOTSATS = { '+': 'minus', '−': 'plus' };
  function ledtrad(e) {
    const { h } = e, bada = iBada(e), v = bada ? e.v : medX(e);
    if (v.q > 1) return [`Hela täljaren är delad med ${v.q}. Vad är motsatsen till att dividera?`, `Multiplicera båda led med ${v.q}, så försvinner nämnaren.`];
    if (v.f > 1) return [`${v.f} är multiplicerat med hela parentesen. Du kan välja mellan två vägar.`,
      `Dividera båda led med ${v.f}, eller multiplicera in ${v.f} i parentesen. Båda vägarna är rätt.`];
    if (e.v.m > 1 || h.m > 1) return ['Bråken gör det krångligt. Du kan ångra och börja med något annat.', `Ångra, eller multiplicera båda led med ${Math.max(e.v.m, h.m)} så försvinner bråken.`];
    if (bada && (v.n > 1 || h.n > 1)) return [v.n > 1 && h.n > 1 ? `x står i bråk i båda led. Vilket tal är delbart med både ${v.n} och ${h.n}?` : 'Börja med att ta bort nämnaren. Vad är motsatsen till att dividera?',
      `Multiplicera båda led med ${lika(e)}. Tänk på att varje term ska multipliceras.`];
    if (bada) {
      const a = Math.min(v.a, h.a);
      return ['Det finns x i båda led. Börja ta bort den minsta x-termen. Vilken är det?',
        `${xterm(a)} är minst. ${a < 0 ? 'Addera' : 'Subtrahera'} ${xterm(Math.abs(a))} i båda led, så försvinner den.`];
    }
    if (v.b) {
      const t = tal(v.b), s = t[0];
      return [v.a === 1 && v.n === 1 ? `x är inte ensamt. Vad står tillsammans med x?` : `Börja med det som är längst från x. Det är ${t}.`,
        `${t} försvinner om du gör motsatsen. Motsatsen till ${s === '+' ? 'plus' : 'minus'} är ${MOTSATS[s]}.`];
    }
    if (v.n > 1) return [`x är delat med ${v.n}. Vad är motsatsen till att dividera?`, `Multiplicera båda led med ${v.n}.`];
    return [`${xterm(v.a)} betyder ${medMinus(v.a)} · x. Vad är motsatsen till att multiplicera?`, `Dividera båda led med ${medMinus(v.a)}, så blir det ett x kvar.${v.a < 0 ? ' Tänk på tecknen!' : ''}`];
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

  return { medX, gor, utfor, kvar, lost, ledtrad, felsvar, tal };
})();
