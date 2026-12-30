/* Pixelgrafiken till världen Äventyret. Allt är ritat här, ruta för ruta, i stil med äldre tv-spel.
   Spelplanen är 19 × 10 rutor med 16 × 16 pixlar, och runt den ligger en kant av skog. Stigen är en ruta per steg. */
const Pixel = (() => {
  const T = 16, KOL = 25, RAD = 14, DX = 3, DY = 2;                 // DX och DY: skogen runt spelplanen, som syns när skärmen har plats
  const fast = f => () => (f = (f * 16807) % 2147483647) / 2147483647;
  const STEG = [];                                                    // stigen: tre rader och två branta stycken, 50 rutor
  for (let x = 1; x <= 16; x++) STEG.push([x, 8]);
  STEG.push([16, 7], [16, 6]); for (let x = 16; x >= 2; x--) STEG.push([x, 5]);
  STEG.push([2, 4], [2, 3]); for (let x = 2; x <= 16; x++) STEG.push([x, 2]);

  /* ---------- Bokstäver och siffror ---------- */
  const STORA = { 0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100',
    A: '01110100011000111111100011000110001', L: '10000100001000010000100001000011111', G: '01110100011000010111100011000101111', E: '11111100001000011110100001000011111', B: '11110100011000111110100011000111110', R: '11110100011000111110101001001010001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', T: '11111001000010000100001000010000100' };
  const SMA = { S: '111100111001111', T: '111010010010010', A: '010101111101101', R: '110101110101101', M: '101111111101101', L: '100100100100111' };
  function text(c, s, x, y, farg, sma) {
    const b = sma ? 3 : 5; c.fillStyle = farg;
    for (const t of s) { if (t === 'Å') c.fillRect(x + 1, y - 2, 1, 1); [...(sma ? SMA[t === 'Å' ? 'A' : t] : STORA[t])].forEach((p, i) => { if (p === '1') c.fillRect(x + i % b, y + Math.floor(i / b), 1, 1); }); x += b + 1; }
  }

  /* ---------- Figurerna. P, D och L är spelarens färg i mellan, mörk och ljus. Punkt är genomskinligt. ---------- */
  const FARG = { k: '#1B1433', s: '#F6C9A0', w: '#FFFFFF', y: '#FDD04E', r: '#E8604F', g: '#D3DBEA', h: '#93A0BF', m: '#7A4524', n: '#7A4524', c: '#7FF0E6', o: '#FF9DB8' };
  const SPELARE = [{ P: '#5B9BE6', D: '#2F74C4', L: '#CFE3FB' }, { P: '#EC6095', D: '#B92F68', L: '#FFD3E3' }];
  const FIGURER = [
    { namn: 'Riddaren', rutor: ['......PPP.......', '.....PPPP.P.....', '....kkkkkkkk....', '...kggggggggk...', '..kggwggggghhk..', '..kgwgggggghhk..', '..kgkkkkkkkkhk..', '..kgsskssksshk..', '...kssssssssk...', '..kkPPyyyyPPkk..', '.kgkPPPPPPPPkgk.', '.kskLPPPPPPDksk.', '..kkPPPyyPPPkk..', '...kPPDDDDPPk...', '...kDDk..kDDk...', '...kmmk..kmmk...', '...kkkk..kkkk...'] },
    { namn: 'Trollkarlen', rutor: ['.........kk.....', '........kPPk....', '.......kPPDk....', '......kPLPPDk...', '.....kPLPyPPDk..', '....kyyyyyyyyk..', '..kkPPPPPPPPDDkk', '...knsskssksnk..', '...knssssssssk..', '....kssssssk....', '...kPPPyyPPPk...', '..kPkPPPPPDkDk..', '..kskPLPPPPDksk.', '...kPPPPPPPPDk..', '..kPPPPPPPPPDDk.', '..kDDDDDDDDDDDk.', '...kkkk..kkkk...'] },
    { namn: 'Ninjan', rutor: ['................', '....kkkkkkkk....', '...kPPPPPPPDk...', '..kPPPPPPPPDDk..', '..kPkkkkkkkkDk..', '..kPsskssksPDk..', '..kPssssssssDk..', '..kPPPPPPPPDDkP.', '...kPPPPPPDDkPP.', '..kkkkkkkkkkkk.P', '.kDkPPPLLPPPkDk.', '.kskDDDDDDDDksk.', '..kkyyyyyyyykk..', '...kPPPDDPPPk...', '...kPPk..kPPk...', '...kkkk..kkkk...'] },
    { namn: 'Roboten', rutor: ['.......kk.......', '......kyyk......', '.......kk.......', '...kkkkkkkkkk...', '..kLPPPPPPPPDk..', '..kPkkkkkkkkDk..', '..kPkcckkcckDk..', '..kPkcckkcckDk..', '..kPkkkkkkkkDk..', '..kLPPkkkkPPDk..', '...kkkkkkkkkk...', '.kkkgggggggghkk.', '.kDkgyygrrghkDk.', '.kkkgggggghhkkk.', '...kkkkkkkkkk...', '...kDDk..kDDk...', '...kkkk..kkkk...'] },
    { namn: 'Katten', rutor: ['..kk........kk..', '..kPk......kPk..', '..kPPkkkkkkPPk..', '..kPPPPPPPPPDk..', '..kPPDPPPPDPDk..', '..kPwkPPPPwkDk..', '..kPkkPPPPkkDk..', '..kLLPPooPPLLk..', '...kLLkLLkLLk...', '....kkkkkkkk....', '...kPPLLLLPPk.kk', '..kPPLLLLLLPPkPk', '..kPkLLLLLLkPkPk', '..kkkPLLLLPkkPk.', '...kPPPPPPPPkk..', '...kPPk..kPPk...', '...kkkk..kkkk...'] },
    { namn: 'Draken', rutor: ['............kk..', '......kyk.kkyk..', '....kkPykkPyk...', '...kDPPPPPPPkk..', '...kDPPPkwPPPPk.', '...kDPPPkkPPPPPk', '...kDPPPPPPPPPkk', '...kDDPPPPPPPPPk', 'kk.kkDPPkwkwkwk.', 'kDkkkDPPPkkkkk..', 'kDPPkDPPPLLLk...', '.kPkDPPPPLLLPk..', '.kDkDPPPPLLLkk..', '..kDDPPPLLLLk...', '...kDDPPLLLkk...', '...kDPPk.kPPk...', '...kkkkk.kkkk...'] }
  ].map(({ namn, rutor }) => ({ namn, rita: i => figur(rutor, i) }));
  /* Som SVG, tre enheter per pixel, med fötterna i (0, 0) */
  function figur(f, i) {
    const farg = { ...FARG, ...SPELARE[i] }; let s = '';
    f.forEach((rad, y) => { for (let x = 0; x < 16;) { const t = rad[x]; let n = 1; while (rad[x + n] === t) n++; if (t !== '.') s += `<rect x="${(x - 8) * 3}" y="${(y - f.length) * 3}" width="${n * 3}" height="3" fill="${farg[t]}"/>`; x += n; } });
    return `<g shape-rendering="crispEdges">${s}</g>`;
  }

  /* ---------- Kartans delar ---------- */
  const ruta = (c, f, x, y, b, h) => { c.fillStyle = f; c.fillRect(x, y, b, h); };
  function gras(c, b, h, r) {
    ruta(c, '#62B84F', 0, 0, b, h);
    for (let i = 0; i < b * h / 55; i++) { const x = r() * b | 0, y = r() * h | 0; ruta(c, r() < .5 ? '#4FA243' : '#7CCB60', x, y, 1, 2); ruta(c, '#4FA243', x + 2, y + 1, 1, 1); }
  }
  function trad(c, x, y, r) {
    ruta(c, 'rgba(27,20,51,.28)', x + 1, y + 13, 14, 3); ruta(c, '#4A2A18', x + 6, y + 11, 4, 5); ruta(c, '#7A4524', x + 7, y + 11, 2, 4);
    const lager = [[5, 0, 6], [3, 1, 10], [2, 2, 12], [1, 4, 14], [1, 8, 14], [2, 10, 12], [4, 12, 8]];
    lager.forEach(([a, b, l], i) => ruta(c, '#14432F', x + a, y + b, l, i === 3 || i === 2 ? 4 : 2));
    ruta(c, '#23804A', x + 3, y + 2, 10, 9); ruta(c, '#23804A', x + 2, y + 4, 12, 5); ruta(c, '#38A35A', x + 4, y + 2, 7, 5); ruta(c, '#38A35A', x + 3, y + 4, 5, 3); ruta(c, '#7CCB60', x + 5, y + 3, 3, 2);
    ruta(c, '#1B6340', x + 9, y + 8, 3, 2); if (r() < .3) { ruta(c, '#E8604F', x + 10, y + 5, 2, 2); ruta(c, '#E8604F', x + 5, y + 8, 2, 2); }
  }
  function blommor(c, x, y, r) { const f = ['#EC6095', '#FDD04E', '#FFFFFF'][r() * 3 | 0]; [[3, 4], [10, 7], [5, 11]].forEach(([a, b]) => { ruta(c, f, x + a, y + b + 1, 3, 1); ruta(c, f, x + a + 1, y + b, 1, 3); ruta(c, '#F4A261', x + a + 1, y + b + 1, 1, 1); ruta(c, '#2F7F3B', x + a + 1, y + b + 3, 1, 2); }); }
  function sten(c, x, y) { ruta(c, '#1B1433', x + 3, y + 5, 10, 9); ruta(c, '#1B1433', x + 2, y + 7, 12, 6); ruta(c, '#8C93A8', x + 3, y + 7, 10, 6); ruta(c, '#B9C0D0', x + 4, y + 6, 7, 4); ruta(c, '#E4E8F0', x + 5, y + 6, 3, 2); }
  function slem(c, x, y) { ruta(c, '#1B1433', x + 4, y + 5, 8, 1); ruta(c, '#1B1433', x + 2, y + 8, 12, 6); ruta(c, '#1B1433', x + 3, y + 6, 10, 9); ruta(c, '#A684E0', x + 4, y + 6, 8, 8); ruta(c, '#A684E0', x + 3, y + 9, 10, 4); ruta(c, '#D6C4F5', x + 5, y + 7, 2, 2); ruta(c, '#1B1433', x + 5, y + 10, 2, 2); ruta(c, '#1B1433', x + 9, y + 10, 2, 2); }
  const mitten = (cx, y) => Math.round(cx + 5 * Math.sin(y / 13));
  function flod(c, cx, h, steg) {
    for (let y = 0; y < h; y++) {
      const m = mitten(cx, y); ruta(c, '#2F7F3B', m - 16, y, 32, 1); ruta(c, '#F0DFA8', m - 15, y, 30, 1); ruta(c, '#2F74C4', m - 13, y, 26, 1); ruta(c, '#4A8FE0', m - 11, y, 22, 1);
      if ((y + steg * 4) % 8 === 0) { ruta(c, '#BFE0FF', m - 8 + (y * 7) % 11, y, 5, 1); ruta(c, '#7DB6F2', m - 6 + (y * 5) % 9, y + 2 < h ? y + 2 : y, 3, 1); }
    }
  }
  function slott(c, x, y) {                                            // 48 bred, 32 hög
    const K = '#1B1433', S = '#C9CEDD', M = '#9AA2BC', L = '#EEF1F8';
    const torn = (a, b, br, h) => { ruta(c, K, x + a, y + b, br, h); ruta(c, S, x + a + 1, y + b + 1, br - 2, h - 1); ruta(c, L, x + a + 1, y + b + 1, 2, h - 1); ruta(c, M, x + a + br - 3, y + b + 1, 2, h - 1); ruta(c, K, x + a + br / 2 - 1, y + b + 5, 2, 4); };
    const tak = (a, b, br, f) => { for (let i = 0; i < br / 2; i++) { ruta(c, K, x + a + br / 2 - i - 1, y + b + i, i * 2 + 2, 1); if (i) ruta(c, f, x + a + br / 2 - i, y + b + i, i * 2, 1); } };
    ruta(c, K, x + 7, y + 15, 34, 17); ruta(c, S, x + 8, y + 16, 32, 16); for (let i = 0; i < 9; i++) ruta(c, i % 2 ? K : S, x + 7 + i * 4, y + 13, 3, 3);
    for (let i = 0; i < 10; i++) ruta(c, M, x + 10 + (i * 13) % 28, y + 18 + (i * 5) % 12, 3, 1);
    torn(0, 12, 11, 20); torn(37, 12, 11, 20); torn(17, 8, 14, 12); tak(-1, 5, 14, '#5B9BE6'); tak(36, 5, 14, '#5B9BE6'); tak(16, 0, 16, '#EC6095');
    ruta(c, K, x + 18, y + 20, 12, 12); ruta(c, '#7A4524', x + 19, y + 21, 10, 11); ruta(c, '#4A2A18', x + 23, y + 21, 1, 11); ruta(c, '#FDD04E', x + 25, y + 26, 2, 2);
  }

  const SLEM = [[6, 3], [13, 7]];
  /* Kartan med stig och nummer. steg = 0 eller 1, så att vattnet rör sig. */
  function karta(c, hopp, steg = 0) {
    const r = fast(99), B = KOL * T, H = RAD * T, upptagen = new Set(STEG.map(p => p.join()));
    const kant = '#8A5A33';
    gras(c, B, H, r); flod(c, 160 + DX * T, H, steg);
    c.save(); c.translate(DX * T, DY * T);
    for (let y = -DY; y < RAD - DY; y++) for (let x = -DX; x < KOL - DX; x++) {
      const t = r(), slump = r();
      if (SLEM.some(s => s[0] === x && s[1] === y) || upptagen.has(`${x},${y}`) || x >= 8 && x <= 11 || y >= 0 && y < 2 && x > 13 && x < 18 || y === 9 && x >= 0 && x < 3 || x === 17 && y === 2) continue;
      const ytter = x <= 0 || x >= 18 || y <= 0 || y >= 9, ute = x < 0 || x > 18 || y < 0 || y > 9;
      if (t < (ute ? .95 : ytter ? .72 : .2)) trad(c, x * T, y * T, r); else if (t < (ytter ? .8 : .36)) blommor(c, x * T, y * T, r); else if (slump < .06) sten(c, x * T, y * T);
    }
    SLEM.forEach(([x, y]) => slem(c, x * T, y * T));
    STEG.forEach(([x, y]) => { ruta(c, kant, x * T - 1, y * T - 1, T + 2, T + 2); });                              // en mörk kant runt hela stigen
    STEG.forEach(([x, y], n) => {
      const a = x * T, b = y * T, h = hopp[n], ande = n === 0 || n === STEG.length - 1;
      const [f, l, m] = ande ? ['#66C7C2', '#A5E8E3', '#2A726E'] : h > 0 ? ['#FDD04E', '#FFF0A8', '#C98A1E'] : h < 0 ? ['#ABA7B8', '#D3D0DC', '#6E6980'] : ['#F3E2B3', '#FFF8E0', '#CDAE74'];
      ruta(c, m, a, b, T, T); ruta(c, l, a, b, T - 1, T - 1); ruta(c, f, a + 1, b + 1, T - 2, T - 2);
      if (y !== 0 && x >= 9 && x <= 10) { ruta(c, '#4A2A18', a, b - 3, T, 3); ruta(c, '#B9794A', a, b - 2, T, 1); ruta(c, '#4A2A18', a, b + T, T, 3); ruta(c, '#B9794A', a, b + T + 1, T, 1); ruta(c, '#4A2A18', a + 2, b - 5, 2, 4); ruta(c, '#4A2A18', a + 12, b - 5, 2, 4); }
      if (n === STEG.length - 1) text(c, 'MÅL', a + 3, b + 6, '#1B1433', true); else if (n) { const s = String(n); text(c, s, a + (T - s.length * 6 + 1 >> 1), b + 5, '#1B1433'); }
    });
    slott(c, 15 * T, 0);
    ruta(c, '#4A2A18', 14, 146, 25, 11); ruta(c, '#F3E2B3', 15, 147, 23, 9); text(c, 'START', 17, 149, '#1B1433', true);
    c.restore();
  }
  function skog(c, b, h) { const r = fast(5); gras(c, b, h, r); for (let y = -8; y < h; y += 13) for (let x = (y / 13 & 1) ? -8 : 0; x < b; x += 16) if (r() < .93) trad(c, x, y, r); else blommor(c, x, y, r); }
  function vykort(c, b, h) { const r = fast(12); gras(c, b, h, r); flod(c, b / 2, h, 0); slott(c, b - 52, 4); [[2, 2], [20, 6], [4, 20], [b - 16, 42]].forEach(([x, y]) => trad(c, x, y, r)); blommor(c, 40, 34, r); }
function titel(c, s) { [...s].forEach((t, i) => text(c, t, 1 + i * 7, 1, ['#66C7C2', '#FDD04E', '#FF7DB0'][i % 3])); }

  return { T, KOL, RAD, STEG, FIGURER, karta, skog, vykort, titel };
})();
