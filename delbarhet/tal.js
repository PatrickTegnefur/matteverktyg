/* Delbarhet, primtal och faktorer: uppgifterna, knepen och felförklaringarna. Vet inget om sidan (gränssnittet står i ../gemensamt/traningsomrade.js).
   Ett tal att lära:  d-3 regeln för delbarhet med 3 · p-50 hitta primtalet under 50 · f-51 vad 51 kan delas i · q-12 primtalen som bygger 12
                      g-12-18 största gemensamma delare · m-4-6 minsta gemensamma multipel */
const Amne = (() => {
  const FAMILJER = [
    ['regler', 'Delbart med', ['d-2', 'd-10', 'd-5', 'd-3', 'd-9', 'd-4', 'd-6']],
    ['primtal', 'Hitta primtalet', ['p-20', 'p-50', 'p-100']],
    ['fallor', 'Ser ut som primtal', ['f-39', 'f-51', 'f-57', 'f-87', 'f-91']],
    ['faktorer', 'Primtalsfaktorer', ['q-12', 'q-18', 'q-20', 'q-30', 'q-36', 'q-45', 'q-60']],
    ['delare', 'Största gemensamma delare', ['g-8-12', 'g-15-20', 'g-14-21', 'g-12-18', 'g-16-24', 'g-24-36']],
    ['multipel', 'Minsta gemensamma multipel', ['m-2-3', 'm-3-4', 'm-2-8', 'm-4-6', 'm-5-6', 'm-6-8', 'm-6-9']]
  ];
  const FORMER = { a: 'Delbarhet och primtal' }, finns = () => true;
  const primfaktorer = n => { const l = []; for (let p = 2; n > 1; p++) while (n % p === 0) { l.push(p); n /= p; } return l; };
  const prim = n => n > 1 && primfaktorer(n).length === 1, delarna = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
  const sgd = (a, b) => b ? sgd(b, a % b) : a, mgm = (a, b) => a * b / sgd(a, b), summa = n => String(n).split('').reduce((a, b) => a + +b, 0), prod = l => l.join(' · ');
  const ANS = ['', '', 'tvåans', 'treans', 'fyrans', 'femmans', 'sexans', 'sjuans', 'åttans', 'nians'];
  const FALLOR = [9, 15, 21, 27, 33, 35, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99];

  /* ---------- Uppgifterna ---------- */
  function uppgift(id, form = 'a', slump = Math.random) {
    const [s, x, y] = id.split('-'), a = +x, b = +y || 0, tal = (fran, till) => fran + Math.floor(slump() * (till - fran + 1)), u = { p: id, f: 'a', s, a, b, max: 4 };
    const blanda = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = tal(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l.map(String); };
    if (s === 'd') {
      const hog = a === 4 ? 299 : a === 3 || a === 9 ? 599 : 199, ratt = a * tal(Math.ceil(21 / a), Math.floor(hog / a));
      /* Ett av de felaktiga talen lockar: 43 slutar på 3, 34 slutar på 4, 14 är jämnt men inte delbart med 6 */
      const lockar = n => a === 10 ? n % 5 === 0 : a === 5 ? n % 10 === 4 || n % 10 === 1 : a === 2 ? String(n).slice(0, -1) % 2 === 0 : a === 6 ? n % 2 === 0 || n % 3 === 0 : a === 9 ? n % 3 === 0 : n % 10 === a;
      const fel = []; while (fel.length < 3) { const n = tal(21, hog); if (n % a && !fel.includes(n) && (fel.length || lockar(n))) fel.push(n); }
      return { ...u, v: String(ratt), val: blanda([ratt, ...fel]), snabbt: a < 3 || a === 5 || a === 10 ? 6000 : 15000 };
    }
    if (s === 'p') {
      const [fran, till] = { 20: [2, 20], 50: [20, 50], 100: [50, 100] }[a], P = [], F = FALLOR.filter(n => n >= Math.max(fran, 9) && n <= till); for (let n = fran; n <= till; n++) if (prim(n)) P.push(n);
      if (a === 20) F.push(1);
      for (let n = fran + 2; n < till && F.length < 5; n += 2) if (!F.includes(n) && !prim(n)) F.push(n);
      const v = P[tal(0, P.length - 1)]; return { ...u, v: String(v), val: blanda([v, ...blanda(F).slice(0, 3)]), snabbt: 12000 };
    }
    if (s === 'f') { const d = primfaktorer(a)[0]; return { ...u, d, v: a / d, snabbt: 8000 }; }
    if (s === 'q') {
      const l = primfaktorer(a), fel = new Set(), hop = [...l]; hop.splice(0, 2, l[0] * l[1]); fel.add(prod(hop.sort((p, q) => p - q)));      // två faktorer hopslagna: 4 · 3 är inte klart
      const bak = [...l]; bak.splice(-2, 2, l.at(-1) * l.at(-2)); fel.add(prod(bak.sort((p, q) => p - q)));
      const byt = [...l]; byt[1] = byt[1] === 2 ? 3 : 2; fel.add(prod(byt.sort((p, q) => p - q))); const mer = [...l]; mer[l.length - 1] = mer.at(-1) === 5 ? 3 : 5; fel.add(prod(mer.sort((p, q) => p - q)));
      fel.delete(prod(l)); return { ...u, v: prod(l), val: blanda([prod(l), ...[...fel].slice(0, 3)]), snabbt: 12000 };
    }
    return { ...u, v: s === 'g' ? sgd(a, b) : mgm(a, b), snabbt: 10000 };
  }
  /* Samma exempel varje gång, till kartan och knepen */
  const EX = { 'd-2': [53, 78, 61, 85], 'd-10': [85, 120, 101, 64], 'd-5': [54, 85, 51, 72], 'd-3': [43, 53, 72, 133], 'd-9': [39, 129, 253, 126], 'd-4': [34, 116, 54, 98], 'd-6': [44, 63, 84, 106], 'p-20': [9, 15, 1, 17], 'p-50': [27, 31, 39, 49], 'p-100': [57, 91, 73, 87] };
  function exempel(id) { const u = uppgift(id), e = EX[id]; if (!e) { if (u.val) u.val.sort(); return u; } return { ...u, val: e.map(String), v: String(e.find(n => u.s === 'd' ? n % u.a === 0 : prim(n))) }; }

  const over = t => `<span class="over">${t}</span>`;
  const FRAGA = { d: u => `Vilket tal är delbart med ${u.a}?`, p: () => 'Vilket tal är ett primtal?', q: u => `Vilka primtal bygger ${u.a}?`, g: () => 'Största gemensamma delare till', m: () => 'Minsta gemensamma multipel av' };
  const uttryck = (u, [r]) => u.s === 'f' ? `${u.a} = ${u.d} · ${r}` : u.s === 'd' || u.s === 'p' ? over(FRAGA[u.s](u)) + ' ' + r : u.s === 'q' ? `${over(FRAGA.q(u))} ${u.a} = ${r}` : `${over(FRAGA[u.s](u))} ${u.a} och ${u.b}: ${r}`;
  const svar = u => String(u.v);
  /* På papper ringas svaret in bland de fyra talen */
  function papper(u, f) {
    if (!u.val) return uttryck(u, [f ? `<b>${svar(u)}</b>` : '<i class="svarsrad"></i>']).replace('class="over"', 'class="papfraga"');
    return `<em class="papfraga">Ringa in: ${FRAGA[u.s](u).replace(/^V/, 'v')}</em><span class="paptal">${u.val.map(x => f && x === u.v ? `<b>${x}</b>` : `<span>${x}</span>`).join('')}</span>`;
  }
  const fraga = u => u.s === 'f' ? `${u.a} ser ut som ett primtal. Vad ska ${u.d} multipliceras med?` : u.s === 'g' ? `Vilket är det största tal som både ${u.a} och ${u.b} går att dela med?` : u.s === 'm' ? `Vilket är det minsta tal som finns i både ${ANS[u.a]} och ${ANS[u.b]} tabell?` : FRAGA[u.s](u);

  /* ---------- Knepen ---------- */
  const sum = n => `${String(n).split('').join(' + ')} = ${summa(n)}`;
  const REGEL = {
    2: ['Titta på sista siffran. Är den jämn, så är talet delbart med 2.', n => [n, 'sist: ' + n % 10]],
    5: ['Titta på sista siffran. Den ska vara 0 eller 5.', n => [n, 'sist: ' + n % 10]],
    10: ['Titta på sista siffran. Den ska vara 0.', n => [n, 'sist: ' + n % 10]],
    3: ['Addera siffrorna i varje tal. Är siffersumman delbar med 3, så är talet det också.', n => [n, sum(n)]],
    9: ['Addera siffrorna i varje tal. Är siffersumman delbar med 9, så är talet det också.', n => [n, sum(n)]],
    4: ['Titta bara på de två sista siffrorna. Finns de i fyrans tabell, eller går det att halvera dem två gånger?', n => [n, 'sist: ' + String(n % 100).padStart(2, '0')]],
    6: ['Talet ska vara delbart med både 2 och 3: jämnt, och med en siffersumma som är delbar med 3.', n => [n, `${n % 2 ? 'udda' : 'jämnt'}, ${sum(n)}`]]
  };
  function knep(u) {
    const { s, a, b } = u;
    if (s === 'd') return { text: REGEL[a][0], bild: { typ: 'rader', rader: u.val.map(n => REGEL[a][1](+n)) } };
    if (s === 'p') return { text: `Pröva att dela talen med ${a === 20 ? '2 och 3' : a === 50 ? '2, 3 och 5' : '2, 3, 5 och 7'}. Siffersumman avslöjar treorna${a > 20 ? `, och ${a === 50 ? '7 · 7' : '7 · 13'} är en klassisk fälla` : ''}. ${a === 20 ? '1 räknas inte som primtal.' : ''}`.trim(), bild: { typ: 'rader', rader: u.val.map(n => [n, 'siffersumma ' + summa(n)]) } };
    if (s === 'f') { const t = u.d * 10 * Math.floor(a / (u.d * 10)), r = a - t; return { text: `${u.d === 3 ? `Siffersumman är ${summa(a)}, så ${a} är delbart med 3. ` : ''}Dela upp ${a} i ${t} + ${r}. Hur många ${u.d === 3 ? 'treor' : 'sjuor'} är det i varje del?`, bild: { typ: 'delar', hel: a, delar: [t, r] } }; }
    if (s === 'q') { const l = primfaktorer(a), q = a / l[0]; return { text: `Dela upp ett steg i taget: ${a} = ${l[0]} · ${q}. Fortsätt med ${q} tills alla faktorer är primtal.`, bild: { typ: 'trad', a, p: l[0], q } }; }
    if (s === 'g') return { text: `Skriv upp alla delare till båda talen. Vilket är det största som finns i båda raderna?`, bild: { typ: 'listor', rader: [[a, delarna(a)], [b, delarna(b)]] } };
    const tal = n => Array.from({ length: Math.min(7, Math.ceil(mgm(a, b) / Math.max(a, b)) * (n === a ? Math.ceil(b / a) : 1) + 1) }, (_, i) => n * (i + 1));
    return { text: `Räkna upp ${ANS[b]} tabell, ett steg i taget. Vilket tal finns först också i ${ANS[a]} tabell?`, bild: { typ: 'listor', rader: [[a, tal(a)], [b, tal(b)]], tabell: true } };
  }

  /* ---------- Vad som kan ha blivit fel ---------- */
  function fel(u, s) {
    const { a, b } = u, n = +s;
    if (u.s === 'd') return `${s} = ${a} · ${Math.floor(n / a)} + ${n % a}, så det blir ${n % a} över.`;
    if (u.s === 'p') return n === 1 ? '1 är inget primtal, för det har bara en delare.' : `${s} = ${primfaktorer(n)[0]} · ${n / primfaktorer(n)[0]}, så det är inget primtal.`;
    if (u.s === 'q') { const l = s.split(' · ').map(Number), p = l.reduce((x, y) => x * y, 1), sam = l.find(x => !prim(x)); return p !== a ? `${s} = ${p}, inte ${a}.` : `${sam} är inget primtal, det går att dela mer.`; }
    if (u.s === 'f') return `${u.d} · ${n} = ${u.d * n}, inte ${a}.`;
    if (!n) return `Inte ${s}.`;
    if (u.s === 'g') { const x = [a, b].find(t => t % n); return x ? `${x} går inte jämnt att dela med ${n}.` : `${n} delar båda talen, men det finns ett större som också gör det.`; }
    const x = [a, b].find(t => n % t); return x ? `${n} finns inte i ${ANS[x]} tabell.` : `${n} finns i båda tabellerna, men det finns ett mindre.`;
  }
  function kort(id) { const u = exempel(id), { s, a, b } = u; return s === 'd' ? [`med ${a}`, 'regeln'] : s === 'p' ? [a === 20 ? 'under 20' : a === 50 ? '20–50' : '50–100', 'hittar'] : s === 'f' ? [a, `${u.d} · ${u.v}`] : s === 'q' ? [a, u.v] : [`${a} och ${b}`, u.v]; }
  function kontroll(u) { if (u.s === 'd' && u.val.filter(n => n % u.a === 0).length !== 1) throw Error(JSON.stringify(u)); if (u.s === 'p' && u.val.filter(n => prim(+n)).length !== 1) throw Error(JSON.stringify(u)); if (u.val && u.val.length !== 4) throw Error(JSON.stringify(u)); }
  return { FAMILJER, FORMER, finns, uppgift, exempel, uttryck, svar, papper, fraga, knep, fel, kort, kontroll };
})();
if (typeof module !== 'undefined') module.exports = Amne;
