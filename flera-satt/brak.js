/* Flera sätt att räkna med bråk. Samma form som metoder.js och decimaler.js, men talen är text: '3/4', eller '2' för ett helt tal.
   All räkning sker med täljare och nämnare som heltal. En kedja är en lista med rader, och varje led är [steg, html]. */
const Brakmetoder = (() => {
  const D = typeof Decimaler !== 'undefined' ? Decimaler : require('./decimaler.js');
  const sgd = (a, b) => b ? sgd(b, a % b) : a, mgn = (a, b) => a / sgd(a, b) * b;
  const las = v => { const [t, n = 1] = String(v).split('/').map(Number); return [t, n]; };
  const S = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;       // stående bråk av vad som helst
  const B = (t, n) => n === 1 ? String(t) : S(t, n);
  const f = v => B(...las(v)), brak = (a, b) => S(f(a), f(b));
  const blandad = (t, n) => `<span class="blandad">${Math.floor(t / n)} ${S(t % n, n)}</span>`;
  const NAMN = { 2: 'halvor', 3: 'tredjedelar', 4: 'fjärdedelar', 5: 'femtedelar', 6: 'sjättedelar', 7: 'sjundedelar', 8: 'åttondelar', 9: 'niondelar', 10: 'tiondelar', 11: 'elftedelar', 12: 'tolftedelar' };
  const delar = n => NAMN[n] || `delar av ${n}`;

  /* Räknar ihop metodens steg och led. ny() lägger till ett steg, led() ett led i kedjan och rad() börjar på en ny rad. */
  function kedja(start) {
    const steg = [], rader = [[[-1, start]]];
    const K = { steg, ny: t => { steg.push(t); return K; }, led: h => { rader.at(-1).push([steg.length - 1, `= ${h}`]); return K; }, rad: () => { rader.push([]); return K; },
      borja: h => { rader.push([[steg.length - 1, h]]); return K; },      // en egen uträkning på en ny rad, utan likhetstecken före
      // Förkortar och skriver i blandad form om det går, som egna steg
      slut: (t, n) => {
        const g = sgd(t, n), x = t / g, y = n / g;
        if (g > 1) K.ny(y === 1 ? `${B(t, n)} är ${x === 1 ? 'en hel' : `${x} hela`}.` : `Förkorta med ${g}: ${B(t, n)} = ${B(x, y)}.`).led(B(x, y));
        if (x > y && y > 1) K.ny(`Svaret är mer än en hel. I blandad form är det ${blandad(x, y)}.`).led(blandad(x, y));
        return K;
      },
      html: () => `<div class="brakled">${rader.filter(r => r.length).map(r => `<div>${r.map(([i, h]) => `<span${i >= 0 ? ` data-i="${i}"` : ''}>${h}</span>`).join('')}</div>`).join('')}</div>`,
      klar: (bild = '') => ({ steg, html: bild + K.html() }) };
    return K;
  }

  /* ---------- Addition och subtraktion. s är +1 eller −1. ---------- */
  const TK = { 1: '+', '-1': '−' }, uppg = (a, b, s) => `${f(a)} ${TK[s]} ${f(b)}`;
  function lika(K, a, b, s, N) {       // gör nämnarna lika och räkna
    const [t1, n1] = las(a), [t2, n2] = las(b), x = t1 * N / n1, y = t2 * N / n2;
    const hur = [[t1, n1], [t2, n2]].filter(([, n]) => n !== N).map(([t, n]) => n === 1 ? `skriv ${t} som ${S(t * N, N)}` : `förläng ${S(t, n)} med ${N / n}`);
    if (hur.length) K.ny(`${hur.join(' och ').replace(/^./, c => c.toUpperCase())}.`).led(`${S(x, N)} ${TK[s]} ${S(y, N)}`).rad();
    K.ny(`Nu är alla delar lika stora. ${s > 0 ? 'Lägg ihop' : 'Räkna skillnaden mellan'} täljarna: ${x} ${TK[s]} ${y} = ${x + s * y}.`.replace(/^Nu är/, hur.length ? 'Nu är' : 'Här är')).led(B(x + s * y, N));
    return K.slut(x + s * y, N);
  }
  const gemensam = s => (a, b) => {
    const [, n1] = las(a), [, n2] = las(b), N = mgn(n1, n2), K = kedja(uppg(a, b, s));
    if (n1 !== n2 && n1 > 1 && n2 > 1) K.ny(`Minsta gemensamma nämnaren för ${n1} och ${n2} är ${N}.`);
    return lika(K, a, b, s, N).klar();
  };

  /* Stavar i skala: en hel är lika lång på alla rader. fyllt: [från, till, klass, steg] i delar av N. */
  const stav = (y, hela, L, n, N, inuti, i) => {
    let ut = `<rect class="papper" x="5" y="${y}" width="${hela * L}" height="32"/>` + inuti.map(([fr, ti, k, j]) => `<rect class="${k}"${j >= 0 ? ` data-i="${j}"` : ''} x="${(5 + fr / N * L).toFixed(1)}" y="${y}" width="${((ti - fr) / N * L).toFixed(1)}" height="32"/>`).join('');
    const streck = (d, k, j) => { let p = ''; for (let q = 1; q < hela * d; q++) if (q % d) p += `M${(5 + q / d * L).toFixed(1)} ${y}v32`; return p ? `<path class="${k}"${j >= 0 ? ` data-i="${j}"` : ''} d="${p}"/>` : ''; };
    ut += (N !== n ? streck(N, 'fin', i) : '') + streck(n, 'grov', -1);
    for (let h = 0; h < hela; h++) ut += `<rect class="hel" x="${5 + h * L}" y="${y}" width="${L}" height="32"/>`;
    return ut;
  };
  const stavbild = (hojd, innehall, text) => `<svg class="stavar" viewBox="0 0 330 ${hojd}" role="img" aria-label="${text}">${innehall}</svg>`;
  const stavar = s => (a, b) => {
    const [t1, n1] = las(a), [t2, n2] = las(b), N = mgn(n1, n2), x = t1 * N / n1, y = t2 * N / n2, z = x + s * y, hela = Math.ceil(Math.max(x, y, z) / N);
    if (N > 24 || hela > 2) return { inte: 'Bilden passar när delarna är högst 24 och svaret är högst två hela.' };
    const L = 320 / hela, K = kedja(uppg(a, b, s)); K.ny(`Färglägg ${f(a)} på den översta staven och ${f(b)} på den ${s > 0 ? 'mellersta' : 'nedersta'}.`);
    let j = 0;
    if (n1 !== n2) { j = K.steg.length; K.ny(`Dela in stavarna i lika stora delar. ${N} delar per hel passar för båda.`).led(`${S(x, N)} ${TK[s]} ${S(y, N)}`).rad(); }
    const k = K.steg.length;
    K.ny(s > 0 ? `Lägg ihop de färglagda delarna: ${x} + ${y} = ${z}.` : `Skillnaden mellan stavarna är ${z} ${z === 1 ? 'del' : 'delar'}.`).led(B(z, N)).slut(z, N);
    let bild = stav(3, Math.ceil(x / N), L, n1, N, [[0, x, 'ar-a', 0]], j) + stav(47, Math.ceil(y / N), L, n2, N, [[0, y, 'ar-b', 0]], j);
    if (s > 0) bild += `<g data-i="${k}">${stav(91, Math.ceil(z / N), L, N, N, [[0, x, 'ar-a', -1], [x, z, 'ar-b', -1]], 0)}</g>`;
    else bild += `<rect class="skillnad" data-i="${k}" x="${(5 + y / N * L).toFixed(1)}" y="3" width="${(z / N * L).toFixed(1)}" height="32"/><path class="hjalp" data-i="${k}" d="M${(5 + y / N * L).toFixed(1)} 36V79M${(5 + x / N * L).toFixed(1)} 36V79"/>`;
    return K.klar(stavbild(s > 0 ? 126 : 82, bild, `Stavar som visar ${s > 0 ? 'summan' : 'skillnaden'}`));
  };

  /* Chokladkaka: rutorna i en kaka är n1 gånger n2, så att båda bråken blir hela rutor */
  const RU = 26;
  function kaka(kol, rad, x0, fyll) {
    let ut = `<rect class="papper" x="${x0}" y="3" width="${kol * RU}" height="${rad * RU}"/>` + fyll.map(([k, r, b, h, kl, i]) => `<rect class="${kl}"${i >= 0 ? ` data-i="${i}"` : ''} x="${x0 + k * RU}" y="${3 + r * RU}" width="${b * RU}" height="${h * RU}"/>`).join(''), p = '';
    for (let k = 1; k < kol; k++) p += `M${x0 + k * RU} 3v${rad * RU}`; for (let r = 1; r < rad; r++) p += `M${x0} ${3 + r * RU}h${kol * RU}`;
    return ut + `<path class="grov" d="${p}"/><rect class="hel" x="${x0}" y="3" width="${kol * RU}" height="${rad * RU}"/>`;
  }
  const kakbild = (b, h, inne, text) => `<svg class="kakor" style="--b:${b};--h:${h}" viewBox="0 0 ${b} ${h}" role="img" aria-label="${text}">${inne}</svg>`;
  const choklad = s => (a, b) => {
    const [t1, n1] = las(a), [t2, n2] = las(b), N = n1 * n2, x = t1 * n2, y = t2 * n1;
    if (t1 >= n1 || t2 >= n2 || n1 === n2 || n1 > 8 || n2 > 8) return { inte: 'Metoden passar när båda bråken är mindre än en hel och har olika små nämnare.' };
    const K = kedja(uppg(a, b, s));
    K.ny(`Rita två lika stora chokladkakor med ${n1} · ${n2} = ${N} rutor. Då går det att ta både ${delar(n1)} och ${delar(n2)}.`);
    K.ny(`${f(a)} är ${t1} av ${n1} kolumner, alltså ${x} rutor. ${f(b)} är ${t2} av ${n2} rader, alltså ${y} rutor.`).led(`${S(x, N)} ${TK[s]} ${S(y, N)}`).rad();
    K.ny(`${s > 0 ? 'Lägg ihop' : 'Räkna skillnaden mellan'} rutorna: ${x} ${TK[s]} ${y} = ${x + s * y}.`).led(B(x + s * y, N)).slut(x + s * y, N);
    const w = n1 * RU;
    return K.klar(kakbild(2 * w + 36, n2 * RU + 6, kaka(n1, n2, 3, [[0, 0, t1, n2, 'ar-a', 1]]) + kaka(n1, n2, w + 33, [[0, 0, n1, t2, 'ar-b', 1]]), `Två chokladkakor med ${N} rutor`));
  };
  const andlig = n => { const m = n; for (const p of [2, 5]) while (n % p === 0) n /= p; return n === 1 && 1000 % m === 0; };
  const decimal = s => (a, b) => {
    const [t1, n1] = las(a), [t2, n2] = las(b); if (!andlig(n1) || !andlig(n2)) return { inte: 'Metoden passar när båda bråken går att skriva som korta decimaltal, som halva, fjärdedelar, femtedelar och tiondelar.' };
    const x = t1 * 1000 / n1, y = t2 * 1000 / n2, z = x + s * y, p = v => D.f(v / 1000), g = [10, 100, 1000].find(g => z * g % 1000 === 0), K = kedja(uppg(a, b, s));
    K.ny(`Skriv bråken som decimaltal: ${[[a, x, n1], [b, y, n2]].filter(q => q[2] > 1).map(([v, d]) => `${f(v)} = ${p(d)}`).join(' och ') || 'talen är redan hela'}.`).led(`${p(x)} ${TK[s]} ${p(y)}`).rad().ny(`Räkna: ${p(x)} ${TK[s]} ${p(y)} = ${p(z)}.`).led(p(z));
    if (z % 1000) K.ny(`Vill du ha svaret som bråk är ${p(z)} samma sak som ${S(z * g / 1000, g)}.`).led(S(z * g / 1000, g)).slut(z * g / 1000, g);
    return K.klar();
  };
  function tillHel(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), N = mgn(n1, n2), x = t1 * N / n1, y = t2 * N / n2;
    if (x >= N || y >= N || x + y <= N) return { inte: 'Metoden passar när båda bråken är mindre än en hel men summan är större.' };
    // Fyll på det största bråket. Resten tas från det andra.
    const [st, li, ln] = x >= y ? [a, b, y] : [b, a, x], [ts, ns] = las(st), rest = ln - (N - ts * N / ns), g = sgd(rest, N), K = kedja(uppg(a, b, 1));
    K.ny(`${f(st)} är närmast en hel. Det fattas ${S(ns - ts, ns)}.`);
    K.ny(`Ta ${S(ns - ts, ns)} från ${f(li)}. Då är det ${S(rest / g, N / g)} kvar.`).led(`${f(st)} + ${S(ns - ts, ns)} + ${S(rest / g, N / g)}`).rad();
    K.ny('Fyll upp till en hel och lägg till resten.').led(`1 + ${S(rest / g, N / g)}`).led(blandad(N / g + rest / g, N / g));
    return K.klar();
  }
  function franHel(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), N = mgn(n1, n2);
    if (t1 <= n1 || t2 >= n2) return { inte: 'Metoden passar när det första talet är mer än en hel och det andra är mindre, som 2 − ' + S(3, 4) + '.' };
    const h = Math.ceil(t1 / n1) - 1, d1 = t1 - h * n1, K = kedja(uppg(a, b, -1)), z1 = d1 * N / n1, z2 = (n2 - t2) * N / n2;      // a = h + d1/n1, räkna från b upp till 1 och vidare
    K.ny(`Gå från ${f(b)} upp till en hel. Det är ${S(n2 - t2, n2)}.`).led(S(n2 - t2, n2) + '<span class="mer"> + …</span>');
    const kvar = h - 1 ? `${h - 1} + ${B(d1 / sgd(d1, n1), n1 / sgd(d1, n1))}` : B(d1 / sgd(d1, n1), n1 / sgd(d1, n1));
    K.ny(`Gå sedan från en hel upp till ${f(a)}. Det är ${kvar}.`).rad().led(`${S(n2 - t2, n2)} + ${kvar}`);
    const z = z1 + z2 + (h - 1) * N; K.ny(`Lägg ihop${N === n1 && N === n2 || n1 === 1 ? '' : ` med nämnaren ${N}`}.`).rad().led(B(z, N)).slut(z, N);
    return K.klar();
  }

  /* ---------- Multiplikation ---------- */
  const gg = (a, b) => `${f(a)} · ${f(b)}`;
  // Ett heltal skrivs alltid om till ett bråk med nämnaren 1, i ett eget led, innan något räknas
  function somBrak(K, a, b) {
    const h = [a, b].find(v => las(v)[1] === 1); if (h) K.ny(`Skriv ${h} som ett bråk med nämnaren 1: ${h} = ${S(h, 1)}.`).led(`${S(...las(a))} · ${S(...las(b))}`).rad();
    return K;
  }
  function rakt(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), K = somBrak(kedja(gg(a, b)), a, b);
    K.ny('Skriv allt på samma bråkstreck: täljare gånger täljare och nämnare gånger nämnare.').led(S(`${t1} · ${t2}`, `${n1} · ${n2}`)).rad();
    return K.ny('Multiplicera täljarna för sig och nämnarna för sig.').led(B(t1 * t2, n1 * n2)).slut(t1 * t2, n1 * n2).klar();
  }
  function forkortaForst(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), g = sgd(t1, n2), h = sgd(t2, n1);
    if (g === 1 && h === 1) return { inte: 'Metoden passar när en täljare och den andra nämnaren har en gemensam faktor.' };
    const K = somBrak(kedja(gg(a, b)), a, b), par = [[t1, n2, g, 1], [t2, n1, h, 2]].filter(q => q[2] > 1), t = t1 / g * t2 / h, n = n1 / h * n2 / g;
    // Varje par stryks med egen färg och riktning, och det som blir kvar står som en liten siffra ovanför
    const forsta = K.steg.length + 1, stryk = (v, d, p) => { const q = par.findIndex(x => x[3] === p); return q < 0 ? String(v) : `<span class="fk fk-${q + 1}"><b data-i="${forsta + q}">${v / d}</b><span>${v}<i data-i="${forsta + q}"></i></span></span>`; };
    K.ny('Skriv allt på samma bråkstreck, men räkna inte ut något än.').led(S(`${stryk(t1, g, 1)} · ${stryk(t2, h, 2)}`, `${stryk(n1, h, 2)} · ${stryk(n2, g, 1)}`)).rad();
    for (const [x, y, d] of par) K.ny(x === y ? `${x} finns både uppe och nere. Stryk dem, så blir båda 1.` : `${x} och ${y} kan delas med ${d}. Stryk dem: ${x} blir ${x / d} och ${y} blir ${y / d}.`);
    K.ny('Multiplicera talen som är kvar.').led(S(`${t1 / g} · ${t2 / h}`, `${n1 / h} · ${n2 / g}`)).led(B(t, n));
    return K.slut(t, n).klar();
  }
  // Visar varför man får förkorta korsvis: täljarna byter plats, och sedan delas bråket upp igen. 2/14 · 7/8 = 7/14 · 2/8
  function bytPlats(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), g = sgd(t1, n2), h = sgd(t2, n1);
    if (g === 1 && h === 1 || t1 === t2) return { inte: 'Metoden passar när en täljare och den andra nämnaren har en gemensam faktor.' };
    const K = somBrak(kedja(gg(a, b)), a, b), x = `<span class="fk-1">${t1}</span>`, y = `<span class="fk-2">${t2}</span>`;      // täljarna har var sin färg, så att bytet syns
    K.ny('Skriv allt på samma bråkstreck.').led(S(`${x} · ${y}`, `${n1} · ${n2}`)).rad();
    K.ny('Faktorerna i täljaren får byta plats. Produkten är densamma.').led(S(`${y} · ${x}`, `${n1} · ${n2}`));
    K.ny('Dela upp i två bråk igen. Nu står talen som går att förkorta över varandra.').led(`${S(y, n1)} · ${S(x, n2)}`).rad();
    K.ny(`Förkorta: ${[[t2, n1, h], [t1, n2, g]].filter(q => q[2] > 1).map(([t, n, d]) => `${S(t, n)} = ${S(t / d, n / d)}`).join(' och ')}.`).led(`${S(t2 / h, n1 / h)} · ${S(t1 / g, n2 / g)}`);
    const t = t1 / g * t2 / h, n = n1 / h * n2 / g;
    return K.ny('Multiplicera täljarna för sig och nämnarna för sig.').led(S(`${t2 / h} · ${t1 / g}`, `${n1 / h} · ${n2 / g}`)).rad().led(B(t, n)).slut(t, n).klar();
  }
  // 2/3 · 3/4 = 2 · 1/3 · 3/4: ta reda på en del först, och sedan hur mycket flera delar är
  function delAv(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b);
    if (n1 === 1 || n2 === 1 || t1 === 1) return { inte: `Metoden passar när båda talen är bråk och den första täljaren är större än 1, som ${S(2, 3)} · ${S(3, 4)}.` };
    const N = n1 * n2, g = sgd(t2, N), x = t2 / g, n = N / g, K = kedja(gg(a, b));
    K.ny(`${f(a)} är ${t1} stycken ${S(1, n1)}. Dela upp bråket.`).led(`${t1} · ${S(1, n1)} · ${f(b)}`).rad();
    K.ny(`Räkna först ut en del: ${S(1, n1)} av ${f(b)} är ${S(t2, N)}.`).led(`${t1} · ${S(t2, N)}`);
    if (g > 1) K.ny(`Förkorta med ${g}: ${S(t2, N)} = ${S(x, n)}.`).led(`${t1} · ${S(x, n)}`);
    return K.ny(`${t1} stycken ${S(x, n)} är ${S(t1 * x, n)}.`).rad().led(S(t1 * x, n)).slut(t1 * x, n).klar();
  }
  // En hel som delas i en andel, och sedan i en andel av andelen. Rektangeln är lika stor för alla tal.
  function andelAvAndel(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b);
    if (t1 >= n1 || t2 >= n2 || n1 > 10 || n2 > 12) return { inte: 'Bilden passar när båda bråken är mindre än en hel.' };
    const K = kedja(gg(a, b)), W = 192, H = 120, w = W / n2, h = H / n1, r = v => +v.toFixed(2);
    K.ny(`Börja med en hel. Dela den i ${n2} lika stora delar och ta ${t2}. Det är ${f(b)}.`);
    K.ny(`Ta ${f(a)} av det färglagda: dela på andra hållet i ${n1} lika stora delar och ta ${t1}.`);
    K.ny(`Andelen av andelen är ${t1} · ${t2} rutor. Hela har ${n1} · ${n2} rutor.`).led(S(`${t1} · ${t2}`, `${n1} · ${n2}`)).rad().led(S(t1 * t2, n1 * n2)).slut(t1 * t2, n1 * n2);
    const streck = (n, d) => Array.from({ length: n - 1 }, (_, i) => d(i + 1)).join('');
    const bild = `<rect class="papper" x="3" y="3" width="${W}" height="${H}"/><rect class="ar-a" data-i="0" x="3" y="3" width="${r(t2 * w)}" height="${H}"/><rect class="ar-ab" data-i="1" x="3" y="3" width="${r(t2 * w)}" height="${r(t1 * h)}"/>`
      + `<path class="grov" data-i="0" d="${streck(n2, i => `M${r(3 + i * w)} 3v${H}`)}"/><path class="grov" data-i="1" d="${streck(n1, i => `M3 ${r(3 + i * h)}h${W}`)}"/><rect class="hel" x="3" y="3" width="${W}" height="${H}"/><text x="${3 + W / 2}" y="${H + 21}">1 hel</text>`;
    return K.klar(kakbild(W + 6, H + 26, bild, `En hel där ${t1 * t2} av ${n1 * n2} rutor är andelen av andelen`));
  }
  const BYT = 'Faktorerna får byta plats. ';
  // Andel · helhet: 3/4 av 12
  function andelAvHelhet(a, b) {
    if (las(a)[1] > 1 && las(b)[1] > 1) return { inte: `Metoden passar när den ena faktorn är ett heltal, som ${S(3, 4)} · 20.` };
    const byt = las(a)[1] === 1, [t, n] = las(byt ? b : a), [h] = las(byt ? a : b), g = sgd(h, n), x = h / g, y = n / g, hela = Math.ceil(t / n), K = kedja(gg(a, b));
    K.ny(`${byt ? BYT : ''}Läs det som ${S(t, n)} av ${h}. Helheten är ${h}.`).led(`${S(t, n)} av ${h}`);
    K.ny(`${t > 1 ? 'Räkna först ut en del. ' : ''}Dela ${h} i ${n} lika stora delar: ${S(1, n)} av ${h} är ${B(x, y)}.`);
    if (t > 1) K.borja(`${S(1, n)} av ${h}`); else K.rad();
    // Delen har samma färg där den räknas ut och där den används, så att det syns hur raderna hör ihop
    const del = t > 1 ? `<span class="fk-2">${B(x, y)}</span>` : B(x, y);
    if (g > 1) K.led(S(h, n)); K.led(del);
    if (t > 1) K.ny(`${S(t, n)} är ${t} sådana delar: ${t} · ${B(x, y)} = ${B(t * x, y)}.`).borja(`${S(t, n)} av ${h}`).led(`${t} · ${del}`).led(B(t * x, y));
    K.slut(t * x, y);
    if (hela > 2 || n > 12) return K.klar();
    const L = 320 / hela, m = L / n;
    const bild = `<g transform="translate(0 22)">${stav(3, hela, L, n, n, [[0, t, 'ar-a', t > 1 ? 2 : 1]], 0)}</g>` + Array.from({ length: hela }, (_, i) => `<text x="${5 + (i + .5) * L}" y="17">${h}</text><path class="matt" d="M${8 + i * L} 12H${(5 + (i + .5) * L - 14)}M${5 + (i + .5) * L + 14} 12H${2 + (i + 1) * L}"/>`).join('')
      + (y === 1 ? `<g data-i="1" class="inuti${t > 1 ? ' ar-del' : ''}">${Array.from({ length: n * hela }, (_, i) => `<text x="${(5 + (i + .5) * m).toFixed(1)}" y="46">${x}</text>`).join('')}</g>` : '');
    return K.klar(stavbild(62, bild, `En helhet på ${h} delad i ${n} delar`));
  }
  // Antal · bråk: 5 · 1/7 är fem stycken sjundedelar
  function antalBrak(a, b) {
    if (las(a)[1] > 1 && las(b)[1] > 1) return { inte: `Metoden passar när den ena faktorn är ett heltal, som 3 · ${S(2, 7)}.` };
    const byt = las(a)[1] > 1, [k] = las(byt ? b : a), [t, n] = las(byt ? a : b), hela = Math.ceil(k * t / n), K = kedja(gg(a, b));
    if (k < 2 || k > 12) return { inte: 'Metoden passar när heltalet är litet.' };
    K.ny(`${byt ? BYT : ''}Läs det som ${k} stycken ${S(t, n)}.`); if (k < 6) K.led(Array(k).fill(S(t, n)).join(' + ')); K.rad();
    K.ny(t === 1 ? `Det är ${k} ${delar(n)}, alltså ${S(k, n)}.` : `Varje bråk är ${t} ${delar(n)}. Tillsammans blir det ${k} · ${t} = ${k * t} ${delar(n)}.`);
    if (t > 1) K.led(S(`${k} · ${t}`, n)); K.led(S(k * t, n)).slut(k * t, n);
    if (hela > 4 || n * hela > 40) return K.klar();
    // Varannan färg, så att det syns var ett bråk slutar och nästa börjar
    return K.klar(stavbild(40, stav(3, hela, 320 / hela, n, n, Array.from({ length: k }, (_, i) => [i * t, (i + 1) * t, i % 2 ? 'ar-b' : 'ar-a', 0]), 0), `${k} stycken bråk efter varandra`));
  }

  /* ---------- Division, alltid som stående bråk ---------- */
  function sammaDelar(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), N = mgn(n1, n2), x = t1 * N / n1, y = t2 * N / n2, K = kedja(brak(a, b));
    if (n1 !== n2) K.ny(`Skriv båda med samma nämnare, ${N}.`).led(S(S(x, N), S(y, N)));
    K.ny(`Delarna är lika stora. Fråga hur många gånger ${y} ryms i ${x}. Då räcker täljarna.`).rad().led(B(x, y));
    return K.slut(x, y).klar();
  }
  function ryms(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), k = t1 * n2 / (n1 * t2), hela = Math.ceil(t1 / n1);
    if (!Number.isInteger(k) || k < 2 || k > 12 || hela > 3) return { inte: 'Metoden passar när nämnaren ryms ett helt antal gånger i täljaren.' };
    const L = 320 / hela, w = t1 / n1 * L / k, K = kedja(brak(a, b)); K.ny(`Färglägg ${f(a)} och fråga: hur många gånger ryms ${f(b)}?`);
    K.ny(`Mät med ${f(b)} i taget.`).ny(`${f(b)} ryms ${k} gånger, så svaret är ${k}.`).led(String(k));
    const bitar = Array.from({ length: k }, (_, i) => `<path class="hopp2" d="M${(5 + i * w + 2).toFixed(1)} 40q${(w / 2 - 2).toFixed(1)} 16 ${(w - 4).toFixed(1)} 0"/><text x="${(5 + (i + .5) * w).toFixed(1)}" y="68">${i + 1}</text>`).join('');
    return K.klar(stavbild(74, stav(3, hela, L, n1, n1, [[0, t1, 'ar-a', 0]], 0) + `<g data-i="1">${bitar}</g>`, `${k} bitar`));
  }
  function namnareEtt(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), inv = S(n2, t2), K = kedja(brak(a, b)); if (t2 === n2) return { inte: 'Nämnaren är redan 1.' };
    K.ny(`Nämnaren blir 1 om den multipliceras med ${inv}. Förläng därför hela bråket med ${inv}.`).led(S(`${f(a)} · ${inv}`, `${f(b)} · ${inv}`));
    K.ny('Nu är nämnaren 1, så bara täljaren är kvar.').rad().led(S(`${f(a)} · ${inv}`, 1)).led(`${f(a)} · ${inv}`);
    return K.ny('Räkna ut multiplikationen.').rad().led(B(t1 * n2, n1 * t2)).slut(t1 * n2, n1 * t2).klar();
  }
  function invertera(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b), K = kedja(brak(a, b));
    if (n1 === 1 || n2 === 1) K.ny(`Skriv ${n1 === 1 ? t1 : t2} som ett bråk med nämnaren 1.`).led(S(S(t1, n1), S(t2, n2)));
    K.ny(`Vänd på nämnaren: ${S(t2, n2)} blir ${S(n2, t2)}. Multiplicera i stället för att dividera.`).led(`${S(t1, n1)} · ${S(n2, t2)}`);
    return K.ny('Multiplicera täljarna för sig och nämnarna för sig.').led(B(t1 * n2, n1 * t2)).rad().slut(t1 * n2, n1 * t2).klar();
  }
  function delaRakt(a, b) {
    const [t1, n1] = las(a), [t2, n2] = las(b); if (t1 % t2 || n1 % n2 || n1 === 1) return { inte: 'Metoden passar när täljarna går jämnt upp i varandra, och nämnarna också.' };
    const K = kedja(brak(a, b)), t = t1 / t2, n = n1 / n2;
    if (n2 === 1) return K.ny(`Du har ${t1} ${delar(n1)} som ska delas i ${t2} lika stora delar.`).ny(`Det blir ${t} i varje del. Nämnaren ändras inte.`).led(B(t, n)).slut(t, n).klar();
    K.ny(`Dela täljarna med varandra: ${S(t1, t2)} = ${t}.`).ny(`Dela nämnarna med varandra: ${S(n1, n2)} = ${n}.`).led(S(S(t1, t2), S(n1, n2)));
    return K.ny('Skriv svaret.').led(B(t, n)).slut(t, n).klar();
  }

  const M = (id, namn, ide, gor, mall = false) => ({ id, namn, ide, gor, mall });
  const LISTA = {
    add: [
      M('braadd-stavar', 'Stavar', 'Dela in stavarna i lika stora delar och lägg ihop.', stavar(1), true),
      M('braadd-namnare', 'Gemensam nämnare', 'Förläng så att delarna blir lika stora.', gemensam(1)),
      M('braadd-choklad', 'Chokladkakan', 'Rita en kaka där båda bråken blir hela rutor.', choklad(1), true),
      M('braadd-hel', 'Fyll upp till en hel', 'Flytta över så mycket som fattas till en hel.', tillHel),
      M('braadd-dec', 'Räkna med decimaltal', 'Skriv om bråken till decimaltal.', decimal(1))],
    sub: [
      M('brasub-stavar', 'Jämför stavar', 'Lägg stavarna under varandra och se skillnaden.', stavar(-1), true),
      M('brasub-namnare', 'Gemensam nämnare', 'Förläng så att delarna blir lika stora.', gemensam(-1)),
      M('brasub-choklad', 'Chokladkakan', 'Rita en kaka där båda bråken blir hela rutor.', choklad(-1), true),
      M('brasub-upp', 'Räkna uppåt', 'Gå från det mindre talet till en hel, och sedan resten.', franHel),
      M('brasub-dec', 'Räkna med decimaltal', 'Skriv om bråken till decimaltal.', decimal(-1))],
    mul: [
      M('bramul-andelar', 'Andel av en andel', 'Börja med en hel. Ta en andel, och sedan en andel av den.', andelAvAndel, true),
      M('bramul-andel', 'Andel av en helhet', 'Bråket är andelen och heltalet är helheten.', andelAvHelhet, true),
      M('bramul-antal', 'Ett antal bråk', 'Heltalet säger hur många bråk du har.', antalBrak, true),
      M('bramul-rakt', 'Täljare gånger täljare', 'Multiplicera täljarna för sig och nämnarna för sig.', rakt),
      M('bramul-forst', 'Förkorta först', 'Gör talen mindre innan du multiplicerar.', forkortaForst),
      M('bramul-byt', 'Byt plats och förkorta', 'Byt plats på täljarna och dela upp i två bråk igen.', bytPlats),
      M('bramul-delav', 'Tänk del av', 'Ta reda på en del först, och sedan flera.', delAv)],
    div: [
      M('bradiv-ryms', 'Hur många ryms?', 'Mät hur många gånger nämnaren får plats i täljaren.', ryms, true),
      M('bradiv-samma', 'Samma nämnare', 'Gör delarna lika stora och jämför täljarna.', sammaDelar),
      M('bradiv-rakt', 'Dela direkt', 'Dela täljarna för sig och nämnarna för sig.', delaRakt),
      M('bradiv-ett', 'Gör nämnaren till 1', 'Förläng hela bråket så att nämnaren försvinner.', namnareEtt),
      M('bradiv-invers', 'Vänd och multiplicera', 'Multiplicera med det inverterade talet.', invertera)]
  };
  const START = { add: ['2/3', '3/4'], sub: ['3/4', '1/3'], mul: ['3/4', '2/5'], div: ['3/4', '1/8'] };
  const FORSLAG = {
    add: [['3/4', '2/5'], ['1/2', '4/5'], ['3/4', '4/5'], ['1/2', '1/3'], ['1/4', '2/3'], ['1/2', '2/5'], ['2/3', '1/6'], ['3/4', '1/6'], ['1/3', '2/5'], ['2/3', '3/4'], ['3/4', '5/8']],
    sub: [['3/4', '1/3'], ['4/5', '1/2'], ['5/6', '1/4'], ['2/3', '1/2'], ['3/4', '2/5'], ['2/3', '1/4'], ['5/6', '1/2'], ['5/4', '1/2']],
    mul: [['3/4', '2/5'], ['2/3', '4/5'], ['1/2', '4/5'], ['3/8', '4/5'], ['5/6', '3/4'], ['1/3', '2/5'], ['2/3', '6/7'], ['1/2', '3/5'],
      ['3/4', '20'], ['2/3', '15'], ['2/5', '15'], ['3/8', '16'], ['5/6', '12'], ['1/4', '20'],
      ['3', '2/7'], ['4', '1/6'], ['3', '2/5'], ['4', '2/9'], ['2', '3/8'], ['4', '3/5'], ['2', '3/4']],
    div: [['3/4', '1/8'], ['2/3', '1/6'], ['4/5', '1/10'], ['3/4', '3/8'], ['2/3', '1/9'], ['1/2', '1/8'], ['4/5', '2/5'], ['5/6', '2/3']]
  };
  function fel(sort, a, b) {
    for (const [v, namn] of [[a, 'första'], [b, 'andra']]) {
      const [t, n] = las(v); if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1) return `Skriv det ${namn} talet med hela tal i täljaren och nämnaren.`;
      if (t > 99 || n > 20) return 'Täljaren kan vara högst 99 och nämnaren högst 20.';
    }
    const [t1, n1] = las(a), [t2, n2] = las(b);
    if (n1 === 1 && n2 === 1) return 'Minst ett av talen ska vara ett bråk.';
    return sort === 'sub' && t1 * n2 <= t2 * n1 ? 'Det första talet ska vara störst.' : '';
  }
  function slump(sort, nu) {
    const s = (x, y) => x + Math.floor(Math.random() * (y - x + 1)), text = (t, n) => { const g = sgd(t, n); return n / g === 1 ? String(t / g) : `${t / g}/${n / g}`; };
    const ett = (...ur) => { const n = ur[s(0, ur.length - 1)]; return text(s(1, n - 1), n); };
    if (sort === 'mul' && nu) {      // nya tal av samma form som de som visas
      const F = form(sort, nu);
      while (F !== 'bb') {      // alla tal ska vara olika, så att det går att följa vad som är vad
        const [t, n] = las(ett(2, 3, 4, 5, 6, 8)), del = s(2, 7), jamnt = Math.random() < .8, h = F === 'hb' ? s(2, 5) : jamnt ? n * del : s(2, 9);
        if (h > 48 || [t, n].includes(h) || F === 'bh' && [t, n].includes(h / n)) continue;
        return F === 'bh' ? [`${t}/${n}`, String(h)] : [String(h), `${t}/${n}`];
      }
    }
    for (;;) {
      let a = ett(2, 3, 4, 5, 6, 8), b = ett(2, 3, 4, 5, 6, 8);
      if (sort === 'div') { const [t, n] = las(b), v = Math.random(); if (v < .5) { const k = s(2, 8), g = [2, 3, 4, 5, 6, 8, 10, 12][s(0, 7)]; b = text(1, g); a = text(k, g); if (k > 2 * g) continue; } else if (v < .7) b = String(s(2, 4)); }
      if (sort === 'sub' && Math.random() < .25) { const [t, n] = las(a); a = text(t + n, n); }
      const [t1, n1] = las(a), [t2, n2] = las(b); if (mgn(n1, n2) > 40 || a === b || sort === 'mul' && new Set([t1, n1, t2, n2]).size < 4 || fel(sort, a, b)) continue;
      return [a, b];
    }
  }
  /* Multiplikation läses på tre sätt beroende på vilka tal det är. b är bråk och h är heltal. */
  const form = (sort, [a, b]) => sort === 'mul' ? (las(a)[1] > 1 ? 'b' : 'h') + (las(b)[1] > 1 ? 'b' : 'h') : '';
  const FORMER = { mul: [['bb', 'Bråk · bråk', ['3/4', '2/5']], ['bh', 'Bråk · heltal', ['3/4', '20']], ['hb', 'Heltal · bråk', ['3', '2/7']]] };
  const tolkning = (sort, [a, b]) => ({ bb: `Andel av en andel: ${f(a)} av ${f(b)} av en hel.`, bh: `Andel av en helhet: ${f(a)} av ${f(b)}.`, hb: `Ett antal bråk: ${f(a)} stycken ${f(b)}.` })[form(sort, [a, b])] || '';
  // Tolkningen som hör till talens form står först
  const alla = (sort, a, b) => { const l = LISTA[sort].map(m => ({ ...m, ...m.gor(a, b) })), F = form(sort, [a, b]); return F === 'hb' ? l.sort((x, y) => (y.id === 'bramul-antal') - (x.id === 'bramul-antal')) : l; };
  return { alla, fel, slump, START, FAVORITER: [], FORSLAG, LISTA, brak, f, form, FORMER, tolkning };
})();
if (typeof module !== 'undefined') module.exports = Brakmetoder;
