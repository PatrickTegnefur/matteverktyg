/* Bråk, decimaltal och procent: talen, omvandlingarna och knepen. Vet inget om sidan.
   Ett tal skrivs som bråk i enklaste form, "3/4". k (skrivsättet) är b = bråk, d = decimaltal, p = procent.
   Formerna är paren som övas: bp = bråk och procent, bd = bråk och decimaltal, dp = decimaltal och procent. De går åt båda hållen. */
const Omv = (() => {
  /* Familjerna i den ordning som nya tal kommer. Lägg till ett tal här och ett knep i KNEP för att öva på fler. */
  const FAMILJER = [
    ['fjardedelar', 'Halvor och fjärdedelar', ['1/2', '1/4', '3/4']], ['tiondelar', 'Tiondelar', ['1/10', '3/10', '7/10', '9/10']], ['femtedelar', 'Femtedelar', ['1/5', '2/5', '3/5', '4/5']],
    ['hundradelar', 'Hundradelar', ['1/100', '1/50', '1/25', '1/20']], ['attondelar', 'Åttondelar', ['1/8', '3/8', '5/8', '7/8']], ['tredjedelar', 'Tredjedelar', ['1/3', '2/3']]
  ];
  const ALLA = FAMILJER.flatMap(f => f[2]), FORMER = { bp: ['b', 'p'], bd: ['b', 'd'], dp: ['d', 'p'] };
  const delar = id => id.split('/').map(Number), tredje = id => delar(id)[1] === 3;
  /* 33,3… % = 0,333… är inte en omvandling som behöver tränas, så tredjedelarna är bara med när bråk är med */
  const finns = (id, form) => form !== 'dp' || !tredje(id), alla = form => ALLA.filter(id => finns(id, form));

  /* ---------- Skrivsätten ---------- */
  const NB = '\u00a0', komma = x => String(+x.toFixed(4)).replace('.', ',');
  const brak = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;
  const varde = id => { const [t, n] = delar(id); return t / n; };
  /* Som svar är tredjedelarna avrundade (≈ 33 %), i en fråga står de exakt (33,3… %) */
  function text(id, k, exakt = false) {
    if (k === 'b') return brak(...delar(id));
    if (!tredje(id)) return k === 'd' ? komma(varde(id)) : komma(varde(id) * 100) + NB + '%';
    const ett = delar(id)[0] === 1;
    return k === 'd' ? (exakt ? (ett ? '0,333…' : '0,666…') : ett ? '0,33' : '0,67') : (exakt ? (ett ? '33,3…' : '66,6…') : ett ? '33' : '67') + NB + '%';
  }
  const tecken = (id, till) => tredje(id) && till !== 'b' ? '≈' : '=';

  /* ---------- En uppgift ---------- */
  function uppgift(id, form, slump = Math.random) {
    const [a, b] = FORMER[form], [fran, till] = slump() < .5 ? [a, b] : [b, a];
    // Ett bråk eller ett decimaltal tar lite längre tid att skriva in än hela procent
    return { p: id, f: form, fran, till, falt: till === 'b' ? 2 : 1, komma: till !== 'b', max: till === 'd' ? 6 : till === 'p' ? 5 : 3, snabbt: till === 'p' ? 6000 : 8000 };
  }
  const las = s => +String(s).replace(',', '.');
  const nara = (a, b, d = 1e-9) => Math.abs(a - b) < d;
  /* svar är det som eleven skrev, en text för varje ruta. knuff = nästan rätt, räknas inte som fel. */
  function prova(u, svar) {
    const [T, N] = delar(u.p);
    if (u.till === 'b') {
      const [t, n] = svar.map(las);
      if (t === T && n === N) return { ratt: true };
      if (n && nara(t / n, T / N)) return { ratt: false, knuff: `${brak(t, n)} är lika mycket. Skriv bråket så enkelt det går.` };
      if (n && N === 3 && nara(t / n, T / N, .008)) return { ratt: false, knuff: `${brak(t, n)} är nära. Vilket bråk är exakt ${text(u.p, u.fran, true)}?` };
      return { ratt: false };
    }
    const x = las(svar[0]) / (u.till === 'p' ? 100 : 1);
    if (N !== 3) return { ratt: nara(x, T / N) };
    // Tredjedelarna avrundas till hela procent eller finare
    if ([2, 3, 4].some(d => nara(x, +(T / N).toFixed(d)))) return { ratt: true };
    if (T === 2 && [.66, .666, .6666].some(y => nara(x, y))) return { ratt: false, knuff: 'Nästan! Nästa siffra är 6. Hur avrundar du då?' };
    return { ratt: false };
  }
  /* Vad det felaktiga svaret är värt i det andra skrivsättet: 5 % för en femtedel ger "5 % är 1/20". Tom text om det inte går att säga enkelt. */
  function egentligen(u, svar) {
    const skrivet = u.till === 'b' ? brak(...svar) : svar[0].replace(/,$/, '') + (u.till === 'p' ? NB + '%' : '');
    const v = u.till === 'b' ? (+svar[1] ? svar[0] / svar[1] : NaN) : las(svar[0]) / (u.till === 'p' ? 100 : 1);
    if (!(v > 0) || v > 10) return `Inte ${skrivet}.`;
    if (u.fran === 'b') {
      const id = ALLA.find(q => nara(varde(q), v)), h = Math.round(v * 100);
      return id ? `${skrivet} är ${text(id, 'b')}.` : nara(v * 100, h) && h < 100 ? `${skrivet} är ${brak(h, 100)}.` : `Inte ${skrivet}.`;
    }
    const y = u.fran === 'p' ? v * 100 : v;
    return nara(y, +y.toFixed(3)) ? `${skrivet} är ${komma(y)}${u.fran === 'p' ? NB + '%' : ''}.` : `Inte ${skrivet}.`;
  }

  /* ---------- Knepen ----------
     halv: hälften av ett annat tal. plus och minus: två tal som eleven redan kan. tio: ett antal tiondelar. forlang: förläng till tiondelar eller hundradelar. */
  const KNEP = {
    '1/2': { typ: 'halv' }, '1/4': { typ: 'halv', av: '1/2' }, '3/4': { typ: 'plus', a: '1/2', b: '1/4' },
    '1/10': { typ: 'tio' }, '3/10': { typ: 'tio' }, '7/10': { typ: 'tio' }, '9/10': { typ: 'tio' },
    '1/5': { typ: 'forlang', med: 2 }, '2/5': { typ: 'forlang', med: 2 }, '3/5': { typ: 'forlang', med: 2 }, '4/5': { typ: 'forlang', med: 2 },
    '1/100': { typ: 'hundra' }, '1/50': { typ: 'forlang', med: 2 }, '1/25': { typ: 'forlang', med: 4 }, '1/20': { typ: 'forlang', med: 5 },
    '1/8': { typ: 'halv', av: '1/4' }, '3/8': { typ: 'plus', a: '1/4', b: '1/8' }, '5/8': { typ: 'plus', a: '1/2', b: '1/8' }, '7/8': { typ: 'minus', b: '1/8' },
    '1/3': { typ: 'tre' }, '2/3': { typ: 'tre' }
  };
  const RAKNEORD = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio'];
  /* Från bråk till procent eller decimaltal */
  function franBrak(id, k) {
    const [t, n] = delar(id), K = KNEP[id], hel = k === 'p' ? `100${NB}%` : '1', B = text(id, 'b');
    if (K.typ === 'halv') return K.av ? `${B} är hälften av ${text(K.av, 'b')}. Vad är hälften av ${text(K.av, k)}?` : `Vad är hälften av ${hel}?`;
    if (K.typ === 'plus') return `${B} är ${text(K.a, 'b')} + ${text(K.b, 'b')}. Räkna ${text(K.a, k)} + ${text(K.b, k)}.`;
    if (K.typ === 'minus') return `Det fattas ${text(K.b, 'b')} till en hel. Räkna ${hel} − ${text(K.b, k)}.`;
    if (K.typ === 'tio') return t === 1 ? (k === 'p' ? `Dela 100${NB}% i tio lika delar.` : 'Tiondelarna står direkt efter decimaltecknet.') : `En tiondel är ${text('1/10', k)}. Här är det ${RAKNEORD[t]} tiondelar.`;
    if (K.typ === 'hundra') return k === 'p' ? 'Procent betyder hundradelar. Hur många är det här?' : 'Hundradelarna är den andra decimalen.';
    if (K.typ === 'tre') return t === 1 ? `Dela ${hel} i tre lika delar. Det går inte jämnt ut, så avrunda.` : `En tredjedel är ${text('1/3', k, true)}. Ta två och avrunda.`;
    const steg = `${B} = ${brak(`${t}${NB}·${NB}${K.med}`, `${n}${NB}·${NB}${K.med}`)}.`;      // mellansteget syns, eleven räknar ut det
    return n * K.med === 10 ? `${steg} Hur många tiondelar är det?${k === 'p' ? ` En tiondel är ${text('1/10', 'p')}.` : ''}` : `${steg} Hur många hundradelar är det?`;
  }
  /* Till bråk: hur många sådana delar går det på en hel? */
  function tillBrak(id, k) {
    const [t, n] = delar(id), ett = text(`1/${n}`, k, true), hel = k === 'p' ? `100${NB}%` : '1';
    return t === 1 ? `Hur många ${ett} går det på ${hel}?` : `${text(id, k, true)} är ${RAKNEORD[t]} stycken ${ett}. Hur många ${ett} går det på ${hel}?`;
  }
  function mellan(id, till) {
    const h = varde(id) * 100, hela = Math.floor(h + 1e-9), halv = !nara(h, hela), D = text(id, 'd'), P = text(id, 'p');
    if (till === 'p') return halv ? `Procent betyder hundradelar. ${D} är ${hela} hundradelar och en halv till.` : hela % 10 ? `Procent betyder hundradelar. Hur många hundradelar är ${D}?` : `Procent betyder hundradelar. ${D} = ${D}0. Hur många hundradelar är det?`;
    if (halv) return `${hela}${NB}% är ${komma(hela / 100)}. En halv hundradel till är 5 tusendelar.`;
    return hela % 10 === 0 ? `${P} är ${hela} hundradelar. Det är lika mycket som ${RAKNEORD[hela / 10]} ${hela === 10 ? 'tiondel' : 'tiondelar'}.` : hela < 10 ? `${P} är ${hela} ${hela === 1 ? 'hundradel' : 'hundradelar'}. Då är det noll tiondelar.` : `${P} är ${hela} hundradelar. Hundradelarna är den andra decimalen.`;
  }
  const knep = u => (u.fran === 'b' ? franBrak(u.p, u.till) : u.till === 'b' ? tillBrak(u.p, u.fran) : mellan(u.p, u.till)).replace('….', '…');
  return { FAMILJER, ALLA, FORMER, KNEP, NB, alla, finns, delar, varde, tredje, brak, text, tecken, uppgift, prova, egentligen, knep };
})();
if (typeof module !== 'undefined') module.exports = Omv;
