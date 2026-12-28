/* Flera sätt att räkna med negativa tal, även negativa decimaltal. Samma form som metoder.js och decimaler.js.
   Språket på tallinjen är detsamma som i verktyget Negativa tal: räknesättet säger åt vilket håll man tittar, tecknet om man går framåt eller bakåt. */
const Negativa = (() => {
  const D = typeof Decimaler !== 'undefined' ? Decimaler : require('./decimaler.js'), { ganger, dela } = D, abs = Math.abs;
  const plusa = (x, y) => Math.round((x + y) * 1e6) / 1e6, minska = (x, y) => plusa(x, -y);
  const f = x => (x < 0 ? '−' : '') + D.f(abs(x));
  const p = x => x < 0 ? `(${f(x)})` : f(x);      // i ett uttryck står negativa tal i parentes
  const brak = (a, b) => `<span class="pt-brak"><span>${f(a)}</span><span>${f(b)}</span></span>`;
  const hela = (...l) => l.every(Number.isInteger);
  const rad = (i, html, klass = '') => `<div class="mrad ${klass}"${i >= 0 ? ` data-i="${i}"` : ''}>${html}</div>`;
  const uttryck = (t, i, svar) => `<div class="uttryck">${t}<span data-i="${i}"> = ${f(svar)}</span></div>`;
  const kedja = led => `<div class="omskriv ar-rader">${led.map((l, i) => `<span${i ? ` data-i="${i - 1}"` : ''}>${i ? '= ' : ''}${l}</span>`).join('')}</div>`;

  /* Tallinje i rätt skala, alltid med nollan. hopp: [från, till, text, steg]. punkter: [tal, steg]. */
  function linje(hopp, punkter, text, gang) {
    const alla = [0, ...punkter.map(q => q[0])], lo = Math.min(...alla), hi = Math.max(...alla), Y = 74, X = v => 34 + (v - lo) / (hi - lo) * 272, r = v => v.toFixed(1);
    let ut = `<path class="l" d="M6 ${Y}H334"/>`;
    if (hi - lo <= 30) for (let v = Math.ceil(lo); v <= hi; v++) ut += `<path class="l tunn" d="M${r(X(v))} ${Y - 5}V${Y + 5}"/>`;
    ut += `<path class="l" d="M${r(X(0))} ${Y - 9}V${Y + 9}"/>`;
    // Texterna under linjen: ligger två för nära varandra flyttas den senare ner en rad
    const satta = [], etikett = (v, i) => { if (satta.some(s => s.v === v)) return; const x = X(v), y = satta.some(s => abs(s.x - x) < 36 && !s.ner) ? 20 : 0; satta.push({ v, x, ner: y > 0 }); ut += `<text${i >= 0 ? ` data-i="${i}"` : ''} x="${r(x)}" y="${Y + 27 + y}">${f(v)}</text>`; };
    punkter.forEach(([v, i]) => { ut += `<circle data-i="${i}" cx="${r(X(v))}" cy="${Y}" r="5"/>`; etikett(v, i); }); etikett(0, -1);
    hopp.forEach(([a, b, t, i]) => { const x = X(a), y = X(b); ut += `<g class="hopp" data-i="${i}"><path d="M${r(x)} ${Y - 9}C${r(x)} 26 ${r(y)} 26 ${r(y)} ${Y - 17}"/><path class="spets" d="M${r(y)} ${Y - 7}l-6 -11h12z"/><text x="${r((x + y) / 2)}" y="24">${t}</text></g>`; });
    // gang: figuren står på starttalet och tittar åt höger (1) eller vänster (−1). Pilen visar vart den går, så att det syns när den backar.
    if (gang) {
      const { fran, till, hall, text: t } = gang, x = X(fran), y = X(till), d = Math.sign(y - x), kort = abs(y - x) < t.length * 8.5 + 26;      // vid korta steg står texten ovanför figuren
      ut += `<g data-i="0" class="figur" transform="translate(${r(x)} ${Y - 7})"><path d="M-6 0V-16a6 6 0 0 1 12 0V0z"/><circle cx="0" cy="-31" r="9"/></g><g data-i="1" class="blick" transform="translate(${r(x)} ${Y - 38}) scale(${hall} 1)"><path d="M8 -4l8 4l-8 4z"/><circle cx="4" cy="-2" r="1.8"/></g>`;
      ut += `<g class="hopp" data-i="1"><path d="M${r(x + 11 * d)} ${Y - 18}H${r(y - 9 * d)}"/><path class="spets" d="M${r(y)} ${Y - 18}l${-11 * d} -6v12z"/><text x="${r(kort ? Math.min(290, Math.max(50, (x + y) / 2)) : (x + y) / 2 + 12 * d)}" y="${kort ? 21 : Y - 30}">${t}</text></g>`;
    }
    return `<svg class="tallinje" viewBox="0 8 340 ${satta.some(s => s.ner) ? 118 : 98}" role="img" aria-label="${text}">${ut}</svg>`;
  }

  /* ---------- Addition och subtraktion. s är +1 eller −1. ---------- */
  const uppg = (a, b, s) => `${p(a)} ${s > 0 ? '+' : '−'} ${p(b)}`, resultat = (a, b, s) => plusa(a, s * b);
  const ga = s => (a, b) => {
    const S = resultat(a, b, s), n = f(abs(b)), hall = s > 0 ? 'höger' : 'vänster', satt = b > 0 ? 'framåt' : 'bakåt';
    return { steg: [`Börja på ${f(a)}.`, `Räknesättet är ${s > 0 ? 'plus' : 'minus'}, så titta åt ${hall}. ${f(b)} är ${b > 0 ? 'positivt' : 'negativt'}, så gå ${n} ${satt}.`, `Du kommer till ${f(S)}: ${uppg(a, b, s)} = ${f(S)}.`],
      html: uttryck(uppg(a, b, s), 2, S) + linje([], [[a, 0], [S, 2]], `Figuren står på ${f(a)}, tittar åt ${hall} och går ${n} ${satt} till ${f(S)}`, { fran: a, till: S, hall: s, text: `${n} ${satt}` }) };
  };
  const noll = s => (a, b) => {
    const S = resultat(a, b, s), kvar = abs(S), hall = S > a ? 'uppåt' : 'neråt';
    if (a * S >= 0) return { inte: 'Metoden passar när svaret hamnar på andra sidan noll.' };
    return { steg: [`Du ska gå ${f(abs(b))} ${hall} från ${f(a)}. Till noll är det ${f(abs(a))}.`, `Då är det ${f(kvar)} kvar att gå: ${f(abs(b))} − ${f(abs(a))} = ${f(kvar)}.`, `Gå ${f(kvar)} ${hall} från noll. Svaret är ${f(S)}.`],
      html: uttryck(uppg(a, b, s), 2, S) + linje([[a, 0, f(abs(a)), 0], [0, S, f(kvar), 1]], [[a, 0], [S, 2]], `Från ${f(a)} via noll till ${f(S)}`) };
  };
  function omAdd(a, b) {
    const S = plusa(a, b);
    if (b < 0) return { steg: [`Att lägga till ${f(b)} är samma sak som att ta bort ${f(-b)}: ${p(a)} − ${f(-b)}.`, `Räkna: ${p(a)} − ${f(-b)} = ${f(S)}.`], html: kedja([uppg(a, b, 1), `${p(a)} − ${f(-b)}`, `<b>${f(S)}</b>`]) };
    return { steg: [`Byt plats på termerna. Summan är densamma: ${f(b)} + ${p(a)}.`, `Att lägga till ${f(a)} är samma sak som att ta bort ${f(-a)}: ${f(b)} − ${f(-a)}.`, `Räkna: ${f(b)} − ${f(-a)} = ${f(S)}.`], html: kedja([uppg(a, b, 1), `${f(b)} + ${p(a)}`, `${f(b)} − ${f(-a)}`, `<b>${f(S)}</b>`]) };
  }
  function omSub(a, b) {
    const S = minska(a, b);
    return { steg: [`Att ta bort ${f(b)} är samma sak som att lägga till ${f(-b)}: ${p(a)} + ${p(-b)}.`, `Räkna: ${p(a)} + ${p(-b)} = ${f(S)}.`], html: kedja([uppg(a, b, -1), `${p(a)} + ${p(-b)}`, `<b>${f(S)}</b>`]) };
  }
  function avstand(a, b) {
    const S = minska(a, b); if (!S) return { inte: 'Talen är lika stora, så skillnaden är 0.' };
    return { steg: [`Märk ut ${f(b)} och ${f(a)} på tallinjen.`, `Avståndet mellan talen är ${f(abs(S))}.`, `Gå från ${f(b)} till ${f(a)}. Det är ${S > 0 ? 'uppåt, så svaret är positivt' : 'neråt, så svaret är negativt'}: ${uppg(a, b, -1)} = ${f(S)}.`],
      html: uttryck(uppg(a, b, -1), 2, S) + linje([[b, a, f(abs(S)), 1]], [[b, 0], [a, 0]], `Avståndet från ${f(b)} till ${f(a)}`) };
  }

  /* Brickor: en plusbricka och en minusbricka tar ut varandra. Plus ligger överst och minus under, så att paren syns. */
  const R = 24, bricka = (kol, plus) => `<g class="bricka ${plus ? 'ar-plus' : 'ar-minus'}"><circle cx="${14 + kol * R}" cy="${plus ? 16 : 44}" r="10"/><path d="M${9 + kol * R} ${plus ? 16 : 44}h10${plus ? `M${14 + kol * R} 11v10` : ''}"/></g>`;
  const flera = (n, plus, fran = 0) => Array.from({ length: n }, (_, i) => bricka(fran + i, plus)).join('');
  const kryss = (kol, plus) => { const x = 14 + kol * R, y = plus ? 16 : 44; return `<path class="kryss" d="M${x - 9} ${y + 9}L${x + 9} ${y - 9}"/>`; };
  const brickbild = (n, innehall, text) => `<svg class="brickor" style="--b:${n * R + 4}" viewBox="0 0 ${n * R + 4} 62" role="img" aria-label="${text}">${innehall}</svg>`;
  const ord = (n, plus) => `${n} ${plus ? 'plus' : 'minus'}${n === 1 ? 'bricka' : 'brickor'}`;
  function brickAdd(a, b) {
    if (!hela(a, b) || abs(a) > 14 || abs(b) > 14) return { inte: 'Brickorna passar för hela tal upp till 14.' };
    const S = a + b, lika = a * b > 0, k = Math.min(abs(a), abs(b)), storst = Math.max(abs(a), abs(b)), start = `Lägg ${ord(abs(a), a > 0)} och ${ord(abs(b), b > 0)}.`, U = uppg(a, b, 1);
    if (lika) return { steg: [start, `Alla är minus. Tillsammans är det ${ord(abs(S), false)}, så svaret är ${f(S)}.`],
      html: uttryck(U, 1, S) + brickbild(storst, `<g data-i="0"><g transform="translate(0 -28)">${flera(abs(a), false)}</g>${flera(abs(b), false)}</g>`, ord(abs(S), false)) };
    const kvar = abs(S), pl = Math.max(a, b), mi = -Math.min(a, b);
    const par = Array.from({ length: k }, (_, i) => `<rect class="par2" x="${2 + i * R}" y="3" width="${R}" height="54" rx="11"/>`).join('');
    return { steg: [start, `En plusbricka och en minusbricka blir noll. Här finns ${k} sådana par.`, S ? `Det som är kvar är ${ord(kvar, S > 0)}. Svaret är ${f(S)}.` : 'Inget är kvar. Svaret är 0.'],
      html: uttryck(U, 2, S) + brickbild(storst, `<g data-i="0">${flera(pl, true)}${flera(mi, false)}</g><g data-i="1">${par}</g>`, `${ord(pl, true)} och ${ord(mi, false)}`) };
  }
  function brickSub(a, b) {
    const plus = b > 0, B = abs(b), finns = a * b > 0 ? abs(a) : 0, k = Math.max(0, B - finns), S = a - b, A = abs(a), n = A + k;
    if (!hela(a, b) || n > 14) return { inte: 'Brickorna passar för små hela tal.' };
    // Nollparen läggs till höger om brickorna från början. De som tas bort är de sista i sin rad.
    const steg = [`Lägg ${ord(A, a > 0)}.`]; let bild = `<g data-i="0">${flera(A, a > 0)}</g>`;
    if (k) { steg.push(`Du ska ta bort ${ord(B, plus)}, men det finns ${finns ? `bara ${finns}` : 'inga'}. Lägg till ${k} par med plus och minus. Värdet är detsamma, för varje par är noll.`); bild += `<g data-i="1">${flera(k, true, A)}${flera(k, false, A)}</g>`; }
    const i = steg.length, rad = finns ? n : k, fran = finns ? n - B : A;
    steg.push(`Ta bort ${ord(B, plus)}.`, S ? `Det som är kvar är ${ord(abs(S), S > 0)}. Svaret är ${f(S)}.` : 'Inget är kvar. Svaret är 0.');
    bild += `<g data-i="${i}">${Array.from({ length: Math.min(B, rad) }, (_, j) => kryss(fran + j, plus)).join('')}</g>`;
    return { steg, html: uttryck(uppg(a, b, -1), i + 1, S) + brickbild(n, bild, `Brickor för ${uppg(a, b, -1)}`) };
  }

  /* ---------- Multiplikation och division ---------- */
  const tecken = (a, b) => a < 0 && b < 0 ? ['Båda talen är negativa', 'positivt'] : ['Ett av talen är negativt', 'negativt'];
  function teckenMul(a, b) {
    const S = ganger(a, b), [t, ord] = tecken(a, b), x = abs(a), y = abs(b), dec = !hela(x, y);
    return { steg: [`${t}, så svaret blir ${ord}.`, `Räkna utan tecken${dec ? ', på det sätt du tycker är enklast' : ''}: ${f(x)} · ${f(y)} = ${f(abs(S))}.`, `Sätt ut tecknet. Svaret är ${f(S)}.`],
      html: uttryck(`${p(a)} · ${p(b)}`, 2, S) + `<div class="rader">${rad(0, `<span>Tecknet</span><b>${ord}</b>`, 'ar-tva')}${rad(1, `<span>${f(x)} · ${f(y)}</span><b>= ${f(abs(S))}</b>`, 'ar-tva')}${rad(2, `<span>Svaret</span><b>${f(S)}</b>`, 'ar-tva ar-summa')}</div>` };
  }
  function upprepa(a, b) {
    const [n, x] = a > 0 ? [a, b] : [b, a], S = ganger(a, b);
    if (n < 2 || x > 0 || n > 6 || !hela(n)) return { inte: 'Metoden passar när den ena faktorn är ett litet positivt heltal, som 4 · (−3).' };
    const steg = [...(a < 0 ? [`Byt plats på faktorerna. Produkten är densamma: ${f(n)} · ${p(x)}.`] : []), `${f(n)} · ${p(x)} betyder ${f(n)} stycken ${f(x)}.`], i = steg.length - 1;
    steg.push(`Lägg ihop dem: ${Array(n).fill(p(x)).join(' + ')} = ${f(S)}.`);
    return { steg, html: uttryck(`${p(a)} · ${p(b)}`, i + 1, S) + linje(Array.from({ length: n }, (_, j) => [ganger(j, x), ganger(j + 1, x), f(x), i]), [[0, i], [S, i + 1]], `${n} hopp till ${f(S)}`) };
  }
  function monster(a, b) {
    const vand = !(Number.isInteger(a) && a < 0 && a >= -5) && Number.isInteger(b) && b < 0 && b >= -5, [n, x] = vand ? [b, a] : [a, b], S = ganger(a, b);
    if (!Number.isInteger(n) || n >= 0 || n < -5) return { inte: 'Metoden passar när en faktor är ett litet negativt heltal, som (−3) · (−5).' };
    const ut = m => vand ? `${p(x)} · ${p(m)}` : `${p(m)} · ${p(x)}`, rader = []; for (let m = 2; m >= n; m--) rader.push([m, ganger(m, x)]);
    return { steg: [`Börja med något du kan: ${ut(2)} = ${f(ganger(2, x))}, ${ut(1)} = ${f(x)} och ${ut(0)} = 0.`, `Svaret ${x < 0 ? 'ökar' : 'minskar'} med ${f(abs(x))} för varje rad.`, `Fortsätt mönstret förbi noll: ${ut(n)} = ${f(S)}.`],
      html: `<div class="monster">${rader.map(([m, s], j) => { const i = m >= 0 ? 0 : 2; return `<span data-i="${i}">${ut(m)}</span><b data-i="${i}"${m === n ? ' class="ar-svar"' : ''}>= ${f(s)}</b>${j < rader.length - 1 ? `<i data-i="1">${x < 0 ? '+' : '−'}${f(abs(x))}</i>` : '<i></i>'}`; }).join('')}</div>` };
  }
  function teckenDiv(a, b) {
    const S = dela(a, b), [t, ord] = tecken(a, b), x = abs(a), y = abs(b);
    return { steg: [`${t}, så svaret blir ${ord}.`, `Räkna utan tecken${hela(x, y) ? '' : ', på det sätt du tycker är enklast'}: ${brak(x, y)} = ${f(abs(S))}.`, `Sätt ut tecknet. Svaret är ${f(S)}.`],
      html: `<div class="mrad ar-mitt ar-uppgift">${brak(a, b)}<span data-i="2">= <b>${f(S)}</b></span></div><div class="rader">${rad(0, `<span>Tecknet</span><b>${ord}</b>`, 'ar-tva')}${rad(1, `<span>${brak(x, y)}</span><b>= ${f(abs(S))}</b>`, 'ar-tva')}</div>` };
  }
  function vandPa(a, b) {
    const S = dela(a, b);
    return { steg: [`Skriv om till en multiplikation: vad ska ${f(b)} multipliceras med för att bli ${f(a)}?`, `Produkten är ${a < 0 ? 'negativ' : 'positiv'} och ${f(b)} är ${b < 0 ? 'negativt' : 'positivt'}, så talet måste vara ${S < 0 ? 'negativt' : 'positivt'}.`, `${p(b)} · ${p(S)} = ${f(a)}, så svaret är ${f(S)}.`],
      html: `<div class="omskriv"><span>${brak(a, b)}</span><span data-i="2">= <b>${f(S)}</b></span></div><div class="lucka" data-i="0">${p(b)} · <span class="ruta2"><b data-i="2">${p(S)}</b></span> = ${f(a)}</div>` };
  }
  function minusEtt(a, b) {
    if (b > 0) return { inte: 'Metoden passar när nämnaren är negativ.' };
    const S = dela(a, b);
    return { steg: ['Multiplicera täljaren och nämnaren med −1. Båda byter tecken, och värdet är detsamma.', `Nu är nämnaren positiv: ${brak(-a, -b)} = ${f(S)}.`], html: `<div class="omskriv"><span>${brak(a, b)}</span><span data-i="0">= ${brak(-a, -b)}</span><span data-i="1">= <b>${f(S)}</b></span></div>` };
  }

  const M = (id, namn, ide, passar, tal, gor) => ({ id, namn, ide, passar, tal, gor, mall: false });
  const LISTA = {
    add: [
      M('negadd-linje', 'Gå på tallinjen', 'Räknesättet säger åt vilket håll du tittar. Tecknet säger om du går framåt eller bakåt.', 'När du vill se vad som händer.', [-3, 8], ga(1)),
      M('negadd-brickor', 'Plus och minus tar ut varandra', 'Lägg brickor och para ihop plus med minus.', 'När talen är små och hela.', [5, -8], brickAdd),
      M('negadd-om', 'Skriv om', 'Gör om till en uppgift utan parentes.', 'När du har förstått varför det blir samma sak.', [7, -10], omAdd),
      M('negadd-noll', 'Stanna vid noll', 'Gå till noll först och sedan resten.', 'När svaret hamnar på andra sidan noll.', [-25, 40], noll(1))],
    sub: [
      M('negsub-linje', 'Gå på tallinjen', 'Räknesättet säger åt vilket håll du tittar. Tecknet säger om du går framåt eller bakåt.', 'När du vill se varför två minustecken blir plus.', [3, -5], ga(-1)),
      M('negsub-avstand', 'Avståndet mellan talen', 'Se efter hur långt det är från det andra talet till det första.', 'När du jämför två tal, till exempel temperaturer.', [4, -6], avstand),
      M('negsub-om', 'Skriv om till addition', 'Lägg till det motsatta talet i stället för att ta bort.', 'När du drar bort ett negativt tal.', [-2, -6], omSub),
      M('negsub-brickor', 'Ta bort brickor', 'Lägg brickor och ta bort. Räcker de inte lägger du till par som är noll.', 'När talen är små och hela.', [-7, -3], brickSub),
      M('negsub-noll', 'Stanna vid noll', 'Gå till noll först och sedan resten.', 'När svaret hamnar på andra sidan noll.', [-15, -40], noll(-1))],
    mul: [
      M('negmul-tecken', 'Tecknet först', 'Bestäm tecknet och räkna sedan som vanligt.', 'När du vill räkna snabbt, även med decimaltal.', [-0.5, 1.2], teckenMul),
      M('negmul-monster', 'Följ mönstret', 'Börja med uppgifter du kan och fortsätt förbi noll.', 'När du vill förstå varför minus gånger minus blir plus.', [-3, -5], monster),
      M('negmul-upprepa', 'Upprepad addition', 'Lägg ihop det negativa talet flera gånger.', 'När en faktor är ett litet positivt heltal.', [4, -3], upprepa)],
    div: [
      M('negdiv-tecken', 'Tecknet först', 'Bestäm tecknet och räkna sedan som vanligt.', 'När du vill räkna snabbt, även med decimaltal.', [-3.6, .4], teckenDiv),
      M('negdiv-vand', 'Vänd på det', 'Tänk division som multiplikation baklänges.', 'När du vill kontrollera tecknet.', [-12, 3], vandPa),
      M('negdiv-minus', 'Byt tecken på båda', 'Multiplicera täljaren och nämnaren med −1.', 'När nämnaren är negativ.', [18, -6], minusEtt)]
  };
  const START = { add: [5, -8], sub: [3, -5], mul: [-3, 4], div: [-12, -3] };
  const FORSLAG = {
    add: [[5, -8], [-3, 7], [7, -9], [-9, 4], [-6, 10], [4, -7], [-8, 11], [-2, 6]],
    sub: [[3, -5], [-2, -6], [2, -4], [-3, -7], [4, -6], [-4, -9], [-1, -5], [5, -3]],
    mul: [[-3, 4], [-2, 6], [-4, 5], [-5, 3], [3, -4], [-3, 6], [5, -2], [-3, -5], [-2, -7]],
    div: [[-12, -3], [-20, -4], [18, -6], [-24, -8], [28, -7], [-35, -5], [-12, 3], [-3.6, .4]]
  };
  function fel(sort, a, b) {
    for (const [x, namn] of [[a, 'första'], [b, 'andra']]) {
      if (!Number.isFinite(x) || !x || abs(x) > 1000) return `Det ${namn} talet ska vara mellan −${D.f(1000)} och ${D.f(1000)}, men inte 0.`;
      if (!Number.isInteger(Math.round(x * 1e8) / 1e6)) return 'Använd högst två decimaler.';
    }
    if (a > 0 && b > 0) return 'Minst ett av talen ska vara negativt. Tryck på ± för att byta tecken.';
    if (sort === 'div' && dela(a, b) === null) return 'Välj tal där svaret får högst tre decimaler.';
    return '';
  }
  function slump(sort) {
    const s = (x, y) => x + Math.floor(Math.random() * (y - x + 1)), t = Math.random() < .25 ? 10 : 1, tk = [[-1, 1], [1, -1], [-1, -1]][s(0, 2)];
    if (sort === 'add' || sort === 'sub') { let a, b; do { a = s(2, t > 1 ? 45 : 14); b = s(2, t > 1 ? 45 : 14); } while (a === b); return [tk[0] * a / t, tk[1] * b / t]; }
    const x = s(2, 9), y = tk[1] * s(2, 9) / t; return sort === 'mul' ? [tk[0] * x, y] : [ganger(y < 0 ? tk[0] * x : -x, y), y];
  }
  const alla = (sort, a, b) => LISTA[sort].map(m => ({ ...m, ...m.gor(a, b) }));
  return { alla, fel, slump, START, FAVORITER: [], FORSLAG, LISTA, brak, f, skriv: p };
})();
if (typeof module !== 'undefined') module.exports = Negativa;
