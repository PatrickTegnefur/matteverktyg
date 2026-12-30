/* Spelhallen: en bild till varje spel, 72 × 54 pixlar. t är bildens takt: 0 är stillbilden, och den ökar när spelet är markerat. */
const Bilder = (() => {
  const { K, ruta, text, gras, hav, himmel, tarning } = PX, W = 72, H = 54, GUL = '#FDD04E';
  const vag = (t, a, l) => Math.round(Math.sin(t / l) * a);
  /* En fylld ellips med mörk kant */
  function boll(c, x, y, a, b, f, kant = K) { for (const [d, g] of [[1, kant], [0, f]]) { if (!g) continue; const A = a + d, B = b + d; for (let j = -B; j <= B; j++) { const w = Math.round(A * Math.sqrt(Math.max(0, 1 - (j / (B + .4)) ** 2))); ruta(c, g, x - w, y + j, 2 * w + 1, 1); } } }
  const lada = (c, f, x, y, b, h, ljus, mork) => { ruta(c, K, x, y, b, h); ruta(c, f, x + 1, y + 1, b - 2, h - 2); if (ljus) ruta(c, ljus, x + 1, y + 1, b - 2, 1); if (mork) ruta(c, mork, x + 1, y + h - 3, b - 2, 2); };
  function figur(c, nr, i, x, y) { for (const m of Pixel.FIGURER[nr].rita(i).matchAll(/x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="3" fill="([^"]+)"/g)) ruta(c, m[4], x + m[1] / 3, y + m[2] / 3, m[3] / 3, 1); }
  function stor(c, s, x, y, f) { const d = document.createElement('canvas'); d.width = s.length * 6; d.height = 8; text(d.getContext('2d'), s, 0, 0, f); c.imageSmoothingEnabled = false; c.drawImage(d, x, y, d.width * 2, 16); }
  function flagga(c, x, y, f, t = 0) { ruta(c, K, x, y, 2, 15); ruta(c, K, x + 2, y, 10, 8); ruta(c, f, x + 2, y + 1, 9, 6); ruta(c, '#fff', x + 2 + (t >> 2) % 3 * 3, y + 1, 2, 6); }
  function mynt(c, x, y, f, l) { boll(c, x, y, 4, 4, f); ruta(c, l, x - 2, y - 2, 2, 4); }

  return {
    loppet(c, t) {
      gras(c, 0, 0, W, H); const stig = (x, y, b, h) => { ruta(c, '#C9A765', x - 1, y - 1, b + 2, h + 2); }, sand = (x, y, b, h) => ruta(c, '#F0DFA8', x, y, b, h), S = [[0, 38, 64, 10], [54, 20, 10, 28], [14, 20, 50, 10]];
      S.forEach(q => stig(...q)); S.forEach(q => sand(...q)); for (let x = 9; x < 54; x += 9) { ruta(c, '#D9BE82', x, 38, 1, 10); ruta(c, '#D9BE82', x + 14, 20, 1, 10); }
      flagga(c, 17, 11, '#E8443A', t); const h = t % 6 < 3 ? 0 : 2; figur(c, 0, 0, 25 + Math.floor(t / 6) % 3 * 3, 46 - h); figur(c, 5, 1, 46, 28 - (h ? 0 : t ? 2 : 0));
      lada(c, '#fff', 33, 0, 39, 13); [[0, 0], [4, 0], [1, 1], [3, 1], [2, 2], [1, 3], [3, 3], [0, 4], [4, 4]].forEach(([a, b]) => ruta(c, '#B92F68', 45 + a, 5 + b, 1, 1)); text(c, '3', 38, 3, K); text(c, '+2', 53, 3, K);
    },
    narmast(c, t) {
      ruta(c, '#6E4526', 0, 0, W, H); ruta(c, '#A9713F', 2, 2, W - 4, H - 4); ruta(c, '#6E4526', 4, 4, W - 8, H - 8); ruta(c, '#2C5A4C', 5, 5, W - 10, H - 10); for (let i = 0; i < 9; i++) ruta(c, '#37695A', 8 + i * 6, 9 + (i * 17) % 34, 8, 1);
      stor(c, '1000', 13, 8, GUL); const s = ['9', '6', String(1 + (t >> 1) % 6)]; s.forEach((q, i) => { const x = 10 + i * 13; ruta(c, '#F6F4EC', x, 28, 11, 15); ruta(c, '#2C5A4C', x + 1, 29, 9, 13); text(c, i === 2 && !t ? '?' : q, x + 3, 32, '#F6F4EC'); });
      const d = document.createElement('canvas'); tarning(d, t ? 1 + (t >> 1) % 6 : 4); c.imageSmoothingEnabled = false; c.save(); c.translate(59, 38 - (t % 4 < 2 ? 0 : t ? 2 : 0)); c.rotate(t ? vag(t, 3, 1.5) / 14 : .12); c.drawImage(d, -11, -11, 22, 22); c.restore();
    },
    fyra(c, t) {
      ruta(c, '#2A1A5E', 0, 0, W, H); for (let i = 0; i < 26; i++) ruta(c, '#5B3FA8', (i * 29) % W, (i * 17) % H, 1, 1); lada(c, '#3F86DC', 7, 3, 58, 48, '#8FC1EE', '#2F74C4');
      const M = ['.....', '.r.yr', 'ryyr.', 'yryry'].map(q => [...q]); M[0][4] = 'y'; M[1][3] = 'y'; M[2][2] = 'y'; M[3][1] = 'y'; M[3][2] = 'r';
      M.forEach((r, j) => r.forEach((q, i) => { const x = 14 + i * 11, y = 10 + j * 11, rad = i + j === 4 && q === 'y'; if (q === '.') boll(c, x, y, 4, 4, '#1F2A5C', '#2F74C4'); else mynt(c, x, y, q === 'y' ? (rad && t % 6 > 2 ? '#FFFFFF' : GUL) : '#EC6095', q === 'y' ? '#FFF3B8' : '#FFD3E3'); }));
    },
    pricka(c, t) {
      himmel(c, W, 16, 5); ruta(c, '#4C95D8', 0, 16, W, 38); ruta(c, '#3A7FC6', 0, 27, W, 27); ruta(c, '#2C68AC', 0, 39, W, 15); ruta(c, '#F0DFA8', 0, 49, W, 5); ruta(c, '#CDAE74', 0, 49, W, 1);
      ruta(c, '#fff', 0, 16, W, 1); for (let x = 6; x < W; x += 6) ruta(c, '#fff', x, 16, 1, x % 30 === 6 ? 6 : 3); text(c, '0', 4, 24, '#fff'); text(c, '1', 64, 24, '#fff');
      const x = 38 + vag(t, 7, 5), y = 17 + (t % 8 > 3 ? 1 : 0); ruta(c, '#F6F4EC', x, y, 1, 20 + (t ? vag(t, 4, 4) : 0)); lada(c, '#E8443A', x - 11, y - 6, 23, 7, '#FF8A7E'); ruta(c, K, x - 9, y + 1, 19, 1); lada(c, '#F6F4EC', x - 5, y - 12, 9, 7); ruta(c, '#4C95D8', x - 3, y - 10, 3, 3);
      lada(c, '#8A5228', 40, 41, 17, 11, '#B97A44'); ruta(c, GUL, 40, 45, 17, 2); ruta(c, K, 47, 44, 3, 4); ruta(c, GUL, 48, 45, 1, 2); if (t % 6 > 2) { ruta(c, '#fff', 59, 38, 1, 5); ruta(c, '#fff', 57, 40, 5, 1); }
      [[14, 36], [24, 43]].forEach(([a, b], i) => { const f = a + (i ? -1 : 1) * vag(t, 4, 6); ruta(c, '#FF8059', f, b, 6, 3); ruta(c, '#FF8059', f + (i ? 6 : -2), b - 1, 2, 5); ruta(c, K, f + (i ? 1 : 4), b + 1, 1, 1); });
    },
    skepp(c, t) {
      hav(c, W, H, 9); for (let x = 5; x < W; x += 12) ruta(c, '#6FB0E8', x, 0, 1, H); for (let y = 6; y < H; y += 12) ruta(c, '#6FB0E8', 0, y, W, 1);
      const y = t % 10 > 4 ? 1 : 0; ruta(c, K, 9, 32 + y, 47, 2); for (let i = 0; i < 10; i++) { ruta(c, K, 9 + i, 33 + y + i, 47 - i * 2 + 2, 1); ruta(c, i > 6 ? '#C42C1A' : i > 5 ? '#fff' : '#77809C', 11 + i, 33 + y + i, 43 - i * 2 + 2, 1); } lada(c, '#B9C0D0', 20, 23 + y, 26, 10, '#E3E8F4'); lada(c, '#E8443A', 25, 11 + y, 7, 13); lada(c, '#E8443A', 35, 14 + y, 7, 10); ruta(c, K, 25, 14 + y, 7, 2);[23, 29, 35, 41].forEach(a => ruta(c, K, a, 27 + y, 3, 3)); ruta(c, K, 47, 28 + y, 9, 3);
      const r = 5 + (t ? t % 4 : 2); boll(c, 58, 14, r + 2, r + 2, '#FF8059'); boll(c, 58, 14, r - 1, r - 1, GUL, null); boll(c, 58, 14, 2, 2, '#fff', null); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => ruta(c, '#E8443A', 58 + a * (r + 3) - 1, 14 + b * (r + 2) - 1, 3, 3));
    },
    on(c, t) {
      hav(c, W, H, 4 + (t >> 2) % 3); const f = (g, m) => { ruta(c, g, 8 - m, 7 - m, 56 + 2 * m, 40 + 2 * m); ruta(c, g, 12 - m, 4 - m, 46 + 2 * m, 46 + 2 * m); ruta(c, g, 5 - m, 12 - m, 62 + 2 * m, 28 + 2 * m); }; f('#8FC1EE', 2); f('#F0DFA8', 0); f('#62B84F', -3);
      for (let i = 0; i < 14; i++) ruta(c, '#4FA243', 12 + (i * 23) % 48, 10 + (i * 13) % 32, 2, 1); const mark = (i, x, y, b, h) => { const s = PX.SPELARE[i]; ruta(c, K, x, y, b, h); ruta(c, s.bas, x + 1, y + 1, b - 2, h - 2); for (let a = x + 3; a < x + b - 3; a += 5) for (let d = y + 3; d < y + h - 3; d += 5) ruta(c, s.ljus, a, d, i ? 2 : 3, i ? 3 : 1); };
      mark(0, 10, 27, 17, 17); mark(0, 26, 32, 17, 12); if (t % 12 < 9) mark(0, 14, 16, 12, 12); mark(1, 44, 9, 18, 17); mark(1, 34, 9, 11, 12); if (!t || t % 12 > 3) mark(1, 50, 25, 12, 12); flagga(c, 17, 25, '#CFE3FB', t); flagga(c, 51, 6, '#FFD3E3', t);
    },
    gris(c, t) {
      ruta(c, '#F7A93B', 0, 0, W, H); for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 2) { const v = Math.atan2(y - 30, x - 36) + t * .05; if (Math.floor(v / (Math.PI / 8) + 32) % 2) ruta(c, '#FDC65C', x, y, 2, 1); }
      const y = 33 - (t % 8 > 3 ? 1 : 0), ro = '#FF9DB8', mo = '#E8708F', ly = '#FFC4D4';
      [-1, 1].forEach(k => { for (let i = 0; i < 9; i++) { ruta(c, K, 36 + k * 15 - 5 + (k > 0 ? 0 : 0) + (k * i >> 2), y - 18 + i, 10, 2); } ruta(c, mo, 36 + k * 15 - 3, y - 16, 6, 8); });
      boll(c, 36, y, 20, 15, ro); ruta(c, ly, 24, y - 10, 12, 2); boll(c, 36, y + 5, 9, 5, ly); [31, 38].forEach(x => ruta(c, '#7A3348', x, y + 3, 3, 5)); [25, 44].forEach(x => { if (t % 14 === 9) ruta(c, K, x - 1, y - 2, 5, 1); else { ruta(c, K, x, y - 5, 4, 6); ruta(c, '#fff', x + 1, y - 4, 1, 2); } }); [20, 48].forEach(x => ruta(c, mo, x, y + 3, 5, 3));
      const d = y - 14; ruta(c, K, 23, d - 5, 27, 7); [[23, -13], [34, -16], [45, -13]].forEach(([x, h]) => { ruta(c, K, x - 1, d + h, 7, 14); ruta(c, GUL, x, d + h + 4, 5, 9); ruta(c, '#E8443A', x + 1, d + h + 1, 3, 3); }); ruta(c, GUL, 24, d - 5, 25, 5); ruta(c, '#FFF3B8', 24, d - 5, 25, 1); ruta(c, '#C98A1E', 24, d - 1, 25, 2); [28, 36, 44].forEach((x, i) => ruta(c, i === 1 ? '#5B9BE6' : '#38A35A', x - 1, d - 3, 3, 2));
      for (let i = 0; i < 9; i++) { const x = 4 + i * 8, h = 50 - (i % 2) * 3 - (i === 0 || i === 8 ? 4 : 0); mynt(c, x, h, GUL, '#FFF3B8'); } if (t % 6 > 2) { ruta(c, '#fff', 57, 8, 1, 7); ruta(c, '#fff', 54, 11, 7, 1); }
    },
    drag(c, t) {
      himmel(c, W, 32, 8); for (let x = -8; x < W; x += 26) boll(c, x + 14, 34, 16, 9, '#7CCB60', null); gras(c, 0, 32, W, 22); ruta(c, '#6E4526', 26, 41, 20, 6); ruta(c, '#8A5A33', 27, 41, 18, 4); const s = vag(t, 4, 2.5);
      ruta(c, K, 20 + s, 34, 33, 4); ruta(c, '#D9A860', 20 + s, 35, 33, 2); for (let i = 0; i < 8; i++) ruta(c, '#A9713F', 21 + s + i * 4, 35, 1, 2); figur(c, 2, 0, 13 + s, 44); figur(c, 5, 1, 59 + s, 44); lada(c, GUL, 34 + s, 30, 5, 12);
      ruta(c, '#fff', 4, 50, 64, 1); for (let x = 6; x < 70; x += 6) ruta(c, '#fff', x, x === 36 ? 47 : 49, 1, x === 36 ? 7 : 3); [[3, '−', '#2F74C4'], [58, '+', '#B92F68']].forEach(([x, s, f]) => { lada(c, '#fff', x, 3, 11, 11); text(c, s, x + 3, 5, f); });
    },
    mur(c, t) {
      ruta(c, '#2A2D6E', 0, 0, W, H); ruta(c, '#5A3F94', 0, 12, W, 42); ruta(c, '#B05A9A', 0, 24, W, 30); ruta(c, '#F58A6B', 0, 34, W, 20); boll(c, 15, 34, 8, 8, '#FDD785', null); PX.gras(c, 0, 48, W, 6);
      const sten = (n, x, y, b, i) => { const f = [['#5B9BE6', '#CFE3FB', '#2F74C4'], ['#EC6095', '#FFD3E3', '#B92F68'], [GUL, '#FFF3B8', '#C98A1E']][i]; lada(c, f[0], x, y, b, 21, f[1], f[2]); const m = x + (b >> 1); text(c, '1', m - 2, y + 2, K); ruta(c, K, m - 4, y + 10, 9, 1); text(c, String(n), m - 2, y + 12, K); };
      const y = t ? Math.min(9, (t % 16) - 5 | 0) : 2; sten(2, 6, 30, 31, 0); sten(4, 36, 30, 16, 2); sten(4, 51, 30, 16, 1); sten(2, 6, 10, 31, 1); sten(4, 36, 10, 16, 0); if (!t || t % 16 > 3) sten(4, 51, y + (y > 8 ? 1 : 0), 16, 2);
      for (let x = 4; x < 70; x += 12) ruta(c, '#4C9A40', x, 50, 5, 1);
    },
    pris(c, t) {
      ruta(c, '#2D2275', 0, 0, W, H); for (let x = 0; x < W; x += 12) ruta(c, '#3A2A86', x, 0, 6, 44); ruta(c, '#8A5A33', 0, 44, W, 10); ruta(c, '#B97A44', 0, 44, W, 1); const b = t ? 11 + vag(t, 3, 5) : 11;
      [0, 1].forEach(s => { for (let i = 0; i < b; i++) ruta(c, i % 5 < 1 ? '#7A1626' : i % 5 < 3 ? '#C93A48' : '#E05A64', s ? W - 1 - i : i, 0, 1, 50); ruta(c, K, s ? W - b - 1 : b, 0, 1, 50); }); for (let x = 0; x < W; x += 9) boll(c, x + 4, 2, 4, 4, '#C93A48', '#7A1626');
      lada(c, '#5A3F94', 21, 38, 30, 11, '#7A5CC0', '#452E78'); boll(c, 36, 27, 10, 9, '#E8443A'); ruta(c, K, 25, 31, 30, 7); ruta(c, '#A82626', 37, 32, 17, 4); ruta(c, '#E8443A', 26, 31, 20, 3); ruta(c, '#FF8A7E', 30, 21, 5, 2); ruta(c, K, 34, 15, 4, 2);
      const y = 11 + (t ? vag(t, 2, 2) : 0); lada(c, GUL, 41, y, 18, 13, '#FFF3B8'); text(c, t % 12 > 7 ? '%' : '?', 48, y + 3, K); ruta(c, K, 43, y + 5, 2, 2);
    },
    rekord(c, t) {
      himmel(c, W, 30, 6); for (let x = 0; x < W; x += 2) ruta(c, '#6FBF8A', x, 25 - Math.round(Math.sin((x + t) / 9) * 3), 2, 14); ruta(c, '#62B84F', 0, 31, W, 23); ruta(c, '#9C4A28', 0, 34, W, 18); ruta(c, '#C9683C', 0, 35, W, 16); for (let i = 0; i < 7; i++) ruta(c, '#fff', ((i * 12 - t * 3) % 84 + 84) % 84 - 8, 43, 7, 1);
      c.globalAlpha = .55; figur(c, 0, 0, 17 + (t ? vag(t, 4, 6) : 0), 46 - (t % 4 > 1 ? 1 : 0)); c.globalAlpha = 1; figur(c, 0, 0, 42, 50 - (t % 4 < 2 && t ? 2 : 0)); [[29, 41], [26, 45], [28, 48]].forEach(([x, y], i) => ruta(c, '#fff', x - (t + i) % 3, y, 4, 1));
      ruta(c, K, 58, 3, 5, 4); boll(c, 60, 15, 8, 8, '#F6F4EC'); ruta(c, '#E8443A', 60, 15, 1, 1); const v = t * .35 - 1.5; for (let i = 0; i < 7; i++) ruta(c, '#E8443A', 60 + Math.round(Math.cos(v) * i), 15 + Math.round(Math.sin(v) * i), 1, 1); [[60, 8], [60, 22], [53, 15], [67, 15]].forEach(([x, y]) => ruta(c, K, x, y, 1, 1));
    },
    tjugofyra(c, t) {
      ruta(c, '#3B3560', 0, 0, W, H); for (let y = 0; y < 42; y += 7) for (let x = (y / 7 % 2) * -7; x < W; x += 14) ruta(c, '#474073', x, y, 13, 6); ruta(c, K, 0, 42, W, 1); ruta(c, '#A9713F', 0, 43, W, 11); ruta(c, '#C98A55', 0, 43, W, 2);
      ruta(c, K, 24, 2, 24, 4); ruta(c, '#F6F4EC', 25, 3, 22, 2); for (let y = 6; y < 47; y++) { const w = y < 15 ? 7 : Math.min(25, 7 + Math.round((y - 14) * 1.05)); ruta(c, K, 36 - w - 1, y, 2 * w + 2, 1); ruta(c, y > 21 ? '#FDD04E' : '#E8F4FA', 36 - w, y, 2 * w, 1); if (y > 21) ruta(c, '#C98A1E', 36 + w - 4, y, 4, 1); ruta(c, '#fff', 36 - w + 1, y, 2, 1); } ruta(c, K, 10, 47, 52, 2);
      ruta(c, '#FFF3B8', 23, 22, 27, 2); for (let i = 0; i < 5; i++) { const y = 24 - (i * 5 + t) % 20; ruta(c, i % 2 ? '#FDD04E' : '#FFF3B8', 31 + i * 7 % 11, y, 2, 2); } stor(c, '24', 25, 29, K);
    },
    hogst(c, t) {
      ruta(c, '#4A4668', 0, 0, W, H); for (let y = 0; y < H; y += 8) for (let x = (y / 8 % 2) * -8; x < W; x += 16) ruta(c, '#5B5682', x, y, 15, 7);
      [[5, '#5B9BE6', '8', '3'], [41, '#EC6095', '5', '9']].forEach(([x, f, a, b], i) => { const y = i ? 19 : 16; ruta(c, 'rgba(20,12,60,.4)', x + 2, y + 2, 26, 35); ruta(c, K, x, y, 26, 35); ruta(c, f, x + 1, y + 1, 24, 33); ruta(c, '#F6F4EC', x + 3, y + 3, 20, 29); text(c, a, x + 11, y + 6, K); ruta(c, K, x + 6, y + 17, 14, 1); text(c, b, x + 11, y + 21, K); });
      const y = 5 - (t && t % 8 < 4 ? 1 : 0); [[9, 0], [17, -2], [25, 0]].forEach(([x, d]) => { ruta(c, K, x - 1, y + d - 1, 5, 8); ruta(c, GUL, x, y + d, 3, 7); }); ruta(c, K, 7, y + 5, 23, 5); ruta(c, GUL, 8, y + 5, 21, 4); [[11, '#E8443A'], [18, '#66C7C2'], [24, '#EC6095']].forEach(([x, f]) => ruta(c, f, x, y + 6, 2, 2));
    },
    stenen(c, t) {
      ruta(c, '#8CCBF2', 0, 0, W, 10); ruta(c, '#2C77BE', 0, 10, W, 8); ruta(c, '#4C95D8', 6 + t % 9, 13, 12, 1); ruta(c, '#4C95D8', 44 - t % 7, 12, 15, 1); ruta(c, '#fff', 0, 18, W, 2); ruta(c, '#F0DFA8', 0, 20, W, 34); for (let i = 0; i < 22; i++) ruta(c, '#E3C88E', i * 29 % W, 23 + i * 11 % 30, 2, 1);
      const sten = (x, y, a, b, f, l) => { ruta(c, 'rgba(80,50,20,.3)', x - a, y + b, 2 * a + 3, 2); boll(c, x, y, a, b, f); ruta(c, l, x - a / 2 | 0, y - b + 2, a - 1, 1); }; const n = t ? 3 - (t >> 3) % 4 : 3; [[58, 45, '#A58F7A', '#CDB9A2'], [61, 33, '#7F9AA8', '#AFC5D0'], [12, 47, '#8E8BA3', '#B9B6CB']].slice(0, n).forEach(([x, y, f, l]) => sten(x, y, 8, 5, f, l));
      sten(33, 33, 18, 13, '#5A3F94', '#9A7CD8'); const b = t % 14 === 5; [25, 36].forEach(x => { ruta(c, '#fff', x, b ? 33 : 30, 6, b ? 1 : 6); if (!b) ruta(c, K, x + 2, 32, 3, 3); }); ruta(c, '#fff', 28, 40, 11, 2); ruta(c, K, 23, 27, 7, 1); ruta(c, K, 37, 27, 7, 1);
    },
    linjen(c, t) {
      ruta(c, '#1C2B4A', 0, 0, W, H); for (let x = 4; x < W; x += 8) ruta(c, '#35507F', x, 0, 1, H); for (let y = 3; y < H; y += 8) ruta(c, '#35507F', 0, y, W, 1); ruta(c, '#C9D8F2', 0, 35, W, 1); ruta(c, '#8E8BA3', 9, 0, 8, H); ruta(c, K, 8, 0, 1, H); ruta(c, K, 17, 0, 1, H); for (let y = 2; y < H; y += 6) ruta(c, '#6A677F', 9, y, 8, 1);
      const n = t ? Math.min(60, (t % 18) * 6) : 60; for (let d = -14; d < n; d++) { const y = Math.round(39 - d * .5); ruta(c, '#EC6095', 13 + d, y - 1, 1, 4); ruta(c, '#FFF3B8', 13 + d, y, 1, 1); } lada(c, '#66C7C2', 6, 34, 14, 11, '#D3F2EF', '#2F8F8A'); ruta(c, '#FDD04E', 11, 38, 4, 3);
      [[35, 27, '#8ED06F'], [55, 17, '#B58AE8'], [58, 44, '#F08A2E']].forEach(([x, y, f], i) => { const h = t && (t + i * 3) % 8 < 4 ? 1 : 0; boll(c, x, y - h, 7, 6, f); ruta(c, f, x - 7, y, 15, 7); ruta(c, K, x - 8, y, 1, 7); ruta(c, K, x + 8, y, 1, 7); ruta(c, K, x - 7, y + 7, 15, 1); ruta(c, '#fff', x - 5, y - 2, 4, 5); ruta(c, '#fff', x + 2, y - 2, 4, 5); ruta(c, K, x - 4, y, 2, 2); ruta(c, K, x + 2, y, 2, 2); });
    },
    golf(c, t) {
      ruta(c, '#A9713F', 0, 0, W, H); ruta(c, K, 4, 4, W - 8, H - 8); for (let y = 5; y < H - 5; y += 11) for (let x = 5; x < W - 5; x += 11) ruta(c, (x + y) / 11 % 2 | 0 ? '#3FA35B' : '#47AF64', x, y, Math.min(11, W - 5 - x), Math.min(11, H - 5 - y)); ruta(c, 'rgba(15,60,35,.35)', 5, 5, W - 10, 2);
      const A = [13, 43], S = [35, 7], C = [55, 38], pa = (a, b, d) => [a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d]; for (let i = 0; i <= 40; i++) if (i % 4 < 2) { const [x, y] = i < 21 ? pa(A, S, i / 21) : pa(S, C, (i - 21) / 19); ruta(c, '#E9FBEE', Math.round(x), Math.round(y), 1, 1); }
      for (let g = 0; g <= 58; g += 4) { const a = g * Math.PI / 180; ruta(c, GUL, Math.round(A[0] + Math.cos(a) * 13), Math.round(A[1] - Math.sin(a) * 13), 2, 2); } boll(c, 55, 39, 4, 2, K); ruta(c, '#F6F4EC', 55, 16, 2, 23); ruta(c, K, 57, 16, 1, 23); ruta(c, '#E8443A', 58, 16 + (t % 6 > 2 ? 1 : 0), 9, 8); const d = t ? (t % 20) / 16 : 0, [x, y] = d < .5 ? pa(A, S, d * 2) : pa(S, C, Math.min(1, d * 2 - 1)); boll(c, Math.round(x), Math.round(y), 3, 3, '#fff'); ruta(c, '#EC6095', Math.round(x), Math.round(y), 2, 2);
    },
    mat(c, t) {
      himmel(c, W, 34, 5); [[0, 14, '#C97B5A'], [15, 20, '#D9A066'], [50, 16, '#7D8FB3'], [62, 22, '#B8687A']].forEach(([x, h, f]) => { ruta(c, f, x, 36 - h, 14, h); for (let y = 39 - h; y < 34; y += 6) for (let z = x + 2; z < x + 12; z += 5) ruta(c, '#DDF1FC', z, y, 3, 3); }); ruta(c, '#C9BFA8', 0, 36, W, 18);
      ruta(c, K, 6, 11, 50, 34); ruta(c, '#5B9BE6', 7, 12, 48, 32); ruta(c, '#2F74C4', 7, 37, 48, 7); ruta(c, K, 55, 21, 12, 24); ruta(c, '#5B9BE6', 55, 22, 11, 22); ruta(c, '#2F74C4', 55, 37, 11, 7); ruta(c, '#DDF1FC', 57, 24, 8, 8); ruta(c, K, 11, 20, 38, 16); ruta(c, '#4A2F2A', 12, 21, 36, 14); for (let i = 0; i < 6; i++) ruta(c, i % 2 ? '#fff' : '#E8443A', 9 + i * 7, 14, 7, 8); figur(c, 1, 0, 23, 36 - (t % 8 > 5 ? 1 : 0)); ruta(c, '#D9A066', 9, 34, 42, 3);
      const y = 26 - (t ? Math.abs(Math.round(Math.sin(t / 3) * 3)) : 0); ruta(c, K, 34, y, 13, 8); ruta(c, '#F0C27A', 35, y + 1, 11, 3); ruta(c, '#8ED06F', 35, y + 4, 11, 1); ruta(c, '#8A4A2A', 35, y + 5, 11, 2); [14, 50].forEach(x => { boll(c, x, 45, 4, 4, '#5A5376'); ruta(c, '#C9C6D6', x - 1, 44, 3, 3); });
    },
    tag(c, t) {
      himmel(c, W, 30, 4); for (let x = 0; x < W; x++) ruta(c, '#5FA36B', x, 25 - Math.round(Math.sin(x / 9) * 4), 1, 30); gras(c, 0, 32, W, 22, 5); [[0, 48], [1, 36]].forEach(([i, y]) => { ruta(c, '#B8AD94', 0, y - 2, W, 6); for (let x = 1; x < W; x += 5) ruta(c, '#5B371D', x, y - 1, 3, 4); ruta(c, '#C9C6D6', 0, y - 1, W, 1); ruta(c, '#C9C6D6', 0, y + 2, W, 1); });
      const vagn = (x, y, f, m, l, vand) => { for (let i = 0; i < 3; i++) { const v = x + i * 19; ruta(c, K, v - 1, y - 14, 19, 14); ruta(c, f, v, y - 13, 17, 11); ruta(c, l, v, y - 13, 17, 1); ruta(c, m, v, y - 5, 17, 3); [2, 7, 12].forEach(z => ruta(c, '#DDF1FC', v + z, y - 11, 3, 4)); ruta(c, K, v + 3, y - 1, 3, 3); ruta(c, K, v + 11, y - 1, 3, 3); } ruta(c, GUL, vand ? x - 1 : x + 54, y - 5, 2, 2); }, d = t ? t % 40 : 0; vagn(18 - d, 36, GUL, '#C98A1E', '#FFF3B8', true); vagn(-3 + d, 49, '#5B9BE6', '#2F74C4', '#CFE3FB');
      ruta(c, K, 57, 2, 13, 13); boll(c, 63, 8, 4, 4, '#fff'); ruta(c, K, 63, 5, 1, 4); ruta(c, K, 63, 8, 3, 1);
    },
    basket(c, t) {
      ruta(c, '#2D2275', 0, 0, W, H); for (let j = 0; j < 4; j++) for (let x = j % 2 * 3; x < W; x += 6) { ruta(c, ['#5B9BE6', '#EC6095', '#FDD04E', '#66C7C2', '#F6F4EC'][(x * 7 + j * 3) % 5], x, 6 + j * 8, 4, 4); ruta(c, ['#F2C6A0', '#8A5A3A', '#D9A077'][(x + j) % 3], x + 1, 3 + j * 8 - (t && (x + t) % 5 === 0 ? 1 : 0), 2, 3); }
      ruta(c, 'rgba(20,12,60,.45)', 0, 0, W, 34); ruta(c, '#D99A5B', 0, 36, W, 18); ruta(c, K, 0, 34, W, 2); for (let y = 40; y < H; y += 5) ruta(c, '#C98848', 0, y, W, 1); ruta(c, '#fff', 0, 49, W, 1);
      ruta(c, K, 65, 8, 4, 40); ruta(c, K, 57, 2, 6, 22); ruta(c, '#fff', 58, 3, 4, 20); ruta(c, '#E8443A', 58, 12, 4, 7); ruta(c, K, 62, 14, 4, 4); ruta(c, K, 37, 19, 21, 4); ruta(c, '#F2682A', 38, 20, 20, 2);
      const d = t ? t % 16 : 5; for (let j = 0; j < 11; j++) { const s = j / 4 | 0, w = d > 9 && d < 14 && j > 3 ? (d % 2 ? 1 : -1) : 0; for (let i = s; i < 19 - s; i++) if ((i + j) % 4 === 0 || (i - j + 24) % 4 === 0) ruta(c, '#fff', 38 + i + w, 23 + j, 1, 1); }
      const x = d < 8 ? 14 + d * 4.2 : 47, y = d < 8 ? 32 - Math.sin((d + 1) / 9 * Math.PI) * 25 : 14 + (d - 8) * 5, X = Math.round(x), Y = Math.round(Math.min(44, y)); boll(c, X, Y, 6, 6, '#F08A2E'); ruta(c, '#8A3F12', X, Y - 6, 1, 13); ruta(c, '#8A3F12', X - 6, Y, 13, 1); ruta(c, '#FFC98A', X - 4, Y - 4, 2, 2);
      if (d > 8 && d < 13) { ruta(c, K, 37, 19, 21, 4); ruta(c, '#F2682A', 38, 20, 20, 2); } figur(c, 0, 0, 9, 50 - (d < 2 && t ? 3 : 0));
    }
  };
})();
