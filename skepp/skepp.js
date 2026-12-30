/* Sänka skepp: sidan. Reglerna och koden finns i spel.js och grafiken i pixel.js. Inget skickas mellan datorerna. */
(() => {
  const $ = id => document.getElementById(id), S = Skepp, P = Pixel, MINNE = 'pm-skepp', lugnt = matchMedia('(prefers-reduced-motion: reduce)');
  let val = { niva: 'positiva', mot: 0, parti: null };
  try { val = { ...val, ...JSON.parse(localStorage.getItem(MINNE) || '{}') }; } catch (e) { /* första gången */ }
  const franAdress = location.hash.slice(1); if (S.niva(franAdress)) val.niva = franAdress;
  const spara = () => { try { localStorage.setItem(MINNE, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
  const VYER = ['start', 'placera', 'koder', 'spel'];
  let vy = 'start', flotta = null, vald = 0, minkod = '', nasta1 = null, spoke = false;     // nasta1 = skeppet som ska placeras, spoke = om det syns på havet
  /* p = partiet. fas: sikta och mitt när jag skjuter, lyssna och jamfor när den andra skjuter, och slut */
  let p = null, fas = '', sikte = [null, null], aktiv = 0, minus = false, sagt = '', klickad = null, markor = null, datorskott = null, film = null, steg = 0;

  const visa = v => { vy = v; VYER.forEach(x => { $(x).hidden = x !== v; }); $('vy').hidden = v === 'spel'; storlek(); scrollTo(0, 0); };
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
    if (vy === 'placera') {
      const c = $('planhav').getContext('2d'), n = N(), kr = S.krockar(flotta); P.hav(c, n, steg); flotta.forEach((s, i) => P.skepp(c, n, s, 0, { fel: kr[i] }));
      if (nasta1 && spoke) { c.globalAlpha = .72; P.skepp(c, n, nasta1, 0, { fel: !ledigt(nasta1) }); c.globalAlpha = 1; } P.siffror(c, n);
      if (!nasta1 && document.activeElement === $('planhav')) { const f = flotta[vald]; P.ring(c, ...P.plats(n, f.x, f.y), '#FDD04E', P.tatt(n) ? 6 : 9); }
    }
    if (vy === 'spel') { ritaHav('derashav', 1); ritaHav('minahav', 0); }
  }
  function ritaHav(id, vem) {
    const c = $(id).getContext('2d'), n = N(), flyger = film && film.hav === vem, g = S.lage(flyger ? { ...p, skott: p.skott.slice(0, -1) } : p), slut = g.vinnare !== null, lit = P.tatt(n), q = lit ? n.kula ? 13 : 5 : 9; P.hav(c, n, steg);
    p.flottor[vem].forEach((s, i) => { const s1 = g.sank[vem][i]; if (vem === 0 || s1 || slut && !film) P.skepp(c, n, s, vem, { sankt: s1 }); });
    g.prickar[vem].forEach((s, i) => { const m = P.plats(n, s.x, s.y); if (s.nr >= 0) P.traff(c, ...m, (steg + i) % 2, lit); else P.bom(c, ...m, lit); });
    P.siffror(c, n);
    const s = g.sista, f = klickad || fas === 'lyssna' && markor; if (s && s.av !== vem && !film && !slut) P.ring(c, ...P.plats(n, s.x, s.y), '#FFFFFF', q);
    if (vem === 0 && f) { if (lit) P.linjer(c, n, ...f); P.ring(c, ...P.plats(n, ...f), '#FDD04E', lit ? 5 : 9); }
    if (flyger) { const k = p.skott[p.skott.length - 1]; P.skott(c, ...P.plats(n, k.x, k.y), film.del, film.traff); }
  }
  /* Kulan flyger, och först därefter visas resultatet */
  function skjut(hav, sedan) {
    if (lugnt.matches) { sedan(); return; }
    const t0 = performance.now(), tid = 1150; film = { hav, del: 0, traff: S.lage(p).sista.traff }; $('spel').classList.add('flyger');
    const bild = t => { if (!film) return; film.del = Math.min(1, Math.max(0, (t - t0) / tid)); if (film.del < 1) { rita(); requestAnimationFrame(bild); } else { film = null; $('spel').classList.remove('flyger'); sedan(); } };
    requestAnimationFrame(bild);
  }

  /* ---------- Startsidan ---------- */
  const REGLER = [
    ['Sätt er så att ni inte ser varandras skärmar. Välj samma hav på båda datorerna.', 'Placera skeppen och byt kod med varandra. Koden berättar för datorn var skeppen ligger.', 'Skriv koordinaterna, skjut och säg dem högt. Den andra klickar på punkten i sitt hav.', 'Jämför bilderna. Får ni olika bilder har någon tagit fel punkt.', 'Träff ger ett skott till. Den som sänker hela flottan först vinner.'],
    ['Placera skeppen i ditt hav.', 'Skriv koordinaterna till punkten som du vill skjuta mot.', 'När datorn skjuter säger den två koordinater. Klicka på rätt punkt i ditt hav.', 'Träff ger ett skott till. Den som sänker hela flottan först vinner.']
  ];
  /* Knapparna byggs en gång och får bara ny markering. Byggs de om vid varje tryck tappar Safari på telefon färgen tills man skrollar. */
  $('nivaer').innerHTML = S.NIVAER.map(n => `<button type="button" data-v="${n.id}"><b>${n.namn}</b>${n.kort}</button>`).join('');
  $('mot').innerHTML = [['En kompis', 'Ni har varsin dator'], ['Datorn', 'Öva på egen hand']].map(([a, b], i) => `<button type="button" data-v="${i}"><b>${a}</b>${b}</button>`).join('');
  function ritaStart() {
    [['nivaer', val.niva], ['mot', val.mot]].forEach(([id, v]) => $(id).querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k.dataset.v === String(v))));
    $('regler').innerHTML = REGLER[val.mot].map(r => `<li>${r}</li>`).join(''); $('regler').previousElementSibling.textContent = val.mot ? 'Så spelar du' : 'Så spelar ni'; $('fortsatt').hidden = !val.parti; $('kula').hidden = !S.niva(val.niva).kula;
  }
  [['nivaer', v => { val.niva = v; }], ['mot', v => { val.mot = Number(v); }]].forEach(([id, satt]) => { $(id).onclick = e => { const k = e.target.closest('button'); if (!k) return; satt(k.dataset.v); spara(); ritaStart(); }; });
  $('starta').onclick = () => { borjaOm(); visa('placera'); krock(); };
  $('fortsatt').onclick = () => { p = val.parti; oppna(); };
  document.querySelectorAll('[data-hem]').forEach(k => { k.onclick = () => { film = null; p = null; ritaStart(); visa('start'); $('starta').focus(); }; });

  /* ---------- Placera skeppen ett i taget. Ett placerat skepp kan dras till en ny plats, och ett klick vrider det ---------- */
  let drag = null; const hav = $('planhav'), ledigt = s => !S.krockar([...flotta, s])[flotta.length];
  const fram = r => { const n = N(), l = n.flotta[flotta.length]; nasta1 = l ? S.inne(n, { l, x: Math.round((n.min + n.max - (r ? 0 : l)) / 2), y: Math.round((n.min + n.max - (r ? l : 0)) / 2), r, m: val.modell || 0 }) : null; spoke = false; };
  function borjaOm() { flotta = []; vald = 0; fram(0); }
  const text1 = () => { const n = N(), k = flotta.length + 1; return nasta1 ? `<b>Skepp ${k} av ${n.flotta.length}</b><span class="langd">${'<i></i>'.repeat(nasta1.l)}</span>${nasta1.l} punkter` : '<b>Alla skepp är på plats</b>'; };
  function krock() {
    const k = S.krockar(flotta).some(Boolean), aktuellt = nasta1 || flotta[vald];
    $('vilket').innerHTML = text1(); $('hjalp').textContent = nasta1 ? 'Välj utseende och klicka i havet där skeppet ska ligga.' : 'Dra ett skepp för att flytta det. Klicka på det för att vrida det.';
    $('modeller').innerHTML = P.MODELLER.map((m, i) => `<button type="button" data-m="${i}" aria-label="${m}" title="${m}" aria-pressed="${(aktuellt.m || 0) === i}"><canvas></canvas></button>`).join(''); $('modeller').querySelectorAll('canvas').forEach((c, i) => P.modell(c, i));
    $('krock').textContent = k ? 'Två skepp ligger på samma punkt. Flytta ett av dem.' : ''; $('klar').disabled = k || !!nasta1; $('slumpa').textContent = nasta1 ? 'Slumpa resten' : 'Slumpa om'; $('borjaom').hidden = !flotta.length; rita();
  }
  function placera() { if (!nasta1) return; if (!ledigt(nasta1)) { $('krock').textContent = 'Där ligger redan ett skepp.'; rita(); return; } const r = nasta1.r; flotta.push(nasta1); vald = flotta.length - 1; fram(r); krock(); }
  const vrid = () => { const n = N(); if (nasta1) { const s = nasta1, h = s.l >> 1; nasta1 = S.inne(n, { ...s, r: 1 - s.r, x: s.x + (s.r ? -h : h), y: s.y + (s.r ? h : -h) }); spoke = true; } else { const s = flotta[vald]; flotta[vald] = S.inne(n, { ...s, r: 1 - s.r }); } krock(); };
  const sikta1 = t => { const s = nasta1, h = s.l >> 1; nasta1 = S.inne(N(), { ...s, x: t[0] - (s.r ? 0 : h), y: t[1] - (s.r ? h : 0) }); spoke = true; };
  hav.onpointerdown = e => {
    const n = N(), q = iHavet(hav, e), t = P.punkt(n, ...q); if (!t) return; const i = flotta.findIndex(s => S.pa(s, ...t));
    if (i < 0) { if (nasta1) { sikta1(t); drag = { nytt: true }; rita(); } return; }
    vald = i; spoke = false; drag = { fran: q, dx: flotta[i].x - t[0], dy: flotta[i].y - t[1], flyttat: false }; try { hav.setPointerCapture(e.pointerId); } catch (f) { /* pekaren är redan släppt */ } krock();
  };
  hav.onpointermove = e => {
    const q = iHavet(hav, e), n = N(), t = P.punkt(n, ...q);
    if (!drag || drag.nytt) { const pa = t && flotta.some(s => S.pa(s, ...t)); hav.style.cursor = pa && !drag ? 'grab' : ''; if (nasta1 && t) { if (pa && !drag) spoke = false; else sikta1(t); rita(); } return; }
    if (Math.hypot(q[0] - drag.fran[0], q[1] - drag.fran[1]) > 6) drag.flyttat = true; if (!t || !drag.flyttat) return;
    const s = S.inne(n, { ...flotta[vald], x: t[0] + drag.dx, y: t[1] + drag.dy }); if (s.x !== flotta[vald].x || s.y !== flotta[vald].y) { flotta[vald] = s; krock(); }
  };
  hav.onpointerup = () => { const d = drag; drag = null; if (!d) return; if (d.nytt) placera(); else if (!d.flyttat) { const s = flotta[vald]; flotta[vald] = S.inne(N(), { ...s, r: 1 - s.r }); krock(); } };
  hav.onpointercancel = () => { drag = null; }; hav.onpointerleave = () => { if (!drag || drag.nytt) { drag = null; if (nasta1) { spoke = false; rita(); } } };
  const PIL = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  hav.onkeydown = e => {
    const flytta = s => S.inne(N(), { ...s, x: s.x + PIL[e.key][0], y: s.y + PIL[e.key][1] });
    if (PIL[e.key]) { if (nasta1) { nasta1 = spoke ? flytta(nasta1) : nasta1; spoke = true; rita(); } else { flotta[vald] = flytta(flotta[vald]); krock(); } }
    else if (e.key === ' ' || e.key === 'Enter') { if (nasta1 && spoke) placera(); else if (nasta1) { spoke = true; rita(); } } else if (e.key.toLowerCase() === 'n' && !nasta1) { vald = (vald + 1) % flotta.length; krock(); } else return;
    e.preventDefault();
  };
  addEventListener('keydown', e => { if (vy === 'placera' && e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) vrid(); });
  hav.onfocus = hav.onblur = () => rita();
  $('modeller').onclick = e => { const k = e.target.closest('button'); if (!k) return; const m = Number(k.dataset.m); if (nasta1) nasta1.m = m; else flotta[vald].m = m; val.modell = m; spara(); krock(); $('modeller').children[m].focus(); };
  $('vrid').onclick = vrid; $('borjaom').onclick = () => { borjaOm(); krock(); };
  $('slumpa').onclick = () => {
    const n = N(); if (!nasta1) flotta = [];
    const fasta = flotta.slice(); for (let i = 0; ; i++) { const ny = S.slumpaFlotta(n).slice(fasta.length).map(s => ({ ...s, m: Math.floor(Math.random() * P.MODELLER.length) })); if (!S.krockar([...fasta, ...ny]).some(Boolean) || i > 500) { flotta = [...fasta, ...ny]; break; } }
    vald = 0; fram(0); krock();
  };
  $('klar').onclick = () => {
    if (val.mot === 1) { nytt([flotta, S.slumpaFlotta(N()).map(s => ({ ...s, m: Math.floor(Math.random() * P.MODELLER.length) }))], Math.random() < .5 ? 0 : 1); return; }
    minkod = S.koda(val.niva, flotta); $('minkod').textContent = streck(minkod); $('deraskod').placeholder = streck('_'.repeat(minkod.length)); $('deraskod').value = ''; $('kodfel').textContent = ''; visa('koder'); $('deraskod').focus();
  };

  /* ---------- Koderna ---------- */
  const streck = k => { const h = (N().tecken + 1) / 2; return k.length > h ? k.slice(0, h) + '-' + k.slice(h) : k; };
  $('tillplacera').onclick = () => { visa('placera'); krock(); };
  $('deraskod').oninput = e => { e.target.value = streck(S.stada(e.target.value).slice(0, 10)); $('kodfel').textContent = ''; };
  $('deraskod').onkeydown = e => { if (e.key === 'Enter') $('borja').click(); };
  $('borja').onclick = () => {
    const t = S.stada($('deraskod').value), a = S.avkoda(t);
    const fel = t === minkod ? 'Det där är din egen kod. Skriv kompisens.' : !a && t.length !== minkod.length ? `Koden ska ha ${minkod.length === 8 ? 'åtta' : 'tio'} tecken.` : !a ? 'Någon bokstav eller siffra är fel. Jämför tecken för tecken.' : a.niva !== val.niva ? `Kompisen har valt ett annat hav, ${S.niva(a.niva).namn}. Välj samma hav båda två.` : '';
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
  const utrop = g => g.sista.sankte ? 'Sänkt!' : g.sista.traff ? 'Träff!' : 'Plums!';
  const bild = q => `<div class="bild"><canvas data-bild="${S.bild(...q)}"></canvas><b>${S.BILDER[S.bild(...q)]}</b></div>`;
  function panel() {
    const g = S.lage(p), n = N(), nr = p.skott.length; let h = '';
    if (fas === 'sikta') {
      const tal = Array.from({ length: S.sida(n) }, (_, i) => n.min + i), ruta = a => `<button type="button" data-ruta="${a}" class="${sikte[a] === null ? 'tom' : ''}${aktiv === a ? ' nu' : ''}" aria-label="${'xy'[a]}-koordinat ${sikte[a] === null ? 'saknas' : S.tal(sikte[a])}">${sikte[a] === null ? minus && aktiv === a ? '−' : 'xy'[a] : S.tal(sikte[a])}</button>`;
      const klar = sikte.every(t => t !== null), gammal = klar && S.redan(p, 0, ...sikte);
      h = `${sagt || ''}<h4>${sagt && sagt.includes('igen') ? 'Skjut igen' : 'Din tur att skjuta'}</h4><p class="par">(${ruta(0)};${ruta(1)})</p><div class="platta${tal.length === 9 ? ' tre' : ''}">${tal.map(t => `<button type="button" data-t="${t}">${S.tal(t)}</button>`).join('')}</div><button class="knapp stor" type="button" id="eld"${klar && !gammal ? '' : ' disabled'}>Skjut!</button>${gammal ? '<p>Där har du redan skjutit.</p>' : ''}`;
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
    if (k.dataset.t) { valjTal(Number(k.dataset.t)); panel(); const f = $('panel').querySelector(sikte.every(t => t !== null) && !$('eld').disabled ? '#eld' : `[data-t="${k.dataset.t}"]`); f.focus({ preventScroll: true }); }
    else if (k.dataset.ruta) { aktiv = Number(k.dataset.ruta); sikte[aktiv] = null; minus = false; panel(); $('panel').querySelector(`[data-ruta="${aktiv}"]`).focus({ preventScroll: true }); }
    else if (k.id === 'eld') eld();
    else if (k.id === 'vidare') { p.vantar = false; efter(); }
    else if (k.id === 'ja') { const [x, y] = klickad; klickad = null; p.skott.push({ av: 1, x, y }); spara(); skjut(0, efter); }
    else if (k.id === 'nej') { const q = klickad; klickad = null; fas = 'lyssna'; sagt = `<p class="hjalp">Du klickade på ${S.par(...q)}. Be kompisen säga koordinaterna igen. Första talet är x, åt sidan. Andra talet är y, uppåt eller nedåt.</p>`; panel(); fokus(); }
    else if (k.id === 'igen') { p = null; $('starta').click(); }
  };
  function eld() { const [x, y] = sikte; if (x === null || y === null || S.redan(p, 0, x, y)) return; p.skott.push({ av: 0, x, y }); p.vantar = !dator(); spara(); sagt = ''; skjut(1, () => { if (dator()) efter(); else { fas = 'mitt'; panel(); fokus(); } }); }
  $('angra').onclick = () => { if (film) return; p.skott.pop(); p.vantar = false; sagt = '<p class="hjalp">Skottet är borttaget. Kompisen ska också ångra det.</p>'; nasta(); fokus(); };
  /* Talet hamnar i den gula rutan, och den andra rutan står på tur. Är båda ifyllda börjar paret om. */
  function valjTal(t) { if (aktiv === null) { sikte = [null, null]; aktiv = 0; } sikte[aktiv] = t; minus = false; vantar1 = false; aktiv = sikte[1 - aktiv] === null ? 1 - aktiv : null; }
  /* Koordinaterna går att skriva på tangentbordet, till exempel -2 3 och Enter. Efter en etta väntar rutan, eftersom det kan bli 10. */
  let vantar1 = false; const vidare = () => { vantar1 = false; aktiv = sikte[1 - aktiv] === null ? 1 - aktiv : null; };
  addEventListener('keydown', e => {
    if (vy !== 'spel' || fas !== 'sikta' || film || e.ctrlKey || e.metaKey || e.altKey) return; const n = N(), t10 = n.max >= 10; if (aktiv === null || sikte[aktiv] === null) vantar1 = false;
    if (/^[-−]$/.test(e.key) && n.min < 0) { if (vantar1) vidare(); if (aktiv === null) { sikte = [null, null]; aktiv = 0; } minus = true; }
    else if (/^\d$/.test(e.key)) {
      if (vantar1 && e.key === '0') { sikte[aktiv] *= 10; vidare(); }
      else { if (vantar1) vidare(); const t = (minus ? -e.key : Number(e.key)) || 0; if (t < n.min || t > n.max) minus = false; else if (t10 && e.key === '1') { if (aktiv === null) { sikte = [null, null]; aktiv = 0; } sikte[aktiv] = t; minus = false; vantar1 = true; } else valjTal(t); }
    } else if ((e.key === ' ' && !e.target.closest('button') || e.key === ';' || e.key === ',') && vantar1) vidare();
    else if (e.key === 'Backspace') { sikte = [null, null]; aktiv = 0; minus = false; vantar1 = false; } else if (e.key === 'Enter' && (!e.target.closest('button') || e.target.id !== 'eld' && sikte.every(t => t !== null) && !e.target.closest('.fot, .pt-banner'))) { e.preventDefault(); eld(); return; } else return;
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
    return `<svg viewBox="0 0 144 146">${tal.map(t => `<path d="M${X(t)} ${Y(n.min)}V${Y(n.max)}M${X(n.min)} ${Y(t)}H${X(n.max)}" stroke="#8A8798" stroke-width=".3"/>`).join('')}<path d="M${X(0)} ${Y(n.min) + 4}V5M${X(n.min) - 4} ${Y(0)}H139" stroke="#100E28" stroke-width=".7"/><path d="M${X(0)} 3l-1.500 3.500h3zM141 ${Y(0)}l-3.500-1.500v3z" fill="#100E28"/><text x="140" y="${Y(0) - 3}">x</text><text x="${X(0) + 5}" y="6">y</text>${tal.filter(t => s < 12 || t % 2 === 0).map(t => t ? `<text x="${X(t)}" y="${Y(0) + 5}">${S.tal(t)}</text><text x="${X(0) - 2}" y="${Y(t) + 1.4}" text-anchor="end">${S.tal(t)}</text>` : `<text x="${X(0) - 2}" y="${Y(0) + 5}" text-anchor="end">0</text>`).join('')}</svg>`;
  }
  $('skrivut').onclick = () => {
    const n = N(), rot = document.documentElement, tema = rot.dataset.theme;
    $('utskrift').innerHTML = `<h2>Sänka skepp</h2><p class="under">Skriv ut ett blad var. Rita ${n.flotta.length} skepp i ditt hav, ett på ${n.flotta.slice(0, -1).join(', ett på ')} och ett på ${n.flotta[n.flotta.length - 1]} punkter. De ligger vågrätt eller lodrätt och får inte ha någon gemensam punkt.</p>
      <div><h3>Mitt hav</h3>${system(n)}</div><div><h3>Den andras hav</h3>${system(n)}</div>
      <p class="under">Turas om att säga koordinaterna till en punkt, till exempel ${n.min < 0 ? '(−2; 3)' : '(2; 5)'}. Den andra svarar träff, sänkt eller plums. Kryssa träffar och ringa in missar i båda haven. ${n.kula ? 'Kulan träffar också punkterna ett steg runt om. ' : ''}Träff ger ett skott till. Den som sänker hela flottan först vinner.</p><img class="logga" src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" alt="">`;
    rot.dataset.theme = 'light'; addEventListener('afterprint', () => { rot.dataset.theme = tema; }, { once: true });
    $('utskrift').querySelector('.logga').decode().catch(() => {}).then(() => print());
  };
  P.titel($('titel')); ritaStart(); visa('start');
})();
