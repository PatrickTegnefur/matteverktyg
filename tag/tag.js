/* Tågledaren: sidan. Uppdragen finns i spel.js, det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, skylt, text } = PX, plan = $('plan'), B = 424, H = 224, REK = 'pm-tag-rekord', VA = 46, HO = 378, SPAR = 140;
  let val, fas = '', u = null, nr, tur, borjar = 0, summa, erbjud, fel = 0, resa = null, bild = 0, gissad = null;
  const duell = () => val.mot === 'kompis', antal = () => duell() ? 10 : 8;

  /* ---------- Landskapet ---------- */
  const land = document.createElement('canvas'); land.width = B; land.height = H;
  (() => {
    const c = land.getContext('2d'), r = PX.fast(8); PX.himmel(c, B, 90, 4); for (let x = 0; x < B; x++) { ruta(c, '#8FB8C9', x, 74 - Math.round(Math.abs(Math.sin(x / 37)) * 22 + Math.sin(x / 11) * 2), 1, 60); ruta(c, '#5FA36B', x, 92 - Math.round(Math.sin(x / 29 + 1) * 8 + Math.sin(x / 9) * 1.5), 1, 40); } PX.gras(c, 0, 100, B, 124, 21);
    for (let i = 0; i < 26; i++) { const x = r() * B | 0, y = i < 13 ? 100 + r() * 8 | 0 : 190 + r() * 26 | 0; ruta(c, K, x - 5, y - 15, 11, 14); ruta(c, i % 3 ? '#2F7D46' : '#3FA35B', x - 4, y - 14, 9, 12); ruta(c, '#7CCB60', x - 3, y - 13, 3, 2); ruta(c, '#6E4526', x - 1, y - 2, 3, 4); }
  })();
  const X = km => VA + (HO - VA) * km, stig = (x, mx) => Math.max(0, Math.min(18, (46 - Math.abs(x - mx)) * 1.2));
  function rals(c, x, y) { if (x % 6 === 0) ruta(c, '#5B371D', x, y - 2, 3, 8); ruta(c, '#C9C6D6', x, y - 1, 1, 1); ruta(c, '#C9C6D6', x, y + 4, 1, 1); ruta(c, K, x, y, 1, 1); ruta(c, K, x, y + 5, 1, 1); }
  function station(c, x, namn) { ruta(c, K, x - 31, 78, 62, 44); ruta(c, '#C97B5A', x - 30, 88, 60, 33); ruta(c, '#8E3B36', x - 30, 79, 60, 9); ruta(c, '#B5564B', x - 30, 79, 60, 2); [-22, 12].forEach(d => { ruta(c, K, x + d - 1, 101, 12, 12); ruta(c, '#FFE9A8', x + d, 102, 10, 10); ruta(c, K, x + d + 4, 102, 1, 10); }); ruta(c, K, x - 6, 101, 12, 20); ruta(c, '#5B371D', x - 5, 102, 10, 19); ruta(c, '#B8AD94', x - 34, 122, 68, 7); ruta(c, K, x - 34, 129, 68, 1); const b = namn.length * 6 + 5; ruta(c, K, x - (b >> 1) - 1, 87, b + 2, 12); ruta(c, '#fff', x - (b >> 1), 88, b, 10); text(c, namn, x - (b >> 1) + 3, 90, K); }
  function tag(c, x, y, f, vand) { x = Math.round(x); y = Math.round(y); const [b, m, l] = f, d = vand ? 1 : -1; for (let i = 2; i >= 0; i--) { const v = x + d * i * 21 - 10; ruta(c, K, v - 1, y - 15, 21, 17); ruta(c, b, v, y - 14, 19, 14); ruta(c, l, v, y - 14, 19, 2); ruta(c, m, v, y - 4, 19, 4); ruta(c, '#fff', v, y - 6, 19, 1); if (i) [2, 8, 14].forEach(z => ruta(c, '#DDF1FC', v + z, y - 11, 3, 4)); else { ruta(c, '#DDF1FC', vand ? v + 1 : v + 12, y - 12, 6, 5); ruta(c, '#DDF1FC', vand ? v + 10 : v + 4, y - 11, 5, 4); ruta(c, '#FDD04E', vand ? v - 1 : v + 18, y - 4, 2, 3); } ruta(c, K, v + 3, y + 1, 4, 3); ruta(c, K, v + 12, y + 1, 4, 3); } }
  const BLA = ['#5B9BE6', '#2F74C4', '#CFE3FB'], ROSA = ['#EC6095', '#B92F68', '#FFD3E3'], GUL = ['#FDD04E', '#C98A1E', '#FFF3B8'], siffror = document.createElement('canvas'); siffror.width = 34; siffror.height = 9;
  function tavla(c, m) { ruta(c, K, 174, 8, 76, 26); ruta(c, '#2A2440', 176, 10, 72, 22); const [h, mi] = Tag.klocka(m).split('.'), g = siffror.getContext('2d'), x = h.length === 1 ? 6 : 0; g.clearRect(0, 0, 34, 9); text(g, h, x, 1, '#FDD04E'); ruta(g, '#FDD04E', 13, 7, 1, 1); text(g, mi, 17, 1, '#FDD04E'); c.drawImage(siffror, 184, 12, 68, 18); }
  function matt(c, x1, x2, s, y) { ruta(c, K, x1, y, x2 - x1, 1); ruta(c, '#fff', x1, y + 1, x2 - x1, 1); [x1, x2].forEach(x => { ruta(c, K, x - 1, y - 4, 3, 10); ruta(c, '#fff', x, y - 3, 1, 8); }); const b = s.length * 6 + 5, m = Math.round((x1 + x2) / 2); ruta(c, '#62B84F', m - (b >> 1), y - 3, b, 9); skylt(c, s, m, y - 3, '#FFFFFF'); }
  function rita() {
    bild = 0; if (!fas || $('spel').hidden) return; const c = plan.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(land, 0, 0);
    if (!u) { for (let x = 0; x < B; x++) rals(c, x, SPAR); tag(c, 190, SPAR + 2, duell() && tur ? ROSA : BLA); return; }
    const mote = u.sort === 'mote', mx = Math.round(X(mote && gissad !== null ? gissad : u.plats)), visaSpar = !mote || gissad !== null; ruta(c, '#B8AD94', 0, SPAR - 5, B, 14); if (visaSpar) for (let x = mx - 46; x <= mx + 46; x++) ruta(c, '#B8AD94', x, SPAR - 5 - Math.round(stig(x, mx)), 1, 14); for (let x = 0; x < B; x++) rals(c, x, SPAR); if (visaSpar) for (let x = mx - 46; x <= mx + 46; x++) rals(c, x, SPAR - Math.round(stig(x, mx)));
    station(c, VA, u.A); station(c, HO, u.B); if (visaSpar) { ruta(c, K, mx - 1, SPAR - 48, 3, 24); const gron = resa && resa.ok && resa.f >= 1; ruta(c, K, mx - 5, SPAR - 60, 11, 16); ruta(c, gron ? '#5A2A2A' : '#FF4B3E', mx - 2, SPAR - 58, 5, 5); ruta(c, gron ? '#7CFF8A' : '#24452B', mx - 2, SPAR - 51, 5, 5); }
    matt(c, VA, mote ? HO : mx, `${mote ? u.D : u.s} km`, 172); if (mote && gissad !== null) matt(c, VA, mx, `${Tag.tal(resa ? resa.svar[0] : u.s)} km`, 158);
    let f = 0; if (resa) { f = resa.f = PX.lugnt.matches ? resa.slut : Math.min(resa.slut, (performance.now() - resa.t) / 2400); }
    /* Båda tågen är framme vid f = 1 när svaret är rätt. Vid fel stannar de där problemet uppstår. */
    const mal = mote ? X(u.plats) : mx, egen = resa ? resa.egen(f) : 0, a = VA + (mal - VA) * egen, b = HO - (HO - mal) * f, dela = resa && resa.ok ? stig(a, mx) : 0; tag(c, b + 10, SPAR + 2, GUL, true); tag(c, a - 10 + (resa && resa.ok ? 20 * f : 0), SPAR + 2 - dela, duell() && tur ? ROSA : BLA);
    if (resa && !resa.ok && f >= resa.slut) { [a, b].forEach(x => { ruta(c, K, x - 6, SPAR - 38, 13, 15); ruta(c, '#FF4B3E', x - 5, SPAR - 37, 11, 13); ruta(c, '#fff', x - 1, SPAR - 35, 3, 6); ruta(c, '#fff', x - 1, SPAR - 27, 3, 2); }); }
    tavla(c, u.start + (resa ? u.t * f : 0)); if (resa && f >= resa.slut) { const k = resa.klar; resa.klar = null; if (k) k(); } else if (resa) bild = requestAnimationFrame(rita);
  }

  const s = PX.sida({
    namn: 'Tågledaren', titel: 'TÅG LEDAREN', under: 'Det finns bara ett spår. Räkna rätt, så möts tågen där de ska.', minne: 'pm-tag',
    grupper: [
      { id: 'niva', namn: 'Vad ska du räkna ut?', kol: 2, val: [['fart', 'Farten', 'Hur fort ska tåget köra?'], ['tid', 'Tiden', 'När ska tåget starta?'], ['mote', 'Mötesplatsen', 'Var möts två tåg?'], ['blandat', 'Blandat', 'Fart, tid och sträcka']] },
      { id: 'mot', namn: 'Hur vill ni spela?', val: [['kompis', 'Två spelare', 'Fem tåg var'], ['sjalv', 'Själv', 'Åtta tåg, slå ditt rekord'], ['klass', 'Hela klassen', 'Åtta tåg på tavlan']] }
    ],
    regler: v => ['Välj ett tåg. <b>Snabbtåget</b> har fler passagerare, men talen är knepigare.', 'Tågen kan bara mötas på mötesplatsen, där det finns dubbla spår.', 'Räkna ut det som saknas och skicka i väg tåget.', 'Rätt svar ger en poäng för varje passagerare. Klarar du det på andra försöket får du hälften.', v.mot === 'kompis' ? 'Den som har fått fram flest passagerare vinner.' : 'Hur många passagerare får du fram?'],
    starta: v => { val = { ...v }; borjar = 0; s.visa('spel'); PX.passa(plan); nytt(); }, vy: (c, b, h) => { const k = Math.max(1, Math.ceil(Math.max(b / B, h / H) * 2) / 2); c.imageSmoothingEnabled = false; c.save(); c.translate((b - B * k) / 2 | 0, h - H * k | 0); c.scale(k, k); c.drawImage(land, 0, 0); ruta(c, '#B8AD94', 0, 195, B, 14); for (let x = 0; x < B; x++) rals(c, x, 200); tag(c, 120, 202, BLA); tag(c, 260, 202, GUL, true); c.restore(); }
  });
  addEventListener('resize', () => { if (!$('spel').hidden) PX.passa(plan); });
  $('avsluta').onclick = () => { cancelAnimationFrame(bild); fas = ''; resa = null; $('ovanpa').innerHTML = ''; s.hem(); };
  function nytt() { summa = [0, 0]; nr = 0; valj(); }
  /* Spelare 2 kör det rosa tåget */
  const farg = t => duell() && tur === 1 ? t.replace(/det blå/g, 'det rosa').replace(/Det blå/g, 'Det rosa') : t;
  function visa(h) {
    $('spel').dataset.fas = fas; $('stall').innerHTML = duell() ? `${PX.stallning(val, summa, tur)}<p class="kvar">Tåg ${Math.ceil(nr / 2)} av 5</p>` : `<div class="ovanfor"><b>${summa[0]} passagerare</b><span>Tåg ${nr} av ${antal()}</span></div>`; $('panel').innerHTML = farg(h); $('ovanpa').innerHTML = u ? `<p>${farg(u.fraga)}</p>` : ''; cancelAnimationFrame(bild); rita();
  }
  function valj() {
    if (nr >= antal()) return slut(); tur = duell() ? (borjar + nr) % 2 : 0; nr++; fas = 'valj'; u = resa = null; gissad = null; fel = 0; erbjud = [1, 2].map(Tag.passagerare);
    visa(`<h4>${duell() ? `Spelare ${tur + 1}, välj` : 'Välj'} tåg</h4><div class="tagen">${erbjud.map((p, i) => `<button type="button" data-tag="${i + 1}"><b>${['Lokaltåget', 'Snabbtåget'][i]}</b><em>${p}</em><span>${['passagerare, enklare tal', 'passagerare, knepigare tal'][i]}</span></button>`).join('')}</div>`);
  }
  $('panel').addEventListener('click', e => { const k = e.target.closest('[data-tag]'); if (!k || fas !== 'valj') return; u = Tag.uppdrag(val.niva, Number(k.dataset.tag)); fraga(''); });
  function fraga(h) {
    fas = 'svara'; visa(`${h || `<h4>${duell() ? `Spelare ${tur + 1}, räkna` : 'Räkna'} ut ${{ fart: 'farten', tid: 'starttiden', mote: 'mötesplatsen' }[u.sort]}</h4>`}<div id="svar"></div>`); const tid = u.enhet === 'kl';
    PX.svar($('svar'), { mall: tid ? '<span>kl. <i data-falt="Timme"></i> . <i data-falt="Minut"></i></span>' : `<span><i data-falt="Svar"></i> ${u.enhet}</span>`, max: tid ? 2 : 0, knapp: 'Skicka tåget', klar: v => kor(v.map(PX.varde)) });
  }
  function kor(svar) {
    if (u.sort === 'mote' && (svar[0] <= 0 || svar[0] >= u.D) || u.enhet === 'kl' && (svar[0] > 23 || svar[1] > 59)) { fraga(`<p class="hjalp">${u.enhet === 'kl' ? 'Det finns inget sådant klockslag.' : `Stationerna ligger ${u.D} km från varandra. Mötesplatsen måste ligga emellan.`}</p>`); return; }
    const ok = Tag.ratt(u, svar), d = Tag.avvikelse(u, svar); if (u.sort === 'mote') gissad = svar[0] / u.D; fas = 'rullar';
    /* egen(f) är hur stor del av vägen det egna tåget har kört. slut är när bilden ska stanna. */
    let egen = f => f, stopp = 1; if (!ok && u.sort === 'mote') { stopp = .86; } else if (!ok && d < 0) { const q = Math.max(.35, 1 + d / u.t); egen = f => Math.min(.72, f / q); stopp = Math.min(1, q); } else if (!ok) { const g = u.sort === 'tid' ? Math.min(.8, d / u.t) : 0, q = u.sort === 'fart' ? Math.min(6, 1 + d / u.t) : 1; egen = f => Math.max(0, (f - g) / q); const p = X(u.plats); stopp = 1; for (let f = .3; f <= 1.6; f += .01) { if (HO - (HO - p) * f - (VA + (p - VA) * egen(f)) < 46) { stopp = f; break; } } }
    resa = { ok, svar, egen, slut: stopp, f: 0, t: performance.now(), klar: () => framme(ok, d) }; visa('<h4>Tågen rullar …</h4>');
  }
  const min = d => d >= 600 || d === Infinity ? 'flera timmar' : d < 1 ? 'lite' : Tag.langd(Math.round(d));
  function framme(ok, d) {
    const p = erbjud[u.d - 1], text2 = u.sort === 'mote' ? `Tågen möttes ${d > 0 ? 'innan det blå tåget kom fram till' : 'efter att det blå tåget hade passerat'} mötesplatsen.` : d < 0 ? `Tåget kom ${min(-d)} för tidigt och fick stanna för röd signal.` : `Tåget var ${min(d)} försenat och fick bromsa för det mötande tåget.`;
    if (ok) { const n = fel ? p / 2 : p; summa[tur] += n; fas = 'klar'; efter(`<p class="utrop">Perfekt möte!</p><p>${n} passagerare kom fram.</p><p class="hjalp">${u.los}</p>`); }
    else if (!fel++) { resa = null; const h = `<p class="hjalp">${text2} ${u.tips}</p>`; gissad = null; fraga(h); }
    else { fas = 'klar'; efter(`<p class="utrop">Stopp i trafiken</p><p>${text2}</p><p class="hjalp">${u.los}</p>`); }
  }
  function efter(h) { visa(`${h}<button class="knapp stor" type="button" id="vidare">${nr < antal() ? 'Nästa tåg' : 'Se resultatet'}</button>`); $('vidare').onclick = valj; $('vidare').focus({ preventScroll: true }); }
  function slut() {
    fas = 'slut'; u = resa = null; let h; if (duell()) { const v = summa[0] === summa[1] ? -1 : summa[0] > summa[1] ? 0 : 1; tur = v; h = `<p class="utrop">${PX.vann(val, v)}</p><p>${Math.max(...summa)} passagerare mot ${Math.min(...summa)}</p>`; }
    else { let R = {}; try { R = JSON.parse(localStorage.getItem(REK) || '{}'); } catch (e) { /* privat fönster */ } const g = R[val.niva] || 0, ny = summa[0] > g; if (ny && val.mot === 'sjalv') { R[val.niva] = summa[0]; try { localStorage.setItem(REK, JSON.stringify(R)); } catch (e) { /* privat fönster */ } } h = `<p class="utrop">${ny && val.mot === 'sjalv' ? 'Nytt rekord!' : 'Klart!'}</p><p>${summa[0]} passagerare kom fram.</p>${!ny && val.mot === 'sjalv' ? `<p>Ditt rekord är ${g}.</p>` : ''}`; }
    visa(`${h}<button class="knapp stor" type="button" id="igen">Spela igen</button>`); $('igen').onclick = () => { borjar = 1 - borjar; nytt(); }; $('igen').focus({ preventScroll: true });
  }
})();
