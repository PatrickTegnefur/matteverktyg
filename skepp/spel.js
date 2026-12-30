/* Sänka skepp: reglerna, koden som eleverna byter och bilden som hör till varje punkt. Går att köra i node. */
const Skepp = (() => {
  /* kula: hur många steg runt punkten som ett skott når. tecken: kodens längd utan kontrolltecken */
  const NIVAER = [
    { id: 'positiva', namn: 'Positiva tal', kort: '0 till 6, tre skepp', min: 0, max: 6, flotta: [4, 3, 2], kula: 0, tecken: 7 },
    { id: 'negativa', namn: 'Fyra kvadranter', kort: '−4 till 4, fyra skepp', min: -4, max: 4, flotta: [4, 3, 3, 2], kula: 0, tecken: 7 },
    { id: 'stora', namn: 'Stora havet', kort: '−10 till 10, fyra skepp', min: -10, max: 10, flotta: [5, 4, 4, 3], kula: 1, tecken: 9 }
  ];
  const niva = id => NIVAER.find(n => n.id === id), sida = n => n.max - n.min + 1, slump = n => Math.floor(Math.random() * n);

  /* Ett skepp är { l, x, y, r }: längd i punkter, punkten längst till vänster eller längst ner, och r = 1 när det ligger lodrätt */
  const punkter = s => Array.from({ length: s.l }, (_, i) => [s.x + (s.r ? 0 : i), s.y + (s.r ? i : 0)]);
  const pa = (s, x, y) => punkter(s).some(p => p[0] === x && p[1] === y);
  const inne = (n, s) => ({ ...s, x: Math.max(n.min, Math.min(n.max - (s.r ? 0 : s.l - 1), s.x)), y: Math.max(n.min, Math.min(n.max - (s.r ? s.l - 1 : 0), s.y)) });
  const krockar = fl => fl.map((s, i) => fl.some((t, k) => k !== i && punkter(t).some(p => pa(s, ...p))));
  function slumpaFlotta(n) {
    for (;;) { const fl = n.flotta.map(l => { const r = slump(2); return inne(n, { l, r, x: n.min + slump(sida(n) - (r ? 0 : l - 1)), y: n.min + slump(sida(n) - (r ? l - 1 : 0)) }); }); if (!krockar(fl).some(Boolean)) return fl; }
  }

  /* ---------- Koden: sju eller nio tecken med flottan och ett kontrolltecken ----------
     23 tecken utan vokaler och utan tecken som är lätta att förväxla. 23 är ett primtal, så kontrolltecknet
     avslöjar alltid ett felskrivet tecken och två tecken som har bytt plats. */
  const TECKEN = '234789CDFGHJKLMNPRTVWXZ', B = 23n, G = 1234567891n, L = 987654321n;
  const invers = (a, m) => { let [r, s, t, u] = [a % m, m, 1n, 0n]; while (r) { const q = s / r;[r, s, t, u] = [s - q * r, r, u - q * t, t]; } return (u % m + m) % m; };
  const antal = (n, l) => 2 * sida(n) * (sida(n) - l + 1);
  const kontroll = t => TECKEN[t.reduce((s, c, i) => s + (i + 1) * TECKEN.indexOf(c), 0) % 23];
  function koda(id, fl, extra = slump(4)) {
    const n = niva(id), N = B ** BigInt(n.tecken); let v = BigInt(extra);
    fl.forEach(s => { const b = sida(n) - s.l + 1, langs = (s.r ? s.y : s.x) - n.min, tvars = (s.r ? s.x : s.y) - n.min; v = v * BigInt(antal(n, s.l)) + BigInt(s.r * b * sida(n) + tvars * b + langs); });
    if (n.tecken === 7) v = v * 2n + BigInt(NIVAER.indexOf(n));          // de två små haven delar kodlängd
    v = (v * G + L) % N;
    const t = []; for (let i = 0; i < n.tecken; i++) { t.push(TECKEN[Number(v % B)]); v /= B; }
    return t.join('') + kontroll(t);
  }
  const stada = s => s.toUpperCase().replace(/[^A-ZÅÄÖ0-9]/g, '');
  /* Ger { niva, flotta } eller null när koden inte går att läsa */
  function avkoda(kod) {
    const t = [...stada(kod)], d = t.length - 1; if (![7, 9].includes(d) || t.some(c => !TECKEN.includes(c)) || kontroll(t.slice(0, d)) !== t[d]) return null;
    const N = B ** BigInt(d); let v = 0n; for (let i = d - 1; i >= 0; i--) v = v * B + BigInt(TECKEN.indexOf(t[i]));
    v = ((v - L % N + N) * invers(G, N)) % N; const n = d === 9 ? NIVAER[2] : NIVAER[Number(v % 2n)]; if (d === 7) v /= 2n;
    const fl = []; for (const l of [...n.flotta].reverse()) { const a = BigInt(antal(n, l)), w = Number(v % a), b = sida(n) - l + 1, r = w >= b * sida(n) ? 1 : 0, q = w - r * b * sida(n), langs = q % b + n.min, tvars = Math.floor(q / b) + n.min; fl.unshift({ l, r, x: r ? tvars : langs, y: r ? langs : tvars }); v /= a; }
    return v > 3n || krockar(fl).some(Boolean) ? null : { niva: n.id, flotta: fl };
  }
  /* Vem som börjar räknas ut ur de två koderna, så att båda datorerna kommer fram till samma sak */
  function jagBorjar(min, deras) { const [a, b] = [stada(min), stada(deras)].sort(), h = [...a + b].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7); return (h % 2 ? a : b) === stada(min); }

  /* ---------- Bilden till varje punkt ----------
     Båda skärmarna visar samma bild för samma punkt. Med 23 bilder och stegen 1 och 5 får (a; b) och (b; a) alltid
     olika bilder, liksom punkter där ett tecken har blivit fel och punkter som ligger bredvid varandra. */
  const BILDER = ['Ankare', 'Krabba', 'Fisk', 'Stjärna', 'Hjärta', 'Nyckel', 'Krona', 'Kista', 'Palm', 'Sol', 'Måne', 'Flagga', 'Bläckfisk', 'Äpple', 'Hus', 'Blixt', 'Moln', 'Svamp', 'Diamant', 'Sköld', 'Paraply', 'Klocka', 'Gran'];
  const bild = (x, y) => ((x + 5 * y) % 23 + 23) % 23;

  /* ---------- Partiet: allt räknas ut ur listan med skott, så att det går att ångra ----------
     flottor[0] är min och flottor[1] är den andras. Ett skott är { av, x, y } där av är 0 för mig. Träff ger ett skott till. */
  function lage(p) {
    const n = niva(p.niva), traffar = [0, 0], prickar = [new Map(), new Map()]; let tur = p.borjar, vinnare = null;     // prickar[i]: det som syns i hav i, punkt för punkt
    const hela = i => p.flottor[i].map(f => punkter(f).every(q => prickar[i].has(q.join())));
    const skott = p.skott.map(s => {
      const mot = 1 - s.av, fore = hela(mot); let traff = false;
      for (let x = Math.max(n.min, s.x - n.kula); x <= Math.min(n.max, s.x + n.kula); x++) for (let y = Math.max(n.min, s.y - n.kula); y <= Math.min(n.max, s.y + n.kula); y++) {
        const k = x + ',' + y; if (prickar[mot].has(k)) continue; const nr = p.flottor[mot].findIndex(f => pa(f, x, y)); prickar[mot].set(k, { x, y, nr }); if (nr >= 0) traff = true;
      }
      if (traff) traffar[s.av]++; else tur = mot;
      return { ...s, traff, sankte: hela(mot).some((h, i) => h && !fore[i]) };
    });
    const sank = [hela(0), hela(1)]; [0, 1].forEach(i => { if (sank[1 - i].every(Boolean)) vinnare = i; });
    return { n, skott, tur, vinnare, sank, traffar, prickar: prickar.map(m => [...m.values()]), sista: skott[skott.length - 1] };
  }
  const redan = (p, av, x, y) => p.skott.some(s => s.av === av && s.x === x && s.y === y);

  /* Datorn skjuter bredvid träffar som inte har blivit ett sänkt skepp, annars där kulan når flest nya punkter */
  function datorns(p) {
    const g = lage(p), n = g.n, sett = new Set(g.prickar[0].map(q => q.x + ',' + q.y)), ny = (x, y) => x >= n.min && x <= n.max && y >= n.min && y <= n.max && !sett.has(x + ',' + y);
    const t = g.prickar[0].filter(q => q.nr >= 0 && !g.sank[0][q.nr]), arTraff = (x, y) => t.some(s => s.x === x && s.y === y), varde = new Map();
    t.forEach(s => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (ny(s.x + a, s.y + b)) { const k = (s.x + a) + ',' + (s.y + b); varde.set(k, Math.max(varde.get(k) || 0, arTraff(s.x - a, s.y - b) ? 60 : 20)); } }));
    let basta = -1, ur = [];
    for (let x = n.min; x <= n.max; x++) for (let y = n.min; y <= n.max; y++) {
      if (redan(p, 1, x, y)) continue; let v = 0;
      for (let a = -n.kula; a <= n.kula; a++) for (let b = -n.kula; b <= n.kula; b++) if (ny(x + a, y + b)) v += 1 + (varde.get((x + a) + ',' + (y + b)) || 0);
      if (!n.kula && !varde.size && (x + y) % 2) v -= .5;
      if (v > basta) { basta = v; ur = []; } if (v === basta) ur.push({ x, y });
    }
    return ur[slump(ur.length)];
  }
  const tal = t => String(t).replace('-', '−'), par = (x, y) => `(${tal(x)};\u00A0${tal(y)})`;
  return { NIVAER, BILDER, TECKEN, niva, sida, punkter, pa, inne, krockar, slumpaFlotta, koda, avkoda, stada, jagBorjar, bild, lage, redan, datorns, tal, par };
})();
if (typeof module !== 'undefined') module.exports = Skepp;
