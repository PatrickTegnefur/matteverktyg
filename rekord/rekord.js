/* Rekordjakten: sidan. Uppgifterna finns i spel.js, figurerna i ../algebraloppet/pixel.js och det gemensamma utseendet i ../gemensamt/pixelspel.js */
(() => {
  const { $, K, ruta, tal } = PX, bana = $('bana'), W = 312, H = 208, MARK = 168, STEG = 44, SPARAT = 'pm-rekordtider', FIGUR = { tabeller: 0, plus: 4, negativa: 2, decimal: 3, procent: 1, tio: 5 };
  let val, l, nr, fas = '', steg, fel, langsam, borjade, pausad, visat = 0, snubblar = 0, minne = {}, slinga = 0;
  try { minne = JSON.parse(localStorage.getItem(SPARAT) || '{}') || {}; } catch (e) { /* första gången */ }
  const lagra = () => { try { localStorage.setItem(SPARAT, JSON.stringify(minne)); } catch (e) { /* privat fönster */ } }, idag = () => new Date().toLocaleDateString('sv-SE'), nu = () => performance.now() / 1000;
  const rek = n => minne[n] && minne[n].bast ? Rekord.klocka(minne[n].bast.tid) : '', tid = () => (pausad || nu()) - borjade;

  const s = PX.sida({
    namn: 'Rekordjakten', titel: 'REKORD JAKTEN', under: 'Tjugo uppgifter i huvudet. Slå dig själv!', minne: 'pm-rekord', ensam: true,
    grupper: [
      { id: 'niva', namn: 'Välj bana', val: [['tabeller', 'Tabellerna', 'Gånger och delat med'], ['plus', 'Plus och minus', 'Hela tal'], ['tio', 'Tio i taget', '10, 100, 1 000 och 0,1'], ['decimal', 'Decimaltal', 'Alla fyra räknesätten'], ['procent', 'Procent och bråk', 'Delen av ett tal'], ['negativa', 'Negativa tal', 'Alla fyra räknesätten']] },
      { id: 'spoke', namn: 'Vill du springa mot ditt rekord?', val: [['med', 'Med spöke', 'Spöket springer som när du satte rekordet'], ['utan', 'Utan spöke', 'Bara du och uppgifterna']] }
    ],
    regler: v => ['Räkna i huvudet och skriv svaret. För varje svar springer du en bit.', `Varje fel ger ${Rekord.STRAFF} sekunder extra. Tiden står still medan du tittar på det rätta svaret.`, 'Banan har alltid samma tjugo uppgifter, men i ny ordning. Då ser du om du blir bättre.', 'Spela en gång om dagen och försök slå ditt eget rekord. Det sparas i den här webbläsaren.', `<b>Ditt rekord: ${rek(v.niva) || 'inget än'}</b>`],
    starta: v => { val = { ...v }; nytt(); }, vy: (c, b, h) => { PX.himmel(c, b, h); const y = Math.round(h * .66); PX.gras(c, 0, y, b, h - y); ruta(c, '#C9683C', 0, y + 10, b, 26); ruta(c, '#fff', 0, y + 18, b, 1); ruta(c, '#fff', 0, y + 27, b, 1); [0, 4, 2, 3, 1, 5].forEach((f, i) => figur(c, f, i % 2, 20 + i * (b - 40) / 5 | 0, y + (i % 2 ? 26 : 34))); },
    extra: [['Rensa mina rekord', () => { if (Object.keys(minne).length) { $('start').querySelector('[data-extra]').textContent = 'Tryck en gång till för att rensa'; if (rensa) { minne = {}; lagra(); s.hem(); } rensa = !rensa; if (!rensa) $('start').querySelector('[data-extra]').textContent = 'Rekorden är rensade'; } }]]
  });
  let rensa = false;
  function figur(c, n, i, x, y, spok) { for (const m of Pixel.FIGURER[n].rita(i).matchAll(/x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="3" fill="([^"]+)"/g)) ruta(c, spok ? (m[4] === K ? '#5A6FA8' : '#FFFFFF') : m[4], x + m[1] / 3, y + m[2] / 3, m[3] / 3, 1); }
  const stort = document.createElement('canvas'); stort.width = stort.height = 24;
  function stor(c, n, x, y, spok) { const d = stort.getContext('2d'); d.clearRect(0, 0, 24, 24); figur(d, n, 0, 12, 22, spok); c.imageSmoothingEnabled = false; c.globalAlpha = spok ? .62 : 1; c.drawImage(stort, Math.round(x) - 24, Math.round(y) - 44, 48, 48); c.globalAlpha = 1; }
  function nytt() { l = Rekord.omgang(val.niva); nr = 0; steg = []; fel = []; langsam = []; visat = 0; pausad = 0; borjade = 0; fas = 'redo'; s.visa('spel'); PX.passa(bana); redo(); if (!slinga) { slinga = 1; bild(); } }
  addEventListener('resize', () => { if (l && !$('spel').hidden) PX.passa(bana); });
  $('avsluta').onclick = () => { fas = ''; s.hem(); };

  /* ---------- Banan ---------- */
  const spoket = () => val.spoke === 'med' && minne[val.niva] && minne[val.niva].bast;
  function rita() {
    const c = bana.getContext('2d'), kam = visat * STEG, X = 118, t = performance.now(); ruta(c, '#8CCBF2', 0, 0, W, H); ruta(c, '#A9DAF7', 0, 62, W, 60); ruta(c, '#FFF3B8', 258, 14, 22, 22); ruta(c, '#FDD04E', 260, 16, 18, 18);
    for (let i = 0; i < 7; i++) { const x = ((i * 71 - kam * .12) % 420 + 420) % 420 - 40; ruta(c, '#fff', x, 20 + i * 13 % 34, 28, 6); ruta(c, '#fff', x + 6, 15 + i * 13 % 34, 13, 6); }
    for (let x = 0; x < W; x += 2) { const v = x + kam * .35, y = 112 - Math.round((Math.sin(v / 31) * 9 + Math.sin(v / 13) * 4) / 2) * 2; ruta(c, '#6FBF8A', x, y, 2, 40); const w = x + kam * .6, z = 128 - Math.round((Math.sin(w / 24) * 6 + Math.sin(w / 9) * 2) / 2) * 2; ruta(c, '#4FA243', x, z, 2, 30); }
    ruta(c, '#62B84F', 0, 138, W, 70); ruta(c, '#9C4A28', 0, 146, W, 42); ruta(c, '#C9683C', 0, 148, W, 38); ruta(c, '#fff', 0, 166, W, 1); for (let i = Math.floor(kam / 22); i < (kam + W) / 22 + 1; i++) { ruta(c, '#B5582F', i * 22 - kam | 0, 152 + i * 7 % 12, 9, 1); ruta(c, '#B5582F', (i * 22 - kam | 0) + 8, 173 + i * 5 % 11, 7, 1); ruta(c, '#4FA243', (i * 22 - kam | 0) + 5, 194 + i * 3 % 8, 2, 3); }
    for (let i = 0; i <= l.length; i += 5) { const x = Math.round(X + (i - visat) * STEG); if (x < -40 || x > W + 40) continue; const mal = i === l.length; ruta(c, K, x + 24, mal ? 84 : 110, 3, mal ? 64 : 38); if (mal) { ruta(c, K, x + 24, 84, 42, 24); for (let a = 0; a < 10; a++) for (let b = 0; b < 5; b++) ruta(c, (a + b) % 2 ? '#fff' : K, x + 27 + a * 4 - 1, 86 + b * 4, 4, 4); } else if (i) { ruta(c, K, x + 24, 110, 24, 15); ruta(c, '#FDD04E', x + 26, 112, 20, 11); const t2 = String(i); PX.text(c, t2, x + 37 - t2.length * 3, 114, K); } }
    const g = spoket(), T = borjade ? tid() : 0;
    if (g) { const q = fas === 'slut' ? Rekord.spoke(g.steg, steg[steg.length - 1]) : Rekord.spoke(g.steg, T), x = X + (q - visat) * STEG, y = 160; if (x > W - 14 || x < 14) { const h = x > 14; ruta(c, K, h ? W - 30 : 4, 128, 26, 17); ruta(c, '#fff', h ? W - 28 : 6, 130, 22, 13); for (let i = 0; i < 5; i++) ruta(c, '#5A6FA8', h ? W - 21 + i : 19 - i, 132 + i, 1, 9 - 2 * i); } else stor(c, FIGUR[val.niva], x, y - (q < l.length && borjade && !pausad ? (t / 110 | 0) % 2 * 3 : 0), true); }
    const spring = fas === 'svar' && Math.abs(visat - nr) > .02, snubbel = t < snubblar; ruta(c, 'rgba(30,16,10,.3)', X - 14, 181, 28, 4); stor(c, FIGUR[val.niva], X + (snubbel ? (t / 60 | 0) % 2 * 4 - 2 : 0), 182 - (spring ? (t / 70 | 0) % 2 * 5 : fas === 'slut' ? Math.abs(Math.sin(t / 160)) * 12 | 0 : 0)); if (spring) for (let i = 0; i < 3; i++) ruta(c, '#E8A27E', X - 26 - i * 9 - (t / 40 | 0) % 6, 176 + i * 3 % 7, 6 - i, 4 - i);
    if (snubbel) PX.text(c, `+${Rekord.STRAFF} S`, X - 14, 122, '#C42C1A');
  }
  function bild() { if ($('spel').hidden) { slinga = 0; return; } if (!document.hidden) { visat = PX.lugnt.matches ? nr : visat + (nr - visat) * .09; if (Math.abs(nr - visat) < .01) visat = nr; rita(); } if (PX.lugnt.matches) setTimeout(bild, 500); else requestAnimationFrame(bild); }

  /* ---------- Uppgifterna ---------- */
  const svaret = q => tal(q.svar).replace(/^(\d)(\d{3})$/, '$1\u00A0$2'), uttryck = q => `<p class="uttryck">${Rekord.html(q.t)}</p>`;
  function visa(h) { const r = rek(val.niva); $('stall').innerHTML = `<div class="ovanfor"><b>${Math.min(nr + (fas === 'svar' ? 1 : 0), l.length)} av ${l.length}</b><span>${r ? `Rekord: ${r}` : 'Första gången'}</span></div>`; $('panel').innerHTML = h; }
  function redo() { visa(`<h4>Är du redo?</h4><p>${spoket() ? 'Spöket är du själv, när du satte ditt rekord.' : 'Tiden börjar när du trycker på knappen.'}</p><button class="knapp stor" type="button" id="kor">Spring!</button>`); $('kor').onclick = () => { borjade = nu(); fas = 'svar'; fraga(''); }; $('kor').focus({ preventScroll: true }); }
  function fraga(hj) {
    const q = l[nr], start = tid(); visa(`${hj}${uttryck(q)}<div id="svar"></div>`);
    PX.svar($('svar'), { komma: ['decimal', 'tio'].includes(val.niva), minus: val.niva === 'negativa', mall: '<span>= <i data-falt="Svar"></i></span>', klar: v => {
      const ratt = Math.abs(PX.varde(v[0]) - q.svar) < 1e-9; langsam.push([tid() - start, q]);
      if (ratt) { nr++; steg.push(tid()); vidare('<p class="ratt">Rätt!</p>'); return; }
      pausad = nu(); fel.push(q); snubblar = performance.now() + 700; visa(`<p class="utrop">Inte riktigt</p>${uttryck(q)}<p>Rätt svar är <b class="stort">${svaret(q)}</b>. Du skrev ${v[0]}.</p><button class="knapp stor" type="button" id="vidare">Spring vidare</button>`);
      $('vidare').onclick = () => { borjade += nu() - pausad - Rekord.STRAFF; pausad = 0; nr++; steg.push(tid()); vidare(''); }; $('vidare').focus({ preventScroll: true });
    } });
  }
  function vidare(hj) { if (nr < l.length) fraga(hj); else slut(); }
  function slut() {
    fas = 'slut'; const T = steg[steg.length - 1]; pausad = nu(); const r = Rekord.spara(minne[val.niva], T, steg, idag()); minne[val.niva] = r.m; lagra(); const d = r.m.dagar.slice(-7), max = Math.max(...d.map(x => x[1])), sega = langsam.filter(x => !fel.includes(x[1])).sort((a, b) => b[0] - a[0]).slice(0, Math.max(0, 4 - fel.length)).map(x => x[1]);
    visa(`<p class="utrop">${r.nytt ? (r.forra ? 'Nytt rekord!' : 'I mål!') : 'I mål!'}</p><p class="tiden">${Rekord.klocka(T)}</p><p>${r.nytt ? (r.forra ? `${Rekord.klocka(r.forra - T)} snabbare än förut.` : 'Det är ditt första rekord. Kom tillbaka och slå det!') : `${Rekord.klocka(T - r.m.bast.tid)} från rekordet.`} ${fel.length ? `${fel.length} fel.` : 'Alla rätt!'}</p>
      ${d.length > 1 ? `<div class="dagar" role="img" aria-label="Din bästa tid de senaste dagarna du spelade">${d.map(x => `<span><i style="height:${Math.max(8, Math.round(40 * x[1] / max))}px"></i>${Number(x[0].slice(8))}/${Number(x[0].slice(5, 7))}</span>`).join('')}</div>` : ''}
      <div class="ova"><p>${fel.length ? 'Öva på de här' : 'De här tog längst tid'}</p><ul>${[...fel, ...sega].slice(0, 4).map(q => `<li>${Rekord.html(q.t)} = ${svaret(q)}</li>`).join('')}</ul></div><button class="knapp stor" type="button" id="igen">Spring igen</button>`); $('igen').onclick = nytt; $('igen').focus({ preventScroll: true });
  }
})();
