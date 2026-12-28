/* Flera sätt att räkna samma uppgift. Räknar ut varje metod och dess bild, men vet inget om sidan.
   Metoder.alla(sort, a, b) ger en lista med metoder:
     namn, ide (vad metoden går ut på), passar (när den är bra), tal (ett exempel där den kommer till sin rätt)
     steg   en mening per steg
     html   hela bilden. data-i="2" syns från och med steg 2, data-ring="2" bara i steg 2 och data-s="2" stryks i steg 2.
     inte   finns i stället för steg och html när metoden inte går att använda på talen */
const Metoder = (() => {
  const U = typeof Uppstallning !== 'undefined' ? Uppstallning : require('../uppstallningar/uppstallning.js');
  const f = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  const brak = (a, b) => `<span class="pt-brak"><span>${f(a)}</span><span>${f(b)}</span></span>`;
  const summa = l => l.reduce((x, y) => x + y, 0);
  const plus = l => l.map(f).join(' + ');
  // 478 blir [400, 70, 8]. Nollor hoppas över.
  const delar = n => [...String(n)].map((t, i, a) => t * 10 ** (a.length - 1 - i)).filter(Boolean);
  const SORT = { 1: 'Ental', 10: 'Tiotal', 100: 'Hundratal', 1000: 'Tusental' };

  /* ---------- Bilder ---------- */
  const rad = (i, html, klass = '') => `<div class="mrad ${klass}"${i >= 0 ? ` data-i="${i}"` : ''}>${html}</div>`;
  const rader = l => `<div class="rader">${l.join('')}</div>`;

  /* Uppställningen, med samma steg som i övningarna */
  function papper(u) {
    const ut = [], plats = (r, c, b = 1, hog) => `grid-area:${r + 1}/${c + 1}/span ${hog ? 2 : 1}/span ${b}`, stryks = {};
    u.steg.forEach((s, i) => (s.stryk || []).forEach(p => stryks[p.join()] = i));
    const cell = (s, t, i, klass = '') => { const n = stryks[`${s.r},${s.c}`]; ut.push(`<span class="ruta${klass}${s.hog ? ' ar-hog' : ''}"${i >= 0 ? ` data-i="${i}"` : ''}${n >= 0 ? ` data-s="${n}"` : ''} style="${plats(s.r, s.c, s.bredd, s.hog)}">${t}</span>`); };
    u.steg.forEach((s, i) => (s.ser || []).forEach(g => ut.push(g.hog ? `<svg class="kontur" data-ring="${i}" viewBox="0 0 1 1" style="${plats(g.r, g.c, 1, true)}"><path d="${U.KONTUR}"/></svg>`
      : `<span class="ring${g.r === 1 && u.sort === 'div' ? ' ar-namnare' : ''}" data-ring="${i}" style="grid-area:${g.r + 1}/${g.c + 1}/${g.r2 + 2}/${g.c2 + 2}"></span>`)));
    u.fast.forEach(s => cell(s, s.t, -1, s.ord ? ' ar-ord' : ''));
    u.streck.forEach(s => ut.push(`<span class="linje" style="${plats(s.r, s.c, s.antal)}"></span>`));
    u.steg.forEach((s, i) => { if (!s.val) cell(s, s.v, i, ' ar-skriven' + (s.minne || u.sort === 'sub' && s.r === 1 ? ' ar-minne' : '')); if (s.ny) cell(s.ny, s.ny.t, i, ' ar-skriven ar-minne'); });
    const kol = u.sort === 'div' ? Array.from({ length: u.kol }, (_, i) => i >= 2 * u.siffror - 1 ? 'var(--ruta)' : `calc(var(--ruta) * ${i % 2 ? .3 : .7})`).join(' ') : `repeat(${u.kol}, var(--ruta))`;
    return `<div class="papper papper--${u.sort}" style="grid-template:repeat(${u.rader}, var(--ruta)) / ${kol}">${ut.join('')}</div>`;
  }
  const uppstalld = u => ({ steg: u.steg.map(s => s.visa), html: papper(u) });

  /* Uttrycket överst i bilden. Svaret kommer i steg i. */
  const uttryck = (a, tecken, b, i, svar) => `<div class="uttryck">${f(a)} ${tecken} ${f(b)}${i >= 0 ? `<span data-i="${i}"> = ${f(svar)}</span>` : ''}</div>`;

  /* En fylld pilspets i (x, y) som pekar åt hållet (dx, dy) */
  function spets(x, y, dx, dy, l = 11) {
    const n = Math.hypot(dx, dy), u = dx / n, v = dy / n, p = (a, b) => `${(x - u * a - v * b).toFixed(1)} ${(y - v * a + u * b).toFixed(1)}`;
    return `<path class="spets" d="M${p(0, 0)}L${p(l, l * .48)}L${p(l * .78, 0)}L${p(l, -l * .48)}z"/>`;
  }
  /* Hopp på en tallinje. Långa hopp ritas längre, men ett kort hopp får alltid plats med sin text. */
  function tallinje(start, hopp) {
    const B = 340, KANT = 26, Y = 96, bak = hopp[0] < 0, tot = summa(hopp.map(Math.abs)), minst = 62, fritt = B - 2 * KANT - minst * hopp.length;
    let x = bak ? B - KANT : KANT, n = start;
    const punkt = (x, n, i) => `<g${i >= 0 ? ` data-i="${i}"` : ''}><circle cx="${x}" cy="${Y}" r="4.5"/><text x="${x}" y="122">${f(n)}</text></g>`;
    let ut = `<path class="l" d="M6 ${Y}H${B - 6}"/>`, punkter = punkt(x, n, -1);
    hopp.forEach((h, i) => {
      const x1 = x, b = minst + fritt * Math.abs(h) / tot, s = bak ? -1 : 1; x += s * b; n += h;
      // Bågen går brant upp och ner, så att spetsen landar mitt på punkten
      const k = b * .22, slut = Y - 7, topp = 28, l = Math.hypot(k, slut - topp), u = s * k / l, v = (slut - topp) / l;
      ut += `<g class="hopp" data-i="${i}"><path d="M${x1} ${slut}C${x1 + s * k} ${topp} ${x - s * k} ${topp} ${(x - u * 8).toFixed(1)} ${(slut - v * 8).toFixed(1)}"/>${spets(x, slut, u, v)}<text x="${(x1 + x) / 2}" y="34">${bak ? '−' : '+'}${f(Math.abs(h))}</text></g>`;
      punkter += punkt(x, n, i);
    });
    return `<svg class="tallinje" viewBox="0 14 ${B} 114" role="img" aria-label="Hopp på en tallinje från ${start} till ${n}">${ut}${punkter}</svg>`;
  }

  /* ---------- Addition ---------- */
  function sortvis(a, b) {
    const platser = [1000, 100, 10, 1].filter(p => p <= Math.max(a, b)), del = (n, p) => Math.floor(n / p) % 10 * p;
    const l = platser.map(p => ({ p, x: del(a, p), y: del(b, p) })).filter(r => r.x + r.y), s = l.map(r => r.x + r.y);
    return { steg: [...l.map((r, i) => `${SORT[r.p]}: ${f(r.x)} + ${f(r.y)} = ${f(s[i])}.`), `Lägg ihop delarna: ${plus(s)} = ${f(a + b)}.`],
      html: rader([rad(-1, `${f(a)} + ${f(b)}`, 'ar-start'), ...l.map((r, i) => rad(i, `<small>${SORT[r.p]}</small><span>${f(r.x)} + ${f(r.y)}</span><b>= ${f(s[i])}</b>`, 'ar-tre')), rad(l.length, `<small>Summa</small><span></span><b>= ${f(a + b)}</b>`, 'ar-tre ar-summa')]) };
  }
  function hoppa(a, b) {
    const d = delar(b); let n = a;
    return { steg: d.map((h, i) => `${i ? 'Hoppa' : `Börja på ${f(a)}. Hoppa`} ${f(h)}: ${f(n)} + ${f(h)} = ${f(n += h)}.`), html: uttryck(a, '+', b, d.length - 1, a + b) + tallinje(a, d) };
  }
  function flytta(a, b) {
    // Det tal som är närmast ett helt tiotal fylls på. Slutar båda på noll fylls det ena på till ett hundratal.
    const val = p => [[a, b, 0], [b, a, 1]].map(([x, y, i]) => ({ i, k: (p - x % p) % p, y })).filter(v => v.k && v.y > v.k).sort((x, y) => x.k - y.k)[0];
    const v = val(10) || val(100);
    if (!v) return { inte: 'Talen är redan så enkla att det inte finns något att flytta.' };
    const [x, y] = v.i ? [a - v.k, b + v.k] : [a + v.k, b - v.k], t = [`+${v.k}`, `−${v.k}`]; if (v.i) t.reverse();
    const fran = v.i ? a : b, till = v.i ? b : a;
    return { steg: [`${f(till)} behöver ${v.k} för att bli ${f(till + v.k)}. Ta ${v.k} från ${f(fran)}.`, `${f(till)} + ${v.k} = ${f(till + v.k)} och ${f(fran)} − ${v.k} = ${f(fran - v.k)}.`, `Summan är densamma: ${f(x)} + ${f(y)} = ${f(a + b)}.`],
      html: `<div class="par"><span>${f(a)}</span><span>+</span><span>${f(b)}</span><i data-i="0">${t[0]}</i><i></i><i data-i="0">${t[1]}</i><span data-i="1">${f(x)}</span><span data-i="1">+</span><span data-i="1">${f(y)}</span><b data-i="2">= ${f(a + b)}</b></div>` };
  }

  /* ---------- Subtraktion ---------- */
  function uppat(a, b) {
    const h = []; let n = b;
    for (const p of [10, 100, 1000]) { const till = Math.ceil(n / p) * p; if (till > n && till <= a) { h.push(till - n); n = till; } }
    if (a > n) h.push(a - n);
    n = b;
    const steg = h.map((x, i) => `${i ? 'Hoppa' : `Börja på ${f(b)}. Hoppa`} ${f(x)}: ${f(n)} + ${f(x)} = ${f(n += x)}.`);
    steg.push(h.length > 1 ? `Lägg ihop hoppen: ${plus(h)} = ${f(a - b)}.` : `Hoppet är skillnaden: ${f(a - b)}.`);
    return { steg, html: uttryck(a, '−', b) + tallinje(b, h) + rad(h.length, `${h.length > 1 ? `${plus(h)} = ` : ''}<b>${f(a - b)}</b>`, 'ar-mitt') };
  }
  function likaTillagg(a, b) {
    const k100 = (100 - b % 100) % 100, k = k100 <= 20 && b >= 80 ? k100 : (10 - b % 10) % 10;
    if (!k) return { inte: `${f(b)} slutar redan på noll, så du kan räkna direkt: ${f(a)} − ${f(b)} = ${f(a - b)}.` };
    const stapel = (y, x, p, q) => `<rect class="stapel" x="${x}" y="${y}" width="226" height="26" rx="6"/><text class="i" x="${x + 113}" y="${y + 18}">skillnaden</text><text x="${x}" y="${y + 46}">${f(p)}</text><text x="${x + 226}" y="${y + 46}">${f(q)}</text>`;
    return { steg: [`Lägg till ${k} på båda talen. Skillnaden är densamma.`, `${f(a)} + ${k} = ${f(a + k)} och ${f(b)} + ${k} = ${f(b + k)}.`, `Nu är det lättare: ${f(a + k)} − ${f(b + k)} = ${f(a - b)}.`],
      html: uttryck(a, '−', b) + `<svg class="tallinje" viewBox="0 0 340 132" aria-hidden="true">${stapel(4, 34, b, a)}<g data-i="1">${stapel(78, 78, b + k, a + k)}</g><g class="hopp" data-i="0">${[0, 226].map(x => `<path d="M${x + 54} 52L${x + 71} 68"/>${spets(x + 76, 73, 17, 16)}<text x="${x + 44}" y="74">+${k}</text>`).join('')}</g></svg>` + rad(2, `${f(a + k)} − ${f(b + k)} = <b>${f(a - b)}</b>`, 'ar-mitt') };
  }
  function bakat(a, b) {
    const d = delar(b); let n = a;
    return { steg: d.map((h, i) => `${i ? 'Hoppa bakåt' : `Börja på ${f(a)}. Hoppa bakåt`} ${f(h)}: ${f(n)} − ${f(h)} = ${f(n -= h)}.`), html: uttryck(a, '−', b, d.length - 1, a - b) + tallinje(a, d.map(h => -h)) };
  }

  /* ---------- Multiplikation ---------- */
  function rutnat(a, b) {
    const k = delar(a), r = delar(b), p = r.flatMap(y => k.map(x => x * y));
    const s = p.length > 1 ? `Lägg ihop allt: ${plus(p)} = ${f(a * b)}.` : `Svaret är ${f(a * b)}.`;
    return { steg: [...r.flatMap(y => k.map(x => `${f(x)} · ${f(y)} = ${f(x * y)}.`)), s],
      html: uttryck(a, '·', b) + `<div class="rutnat" style="grid-template-columns:auto repeat(${k.length}, minmax(0, 1fr))"><span>·</span>${k.map(x => `<span>${f(x)}</span>`).join('')}${r.map((y, i) => `<span>${f(y)}</span>${k.map((x, j) => `<b><i data-i="${i * k.length + j}">${f(x * y)}</i></b>`).join('')}`).join('')}</div>` + rad(p.length, `Summa = <b>${f(a * b)}</b>`, 'ar-mitt') };
  }
  function justera(a, b) {
    const v = [[a, b], [b, a]].map(([x, y]) => ({ x, y, R: Math.round(x / 10) * 10 })).filter(v => v.R >= 10 && v.R !== v.x).sort((p, q) => Math.abs(p.R - p.x) - Math.abs(q.R - q.x))[0];
    if (!v) return { inte: a % 10 && b % 10 ? 'Inget av talen ligger nära ett helt tiotal.' : 'Ett av talen slutar redan på noll, så det finns inget att runda av.' };
    const { x, y, R } = v, e = Math.abs(R - x), for_ = R > x, t = for_ ? '−' : '+';
    return { steg: [`${f(x)} är nära ${f(R)}. Räkna med ${f(R)} i stället.`, `${f(R)} · ${f(y)} = ${f(R * y)}.`, `Det är ${e} · ${f(y)} = ${f(e * y)} för ${for_ ? 'mycket' : 'lite'}.`, `${for_ ? 'Ta bort' : 'Lägg till'} det: ${f(R * y)} ${t} ${f(e * y)} = ${f(a * b)}.`],
      html: rader([rad(-1, `${f(a)} · ${f(b)}`, 'ar-start'), rad(1, `<span>${f(R)} · ${f(y)}</span><b>= ${f(R * y)}</b>`, 'ar-tva'), rad(2, `<span>${e} · ${f(y)} <small>för ${for_ ? 'mycket' : 'lite'}</small></span><b>= ${f(e * y)}</b>`, 'ar-tva'), rad(3, `<span>${f(R * y)} ${t} ${f(e * y)}</span><b>= ${f(a * b)}</b>`, 'ar-tva ar-summa')]) };
  }
  /* Dela upp som ett träd. Målet är lätta multiplikationer: 23 · 14 = 23 · 10 + 23 · 4, och bara 23 · 4 delas vidare.
     Trädet behöver alltså inte vara lika djupt överallt. Är en faktor ensiffrig delas den andra: 24 · 4 = 20 · 4 + 4 · 4. */
  function trad(a, b) {
    const flera = n => delar(n).length > 1, ett = n => n > 9 && n < 20;
    if (!flera(a) && !flera(b)) return { inte: 'Talen har bara en siffra som inte är noll, så det finns inget att dela upp.' };
    // y är faktorn som delas först: helst en med ett tiotal, annars den minsta
    const y = a < 10 ? b : b < 10 ? a : [a, b].filter(flera).sort((m, n) => ett(n) - ett(m) || m - n)[0], delaB = y === b && !(y === a && a > b), x = delaB ? a : b;
    const ut = (hel, del) => delaB ? `${f(hel)} · ${f(del)}` : `${f(del)} · ${f(hel)}`, p = delar(y), sist = p[p.length - 1];
    const vidare = x > 9 && flera(x) && sist > 1 && sist < 10 ? delar(x) : null;
    const langst = Math.max(...p.map(d => ut(x, d).length + f(x * d).length + 3)), LB = Math.max(118, langst * 9.6), V = 66, n = p.length - 1 + (vidare ? vidare.length : 1), B = n * LB, steg = [`Dela upp ${f(y)}: ${plus(p)} = ${f(y)}.`];
    const nod = (cx, cy, s, v, i, k) => `<g data-i="${i}"><text x="${cx}" y="${cy}">${s}<tspan class="svar" data-i="${k}"> = ${f(v)}</tspan></text></g>`, gren = (x1, y1, x2, y2, i) => `<path class="l" data-i="${i}" d="M${x1} ${y1 + 9}L${x2} ${y2 - 20}"/>`;
    const mitt = i => i < p.length - 1 || !vidare ? (i + .5) * LB : (p.length - 1 + vidare.length / 2) * LB, rot = (mitt(0) + mitt(p.length - 1)) / 2;
    let bild = `<text class="stor" x="${rot}" y="22">${f(a)} · ${f(b)}</text>`;
    p.forEach((d, i) => {
      const c = mitt(i), y1 = 22 + V; bild += gren(rot, 22, c, y1, 0);
      if (d === sist && vidare) {
        const forst = steg.length;
        steg.push(`${ut(x, d)} går att dela upp en gång till: ${plus(vidare)} = ${f(x)}.`);
        vidare.forEach((e, j) => { const c2 = (p.length - 1 + j + .5) * LB; bild += gren(c, y1, c2, y1 + V, forst) + nod(c2, y1 + V, ut(e, d), e * d, forst, steg.length); steg.push(`${ut(e, d)} = ${f(e * d)}.`); });
        bild += nod(c, y1, ut(x, d), x * d, 0, steg.length); steg.push(`Lägg ihop: ${plus(vidare.map(e => e * d))} = ${f(x * d)}.`);
      } else {
        bild += nod(c, y1, ut(x, d), x * d, 0, steg.length);
        const m = d / 10 ** (String(d).length - 1), t = 10 ** (String(d).length - 1);
        steg.push(x > 9 && d > 10 && m > 1 ? `${f(x)} · ${m} = ${f(x * m)}, så ${ut(x, d)} = ${f(x * d)}.` : `${ut(x, d)} = ${f(x * d)}.`);
      }
    });
    const s = plus(p.map(d => x * d)); steg.push(`Lägg ihop: ${s} = ${f(a * b)}.`);
    return { steg, html: `<svg class="trad" style="--b:${B}" viewBox="0 0 ${B} ${vidare ? 2 * V + 34 : V + 34}" role="img" aria-label="${a} gånger ${b} uppdelat som ett träd">${bild}</svg>` + rad(steg.length - 1, `${s} = <b>${f(a * b)}</b>`, 'ar-mitt') };
  }
  /* Pinnar: varje siffra är en bunt pinnar. Buntarna korsar varandra, och korsningarna rakt ovanför varandra har samma talsort. */
  function pinnar(a, b) {
    const A = [...String(a)].map(Number), B = [...String(b)].map(Number), n = A.length, m = B.length, D = 9, H = .72, max = l => Math.max(1, ...l), G = D * (max(A) + max(B) - 2) + 34;
    const ut = D * 2.4 + 12, omr = n + m - 1, h = (l, d) => Array.from({ length: Math.max(1, d) }, (_, i) => l * G + (i - (Math.max(1, d) - 1) / 2) * D);
    // Pinnarna har fast p (första talet) eller q (andra talet). På skärmen är x = p + q och y = p − q, så samma talsort hamnar i samma lodräta område.
    const halv = l => (max(l) - 1) / 2 * D, p1 = -halv(A) - ut, p2 = (n - 1) * G + halv(A) + ut, q1 = -halv(B) - ut, q2 = (m - 1) * G + halv(B) + ut;
    const X = (p, q) => p + q, Y = (p, q) => (p - q) * H, x0 = p1 + q1 - 16, x1 = p2 + q2 + 16, y0 = Y(p1, q2) - 14, y1 = Y(p2, q1) + 14, r = v => v.toFixed(1);
    
    // Stora siffror ger många pinnar och en mindre bild. Då blir texten större i samma mån (T), så att den alltid går att läsa.
    const T = Math.max(1, Math.max(x1 - x0, omr * G) / 340), fot = 58 * T;
    const linje = (p, q, r1, s, noll) => `<path class="pinne${noll ? ' ar-noll' : ''}" d="M${r(X(p, q))} ${r(Y(p, q))}L${r(X(r1, s))} ${r(Y(r1, s))}"/>`;
    const siffra = (p, q, t) => `<text class="stor" x="${r(X(p, q))}" y="${r(Y(p, q) + 7 * T)}">${t}</text>`;
    let bild = Array.from({ length: omr }, (_, k) => `<rect class="omrade${k % 2 ? ' ar-udda' : ''}" x="${r((k - .5) * G)}" y="${r(y0)}" width="${G}" height="${r(y1 - y0 + fot)}"/>`).join('');
    bild += `<g data-i="0" class="forsta">${A.map((d, i) => h(i, d).map(p => linje(p, q1, p, q2, !d)).join('') + siffra(i * G, q1 - 13 * T, d)).join('')}</g>`;
    bild += `<g data-i="1" class="andra">${B.map((d, j) => h(j, d).map(q => linje(p1, q, p2, q, !d)).join('') + siffra(p1 - 13 * T, j * G, d)).join('')}</g>`;
    const bunt = l => l.map((d, i) => `${d} för ${SORT[10 ** (l.length - 1 - i)].toLowerCase()}`).join(', ').replace(/, ([^,]*)$/, ' och $1');
    const steg = [`Rita ${f(a)} som pinnar: ${bunt(A)}.${A.includes(0) ? ' Nollan är en streckad linje.' : ''}`, `Rita ${f(b)} åt andra hållet: ${bunt(B)}.${B.includes(0) ? ' Nollan är en streckad linje.' : ''}`];
    let minne = 0;
    for (let k = omr - 1; k >= 0; k--) {
      const s = steg.length, l = []; let prickar = '';
      A.forEach((da, i) => { const j = k - i, db = B[j]; if (j < 0 || j >= m || !da || !db) return; l.push(da * db); h(i, da).forEach(p => h(j, db).forEach(q => prickar += `<circle cx="${r(X(p, q))}" cy="${r(Y(p, q))}" r="3.6"/>`)); });
      const antal = summa(l), t = antal + minne, led = [...(l.length ? l : [0]), ...(minne ? [minne] : [])], sist = k === 0;
      bild += `<g data-i="${s}" class="prickar">${prickar}<text x="${k * G}" y="${r(y1 + 16 * T)}">${antal}${minne ? ` + ${minne}` : ''}</text><text class="stor svar" x="${k * G}" y="${r(y1 + 44 * T)}">${sist ? t : t % 10}</text></g>`;
      steg.push(`${s === 2 ? 'Räkna korsningarna i området längst till höger' : 'Nästa område'}: ${led.length > 1 ? `${led.join(' + ')} = ${t}` : t}. ${t > 9 && !sist ? `Skriv ${t % 10} och ta med ${Math.floor(t / 10)} till nästa.` : `Skriv ${t}.`}`);
      minne = Math.floor(t / 10);
    }
    steg[steg.length - 1] += ` Svaret är ${f(a * b)}.`;
    const vx = Math.min(x0 - 12 * T, -G / 2), bredd = Math.max(x1, (omr - .5) * G) - vx;
    return { steg, html: uttryck(a, '·', b, steg.length - 1, a * b) + `<svg class="pinnar" style="--t:${T.toFixed(2)}" viewBox="${r(vx)} ${r(y0)} ${r(bredd)} ${r(y1 - y0 + fot)}" role="img" aria-label="${a} gånger ${b} med pinnar">${bild}</svg>` };
  }
  /* Förläng den ena faktorn och förkorta den andra: 23 · 14 = 46 · 7. Sedan delas 46 upp, eller rundas av till 50. */
  function halvera(a, b) {
    // x dubblas och y halveras tills y är ensiffrigt eller x slutar på noll
    const kan = [[a, b], [b, a]].map(([x, y]) => { const led = [[x, y]]; while (y % 2 === 0 && x % 10 && (y > 10 || x % 10 === 5) && (x > 9 || x === 5) && led.length < 3) { x *= 2; y /= 2; led.push([x, y]); } return led; })
      .filter(l => { const [x, y] = l[l.length - 1]; return l.length > 1 && (y <= 10 || x % 10 === 0); }).sort((p, q) => p.length - q.length || p[0][1] - q[0][1]);
    const led = kan[0]; if (!led) return { inte: 'Metoden passar när en tvåsiffrig faktor blir ensiffrig när du halverar den, som 14 eller 16.' };
    const [x, y] = led[led.length - 1], vand = led[0][0] !== a, ut = (m, n) => vand ? `${f(n)} · ${f(m)}` : `${f(m)} · ${f(n)}`, S = f(a * b);
    const steg = led.slice(1).map(([m, n], i) => `Dubbla ${f(led[i][0])} och halvera ${f(led[i][1])}. ${ut(m, n)} har samma svar${i === led.length - 2 ? ' men är lättare att räkna' : ''}.`);
    const lattare = steg.length - 1, rader = led.map(([m, n], i) => `<span${i ? ` data-i="${i - 1}"` : ''}>${i ? '= ' : ''}${ut(m, n)}</span>`).join('');
    const p = delar(x), upp = Math.ceil(x / 10) * 10, e = upp - x, ny = ut(x, y);
    const slut = l => ({ steg, html: `<div class="omskriv ar-rader">${rader}<small class="omskriv__not" data-i="${lattare}">Samma svar, lättare tal</small>${l}</div>` });
    if (p.length < 2 || y === 10) { steg.push(`Nu är det lätt: ${ny} = ${S}.`); return slut(`<span data-i="${lattare + 1}">= <b>${S}</b></span>`); }
    // Här är metoden egentligen klar. Hur den nya uppgiften räknas är ett nytt val, med ett eller två förslag.
    const tva = e && e < 5, val = [];
    steg.push(tva ? `Nu gör du ett nytt val: hur vill du räkna ${ny}?` : `Nu räknar du ${ny} på det sätt du vill.`);
    const forslag = (namn, text, led) => { steg.push(text); val.push(`<span class="nyval__val" data-i="${steg.length - 1}"><small>${namn}</small>${led.join('<br>= ')} = <b>${S}</b></span>`); };
    forslag(`Dela upp ${f(x)}`, `${tva ? 'Du kan dela' : 'Dela till exempel'} upp ${f(x)}: ${p.map(d => `${ut(d, y)} = ${f(d * y)}`).join(' och ')}. ${plus(p.map(d => d * y))} = ${S}.`, [p.map(d => ut(d, y)).join(' + '), plus(p.map(d => d * y))]);
    if (tva) forslag(`Runda av till ${f(upp)}`, `Eller så rundar du av till ${f(upp)}: ${ut(upp, y)} = ${f(upp * y)}. Ta bort ${ut(e, y)} = ${f(e * y)}. ${f(upp * y)} − ${f(e * y)} = ${S}.`, [`${ut(upp, y)} − ${ut(e, y)}`, `${f(upp * y)} − ${f(e * y)}`]);
    return slut(`<span class="nyval" data-i="${lattare + 1}"><small>${tva ? 'Nytt val: hur' : 'Hur'} räknar du ${ny}?</small><span class="nyval__rad">${val.join(tva ? `<small data-i="${steg.length - 1}">eller</small>` : '')}</span></span>`);
  }
  /* Gitter: tiotalet över diagonalen, entalet under. Diagonalerna adderas från höger. */
  function gitter(a, b) {
    const A = [...String(a)].map(Number), B = [...String(b)].map(Number), n = A.length, m = B.length, R = 62, x0 = 44, y0 = 32, steg = [], diag = Array.from({ length: n + m }, () => []);
    let ut = '';
    A.forEach((t, j) => ut += `<text class="stor" x="${x0 + (j + .5) * R}" y="24">${t}</text>`);
    B.forEach((t, i) => ut += `<text class="stor" x="${x0 + n * R + 18}" y="${y0 + (i + .5) * R + 8}">${t}</text>`);
    B.forEach((q, i) => A.forEach((p, j) => {
      const x = x0 + j * R, y = y0 + i * R, k = (n - 1 - j) + (m - 1 - i), P = p * q;
      ut += `<rect x="${x}" y="${y}" width="${R}" height="${R}"/><path class="diagonal" d="M${x + R} ${y}L${x} ${y + R}"/><g data-i="${steg.length}"><text x="${x + 18}" y="${y + 25}">${Math.floor(P / 10)}</text><text x="${x + R - 17}" y="${y + R - 12}">${P % 10}</text></g>`;
      diag[k + 1].push(Math.floor(P / 10)); diag[k].push(P % 10);
      steg.push(`${p} · ${q} = ${P}. ${P < 10 ? `Skriv 0 över strecket och ${P} under.` : `Skriv ${Math.floor(P / 10)} över strecket och ${P % 10} under.`}`);
    }));
    let minne = 0; const siffror = String(a * b).length;
    diag.forEach((l, k) => {
      if (k >= siffror) return;
      const t = summa(l) + minne, led = minne ? [...l, minne] : l, [x, y] = k < n ? [x0 + (n - 1 - k + .5) * R - 14, y0 + m * R + 24] : [x0 - 20, y0 + (m - 1 - (k - n) + .5) * R + 20];
      ut += `<text class="stor svar" data-i="${steg.length}" x="${x}" y="${y}">${t % 10}</text>`;
      steg.push(`${k ? 'Nästa diagonal' : 'Börja med diagonalen längst till höger'}: ${led.length > 1 ? `${led.join(' + ')} = ${t}` : t}. ${t > 9 ? `Skriv ${t % 10} och ta med ${Math.floor(t / 10)} till nästa.` : `Skriv ${t}.`}`);
      minne = Math.floor(t / 10);
    });
    steg[steg.length - 1] += ` Läs nerför vänsterkanten och sedan åt höger: ${f(a * b)}.`;
    return { steg, html: uttryck(a, '·', b, steg.length - 1, a * b) + `<svg class="gitter" style="--b:${x0 + n * R + 36}" viewBox="0 0 ${x0 + n * R + 36} ${y0 + m * R + 34}" role="img" aria-label="Gitter för ${a} gånger ${b}">${ut}</svg>` };
  }

  /* ---------- Division ---------- */
  function stolen(a, d) {
    const D = [...String(a)].map(Number), l = D.length, ut = [], steg = [];
    const cell = (r, c, t, i, k = '') => ut.push(`<span class="ruta${k}"${i >= 0 ? ` data-i="${i}"` : ''} style="grid-area:${r + 1}/${c + 1}">${t}</span>`);
    const tal = (r, slut, n, i) => [...String(n)].reverse().forEach((t, j) => cell(r, slut - j, t, i, ' ar-skriven'));
    const linje = (r, c, n, i) => ut.push(`<span class="linje"${i >= 0 ? ` data-i="${i}"` : ''} style="grid-area:${r + 1}/${c + 1}/auto/span ${n}"></span>`);
    D.forEach((t, i) => cell(1, i + 1, t, -1)); cell(1, l + 1, d, -1, ' ar-namnare'); linje(1, 1, l, -1);
    let p = 0, nu = D[0], r = 1; while (nu < d && p < l - 1) nu = nu * 10 + D[++p];
    for (;;) {
      const q = Math.floor(nu / d), sist = p === l - 1, i = steg.length;
      cell(0, p + 1, q, i, ' ar-skriven');
      if (q) {
        const P = q * d, kvar = nu - P, bredd = String(nu).length;
        steg.push(`${d} går ${q} ${q === 1 ? 'gång' : 'gånger'} i ${nu}. Skriv ${q} ovanför och ${q} · ${d} = ${P} under.`);
        tal(r + 1, p + 1, P, i); cell(r + 1, p + 1 - bredd, '−', i, ' ar-skriven'); linje(r + 2, p + 2 - bredd, bredd, i);
        r += 2; tal(r, p + 1, kvar, i + 1);
        if (sist) { steg.push(`${nu} − ${P} = ${kvar}. ${kvar ? `Svaret är ${f(Math.floor(a / d))} rest ${kvar}.` : `Inget blir över. Svaret är ${f(a / d)}.`}`); break; }
        cell(r, p + 2, D[p + 1], i + 1, ' ar-skriven'); nu = kvar * 10 + D[++p];
        steg.push(`${q * d + kvar} − ${P} = ${kvar}. Flytta ner ${D[p]}. Nu är det ${nu}.`);
      } else if (sist) { steg.push(`${d} går 0 gånger i ${nu}. Skriv 0. ${nu ? `Svaret är ${f(Math.floor(a / d))} rest ${nu}.` : `Svaret är ${f(a / d)}.`}`); break; }
      else { cell(r, p + 2, D[p + 1], i, ' ar-skriven'); const fore = nu; nu = nu * 10 + D[++p]; steg.push(`${d} går 0 gånger i ${fore}. Skriv 0 och flytta ner ${D[p]}. Nu är det ${nu}.`); }
    }
    return { steg, html: `<div class="papper papper--stol" style="grid-template:repeat(${r + 1}, var(--ruta)) / repeat(${l + 2}, var(--ruta))">${ut.join('')}</div>` };
  }
  function delaUpp(a, d) {
    const q = delar(Math.floor(a / d)), t = q.map(x => x * d), rest = a % d, i = t.length, svar = f(Math.floor(a / d)) + (rest ? ` rest ${rest}` : '');
    return { steg: [`Bryt ut tal som ${d} går jämnt i: ${plus(rest ? [...t, rest] : t)} = ${f(a)}.${rest ? ` ${rest} blir över.` : ''}`, ...t.map((x, j) => `${d} går ${f(q[j])} gånger i ${f(x)}.`), i > 1 ? `Lägg ihop: ${plus(q)} = ${f(Math.floor(a / d))}.${rest ? ` Svaret är ${svar}.` : ''}` : `Svaret är ${svar}.`],
      html: `<div class="uppdelad"><div class="mrad ar-mitt">${brak(a, d)}</div><div class="delarna">${t.map((x, j) => `${j ? '<span data-i="0">+</span>' : ''}<div><span data-i="0">${brak(x, d)}</span><b data-i="${j + 1}">${f(q[j])}</b></div>`).join('')}</div>${rad(i + 1, `= <b>${svar}</b>`, 'ar-mitt')}</div>` };
  }
  function forenkla(a, d) {
    if ([2, 3, 7].includes(d)) return { inte: `Det går inte att förenkla när nämnaren är ${d}. Metoden passar när nämnaren är 4, 5, 6, 8 eller 9.` };
    if (a % d) return { inte: `Divisionen går inte jämnt ut, så här är en annan metod enklare.` };
    if (d === 5) return { steg: ['Dubbla både täljaren och nämnaren. Då är värdet detsamma.', `Att dela med 10 är lätt. Svaret är ${f(a / 5)}.`], html: `<div class="omskriv"><span>${brak(a, 5)}</span><span data-i="0">= ${brak(2 * a, 10)}</span><span data-i="1">= <b>${f(a / 5)}</b></span></div>` };
    const steg = [], led = [`<span>${brak(a, d)}</span>`]; let x = a, y = d;
    while (![2, 3].includes(y)) { const p = y % 2 ? 3 : 2; x /= p; y /= p; led.push(`<span data-i="${steg.length}">= ${brak(x, y)}</span>`); steg.push(`Dela både täljaren och nämnaren med ${p}. Då är värdet detsamma.`); }
    led.push(`<span data-i="${steg.length}">= <b>${f(x / y)}</b></span>`); steg.push(`${y} går ${f(x / y)} gånger i ${f(x)}. Svaret är ${f(x / y)}.`);
    return { steg, html: `<div class="omskriv">${led.join('')}</div>` };
  }

  /* id sparas i favoriterna, så ändra det inte. mall: med allt uträknat dolt blir bilden något att fylla i på papper. */
  const M = (id, namn, ide, passar, tal, gor, mall = false) => ({ id, namn, ide, passar, tal, gor, mall });
  const ALLTID = 'Fungerar alltid, även när talen är stora.';
  const LISTA = {
    add: [
      M('add-upp', 'Uppställning', 'Skriv talen under varandra och börja med entalen.', ALLTID, [2867, 1958], (a, b) => uppstalld(U.add(a, b)), true),
      M('add-sort', 'Talsorterna var för sig', 'Addera hundratal, tiotal och ental var för sig.', 'När du vill se vad varje siffra är värd.', [342, 256], sortvis),
      M('add-hopp', 'Hoppa på tallinjen', 'Börja på det ena talet och hoppa fram det andra i delar.', 'När det ena talet har få siffror som inte är noll.', [645, 230], hoppa, true),
      M('add-flytta', 'Flytta över', 'Flytta lite från det ena talet till det andra.', 'När ett tal ligger nära ett tiotal eller hundratal.', [398, 247], flytta)],
    sub: [
      M('sub-upp', 'Uppställning med växling', 'Skriv talen under varandra och växla när siffran inte räcker.', ALLTID, [725, 348], (a, b) => uppstalld(U.sub(a, b, { fraga: false })), true),
      M('sub-uppat', 'Räkna uppåt', 'Börja på det minsta talet och hoppa fram till det största.', 'När talen ligger nära varandra.', [503, 497], uppat, true),
      M('sub-lika', 'Lika tillägg', 'Lägg till lika mycket på båda talen.', 'När talet du tar bort ligger nära ett tiotal eller hundratal.', [642, 398], likaTillagg),
      M('sub-delar', 'Ta bort i delar', 'Börja på det största talet och hoppa bakåt.', 'När talet du tar bort är lätt att dela upp.', [785, 230], bakat, true)],
    mul: [
      M('mul-trad', 'Dela upp', 'Dela upp en faktor så att du får multiplicera med 10 och med små tal.', 'När du räknar i huvudet. 24 blir 20 och 4.', [24, 4], (a, b) => ({ ...trad(a, b), prova: b < 10 && a > 10 ? `#delaupp-${a}x${b}` : '#delaupp-mul' })),
      M('mul-halvera', 'Förläng och förkorta', 'Dubbla den ena faktorn och halvera den andra. Svaret blir detsamma, men talen lättare.', 'När en faktor är jämn, som 14 eller 16.', [23, 14], halvera),
      M('mul-upp', 'Uppställning', 'Skriv talen under varandra och multiplicera en siffra i taget.', ALLTID, [467, 45], (a, b) => uppstalld(U.mul(a, b)), true),
      M('mul-rutnat', 'Rutnät', 'Dela upp talen, multiplicera ruta för ruta och lägg ihop.', 'När du vill se alla delar. Samma idé används i algebra.', [43, 26], rutnat, true),
      M('mul-pinnar', 'Pinnar', 'Rita siffrorna som pinnar och räkna var de korsar varandra.', 'När siffrorna är små. Kallas ofta kinesisk multiplikation.', [21, 13], pinnar),
      M('mul-gitter', 'Gitter', 'Skriv varje produkt i en ruta och addera längs diagonalerna.', 'När du vill slippa minnessiffror medan du multiplicerar.', [347, 28], gitter, true),
      M('mul-runda', 'Runda av och justera', 'Räkna med ett enklare tal och rätta till efteråt.', 'När ett tal ligger nära ett tiotal eller hundratal.', [199, 6], justera)],
    div: [
      M('div-delaupp', 'Dela upp täljaren', 'Bryt ut delar ur täljaren som nämnaren går jämnt i.', 'När du känner igen tal som nämnaren går jämnt i.', [91, 7], (a, d) => ({ ...delaUpp(a, d), prova: a % d || a < 11 * d ? '#delaupp' : `#delaupp-${a}-${d}` })),
      M('div-kort', 'Kort division', 'Dela en siffra i taget och skriv resten vid nästa siffra.', 'När nämnaren har en siffra.', [936, 4], (a, d) => uppstalld(U.div(a, d, { fraga: false, medRest: a % d > 0 })), true),
      M('div-stol', 'Liggande stolen', 'Skriv ut varje multiplikation och subtraktion.', 'När du vill se alla mellanled.', [7392, 6], stolen, true),
      M('div-forenkla', 'Förenkla först', 'Ändra täljaren och nämnaren lika mycket, så att talen blir enklare.', 'När nämnaren är 4, 5, 6, 8 eller 9 och det går jämnt ut.', [435, 5], forenkla)]
  };
  /* Lärarens favoriter från början, inga just nu. Skriv id här för att ge alla samma. Varje lärare kan ändra dem på sidan eller med en länk. */
  const FAVORITER = [];
  /* Talen som får användas: [minsta, största] för vardera talet */
  const GRANS = { add: [[10, 9999], [10, 9999]], sub: [[10, 9999], [2, 9998]], mul: [[10, 999], [2, 99]], div: [[10, 9999], [2, 9]] };
  const START = { add: [478, 356], sub: [432, 198], mul: [23, 14], div: [156, 4] };
  /* Genomtänkta tal till metodbladen: siffrorna är små nog för pinnar, och de flesta metoder går att använda */
  const FORSLAG = {
    add: [[478, 356], [297, 148], [368, 254], [398, 247], [456, 378], [589, 234], [275, 186], [648, 195]],
    sub: [[432, 198], [503, 297], [725, 348], [614, 389], [821, 596], [642, 398], [453, 267], [532, 185]],
    mul: [[23, 14], [21, 16], [32, 14], [24, 12], [13, 16], [31, 12], [22, 14], [23, 12], [34, 12], [15, 14], [25, 16], [45, 12], [35, 14], [13, 18], [35, 8], [45, 6]],
    div: [[156, 4], [96, 4], [84, 6], [135, 5], [144, 6], [168, 8], [198, 9], [216, 9], [252, 6], [136, 8], [225, 5], [92, 4], [91, 7], [161, 7]]
  };
  function fel(sort, a, b) {
    const [[a1, a2], [b1, b2]] = GRANS[sort], ej = (n, x, y) => !Number.isInteger(n) || n < x || n > y;
    if (ej(a, a1, a2)) return `Det första talet ska vara mellan ${f(a1)} och ${f(a2)}.`;
    if (ej(b, b1, b2)) return `Det andra talet ska vara mellan ${f(b1)} och ${f(b2)}.`;
    return sort === 'sub' && a <= b ? 'Det första talet ska vara störst.' : '';
  }
  const alla = (sort, a, b) => LISTA[sort].map(m => ({ ...m, ...m.gor(a, b) }));
  return { alla, fel, GRANS, START, FAVORITER, FORSLAG, LISTA, brak, f };
})();
if (typeof module !== 'undefined') module.exports = Metoder;
