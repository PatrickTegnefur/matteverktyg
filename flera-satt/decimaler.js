/* Flera sätt att räkna med decimaltal. Samma form som metoder.js: varje metod ger steg och bild, men vet inget om sidan.
   Talen är vanliga tal, men allt räknas med heltal (siffrorna och antalet decimaler), så att 0,1 · 3 blir 0,3 och inte 0,30000000000000004. */
const Decimaler = (() => {
  const Hel = typeof Metoder !== 'undefined' ? Metoder : require('../uppstallningar/metoder.js');
  // 2,45 blir { n: 245, d: 2 }
  const bit = x => { const [h, d = ''] = String(x).split('.'); return { n: +(h + d), d: d.length }; };
  const tal = (n, d) => n / 10 ** d;
  const ganger = (x, y) => { const X = bit(x), Y = bit(y); return tal(X.n * Y.n, X.d + Y.d); };
  // Exakt kvot med högst tre decimaler, annars null
  function dela(x, y) {
    const X = bit(x), Y = bit(y), under = Y.n * 10 ** X.d;
    for (let k = 0; k < 4; k++) { const over = X.n * 10 ** (Y.d + k); if (over % under === 0) return tal(over / under, k); }
    return null;
  }
  const plusa = l => Math.round(l.reduce((x, y) => x + y, 0) * 1e6) / 1e6;
  const f = x => { const [h, d] = String(x).split('.'); return h.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (d ? ',' + d : ''); };
  const brak = (a, b) => `<span class="pt-brak"><span>${f(a)}</span><span>${f(b)}</span></span>`;
  const plus = l => l.map(f).join(' + ');
  // 2,45 blir [2, 0.4, 0.05]. Nollor hoppas över.
  function delar(x) { const { n, d } = bit(x), s = [...String(n)]; return s.map((t, i) => { const p = s.length - 1 - i - d; return p < 0 ? tal(+t, -p) : t * 10 ** p; }).filter(Boolean); }
  const ORD = ['ental', 'tiondelar', 'hundradelar', 'tusendelar'];

  const rad = (i, html, klass = '') => `<div class="mrad ${klass}"${i >= 0 ? ` data-i="${i}"` : ''}>${html}</div>`;
  const uttryck = (a, b, i, svar) => `<div class="uttryck">${f(a)} · ${f(b)}${i >= 0 ? `<span data-i="${i}"> = ${f(svar)}</span>` : ''}</div>`;
  const kedja = (led, not) => `<div class="omskriv ar-rader">${led.map((l, i) => `<span${i ? ` data-i="${i - 1}"` : ''}>${i ? '= ' : ''}${l}</span>${i === led.length - 2 && not ? `<small class="omskriv__not" data-i="${i - 1}">${not}</small>` : ''}`).join('')}</div>`;
  // Lägger k steg före stegen i en bild som redan är klar
  const senare = (html, k) => html.replace(/data-(i|ring|s)="(\d+)"/g, (_, s, n) => `data-${s}="${+n + k}"`);

  /* ---------- Multiplikation ---------- */
  function heltal(a, b) {
    const A = bit(a), B = bit(b), N = A.n * B.n, F = 10 ** A.d, G = 10 ** B.d, T = F * G, S = f(ganger(a, b)), storre = (x, X, k) => `${f(X.n)} är ${f(k)} gånger större än ${f(x)}`;
    const skillnad = [...(A.d ? [storre(a, A, F)] : []), ...(B.d ? [storre(b, B, G)] : [])].join(' och ');
    const pil = k => k > 1 ? `· ${f(k)}` : 'samma';
    return { steg: [`Räkna utan decimaltecken: ${f(A.n)} · ${f(B.n)} = ${f(N)}.${A.n > 9 && B.n > 9 ? ' Välj det sätt du tycker är enklast.' : ''}`, `${skillnad}.`, `Svaret blev alltså ${F > 1 && G > 1 ? `${f(F)} · ${f(G)} = ${f(T)}` : f(T)} gånger för stort.`, `Gör svaret ${f(T)} gånger mindre: ${f(N)} blir ${S}.`],
      html: `<div class="skala"><b>${f(a)}</b><b>·</b><b>${f(b)}</b><b>=</b><b class="svar" data-i="3">${S}</b><i data-i="1">${pil(F)}<br>↓</i><span></span><i data-i="1">${pil(G)}<br>↓</i><span></span><i data-i="2">↑<br>${f(T)} gånger mindre</i><span data-i="0">${f(A.n)}</span><span data-i="0">·</span><span data-i="0">${f(B.n)}</span><span data-i="0">=</span><span data-i="0">${f(N)}</span></div>` };
  }
  const avrunda = x => { const { n, d } = bit(x), p = 10 ** (String(n).length - 1); return tal(Math.round(n / p) * p, d); };      // en värdesiffra
  function overslag(a, b) {
    const x = avrunda(a), y = avrunda(b), A = bit(a), B = bit(b), N = A.n * B.n, D = A.d + B.d, S = ganger(a, b);
    if (x === a && y === b) return { inte: 'Talen är redan så enkla att de inte går att avrunda. Räkna direkt i stället.' };
    const val = [D + 1, D, D - 1].map(d => tal(N, d)), e = ganger(x, y);
    return { steg: [`Avrunda: ${f(a)} · ${f(b)} är ungefär ${f(x)} · ${f(y)} = ${f(e)}.`, `Räkna utan decimaltecken: ${f(A.n)} · ${f(B.n)} = ${f(N)}.`, `Var ska decimaltecknet stå? Välj mellan ${f(val[0])}, ${f(val[1])} och ${f(val[2])}.`, `${f(S)} ligger närmast ${f(e)}, så svaret är ${f(S)}.`],
      html: `${uttryck(a, b, 3, S)}<div class="rader">${rad(0, `<small>Ungefär</small><span>${f(x)} · ${f(y)}</span><b>= ${f(e)}</b>`, 'ar-tre')}${rad(1, `<small>Siffrorna</small><span>${f(A.n)} · ${f(B.n)}</span><b>= ${f(N)}</b>`, 'ar-tre')}</div><div class="valj" data-i="2">${val.map((v, i) => `<span>${f(v)}${i === 1 ? '<i data-i="3"></i>' : ''}</span>`).join('')}</div>` };
  }
  /* Den ena faktorn blir större och den andra lika många gånger mindre: 0,4 · 60 = 4 · 6 och 2,5 · 1,6 = 5 · 0,8 */
  function forlang(a, b) {
    const S = ganger(a, b), nollor = n => { let k = 0; while (n % 10 === 0) { n /= 10; k++; } return k; };
    const ut = (l, vand) => l.map(([x, y]) => vand ? [y, x] : [x, y]);
    for (const vand of [false, true]) {
      const [x, y] = vand ? [b, a] : [a, b], X = bit(x), k = Math.min(X.d, bit(y).d ? 0 : nollor(y));
      if (!k) continue;
      const F = 10 ** k, l = ut([[x, y], [ganger(x, F), y / F]], vand);
      return { steg: [`Multiplicera ${f(x)} med ${F} och dela ${f(y)} med ${F}. ${l[1].map(f).join(' · ')} har samma svar.`, `Nu är det lättare: ${l[1].map(f).join(' · ')} = ${f(S)}.`], html: kedja([...l.map(t => t.map(f).join(' · ')), `<b>${f(S)}</b>`], 'Samma svar, lättare tal') };
    }
    const kan = [[a, b, false], [b, a, true]].map(([x, y, vand]) => {
      const l = [[x, y]]; const femma = () => bit(x).n % 10 === 5 && bit(y).n % 2 === 0, kort = () => bit(y).n > 9 && bit(y).n < 20 && bit(y).n % 2 === 0;
      while ((femma() || l.length === 1 && kort()) && l.length < 4) { x = ganger(x, 2); y = ganger(y, .5); l.push([x, y]); }
      return { l, vand, siffror: String(bit(x).n).length + String(bit(y).n).length };
    }).filter(k => k.l.length > 1).sort((p, q) => p.siffror - q.siffror || p.l.length - q.l.length)[0];
    if (!kan) return { inte: 'Metoden passar när en faktor slutar på 5 och den andra är jämn, som 2,5 · 1,6, eller när en faktor slutar på noll, som 0,4 · 60.' };
    const { l, vand } = kan, visa = ut(l, vand).map(t => t.map(f).join(' · '));
    return { steg: [...l.slice(1).map((_, i) => `Dubbla ${f(l[i][0])} och halvera ${f(l[i][1])}. ${visa[i + 1]} har samma svar.`), `Nu är det lättare: ${visa[l.length - 1]} = ${f(S)}.`], html: kedja([...visa, `<b>${f(S)}</b>`], 'Samma svar, lättare tal') };
  }
  /* Som trädet för heltal: 2,3 · 1,4 = 2,3 · 1 + 2,3 · 0,4, och bara 2,3 · 0,4 delas vidare */
  function trad(a, b) {
    const flera = x => delar(x).length > 1, S = ganger(a, b);
    if (!flera(a) && !flera(b)) return { inte: 'Talen har bara en siffra som inte är noll, så det finns inget att dela upp.' };
    // y delas först: helst det tal som börjar på en etta, annars det med minst siffror
    const etta = x => String(bit(x).n)[0] === '1', y = !flera(a) ? b : !flera(b) ? a : [b, a].sort((p, q) => etta(q) - etta(p) || bit(p).n - bit(q).n)[0], delaB = y === b, x = delaB ? a : b;
    const ut = (hel, del) => delaB ? `${f(hel)} · ${f(del)}` : `${f(del)} · ${f(hel)}`, [p, vidare] = [y, x].map((t, _, l) => {
      // Blir det för många grenar räcker det med heltalet för sig och decimalerna för sig
      const alla = l.map(delar), n = alla[0].length - 1 + alla[1].length, hel = Math.floor(t), d = bit(t);
      return n > 3 && hel && hel !== t ? [hel, tal(d.n - hel * 10 ** d.d, d.d)] : delar(t);
    }).map((l, i) => i && !flera(x) ? null : l), sist = p.length - 1;
    const lang = Math.max(...p.map(d => (ut(x, d) + f(ganger(x, d))).length + 3), ...(vidare || []).map(d => (ut(d, p[sist]) + f(ganger(d, p[sist]))).length + 3));
    const LB = Math.max(118, lang * 9.6), V = 66, B = (sist + (vidare ? vidare.length : 1)) * LB, steg = [`Dela upp ${f(y)}: ${plus(p)} = ${f(y)}.`];
    const nod = (cx, cy, s, v, i, k) => `<g data-i="${i}"><text x="${cx}" y="${cy}">${s}<tspan class="svar" data-i="${k}"> = ${f(v)}</tspan></text></g>`, gren = (x1, y1, x2, y2, i) => `<path class="l" data-i="${i}" d="M${x1} ${y1 + 9}L${x2} ${y2 - 20}"/>`;
    const mitt = i => i < sist || !vidare ? (i + .5) * LB : (sist + vidare.length / 2) * LB, rot = (mitt(0) + mitt(sist)) / 2;
    let bild = `<text class="stor" x="${rot}" y="22">${f(a)} · ${f(b)}</text>`;
    p.forEach((d, i) => {
      const c = mitt(i), y1 = 22 + V, P = ganger(x, d); bild += gren(rot, 22, c, y1, 0);
      if (i === sist && vidare) {
        const forst = steg.length; steg.push(`${ut(x, d)} går att dela upp en gång till: ${plus(vidare)} = ${f(x)}.`);
        vidare.forEach((e, j) => { const c2 = (sist + j + .5) * LB; bild += gren(c, y1, c2, y1 + V, forst) + nod(c2, y1 + V, ut(e, d), ganger(e, d), forst, steg.length); steg.push(`${ut(e, d)} = ${f(ganger(e, d))}.`); });
        bild += nod(c, y1, ut(x, d), P, 0, steg.length); steg.push(`Lägg ihop: ${plus(vidare.map(e => ganger(e, d)))} = ${f(P)}.`);
      } else { bild += nod(c, y1, ut(x, d), P, 0, steg.length); steg.push(`${ut(x, d)} = ${f(P)}.`); }
    });
    const s = plus(p.map(d => ganger(x, d))); steg.push(`Lägg ihop: ${s} = ${f(S)}.`);
    return { steg, html: `<svg class="trad" style="--b:${B}" viewBox="0 0 ${B} ${vidare ? 2 * V + 34 : V + 34}" role="img" aria-label="${f(a)} gånger ${f(b)} uppdelat som ett träd">${bild}</svg>` + rad(steg.length - 1, `${s} = <b>${f(S)}</b>`, 'ar-mitt') };
  }
  const DELAR = { .5: [1, 2, 'hälften'], .25: [1, 4, 'en fjärdedel'], .75: [3, 4, 'tre fjärdedelar'], .2: [1, 5, 'en femtedel'], .1: [1, 10, 'en tiondel'] };
  function delAv(a, b) {
    const k = [[a, b], [b, a]].filter(([x, y]) => DELAR[x] && dela(y, DELAR[x][1]) !== null).sort(([, p], [, q]) => bit(p).d - bit(q).d)[0], S = ganger(a, b);
    if (!k) return { inte: 'Metoden passar när en faktor är ett känt bråk, som 0,5 eller 0,25.' };
    const [x, y] = k, [t, n, namn] = DELAR[x], del = dela(y, n), B = 320, b1 = B / n;
    const steg = [`${f(x)} är samma sak som ${brak(t, n)}. Du ska alltså räkna ut ${namn} av ${f(y)}.`, `Dela ${f(y)} i ${n} lika delar: ${brak(y, n)} = ${f(del)}.`];
    if (t > 1) steg.push(`Ta ${t} av delarna: ${t} · ${f(del)} = ${f(S)}.`); else steg[1] += ` Svaret är ${f(S)}.`;
    const rutor = Array.from({ length: n }, (_, i) => `<rect class="${i < t ? 'stapel' : 'tom'}" x="${10 + i * b1}" y="40" width="${b1}" height="44"/>${n < 10 || !i ? `<text class="${i < t ? 'i' : ''}" data-i="1" x="${10 + (i + .5) * b1}" y="67"${n > 5 ? ' style="font-size:11px"' : ''}>${f(del)}</text>` : ''}`).join('');
    return { steg, html: uttryck(a, b, steg.length - 1, S) + `<svg class="tallinje" viewBox="0 0 340 92" role="img" aria-label="${f(y)} delat i ${n} lika delar"><path class="l" d="M10 34V24H330V34"/><text x="170" y="17">${f(y)}</text><g data-i="0">${rutor}</g></svg>` };
  }
  function somBrak(a, b) {
    const A = bit(a), B = bit(b), del = X => X.d ? brak(X.n, 10 ** X.d) : f(X.n), N = A.n * B.n, T = 10 ** (A.d + B.d), S = f(ganger(a, b));
    return { steg: [`Skriv ${A.d && B.d ? 'decimaltalen' : 'decimaltalet'} som bråk: ${[...(A.d ? [`${f(a)} = ${del(A)}`] : []), ...(B.d ? [`${f(b)} = ${del(B)}`] : [])].join(' och ')}.`, A.d && B.d ? `Multiplicera täljarna: ${f(A.n)} · ${f(B.n)} = ${f(N)}. Multiplicera nämnarna: ${f(10 ** A.d)} · ${f(10 ** B.d)} = ${f(T)}.` : `Multiplicera täljaren med heltalet: ${f(A.n)} · ${f(B.n)} = ${f(N)}.`, `${brak(N, T)} = ${S}.`],
      html: `<div class="omskriv ar-rader"><span>${f(a)} · ${f(b)}</span><span data-i="0">= ${del(A)} · ${del(B)}</span><span data-i="1">= ${brak(N, T)}</span><span data-i="2">= <b>${S}</b></span></div>` };
  }
  function rutnat(a, b) {
    const k = delar(a), r = delar(b), p = r.flatMap(y => k.map(x => ganger(x, y))), S = f(ganger(a, b));
    return { steg: [...r.flatMap(y => k.map(x => `${f(x)} · ${f(y)} = ${f(ganger(x, y))}.`)), p.length > 1 ? `Lägg ihop allt: ${plus(p)} = ${S}.` : `Svaret är ${S}.`],
      html: uttryck(a, b) + `<div class="rutnat" style="grid-template-columns:auto repeat(${k.length}, minmax(0, 1fr))"><span>·</span>${k.map(x => `<span>${f(x)}</span>`).join('')}${r.map((y, i) => `<span>${f(y)}</span>${k.map((x, j) => `<b><i data-i="${i * k.length + j}">${f(ganger(x, y))}</i></b>`).join('')}`).join('')}</div>` + rad(p.length, `Summa = <b>${S}</b>`, 'ar-mitt') };
  }
  const heltalsbild = (sort, id, a, b) => Hel.LISTA[sort].find(m => m.id === id).gor(a, b);
  function uppstalld(a, b) {
    const [p, q] = [bit(a).n, bit(b).n].sort((x, y) => y - x), D = bit(a).d + bit(b).d, S = f(ganger(a, b)), siffror = String(p * q).padStart(D + 1, '0'), alltihop = f(siffror.slice(0, -D) + '.' + siffror.slice(-D));
    if (p < 10 || q < 2) return { inte: `${f(bit(a).n)} · ${f(bit(b).n)} går att räkna i huvudet, så här behövs ingen uppställning.` };
    if (p > 999 || q > 99) return { inte: 'Talen har för många siffror för att uppställningen ska få plats här.' };
    const r = heltalsbild('mul', 'mul-upp', p, q), n = r.steg.length + 1;
    return { steg: [`Skriv talen utan decimaltecken: ${f(p)} · ${f(q)}.`, ...r.steg, `Faktorerna har ${D === 1 ? '1 decimal' : `${D} decimaler tillsammans`}. ${D === 1 ? 'Den' : 'De'} ska finnas i svaret: ${alltihop === S ? S : `${alltihop}, alltså ${S}`}.`], html: uttryck(a, b, n, ganger(a, b)) + senare(r.html, 1) };
  }

  /* ---------- Division ---------- */
  const HELTAL = 'Nämnaren är redan ett heltal, så här är en annan metod enklare.';
  function forlangBrak(a, b) {
    const B = bit(b); if (!B.d) return { inte: HELTAL };
    const F = 10 ** B.d, x = ganger(a, F), S = f(dela(a, b));
    return { steg: [`Multiplicera täljaren och nämnaren med ${F}. Då är värdet detsamma.`, `Nu är nämnaren ett heltal: ${brak(x, B.n)} = ${S}.`], html: `<div class="omskriv"><span>${brak(a, b)}</span><span data-i="0">= ${brak(x, B.n)}</span><span data-i="1">= <b>${S}</b></span></div>` };
  }
  function ryms(a, b) {
    const n = b < 1 ? dela(1, b) : null, S = f(dela(a, b));
    if (!n || n % 1 || n > 20) return { inte: 'Metoden passar när nämnaren går jämnt upp i 1, som 0,5 eller 0,25.' };
    // En ruta per hel. Blir det för många visas bara en hel.
    const W = Math.ceil(a), alla = W <= 6 && W * n <= 40, antal = alla ? W : 1, per = Math.min(antal, 3), G = 12, bredd = (320 - G * (per - 1)) / per, H = 40;
    const hel = Array.from({ length: antal }, (_, w) => {
      const x = 10 + w % per * (bredd + G), y = 6 + Math.floor(w / per) * (H + 26), fyllt = alla ? Math.round(Math.min(1, a - w) * n * 1000) / 1000 : n;
      return `<g${w ? ' data-i="1"' : ''}><g data-i="${w ? 1 : 0}">${Array.from({ length: n }, (_, i) => `<rect class="${i < fyllt ? 'stapel' : 'tom'}" x="${x + i * bredd / n}" y="${y}" width="${bredd / n}" height="${H}"/>`).join('')}</g><rect class="ram" x="${x}" y="${y}" width="${bredd}" height="${H}"/><text x="${x + bredd / 2}" y="${y + H + 17}">${alla && a - w < 1 ? f(Math.round((a - w) * 1000) / 1000) : 1}</text></g>`;
    }).join('');
    return { steg: [`Hur många gånger ryms ${f(b)} i 1? Det går ${n} gånger, för ${n} · ${f(b)} = 1.`, `Då ryms ${f(b)} så här många gånger i ${f(a)}: ${f(a)} · ${n} = ${S}.`],
      html: `<div class="mrad ar-mitt ar-uppgift">${brak(a, b)}<span data-i="1">= <b>${S}</b></span></div><svg class="tallinje" viewBox="0 0 340 ${Math.ceil(antal / per) * (H + 26) + 4}" role="img" aria-label="Så många gånger ryms ${f(b)}">${hel}</svg>` };
  }
  function delaUpp(a, b) {
    const q = delar(dela(a, b)), t = q.map(x => ganger(x, b)), S = f(dela(a, b)), i = q.length;
    if (i < 2) return { inte: `Här går det att se svaret direkt: ${f(b)} · ${S} = ${f(a)}.` };
    return { steg: [`Dela upp täljaren i tal som är lätta att dela med ${f(b)}: ${plus(t)} = ${f(a)}.`, ...t.map((x, j) => `${brak(x, b)} = ${f(q[j])}, för ${f(q[j])} · ${f(b)} = ${f(x)}.`), `Lägg ihop: ${plus(q)} = ${S}.`],
      html: `<div class="uppdelad"><div class="mrad ar-mitt">${brak(a, b)}</div><div class="delarna">${t.map((x, j) => `${j ? '<span data-i="0">+</span>' : ''}<div><span data-i="0">${brak(x, b)}</span><b data-i="${j + 1}">${f(q[j])}</b></div>`).join('')}</div>${rad(i + 1, `= <b>${S}</b>`, 'ar-mitt')}</div>` };
  }
  function enhet(a, b) {
    const A = bit(a), B = bit(b); if (!B.d) return { inte: HELTAL };
    const d = Math.max(A.d, B.d), x = A.n * 10 ** (d - A.d), y = B.n * 10 ** (d - B.d), S = f(dela(a, b)), namn = n => n === 1 ? ORD[d].slice(0, -2) : ORD[d];
    return { steg: [`Skriv båda talen i ${ORD[d]}: ${f(a)} är ${f(x)} ${namn(x)} och ${f(b)} är ${f(y)} ${namn(y)}.`, `Hur många gånger ryms ${f(y)} ${namn(y)} i ${f(x)} ${namn(x)}?`, `Lika många gånger som ${f(y)} ryms i ${f(x)}: ${brak(x, y)} = ${S}.`],
      html: `<div class="mrad ar-mitt ar-uppgift">${brak(a, b)}<span data-i="2">= <b>${S}</b></span></div><div class="rader">${rad(0, `<span>${f(a)}</span><b>${f(x)} ${namn(x)}</b>`, 'ar-tva')}${rad(0, `<span>${f(b)}</span><b>${f(y)} ${namn(y)}</b>`, 'ar-tva')}${rad(2, `<span>${brak(x, y)}</span><b>= ${S}</b>`, 'ar-tva ar-summa')}</div>` };
  }
  function dubbla(a, b) {
    if (bit(b).n % 10 !== 5) return { inte: 'Metoden passar när nämnaren slutar på 5, som 0,5 eller 2,5.' };
    const l = [[a, b]], S = f(dela(a, b)); while (bit(l[l.length - 1][1]).n % 10 === 5 && l.length < 4) l.push(l[l.length - 1].map(x => ganger(x, 2)));
    return { steg: [...l.slice(1).map((t, i) => `Dubbla både täljaren och nämnaren${i ? ' en gång till' : ''}. Då är värdet detsamma.`), `Nu är det lättare: ${brak(...l[l.length - 1])} = ${S}.`],
      html: `<div class="omskriv">${l.map((t, i) => `<span${i ? ` data-i="${i - 1}"` : ''}>${i ? '= ' : ''}${brak(...t)}</span>`).join('')}<span data-i="${l.length - 1}">= <b>${S}</b></span></div>` };
  }
  function kort(a, b) {
    const B = bit(b), F = 10 ** B.d, x = ganger(a, F), y = B.n, X = bit(x), S = f(dela(a, b)); let n = X.n, d = X.d;
    if (y < 2 || y > 9) return { inte: 'Kort division passar bäst när nämnaren har en siffra och inte är 1.' };
    while (n % y || n < 10) { n *= 10; d++; }
    if (n > 9999) return { inte: 'Talen har för många siffror för att divisionen ska få plats här.' };
    const fore = [], efter = [], T = 10 ** d;
    if (F > 1) fore.push(`Multiplicera täljaren och nämnaren med ${F}, så att nämnaren blir ett heltal: ${brak(x, y)}.`);
    if (d) { fore.push(`Räkna utan decimaltecken: ${brak(n, y)}. Täljaren är då ${f(T)} gånger för stor.`); efter.push(`Svaret ska också vara ${f(T)} gånger mindre: ${S}.`); }
    const r = heltalsbild('div', 'div-kort', n, y); if (!efter.length) r.steg[r.steg.length - 1] += ` Svaret är ${S}.`;
    const i = fore.length + r.steg.length - (efter.length ? 0 : 1);
    return { steg: [...fore, ...r.steg, ...efter], html: `<div class="mrad ar-mitt ar-uppgift">${brak(a, b)}<span data-i="${i}">= <b>${S}</b></span></div>` + senare(r.html, fore.length) };
  }

  const M = (id, namn, ide, passar, tal, gor, mall = false) => ({ id, namn, ide, passar, tal, gor, mall });
  const LISTA = {
    mul: [
      M('decmul-heltal', 'Heltal först', 'Räkna utan decimaltecken och gör sedan svaret lika många gånger mindre.', 'När siffrorna är små, som i 0,4 · 0,6.', [.4, .6], heltal),
      M('decmul-forlang', 'Förläng och förkorta', 'Gör den ena faktorn större och den andra lika många gånger mindre. Svaret blir detsamma.', 'När en faktor slutar på 5 eller 0.', [2.5, 1.6], forlang),
      M('decmul-overslag', 'Överslag och siffror', 'Ett överslag visar var decimaltecknet ska stå.', 'När du vill veta att svaret är rimligt.', [4.8, 2.1], overslag),
      M('decmul-trad', 'Dela upp', 'Dela upp en faktor i heltal och decimaler.', 'När du räknar i huvudet. 2,3 blir 2 och 0,3.', [2.3, 4], trad),
      M('decmul-del', 'Tänk del av', 'Byt decimaltalet mot ett bråk du känner igen.', 'När en faktor är 0,5 eller 0,25.', [.25, 12], delAv),
      M('decmul-brak', 'Skriv som bråk', 'Tiondelar och hundradelar visar varför svaret får sina decimaler.', 'När du vill förstå var decimaltecknet hamnar.', [.3, .7], somBrak),
      M('decmul-rutnat', 'Rutnät', 'Dela upp talen, multiplicera ruta för ruta och lägg ihop.', 'När båda talen har flera siffror.', [2.4, 1.3], rutnat, true),
      M('decmul-upp', 'Uppställning', 'Ställ upp utan decimaltecken och sätt ut det sist.', 'När talen har många siffror och inget annat sätt är enklare.', [4.67, 4.3], uppstalld, true)],
    div: [
      M('decdiv-forlang', 'Förläng till heltal', 'Gör täljaren och nämnaren lika många gånger större, tills nämnaren är ett heltal.', 'När nämnaren är ett decimaltal.', [3.6, .4], forlangBrak),
      M('decdiv-ryms', 'Hur många ryms?', 'Se efter hur många gånger nämnaren ryms i 1 och sedan i täljaren.', 'När nämnaren är 0,5 eller 0,25.', [3, .25], ryms),
      M('decdiv-delaupp', 'Dela upp täljaren', 'Bryt ut delar ur täljaren som är lätta att dela.', 'När du känner igen tal i nämnarens multiplikationstabell.', [9.6, 4], delaUpp),
      M('decdiv-enhet', 'Samma enhet', 'Skriv båda talen i tiondelar eller hundradelar.', 'När båda talen är decimaltal.', [4.8, .6], enhet),
      M('decdiv-dubbla', 'Dubbla båda', 'Dubbla täljaren och nämnaren tills nämnaren är enkel.', 'När nämnaren slutar på 5.', [7, 2.5], dubbla),
      M('decdiv-kort', 'Kort division', 'Räkna utan decimaltecken och sätt ut det sist.', 'När täljaren har många siffror.', [74.4, 6], kort, true)]
  };
  const START = { mul: [2.4, 1.5], div: [6, .5] };
  /* Genomtänkta tal till metodbladen */
  const FORSLAG = {
    mul: [[2.4, 1.5], [3.5, 1.2], [1.6, 2.5], [4.5, 1.2], [1.5, 1.8], [2.5, 3.2], [2.3, 1.4], [3.5, 1.6], [.4, .6], [.3, .8], [.25, 12], [.5, 3.8], [.4, 60], [.75, 16], [.2, 4.5]],
    div: [[6, .5], [4.8, .4], [3.6, .3], [7.5, .5], [9.6, .8], [3, .25], [8.4, .7], [9.6, 4], [7.2, 6], [4.5, 1.5], [6.5, .5], [2.4, .2], [5.2, .4], [36, 1.5]]
  };
  function fel(sort, a, b) {
    for (const [x, namn] of [[a, 'första'], [b, 'andra']]) {
      if (!Number.isFinite(x) || x < .01 || x > 1000) return `Det ${namn} talet ska vara mellan 0,01 och ${f(1000)}.`;
      if (bit(x).d > 2) return 'Använd högst två decimaler.';
    }
    if (!bit(a).d && !bit(b).d) return 'Skriv minst ett decimaltal, eller välj Heltal.';
    if (sort === 'div' && dela(a, b) === null) return 'Välj tal där svaret får högst tre decimaler.';
    return '';
  }
  function slump(sort) {
    const s = (x, y) => x + Math.floor(Math.random() * (y - x + 1)), udda = (x, y) => { let n; do n = s(x, y); while (n % 10 === 0); return n; };
    if (Math.random() < .4) return FORSLAG[sort][s(0, FORSLAG[sort].length - 1)];
    if (sort === 'mul') return Math.random() < .7 ? [udda(12, 58) / 10, udda(11, 38) / 10] : [udda(12, 98) / 10, udda(2, 9) / 10];
    const [n, d] = [[5, 1], [2, 1], [4, 1], [25, 2], [6, 1], [3, 1], [8, 1], [15, 1], [4, 0], [5, 0]][s(0, 9)], b = tal(n, d); let a;
    do a = ganger(b, d ? udda(11, 48) : udda(11, 48) / 10); while (!bit(a).d && !d);
    return [a, b];
  }
  const alla = (sort, a, b) => LISTA[sort].map(m => ({ ...m, ...m.gor(a, b) }));
  return { alla, fel, slump, START, FAVORITER: [], FORSLAG, LISTA, brak, f, dela, ganger };
})();
if (typeof module !== 'undefined') module.exports = Decimaler;
