/* Ritar uppgifterna som en bild i bredbildsformat, 1920 × 1080. Samma bild visas på sidan, på tavlan och i bildspelet.
   Texten hålls uppe till vänster i rutan, så att det finns plats att skriva med ritplattan. */
const Bild = (() => {
  const B = 1920, H = 1080, BLACK = '#100E28', GRA = '#5D5966', LINJE = '#9B99A9', RATT = '#377A3A', RATTLJUS = '#E6F4E7';
  const font = (px, vikt = 300) => `${vikt} ${px}px Lexend, system-ui, sans-serif`;

  /* En rad vanlig text med exponenter, 10⟪6⟫. Ger bredden och skriver ut om x är angivet. */
  function text(c, t, px, x, y) {
    let w = 0;
    t.split(/(⟪[^⟫]*⟫)/).filter(Boolean).forEach(b => {
      const upp = b[0] === '⟪', s = upp ? b.slice(1, -1) : b; c.font = font(upp ? px * .62 : px);
      if (x !== undefined) c.fillText(s, x + w, upp ? y - px * .38 : y);
      w += c.measureText(s).width;
    });
    return w;
  }
  /* Delar upp en text i ord. Ett ord är en lista av bitar: vanlig text, bråk eller en tom ruta.
     Ett dubbelt bråk har bitar i täljaren och nämnaren, så att de själva kan vara bråk. */
  const bitar = o => o.split(/(⟬[^⟭]*⟭|⟦[^⟧]*⟧|▢)/).filter(Boolean).map(b => b[0] === '⟬' ? { dubbel: b.slice(1, -1).split('‖').map(bitar) } : b[0] === '⟦' ? { brak: b.slice(1, -1).split('|') } : b === '▢' ? { ruta: true } : { text: b });
  const ord = rad => rad.split(/ (?![^⟦]*⟧)(?![^⟬]*⟭)/).map(bitar);
  const INRE = .9;                                                         // bråken i ett dubbelt bråk är lite mindre
  const bredd = (c, lista, px) => lista.reduce((s, b) => s + matt(c, b, px), 0);
  const hojdInre = (lista, px) => lista.some(b => b.brak) ? px * 2.05 : px * 1.2;
  const hojd = (lista, px) => Math.max(...lista.map(b => b.dubbel ? 2 * Math.max(...b.dubbel.map(d => hojdInre(d, px * INRE))) + px * .3 : px * (b.brak ? 2.35 : 1.4)), 0);
  function matt(c, bit, px) {
    if (bit.ruta) return px * 1.05;
    if (bit.dubbel) return Math.max(...bit.dubbel.map(d => bredd(c, d, px * INRE))) + px * .7;
    if (!bit.brak) { return text(c, bit.text, px); }
    return Math.max(...bit.brak.map(t => text(c, t, px * .86))) + px * .5;
  }
  /* Radbryter en text som ska bli högst "plats" bred */
  function rader(c, hel, px, plats) {
    const ut = []; c.font = font(px); const mellan = c.measureText(' ').width;
    hel.split('\n').forEach(stycke => {
      let rad = { ord: [], w: 0 };
      ord(stycke).forEach(o => {
        const w = bredd(c, o, px);
        if (rad.ord.length && rad.w + mellan + w > plats) { ut.push(rad); rad = { ord: [], w: 0 }; }
        rad.w += (rad.ord.length ? mellan : 0) + w; rad.ord.push(o);
      });
      ut.push(rad);
    });
    ut.forEach(r => r.h = hojd(r.ord.flat(), px) || px * 1.4);
    return { rader: ut, px, mellan, h: ut.reduce((s, r) => s + r.h, 0), w: Math.max(...ut.map(r => r.w)) };
  }
  /* Största storleken som får plats */
  function passa(c, hel, storlekar, bredd, hojd) { let m; for (const px of storlekar) { m = rader(c, hel, px, bredd); if (m.h <= hojd && m.w <= bredd) break; } return m; }
  /* Lärarens egen textstorlek: utgår från storleken som passade och växer bara så långt att texten får plats */
  function andraStorlek(c, m, hel, faktor, bredd, hojd) {
    if (faktor === 1) return m;
    let px = m.px * faktor, ny = rader(c, hel, px, bredd);
    while (px > m.px && (ny.h > hojd || ny.w > bredd)) ny = rader(c, hel, px = Math.max(m.px, px * .95), bredd);
    return ny;
  }
  /* Skriver bitarna efter varandra med mitten av raden på höjden "mitt" */
  function skrivBitar(c, lista, px, x, mitt) {
    lista.forEach(b => {
      const w = matt(c, b, px);
      if (b.ruta) { c.lineWidth = 3; c.strokeRect(x + px * .08, mitt - px * .48, px * .88, px * .88); }
      else if (b.dubbel) {
        b.dubbel.forEach((d, k) => skrivBitar(c, d, px * INRE, x + (w - bredd(c, d, px * INRE)) / 2, mitt + (k ? 1 : -1) * (hojdInre(d, px * INRE) / 2 + px * .1)));
        c.fillRect(x + px * .08, mitt - px * .05, w - px * .16, Math.max(5, px * .1));   // huvudstrecket är längst och tjockast
      } else if (b.brak) {
        b.brak.forEach((t, k) => text(c, t, px * .86, x + (w - text(c, t, px * .86)) / 2, mitt + px * (k ? .6 : -.55)));
        c.fillRect(x + px * .08, mitt - px * .03, w - px * .16, Math.max(3, px * .06));
      } else text(c, b.text, px, x, mitt);
      x += w;
    });
  }
  function skriv(c, m, x, y, farg = BLACK) {
    c.fillStyle = c.strokeStyle = farg; c.textBaseline = 'middle';
    m.rader.forEach(r => {
      let cx = x; const mitt = y + r.h / 2;
      r.ord.forEach((o, i) => {
        if (i) cx += m.mellan;
        skrivBitar(c, o, m.px, cx, mitt); cx += bredd(c, o, m.px);
      });
      y += r.h;
    });
  }

  /* Rutornas plats: en hel, två bredvid varandra, tre (den tredje bred) eller fyra */
  function rutor(antal) {
    const h = B / 2, v = H / 2;
    if (antal === 1) return [[0, 0, B, H]];
    if (antal === 2) return [[0, 0, h, H], [h, 0, h, H]];
    if (antal === 3) return [[0, 0, h, v], [h, 0, h, v], [0, v, B, v]];
    return [[0, 0, h, v], [h, 0, h, v], [0, v, h, v], [h, v, h, v]];
  }

  function ruta(c, [x, y, b, h], post, nr, { rubriker }, ensam) {
    const u = post.upp, kant = 48, skala = ensam ? 1.3 : 1, figb = u?.fig ? Math.min(b * .5, 760) : 0; if (!u) return;   // figuren står till höger om texten
    let ty = y + 40; const tx = x + kant; let bredd = b - 2 * kant;
    /* Nummer och rubrik */
    let hx = tx;
    if (nr) {
      c.fillStyle = BLACK; c.beginPath(); c.arc(tx + 26, ty + 26, 26, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = font(30, 500); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nr, tx + 26, ty + 28); c.textAlign = 'left'; hx += 70;
    }
    c.textBaseline = 'middle';
    const gor = passa(c, u.gor || '', [34 * skala, 30 * skala, 26 * skala], bredd - (hx - tx) - (rubriker && post.etikett ? 260 : 0), 60 * skala);
    skriv(c, gor, hx, ty + 26 - gor.rader[0].h / 2, GRA);
    if (rubriker && post.etikett) { c.fillStyle = GRA; c.font = font(26); c.textAlign = 'right'; c.fillText(post.etikett, x + b - kant, ty + 27); c.textAlign = 'left'; }
    ty += Math.max(52, gor.h) + 22;

    if (u.fig) { Figur.rita(c, u.fig, x + b - figb - 24, ty - 12, figb, y + h - ty - 8); bredd -= figb; }

    /* Uppgiften: stor om den är kort, mindre om det är en lång text */
    const kort = u.t.length < 45, alt = u.alt, dubbel = u.t.includes('⟬'), plats = (h - 130) * (dubbel ? .66 : alt ? .42 : .55);   // bråk i bråk är högt men smalt
    const egen = post.storlek || 1, m = andraStorlek(c, passa(c, u.t, (kort && !u.fig ? [68, 60, 52, 46, 40, 34, 28] : [44, 40, 36, 32, 28, 24]).map(p => p * skala), bredd, plats), u.t, egen, bredd, (h - 130) * (dubbel ? .7 : alt ? .46 : .68));
    skriv(c, m, tx, ty); const upptill = ty; ty += m.h + 24;

    /* Svaret mäts först, så att lösningen inte hamnar på det */
    const s = passa(c, `Svar: ${alt ? 'ABCD'[alt.findIndex(a => a.ratt)] + ', ' : ''}${u.s}`, [48, 42, 36, 30, 26].map(p => p * skala), bredd - 40, 130 * skala);
    /* Lösningen, så många rader som läraren har tryckt fram. Den står under uppgiften, eller till höger om en smal uppgift.
       Finns det svarsalternativ i vägen får de vika undan. */
    let doljAlt = false;
    if (post.visade && u.l) {
      /* En rad som är för lång bryts vid likhetstecknen */
      const rad = u.l.split('\n'), brutna = rad.map(r => r.split(' = ').join('\n= ')), bryts = (l, m) => m.rader.length > l.join('\n').split('\n').length;
      const STL = [48, 44, 40, 36, 32, 28, 24, 20, 17].map(p => p * skala), botten = y + h - 34, mat = p => { const hela = passa(c, u.l, STL, p.b, p.h); return bryts(rad, hela) ? { ...p, l: brutna, m: passa(c, brutna.join('\n'), STL, p.b, p.h) } : { ...p, l: rad, m: hela }; }, far = p => p.m.h <= p.h && p.m.w <= p.b;
      const under = mat({ x: tx, y: ty, b: u.fig ? bredd : bredd - s.w - 60, h: botten - ty - (u.fig ? s.h + 24 : 0) }), hoger = m.w < bredd * .5 && mat({ x: tx + m.w + 70, y: upptill, b: bredd - m.w - 70, h: (alt ? ty - 12 : botten - s.h - 24) - upptill });
      const bra = hoger && far(hoger) && (alt ? hoger.m.px >= 36 * skala : hoger.m.px > under.m.px || !far(under));
      const plats = bra ? hoger : under; doljAlt = !!alt && !bra;
      skriv(c, rader(c, plats.l.slice(0, post.visade).join('\n'), plats.m.px, plats.b), plats.x, plats.y, RATT);
    }

    if (alt && !doljAlt) {
      const brak = alt.some(a => a.t.includes('⟦')), kol = u.fig ? (brak ? 2 : 1) : b > 1000 || dubbel && kort ? alt.length : 2, kb = bredd / kol, storst = [44, 40, 36, 32, 28, 24, 20].map(p => p * (ensam ? 1.15 : 1));
      const hogst = (y + h - 24 - ty) / Math.ceil(alt.length / kol);   // plats per rad
      const ryms = p => alt.every(a => { const r = rader(c, a.t, p, kb - 90); return r.rader.length === 1 && r.h <= hogst && r.w <= kb - 90; });
      let px = storst.find(ryms) || 20;
      if (egen < 1) px *= egen; else for (let p = px * egen; p > px; p *= .95) if (ryms(p)) { px = p; break; }
      const rh = Math.min(hogst, Math.max(u.fig && !brak ? 76 * skala : 76, px * 2.5));
      alt.forEach((a, i) => {
        const ax = tx + (i % kol) * kb, ay = ty + Math.floor(i / kol) * rh, r = rader(c, a.t, px, kb - 90), vald = post.visaSvar && a.ratt;
        if (vald) { c.fillStyle = RATTLJUS; c.beginPath(); c.roundRect(ax - 10, ay + 2, Math.min(kb - 10, r.w + 100), rh - 4, 14); c.fill(); }
        c.strokeStyle = vald ? RATT : BLACK; c.fillStyle = vald ? RATT : BLACK; c.lineWidth = 3; c.beginPath(); c.arc(ax + 24, ay + rh / 2, 23, 0, 7); c.stroke();
        c.font = font(26, 500); c.textAlign = 'center'; c.fillText('ABCD'[i], ax + 24, ay + rh / 2 + 2); c.textAlign = 'left';
        skriv(c, r, ax + 64, ay + (rh - r.h) / 2, vald ? RATT : BLACK);
      });
    } else if (post.visaSvar) {
      const sx = u.fig ? tx : x + b - kant - s.w - 40;
      c.fillStyle = RATTLJUS; c.beginPath(); c.roundRect(sx, y + h - 34 - s.h - 12, s.w + 40, s.h + 12, 14); c.fill();
      skriv(c, s, sx + 20, y + h - 40 - s.h, RATT);
    }
  }

  /* poster: [{ upp, etikett, visaSvar, visade }], där visade är antalet rader av lösningen som syns. val: { rubriker }. ensamNr: numret när bara en uppgift ritas. */
  function rita(duk, poster, val, ensamNr) {
    duk.width = B; duk.height = H; const c = duk.getContext('2d'), r = rutor(poster.length);
    c.fillStyle = '#fff'; c.fillRect(0, 0, B, H); c.fillStyle = LINJE;
    if (poster.length > 1) { c.fillRect(B / 2 - 1.5, 30, 3, (poster.length === 3 ? H / 2 : H) - 60); if (poster.length > 2) c.fillRect(30, H / 2 - 1.5, B - 60, 3); }
    poster.forEach((p, i) => ruta(c, r[i], p, ensamNr || i + 1, val, poster.length === 1));
  }
  /* Vilken ruta en punkt ligger i. px och py går från 0 till 1. */
  const traff = (antal, px, py) => rutor(antal).findIndex(([x, y, b, h]) => px * B >= x && px * B < x + b && py * H >= y && py * H < y + h);
  const redo = () => Promise.all([document.fonts.load('300 40px Lexend', 'Aå−'), document.fonts.load('500 40px Lexend', 'Aå')]).catch(() => {});

  return { rita, traff, redo };
})();
