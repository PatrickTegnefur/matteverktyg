/* Sänka skepp: sidan. Reglerna och koden finns i spel.js och grafiken i pixel.js. Inget skickas mellan datorerna. */
(() => {
  const $ = id => document.getElementById(id), S = Skepp, P = Pixel, MINNE = 'pm-skepp', lugnt = matchMedia('(prefers-reduced-motion: reduce)');
  let val = { niva: 'positiva', mot: 0, parti: null };
  try { val = { ...val, ...JSON.parse(localStorage.getItem(MINNE) || '{}') }; } catch (e) { /* första gången */ }
  const franAdress = location.hash.slice(1); if (S.niva(franAdress)) val.niva = franAdress;
  const spara = () => { try { localStorage.setItem(MINNE, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
  const VYER = ['start', 'placera', 'koder', 'spel'];
  let vy = 'start', flotta = null, vald = 0, minkod = '';
  /* p = partiet. fas: sikta och mitt när jag skjuter, lyssna och jamfor när den andra skjuter, och slut */
  let p = null, fas = '', sikte = [null, null], aktiv = 0, minus = false, sagt = '', klickad = null, markor = null, datorskott = null, film = null, steg = 0;

  const visa = v => { vy = v; VYER.forEach(x => { $(x).hidden = x !== v; }); $('vy').hidden = v === 'spel'; storlek(); };
  const N = () => S.niva(vy === 'spel' && p ? p.niva : val.niva), dator = () => p.mot === 1, annan = () => dator() ? 'Datorn' : 'Kompisen';

  /* ---------- Havet förstoras i hela skärmpixlar, så att alla rutor blir lika stora ---------- */
  function storlek() {
    document.querySelectorAll('.bord').forEach(b => { if (!b.offsetParent) return; const t = devicePixelRatio || 1, plats = Math.min(b.clientWidth, b.clientHeight || 1e4), h = Math.floor(plats * t / P.W), k = b.firstElementChild; k.style.width = k.style.height = (h >= 1 ? h * P.W / t : plats) + 'px'; });
    if (!$('vy').hidden) { const m = $('vy').parentElement; P.vy($('vy'), Math.ceil(m.clientWidth / 3), Math.ceil(m.clientHeight / 3)); }
    rita();
  }
  addEventListener('resize', storlek);
  ['planhav', 'derashav', 'minahav'].forEach(i => { $(i).width = $(i).height = P.W; });
  setInterval(() => { if (!lugnt.matches && vy !== 'start' && !document.hidden) { steg = 1 - steg; if (!film) rita(); } }, 800);
  const iHavet = (k, e) => { const r = k.getBoundingClientRect(); return [(e.clientX - r.left) * P.W / r.width, (e.clientY - r.top) * P.W / r.height]; };

  function rita() {
    if (vy === 'placera') { const c = $('planhav').getContext('2d'), n = N(), kr = S.krockar(flotta); P.hav(c, n, steg); flotta.forEach((s, i) => P.skepp(c, n, s, 0, { fel: kr[i] })); P.siffror(c, n); const f = flotta[vald]; if (document.activeElement === $('planhav')) P.ring(c, ...P.plats(n, f.x, f.y), '#FDD04E'); }
    if (vy === 'spel') { ritaHav('derashav', 1); ritaHav('minahav', 0); }
  }
  function ritaHav(id, vem) {
    const c = $(id).getContext('2d'), n = N(), g = S.lage(p), slut = g.vinnare !== null; P.hav(c, n, steg);
    const dolj = film && film.hav === vem, sista = g.skott.length - 1;
    p.flottor[vem].forEach((s, i) => { const s1 = g.sank[vem][i] && !(dolj && g.sista.nr === i); if (vem === 0 || s1 || slut && !film) P.skepp(c, n, s, vem, { sankt: s1 }); });
    g.skott.forEach((s, i) => { if (s.av === vem || dolj && i === sista) return; const m = P.plats(n, s.x, s.y); if (s.traff) P.traff(c, ...m, (steg + i) % 2); else P.bom(c, ...m); });
    P.siffror(c, n);
    const s = g.sista; if (s && s.av !== vem && !film && !slut) P.ring(c, ...P.plats(n, s.x, s.y), '#FFFFFF');
    if (vem === 0 && klickad) P.ring(c, ...P.plats(n, ...klickad), '#FDD04E');
    if (vem === 0 && fas === 'lyssna' && markor) P.ring(c, ...P.plats(n, ...markor), '#FDD04E');
    if (dolj) P.skott(c, ...P.plats(n, s.x, s.y), film.del, s.traff);
  }
  /* Kulan flyger, och först därefter visas resultatet */
  function skjut(hav, sedan) {
    if (lugnt.matches) { sedan(); return; }
    const t0 = performance.now(), tid = 1150; film = { hav, del: 0 }; $('spel').classList.add('flyger');
    const bild = t => { if (!film) return; film.del = Math.min(1, Math.max(0, (t - t0) / tid)); if (film.del < 1) { rita(); requestAnimationFrame(bild); } else { film = null; $('spel').classList.remove('flyger'); sedan(); } };
    requestAnimationFrame(bild);
  }

  /* ---------- Startsidan ---------- */
  const REGLER = [
    ['Sätt er så att ni inte ser varandras skärmar. Välj samma hav på båda datorerna.', 'Placera skeppen och byt kod med varandra. Koden berättar för datorn var skeppen ligger.', 'Skriv koordinaterna, skjut och säg dem högt. Den andra klickar på punkten i sitt hav.', 'Jämför bilderna. Får ni olika bilder har någon tagit fel punkt.', 'Träff ger ett skott till. Den som sänker hela flottan först vinner.'],
    ['Placera skeppen i ditt hav.', 'Skriv koordinaterna till punkten som du vill skjuta mot.', 'När datorn skjuter säger den två koordinater. Klicka på rätt punkt i ditt hav.', 'Träff ger ett skott till. Den som sänker hela flottan först vinner.']
  ];
  function ritaStart() {
    $('nivaer').innerHTML = S.NIVAER.map(n => `<button type="button" data-v="${n.id}" aria-pressed="${n.id === val.niva}"><b>${n.namn}</b>${n.kort}</button>`).join('');
    $('mot').innerHTML = [['En kompis', 'Ni har varsin dator'], ['Datorn', 'Öva på egen hand']].map(([a, b], i) => `<button type="button" data-v="${i}" aria-pressed="${i === val.mot}"><b>${a}</b>${b}</button>`).join('');
    $('regler').innerHTML = REGLER[val.mot].map(r => `<li>${r}</li>`).join(''); $('regler').previousElementSibling.textContent = val.mot ? 'Så spelar du' : 'Så spelar ni'; $('fortsatt').hidden = !val.parti;
  }
  [['nivaer', v => { val.niva = v; }], ['mot', v => { val.mot = Number(v); }]].forEach(([id, satt]) => { $(id).onclick = e => { const k = e.target.closest('button'); if (!k) return; satt(k.dataset.v); spara(); ritaStart(); $(id).querySelector('[aria-pressed="true"]').focus(); }; });
  $('starta').onclick = () => { flotta = S.slumpaFlotta(N()); vald = 0; visa('placera'); krock(); };
  $('fortsatt').onclick = () => { p = val.parti; oppna(); };
  document.querySelectorAll('[data-hem]').forEach(k => { k.onclick = () => { film = null; p = null; ritaStart(); visa('start'); $('starta').focus(); }; });

  /* ---------- Placera skeppen: dra för att flytta, klicka för att vrida ---------- */
  let drag = null; const hav = $('planhav');
  function krock() { const k = S.krockar(flotta).some(Boolean); $('krock').textContent = k ? 'Två skepp ligger på samma punkt. Flytta ett av dem.' : ''; $('klar').disabled = k; rita(); }
  const vrid = () => { const s = flotta[vald]; flotta[vald] = S.inne(N(), { ...s, r: 1 - s.r }); krock(); };
  hav.onpointerdown = e => {
    const n = N(), q = iHavet(hav, e), t = P.punkt(n, ...q); if (!t) return; let i = -1; for (let k = flotta.length - 1; k >= 0; k--) if (S.pa(flotta[k], ...t)) { i = k; break; }
    if (i < 0) return; vald = i; drag = { fran: q, dx: flotta[i].x - t[0], dy: flotta[i].y - t[1], flyttat: false }; try { hav.setPointerCapture(e.pointerId); } catch (f) { /* pekaren är redan släppt */ } rita();
  };
  hav.onpointermove = e => {
    const q = iHavet(hav, e), n = N(), t = P.punkt(n, ...q); if (!drag) { hav.style.cursor = t && flotta.some(s => S.pa(s, ...t)) ? 'grab' : ''; return; }
    if (Math.hypot(q[0] - drag.fran[0], q[1] - drag.fran[1]) > 6) drag.flyttat = true; if (!t || !drag.flyttat) return;
    const s = S.inne(n, { ...flotta[vald], x: t[0] + drag.dx, y: t[1] + drag.dy }); if (s.x !== flotta[vald].x || s.y !== flotta[vald].y) { flotta[vald] = s; krock(); }
  };
  hav.onpointerup = () => { if (drag && !drag.flyttat) vrid(); drag = null; }; hav.onpointercancel = () => { drag = null; };
  const PIL = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  hav.onkeydown = e => { const s = flotta[vald]; if (PIL[e.key]) flotta[vald] = S.inne(N(), { ...s, x: s.x + PIL[e.key][0], y: s.y + PIL[e.key][1] }); else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); vrid(); return; } else if (e.key.toLowerCase() === 'n') vald = (vald + 1) % flotta.length; else return; e.preventDefault(); krock(); };
  hav.onfocus = hav.onblur = rita;
  $('vrid').onclick = vrid; $('slumpa').onclick = () => { flotta = S.slumpaFlotta(N()); krock(); };
  $('klar').onclick = () => {
    if (val.mot === 1) { nytt([flotta, S.slumpaFlotta(N())], Math.random() < .5 ? 0 : 1); return; }
    minkod = S.koda(val.niva, flotta); $('minkod').textContent = minkod.slice(0, 4) + '-' + minkod.slice(4); $('deraskod').value = ''; $('kodfel').textContent = ''; visa('koder'); $('deraskod').focus();
  };

  /* ---------- Koderna ---------- */
  $('tillplacera').onclick = () => { visa('placera'); krock(); };
  $('deraskod').oninput = e => { const t = S.stada(e.target.value).slice(0, 8); e.target.value = t.length > 4 ? t.slice(0, 4) + '-' + t.slice(4) : t; $('kodfel').textContent = ''; };
  $('deraskod').onkeydown = e => { if (e.key === 'Enter') $('borja').click(); };
  $('borja').onclick = () => {
    const t = S.stada($('deraskod').value), a = S.avkoda(t);
    const fel = t.length < 8 ? 'Koden ska ha åtta tecken.' : t === minkod ? 'Det där är din egen kod. Skriv kompisens.' : !a ? 'Någon bokstav eller siffra är fel. Jämför tecken för tecken.' : a.niva !== val.niva ? `Kompisen har valt ett annat hav, ${S.niva(a.niva).namn}. Välj samma hav båda två.` : '';
    $('kodfel').textContent = fel; if (fel) { $('deraskod').focus(); return; }
    nytt([flotta, a.flotta], S.jagBorjar(minkod, t) ? 0 : 1);
  };

  /* ---------- Partiet ---------- */
  function nytt(flottor, borjar) { p = { niva: val.niva, mot: val.mot, flottor, borjar, skott: [], ratt: 0, fel: 0 }; val.parti = p; spara(); oppna(); }
  function oppna() { film = null; $('spel').classList.remove('flyger'); sagt = p.skott.length ? '' : `<p class="utrop">${S.lage(p).tur ? annan() + ' börjar!' : 'Du börjar!'}</p>`; nasta(); if (p.vantar) { fas = 'mitt'; val.parti = p; spara(); panel(); } visa('spel'); fokus(); }
  function nasta() {
    const g = S.lage(p); sikte = [null, null]; aktiv = 0; minus = false; klickad = null; markor = null; datorskott = null;
    fas = g.vinnare !== null ? 'slut' : g.tur === 0 ? 'sikta' : 'lyssna'; if (fas === 'lyssna' && dator()) datorskott = S.datorns(p);
    val.parti = fas === 'slut' ? null : p; spara(); panel();
  }
  const fokus = () => { const k = fas === 'lyssna' ? $('minahav') : $('panel').querySelector('[data-fokus]'); if (k) k.focus({ preventScroll: true }); };
  const utrop = g => g.sistaSank ? 'Sänkt!' : g.sista.traff ? 'Träff!' : 'Plums!';
  const bild = q => `<div class="bild"><canvas data-bild="${S.bild(...q)}"></canvas><b>${S.BILDER[S.bild(...q)]}</b></div>`;
  function panel() {
    const g = S.lage(p), n = N(), nr = p.skott.length; let h = '';
    if (fas === 'sikta') {
      const tal = Array.from({ length: S.sida(n) }, (_, i) => n.min + i), rad = a => `<div class="axel"><i>${'xy'[a]}</i><div role="group" aria-label="${'xy'[a]}-koordinat">${tal.map(t => `<button type="button" data-a="${a}" data-t="${t}" aria-pressed="${sikte[a] === t}">${S.tal(t)}</button>`).join('')}</div></div>`, ruta = a => `<span class="${sikte[a] === null ? 'tom' : ''}${aktiv === a ? ' nu' : ''}">${sikte[a] === null ? minus && aktiv === a ? '−' : '?' : S.tal(sikte[a])}</span>`;
      const klar = sikte.every(t => t !== null), gammal = klar && S.redan(p, 0, ...sikte);
      h = `${sagt || ''}<h4>${sagt && sagt.includes('igen') ? 'Skjut igen' : 'Din tur att skjuta'}</h4><p class="par">(${ruta(0)};${ruta(1)})</p>${rad(0)}${rad(1)}<button class="knapp stor" type="button" id="eld"${klar && !gammal ? '' : ' disabled'}>Skjut!</button>${gammal ? '<p>Där har du redan skjutit.</p>' : ''}`;
    } else if (fas === 'mitt') {
      const s = g.sista; h = `<p class="utrop">${utrop(g)}</p><p>Säg till kompisen:</p><p class="par">${S.par(s.x, s.y)}</p><p>Kompisen ska få samma bild:</p>${bild([s.x, s.y])}<button class="knapp stor" type="button" id="vidare" data-fokus>Vi har samma bild</button>`;
    } else if (fas === 'lyssna') {
      h = `${sagt || ''}<h4>${annan()} skjuter</h4>${dator() ? `<p class="par">${S.par(datorskott.x, datorskott.y)}</p><p>Klicka på punkten i ditt hav.</p>` : '<p>Lyssna på koordinaterna och klicka på punkten i ditt hav.</p>'}`;
    } else if (fas === 'jamfor') {
      h = `<h4>Jämför bilderna</h4><p>Punkten du klickade på har den här bilden:</p>${bild(klickad)}<p>Har kompisen samma?</p><div class="rad"><button class="knapp" type="button" id="ja" data-fokus>Ja, samma</button><button class="knapp ljus" type="button" id="nej">Nej, en annan</button></div>`;
    } else {
      const mina = g.skott.filter(s => s.av === 0); h = `<p class="utrop">${g.vinnare === 0 ? 'Du vann!' : annan() + ' vann!'}</p><p>${g.vinnare === 0 ? 'Du har sänkt hela flottan.' : 'Hela din flotta är sänkt.'}</p><p>Du sköt ${mina.length} skott och fick ${g.traffar[0]} träffar.${dator() ? ` Du klickade rätt direkt på ${p.ratt} av ${g.skott.length - mina.length} punkter.` : ''}</p><button class="knapp stor" type="button" id="igen" data-fokus>Spela igen</button>`;
    }
    $('panel').innerHTML = h; $('panel').querySelectorAll('[data-bild]').forEach(k => P.bild(k, Number(k.dataset.bild)));
    $('derasnamn').textContent = dator() ? 'Datorns hav' : 'Kompisens hav';
    [['minaflotta', 0], ['derasflotta', 1]].forEach(([id, i]) => { $(id).innerHTML = p.flottor[i].map((s, k) => `<span class="${g.sank[i][k] && !film ? 'borta' : ''}" title="${g.sank[i][k] ? 'Sänkt' : 'Flyter'}">${'<i></i>'.repeat(s.l)}</span>`).join(''); });
    $('spel').dataset.fas = fas; $('angra').hidden = dator() || !nr || fas === 'slut' || fas === 'jamfor'; $('angra').textContent = `Ångra skott ${nr} på båda datorerna`;
    rita();
  }
  const efter = () => { const g = S.lage(p), s = g.sista, igen = s.traff && g.vinnare === null; sagt = `<p class="utrop"><small>${s.av ? annan() + 's skott' : 'Ditt skott'}</small>${utrop(g)}${igen && s.av === 0 ? '<span class="pt-dold"> Skjut igen</span>' : ''}</p>`; nasta(); fokus(); };

  $('panel').onclick = e => {
    const k = e.target.closest('button'); if (!k || film) return;
    if (k.dataset.a) { const a = Number(k.dataset.a); sikte[a] = Number(k.dataset.t); aktiv = sikte[1 - a] === null ? 1 - a : a; minus = false; panel(); $('panel').querySelector(`[data-a="${a}"][data-t="${k.dataset.t}"]`).focus({ preventScroll: true }); }
    else if (k.id === 'eld') eld();
    else if (k.id === 'vidare') { p.vantar = false; efter(); }
    else if (k.id === 'ja') { const [x, y] = klickad; klickad = null; p.skott.push({ av: 1, x, y }); spara(); skjut(0, efter); }
    else if (k.id === 'nej') { const q = klickad; klickad = null; fas = 'lyssna'; sagt = `<p class="hjalp">Du klickade på ${S.par(...q)}. Be kompisen säga koordinaterna igen. Första talet är x, åt sidan. Andra talet är y, uppåt eller nedåt.</p>`; panel(); fokus(); }
    else if (k.id === 'igen') { p = null; $('starta').click(); }
  };
  function eld() { const [x, y] = sikte; if (x === null || y === null || S.redan(p, 0, x, y)) return; p.skott.push({ av: 0, x, y }); p.vantar = !dator(); spara(); sagt = ''; skjut(1, () => { if (dator()) efter(); else { fas = 'mitt'; panel(); fokus(); } }); }
  $('angra').onclick = () => { if (film) return; p.skott.pop(); p.vantar = false; sagt = '<p class="hjalp">Skottet är borttaget. Kompisen ska också ångra det.</p>'; nasta(); fokus(); };
  /* Koordinaterna går att skriva på tangentbordet, till exempel -2 3 och Enter */
  addEventListener('keydown', e => {
    if (vy !== 'spel' || fas !== 'sikta' || film || e.ctrlKey || e.metaKey || e.altKey) return; const n = N();
    if (e.key === '-' && n.min < 0) minus = true; else if (/^\d$/.test(e.key)) { const t = minus ? -e.key : Number(e.key); minus = false; if (t < n.min || t > n.max) { panel(); return; } sikte[aktiv] = t || 0; aktiv = sikte[1 - aktiv] === null || aktiv === 0 ? 1 - aktiv : 0; }
    else if (e.key === 'Backspace') { sikte = [null, null]; aktiv = 0; minus = false; } else if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); eld(); return; } else return;
    e.preventDefault(); if (document.activeElement) document.activeElement.blur(); panel();
  });

  /* Den andra skjuter: jag klickar på punkten i mitt eget hav */
  const mitt = $('minahav');
  function valj(q) {
    if (film || fas !== 'lyssna' || !q) return;
    if (dator()) {
      if (q[0] !== datorskott.x || q[1] !== datorskott.y) { datorskott.miss = true; sagt = `<p class="hjalp">Du klickade på ${S.par(...q)}. Första talet är x, åt sidan. Andra talet är y, uppåt eller nedåt.</p>`; panel(); return; }
      if (datorskott.miss) p.fel++; else p.ratt++; p.skott.push({ av: 1, x: q[0], y: q[1] }); spara(); markor = null; skjut(0, efter); return;
    }
    if (S.redan(p, 1, ...q)) { sagt = '<p class="hjalp">Där har kompisen redan skjutit. Be om koordinaterna igen.</p>'; panel(); return; }
    klickad = q; markor = null; fas = 'jamfor'; panel(); fokus();
  }
  mitt.onclick = e => valj(P.punkt(N(), ...iHavet(mitt, e)));
  mitt.onpointermove = e => { if (fas !== 'lyssna' || film) return; markor = P.punkt(N(), ...iHavet(mitt, e)); rita(); }; mitt.onpointerleave = () => { if (markor) { markor = null; rita(); } };
  mitt.onkeydown = e => { if (fas !== 'lyssna' || film) return; const n = N(); if (PIL[e.key]) { const m = markor || [0, 0]; markor = [0, 1].map(i => Math.max(n.min, Math.min(n.max, m[i] + (markor ? PIL[e.key][i] : 0)))); rita(); } else if (e.key === ' ' || e.key === 'Enter') { if (markor) valj(markor); } else return; e.preventDefault(); };

  /* ---------- Utskriften: ett blad var ---------- */
  function system(n) {
    const s = S.sida(n) - 1, c = 120 / s, X = v => 12 + (v - n.min) * c, Y = v => 132 - (v - n.min) * c, tal = [...Array(s + 1)].map((_, i) => n.min + i);
    return `<svg viewBox="0 0 144 146">${tal.map(t => `<path d="M${X(t)} ${Y(n.min)}V${Y(n.max)}M${X(n.min)} ${Y(t)}H${X(n.max)}" stroke="#8A8798" stroke-width=".3"/>`).join('')}<path d="M${X(0)} ${Y(n.min) + 4}V5M${X(n.min) - 4} ${Y(0)}H139" stroke="#100E28" stroke-width=".7"/><path d="M${X(0)} 3l-1.500 3.500h3zM141 ${Y(0)}l-3.500-1.500v3z" fill="#100E28"/><text x="140" y="${Y(0) - 3}">x</text><text x="${X(0) + 5}" y="6">y</text>${tal.map(t => t ? `<text x="${X(t)}" y="${Y(0) + 5}">${S.tal(t)}</text><text x="${X(0) - 2}" y="${Y(t) + 1.4}" text-anchor="end">${S.tal(t)}</text>` : `<text x="${X(0) - 2}" y="${Y(0) + 5}" text-anchor="end">0</text>`).join('')}</svg>`;
  }
  $('skrivut').onclick = () => {
    const n = N(), rot = document.documentElement, tema = rot.dataset.theme;
    $('utskrift').innerHTML = `<h2>Sänka skepp</h2><p class="under">Skriv ut ett blad var. Rita ${n.flotta.length} skepp i ditt hav, ett på ${n.flotta.slice(0, -1).join(', ett på ')} och ett på ${n.flotta[n.flotta.length - 1]} punkter. De ligger vågrätt eller lodrätt och får inte ha någon gemensam punkt.</p>
      <div><h3>Mitt hav</h3>${system(n)}</div><div><h3>Den andras hav</h3>${system(n)}</div>
      <p class="under">Turas om att säga koordinaterna till en punkt, till exempel ${n.min < 0 ? '(−2; 3)' : '(2; 5)'}. Den andra svarar träff, sänkt eller plums. Kryssa träffar och ringa in missar i båda haven. Träff ger ett skott till. Den som sänker hela flottan först vinner.</p><img class="logga" src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" alt="">`;
    rot.dataset.theme = 'light'; addEventListener('afterprint', () => { rot.dataset.theme = tema; }, { once: true });
    $('utskrift').querySelector('.logga').decode().catch(() => {}).then(() => print());
  };
  P.titel($('titel')); ritaStart(); visa('start');
})();
