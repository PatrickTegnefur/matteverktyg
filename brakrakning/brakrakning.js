/* Räkna med bråk: ritar sidan och sparar framsteg. Räknandet finns i rakna.js, trappan i steg.js och bilderna i visning.js.
   Startsidan ritas av startvy.js.
   Sparas i webbläsaren (pm-brakrakning): valt och senaste steg, läge, bild på eller av, väg i division och antal felfria per steg, och valen för utskrift. Inga elevuppgifter. */
(() => {
  const $ = id => document.getElementById(id);
  const MAL = 5, NYCKEL = 'pm-brakrakning';
  const LAGEN = { visa: 'Tryck på Nästa och se hur det går till.', get egen() { return 'Räkna själv och rätta när du är klar.' + (mellan() ? ' Mellanledet hjälper dig, men du får hoppa över det.' : ''); } };

  /* ---------- Sparade val ---------- */
  let val = { steg: 0, lage: 'steg', bild: true, alt: false, felfria: {} };
  try { val = { ...val, ...JSON.parse(Demo.minne.getItem(NYCKEL)) }; } catch (e) { /* första gången */ }
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
  if (!STEG[val.steg]) val.steg = 0;
  if (!['visa', 'steg', 'egen'].includes(val.lage)) val.lage = 'steg';

  /* ---------- Läget i uppgiften ----------
     L = lösningen med elevens egna val (gemensam nämnare och vad svaret förkortas med).
     skrivet = det som står i rutan i Steg för steg. rutor, vald, fela = På egen hand. */
  let u, L, egna, gjort, felfri, forsok, tips, klar, skrivet, rutor, vald, fela;
  const nu = () => L.steg[gjort], lika = () => u.A[1] === u.C[1];
  // Mellanledet på egen hand: bråken med samma nämnare, eller multiplikationen med det inverterade bråket
  const mellan = () => u.sort === 'as' ? !lika() || u.omskriv : u.metod === 'invertera';
  const falt = () => u.n === 1 ? ['h'] : [...(mellan() ? ['t1', 'n1', 't2', 'n2'] : []), 'h', 't', 'n'];
  /* I Visa mig går det att byta väg i division: från taluppfattning till den generella vägen, eller till varför den fungerar */
  const harVag = () => u.sort === 'div' && !u.sak;      // med hela tal är den generella vägen onödig
  const vag = () => val.lage === 'visa' && val.alt && harVag() ? { alt: true, varfor: u.metod === 'invertera' } : {};

  /* Texterna kommer från rakna.js och innehåller stående bråk. Eleven kan bara skriva siffror. */
  const snyggt = t => t.replace(/ ([·−+=]) /g, '\u00a0$1\u00a0');
  function sag(text, sort = '') { $('sager').className = 'sager' + (sort && ' ar-' + sort); $('platta').className = 'platta' + (sort && ' ar-' + sort); $('sagt').innerHTML = snyggt(text); }

  function nyUppgift() {
    const forra = u && Rakna.uttryck(u);
    do u = STEG[val.steg].ny(); while (Rakna.uttryck(u) === forra);
    felfri = true; borja();
  }
  /* Börjar om med samma tal, till exempel när eleven byter läge */
  function borja() {
    egna = { delare: [] }; L = Rakna.losning(u, vag()); gjort = forsok = tips = 0; klar = false; skrivet = ''; rutor = {}; fela = []; vald = falt()[0];
    if (vald === 'h' && u.n > 1) vald = 't';
    if (val.lage === 'visa') felfri = false;      // den som har sett lösningen får ingen prick för den
    rita(); sag(val.lage === 'steg' ? nu().fraga : Rakna.historia(u) || LAGEN[val.lage]);
  }

  /* ---------- Rita ---------- */
  const NAMN = { t1: 'Första täljaren', n1: 'Första nämnaren', t2: 'Andra täljaren', n2: 'Andra nämnaren', h: 'Hela i svaret', t: 'Täljaren i svaret', n: 'Nämnaren i svaret' };
  function egenRader() {
    const r = k => `<button type="button" class="tal ar-tom${k === 'h' && u.n > 1 ? ' ar-valfri' : ''}${k === vald && !klar ? ' ar-nu' : ''}${fela.includes(k) ? ' ar-fel' : ''}${klar && rutor[k] ? ' ar-ratt' : ''}" data-ruta="${k}"${klar ? ' disabled' : ''} aria-label="${NAMN[k]}${rutor[k] ? `, ${rutor[k]}` : ', tom'}">${rutor[k] || '&nbsp;'}</button>`;
    const b = (t, n) => `<span class="bb"><span>${r(t)}</span><span>${r(n)}</span></span>`, lik = '<span class="tk lik">=</span>';
    return `<div class="brad"><span class="tk lik"></span>${Visning.uppgiften(u)}</div>`
      + (mellan() ? `<div class="brad ar-mellan">${lik}${b('t1', 'n1')}<span class="tk">${u.sort === 'div' ? '·' : Rakna.TK[u.s]}</span>${b('t2', 'n2')}</div>` : '')
      + `<div class="brad">${lik}<span class="hel">${r('h')}</span>${u.n > 1 ? b('t', 'n') : ''}</div>`;
  }
  function rita() {
    const egen = val.lage === 'egen', steg = val.lage === 'steg', s = !klar && !egen && nu(), hade = $('papper').contains(document.activeElement);
    const ser = steg && s ? s.ser : val.lage === 'visa' && gjort && !klar ? L.steg[gjort - 1].ser : [];
    // På egen hand kommer bilden fram med ledtråden och när uppgiften är klar
    const bild = val.bild && (!egen || tips || klar) && Visning.bild(u, L, egen ? (klar ? 99 : u.sort === 'as' ? 0 : tips >> 1) : gjort, vag().alt);
    $('papper').innerHTML = `<div class="rakningen">${egen ? egenRader() : Visning.rader(L, gjort, { nu: steg && s && !s.svarsval ? skrivet : null, ser, senast: val.lage === 'visa' ? gjort - 1 : -1 })}</div>${bild || ''}`;
    if (hade && egen && !klar) $('papper').querySelector(`[data-ruta="${vald}"]`).focus({ preventScroll: true });

    const vill = steg && s && s.svarsval;
    $('valen').hidden = !vill; $('valen').innerHTML = vill ? vill.map((t, i) => `<button type="button" class="pt-knapp pt-knapp--sekundar" data-val="${i}">${t}</button>`).join('') : '';
    $('siffror').hidden = $('sudda').hidden = val.lage === 'visa' || !!vill;
    $('svara').hidden = !steg || !!vill; $('ratta').hidden = !egen;
    ['siffror', 'sudda', 'svara', 'ratta'].forEach(id => $(id).classList.toggle('ar-vilande', klar));      // platsen är kvar, så att papperet inte hoppar
    $('nastasteg').hidden = !klar || !STEG[val.steg + 1] || (val.felfria[STEG[val.steg].id] || 0) < MAL;
    $('nasta').hidden = val.lage !== 'visa' || klar; $('bak').hidden = val.lage !== 'visa'; $('bak').disabled = !gjort;
    $('ledtrad').hidden = val.lage === 'visa'; $('ledtrad').disabled = klar;
    $('ny').className = 'pt-knapp' + (klar ? '' : ' pt-knapp--sekundar'); $('ny').textContent = klar ? 'Nästa uppgift' : 'Ny uppgift';
    $('sjalv').hidden = !(klar && val.lage === 'visa');
    $('vag').hidden = val.lage !== 'visa' || !harVag();
    $('vag').textContent = u.metod === 'invertera' ? (val.alt ? 'Bara beräkningen' : 'Visa varför') : val.alt ? 'Tänk med delar' : 'Generella vägen';
    storlek();      // sist, när knapparna under papperet har fått sin höjd
  }

  /* Papperet blir så stort som ytan tillåter. Allt på det mäts i em, så storleken styrs av ett enda mått. */
  function storlek() {
    const p = $('papper'), yta = $('plan'), MATT = 20;
    p.style.fontSize = MATT + 'px';
    const bild = p.querySelector('.staplar'); let b, em;
    const mat = () => { b = p.offsetWidth; em = Math.max(12, Math.min(40, MATT * Math.min((Plan.ledig(yta) - 6) / b, (yta.clientHeight - 6) / p.offsetHeight))); };
    bild?.removeAttribute('data-trangt'); mat();
    if (bild && em < 13.5) { bild.setAttribute('data-trangt', ''); mat(); }      // på en liten skärm är siffrorna viktigare än bilden
    p.style.fontSize = Math.floor(em * 4) / 4 + 'px';
    // Strecken avrundas till hela pixlar, så ett högt papper kan bli lite för stort. Då krymps det en gång till.
    const over = p.offsetHeight / (yta.clientHeight - 2); if (over > 1 && em > 12) { em = Math.max(12, em / over - .25); p.style.fontSize = Math.floor(em * 4) / 4 + 'px'; } Plan.satt(yta, b * em / MATT + 6);
    (p.querySelector('.ar-nu') || val.lage === 'visa' && [...p.querySelectorAll('.brad:not(.ar-dold)')].at(-1) || null)?.scrollIntoView({ block: 'nearest' });      // på mycket små skärmar går papperet att rulla
  }
  const vakt = new ResizeObserver(() => { if (u && !$('ovning').hidden) storlek(); }); vakt.observe($('ovning')); vakt.observe($('plan'));
  document.fonts?.ready.then(() => { if (u && !$('ovning').hidden) storlek(); });

  /* ---------- Visa mig ---------- */
  function visaNasta(hopp) {
    gjort = Math.max(0, gjort + hopp); klar = gjort === L.steg.length; rita();
    sag(gjort ? L.steg[gjort - 1].visa + (klar ? ` Svaret är ${Rakna.svar(u)}.${vag().alt && u.metod !== 'invertera' ? ' Den här vägen fungerar alltid, men här räcker det att tänka med delar.' : ''}` : '') : Rakna.historia(u) || LAGEN.visa, klar ? 'ratt' : '');
  }

  /* ---------- Steg för steg ---------- */
  function svara(v) {
    const s = nu();
    if (s.ok ? s.ok(v) : v === s.v) {
      if (s.val === 'delare') egna.delare[s.nr] = v; else if (s.val) egna[s.val] = v;      // N eller k
      if (s.val) L = Rakna.losning(u, egna);       // resten av lösningen bygger på det eleven valde
      return vidare(s.efter ? s.efter(v) : '');
    }
    felfri = false; forsok++; skrivet = '';
    if (forsok >= 3) return vidare(`${s.visa} `);      // efter tre försök fyller datorn i
    rita(); sag(s.fel(v), 'fel'); skaka($('papper').querySelector('.ar-nu') || $('valen'));
  }
  const skicka = () => skrivet ? svara(+skrivet) : sag(nu().fraga);
  function vidare(forst = '') {
    gjort++; forsok = tips = 0; skrivet = '';
    if (gjort === L.steg.length) return fardig(forst);
    rita(); sag(forst + nu().fraga);
  }
  const skaka = e => { e.classList.remove('skaka'); void e.offsetWidth; e.classList.add('skaka'); };

  /* ---------- På egen hand ---------- */
  function flytta(hopp) { const f = falt(), i = f.indexOf(vald) + hopp; if (!f[i]) return false; vald = f[i]; rita(); return true; }
  function ratta() {
    const tal = Object.fromEntries(['t1', 'n1', 't2', 'n2', 'h', 't', 'n'].map(k => [k, rutor[k] ? +rutor[k] : null]));
    const r = Rakna.ratta(u, tal);
    fela = r.fel;
    if (r.ratt) return fardig('', r.text);
    if (!r.mild) felfri = false;
    if (r.fel[0]) vald = r.fel[0];
    rita(); sag(r.text, r.mild ? '' : 'fel'); if (!r.mild) skaka($('papper'));
  }

  /* ---------- Siffrorna ---------- */
  function siffra(t) {
    if (klar || val.lage === 'visa') return;
    if (val.lage === 'steg') { if (nu().svarsval) return; if (skrivet.length < 3) skrivet = (skrivet === '0' ? '' : skrivet) + t; }
    else { const f = rutor[vald] || ''; if (fela.includes(vald)) rutor[vald] = t; else if (f.length < 3) rutor[vald] = (f === '0' ? '' : f) + t; fela = fela.filter(k => k !== vald); }
    rita();
  }
  function sudda() {
    if (klar) return;
    if (val.lage === 'steg') skrivet = skrivet.slice(0, -1);
    else if (rutor[vald]) { rutor[vald] = rutor[vald].slice(0, -1); fela = fela.filter(k => k !== vald); }
    else return flytta(-1);
    rita();
  }

  /* ---------- Klar, ledtråd ---------- */
  function fardig(forst = '', sist = '') {
    klar = true; if (val.lage !== 'egen') gjort = L.steg.length;
    const id = STEG[val.steg].id, fore = val.felfria[id] || 0;
    if (felfri) { val.felfria[id] = fore + 1; spara(); }
    rita();
    sag(forst + (felfri && fore + 1 === MAL ? 'Fem felfria! Du är redo för nästa steg.' : `${felfri ? 'Rätt!' : 'Klart!'} ${sist || `Svaret är ${Rakna.svar(u)}.`}`), 'ratt');
    prickar(); trappan(); $('ny').focus({ preventScroll: true });
  }
  function hjalp() {
    felfri = false;
    if (val.lage === 'steg') return sag(tips++ ? nu().visa : nu().tips);
    if (u.sort !== 'as') { const s = L.steg[Math.min(L.steg.length - 1, tips >> 1)], n = tips++; rita(); return sag(n % 2 ? s.visa : `${s.fraga} ${s.tips}`); }
    // På egen hand: frågan till det första som inte är klart, och nästa gång hur man gör
    const tal = k => +rutor[k] || 0, par = [['t1', 'n1', u.A], ['t2', 'n2', u.C]];
    const forlangt = tal('n1') && tal('n1') === tal('n2') && par.every(([t, n, X]) => tal(t) * X[1] === X[0] * tal(n));
    if (forlangt) { egna.N = tal('n1'); }
    const M = Rakna.losning(u, egna), finns = id => M.steg.find(s => s.id === id);
    const s = lika() && !u.omskriv || forlangt ? finns('z') : tips < 2 && (finns('o1') || finns('o2')) || finns('N') || finns('z');
    const n = tips++; rita(); sag(n % 2 ? s.visa : s.id === 'z' ? s.fraga : `${s.fraga} ${s.tips}`);
  }

  /* ---------- Trappan och framstegen ---------- */
  function trappan() {
    let grupp = '';
    $('stegen').innerHTML = STEG.map((s, i) => {
      const n = val.felfria[s.id] || 0, rubrik = s.grupp !== grupp ? `<h3>${grupp = s.grupp}</h3>` : '';
      return `${rubrik}<button type="button" class="steg${n >= MAL ? ' ar-klart' : ''}" data-steg="${i}" aria-pressed="${i === val.steg}">
        <span class="steg__nr">${n >= MAL ? '✓' : i + 1}</span><span>${s.namn}${n ? `<small>${n >= MAL ? 'Klart' : `${n} av ${MAL} felfria`}</small>` : ''}</span></button>`;
    }).join('');
  }
  function prickar() {
    const n = Math.min(MAL, val.felfria[STEG[val.steg].id] || 0);
    $('prickar').innerHTML = Array.from({ length: MAL }, (_, i) => `<i class="${i < n ? 'pa' : ''}"></i>`).join('') + `<span>${n >= MAL ? 'Klart' : `${n} av ${MAL}<span class="pt-dold"> felfria</span>`}</span>`;
  }
  const lagen = () => { document.querySelectorAll('[data-lage]').forEach(k => k.setAttribute('aria-pressed', k.dataset.lage === val.lage)); $('bild').setAttribute('aria-pressed', val.bild); };
  function bytLage(l) { val.lage = l; spara(); lagen(); if (klar && l !== 'visa') nyUppgift(); else borja(); }
  function visaSteg() {
    const s = STEG[val.steg];
    $('stegnamn').textContent = s.namn;
    $('andrasatt').href = `../flera-satt/#brak-${{ Subtraktion: 'sub', Multiplikation: 'mul', Division: 'div' }[s.grupp] || 'add'}`;
    trappan(); prickar(); lagen(); nyUppgift();
  }

  /* ---------- Knappar ---------- */
  $('siffror').onclick = e => { const k = e.target.closest('button'); if (k) siffra(k.dataset.siffra); };
  $('valen').onclick = e => { const k = e.target.closest('[data-val]'); if (k) svara(+k.dataset.val); };
  $('papper').onclick = e => { const k = e.target.closest('[data-ruta]'); if (k && !klar) { vald = k.dataset.ruta; rita(); } };
  document.addEventListener('keydown', e => {
    if (document.documentElement.dataset.vy !== 'ova' || $('info').open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) { if (document.activeElement.closest('.fot, .fokusrad')) document.activeElement.blur(); return siffra(e.key); }      // annars skulle Enter trycka på Ny uppgift
    if (val.lage === 'visa') { if (e.key === 'ArrowRight' && !klar) visaNasta(1); if (e.key === 'ArrowLeft') visaNasta(-1); return; }
    if (klar) return;
    if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); return sudda(); }
    const egen = val.lage === 'egen';
    // Enter svarar även när en siffra på skärmen har fokus. På egen hand går den till nästa ruta och rättar i den sista.
    if (e.key === 'Enter' && !document.activeElement.closest('.fot, .fokusrad, .valen, #sudda')) { e.preventDefault(); if (egen) { if (!flytta(1)) ratta(); } else if (!nu().svarsval) skicka(); return; }
    if (egen && e.key === 'ArrowRight') flytta(1);
    if (egen && e.key === 'ArrowLeft') flytta(-1);
  });
  $('papper').addEventListener('focusin', e => { const k = e.target.dataset?.ruta; if (k && k !== vald && !klar) { vald = k; rita(); } });      // Tab mellan rutorna
  $('sudda').onclick = sudda;
  $('svara').onclick = skicka;
  $('nasta').onclick = () => visaNasta(1);
  $('bak').onclick = () => visaNasta(-1);
  $('vag').onclick = () => { val.alt = !val.alt; spara(); borja(); };
  $('ratta').onclick = ratta;
  $('ledtrad').onclick = hjalp;
  $('ny').onclick = nyUppgift;
  $('sjalv').onclick = () => { val.lage = 'steg'; spara(); lagen(); nyUppgift(); };
  $('bild').onclick = () => { val.bild = !val.bild; spara(); lagen(); rita(); };
  $('hur').onclick = () => { $('meny').open = false; $('info').showModal(); $('info').scrollTop = 0; };
  $('info').onclick = e => { if (e.target === $('info')) $('info').close(); };   // tryck utanför rutan
  document.querySelectorAll('[data-lage]').forEach(k => k.onclick = () => bytLage(k.dataset.lage));
  $('stegen').onclick = e => { const k = e.target.closest('[data-steg]'); if (!k) return; $('meny').open = false; location.hash = STEG[+k.dataset.steg].id; };
  $('nastasteg').onclick = () => { location.hash = STEG[val.steg + 1].id; };
  // Menyn stängs när man trycker utanför den eller på Esc
  document.addEventListener('click', e => { if (!$('meny').contains(e.target)) $('meny').open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('meny').open = false; });
  /* Riktig helskärm, där webbläsaren kan det (inte Safari på iPhone). Övningen fyller fönstret även utan den. */
  $('helskarm').hidden = !document.fullscreenEnabled;
  $('helskarm').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
  document.addEventListener('fullscreenchange', () => $('helskarm').setAttribute('aria-pressed', !!document.fullscreenElement));
  $('avsluta').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); };

  /* ---------- Startsidan eller övningen ----------
     Adressen bestämmer: utan # visas startsidan, #add3 öppnar ett steg och #add3-egen väljer även läge. #utskrift är arbetsbladen. */
  function visaVy() {
    const [, id, lage] = location.hash.match(/^#([a-z]+\d*)(?:-(visa|steg|egen))?$/) || [], i = STEG.findIndex(s => s.id === id);
    const skriv = id === 'utskrift';
    document.documentElement.dataset.vy = skriv ? 'utskrift' : i < 0 ? 'start' : 'ova';
    $('start').hidden = i >= 0 || skriv; $('ovning').hidden = i < 0; $('utskrift').hidden = !skriv; scrollTo(0, 0);
    if (skriv) { Startvy.stanna(); document.title = 'Skriv ut uppgifter – Räkna med bråk'; return Utskrift.visa(val, spara); }
    if (i < 0) { document.title = 'Räkna med bråk'; return Startvy.rita(val); }
    Startvy.stanna(); $('meny').open = false;
    val.steg = i; val.senast = id; if (lage) val.lage = lage;
    spara(); document.title = `${STEG[i].namn} – Räkna med bråk`; visaSteg();
  }
  addEventListener('hashchange', visaVy); visaVy();
})();
