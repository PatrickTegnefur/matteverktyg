/* Sänka skepp: pixelgrafiken. Allt är ritat här, ruta för ruta. Havet är 208 × 208 pixlar och förstoras i hela steg. */
const Pixel = (() => {
  const W = 208, K = '#1B1433';
  const ruta = (c, f, x, y, b, h) => { c.fillStyle = f; c.fillRect(x, y, b, h); };
  const fast = f => () => (f = (f * 16807) % 2147483647) / 2147483647;

  /* ---------- Siffror och bokstäver, 5 × 7 ---------- */
  const TECKEN = {
    0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100',
    A: '01110100011000111111100011000110001', E: '11111100001000011110100001000011111', K: '10001100101010011000101001001010001', N: '10001110011010110011100011000110001', P: '11110100011000111110100001000010000', S: '01111100001000001110000010000111110',
    x: '00000000001000101010001000101010001', y: '00000000001000110001011110000101110', '−': '00000000000000011110000000000000000'
  };
  function text(c, s, x, y, farg) { c.fillStyle = farg; for (const t of s) { if (t !== ' ') { if (t === 'Ä') { c.fillRect(x + 1, y - 2, 1, 1); c.fillRect(x + 3, y - 2, 1, 1); } [...TECKEN[t === 'Ä' ? 'A' : t]].forEach((p, i) => { if (p === '1') c.fillRect(x + i % 5, y + Math.floor(i / 5), 1, 1); }); } x += 6; } }

  /* ---------- Bilderna till punkterna, 12 × 12, i samma ordning som Skepp.BILDER ---------- */
  const F = { k: K, w: '#FFFFFF', g: '#B9C0D0', h: '#77809C', r: '#E8443A', d: '#A82626', y: '#FDD04E', o: '#E08A1E', b: '#3F86DC', l: '#A9D4FF', n: '#8A5228', m: '#5A3216', v: '#38A35A', t: '#1F6E3E', p: '#A46BE0', q: '#7340AE', s: '#F0D9A0' };
  const BILD = [
    ['.....kk.....', '....khgk....', '....kggk....', '..kkkhgkkk..', '..kggggggk..', '..kkkhgkkk..', '....khgk....', 'kk..khgk..kk', 'kgk.khgk.kgk', 'kggkkhgkkggk', '.kgggggggghk', '..kkkkkkkkk.'],
    ['kk........kk', 'krk......krk', 'krrk....krrk', 'kkrk....krkk', '.krkkkkkkrk.', '..krwkkwrk..', '.krrkrrkrrk.', 'krrrrrrrrrrk', 'krdrrrrrrdrk', '.kddrrrrddk.', 'k.kkkkkkkk.k', 'k..k.kk.k..k'],
    ['............', '....kkkk....', '..kkbbbbk..k', '.kbbbbbbbkkb', 'kbwkbblbbbbb', 'kbkkblbbbbbk', 'kbbbblbbbbbb', 'kkbbbblbbkkb', '.kbbbbbbk..k', '..kkbbkk....', '....kkbk....', '......kk....'],
    ['.....kk.....', '....kyyk....', '....kyyk....', 'kkkkyyyykkkk', 'kyyywyyyyyyk', '.kyyyyyyyyk.', '..kyyyyyyk..', '..kyyyyyyk..', '.kyyyyyyyyk.', '.kyyokkoyyk.', 'kyokk..kkoyk', 'kkk......kkk'],
    ['............', '..kkk..kkk..', '.krrrkkrrrk.', 'krwwrrrrrrrk', 'krwrrrrrrrrk', 'krrrrrrrrrdk', '.krrrrrrrdk.', '..krrrrrdk..', '...krrrdk...', '....krdk....', '.....kk.....', '............'],
    ['............', '.kkkk.......', 'kyyyyk......', 'kykkyykkkkkk', 'kyk.kyyyyyyk', 'kykkyyooyoyk', 'kyyyykkkykyk', '.kkkk...kkk.', '............', '............', '............', '............'],
    ['............', 'k....kk....k', 'kk..kyyk..kk', 'kyk.kyyk.kyk', 'kyykyyyykyyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kyryybbyyryk', 'koooooooooyk', 'kyyyyyyyyyyk', 'kkkkkkkkkkkk', '............'],
    ['............', '.kkkkkkkkkk.', 'knnynnnnynnk', 'knnynnnnynnk', 'knnynnnnynnk', 'kkkkkyykkkkk', 'kmmykyykymmk', 'knnynkknynnk', 'knnynnnnynnk', 'kmmymmmmymmk', 'kkkkkkkkkkkk', '............'],
    ['..kkk..kkk..', '.kvvvkkvvvk.', 'kvvvvvvvvvvk', 'kvkkvvvvkkvk', 'kk.kvvvvk.kk', '..kvvnnvvk..', '..kvknnkvk..', '...k.knnk...', '.....knnk...', '....knnk....', '..kkknnkkk..', '.kssssssssk.'],
    ['.....kk.....', '.kk.kyyk.kk.', '.kykkyykkyk.', '..kyyyyyyk..', '.kkyyyyyykk.', 'kyyywyyyyyyk', 'kyyyyyyyyyyk', '.kkyyyyyykk.', '..kyyyyyyk..', '.kykkyykkyk.', '.kk.kyyk.kk.', '.....kk.....'],
    ['....kkkkk...', '..kklllkk...', '.kllllk.....', '.klllk......', 'kllllk......', 'kllllk......', 'kllllk......', 'kllllk......', '.klllkk...kk', '.klllllkkklk', '..kklllllkk.', '....kkkkk...'],
    ['kk..........', 'knkkkkkkkkkk', 'knkrrrrrrrk.', 'knkrrwwrrk..', 'knkrrwwrrk..', 'knkrrrrrrrk.', 'knkkkkkkkkkk', 'knk.........', 'knk.........', 'knk.........', 'knk.........', 'kkk.........'],
    ['...kkkkkk...', '..kppppppk..', '.kppppppppk.', '.kpwkppwkpk.', '.kpkkppkkpk.', '.kppppppppk.', '..kppkkppk..', '.kpppppppk.k', 'kpkpppppkpkk', 'kqkpqkqpkqqk', '.kkpkkqkpkk.', '..kkk.k.kk..'],
    ['......kk....', '.....kmkkk..', '..kkkkmkvvk.', '.krrrrkrkkk.', 'krwwrrrrrrk.', 'krwrrrrrrrdk', 'krrrrrrrrrdk', 'krrrrrrrrrdk', 'krrrrrrrrddk', '.krrrrrrrdk.', '..krrrrddk..', '...kkkkkk...'],
    ['.....kk.kkk.', '....krrkknk.', '...krrrrknk.', '..krrrrrrkk.', '.krrrrrrrrk.', 'krrrrrrrrrrk', 'kkkssssssskk', '.kslksskkks.', '.ksllsskmks.', '.ksssssknkk.', '.ksssssknkk.', '.kkkkkkkkkk.'],
    ['......kkkkk.', '.....kyyyk..', '....kywyk...', '...kywyk....', '..kyyyykkkk.', '.kyyyyyyyk..', '.kkkkyyyk...', '....kyyk....', '...kyyk.....', '...kyk......', '..kyk.......', '..kk........'],
    ['............', '.....kkkk...', '...kkwwwwk..', '..kwwwwwwwk.', '.kkwwwwwwwk.', 'kwwwwwwwwwkk', 'kwwwwwwwwwwk', 'kwgwwwggwwwk', 'kgggwggggwgk', '.kkkkkkkkkk.', '............', '............'],
    ['...kkkkkk...', '..krrwwrrk..', '.krrrwwrrrk.', 'krwwrrrrrwwk', 'krwwrrrrrwwk', 'krrrrwwrrrrk', 'kkkkkwwkkkkk', '...kssssk...', '...kskksk...', '...kssssk...', '...kssssk...', '....kkkk....'],
    ['............', '..kkkkkkkk..', '.klwlllllbk.', 'klwlllllllbk', 'kkkkkkkkkkkk', 'kbllklllkbbk', '.kbllkkkbbk.', '..kbllkbbk..', '...kblbbk...', '....kbbk....', '.....kk.....', '............'],
    ['kkkkkkkkkkkk', 'kbbbbyybbbbk', 'kbwbbyybbbbk', 'kbbbbyybbbbk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kbbbbyybbbbk', 'kbbbbyybbbbk', '.kbbbyybbbk.', '..kbbyybbk..', '...kkyykk...', '.....kk.....'],
    ['.....kk.....', '...kkppkk...', '..kppwpppk..', '.kppwwpqppk.', 'kpppwpppqppk', 'kpkkpkkpkkpk', 'kk..kkmk..kk', '.....km.....', '.....km.....', '...k.km.....', '...kkkm.....', '....kkk.....'],
    ['...kkkkkk...', '..kyyyyyyk..', '.kywwwwwwyk.', 'kywwwkkwwwyk', 'kywwwkkwwwyk', 'kywwwkkwwwyk', 'kywwwkkkkwyk', 'kywwwkkkkwyk', 'kywwwwwwwwyk', '.kywwwwwwyk.', '..kyyyyyyk..', '...kkkkkk...'],
    ['.....kk.....', '....kvvk....', '...kvvvvk...', '..kkvvvtkk..', '...kvvvvk...', '..kvvvvvtk..', '.kkkvvvtkkk.', '..kvvvvvvk..', '.kvvvvvvttk.', 'kkkkkkkkkkkk', '....knnk....', '....kkkk....']
  ];
  const sprite = (c, rader, x, y) => rader.forEach((rad, j) => [...rad].forEach((t, i) => { if (t !== '.') ruta(c, F[t], x + i, y + j, 1, 1); }));
  function bild(canvas, nr) { canvas.width = canvas.height = 14; sprite(canvas.getContext('2d'), BILD[nr], 1, 1); }

  /* ---------- Havet ---------- */
  /* Var en punkt hamnar: c är avståndet mellan två punkter och m marginalen */
  const matt = n => { const s = n.max - n.min, c = Math.max(9, Math.floor(160 / s)); return { c, m: (W - s * c) / 2, s }; };
  const plats = (n, x, y) => { const { c, m } = matt(n); return [m + (x - n.min) * c, W - m - (y - n.min) * c]; };
  function punkt(n, a, b) { const { c, m } = matt(n), x = Math.round((a - m) / c) + n.min, y = Math.round((W - m - b) / c) + n.min; return x < n.min || y < n.min || x > n.max || y > n.max ? null : [x, y]; }
  const minnen = {};
  function hav(c, n, steg) {
    const namn = n.id + steg; if (!minnen[namn]) { const d = minnen[namn] = document.createElement('canvas'); d.width = d.height = W; ritaHav(d.getContext('2d'), n, steg); }
    c.drawImage(minnen[namn], 0, 0);
  }
  function ritaHav(c, n, steg) {
    const r = fast(77); ruta(c, '#2C77BE', 0, 0, W, W);
    for (let i = 0; i < 26; i++) { const x = r() * W | 0, y = r() * W | 0, b = 14 + r() * 30 | 0; ruta(c, '#2A70B4', x, y, b, 5); ruta(c, '#2A70B4', x + 4, y - 3, b - 9, 11); }
    for (let i = 0; i < 90; i++) { const x = (r() * W | 0) + steg * 2, y = r() * W | 0; ruta(c, '#4C95D8', x, y, 4, 1); ruta(c, '#4C95D8', x + 4, y - 1, 2, 1); }
    const [x0, y0] = plats(n, n.min, n.min), [x1, y1] = plats(n, n.max, n.max), tatt = matt(n).c < 12, u = tatt ? 3 : 6;
    for (const jamn of [false, true]) for (let i = n.min; i <= n.max; i++) { if ((i % 2 === 0) !== jamn) continue; const [x, y] = plats(n, i, i), f = tatt && !jamn ? '#5C9FDC' : '#8FC1EE'; ruta(c, f, x, y1 - u, 1, y0 - y1 + 2 * u + 1); ruta(c, f, x0 - u, y, x1 - x0 + 2 * u + 1, 1); }
    const [ox, oy] = plats(n, 0, 0), vit = '#FFFFFF';
    ruta(c, K, ox - 1, y1 - 13, 4, y0 - y1 + 21); ruta(c, K, x0 - 7, oy - 1, x1 - x0 + 21, 4);                                                         // axlarna med mörk kant
    ruta(c, vit, ox, y1 - 12, 2, y0 - y1 + 19); ruta(c, vit, x0 - 6, oy, x1 - x0 + 19, 2);
    [0, 1, 2].forEach(i => { ruta(c, vit, ox - 1 - i, y1 - 13 + i, 4 + i * 2, 1); ruta(c, vit, x1 + 13 - i, oy - 1 - i, 1, 4 + i * 2); });
    for (let a = n.min; a <= n.max; a++) for (let b = n.min; b <= n.max; b++) { const [x, y] = plats(n, a, b); if (tatt) ruta(c, '#D9ECFF', x, y, 1, 1); else ruta(c, '#D9ECFF', x - 1, y - 1, 3, 3); }
  }
  /* Siffrorna ritas ovanpå skeppen, så att axlarna alltid går att läsa */
  function siffror(c, n) {
    const [x1, y1] = plats(n, n.max, n.max), [ox, oy] = plats(n, 0, 0), vit = '#FFFFFF';
    const skugga = (s, x, y) => { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => text(c, s, x + a, y + b, K)); text(c, s, x, y, vit); };
    const tatt = matt(n).c < 12; if (tatt) { skugga('x', x1 + 7, oy - 12); skugga('y', ox + 6, y1 - 13); } else { skugga('x', x1 + 12, oy - 13); skugga('y', ox + 7, y1 - 17); }
    for (let i = n.min; i <= n.max; i++) {
      const [x, y] = plats(n, i, i); if (i === 0) { skugga('0', ox - (tatt ? 8 : 10), oy + (tatt ? 4 : 6)); continue; }
      if (tatt) {                                                                      // stora havet: vartannat tal, med smalare etta
        if (i % 2) continue; const s = String(Math.abs(i)), b = s === '10' ? 10 : 5, skriv = (a, d) => { if (i < 0) { ruta(c, K, a - 5, d + 2, 5, 3); ruta(c, vit, a - 4, d + 3, 3, 1); } if (b === 10) { skugga('1', a - 1, d); skugga('0', a + 5, d); } else skugga(s, a, d); };
        skriv(x - (b === 10 ? 4 : 2), oy + 4); skriv(ox - 4 - b, y - 3); continue;
      }
      const s = String(Math.abs(i)); skugga(s, x - 2, oy + 6); skugga(s, ox - 11, y - 3); if (i < 0) { ruta(c, K, x - 8, oy + 8, 5, 3); ruta(c, vit, x - 7, oy + 9, 4, 1); ruta(c, K, ox - 17, y - 1, 5, 3); ruta(c, vit, ox - 16, y, 4, 1); }
    }
  }

  /* ---------- Skeppen, sedda uppifrån. Varje punkt har ett eget märke: segel, kanontorn, fönster eller puckel ---------- */
  const MODELLER = ['Segelskepp', 'Vikingaskepp', 'Krigsfartyg', 'Ubåt', 'Sjöorm'];
  const gra = f => { const [a, b, d] = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)), l = (a * .3 + b * .6 + d * .1) / 255, v = Math.round(38 + l * 105); return `rgb(${v},${v - 6},${v + 14})`; };
  function skepp(c, n, s, vem, lagets = {}) { const [px, py] = plats(n, s.x, s.y); skrov(c, px, py, s.l, matt(n).c, s.r, s.m || 0, vem, lagets); }
  function skrov(c, px, py, l, cell, r, m, vem, lagets) {
    const langd = (l - 1) * cell, B = lagets.sankt, lit = cell < 12, H = lit ? 3 : 6, ut = lit ? 4 : 8;
    const d = (f, t, u, b, h) => { if (B && f[0] === '#' && f !== K) f = gra(f); if (r) ruta(c, f, px + u, py - t - b + 1, h, b); else ruta(c, f, px + t, py + u, b, h); };     // t längs skeppet, u tvärs över
    const [acc, morkA, ljusA] = vem ? ['#FF7DB0', '#C73A74', '#FFD3E3'] : ['#5CC9C2', '#1F7F79', '#D9F6F3'], fran = -ut, till = langd + ut + 1;
    if (lagets.fel) d('#E8443A', fran - 1, -H - 2, till - fran + 2, 2 * H + 5);
    /* halva bredden vid t: spets i fören, och beroende på modell platt, spetsig eller rund akter */
    const spets = lit ? 4 : 9, halv = t => {
      const f = till - t, a = t - fran + 1; let h = H;
      if (m === 3) { const e = Math.min(f, a); h = lit ? [0, 1, 2][e] ?? 3 : [0, 2, 4, 5][e] ?? 6; }
      else { if (f < spets) h = Math.min(h, Math.ceil(f * H / spets)); if (m === 1 && a < spets) h = Math.min(h, Math.ceil(a * H / spets)); else if (a < 3) h = Math.min(h, H - 3 + a); }
      return h;
    };
    if (m === 4) {                                                                       // sjöormen: en puckel på varje punkt, huvud i fören och svans i aktern
      const R = lit ? 3 : 7, boll = (t, q, f, g) => { for (let u = -q; u <= q; u++) { const b = Math.round(Math.sqrt(q * q + q * .6 - u * u)); d(K, t - b, u, 2 * b + 1, 1); if (Math.abs(u) < q) d(u < 0 ? f : g, t - b + 1, u, 2 * b - 1, 1); } };
      for (let t = fran; t < till - 2; t++) { const h = Math.min(lit ? 1 : 3, t - fran); d(K, t, -h - 1, 1, 2 * h + 3); d(morkA, t, -h, 1, 2 * h + 1); }
      for (let i = 0; i < l; i++) { const t = i * cell; boll(t, R, acc, morkA); if (lit) d(ljusA, t, -1, 1, 1); else { d(ljusA, t - 3, -5, 4, 1); d('#FDD04E', t - 1, -2, 3, 5); d(K, t, 0, 1, 1); } }
      const t = langd + (lit ? 2 : 5); if (!lit) { boll(t + 1, 5, acc, acc); d('#FFFFFF', t + 1, -4, 3, 3); d('#FFFFFF', t + 1, 2, 3, 3); d(K, t + 3, -3, 1, 1); d(K, t + 3, 3, 1, 1); } else { d(K, t, -2, 3, 5); d(acc, t, -1, 2, 3); d(K, t + 1, -1, 1, 1); d(K, t + 1, 1, 1, 1); }
      return;
    }
    const [skal, dack, linje] = [['#A9672F', '#C98A4C', '#A9672F'], ['#7A4524', '#A9672F', '#7A4524'], ['#77809C', '#B9C0D0', '#9AA2BC'], ['#E0A41E', '#FDD04E', '#E0A41E']][m];
    for (let t = fran; t < till; t++) d('rgba(16,20,60,.35)', t, -halv(t) + 2, 1, 2 * halv(t) + 1);
    for (let t = fran; t < till; t++) {
      const h = halv(t); d(K, t, -h, 1, 2 * h + 1); if (h < 2 || t === fran || t === till - 1) continue;
      d(skal, t, -h + 1, 1, 2 * h - 1); if (h > 2) d(dack, t, -h + 2, 1, 2 * h - 3);
      if (!lit && h > 3 && m < 2) { d(linje, t, 0, 1, 1); if (((t % 5) + 5) % 5 === 0) d(linje, t, -h + 2, 1, 2 * h - 3); }
      if (m === 1 && !lit && h > 4 && t % 4 === 0) { d(t % 8 ? '#FDD04E' : acc, t - 1, -h, 2, 2); d(t % 8 ? '#FDD04E' : acc, t - 1, h - 1, 2, 2); }
    }
    if (m === 1) { const t = langd + ut - 1; d('#FDD04E', t, 0, 2, 1); if (!lit) d('#FDD04E', t - 1, -1, 2, 3); }
    if (m === 3 && !lit) { const t = langd / 2 | 0; d(K, t - 5, -3, 11, 7); d(acc, t - 4, -2, 9, 5); d(ljusA, t - 4, -2, 9, 1); }
    for (let i = 0; i < l; i++) {
      const t = i * cell;
      if (lit) { if (m === 0) { d(K, t - 1, -4, 3, 9); d(vem ? ljusA : '#FFFFFF', t, -3, 1, 7); d(acc, t, -1, 1, 3); } else if (m === 1) { d(K, t - 1, -4, 3, 9); d('#FFFFFF', t, -3, 1, 7); [-3, -1, 1, 3].forEach(u => d(morkA, t, u, 1, 1)); } else if (m === 2) { d(K, t - 1, -1, 3, 3); d(acc, t, 0, 1, 1); d(K, t + 2, 0, 2, 1); } else { d(K, t - 1, -1, 3, 3); d(ljusA, t, 0, 1, 1); } continue; }
      if (m === 0) { const seg = vem ? '#FF7DB0' : '#FDF6E0', ljus = vem ? '#FFD3E3' : '#FFFFFF', strim = vem ? '#C73A74' : '#2FA7A0'; d(K, t - 3, -8, 6, 17); d(K, t + 2, -6, 2, 13); d(seg, t - 2, -7, 4, 15); d(seg, t + 2, -5, 1, 11); d(ljus, t - 2, -7, 1, 15); d(strim, t - 2, -4, 5, 2); d(strim, t - 2, 3, 5, 2); d(K, t - 1, -1, 3, 3); }
      else if (m === 1) { d(K, t - 3, -8, 6, 17); d(K, t + 2, -6, 2, 13); for (let u = -7; u < 8; u++) d(((u + 7) / 3 | 0) % 2 ? '#FFFFFF' : morkA, t - 2, u, Math.abs(u) < 6 ? 5 : 4, 1); d(K, t - 1, -1, 3, 3); }
      else if (m === 2) { d(K, t + 2, -3, 8, 3); d(K, t + 2, 1, 8, 3); d('#77809C', t + 3, -2, 6, 1); d('#77809C', t + 3, 2, 6, 1); d(K, t - 4, -4, 8, 9); d(acc, t - 3, -3, 6, 7); d(ljusA, t - 3, -3, 6, 1); d(ljusA, t - 3, -3, 1, 7); d(morkA, t - 1, -1, 3, 3); }
      else { d(K, t - 3, -3, 7, 7); d('#FFFFFF', t - 2, -2, 5, 5); d('#A9D4FF', t - 1, -1, 4, 4); d(K, t, 0, 1, 1); }
    }
  }
  /* Liten bild av en modell till knapparna */
  function modell(canvas, m, l = 2) { canvas.width = 20 * l + 2; canvas.height = 22; skrov(canvas.getContext('2d'), 10, 10, l, 20, 0, m, 0, {}); }

  /* ---------- Märken ---------- */
  function bom(c, x, y, lit) { if (lit) { ruta(c, K, x - 1, y - 1, 3, 3); [[-1, -2, 3, 1], [-1, 2, 3, 1], [-2, -1, 1, 3], [2, -1, 1, 3]].forEach(([a, b, l, h]) => ruta(c, '#D9ECFF', x + a, y + b, l, h)); ruta(c, '#2C77BE', x - 1, y - 1, 3, 3); return; } [[-2, -5, 5, 1], [-2, 5, 5, 1], [-5, -2, 1, 5], [5, -2, 1, 5], [-4, -4, 2, 2], [3, -4, 2, 2], [-4, 3, 2, 2], [3, 3, 2, 2]].forEach(([a, b, l, h]) => ruta(c, '#FFFFFF', x + a, y + b, l, h)); ruta(c, K, x - 1, y - 1, 3, 3); }
  function traff(c, x, y, steg = 0, lit) {
    if (lit) { ['..kkk..', steg ? '.krkrk.' : '.kkrrk.', 'krrorrk', 'kroyork', 'kroywrk', '.krork.', '..kkk..'].forEach((rad, j) => [...rad].forEach((p, i) => { if (p !== '.') ruta(c, F[p], x - 3 + i, y - 3 + j, 1, 1); })); return; }
    const el = steg ? ['.....r......', '..r..rr..r..', '...r.ror.r..', '..rrroorrr..', '.rroooyorr..', '.rroyyyoorr.', 'rroyywyyorr.', 'rroywwwyorr.', '.rroywyyorr.', '.rrooyyorr..', '..rrroorr...', '....rrr.....'] : ['....r....r..', '..r.rr...r..', '..rrror.rr..', '...roorrrr..', '.rrooyoorr..', '.rroyyyoorr.', 'rrooywyyorr.', 'rroyywwyorr.', '.rroywwyorr.', '.rrooyyoorr.', '..rrroorrr..', '....rrrr....'];
    [[-1, 0], [1, 0], [0, 1], [0, -1]].forEach(([a, b]) => el.forEach((rad, j) => [...rad].forEach((t, i) => { if (t !== '.') ruta(c, K, x - 5 + i + a, y - 6 + j + b, 1, 1); }))); sprite(c, el, x - 5, y - 6);
  }
  /* Sikte med fyra hörn, q pixlar ut från punkten */
  function ring(c, x, y, f, q = 9) {
    const a = q > 7 ? 6 : 4, h = []; [-1, 1].forEach(i => [-1, 1].forEach(j => { h.push([i < 0 ? -q : q - a + 1, j < 0 ? -q : q - 1, a, 2], [i < 0 ? -q : q - 1, j < 0 ? -q : q - a + 1, 2, a]); }));
    h.forEach(([s, t, b, g]) => ruta(c, K, x + s - 1, y + t - 1, b + 2, g + 2)); h.forEach(([s, t, b, g]) => ruta(c, f, x + s, y + t, b, g));
  }
  /* Tunna hjälplinjer från punkten till axlarna */
  function linjer(c, n, x, y) { const [a, b] = plats(n, x, y), [ox, oy] = plats(n, 0, 0); ruta(c, '#FDD04E', Math.min(a, ox), b, Math.abs(a - ox) + 1, 1); ruta(c, '#FDD04E', a, Math.min(b, oy), 1, Math.abs(b - oy) + 1); }
  /* Kulan faller i en båge och ger en kaskad. del går från 0 till 1 */
  function skott(c, x, y, del, blevTraff) {
    if (del < .6) { const d = del / .6, sx = x < W / 2 ? W + 6 : -6, a = Math.round(sx + (x - sx) * d), h = Math.round(80 * 4 * d * (1 - d) * .6), b = Math.round(W + 6 + (y - W - 6) * d), s = 2 + Math.round(3 * 4 * d * (1 - d)); ruta(c, 'rgba(16,20,60,.4)', a - 2, b, 5, 2); ruta(c, K, a - s, b - h - s + 1, 2 * s + 1, 2 * s - 1); ruta(c, K, a - s + 1, b - h - s, 2 * s - 1, 2 * s + 1); ruta(c, '#fff', a - s + 2, b - h - s + 2, 1, 1); return; }
    const d = (del - .6) / .4, r = Math.round(3 + 12 * d), f = blevTraff ? ['#FDD04E', '#E8443A', '#FFFFFF'] : ['#FFFFFF', '#A9D4FF', '#FFFFFF'];
    for (let i = 0; i < 12; i++) { const v = i * Math.PI / 6, u = i % 2 ? r : r * .55, z = d < .4 ? 5 : d < .75 ? 4 : 3; ruta(c, f[i % 3], Math.round(x + Math.cos(v) * u) - 1, Math.round(y + Math.sin(v) * u - 8 * Math.sin(d * Math.PI)) - 1, z, z); }
    if (d < .5) ruta(c, f[0], x - 3, y - 3, 7, 7);
  }

  function titel(canvas) { const s = 'SÄNKA SKEPP', c = canvas.getContext('2d'); canvas.width = s.length * 6 + 3; canvas.height = 12; text(c, s, 2, 4, K); [...s].forEach((t, i) => text(c, t, 1 + i * 6, 3, i < 5 ? '#FFFFFF' : '#FDD04E')); }
  /* Bakgrunden på startsidan: hav, en ö och två skepp */
  function vy(canvas, b, h) {
    canvas.width = b; canvas.height = h; const c = canvas.getContext('2d'), r = fast(31); ruta(c, '#2C77BE', 0, 0, b, h);
    for (let i = 0; i < b * h / 900; i++) { const x = r() * b | 0, y = r() * h | 0, l = 14 + r() * 30 | 0; ruta(c, '#2A70B4', x, y, l, 5); ruta(c, '#2A70B4', x + 4, y - 3, l - 9, 11); }
    for (let i = 0; i < b * h / 420; i++) { const x = r() * b | 0, y = r() * h | 0; ruta(c, '#4C95D8', x, y, 4, 1); ruta(c, '#4C95D8', x + 4, y - 1, 2, 1); }
  }
  return { W, MODELLER, modell, linjer, tatt: n => matt(n).c < 12, plats, punkt, hav, siffror, skepp, bom, traff, ring, skott, bild, titel, vy };
})();
