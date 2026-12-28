/* Matematikfigurer: välj en figur, ändra den genom att trycka på den, kopiera bilden.
   A är det man ritar just nu. Tre sorter:
     { sort: 'figur', typ, v }      en färdig figur (ritkod.js). v är värdena i fälten
     { sort: 'form', N, E, … }      en egen form på ett rutnät (form.js)
     { sort: 'kropp', delar, val }  delar som står på varandra (kroppar.js)
   Alla sorter har dessutom namn, texter (egna), flytt (flyttade texter), egna (utbytta eller dolda), lista (bokstäver) och not (rader i listan).
   D är hela bilden: { figs, akt, lika, namn }. figs är en till sex sådana figurer och A är figs[akt], den man ändrar i.
     lika = alla ritas i samma skala. namn = Figur 1, Figur 2 och så vidare står under figurerna.
   U är utseendet, gemensamt för alla figurer. D, U och Mina figurer sparas i webbläsaren under pm-figurer. */
(() => {
  const $ = id => document.getElementById(id), F = Ritkod.F, yta = $('yta'), pop = $('pop'), NYCKEL = 'pm-figurer';
  const NS = 'http://www.w3.org/2000/svg', INBADDAD = /[?&]embed/.test(location.search) && parent !== window;
  const num = s => parseFloat(String(s).replace(',', '.').replace('−', '-')), fmt = Ritkod.fmt, esc = Text.esc;
  const kopia = o => JSON.parse(JSON.stringify(o)), versal = s => s[0].toUpperCase() + s.slice(1), komma = x => String(x).replace('.', ',');
  const FARGER = [['Ingen', null], ['Teal', '#66C7C2'], ['Gul', '#FDD785'], ['Rosa', '#EC6095'], ['Blå', '#5B9BE6'], ['Orange', '#F4A261'], ['Grå', '#8A869A']];
  const FRI = ['tri', 'rect', 'para', 'trap', 'romb'], BYGG = { box: 'box', prism: 'prism', pyr: 'pyr', cyl: 'cyl', cone: 'cone', sph: 'sph' };
  const DIAGRAM = ['grid', 'line', 'tree', 'stapel', 'sektor', 'lada', 'brak'], FLEST = 6;
  const RUTNAT = ['tri', 'rect', 'para', 'trap', 'romb', 'kite', 'ngon', 'circ', 'pyth', 'netbox', 'netprism', 'netpyr', 'netcyl', 'netcone'], LANGD = { mm: .001, cm: .01, dm: .1, m: 1, km: 1000 };
  const DRAS = { circ: ['ra', 'c1', 'c2', 'ta', 's1', 's2'], para: ['al'], romb: ['al'], trap: ['d'] };   /* ändras med ett handtag, behöver inget fält */
  const KROPPVAL = { unit: 'cm', md: true, hm: 1, nm: false, sep: true, rest: false, hid: true };

  let U = { farg: 1, text: 1, linje: 1, sv: false, um: 0, tom: false }, D = null, A = null, bak = [], fram = [], filter = 'Alla', H = [], valt = null, lage = null, drag = null, last = false, sistaRuta = null, K = 1, platser = [], lagger = false;
  let sparat = {}; try { sparat = JSON.parse(Demo.minne.getItem(NYCKEL)) || {}; } catch { /* första gången, eller spärrat minne */ }
  if (sparat.U) U = rensaU(sparat.U);
  if (sparat.A) { sparat.D = sparat.A; delete sparat.A; }   /* så sparades den senaste figuren förut */
  function spara() { sparat = { U, D: D || sparat.D, mina: sparat.mina }; try { Demo.minne.setItem(NYCKEL, JSON.stringify(sparat)); return true; } catch { return false; } }
  const flera = () => D.figs.length > 1, nyA = a => A = D.figs[D.akt] = a, tillbakaTill = t => { D = JSON.parse(t); A = D.figs[D.akt]; };
  /* Kör f med en annan figur som den aktiva. k är hur mycket den förminskas */
  function med(a, k, f) { const fore = [A, K]; A = a; K = k; try { return f(); } finally { [A, K] = fore; } }

  /* ---------- Ångra ---------- */
  const minns = s => { bak.push(s || JSON.stringify(D)); if (bak.length > 80) bak.shift(); fram = []; };
  const andra = f => { minns(); f(); rita(); };
  function byt(fran, till) { if (!fran.length) return; stang(); lage = null; till.push(JSON.stringify(D)); tillbakaTill(fran.pop()); rita(); }

  /* ---------- Utseende ---------- */
  const ljus = (c, k) => { const m = Kropp.mix(c, k); return U.sv ? Kropp.gra(m) : m; };
  const yt = (i, k) => FARGER[i] && FARGER[i][1] ? ljus(FARGER[i][1], k) : 'none';
  function stil(red) {
    const y = A?.ytor || {}, s = { s: U.sv ? '#000000' : '#100E28', w: [1.75, 2.5, 3.5][U.linje] / K, fs: [16, 20, 25][U.text] / K, ms: 20 / Math.max(K, .55), farger: FARGER.slice(1).map((_, i) => yt(i + 1, .4)), lj: 0, bw: U.sv, um: U.um, red };
    return { ...s, fill: yt(U.farg, .78), base: y.base == null ? yt(U.farg, .45) : yt(y.base, .4), side: y.side == null ? yt(U.farg, .78) : yt(y.side, .4), top: y.top == null ? yt(U.farg, .62) : yt(y.top, .4), bot: 'none' };
  }
  const kroppstil = red => ({ ...KROPPVAL, ...A.val, ...stil(red), fs: stil().fs * 1.14, lj: .45 });
  const enhet = () => A.sort === 'figur' ? A.v.unit : A.sort === 'form' ? A.unit : A.val.unit;

  /* ---------- Fälten i de färdiga figurerna ---------- */
  const falt = typ => F[typ].f, hitta = (typ, id) => falt(typ).find(x => x[0] === id), namnPa = (x, v) => typeof x[1] === 'function' ? x[1](v) : x[1];
  const etiketter = typ => falt(typ).filter(x => x[2] === 'text' && x[0][0] === 'l' && x[0] !== 'lab');
  const mattTill = (typ, id) => [id.slice(1), 'a' + id.slice(1)].find(m => typeof hitta(typ, m)?.[2] === 'number');
  const streckTill = (typ, id) => { const x = hitta(typ, 't' + id.slice(1)); return x && x[2] === 'sel' && x[3][1] === '1 streck' ? x[0] : null; };
  const forval = typ => Object.fromEntries(falt(typ).map(x => [x[0], x[2] === 'sel' ? x[4] : ['chk', 'text', 'area'].includes(x[2]) ? x[3] : x[2]]));
  /* Vilken text i bilden hör till vilket fält? Ritar figuren med ett märke i ett fält i taget och ser var märket hamnar */
  function kopplaTexter(typ, v, o) {
    const ut = {}; etiketter(typ).forEach(([id]) => { const nr = Text.leta('\u0001', () => Ritkod.rita(typ, { ...v, [id]: '\u0001' }, o)); if (nr >= 0) ut[nr] = id; }); return ut;
  }

  /* ---------- Bilden ---------- */
  let nrBild = 0;
  /* red = i verktyget, med svaga dolda texter. Annars den färdiga bilden. skala är hur lång en längdenhet blir. ovanpa är texter som ligger över tryckytorna */
  function kod(red) {
    const o = stil(red); let r;
    if (A.sort === 'figur') {
      const v = { ...A.v }, egna = { ...A.egna };
      etiketter(A.typ).forEach(([k]) => { if (v[k] === '-') { v[k] = ''; egna[k] = '-'; } });
      const namn = kopplaTexter(A.typ, v, o); Text.borja({ ...A, egna, red });
      r = Ritkod.rita(A.typ, v, A.typ === 'grid' ? { ...o, fill: 'none' } : o, namn, red && A.v);
      if (['angl', 'parl', ...DIAGRAM].includes(A.typ)) r.skala = 0;
    } else if (A.sort === 'form') { Text.borja({ ...A, red }); const f = Form.rita(A, { ...o, id: 'b' + ++nrBild }); r = { kod: f.b, ovanpa: f.l, skala: Form.C / num(A.per) }; }
    else { Text.borja({ ...A, red }); r = Kropp.rita(kopia(A.delar), kroppstil(red)); }
    return { handtag: [], ovanpa: '', ...r, ...Text.klart() };
  }
  const RUTA = { figur: [0, 0, 560, 400], kropp: [0, 0, 640, 480] };
  function formruta() {   /* visar 15 × 11 rutor, eller fler om formen är större */
    const p = Form.plats(A), led = (k, storst, minst, start) => { const v = p.map(q => q[k]), a = Math.min(...v), b = Math.max(...v); if (a > start + 1.2 && b < start + minst - 1.2) return [start, minst]; const l = Math.min(storst, Math.max(minst, b - a + 4)); return [Math.max(-1, Math.min(storst - 1 - l, (a + b - l) / 2)), l]; };
    const [x, b] = led('x', 24, 15, 3.5), [y, h] = led('y', 18, 11, 2.5); return [Form.OX + x * Form.C, Form.OY + y * Form.C, b * Form.C, h * Form.C];
  }
  /* Det som står utanför figuren: egna texter, listan vid sidan och enheten */
  function ytterst(g, r, red) {
    const o = stil(red), fs = o.fs * (A.sort === 'kropp' ? 1.14 : 1), b = g.getBBox(), rader = [...r.rader, ...String(A.not || '').split('\n').map(z => z.trim()).filter(Boolean)]; let ut = '';
    Text.borja({ ...A, lista: {}, red });
    if (U.um === 1 && enhet()) ut += Text.rita('enhet', b.x + b.width, b.y - fs, '(' + enhet() + ')', { ...o, fs, a: 'end' });
    if (rader.length) ut += Text.rita('listan', 0, 0, 'lista', o, rader.map((t, i) => Text.kod(b.x + b.width + 30, b.y + fs + i * fs * 1.6, t, { ...o, fs, a: 'start' })).join(''));
    A.texter.forEach((t, i) => ut += Text.rita('x' + i, t.x, t.y, t.t || 'Text', { ...o, fs })); Text.klart();
    return ut;
  }
  /* En text som råkar ligga på en linje eller en annan text knuffas åt sidan, kortaste vägen. Texter som man själv har dragit i får ligga kvar */
  let knuffar = {};
  function knuffa(g) {
    knuffar = {}; if (A.sort === 'figur' && DIAGRAM.includes(A.typ)) return;
    const linjer = [...g.querySelectorAll('line, path, polygon, polyline, circle, ellipse, rect')].filter(e => !e.closest('[data-i], .rutnat, defs, mask, clipPath') && getComputedStyle(e).stroke !== 'none').map(e => { const l = e.getBBox(), t = 3 / K; return { e, x0: l.x - t, y0: l.y - t, x1: l.x + l.width + t, y1: l.y + l.height + t }; }), fs = stil().fs;
    const klara = [], glapp = .9 / K;   /* tätare än linjerna är tjocka, även i en förminskad figur */
    const krockar = (b, dx, dy, linjer, tak) => {   /* hur många punkter längs kanten på texten som ligger på något */
      let n = klara.some(k => b.x + dx < k.x + k.width && b.x + dx + b.width > k.x && b.y + dy < k.y + k.height && b.y + dy + b.height > k.y) ? 50 : 0;
      const vid = (x, y) => { const p = new DOMPoint(b.x + dx + x, b.y + dy + y); if (linjer.some(l => p.x > l.x0 && p.x < l.x1 && p.y > l.y0 && p.y < l.y1 && l.e.isPointInStroke(p))) n++; };
      for (let x = 0; x <= b.width && n < tak; x += glapp) [0, b.height / 2, b.height].forEach(y => vid(x, y)); for (let y = 0; y <= b.height && n < tak; y += glapp) [0, b.width].forEach(x => vid(x, y)); return n;
    };
    g.querySelectorAll('[data-i]').forEach(t => {
      const n = t.dataset.i, b = t.getBBox(), k = fs * .12; b.y += k; b.height -= 2 * k; klara.push(b); if (A.flytt[n] || /^(x\d|listan|enhet)/.test(n)) return;
      klara.pop(); const m = fs * 2 + 4, nara = linjer.filter(l => l.x0 < b.x + b.width + m && l.x1 > b.x - m && l.y0 < b.y + b.height + m && l.y1 > b.y - m);   /* bara linjer inom räckhåll behöver provas */
      let bast = [krockar(b, 0, 0, nara, 1e9), 0, 0], minst = bast[0];
      for (let r = 3; bast[0] && r <= fs * 2; r += fs * .15) for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0], [.7, .7], [.7, -.7], [-.7, .7], [-.7, -.7]]) { const m = krockar(b, x * r, y * r, nara, minst); if (!m) { bast = [0, x * r, y * r]; break; } if (m + r * .3 < minst) { minst = m + r * .3; bast = [m, x * r, y * r]; } }
      const [kvar, dx, dy] = bast; b.x += dx; b.y += dy; klara.push(b); if (dx || dy) { knuffar[n] = { dx, dy }; t.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`); }
      if (kvar) g.append(t), t.querySelectorAll('text').forEach(vitKant);   /* fick inte plats, så texten läggs överst med en vit kant */
    });
  }
  /* Rutnät som följer med i bilden, uppdelat i hela längdenheter. r är det som kod() lämnade */
  function rutnat(g, r, red) {
    if (!A.rut || A.sort === 'figur' && !(r.nat && RUTNAT.includes(A.typ)) || A.sort === 'kropp') return;
    const form = A.sort === 'form', o = stil(), px = form ? Form.C : r.nat.s, varde = form ? num(A.per) : 1; 
    const ytor = [...g.querySelectorAll('polygon, path, rect, circle')].filter(e => !e.closest('[data-i], defs, mask, clipPath')), fyllda = ytor.filter(e => e.getAttribute('fill') !== 'none' && e.getBBox().width > 12 / K), tal = fyllda.length ? 1 : 9 / K;
    const b = (fyllda.length ? fyllda : ytor).map(e => e.getBBox()), x0 = Math.min(...b.map(z => z.x)) + tal, y0 = Math.min(...b.map(z => z.y)) + tal, x1 = Math.max(...b.map(z => z.x + z.width)) - tal, y1 = Math.max(...b.map(z => z.y + z.height)) - tal;
    const stor = Math.max(x1 - x0, y1 - y0) / px, steg = form ? 1 : [.01, .1, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find(k => px * K * k >= 14 && (k >= 1 || stor < 2)) || 1e5;
    const hel = k => { const m = Math.min(...A.N.map(q => q[k])); return (m - Math.floor(m)) * px; }, [ox, oy] = form ? [Form.OX + hel('x'), Form.OY + hel('y')] : r.nat([0, 0]), c = px * steg, v = Math.floor((x0 - ox) / c), h = Math.ceil((x1 - ox) / c), u = Math.floor((y0 - oy) / c), n = Math.ceil((y1 - oy) / c), X = i => (ox + i * c).toFixed(1), Y = i => (oy + i * c).toFixed(1); let t = '';
    for (let i = v; i <= h; i++) t += `M${X(i)} ${Y(u)}V${Y(n)}`; for (let i = u; i <= n; i++) t += `M${X(v)} ${Y(i)}H${X(h)}`;
    g.insertAdjacentHTML('beforeend', `<path class="rutnat" d="${t}" fill="none" stroke="${o.s}" stroke-width="${1 / K}" opacity=".4"/>`);
    g.querySelectorAll('[data-i]').forEach(e => { g.append(e); e.querySelectorAll('text').forEach(vitKant); });   /* texterna ska ligga ovanpå rutorna */
    if (steg * varde !== 1) { Text.borja({ ...A, lista: {}, red }); g.insertAdjacentHTML('beforeend', Text.rita('ruta', +X(h), +Y(n) + o.fs * 2.2, '1 ruta = ' + fmt(steg * varde) + (enhet() ? ' ' + enhet() : ''), { ...o, fs: o.fs * .85, a: 'end' })); Text.klart(); }
  }
  const vitKant = e => Object.entries({ 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 / K, 'stroke-linejoin': 'round' }).forEach(([k, x]) => e.setAttribute(k, x));
  /* Fyller g med den aktiva figuren och allt som hör till den */
  function fyll(g, r, red, mellan) {
    g.innerHTML = `<g>${r.fel ? `<rect width="160" height="100" fill="#F4F3F7"/>${Text.kod(80, 50, '?', stil())}` : r.kod}</g>`; if (r.fel) return; mellan?.();
    g.insertAdjacentHTML('beforeend', r.ovanpa); rutnat(g, r, red); g.insertAdjacentHTML('beforeend', ytterst(g, r, red));
  }
  /* Förminskningen av varje figur, så att en centimeter är lika lång i alla */
  function skalor() {
    if (!flera() || !D.lika) return D.figs.map(() => 1);
    let p = D.figs.map(a => med(a, 1, () => { const r = kod(false); return r.fel ? 0 : r.skala || 0; })); const e = D.figs.map((a, i) => p[i] ? LANGD[String(med(a, 1, enhet)).trim().toLowerCase()] : 1); if (e.every(Boolean)) p = p.map((x, i) => x / e[i]);
    const min = Math.min(...p.filter(Boolean)); return p.map(x => x ? min / x : 1);
  }
  /* Ställer figurerna bredvid varandra, högst tre på en rad. lador är figurernas mått: { b, k } */
  function placera(lador) {
    if (!flera()) return [{ x: 0, y: 0, k: 1 }];
    const n = lador.length, per = n === 4 ? 2 : 3, luft = 50, under = D.namn ? med(A, 1, stil).fs * 2.4 : 0, ut = []; let y = 0;
    const bredder = Array.from({ length: per }, (_, i) => Math.max(0, ...lador.filter((_, j) => j % per === i).map(({ b, k }) => b.width * k)));
    for (let i = 0; i < n; i += per) { const rad = lador.slice(i, i + per), h = Math.max(...rad.map(({ b, k }) => b.height * k)); let x = 0; rad.forEach(({ b, k }, j) => { ut.push({ k, x: x + (bredder[j] - b.width * k) / 2 - b.x * k, y: y + h - (b.y + b.height) * k, mitt: x + bredder[j] / 2, fot: y + h }); x += bredder[j] + luft; }); y += h + under + luft; }
    return ut;
  }
  const flytta = ({ x, y, k }) => k === 1 && !x && !y ? '' : `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${+k.toFixed(5)})`;
  const figurnamn = () => flera() && D.namn ? med(A, 1, () => { const o = stil(); return platser.map((p, i) => Text.kod(p.mitt, p.fot + o.fs * 1.5, 'Figur ' + (i + 1), o)).join(''); }) : '';

  function rita() {
    const ks = drag ? platser.map(p => p.k) : skalor(), form = A.sort === 'form'; K = ks[D.akt];
    const r = kod(true); $('angra').disabled = !bak.length; $('gorom').disabled = !fram.length; $('namn').textContent = A.namn + (flera() ? ` (${D.akt + 1} av ${D.figs.length})` : ''); under();
    if (r.fel) { yta.style.opacity = .35; $('tips').textContent = r.fel; if (yta.querySelector('#figur')) return; } yta.style.opacity = '';
    H = r.handtag; yta.innerHTML = '<g id="andra"></g><g id="aktiv"><g id="under-lager"></g><g id="figur"></g><g id="over-lager"></g></g><g id="namnlager"></g>';
    const lador = D.figs.map((a, i) => { if (i === D.akt) return null; const g = document.createElementNS(NS, 'g'); g.dataset.fig = i; $('andra').append(g); return med(a, ks[i], () => { const q = kod(false), inre = document.createElementNS(NS, 'g'); g.append(inre); fyll(inre, q, false); if (!q.fel) knuffa(inre); return { b: inre.getBBox(), k: K }; }); });
    const g = $('figur'); fyll(g, r, true, form ? formYtor : null);
    if (drag) Object.entries(knuffar).forEach(([n, f]) => { if (!A.flytt[n]) [...g.querySelectorAll('[data-i]')].find(t => t.dataset.i === n)?.setAttribute('transform', `translate(${f.dx} ${f.dy})`); }); else knuffa(g);
    const b = g.getBBox(); lador[D.akt] = { b, k: K };
    if (!drag) platser = placera(lador);
    $('aktiv').setAttribute('transform', flytta(platser[D.akt])); $('aktiv').style.setProperty('--k', K); $('namnlager').innerHTML = figurnamn();
    $('andra').querySelectorAll('[data-fig]').forEach(f => { const i = +f.dataset.fig, l = lador[i].b, m = 12 / ks[i]; f.setAttribute('transform', flytta(platser[i])); f.insertAdjacentHTML('beforeend', `<rect class="byt" x="${l.x - m}" y="${l.y - m}" width="${l.width + 2 * m}" height="${l.height + 2 * m}" rx="${10 / ks[i]}"/>`); Object.entries({ 'data-tryck': '', tabindex: 0, role: 'button', 'aria-label': `Ändra figur ${i + 1}, ${D.figs[i].namn}` }).forEach(([k, x]) => f.setAttribute(k, x)); });
    if (!drag) {
      const p = 12, q = flera() ? null : form ? formruta() : RUTA[A.sort], b2 = flera() ? [$('andra'), $('namnlager')].map(e => e.getBBox()).filter(z => z.width) : [], pl = platser[D.akt], m = flera() && form ? 60 * K : p; b2.push({ x: pl.x + b.x * K - m, y: pl.y + b.y * K - m, width: b.width * K + 2 * m, height: b.height * K + 2 * m }); if (q) b2.push({ x: q[0], y: q[1], width: q[2], height: q[3] });
      const x = Math.min(...b2.map(z => z.x)), y = Math.min(...b2.map(z => z.y)); sistaRuta = [x, y, Math.max(...b2.map(z => z.x + z.width)) - x, Math.max(...b2.map(z => z.y + z.height)) - y]; if (flera()) sistaRuta[3] *= 1.1;   /* plats för tipset längst ned */
    }
    yta.setAttribute('viewBox', sistaRuta.join(' '));
    g.querySelectorAll('[data-i]').forEach(t => {   /* en större tryckyta bakom varje text */
      const b = t.getBBox(), z = document.createElementNS(NS, 'rect'); Object.entries({ class: 'traff' + (valt === t.dataset.i ? ' vald' : ''), x: b.x - 8 / K, y: b.y - 5 / K, width: b.width + 16 / K, height: b.height + 10 / K, rx: 7 / K }).forEach(([k, x]) => z.setAttribute(k, x)); t.prepend(z);
      Object.entries({ 'data-tryck': '', tabindex: 0, role: 'button', 'aria-label': 'Ändra ' + t.textContent }).forEach(([k, x]) => t.setAttribute(k, x));
    });
    g.querySelectorAll('[data-del]').forEach(t => Object.entries({ 'data-tryck': '', tabindex: 0, role: 'button', 'aria-label': 'Ändra ' + Kropp.TY[A.delar[t.dataset.del].t] }).forEach(([k, x]) => t.setAttribute(k, x)));
    g.querySelectorAll('[data-bit]').forEach(t => Object.entries({ 'data-tryck': '', tabindex: 0, role: 'button', 'aria-label': 'Del ' + t.dataset.bit, 'aria-pressed': fargade().includes(+t.dataset.bit) }).forEach(([k, x]) => t.setAttribute(k, x)));
    if (form) formHandtag(); else $('over-lager').innerHTML = H.map((h, i) => `<circle class="hand" data-hand="${i}" cx="${h.p[0]}" cy="${h.p[1]}" r="${8 / K}"/>`).join('');
    $('tips').textContent = r.fel || r.varning || tipset(); if (!drag) spara();
  }
  /* Bråkfiguren: vilka delar som är färgade */
  const fargade = () => String(A.v.mk).split(',').map(Number).filter(Boolean);
  function farga(n) { const f = fargade(); andra(() => A.v.mk = (f.includes(n) ? f.filter(x => x !== n) : [...f, n].sort((a, b) => a - b)).join(', ')); yta.querySelector(`[data-bit="${n}"]`)?.focus({ preventScroll: true }); }
  const P = p => [Form.OX + p.x * Form.C, Form.OY + p.y * Form.C];
  /* Formens prickar, och de osynliga ytorna som gör att sidor, cirklar och hela figuren går att ta i */
  function formYtor() {
    let s = '<g fill="#B9B7C6">'; const o = Form.plats(A), [x0, x1, y0, y1] = flera() ? [Math.floor(Math.min(...o.map(q => q.x))) - 1, Math.ceil(Math.max(...o.map(q => q.x))) + 1, Math.floor(Math.min(...o.map(q => q.y))) - 1, Math.ceil(Math.max(...o.map(q => q.y))) + 1] : [0, 22, 0, 16];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) s += `<circle cx="${Form.OX + x * Form.C}" cy="${Form.OY + y * Form.C}" r="${1.6 / K}"/>`; $('under-lager').innerHTML = s + '</g>';
    const n = A.N.map(P), v = k => valt === k ? ' vald' : ''; let r = `<polygon class="kropp" data-allt points="${n.map(q => q.join()).join(' ')}"/>`;
    A.CIR.forEach((c, i) => { const q = P(c); r += `<circle class="kropp" data-cirkel="${i}" cx="${q[0]}" cy="${q[1]}" r="${c.r * Form.C}"/>`; });
    A.E.forEach((e, i) => { const a = n[i], b = n[(i + 1) % n.length]; r += `<line class="kant${v('e' + i)}" data-kant="e${i}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; });
    A.K.forEach((k, i) => { const a = n[k.a], b = n[k.b]; r += `<line class="kant${v('c' + i)}" data-kant="c${i}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; });
    $('under-lager').innerHTML += r; $('under-lager').after($('figur')); 
  }
  function formHandtag() {
    const n = A.N.map(P);
    $('over-lager').innerHTML = (lage ? '' : A.E.map((e, i) => { if (e.bu) return ''; const a = n[i], b = n[(i + 1) % n.length], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; return Math.hypot(a[0] - b[0], a[1] - b[1]) < 36 / K ? '' : `<g data-ny="${i}"><circle class="plus" cx="${x}" cy="${y}" r="${7 / K}"/><path d="M${x - 3.5 / K} ${y}h${7 / K}M${x} ${y - 3.5 / K}v${7 / K}" stroke="#1D68BF" stroke-width="${1.5 / K}"/></g>`; }).join('')
      + A.CIR.map((c, i) => `<circle class="hand" data-radie="${i}" cx="${P(c)[0] + c.r * Form.C}" cy="${P(c)[1]}" r="${7 / K}"/>`).join(''))
      + n.map((q, i) => `<circle class="hand${lage && lage.fran === i ? ' forst' : ''}" data-horn="${i}" cx="${q[0]}" cy="${q[1]}" r="${8 / K}" tabindex="0" role="button" aria-label="Hörnet ${esc(Form.bokstav(A, i))}"/>`).join('');
  }
  function tipset() {
    if (lage) return lage.fran == null ? 'Tryck på det hörn där hjälplinjen ska börja.' : 'Tryck på hörnet där den ska sluta.';
    if (A.sort === 'form') return 'Dra i hörn och sidor. Tryck på en sida, ett hörn eller en text för att ändra den, och på plus för ett nytt hörn.';
    if (A.sort === 'kropp') return 'Tryck på en del för att ändra mått eller färg. Texterna går att dra.';
    if (A.typ === 'brak') return 'Tryck på delarna för att färga dem. Antalet delar ändrar du under Inställningar.';
    return DIAGRAM.includes(A.typ) ? 'Ändra innehållet under Inställningar. Texterna går att dra.' : 'Tryck på ett mått för att ändra det, eller dra det till en annan plats.' + (H.length ? ' Dra i de blå ringarna för att ändra formen.' : '');
  }

  /* ---------- Raden under figuren ---------- */
  function pill(t, pa, f) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pt-pill'; b.textContent = t; if (pa != null) b.setAttribute('aria-pressed', !!pa); b.onclick = f; return b; }
  function installningar(typ) {
    const e = etiketter(typ).map(x => x[0]), tagna = new Set([...e, ...e.map(x => mattTill(typ, x)), ...e.map(x => streckTill(typ, x)), 'unit', ...(DRAS[typ] || [])]);
    return falt(typ).filter(x => x[2] !== 'chk' && !tagna.has(x[0]));
  }
  let underNu = '';
  function under() {
    const u = $('under'), nu = JSON.stringify([D.figs.length, D.akt, A.rut, A.sort, A.typ, lage && 1, A.sort === 'figur' ? falt(A.typ).filter(x => x[2] === 'chk').map(x => +A.v[x[0]]) : [A.names, A.len, A.val?.nm]]); if (nu === underNu) return; underNu = nu;
    const fokus = [...u.children].indexOf(document.activeElement); u.replaceChildren();
    const streck = () => { const s = document.createElement('span'); s.className = 'strack'; u.append(s); }, vaxla = (t, pa, f) => u.append(pill(t, pa, () => andra(f))), oppna = (t, f) => u.append(pill(t, null, e => f(e.currentTarget)));
    if (lage) { u.append(pill('Avbryt', null, () => { lage = null; rita(); })); return; }
    if (A.sort === 'figur') {
      falt(A.typ).filter(x => x[2] === 'chk').forEach(x => vaxla(versal(namnPa(x, A.v).replace(/^Visa /, '').replace(/ \(.*/, '')), +A.v[x[0]], () => A.v[x[0]] = +A.v[x[0]] ? 0 : 1)); if (RUTNAT.includes(A.typ)) vaxla('Rutnät', A.rut, () => A.rut = !A.rut); if (u.children.length) streck();
      if (F[A.typ].p) oppna('Varianter', el => popp(el, 'Varianter', b => { const g = document.createElement('div'); g.className = 'pt-pillar'; F[A.typ].p.forEach(([n, o]) => g.append(pill(n, null, () => { andra(() => { etiketter(A.typ).forEach(x => A.v[x[0]] = ''); Object.assign(A.v, o); A.flytt = {}; }); stang(); }))); b.append(g); }));
      if (installningar(A.typ).length) oppna('Inställningar', el => popp(el, 'Inställningar', b => installningar(A.typ).forEach(x => faltrad(b, x)), true));
      if (F[A.typ].d3) oppna('Färg på ytorna', ytfarger);
      if (FRI.includes(A.typ)) u.append(pill('Rita om fritt', null, () => andra(tillForm)));
      if (BYGG[A.typ]) u.append(pill('Bygg på med en del', null, () => { andra(tillKropp); laggPa($('under').firstChild); }));
    } else if (A.sort === 'form') {
      vaxla('Längder', A.len, () => A.len = !A.len); vaxla('Hörnnamn', A.names, () => A.names = !A.names); vaxla('Rutnät', A.rut, () => A.rut = !A.rut); streck(); oppna('Inställningar', forminst);
    } else { oppna('Lägg på en del', laggPa); vaxla('Delarnas namn', A.val.nm, () => A.val.nm = !A.val.nm); streck(); oppna('Inställningar', kroppinst); }
    oppna('Lägg till', laggTill); if (flera()) oppna('Figurerna', figurerna); oppna('Utseende', utseende); if (fokus >= 0) u.children[fokus]?.focus();
  }

  /* ---------- Rutan med val ---------- */
  let franEl = null;
  /* delad = på dator flyttar sig figuren åt vänster, så att rutan aldrig täcker den */
  function popp(el, titel, fyll, delad) {
    franEl = el; pop.innerHTML = `<h3>${esc(titel)}</h3>`; pop.setAttribute('aria-label', titel); pop.hidden = false; $('ark').classList.toggle('delad', !!delad); fyll(pop);
    const r = el.getBoundingClientRect(), b = pop.offsetWidth, h = pop.offsetHeight, a = $('ark').getBoundingClientRect(), iFigur = yta.contains(el);
    if (innerWidth < 700) { pop.style.left = (innerWidth - b) / 2 + 'px'; pop.style.top = (iFigur && r.top > innerHeight / 2 ? 12 : innerHeight - h - 12) + 'px'; }
    else if (iFigur || delad) { pop.style.left = (!delad && r.right > a.right - b - 24 ? a.left + 12 : a.right - b - 12) + 'px'; pop.style.top = Math.max(12, Math.min(a.top + 12, innerHeight - h - 12)) + 'px'; }
    else { pop.style.left = Math.max(12, Math.min(innerWidth - b - 12, r.left + r.width / 2 - b / 2)) + 'px'; pop.style.top = Math.max(12, r.top - h - 10) + 'px'; }
    if (matchMedia('(hover: hover)').matches) pop.querySelector('input:not([type=checkbox], [hidden]), select, button')?.focus(); pop.querySelector('input:focus')?.select();
  }
  function stang() { if (pop.hidden) return; pop.hidden = true; $('ark').classList.remove('delad'); valt = null; yta.querySelectorAll('.vald').forEach(x => x.classList.remove('vald')); }
  function markera(nyckel) { valt = nyckel; rita(); }
  const rubrik = (b, t) => { const s = document.createElement('span'); s.className = 'rubrik'; s.textContent = t; b.append(s); };
  const stycke = (b, t, klass) => { const p = document.createElement('p'); p.textContent = t; if (klass) p.className = klass; b.append(p); return p; };
  function knapp(b, t, f) { const k = document.createElement('button'); k.type = 'button'; k.className = 'pt-knapp pt-knapp--diskret pt-knapp--liten'; k.textContent = t; k.onclick = f; b.append(k); return k; }
  function valrad(b, namn, op, nu, f) {
    if (namn) rubrik(b, namn); const d = document.createElement('div'); d.className = 'val'; d.setAttribute('role', 'group'); if (namn) d.setAttribute('aria-label', namn);
    op.forEach((t, i) => { const k = document.createElement('button'); k.type = 'button'; k.textContent = t; k.setAttribute('aria-pressed', i === nu); k.onclick = () => { [...d.children].forEach(x => x.setAttribute('aria-pressed', x === k)); f(i); }; d.append(k); }); b.append(d);
  }
  /* Ett textfält. Allt man skriver i följd ångras i ett steg */
  function skriv(i, f) { let forst = true; i.autocomplete = 'off'; i.oninput = () => { if (forst) { minns(); forst = false; } f(i.value); rita(); }; i.onblur = () => forst = true; if (i.tagName === 'INPUT') i.onkeydown = e => { if (e.key === 'Enter') { stang(); } }; return i; }
  function rad(b, namn, varde, f, ph) { const l = document.createElement('label'); l.className = 'par'; l.textContent = namn; const i = document.createElement('input'); i.value = varde; if (ph) i.placeholder = ph; l.append(skriv(i, f)); b.append(l); return i; }
  function kryss(b, namn, pa, f) { const l = document.createElement('label'); l.className = 'par'; l.textContent = namn; const i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!pa; i.onchange = () => andra(() => f(i.checked)); l.append(i); b.append(l); }
  function lista(b, namn, op, nu, f) { const l = document.createElement('label'); l.className = 'par'; l.textContent = namn; const s = document.createElement('select'); op.forEach((o, i) => s.add(new Option(o, i))); s.value = nu; s.onchange = () => andra(() => f(+s.value)); l.append(s); b.append(l); }
  function fargrad(b, namn, nu, f, ingen) {
    rubrik(b, namn); const d = document.createElement('div'); d.className = 'farger';
    FARGER.forEach(([n, c], i) => { if (!c && !ingen) return; const k = document.createElement('button'); k.type = 'button'; k.style.background = c ? Kropp.mix(c, .5) : 'linear-gradient(135deg,#fff 46%,#C42C1A 46% 54%,#fff 54%)'; k.setAttribute('aria-label', n); k.title = n; k.setAttribute('aria-pressed', i === nu); k.onclick = () => { [...d.children].forEach(x => x.setAttribute('aria-pressed', x === k)); f(i); }; d.append(k); }); b.append(d);
  }
  function faltrad(b, x) {
    const [id, , t, op] = x, namn = namnPa(x, A.v);
    if (t === 'sel') lista(b, namn, op, A.v[id], k => A.v[id] = k);
    else if (t === 'text' || t === 'area') { const l = document.createElement('label'); l.className = 'hel'; l.style.display = 'block'; rubrik(l, namn); const i = document.createElement(t === 'area' ? 'textarea' : 'input'); i.value = A.v[id]; i.placeholder = { gpts: 'A(2,3) B(-1,4)', glin: 'y=2x+1; x=3', vt: 'x; 60°; y', ys: 'automatiskt', ym: 'automatiskt', da: '3 5 5 8 12' }[id] || ''; l.append(skriv(i, s => A.v[id] = s)); b.append(l); }
    else rad(b, namn, komma(A.v[id]), s => A.v[id] = s);
  }
  /* Så visas ett mått: det riktiga måttet, x, egen text eller inte alls */
  function visas(b, namn, nu, satt) {
    const i = document.createElement('input'); i.className = 'hel'; i.placeholder = 'Till exempel 2x + 3 eller 3/4'; i.setAttribute('aria-label', 'Egen text'); i.value = nu && nu !== '-' && nu !== 'x' ? nu : ''; i.hidden = !i.value;
    valrad(b, namn, ['Mått', 'x', 'Text', 'Dölj'], nu === '-' ? 3 : nu === 'x' ? 1 : nu ? 2 : 0, k => { i.hidden = k !== 2; if (k === 2) i.focus(); else andra(() => satt(['', 'x', '', '-'][k])); });
    b.append(skriv(i, satt));
  }

  /* ---------- Tryck på något i figuren ---------- */
  function andraText(nyckel) {
    const el = () => [...yta.querySelectorAll('[data-i]')].find(x => x.dataset.i === nyckel) || yta, s = nyckel[0], i = +nyckel.slice(1), form = A.sort === 'form';
    if (nyckel === 'listan') { markera(nyckel); return popp(el(), 'Lista vid sidan', listval, true); }
    if (s === 'x' && A.texter[i]) { markera(nyckel); return popp(el(), 'Egen text', b => { const f = document.createElement('input'); f.className = 'hel'; f.value = A.texter[i].t; f.setAttribute('aria-label', 'Text'); b.append(skriv(f, t => A.texter[i].t = t)); knapp(b, 'Ta bort texten', () => { stang(); andra(() => { A.texter.splice(i, 1); Object.keys(A.flytt).filter(k => /^x\d/.test(k)).forEach(k => delete A.flytt[k]); }); }); }); }
    if (form && s === 'e') return sida(i); if (form && s === 'c') return hjalplinje(i); if (form && s === 'k') return cirkel(i); if (form && (s === 'n' || s === 'a')) return horn(i);
    if (A.sort === 'kropp' && /^[hmg]\d/.test(nyckel)) { markera(nyckel); return delen(el(), i); }
    if (A.sort === 'figur' && hitta(A.typ, nyckel)) { markera(nyckel); return matt(el(), nyckel); }
    if (nyckel === 'forklaring') return;
    markera(nyckel); const orig = nyckel.startsWith('t:') ? nyckel.slice(2, nyckel.lastIndexOf('~')) : '';
    popp(el(), 'Text', b => { const f = document.createElement('input'), dold = A.egna[nyckel] === '-'; f.className = 'hel'; f.value = dold ? orig : A.egna[nyckel] ?? orig; f.setAttribute('aria-label', 'Text'); b.append(skriv(f, t => { if (t.trim() === '' || t === orig) delete A.egna[nyckel]; else A.egna[nyckel] = t; })); knapp(b, dold ? 'Visa texten' : 'Dölj texten', () => { stang(); andra(() => { if (dold) delete A.egna[nyckel]; else A.egna[nyckel] = '-'; }); }); });
  }
  function matt(el, id) {
    const typ = A.typ, m = mattTill(typ, id), s = streckTill(typ, id), titel = m ? namnPa(hitta(typ, m), A.v) : hitta(typ, id)[1].replace('Etikett ', '');
    popp(el, versal(titel), b => {
      if (m) rad(b, 'Mått', komma(A.v[m]), t => A.v[m] = t); visas(b, 'Visa som', A.v[id], t => A.v[id] = t);
      if (s) valrad(b, 'Likhetsstreck', ['0', '1', '2', '3'], +A.v[s], k => andra(() => A.v[s] = k)); if ('unit' in A.v) rad(b, 'Enhet', A.v.unit, t => A.v.unit = t.trim());
    });
  }
  const kantEl = k => yta.querySelector(`[data-kant="${k}"]`);
  function sida(i) {
    markera('e' + i); const e = A.E[i];
    popp(kantEl('e' + i), `Sidan ${Form.bokstav(A, i)}${Form.bokstav(A, i + 1)}`, b => {
      visas(b, 'Visa som', e.t, t => A.E[i].t = t); valrad(b, 'Linje', ['Hel', 'Streckad', 'Dold'], e.st, k => andra(() => A.E[i].st = k));
      lista(b, 'Form', ['Rak', 'Halvcirkel utåt', 'Halvcirkel inåt', 'Kvartscirkel utåt', 'Kvartscirkel inåt'], [0, 1, -1, 2, -2].indexOf(e.bu || 0), k => A.E[i].bu = [0, 1, -1, 2, -2][k]);
      if (!e.bu) knapp(b, 'Lägg till eller dra bort en del', () => pasida(i));
    });
  }
  const PASIDA = { bort: 0, bredd: '', hojd: '2', plats: 0, streck: 0 };
  function pasida(i) {
    popp(kantEl('e' + i), `Ny del på sidan ${Form.bokstav(A, i)}${Form.bokstav(A, i + 1)}`, b => {
      valrad(b, '', ['Lägg till', 'Dra bort'], PASIDA.bort, k => PASIDA.bort = k);
      [['Bredd i rutor', 'bredd', 'hela'], ['Höjd i rutor', 'hojd', '2']].forEach(([n, k, ph]) => { const l = document.createElement('label'); l.className = 'par'; l.textContent = n; const f = document.createElement('input'); f.value = PASIDA[k]; f.placeholder = ph; f.inputMode = 'decimal'; f.oninput = () => PASIDA[k] = f.value; l.append(f); b.append(l); });
      valrad(b, 'Plats på sidan', ['Mitten', 'Början', 'Slutet'], PASIDA.plats, k => PASIDA.plats = k); valrad(b, 'Streckad linje mellan delarna', ['Nej', 'Ja'], PASIDA.streck, k => PASIDA.streck = k);
      const g = document.createElement('div'); g.className = 'delar'; b.append(g); const fel = stycke(b, '', 'fel'); fel.setAttribute('role', 'alert');
      [['rect', 'Rektangel', '<path d="M4 9h24v14H4z"/>'], ['tri', 'Triangel', '<path d="M4 25L16 7l12 18z"/>'], ['semi', 'Halvcirkel', '<path d="M4 22a12 12 0 0 1 24 0z"/>'], ['quart', 'Kvarts- cirkel', '<path d="M6 26V7a19 19 0 0 1 19 19z"/>'], ['circ', 'Cirkel', '<circle cx="16" cy="16" r="11"/>']].forEach(([t, n, ikon]) => {
        const k = document.createElement('button'); k.type = 'button'; k.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${ikon}</svg>${n}`; g.append(k);
        k.onclick = () => { const fore = JSON.stringify(D), svar = Form.fast(A, i, t, { ...PASIDA, bredd: PASIDA.bredd.trim() }); if (svar) { tillbakaTill(fore); fel.textContent = svar; return; } minns(fore); stang(); rita(); };
      });
    });
  }
  function hjalplinje(i) {
    markera('c' + i); const k = A.K[i];
    popp(kantEl('c' + i), 'Hjälplinje', b => { visas(b, 'Visa som', k.t, t => A.K[i].t = t); valrad(b, 'Linje', ['Hel', 'Streckad'], k.st ? 1 : 0, z => andra(() => A.K[i].st = z)); knapp(b, 'Ta bort linjen', () => { stang(); andra(() => { A.K.splice(i, 1); rensaNycklar('c'); }); }); });
  }
  const rensaNycklar = s => [A.flytt, A.lista, A.egna].forEach(m => Object.keys(m).forEach(k => { if (s.includes(k[0]) && /^\w\d+$/.test(k)) delete m[k]; }));
  function cirkel(i) {
    markera('k' + i); const c = A.CIR[i], el = yta.querySelector(`[data-cirkel="${i}"]`);
    popp(el, c.m ? 'Hål' : 'Cirkel', b => {
      valrad(b, '', ['Del av figuren', 'Hål'], c.m, k => andra(() => A.CIR[i].m = k)); rad(b, `Radie (${A.unit || 'längd'})`, fmt(c.r * num(A.per)), t => { const r = num(t) / num(A.per); if (r > 0 && r <= 8) A.CIR[i].r = r; });
      valrad(b, 'Rita ut', ['Inget', 'Radie', 'Diameter'], c.mt, k => andra(() => A.CIR[i].mt = k)); visas(b, 'Visa som', c.t, t => A.CIR[i].t = t); knapp(b, 'Ta bort cirkeln', () => { stang(); andra(() => { A.CIR.splice(i, 1); rensaNycklar('k'); }); });
    });
  }
  function horn(i) {
    const v = A.A[i] || {};
    popp(yta.querySelector(`[data-horn="${i}"]`), 'Hörnet ' + Form.bokstav(A, i), b => {
      rad(b, 'Namn', A.N[i].n || '', t => A.N[i].n = t.trim(), Form.bokstav({ N: A.N.map(() => ({})) }, i));
      valrad(b, 'Vinkeln', ['Automatisk', 'Visa', 'Dölj'], v.on == null ? 0 : v.on ? 1 : 2, k => andra(() => { if (k) A.A[i] = { ...A.A[i], on: k === 1 ? 1 : 0 }; else delete A.A[i]; }));
      rad(b, 'Text i vinkeln', v.t || '', t => A.A[i] = { ...A.A[i], on: 1, t: t.trim() }, 'gradtal'); stycke(b, 'Automatisk visar bara räta vinklar.');
      if (A.N.length > 3) knapp(b, 'Ta bort hörnet', () => { stang(); andra(() => Form.hornBort(A, i)); });
    });
  }
  function delen(el, i) {
    const p = A.delar[i], poly = Kropp.POLY.includes(p.t), hojd = !['hemi', 'sph'].includes(p.t), f = [...(poly ? [['w', 'Bredd'], ['d', 'Djup']] : [['r', 'Radie']]), ...(hojd ? [['h', 'Höjd']] : [])], sist = i === A.delar.length - 1;
    popp(el, Kropp.TY[p.t], b => {
      f.forEach(([k, n]) => rad(b, n, fmt(p[k]), t => { const z = num(t); if (z > 0) A.delar[i][k] = z; })); fargrad(b, 'Färg', FARGER.findIndex(x => x[1] === p.c), k => andra(() => A.delar[i].c = FARGER[k][1]));
      visas(b, poly ? 'Bredd och djup visas som' : 'Radien visas som', p.lab, t => A.delar[i].lab = t); if (hojd && +A.val.hm === 1) visas(b, 'Höjden visas som', p.lh, t => A.delar[i].lh = t);
      if (sist && Kropp.FLAT[p.t]) {
        const d = document.createElement('div'), mer = () => { d.replaceChildren(); const h = A.delar[i].hole; if (!h.t) return; rad(d, 'Hålets radie', fmt(h.r), t => { const z = num(t); if (z > 0) A.delar[i].hole.r = z; }); if (h.t !== 3) rad(d, 'Hålets djup', h.dp, t => A.delar[i].hole.dp = t, 'hela'); };
        valrad(b, 'Hål uppifrån', ['Inget', 'Cylinder', 'Kon', 'Klot'], p.hole.t, k => { andra(() => { const q = A.delar[i], r = q.r || Math.min(q.w, q.d) / 2; q.hole = { t: k, r: q.hole.t ? q.hole.r : Math.round(r * 5) / 10, dp: q.hole.dp }; }); mer(); }); b.append(d); mer();
      }
      if (A.delar.length > 1) knapp(b, 'Ta bort delen', () => { stang(); andra(() => { A.delar.splice(i, 1); rensaNycklar('hmng'); }); });
    }, true);
  }

  /* ---------- Rutorna från raden under figuren ---------- */
  function forminst(el) {
    popp(el, 'Inställningar', b => {
      rad(b, 'Enhet', A.unit, t => A.unit = t.trim()); rad(b, 'En ruta är', komma(A.per), t => { if (num(t) > 0) A.per = num(t); }); valrad(b, 'Hörnen fastnar på', ['Hela rutor', 'Halva rutor'], A.snap === 1 ? 0 : 1, k => andra(() => A.snap = k ? .5 : 1));
      kryss(b, 'Markera räta vinklar', A.rv, x => A.rv = x); kryss(b, 'Punkter i hörnen', A.dots, x => A.dots = x); knapp(b, 'Flytta figuren till mitten', () => andra(() => Form.mitt(A)));
    }, true);
  }
  function kroppinst(el) {
    popp(el, 'Inställningar', b => {
      const s = k => x => A.val[k] = x; rad(b, 'Enhet', A.val.unit, t => A.val.unit = t.trim()); valrad(b, 'Höjder', ['Inga', 'Varje del', 'Hela'], +A.val.hm, k => andra(() => A.val.hm = k));
      kryss(b, 'Bredd, djup och radie', A.val.md, s('md')); kryss(b, 'Streckad linje mellan delarna', A.val.sep, s('sep')); kryss(b, 'Resten av klotet under ett halvklot', A.val.rest, s('rest')); kryss(b, 'Dolda kanter i hål', A.val.hid, s('hid'));
    }, true);
  }
  function ytfarger(el) {
    const s = (k, n) => b => { const nu = A.ytor?.[k]; fargrad(b, n, nu ?? -1, i => andra(() => A.ytor = { ...A.ytor, [k]: i }), true); };
    popp(el, 'Färg på ytorna', b => { s('base', 'Basyta')(b); s('side', 'Sidoytor')(b); if (['box', 'prism', 'cyl'].includes(A.typ)) s('top', 'Toppyta')(b); knapp(b, 'Samma färg överallt', () => { andra(() => delete A.ytor); ytfarger(el); }); }, true);
  }
  /* En punkt på rutnätet med gott om plats runt om, dit en ny cirkel får plats */
  function inuti() {
    const p = document.querySelector('#under-lager .kropp'), m = Form.plats(A), mx = m.reduce((s, q) => s + q.x, 0) / m.length, my = m.reduce((s, q) => s + q.y, 0) / m.length; let bast = { x: Math.round(mx), y: Math.round(my) }, poang = -9;
    for (let x = 0; x <= 22; x += .5) for (let y = 0; y <= 16; y += .5) {
      const fri = r => Array.from({ length: 16 }, (_, i) => P({ x: x + r * Math.cos(i * Math.PI / 8), y: y + r * Math.sin(i * Math.PI / 8) })).every(q => p.isPointInFill(new DOMPoint(...q))) && A.CIR.every(c => Math.hypot(c.x - x, c.y - y) >= c.r + r);
      const s = (fri(1.5) ? 2 : fri(1) ? 1 : -5) - Math.hypot(x - mx, y - my) * .1; if (s > poang) { poang = s; bast = { x, y }; }
    }
    return bast;
  }
  function laggTill(el) {
    popp(el, 'Lägg till', b => {
      if (D.figs.length < FLEST) knapp(b, 'En figur till', () => popp(el, 'En figur till', c => { knapp(c, 'Välj ur galleriet', () => { stang(); lagger = true; visaGalleri(); }); knapp(c, 'Samma figur igen', () => { stang(); andra(() => laggIn([kopia(A)])); }); }));
      knapp(b, 'Egen text', () => { const q = $('figur').getBBox(), [x, y, w, h] = flera() ? [q.x, q.y, q.width, q.height] : sistaRuta; andra(() => A.texter.push({ x: Math.round(x + w / 2), y: Math.round(y + h - 40), t: 'Text' })); andraText('x' + (A.texter.length - 1)); });
      knapp(b, 'Lista vid sidan', () => popp(el, 'Lista vid sidan', listval, true));
      if (A.sort === 'form') { knapp(b, 'Hjälplinje', () => { stang(); lage = { fran: null }; rita(); }); [['Cirkel', 0], ['Hål', 1]].forEach(([n, m]) => knapp(b, n, () => { const q = inuti(); andra(() => A.CIR.push({ ...q, r: 1, m, mt: 1, t: '' })); cirkel(A.CIR.length - 1); })); }
    });
  }
  function laggIn(figs) { D.figs.push(...figs.slice(0, FLEST - D.figs.length)); D.akt = D.figs.length - 1; A = D.figs[D.akt]; }
  function valjFig(i) { stang(); lage = null; D.akt = i; A = D.figs[i]; rita(); }
  function figurerna(el) {
    popp(el, 'Figurerna i bilden', b => {
      valrad(b, 'Skala', ['Samma för alla', 'Fyll ytan'], D.lika ? 0 : 1, i => andra(() => D.lika = !i)); stycke(b, 'Samma skala gäller figurer med längder, inte diagram och vinklar.'); kryss(b, 'Figur 1, Figur 2 och så vidare', D.namn, x => D.namn = x); rubrik(b, `${A.namn}, figur ${D.akt + 1}`);
      const byt = d => andra(() => { const j = D.akt + d; [D.figs[D.akt], D.figs[j]] = [D.figs[j], A]; D.akt = j; }), igen = () => figurerna(el.isConnected ? el : [...$('under').children].find(x => x.textContent === 'Figurerna'));
      if (D.akt) knapp(b, 'Flytta fram', () => { byt(-1); igen(); }); if (D.akt < D.figs.length - 1) knapp(b, 'Flytta bak', () => { byt(1); igen(); });
      knapp(b, 'Ta bort figuren', () => { stang(); andra(() => { D.figs.splice(D.akt, 1); D.akt = Math.max(0, D.akt - 1); A = D.figs[D.akt]; }); });
    }, true);
  }
  function listval(b) {
    stycke(b, 'Kryssa i de mått som ska stå i en lista. I figuren står det en bokstav i stället.'); const diagram = DIAGRAM.includes(A.typ);
    /* namn på hörn och delar, egna texter och siffror på axlar hör inte hemma i listan */
    const med = kod(true).texter.filter(t => !t.dold && !/^(n\d|H$|x\d|forklaring|t:[A-Z]~)/.test(t.nyckel) && !(diagram && t.nyckel.startsWith('t:')));
    med.forEach(t => kryss(b, t.t, A.lista[t.nyckel], pa => { if (!pa) { delete A.lista[t.nyckel]; return; } const tagna = Object.values(A.lista); A.lista[t.nyckel] = [...'abcdefghijklmnopqrstuvwxyz'].find(c => !tagna.includes(c)) || 'z'; }));
    const l = document.createElement('label'); l.className = 'hel'; l.style.display = 'block'; rubrik(l, 'Egna rader'); const f = document.createElement('textarea'); f.value = A.not || ''; f.style.minHeight = '80px'; l.append(skriv(f, t => A.not = t)); b.append(l);
  }
  function laggPa(el) {
    const q = A.delar.at(-1);
    popp(el, 'Lägg på en del', b => {
      if (!Kropp.FLAT[q.t]) { stycke(b, `Överst står ${{ prism: 'ett prisma', pyr: 'en pyramid', cone: 'en kon', hemi: 'ett halvklot', sph: 'ett klot' }[q.t]}. Ovanpå den delen går det inte att lägga något, så ta bort den först.`); return; }
      const g = document.createElement('div'); g.className = 'delar'; b.append(g);
      Object.entries(Kropp.TY).forEach(([t, n]) => { const k = document.createElement('button'); k.type = 'button'; k.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${Kropp.IC[t]}</svg>${n}`; g.append(k); k.onclick = () => { stang(); andra(() => {
        const r = q.r || Math.min(q.w, q.d) / 2, d = Kropp.DEF[t], s = Math.round(r * 14) / 10, o = Kropp.POLY.includes(t) ? { w: q.w || s, d: q.d || s, h: d.h } : { r: q.r || Math.round(r * 5) / 10 || r }; q.hole = { ...q.hole, t: 0 }; A.namn = 'Egen kropp';
        A.delar.push({ ...Kropp.ny(t, o), c: FARGER[1 + A.delar.length % 5][1] }); }); }; });
    });
  }
  function utseende(el) {
    const satt = (k, v) => { U[k] = v; rita(); };
    popp(el, 'Utseende', b => {
      if (A.sort !== 'kropp') fargrad(b, 'Fyllning', U.farg, i => satt('farg', i), true); valrad(b, 'Text', ['Liten', 'Normal', 'Stor'], U.text, i => satt('text', i)); valrad(b, 'Linjer', ['Tunna', 'Normala', 'Tjocka'], U.linje, i => satt('linje', i));
      valrad(b, 'Enhet', ['Vid måtten', 'Ovanför figuren'], U.um, i => satt('um', i)); valrad(b, 'Färger', ['Färg', 'Svartvitt'], +U.sv, i => satt('sv', !!i)); valrad(b, 'Bakgrund i bilden', ['Vit', 'Genomskinlig'], +U.tom, i => satt('tom', !!i));
      if (A.sort === 'figur') valrad(b, 'Skala mellan figurer', ['Fyll ytan', 'Lås den här'], last ? 1 : 0, i => { last = !!i; Ritkod.skala(!!i); rita(); });
      stycke(b, 'Gäller alla figurer.', 'pt-muted').style.margin = 0;
    }, true);
  }

  /* ---------- Från en sort till en annan ---------- */
  const gemensamt = () => ({ texter: [], flytt: {}, egna: {}, lista: {}, not: '' });
  function tillForm() {
    const v = A.v, n = k => num(v[k]); let p;
    if (A.typ === 'rect') p = [[0, 0], [n('w'), 0], [n('w'), n('h')], [0, n('h')]];
    else if (A.typ === 'tri') { const a = n('a'), b = n('b'), c = n('c'), x = (b * b + c * c - a * a) / (2 * c); p = [[0, 0], [c, 0], [x, Math.sqrt(Math.max(0, b * b - x * x))]]; }
    else if (A.typ === 'trap') p = [[0, 0], [n('a'), 0], [n('d') + n('c'), n('h')], [n('d'), n('h')]];
    else { const b = A.typ === 'para' ? n('b') : n('s'), w = n('al') * Math.PI / 180, s = n('s'); p = [[0, 0], [b, 0], [b + s * Math.cos(w), s * Math.sin(w)], [s * Math.cos(w), s * Math.sin(w)]]; }
    const xs = p.map(q => q[0]), h = Math.max(...p.map(q => q[1])), x0 = Math.min(...xs), stor = Math.max(Math.max(...xs) - x0, h * 1.4); if (!(stor > 0)) return;
    const per = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 10000, 100000].find(z => stor / z <= 12) || stor / 12;
    nyA(Form.av(p.map(([x, y]) => [(x - x0) / per, (h - y) / per]), per, v.unit || '', 'Egen form'));
  }
  function tillKropp() {
    const o = {}; ['w', 'd', 'h', 'r'].forEach(k => { if (k in A.v) o[k] = num(A.v[k]) || 1; }); const t = A.typ === 'cone' && +A.v.lg === 2 ? 'icone' : A.typ === 'sph' && +A.v.hs ? 'hemi' : BYGG[A.typ];
    nyA({ sort: 'kropp', namn: 'Egen kropp', ...gemensamt(), val: { ...KROPPVAL, unit: A.v.unit || 'cm' }, delar: [{ ...Kropp.ny(t, o), c: FARGER[U.farg || 1][1] }] });
  }

  /* ---------- Tryck och drag ---------- */
  const punkt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('aktiv').getScreenCTM().inverse()); return [p.x, p.y]; }, ruta = q => [(q[0] - Form.OX) / Form.C, (q[1] - Form.OY) / Form.C], snapp = v => Math.round(v / A.snap) * A.snap;
  yta.addEventListener('pointerdown', e => {
    stang(); if (e.button) return; const t = e.target, d = k => t.closest(`[data-${k}]`)?.dataset[k], p = punkt(e), g = ruta(p), fore = JSON.stringify(D); let k;
    if ((k = d('fig')) != null) drag = { tryck: () => valjFig(+k) };
    else if ((k = d('bit')) != null) drag = { tryck: () => farga(+k) };
    else if ((k = d('hand')) != null) { const h = H[k]; drag = { las: h.q, fn: q => h.fn(...h.q.inv(...q)) }; }
    else if (d('i') != null) { k = d('i'); const f = A.flytt[k] || knuffar[k] || { dx: 0, dy: 0 }; drag = { tryck: () => andraText(k), fn: q => A.flytt[k] = { dx: f.dx + q[0] - p[0], dy: f.dy + q[1] - p[1] } }; }
    else if (A.sort === 'form') {
      if ((k = d('horn')) != null) { k = +k; drag = lage ? { tryck: () => hjalpHorn(k) } : { tryck: () => horn(k), fn: q => { const [x, y] = ruta(q); A.N[k].x = Math.max(0, Math.min(22, snapp(x))); A.N[k].y = Math.max(0, Math.min(16, snapp(y))); } }; }
      else if (lage) return;
      else if ((k = d('ny')) != null) { k = +k; const N0 = kopia(A.N); drag = { tryck: () => andra(() => Form.hornNytt(A, k)), fn: q => Form.sida(A, k, g, N0, ...ruta(q)) }; }
      else if ((k = d('radie')) != null) { const c = A.CIR[k]; drag = { tryck: () => cirkel(+k), fn: q => { const [x, y] = ruta(q); A.CIR[k].r = Math.min(8, Math.max(A.snap / 2, snapp(Math.hypot(x - c.x, y - c.y)))); } }; }
      else if ((k = d('kant')) != null) { const i = +k.slice(1), N0 = kopia(A.N); drag = k[0] === 'c' ? { tryck: () => hjalplinje(i) } : { tryck: () => sida(i), fn: q => { if (!A.E[i].bu) Form.sida(A, i, g, N0, ...ruta(q)); } }; }
      else if ((k = d('cirkel')) != null) { const c = { ...A.CIR[k] }; drag = { tryck: () => cirkel(+k), fn: q => { const [x, y] = ruta(q); A.CIR[k].x = Math.max(0, Math.min(22, snapp(c.x + x - g[0]))); A.CIR[k].y = Math.max(0, Math.min(16, snapp(c.y + y - g[1]))); } }; }
      else if (d('allt') != null) { const bas = Form.bas(A); drag = { fn: q => { const [x, y] = ruta(q); Form.flytta(A, snapp(x - g[0]), snapp(y - g[1]), bas); } }; }
    } else if ((k = d('del')) != null) drag = { tryck: () => { delen(yta.querySelector(`[data-del="${k}"]`), +k); } };
    if (drag) { Object.assign(drag, { start: p, fore }); yta.setPointerCapture(e.pointerId); }
  });
  yta.addEventListener('pointermove', e => {
    if (!drag || !drag.fn) return; const p = punkt(e); if (!drag.ror && Math.hypot(p[0] - drag.start[0], p[1] - drag.start[1]) < 5 / K) return;
    if (!drag.ror) { drag.ror = true; if (drag.las) Ritkod.las(drag.las); } drag.fn(p); rita();
  });
  const slapp = ok => () => { if (!drag) return; const d = drag; drag = null; Ritkod.las(null); if (d.ror) { if (d.fore !== JSON.stringify(D)) minns(d.fore); rita(); } else if (ok) d.tryck?.(); };
  yta.addEventListener('pointerup', slapp(true)); yta.addEventListener('pointercancel', slapp(false));
  function hjalpHorn(i) {
    if (lage.fran == null) { lage.fran = i; rita(); return; } if (lage.fran === i) return; const a = lage.fran; lage = null; underNu = ''; andra(() => A.K.push({ a, b: i, st: 1, t: '' }));
  }
  yta.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const t = e.target; e.preventDefault(); if (t.dataset.fig != null) valjFig(+t.dataset.fig); else if (t.dataset.bit != null) farga(+t.dataset.bit); else if (t.dataset.i != null) andraText(t.dataset.i); else if (t.dataset.del != null) delen(t, +t.dataset.del); else if (t.dataset.horn != null) lage ? hjalpHorn(+t.dataset.horn) : horn(+t.dataset.horn); });
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !yta.contains(e.target)) stang(); }, true);
  addEventListener('keydown', e => {
    if (!A || $('rita').hidden) return; if (e.key === 'Escape') { if (!pop.hidden) { const el = franEl; stang(); el?.isConnected && el.focus?.(); } else if (lage) { lage = null; rita(); } }
    if (!(e.ctrlKey || e.metaKey) || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); byt(bak, fram); } else if (k === 'y' || k === 'z') { e.preventDefault(); byt(fram, bak); } else if (k === 's') { e.preventDefault(); sparaFil(); }
  });
  $('angra').onclick = () => byt(bak, fram); $('gorom').onclick = () => byt(fram, bak);

  /* ---------- Bild och fil ---------- */
  /* Den färdiga bilden som svg, beskuren till figurerna. ruta = [x, y, bredd, höjd] */
  function bilden(d = D) {
    const fore = [D, A, K, knuffar, platser], s = document.createElementNS(NS, 'svg'), m = 12; s.style.cssText = 'position:absolute;left:-9999px;width:560px;height:400px;font-family:Lexend,sans-serif;font-weight:300'; s.innerHTML = '<g></g>'; document.body.append(s);
    try {
      D = d; A = D.figs[D.akt]; const alla = s.firstChild, ks = skalor(), grupper = [];
      const lador = D.figs.map((a, i) => med(a, ks[i], () => { const r = kod(false); if (r.fel) throw new Error(r.fel); const g = document.createElementNS(NS, 'g'); alla.append(g); fyll(g, r, false); knuffa(g); grupper.push(g); return { b: g.getBBox(), k: K }; }));
      platser = placera(lador); grupper.forEach((g, i) => { const t = flytta(platser[i]); if (t) g.setAttribute('transform', t); }); alla.insertAdjacentHTML('beforeend', figurnamn());
      const b = alla.getBBox(), ruta = [b.x - m, b.y - m, b.width + 2 * m, b.height + 2 * m].map(z => +z.toFixed(1)); s.setAttribute('viewBox', ruta.join(' ')); s.setAttribute('width', ruta[2]); s.setAttribute('height', ruta[3]); return { s, ruta };
    } finally { s.remove(); [D, A, K, knuffar, platser] = fore; }
  }
  const png = () => { const { s, ruta } = bilden(); return Bild.png(s, ruta, 3, U.tom ? null : '#ffffff'); };
  function svgkod() { const { s, ruta } = bilden(); s.setAttribute('style', 'font-family:Lexend,Arial,sans-serif;font-weight:300'); if (!U.tom) s.insertAdjacentHTML('afterbegin', `<rect x="${ruta[0]}" y="${ruta[1]}" width="${ruta[2]}" height="${ruta[3]}" fill="#ffffff"/>`); return new XMLSerializer().serializeToString(s); }
  const filnamn = () => A.namn.toLowerCase().replace(/[^a-zåäö0-9]+/g, '-');
  function ladda(blob, namn) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = namn; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
  const sparaFil = () => ladda(new Blob([JSON.stringify({ verktyg: 'matematikfigurer', v: 2, D })], { type: 'application/json' }), filnamn() + '.json');
  const svara = (t, f = 'Kopiera bild') => { $('kopiera').textContent = t; setTimeout(() => $('kopiera').textContent = f, 2500); };
  $('kopiera').onclick = async () => { if (INBADDAD) return skicka(); try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': png() })]); svara('Kopierad'); } catch { svara('Gick inte, välj Spara'); } };
  $('spara').onclick = e => popp(e.currentTarget, 'Spara', b => {
    knapp(b, 'I Mina figurer', () => minaRuta($('spara')));
    knapp(b, 'Bild (PNG)', async () => { stang(); try { ladda(await png(), filnamn() + '.png'); } catch (x) { $('tips').textContent = x.message; } }); knapp(b, 'Bild som går att förstora (SVG)', () => { stang(); ladda(new Blob([svgkod()], { type: 'image/svg+xml' }), filnamn() + '.svg'); });
    knapp(b, 'Fil att ändra i senare', () => { stang(); sparaFil(); }); stycke(b, 'Filen öppnar du här igen med Öppna sparad figur.', 'pt-muted').style.margin = '8px 0 0';
  });

  /* ---------- Mina figurer: sparas bara i den här webbläsaren ---------- */
  function minaRuta(el) {
    popp(el, 'Spara i Mina figurer', b => {
      const i = document.createElement('input'), nu = (sparat.mina ||= []).find(m => m.id === D.id), fel = document.createElement('p'); fel.className = 'fel'; fel.setAttribute('role', 'alert'); i.className = 'hel'; i.value = nu?.namn || D.figs[0].namn; i.maxLength = 60; i.setAttribute('aria-label', 'Namn'); rubrik(b, 'Namn'); b.append(i);
      const gor = ny => {
        const fore = JSON.stringify(sparat.mina), id = ny ? Date.now().toString(36) : nu.id; D.id = id; const post = { id, namn: i.value.trim() || 'Figur', D: kopia(D) }; if (ny) sparat.mina.unshift(post); else sparat.mina[sparat.mina.indexOf(nu)] = post;
        if (!spara()) { sparat.mina = JSON.parse(fore); fel.textContent = 'Det gick inte att spara i webbläsaren. Spara som fil i stället.'; return; } stang(); $('tips').textContent = `${post.namn} finns nu i Mina figurer, överst bland alla figurer.`;
      };
      if (nu) knapp(b, 'Spara ändringarna', () => gor(false)); knapp(b, nu ? 'Spara som en ny' : 'Spara', () => gor(true)); b.append(fel); stycke(b, 'Figuren sparas i den här webbläsaren. Vill du ha den på en annan dator sparar du den som fil.', 'pt-muted').style.margin = '8px 0 0';
      i.onkeydown = e => { if (e.key === 'Enter') gor(!nu); };
    });
  }

  /* ---------- Öppna en fil. Allt kontrolleras, så att en trasig fil inte kan ställa till något ---------- */
  function rensaU(u) { const h = (x, m, f) => Number.isInteger(x) && x >= 0 && x <= m ? x : f; return { farg: h(u.farg, FARGER.length - 1, 1), text: h(u.text, 2, 1), linje: h(u.linje, 2, 1), um: h(u.um, 1, 0), sv: u.sv === true, tom: u.tom === true }; }
  function rensaA(d) {
    const tal = (x, f = 0) => Number.isFinite(+x) && x !== null && x !== '' ? +x : f, txt = x => String(x ?? '').slice(0, 2000), kart = (o, f) => Object.fromEntries(Object.entries(o || {}).slice(0, 300).map(([k, x]) => [k, f(x)])), farg = x => /^#[0-9a-f]{6}$/i.test(x) ? x : '#66C7C2';
    const bas = { namn: txt(d.namn) || 'Figur', texter: (d.texter || []).map(t => ({ x: tal(t.x), y: tal(t.y), t: txt(t.t) })), flytt: kart(d.flytt || d.O, x => ({ dx: tal(x.dx), dy: tal(x.dy) })), egna: d.egna ? kart(d.egna, txt) : kart(d.HK, () => '-'), lista: kart(d.lista || d.LS, txt), not: txt(d.not ?? d.NT), ...(d.rut === true ? { rut: true } : {}) };
    if (d.sort === 'figur') { if (!Object.hasOwn(F, d.typ)) throw 0; const v = forval(d.typ); falt(d.typ).forEach(([k, , t]) => { if (d.v && d.v[k] != null) v[k] = t === 'sel' || t === 'chk' ? tal(d.v[k]) : txt(d.v[k]); }); return { sort: 'figur', typ: d.typ, ...bas, v, ...(d.ytor ? { ytor: kart(d.ytor, x => tal(x)) } : {}) }; }
    const delar = d.sort === 'kropp' ? d.delar : d.S || (Array.isArray(d) ? d : null);
    if (delar) { if (!delar.length) throw 0; const val = { ...KROPPVAL }; Object.keys(val).forEach(k => { if (d.val?.[k] != null) val[k] = k === 'unit' ? txt(d.val[k]) : k === 'hm' ? tal(d.val[k]) : !!d.val[k]; }); if (d.unit != null) val.unit = txt(d.unit);
      return { sort: 'kropp', ...bas, val, delar: delar.map(p => { if (!Object.hasOwn(Kropp.TY, p.t)) throw 0; const g = Kropp.DEF[p.t], q = { t: p.t, c: farg(p.c), lab: txt(p.lab), lh: txt(p.lh), un: txt(p.un), uh: txt(p.uh), hole: { t: tal(p.hole?.t), r: tal(p.hole?.r, 1), dp: txt(p.hole?.dp) } }; Object.keys(g).forEach(k => { q[k] = tal(p[k], g[k]); if (!(q[k] > 0)) throw 0; }); return q; }) }; }
    if (!Array.isArray(d.N) || d.N.length < 2 || d.E?.length !== d.N.length) throw 0; const n = d.N.length, inom = i => Number.isInteger(i) && i >= 0 && i < n;
    if (d.TX) bas.texter = d.TX.map(t => ({ x: tal(t.x), y: tal(t.y), t: txt(t.t) }));
    return Form.tom({ ...bas, namn: d.namn ? bas.namn : 'Egen form', N: d.N.map(p => ({ x: tal(p.x), y: tal(p.y), ...(p.n ? { n: txt(p.n) } : {}) })), E: d.E.map(e => ({ st: tal(e.st), t: txt(e.t), bu: [0, 1, -1, 2, -2].includes(e.bu) ? e.bu : 0, un: txt(e.un) })), K: (d.K || []).filter(k => inom(k.a) && inom(k.b)).map(k => ({ a: k.a, b: k.b, st: tal(k.st), t: txt(k.t), un: txt(k.un) })),
      A: Object.fromEntries(Object.entries(d.A || {}).filter(([i]) => inom(+i)).map(([i, a]) => [i, { on: a.on ? 1 : 0, t: txt(a.t) }])), CIR: (d.CIR || []).map(c => ({ x: tal(c.x), y: tal(c.y), r: tal(c.r, 1), m: c.m ? 1 : 0, mt: tal(c.mt), t: txt(c.t), un: txt(c.un) })), unit: txt(d.unit ?? 'cm'), per: num(d.per) > 0 ? num(d.per) : 1, names: d.names !== false, len: d.len !== false, rv: d.rv === true, dots: d.dots === true, snap: d.snap === .5 ? .5 : 1 });
  }
  /* Hela bilden, eller en ensam figur som i äldre filer */
  function rensaD(d) { const figs = (Array.isArray(d.figs) ? d.figs.slice(0, FLEST) : [d]).map(rensaA); if (!figs.length) throw 0; return { figs, akt: Number.isInteger(d.akt) && figs[d.akt] ? d.akt : 0, lika: d.lika !== false, namn: d.namn === true, ...(Array.isArray(d.figs) && typeof d.id === 'string' ? { id: d.id.slice(0, 20) } : {}) }; }
  $('oppna').onclick = () => $('fil').click();
  $('fil').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()); const ny = rensaD(d.verktyg ? d.D || d.A : d); delete ny.id; visa(ny); } catch { if (!lagger) hem(); $('filfel').textContent = 'Filen gick inte att öppna. Välj en fil som är sparad här eller i de gamla ritverktygen.'; } };

  /* ---------- Galleriet ---------- */
  const figNamn = typ => F[typ].n.replace(/^Nät: /, 'Nät, '), fig = typ => ({ namn: figNamn(typ), ny: () => ({ sort: 'figur', typ, namn: figNamn(typ), v: forval(typ), ...gemensamt() }) }), form = (n, namn = n) => ({ namn, ny: () => ({ ...Form.start(n), namn }) });
  const kropp = n => ({ namn: n, ny: () => ({ sort: 'kropp', namn: n, ...gemensamt(), val: { ...KROPPVAL }, delar: Kropp.start(n).map((d, i) => ({ ...d, c: FARGER[1 + i][1] })) }) });
  const GRUPPER = [
    ['Plana figurer', 'Plana', ['tri', 'rect', 'para', 'trap', 'romb', 'kite', 'ngon', 'circ', 'angl', 'parl', 'pyth'].map(fig)],
    ['Sammansatta figurer', 'Plana', [form('Rektangel', 'Egen form'), ...['L-form', 'T-form', 'Hus', 'Port', 'Stadion'].map(n => form(n))]],
    ['Kroppar', 'Kroppar', ['box', 'prism', 'pyr', 'cyl', 'cone', 'sph'].map(fig)],
    ['Sammansatta kroppar', 'Kroppar', ['Cylinder på rätblock', 'Halvklot på cylinder', 'Kon på cylinder', 'Glasstrut', 'Pyramid på kub', 'Kub med hål'].map(kropp)],
    ['Nät', 'Nät', ['netbox', 'netprism', 'netpyr', 'netcyl', 'netcone'].map(fig)], ['Diagram', 'Diagram', ['stapel', 'sektor', 'lada', 'grid', 'line', 'tree'].map(fig)],
    ['Bråk', 'Bråk', [['Cirkel i delar', { n: '4', mk: '1' }], ['Rektangel i delar', { fo: 1, n: '5', mk: '1, 2' }], ['Rutor i delar', { fo: 1, n: '12', ra: '3', mk: '1, 2, 3, 4, 5' }]].map(([namn, v]) => ({ namn, ny: () => ({ sort: 'figur', typ: 'brak', namn, v: { ...forval('brak'), ...v }, ...gemensamt() }) }))]
  ];
  function ikon(k) {   /* figuren utan texter, med lika tjocka linjer som de andra korten */
    const fore = [A, U, K]; K = 1; A = k.ny(); U = { ...U, um: 0 }; const o = stil(false); let r; Text.borja({});
    if (A.sort === 'form') { A.len = A.names = false; r = Form.rita(A, { ...o, w: o.w * 1.2, id: 'ikon' + ++nrBild }).b; }
    else if (A.sort === 'kropp') r = Kropp.rita(A.delar, { ...kroppstil(false), md: false, hm: 0, w: 4 }).kod;
    else { ['nums', 'fk', 'ml', 'hm', 'fm'].forEach(x => { if (x in A.v && A.typ !== 'line') A.v[x] = 0; }); r = Ritkod.rita(A.typ, A.v, { ...o, fill: A.typ === 'grid' ? 'none' : o.fill, w: 4 }).kod.replace(/<g data-i[^]*?<\/g>/g, ''); }
    [A, U, K] = fore; return r;
  }
  function galleri() {
    $('filter').replaceChildren(...['Alla', 'Plana', 'Kroppar', 'Nät', 'Diagram', 'Bråk'].map(n => pill(n, n === filter, () => { filter = n; galleri(); }))); $('senaste').hidden = !sparat.D || lagger; $('avbryt').hidden = $('valjtext').hidden = !lagger; $('filfel').textContent = '';
    const g = $('galleri'); g.replaceChildren(); if (filter === 'Alla' && sparat.mina?.length) minaKort(g);
    GRUPPER.filter(x => filter === 'Alla' || x[1] === filter).forEach(([n, , lista]) => {
      const h = document.createElement('h2'), d = document.createElement('div'); h.textContent = n; d.className = 'kort';
      lista.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<svg aria-hidden="true"><g>${ikon(k)}</g></svg><span></span>`; b.lastChild.textContent = k.namn; b.onclick = () => visa(k.ny()); d.append(b); });
      g.append(h, d); d.querySelectorAll('svg').forEach(s => { const r = s.querySelector('g').getBBox(); s.setAttribute('viewBox', [r.x - 8, r.y - 8, r.width + 16, r.height + 16].join(' ')); });
    });
  }
  function minaKort(g) {
    const h = document.createElement('h2'), d = document.createElement('div'); h.textContent = 'Mina figurer'; d.className = 'kort'; g.append(h, d);
    sparat.mina.forEach(m => {
      let bild; try { const ny = rensaD(m.D); bild = bilden(ny).s; } catch { return; }   /* en trasig figur visas inte, men ligger kvar */
      const l = document.createElement('div'), b = document.createElement('button'), x = document.createElement('button'), t = document.createElement('span'); l.className = 'min'; bild.removeAttribute('style'); bild.removeAttribute('width'); bild.removeAttribute('height'); bild.setAttribute('aria-hidden', 'true'); t.textContent = m.namn; b.type = x.type = 'button'; b.append(bild, t); b.onclick = () => visa(rensaD(m.D));
      x.className = 'bort'; x.textContent = 'Ta bort'; x.setAttribute('aria-label', 'Ta bort ' + m.namn); let sakert = false; x.onclick = () => { if (!sakert) { sakert = true; x.textContent = 'Säker?'; setTimeout(() => { sakert = false; x.textContent = 'Ta bort'; }, 3000); return; } sparat.mina = sparat.mina.filter(y => y !== m); spara(); galleri(); }; l.append(b, x); d.append(l);
    });
  }
  function visaGalleri() { $('rita').hidden = true; $('valj').hidden = false; document.body.classList.remove('ritar'); galleri(); scrollTo(0, 0); }
  const visaRitytan = () => { lagger = false; underNu = ''; $('valj').hidden = true; $('rita').hidden = false; document.body.classList.add('ritar'); scrollTo(0, 0); };
  /* Börjar på en ny bild, eller lägger till figurerna i den som är öppen */
  function visa(d) {
    d = d.figs ? d : { figs: [d], akt: 0, lika: true, namn: false }; if (lagger) { visaRitytan(); andra(() => laggIn(d.figs)); return; }
    D = d; A = D.figs[D.akt]; bak = []; fram = []; lage = null; visaRitytan(); rita();
  }
  function hem() { stang(); A = D = null; K = 1; lagger = false; lage = null; visaGalleri(); }
  $('tillbaka').onclick = hem; $('senaste').onclick = () => { try { visa(rensaD(sparat.D)); } catch { delete sparat.D; galleri(); } };
  $('avbryt').onclick = () => { visaRitytan(); rita(); };

  /* ---------- Uppgiftsbanken öppnar sidan med ?embed=1 och får figuren tillbaka ---------- */
  function skicka() { try { parent.postMessage({ type: 'ub-figur', svg: svgkod(), kalla: { verktyg: 'matematikfigurer', v: 2, tillstand: { D, U } } }, '*'); svara('Skickad', 'Använd i uppgiftsbanken'); } catch (x) { $('tips').textContent = x.message; } }
  if (INBADDAD) {
    document.body.classList.add('inbaddad'); $('kopiera').textContent = 'Använd i uppgiftsbanken';
    addEventListener('message', e => { const m = e.data; if (e.source !== parent || m?.type !== 'ub-ladda' || m.kalla?.verktyg !== 'matematikfigurer') return; try { const a = rensaD(m.kalla.tillstand.D || m.kalla.tillstand.A); U = rensaU(m.kalla.tillstand.U || {}); visa(a); } catch { $('filfel').textContent = 'Figuren gick inte att öppna.'; } });
    parent.postMessage({ type: 'ub-redo', verktyg: 'matematikfigurer', v: 1 }, '*');
  }
  galleri(); document.fonts?.ready.then(() => { if (!$('valj').hidden) galleri(); else if (pop.hidden) rita(); });
})();
