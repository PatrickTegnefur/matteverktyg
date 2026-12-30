/* Basketduellen: planen, spelarna, domaren och bollen. Allt ritas i 424 × 224 pixlar. */
const Planen = (() => {
  const { K, ruta, text, skylt, SPELARE } = PX, B = 424, H = 224, GOLV = 200, KORG = [388, 92], HUD = ['#F2C6A0', '#8A5A3A', '#D9A077', '#5E3B26'], HAR = ['#3A2418', '#1B1433', '#B9793A', '#1B1433'];
  /* Hemmalaget (0) skjuter på högra korgen och bortalaget (1) på den vänstra */
  const vand = (lag, x) => lag ? B - x : x, PLATS = [340, 285, 226], STRAFF = 286;

  /* En spelare, 16 × 28 rutor i dubbel storlek. pose: sta, skjut, jubla. vand = tittar åt vänster */
  function gubbe(c, x, y, { drakt, nr, typ = 0, pose = 'sta', vander = false, steg = 0, boll = false, domare = false }) {
    const r = (f, a, b, w, h) => ruta(c, f, vander ? x + 16 - 2 * (a + w) : x - 16 + 2 * a, y - 56 + 2 * b, 2 * w, 2 * h), hud = HUD[typ % 4], har = HAR[typ % 4], S = domare ? '#fff' : drakt.bas, M = domare ? '#C9C6D6' : drakt.mork, by = domare ? '#2A2540' : drakt.mork;
    ruta(c, 'rgba(40,18,8,.28)', x - 15, y - 2, 30, 4);
    /* ben och skor */
    r(K, 4, 18, 8, 9); r(hud, 5, 21, 2, 4); r(hud, 9, 21, 2, 4); r(domare ? by : '#fff', 5, 24, 2, 1); r(domare ? by : '#fff', 9, 24, 2, 1); if (domare) { r(by, 5, 19, 2, 6); r(by, 9, 19, 2, 6); } r(K, 3, 25 - steg, 5, 2); r(K, 8, 25, 6, 2); r(domare ? '#1B1433' : '#fff', 4, 26 - steg, 4, 1); r(domare ? '#1B1433' : '#fff', 9, 26, 4, 1);
    r(K, 3, 17, 10, 5); r(by, 4, 17, 8, 4); if (!domare) r(drakt.ljus, 4, 20, 8, 1);
    /* tröja */
    r(K, 3, 9, 10, 9); r(S, 4, 9, 8, 8); r(M, 4, 16, 8, 1); if (domare) for (let i = 0; i < 4; i++) r('#1B1433', 4 + 2 * i, 9, 1, 8);
    /* armar */
    const arm = (a, b, w, h) => { r(K, a - 1, b - 1, w + 2, h + 2); r(hud, a, b, w, h); };
    if (pose === 'skjut') { arm(11, 2, 2, 7); arm(3, 3, 2, 6); } else if (pose === 'jubla') { arm(13, 1, 2, 9); arm(1, 1, 2, 9); } else if (pose === 'blas') { arm(13, 1, 2, 9); arm(2, 10, 2, 6); } else { arm(12, 10, 2, 6); arm(2, 10, 2, 6); }
    if (pose === 'sta' && domare) { r(S, 12, 10, 2, 2); r(S, 2, 10, 2, 2); }
    /* huvud */
    r(K, 4, 0, 8, 9); r(hud, 5, 2, 6, 6); r(har, 5, 1, 6, 2); r(har, 5, 1, 1, 4); r(K, 8, 4, 1, 1); r(K, 10, 4, 1, 1); if (domare) { r('#C9C6D6', 10, 6, 3, 1); r(K, 10, 7, 3, 1); } else if (typ % 2) r('#fff', 5, 3, 6, 1); if (domare) r(har, 5, 1, 6, 1);
    if (nr !== undefined) { const s = String(nr); text(c, s, x - s.length * 3 + 1, y - 35, '#fff'); }
    if (boll) bollen(c, vander ? x - 17 : x + 17, y - 26, 0);
  }
  function bollen(c, x, y, v) {
    x = Math.round(x); y = Math.round(y); [[3, 7], [5, 6], [6, 5], [7, 3]].forEach(([a, b]) => ruta(c, K, x - a, y - b, 2 * a, 2 * b)); [[2, 6], [4, 5], [5, 4], [6, 2]].forEach(([a, b]) => ruta(c, '#F08A2E', x - a, y - b, 2 * a, 2 * b));
    ruta(c, '#FFB868', x - 4, y - 4, 3, 2); if (v % 2) ruta(c, '#8A3F12', x - 6, y, 12, 1); else ruta(c, '#8A3F12', x, y - 6, 1, 12); ruta(c, '#8A3F12', x + 3, y - 4, 1, 8);
  }

  /* Salen: publik, reklamfri sarg, parkett och linjer. Ritas en gång. */
  const sal = document.createElement('canvas'); sal.width = B; sal.height = H;
  function byggSal() {
    const c = sal.getContext('2d'), r = PX.fast(23); ruta(c, '#241A5C', 0, 0, B, H); ruta(c, '#2D2275', 0, 0, B, 40); for (let i = 0; i < 6; i++) { const x = 36 + i * 70; ruta(c, K, x - 12, 5, 24, 6); ruta(c, '#FFF3B8', x - 10, 7, 20, 3); }
    for (let rad = 0; rad < 5; rad++) { const y = 50 + rad * 17; ruta(c, rad % 2 ? '#3A2A86' : '#33257B', 0, y - 4, B, 17); for (let x = 4 + rad % 2 * 5; x < B; x += 11) { if (r() < .14) continue; const f = ['#5B9BE6', '#EC6095', '#FDD04E', '#66C7C2', '#F6F4EC', '#8E80D8'][r() * 6 | 0]; ruta(c, f, x - 1, y + 6, 8, 7); ruta(c, HUD[r() * 4 | 0], x + 1, y, 4, 5); ruta(c, HAR[r() * 4 | 0], x + 1, y - 1, 4, 2); } }
    ruta(c, 'rgba(20,12,60,.38)', 0, 40, B, 92); ruta(c, K, 0, 130, B, 20); ruta(c, '#FDD04E', 0, 132, B, 2); ruta(c, '#2F74C4', 0, 134, B / 2, 14); ruta(c, '#B92F68', B / 2, 134, B / 2, 14); ruta(c, K, B / 2 - 1, 134, 2, 14);
    ruta(c, '#D99A5B', 0, 150, B, H - 150); for (let y = 150; y < H; y += 8) { ruta(c, '#C98848', 0, y, B, 1); for (let x = (y * 7) % 46; x < B; x += 46) ruta(c, '#C98848', x, y, 1, 8); } ruta(c, '#B97538', 0, 150, B, 2);
    /* linjerna, sneda så att golvet får djup */
    ruta(c, '#fff', 0, 157, B, 2); ruta(c, '#fff', 0, 216, B, 2); for (let y = 157; y < 218; y++) { ruta(c, '#fff', B / 2 - 1, y, 2, 1); const d = (y - 157) * .22 | 0; [0, 1].forEach(l => { const p = x => ruta(c, '#fff', l ? B - x - 2 : x, y, 2, 1); if (y > 168 && y < 208) p(300 - d); const q = Math.round(244 + 46 * (1 - Math.sqrt(Math.max(0, 1 - ((y - 187) / 31) ** 2)))); p(q); }); }
    for (let i = 0; i < 2; i++) { const a = i ? 0 : 300 - 2, b = i ? B - 298 : B; ruta(c, '#fff', a, 168, b - a, 2); ruta(c, '#fff', a - (i ? 0 : 9), 207, b - a + 9, 2); }
    [1, 0].forEach(l => { for (let a = 0; a < 40; a++) { const v = a / 40 * Math.PI * 2, x = Math.round(B / 2 + Math.cos(v) * 26), y = Math.round(187 + Math.sin(v) * 13); if ((x < B / 2) === !!l) ruta(c, '#fff', x, y, 2, 1); } });
  }
  function korg(c, lag, nat = 0) {
    const [x, y] = KORG, r = (f, a, b, w, h) => ruta(c, f, lag ? B - a - w : a, b, w, h); r(K, x + 23, y - 20, 9, GOLV - y + 14); r('#5A5376', x + 25, y - 18, 5, GOLV - y + 12); r(K, x + 13, y - 14, 14, 6); r(K, x + 17, GOLV - 12, 19, 10); r('#C42C1A', x + 19, GOLV - 10, 17, 6);
    r(K, x + 9, y - 38, 7, 46); r('#fff', x + 11, y - 36, 3, 42); r('#E8443A', x + 11, y - 18, 3, 14); r(K, x - 13, y - 1, 23, 5); r('#F2682A', x - 12, y, 22, 2);
    for (let j = 0; j < 14; j++) { const s = Math.floor(j / 4), w = nat && j > 5 ? (nat % 2 ? 2 : -2) : 0; for (let i = s; i < 20 - s; i++) if ((i + j) % 5 === 0 || (i - j + 30) % 5 === 0) r('#fff', x - 11 + i + w, y + 3 + j, 1, 1); }
  }
  function tavla(c, p, skrift) {
    ruta(c, K, B / 2 - 71, 0, 4, 12); ruta(c, K, B / 2 + 67, 0, 4, 12); ruta(c, K, B / 2 - 80, 9, 160, 36); ruta(c, '#35304A', B / 2 - 78, 11, 156, 32); ruta(c, '#0E0A24', B / 2 - 74, 15, 38, 24); ruta(c, '#0E0A24', B / 2 + 36, 15, 38, 24); ruta(c, '#0E0A24', B / 2 - 32, 15, 64, 24);
    const d = document.createElement('canvas'), g = d.getContext('2d'); d.width = 12; d.height = 8; c.imageSmoothingEnabled = false; if (p) [0, 1].forEach(i => { g.clearRect(0, 0, 12, 8); const s = String(p.poang[i]); text(g, s, s.length > 1 ? 0 : 3, 0, i ? '#FF9CC4' : '#9CC8FF'); c.drawImage(d, B / 2 + (i ? 44 : -66), 19, 24, 16); });
    const mitt = (s, y, f) => text(c, s, Math.round(B / 2 - (s.length * 6 - 1) / 2), y, f); if (skrift) mitt(skrift, 24, '#FDD04E'); else if (p) { mitt(p.period > 4 ? 'ÖVERTID' : 'PERIOD', 18, '#8E80D8'); if (p.period < 5) for (let i = 0; i < 4; i++) ruta(c, i < p.period ? '#FDD04E' : '#35304A', B / 2 - 19 + i * 10, 30, 7, 5); }
  }

  /* laget: { p, skott, vald, lag, pose, boll: [x, y, varv], nat, domare: pose, skrift, forsvar } */
  function rita(canvas, l) {
    const c = canvas.getContext('2d'); if (!l || !c) return; c.drawImage(sal, 0, 0); tavla(c, l.p, l.skrift); korg(c, 0, l.lag === 0 ? l.nat : 0); korg(c, 1, l.lag === 1 ? l.nat : 0);
    const D = SPELARE[l.lag], v = !!l.lag; if (l.domare) gubbe(c, l.domarX || vand(l.lag, 150), l.domarX ? 212 : 180, { domare: true, typ: 2, pose: l.domare, vander: v });
    if (l.straff) gubbe(c, vand(l.lag, STRAFF), GOLV + 4, { drakt: D, nr: l.straff, typ: l.straff, pose: l.pose, vander: v, boll: !l.boll && l.pose === 'sta' });
    (l.skott || []).forEach((s, i) => { if (l.vald !== null && l.vald !== undefined && l.vald !== i) return; const x = vand(l.lag, PLATS[i]), y = GOLV + [2, 10, 5][i]; if (l.forsvar && l.vald === i) gubbe(c, x + (v ? -36 : 36), y, { drakt: SPELARE[1 - l.lag], nr: 6, typ: 3 + l.lag, pose: 'jubla', vander: !v }); gubbe(c, x, y, { drakt: D, nr: s.nr, typ: s.nr, pose: l.vald === i ? l.pose : 'sta', vander: v, boll: !l.boll && (l.vald !== i || l.pose === 'sta') }); if (l.vald === null) { const X = x - 8; ruta(c, K, X, y - 76, 17, 15); ruta(c, l.over === i ? '#fff' : '#FDD04E', X + 2, y - 74, 13, 11); text(c, 'ABC'[i], X + 6, y - 72, K); } });
    if (l.boll) bollen(c, ...l.boll); if (l.rop) skylt(c, l.rop[0], l.rop[1], l.rop[2], l.rop[3]);
  }
  /* Bollens väg från skytten till korgen, d går från 0 till 1 */
  function vag(lag, i, d) { const x0 = i < 0 ? STRAFF + 8 : PLATS[i] + 8, y0 = GOLV - 58, [x1, y1] = [KORG[0] - 1, KORG[1] - 5], topp = Math.min(y0, y1) - 26 - Math.abs(x1 - x0) * .12, h = 4 * (y0 - topp + y1 - topp) / 2; return [vand(lag, x0 + (x1 - x0) * d), y0 + (y1 - y0) * d - h * .5 * 4 * d * (1 - d) * .55, Math.floor(d * 9)]; }
  byggSal();
  return { B, H, PLATS, KORG, STRAFF, vand, rita, vag, gubbe, bollen, sal, korg };
})();
