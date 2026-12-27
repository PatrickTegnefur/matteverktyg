/* Slumpar fram uppgifter ur mallarna i mallar.js. Filen vet inget om sidan.
   Räknemotorn kommer från Uppgiftsbanken (repot PT_Arbetsblad) och räknar med exakta bråk.

   En mall:  { p, v, t, s, l, f, fig }
     p  tal som slumpas, i ordning. '2..9' = heltal i intervallet, '2,5,10' = ett ur listan,
        '=a*b' = räknas ut, '|cm|dm' = en av texterna. Gränserna får använda tidigare tal.
     v  villkor som måste vara sant, annars slumpas nya tal. Exempel: 'a>b && c!=0'
     t  uppgiften, s svaret, l lösningen (en rad per steg). {…} räknas ut och skrivs in.
     f  vanliga fel: [fel svar, hur eleven kan ha tänkt]. Blir svarsalternativ i flervalsfrågor.
     fig en figur, se figurer.js. Exempel: { typ: 'rect', w: '{a}', h: '{b}' }

   Funktioner i {…}:
     n(k) tal   p(k) tal med parentes om det är negativt   f(a,b) bråk   r(k) förkortat bråk   bl(k) blandad form
     sym(k) + eller −   pn(k) " + 5" eller " − 5"
     st(k) stora tal med mellanrum: 12 500   dec(k,2) två decimaler
     x(k) 3x, x eller −x   px(k) " + 3x"   pol(a,b) ax + b   pol2(a,b,c) ax² + bx + c   (sista argumentet kan vara en annan bokstav)

   Bråk och divisioner skrivs ⟦täljare|nämnare⟧ i texterna, aldrig med kolon. Är täljaren eller nämnaren själv ett bråk
   skrivs det yttre bråket ⟬täljare‖nämnare⟭: ⟬⟦3|4⟧‖⟦2|5⟧⟭. Exponenter skrivs 10⟪6⟫ och ▢ är en tom ruta. */
const Motor = (() => {
  const M = '\u2212';                                                      // riktigt minustecken
  const sgd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const Q = (n, d = 1) => { if (!isFinite(n) || !isFinite(d) || !d) throw 'odefinierat'; if (d < 0) { n = -n; d = -d; } const g = sgd(n, d) || 1; return { n: n / g, d: d / g }; };
  const plus = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d), minus = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d);
  const ganger = (x, y) => Q(x.n * y.n, x.d * y.d), delat = (x, y) => Q(x.n * y.d, x.d * y.n), jamfor = (x, y) => Math.sign(x.n * y.d - y.n * x.d);

  /* ---------- Skriva tal ---------- */
  const heltal = n => (n < 0 ? M : '') + Math.abs(n);
  function decimaler(x, k) {
    const m = Math.round(Math.abs(x.n / x.d) * 10 ** k + 1e-9), t = String(m).padStart(k + 1, '0');
    return (x.n < 0 && m ? M : '') + t.slice(0, t.length - k) + (k ? ',' + t.slice(-k) : '');
  }
  function tal(x) {
    let d = x.d; [2, 5].forEach(p => { while (d % p === 0) d /= p; });
    if (d !== 1) throw 'inte ett ändligt decimaltal';
    let k = 0; while (Math.abs(x.n) * 10 ** k % x.d) k++;
    return decimaler(x, k);
  }
  const brak = (t, n) => `⟦${t}|${n}⟧`;
  const forkortat = x => x.d === 1 ? heltal(x.n) : (x.n < 0 ? M : '') + brak(Math.abs(x.n), x.d);
  const blandad = x => { const h = Math.floor(Math.abs(x.n) / x.d), rest = Math.abs(x.n) % x.d; return (x.n < 0 ? M : '') + (rest ? (h || '') + brak(rest, x.d) : h); };

  /* ---------- Skriva uttryck ---------- */
  function polynom(varden) {
    const v = typeof varden.at(-1) === 'string' ? varden.at(-1) : 'x', k = varden.filter(a => typeof a !== 'string'), grad = k.length - 1;
    let led = k.map((a, i) => ({ a, g: grad - i })).filter(l => l.a.n);
    if (!led.length) return '0';
    if (led[0].a.n < 0 && led.some(l => l.a.n > 0)) { const i = led.findIndex(l => l.a.n > 0); led.unshift(led.splice(i, 1)[0]); }   // börja med ett positivt led: 10 − 2x
    return led.map(({ a, g }, i) => {
      const stl = Q(Math.abs(a.n), a.d), bokstav = g ? v + (g > 1 ? '²' : '') : '', siffra = g && stl.n === stl.d ? '' : tal(stl);
      return (i ? (a.n < 0 ? ` ${M} ` : ' + ') : (a.n < 0 ? M : '')) + siffra + bokstav;
    }).join('');
  }
  const FN = {
    gcd: a => Q(sgd(a[0].n, a[1].n)), lcm: a => Q(Math.abs(a[0].n * a[1].n) / sgd(a[0].n, a[1].n)), abs: a => Q(Math.abs(a[0].n), a[0].d),
    floor: a => Q(Math.floor(a[0].n / a[0].d)), min: a => jamfor(a[0], a[1]) <= 0 ? a[0] : a[1], max: a => jamfor(a[0], a[1]) >= 0 ? a[0] : a[1], if: a => a[0].n ? a[1] : a[2],
    n: a => tal(a[0]), p: a => a[0].n < 0 ? `(${tal(a[0])})` : tal(a[0]), f: a => brak(heltal(a[0].n), heltal(a[1].n)), r: a => forkortat(a[0]), bl: a => blandad(a[0]),
    st: a => tal(a[0]).replace(/\d+/, h => h.length > 4 ? h.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : h),
    dec: a => decimaler(a[0], a[1].n), sym: a => a[0].n < 0 ? M : '+', pn: a => a[0].n ? (a[0].n < 0 ? ` ${M} ` : ' + ') + tal(FN.abs(a)) : '',
    x: a => polynom([a[0], Q(0), ...a.slice(1)]), px: a => a[0].n ? (a[0].n < 0 ? ` ${M} ` : ' + ') + polynom([FN.abs(a), Q(0), ...a.slice(1)]) : '',
    pol: polynom, pol2: polynom
  };

  /* ---------- Räkna ut ett uttryck, t.ex. "a*(b-1)" ---------- */
  function rakna(kalla, env) {
    const delar = kalla.match(/\d+(?:\.\d+)?|[A-Za-z_]\w*|&&|\|\||==|!=|<=|>=|[-+*\/^%(),<>]/g) || [];
    let i = 0; const se = () => delar[i], ta = () => delar[i++], sant = v => Q(v ? 1 : 0);
    const eller = () => { let v = och(); while (se() === '||') { ta(); const w = och(); v = sant(v.n || w.n); } return v; };
    const och = () => { let v = jmf(); while (se() === '&&') { ta(); const w = jmf(); v = sant(v.n && w.n); } return v; };
    const jmf = () => {
      let v = summa();
      while (['==', '!=', '<', '<=', '>', '>='].includes(se())) { const o = ta(), c = jamfor(v, summa()); v = sant({ '==': c === 0, '!=': c !== 0, '<': c < 0, '<=': c <= 0, '>': c > 0, '>=': c >= 0 }[o]); }
      return v;
    };
    const summa = () => { let v = produkt(); while (se() === '+' || se() === '-') v = ta() === '+' ? plus(v, produkt()) : minus(v, produkt()); return v; };
    const produkt = () => {
      let v = tecken();
      while (['*', '/', '%'].includes(se())) { const o = ta(), w = tecken(); v = o === '*' ? ganger(v, w) : o === '/' ? delat(v, w) : Q(((v.n % w.n) + w.n) % w.n); }
      return v;
    };
    const tecken = () => { if (se() === '-') { ta(); const v = tecken(); return Q(-v.n, v.d); } return potens(); };
    const potens = () => { const b = grund(); if (se() !== '^') return b; ta(); const e = tecken(); let r = Q(1); for (let k = 0; k < e.n; k++) r = ganger(r, b); return r; };
    const grund = () => {
      const t = ta(); if (t === undefined) throw 'uttrycket tar slut: ' + kalla;
      if (t === '(') { const v = eller(); if (ta() !== ')') throw 'parentes saknas: ' + kalla; return v; }
      if (/^\d/.test(t)) { const [h, d] = t.split('.'); return d ? Q(+(h + d), 10 ** d.length) : Q(+h); }
      if (se() === '(') { ta(); const a = []; if (se() !== ')') do a.push(eller()); while (se() === ',' && ta()); if (ta() !== ')') throw 'parentes saknas: ' + kalla; if (!FN[t]) throw 'okänd funktion ' + t; return FN[t](a); }
      if (t === 'pi') return Q(314159265, 1e8);
      if (env[t] === undefined) throw 'okänt tal ' + t; return env[t];
    };
    const v = eller(); if (i < delar.length) throw 'överblivet: ' + kalla; return v;
  }
  const fyll = (mall, env) => mall.replace(/\{([^{}]+)\}/g, (_, x) => { const v = rakna(x, env); return typeof v === 'string' ? v : forkortat(v); });

  /* ---------- Slumpa ---------- */
  let slump = Math.random;
  /* Slumptal som blir desamma varje gång för samma frö (mulberry32). Därför kan en kod ta fram samma uppgifter igen. */
  const medFro = fro => () => { fro = fro + 0x6D2B79F5 | 0; let t = Math.imul(fro ^ fro >>> 15, 1 | fro); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const nagon = a => a[Math.floor(slump() * a.length)];
  const blanda = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(slump() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function varde(regel, env) {
    if (regel[0] === '|') return nagon(regel.slice(1).split('|'));
    if (regel[0] === '=') return rakna(regel.slice(1), env);
    if (regel.includes('..')) { const [lag, hog] = regel.split('..').map(x => rakna(x, env).n); if (hog < lag) throw 'tomt intervall'; return Q(lag + Math.floor(slump() * (hog - lag + 1))); }
    return rakna(nagon(regel.split(',')), env);
  }
  const utanDubblett = text => text.split('\n').map(rad => rad.split(' = ').filter((d, i, a) => d !== a[i - 1] && !(a[i + 1]?.startsWith(d + ' ') && /^ [a-zåäö²]+$/.test(a[i + 1].slice(d.length)))).join(' = ')).join('\n');   // 9/4 = 9/4 blir 9/4, och 5/3 = 5/3 km blir 5/3 km
  /* En uppgift ur en mall, eller null om talen inte gick ihop */
  function ur(mall) {
    for (let forsok = 0; forsok < 500; forsok++) {
      const env = {};
      try { Object.entries(mall.p || {}).forEach(([k, regel]) => env[k] = varde(regel, env)); if (mall.v && !rakna(mall.v, env).n) continue; } catch (e) { if (/okän|parentes|överbliv|slut:/.test(e)) throw e; continue; }
      const u = { t: fyll(mall.t, env), s: fyll(mall.s, env), l: mall.l ? utanDubblett(fyll(mall.l, env)) : '', f: [] };
      if (mall.fig) u.fig = Object.fromEntries(Object.entries(mall.fig).map(([k, v]) => [k, fyll(v, env)]));
      (mall.f || []).forEach(([fel, tanke]) => { let text; try { text = fyll(fel, env); } catch { return; } if (text !== u.s && !u.f.some(x => x[0] === text)) u.f.push([text, fyll(tanke, env)]); });
      return u;
    }
    return null;
  }
  /* Det som skiljer två uppgifter åt. Med figur är texten ofta densamma. */
  const nyckel = u => u.fig ? u.t + JSON.stringify(u.fig) : u.t;
  /* Ny uppgift till ett delmål. undvik: nycklar som redan används. flerval: svarsalternativ av vanliga fel, om det finns minst två.
     fro: ett tal som bestämmer vilken uppgift det blir. Utan frö blir den ny varje gång. */
  function ny(steg, { undvik = [], flerval = false, fro } = {}) {
    let reserv = null; slump = fro === undefined ? Math.random : medFro(fro);
    for (let forsok = 0; forsok < 150; forsok++) {
      const mall = nagon(steg.mallar), u = ur(mall); if (!u) continue;
      const upp = { steg: steg.id, gor: mall.gor || steg.gor, t: u.t, s: u.s, l: u.l };
      if (u.fig) upp.fig = u.fig;
      if (flerval && u.f.length > 1) upp.alt = blanda([{ t: u.s, ratt: true }, ...blanda(u.f).slice(0, 3).map(([t, tanke]) => ({ t, tanke }))]);
      if (!undvik.includes(nyckel(u)) && (!flerval || upp.alt)) return upp;
      if (!reserv || (flerval && upp.alt && !reserv.alt)) reserv = upp;
    }
    return reserv;
  }

  /* ---------- Bråk som vanlig text: ⟦x + 3|4⟧ skrivs (x + 3)/4 och ⟬⟦3|4⟧‖⟦2|5⟧⟭ skrivs (3/4)/(2/5) ---------- */
  const del = t => /^[\d,]*[a-zA-Z]?²?$/.test(t) ? t : `(${t})`;
  const UPP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻', NED = '0123456789−';
  const tillText = t => t.replace(/⟬([^‖⟭]*)‖([^⟭]*)⟭/g, (_, a, b) => del(tillText(a)) + '/' + del(tillText(b))).replace(/⟪([^⟫]*)⟫/g, (_, e) => [...e].map(c => UPP[NED.indexOf(c)] ?? c).join('')).replace(/(\d)?⟦([^|⟧]*)\|([^⟧]*)⟧/g, (_, h, a, b) => (h ? h + ' ' : '') + del(a) + '/' + del(b));
  const franText = t => t.replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g, (_, e) => `10⟪${[...e].map(c => NED[UPP.indexOf(c)]).join('')}⟫`).replace(/(^|[^\wåäöÅÄÖ²)])(\([^()]+\)|10⟪[^⟫]+⟫|\d+(?:,\d+)?[a-zA-Z]?²?|[a-zA-Z]²?)\/(\([^()]+\)|10⟪[^⟫]+⟫|\d+(?:,\d+)?[a-zA-Z]?²?|[a-zA-Z]²?)(?![\wåäöÅÄÖ])/g,
    (_, fore, a, b) => {
      const [ta, na] = [a, b].map(x => x.replace(/^\((.*)\)$/, '$1')), [tb, nb] = [ta, na].map(franText);
      return fore + ((tb + nb).includes('⟦') ? `⟬${tb}‖${nb}⟭` : brak(ta, na));
    });

  return { ny, ur, nyckel, rakna, tillText, franText };
})();
if (typeof module !== 'undefined') module.exports = Motor;
