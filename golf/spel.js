/* Minigolfen: hålen och bollens väg. Går att köra i node.
   Alla hål räknas i samma riktning (slaget går uppåt åt höger). spegel säger om bilden ska vändas. */
const Golf = (() => {
  const V = 30, H = 394, TAK = 40, GOLV = 200, Y = 184, KOPP = 5, slump = n => Math.floor(Math.random() * n), mellan = (a, b) => a + slump(b - a + 1), rad = g => g * Math.PI / 180, cos = g => Math.cos(rad(g)), sin = g => Math.sin(rad(g));
  const ut = (p, g, d) => [p[0] + d * cos(g), p[1] - d * sin(g)], RUTAN = [[V, TAK, H, TAK], [H, TAK, H, GOLV], [H, GOLV, V, GOLV], [V, GOLV, V, TAK]];
  const inne = ([x, y], m = 14) => x > V + m && x < H - m && y > TAK + m && y < GOLV - m;

  /* Närmaste vägg längs strålen från p i riktningen r */
  function traff(p, r, vaggar) { let b = null; for (const [x1, y1, x2, y2] of vaggar) { const ex = x2 - x1, ey = y2 - y1, d = r[0] * ey - r[1] * ex; if (Math.abs(d) < 1e-9) continue; const t = ((x1 - p[0]) * ey - (y1 - p[1]) * ex) / d, u = ((x1 - p[0]) * r[1] - (y1 - p[1]) * r[0]) / d; if (t > 1e-6 && u >= -1e-6 && u <= 1 + 1e-6 && (!b || t < b.t)) b = { t, e: [ex, ey] }; } return b; }
  /* Bollens väg om man slår i vinkeln v. Infallsvinkeln är lika stor som reflektionsvinkeln. */
  function sla(h, v) {
    let p = h.boll, g = h.fran === 'upp' ? 90 - v : v, r = [cos(g), -sin(g)], kvar = h.langd + 45; const vag = [p]; let i = false;
    for (let s = 0; s < 8 && kvar > 0 && !i; s++) {
      const t = traff(p, r, h.vaggar), d = Math.min(kvar, t ? t.t : kvar), k = (h.kopp[0] - p[0]) * r[0] + (h.kopp[1] - p[1]) * r[1], nx = p[0] + r[0] * k - h.kopp[0], ny = p[1] + r[1] * k - h.kopp[1];
      if (k > 0 && k <= d && Math.hypot(nx, ny) <= KOPP) { vag.push(h.kopp); i = true; break; }
      p = [p[0] + r[0] * d, p[1] + r[1] * d]; vag.push(p); kvar -= d; if (t && d === t.t) { const l = t.e[0] ** 2 + t.e[1] ** 2, q = (r[0] * t.e[0] + r[1] * t.e[1]) / l; r = [2 * q * t.e[0] - r[0], 2 * q * t.e[1] - r[1]]; }
    }
    return { vag, i };
  }
  /* En väg från bollen i vinkeln v, med så många studsar och sedan en bit till hålet */
  function bana(vaggar, boll, v, studsar, sista) { const h = { vaggar, boll, kopp: [-99, -99], langd: 2000 }, w = sla(h, v).vag; if (w.length < studsar + 2) return null; const a = w[studsar], b = w[studsar + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = sista * L; if (d < 45) return null; const kopp = [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L], vag = [...w.slice(0, studsar + 1), kopp]; return inne(kopp) && { kopp, vag, langd: vag.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - vag[i][0], p[1] - vag[i][1]), 0) }; }

  const NIVAER = {
    rak() { const v = 5 * mellan(3, 33), boll = [212, Y], d = mellan(105, 150), kopp = ut(boll, v, d); if (!inne(kopp)) return null; return { sort: 'rak', svar: v, boll, kopp, vaggar: RUTAN, langd: d, vag: [boll, kopp], skiva: true, marken: [], fraga: 'Läs av gradskivan. I vilken vinkel ska du slå?', tips: 'Börja läsa från 0° vid pilen. Mellan två streck är det 10°.', los: `Hålet ligger vid ${v}°.` }; },
    studs() {
      const v = mellan(35, 72), boll = [mellan(50, 130), Y], b = bana(RUTAN, boll, v, 1, mellan(45, 90) / 100); if (!b || b.langd < 200) return null; const s = b.vag[1], vag = [s[0] - 50, s[1]], vag2 = [s[0] + 50, s[1]], k = slump(4), upp = k === 3;
      return { sort: 'studs', svar: upp ? 90 - v : v, fran: upp ? 'upp' : '', boll, ...b, vaggar: RUTAN, marken: [k === 1 ? { p: s, a: boll, b: b.kopp, t: 180 - 2 * v } : k === 2 ? { p: s, a: vag2, b: b.kopp, t: v } : { p: s, a: vag, b: boll, t: v }], fraga: 'Bollen ska studsa en gång mot väggen. I vilken vinkel ska du slå?',
        tips: k === 1 ? 'De två vinklarna mot väggen är lika stora. Tillsammans med den givna blir de 180°.' : k === 2 ? 'Bollen studsar ut i samma vinkel mot väggen som den kom in.' : upp ? 'Vinkeln mäts från den lodräta linjen. Vilken vinkel har bollens väg mot golvet?' : 'Golvet och väggen är parallella. Leta efter alternatvinklar.',
        los: k === 1 ? `(180° − ${180 - 2 * v}°) / 2 = ${v}° mot väggen. Väggen och golvet är parallella, så v = ${v}°.` : k === 2 ? `Vinkeln in är lika stor som vinkeln ut, ${v}°. Väggen och golvet är parallella, så v = ${v}°.` : upp ? `Bollens väg har ${v}° mot golvet. v = 90° − ${v}° = ${90 - v}°.` : `Väggen och golvet är parallella. Alternatvinklar är lika stora, så v = ${v}°.` };
    },
    tva() {
      const v = mellan(28, 62), boll = [mellan(60, 230), Y], b = bana(RUTAN, boll, v, 2, mellan(35, 90) / 100); if (!b || b.langd < 200 || b.vag[1][1] > TAK + 1 || b.vag[2][0] < H - 1 || b.vag[2][1] > 165 || b.vag[2][1] < 62) return null; const s = b.vag[2], k = slump(2);
      return { sort: 'tva', svar: v, boll, ...b, vaggar: RUTAN, marken: [k ? { p: s, a: b.vag[1], b: b.kopp, t: 2 * v } : { p: s, a: [s[0], s[1] - 50], b: b.vag[1], t: 90 - v }], fraga: 'Bollen ska studsa två gånger. I vilken vinkel ska du slå?', tips: k ? 'Räkna först ut vinkeln mellan bollens väg och högra väggen. Den och hörnet på 90° ligger i samma triangel.'.replace('högra ', 'den lodräta ') : 'I hörnet är det en rätvinklig triangel. Vad är den tredje vinkeln?',
        los: `${k ? `(180° − ${2 * v}°) / 2 = ${90 - v}° mot den lodräta väggen. ` : ''}Triangeln i hörnet: 180° − 90° − ${90 - v}° = ${v}° mot taket. Taket och golvet är parallella, så v = ${v}°.` };
    },
    sned() {
      const v = mellan(25, 70), s = mellan(50, 125), w = 180 - s - v; if (w < 25 || w > 80) return null; const boll = [mellan(55, 130), Y], C = [boll[0] + mellan(110, 210), Y], g = 180 - s, topp = ut(C, g, (Y - TAK) / sin(g)), bot = ut(C, g, -(GOLV - Y) / sin(g)); if ([topp[0], bot[0]].some(x => x < V || x > H)) return null; const sned = [...topp, ...bot], vaggar = [...RUTAN, sned], b = bana(vaggar, boll, v, 1, mellan(40, 85) / 100); if (!b || b.langd < 150) return null; const p = b.vag[1]; if (Math.abs((p[0] - topp[0]) * (bot[1] - topp[1]) - (p[1] - topp[1]) * (bot[0] - topp[0])) > 5 || p[1] < TAK + 30 || p[1] > Y - 35) return null; const k = slump(2);
      return { sort: 'sned', svar: v, boll, ...b, vaggar, sned, C, marken: [{ p: C, a: boll, b: p, t: s }, k ? { p, a: boll, b: b.kopp, t: 180 - 2 * w } : { p, a: topp, b: b.kopp, t: w }], fraga: 'Väggen är sned. I vilken vinkel ska du slå?', tips: k ? 'Vinklarna mot väggen är lika stora. Räkna ut dem, och använd sedan triangeln vid golvet.' : 'Vinkeln in mot väggen är lika stor som vinkeln ut. Då känner du två vinklar i triangeln.', los: `${k ? `(180° − ${180 - 2 * w}°) / 2 = ${w}° mot väggen. ` : `Vinkeln in är också ${w}°. `}Triangeln: v = 180° − ${s}° − ${w}° = ${v}°.` };
    }
  };
  function hal(niva) { const n = niva === 'blandat' ? ['studs', 'tva', 'sned'][slump(3)] : niva; for (;;) { const h = NIVAER[n](); if (h && sla(h, h.svar).i) return { ...h, spegel: slump(2) === 1 }; } }
  return { NIVAER, hal, sla, V, H, TAK, GOLV, Y };
})();
if (typeof module !== 'undefined') module.exports = Golf;
