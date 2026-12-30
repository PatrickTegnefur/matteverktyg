/* Sänka skepp: reglerna, koden som eleverna byter och bilden som hör till varje punkt. Går att köra i node. */
const Skepp = (() => {
  const NIVAER = [
    { id: 'positiva', namn: 'Positiva tal', kort: 'Koordinater från 0 till 6, tre skepp', min: 0, max: 6, flotta: [4, 3, 2] },
    { id: 'negativa', namn: 'Fyra kvadranter', kort: 'Koordinater från −4 till 4, fyra skepp', min: -4, max: 4, flotta: [4, 3, 3, 2] }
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

  /* ---------- Koden: sju tecken med flottan och ett kontrolltecken ----------
     23 tecken utan vokaler och utan tecken som är lätta att förväxla. 23 är ett primtal, så kontrolltecknet
     avslöjar alltid ett felskrivet tecken och två tecken som har bytt plats. */
  const TECKEN = '234789CDFGHJKLMNPRTVWXZ', B = 23n, N = B ** 7n, G = 1234567891n, L = 987654321n;
  const invers = (a, m) => { let [r, s, t, u] = [a % m, m, 1n, 0n]; while (r) { const q = s / r;[r, s, t, u] = [s - q * r, r, u - q * t, t]; } return (u % m + m) % m; };
  const antal = (n, l) => 2 * sida(n) * (sida(n) - l + 1);
  const kontroll = t => TECKEN[t.reduce((s, c, i) => s + (i + 1) * TECKEN.indexOf(c), 0) % 23];
  function koda(id, fl, extra = slump(6)) {
    const n = niva(id); let v = BigInt(extra);
    fl.forEach(s => { const b = sida(n) - s.l + 1, langs = (s.r ? s.y : s.x) - n.min, tvars = (s.r ? s.x : s.y) - n.min; v = v * BigInt(antal(n, s.l)) + BigInt(s.r * b * sida(n) + tvars * b + langs); });
    v = ((v * 2n + BigInt(NIVAER.indexOf(n))) * G + L) % N;
    const t = []; for (let i = 0; i < 7; i++) { t.push(TECKEN[Number(v % B)]); v /= B; }
    return t.join('') + kontroll(t);
  }
  const stada = s => s.toUpperCase().replace(/[^A-ZÅÄÖ0-9]/g, '');
  /* Ger { niva, flotta } eller null när koden inte går att läsa */
  function avkoda(kod) {
    const t = [...stada(kod)]; if (t.length !== 8 || t.some(c => !TECKEN.includes(c)) || kontroll(t.slice(0, 7)) !== t[7]) return null;
    let v = 0n; for (let i = 6; i >= 0; i--) v = v * B + BigInt(TECKEN.indexOf(t[i]));
    v = ((v - L % N + N) * invers(G, N)) % N; const n = NIVAER[Number(v % 2n)]; v /= 2n;
    const fl = []; for (const l of [...n.flotta].reverse()) { const a = BigInt(antal(n, l)), w = Number(v % a), b = sida(n) - l + 1, r = w >= b * sida(n) ? 1 : 0, q = w - r * b * sida(n), langs = q % b + n.min, tvars = Math.floor(q / b) + n.min; fl.unshift({ l, r, x: r ? tvars : langs, y: r ? langs : tvars }); v /= a; }
    return v > 5n || krockar(fl).some(Boolean) ? null : { niva: n.id, flotta: fl };
  }
  /* Vem som börjar räknas ut ur de två koderna, så att båda datorerna kommer fram till samma sak */
  function jagBorjar(min, deras) { const [a, b] = [stada(min), stada(deras)].sort(), h = [...a + b].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7); return (h % 2 ? a : b) === stada(min); }

  /* ---------- Bilden till varje punkt ----------
     Båda skärmarna visar samma bild för samma punkt. Med 13 bilder och stegen 1 och 5 får (a; b) och (b; a) alltid
     olika bilder, liksom punkter där ett tecken har blivit fel och punkter som ligger bredvid varandra. */
  const BILDER = ['Ankare', 'Krabba', 'Fisk', 'Stjärna', 'Hjärta', 'Nyckel', 'Krona', 'Kista', 'Palm', 'Sol', 'Måne', 'Flagga', 'Bläckfisk'];
  const bild = (x, y) => ((x + 5 * y) % 13 + 13) % 13;

  /* ---------- Partiet: allt räknas ut ur listan med skott, så att det går att ångra ----------
     flottor[0] är min och flottor[1] är den andras. Ett skott är { av, x, y } där av är 0 för mig. Träff ger ett skott till. */
  function lage(p) {
    const n = niva(p.niva), traffar = [0, 0], sank = [[], []]; let tur = p.borjar, vinnare = null;
    const skott = p.skott.map(s => {
      const mot = 1 - s.av, fl = p.flottor[mot], nr = fl.findIndex(f => pa(f, s.x, s.y)), traff = nr >= 0;
      if (traff) traffar[s.av]++; else tur = mot;
      return { ...s, nr, traff };
    });
    [0, 1].forEach(i => p.flottor[i].forEach((f, k) => { sank[i][k] = skott.filter(s => s.av !== i && s.nr === k).length === f.l; }));
    [0, 1].forEach(i => { if (sank[1 - i].every(Boolean)) vinnare = i; });
    const sista = skott[skott.length - 1];
    return { n, skott, tur, vinnare, sank, traffar, sista, sistaSank: !!sista && sista.traff && sank[1 - sista.av][sista.nr] };
  }
  const redan = (p, av, x, y) => p.skott.some(s => s.av === av && s.x === x && s.y === y);

  /* Datorn skjuter bredvid träffar som inte har blivit ett sänkt skepp, annars på en slumpad punkt i ett rutmönster */
  function datorns(p) {
    const g = lage(p), n = g.n, fri = (x, y) => x >= n.min && x <= n.max && y >= n.min && y <= n.max && !redan(p, 1, x, y), t = g.skott.filter(s => s.av === 1 && s.traff && !g.sank[0][s.nr]);
    const rikt = [[1, 0], [-1, 0], [0, 1], [0, -1]], arTraff = (x, y) => t.some(s => s.x === x && s.y === y);
    const nara = t.flatMap(s => rikt.filter(([a, b]) => fri(s.x + a, s.y + b)).map(([a, b]) => ({ x: s.x + a, y: s.y + b, bra: arTraff(s.x - a, s.y - b) }))), basta = nara.filter(s => s.bra);
    const alla = []; for (let x = n.min; x <= n.max; x++) for (let y = n.min; y <= n.max; y++) if (fri(x, y)) alla.push({ x, y });
    const jamna = alla.filter(s => (s.x + s.y) % 2 === 0), ur = basta.length ? basta : nara.length ? nara : jamna.length ? jamna : alla, v = ur[slump(ur.length)];
    return { x: v.x, y: v.y };
  }
  const tal = t => String(t).replace('-', '−'), par = (x, y) => `(${tal(x)};\u00A0${tal(y)})`;
  return { NIVAER, BILDER, TECKEN, niva, sida, punkter, pa, inne, krockar, slumpaFlotta, koda, avkoda, stada, jagBorjar, bild, lage, redan, datorns, tal, par };
})();
if (typeof module !== 'undefined') module.exports = Skepp;
