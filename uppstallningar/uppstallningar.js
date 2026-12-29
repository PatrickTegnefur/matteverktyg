/* Uppställningar: ritar sidan och sparar framsteg. Räknandet finns i uppstallning.js och trappan i steg.js.
   Startsidan ritas av startvy.js.
   Sparas i webbläsaren (pm-uppstallningar): valt och senaste steg, läge och antal felfria per steg. Inga elevuppgifter. */
(() => {
  const $ = id => document.getElementById(id);
  const MAL = 5, NYCKEL = 'pm-uppstallningar';
  const LAGEN = { visa: 'Tryck på Nästa och se hur det går till.', steg: 'Skriv en siffra i taget i den markerade rutan.', egen: 'Räkna själv och rätta när du är klar.' };

  /* ---------- Sparade val ---------- */
  let val = { steg: 0, lage: 'steg', felfria: {} };
  try { val = { ...val, ...JSON.parse(Demo.minne.getItem(NYCKEL)) }; } catch (e) { /* första gången */ }
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
  if (!STEG[val.steg]) val.steg = 0;
  if (!LAGEN[val.lage]) val.lage = 'steg';

  /* ---------- Läget i uppgiften ----------
     gjort = antal steg som är klara (Visa mig och Steg för steg).
     skrivet, struket, vald, rattade = det eleven gjort På egen hand. */
  let u, tipsSer, gjort, felfri, forsok, tips, klar, skrivet, struket, vald, rattade, fela;
  const nyckel = s => `${s.r},${s.c}`, nu = () => u.steg[gjort];

  function sag(text, sort = '') { const s = $('sager'); s.className = 'sager' + (sort && ' ar-' + sort); $('platta').className = 'platta' + (sort && ' ar-' + sort); s.textContent = snyggt(text); }
  // 39852 blir 39 852, och ett räknetecken hamnar aldrig först på en ny rad
  const snyggt = t => t.replace(/\d{4,}/g, n => n.replace(/\B(?=(\d{3})+$)/g, '\u00a0')).replace(/ ([·−+=]) /g, '\u00a0$1\u00a0');

  function nyUppgift() {
    const forra = u && JSON.stringify(u.fast);
    do u = STEG[val.steg].ny(); while (JSON.stringify(u.fast) === forra);
    felfri = true; borja();
  }
  /* Börjar om med samma tal, till exempel när eleven byter läge */
  function borja() {
    gjort = forsok = tips = 0; klar = false; skrivet = {}; struket = new Set(); rattade = new Set(); fela = new Set(); tipsSer = null;
    vald = val.lage === 'egen' ? nyckel(u.svar[0]) : '';
    if (val.lage === 'visa') felfri = false;      // den som har sett lösningen får ingen prick för den
    rita(); sag(val.lage === 'steg' ? nu().fraga : LAGEN[val.lage]);
  }

  /* ---------- Rita ---------- */
  const plats = (r, c, bredd = 1, hog) => `grid-area: ${r + 1} / ${c + 1} / span ${hog ? 2 : 1} / span ${bredd}`;
  function rita() {
    const egen = val.lage === 'egen', aktiv = !klar && !egen && nu(), klara = egen ? [] : u.steg.slice(0, gjort);
    const strykta = new Set(egen ? struket : klara.flatMap(s => (s.stryk || []).map(p => p.join())));
    const klass = (s, mer = '') => `ruta${s.hog ? ' ar-hog' : ''}${strykta.has(nyckel(s)) ? ' ar-struken' : ''}${mer}`;
    // Ringarna runt det som räknas: steget som just visades, steget som är på tur eller ledtråden
    const ser = egen ? tipsSer : val.lage === 'visa' ? u.steg[gjort - 1]?.ser : aktiv && aktiv.ser;
    const ut = (ser || []).map(g => g.hog ? `<svg class="kontur" viewBox="0 0 1 1" aria-hidden="true" style="${plats(g.r, g.c, 2)}"><path d="${Uppstallning.KONTUR}"/></svg>` : `<span class="ring${g.r === 1 && u.sort === 'div' ? ' ar-namnare' : ''}" style="grid-area: ${g.r + 1} / ${g.c + 1} / ${g.r2 + 2} / ${g.c2 + 2}"></span>`);
    ut.push(...u.fast.map(s => {
      const kan = egen && !klar && u.sort === 'sub' && s.r === 2;      // det övre talet går att stryka
      return `<${kan ? 'button type="button"' : 'span'} class="${klass(s, s.ord ? ' ar-ord' : '')}"${kan ? ` data-stryk="${nyckel(s)}" aria-label="Stryk ${s.t}" aria-pressed="${strykta.has(nyckel(s))}"` : ''} style="${plats(s.r, s.c, s.bredd, s.hog)}">${s.t}</${kan ? 'button' : 'span'}>`;
    }));
    u.streck.forEach(s => ut.push(`<span class="linje" style="${plats(s.r, s.c, s.antal)}"></span>`));
    if (egen) {
      [...u.minne.map(s => ({ ...s, minne: true })), ...u.svar].forEach(s => {
        const k = nyckel(s), t = skrivet[k] || '';
        ut.push(`<button type="button" class="${klass(s, ` ar-tom${s.minne || (u.sort === 'sub' && s.r === 1) ? ' ar-minne' : ''}${k === vald && !klar ? ' ar-nu' : ''}${rattade.has(k) ? ' ar-ratt' : ''}${fela.has(k) ? ' ar-fel' : ''}`)}" data-ruta="${k}"${klar ? ' disabled' : ''} aria-label="${s.minne ? 'Minnesruta' : 'Svarsruta'}${t && `, ${t}`}" style="${plats(s.r, s.c, 1, s.hog)}">${t}</button>`);
      });
    } else {
      klara.forEach((s, i) => {
        if (!s.val) ut.push(`<span class="${klass(s, ` ar-skriven${s.minne || u.sort === 'sub' && s.r === 1 ? ' ar-minne' : ''}${i === gjort - 1 && val.lage === 'visa' ? ' ar-senast' : ''}`)}" style="${plats(s.r, s.c, 1, s.hog)}">${s.v}</span>`);
        if (s.ny) ut.push(`<span class="${klass(s.ny, ' ar-skriven ar-minne')}" style="${plats(s.ny.r, s.ny.c)}">${s.ny.t}</span>`);
      });
      if (aktiv && val.lage === 'steg') ut.push(aktiv.val ? '' : `<span class="${klass(aktiv, ' ar-tom ar-nu' + (aktiv.minne || u.sort === 'sub' && aktiv.r === 1 ? ' ar-minne' : ''))}" id="aktiv" style="${plats(aktiv.r, aktiv.c, 1, aktiv.hog)}"></span>`);
    }
    const p = $('papper');
    p.className = `papper papper--${u.sort}`;
    // I täljaren står siffrorna tätt. Den smala kolumnen före varje siffra är platsen för resten, som lyfts upp i stilen
    p.style.gridTemplateColumns = u.sort === 'div' ? Array.from({ length: u.kol }, (_, i) => i >= 2 * u.siffror - 1 ? 'var(--ruta)' : `calc(var(--ruta) * ${i % 2 ? .3 : .7})`).join(' ') : `repeat(${u.kol}, var(--ruta))`;
    p.style.gridTemplateRows = `repeat(${u.rader}, var(--ruta))`;
    p.innerHTML = ut.join('');

    const vill = val.lage === 'steg' && aktiv && aktiv.val;
    $('valen').hidden = !vill; $('valen').innerHTML = vill ? aktiv.val.map((t, i) => `<button type="button" class="pt-knapp pt-knapp--sekundar" data-val="${i}">${t}</button>`).join('') : '';
    $('siffror').hidden = val.lage === 'visa' || !!vill; $('siffror').classList.toggle('ar-vilande', klar);
    $('sudda').hidden = $('ratta').hidden = !egen;
    ['sudda', 'ratta'].forEach(id => $(id).classList.toggle('ar-vilande', klar));      // platsen är kvar, så att papperet inte hoppar
    $('nastasteg').hidden = !klar || !STEG[val.steg + 1] || (val.felfria[STEG[val.steg].id] || 0) < MAL;
    $('nasta').hidden = val.lage !== 'visa' || klar; $('bak').hidden = val.lage !== 'visa'; $('bak').disabled = !gjort;
    $('ledtrad').hidden = val.lage === 'visa'; $('ledtrad').disabled = klar;
    $('ny').className = 'pt-knapp' + (klar ? '' : ' pt-knapp--sekundar'); $('ny').textContent = klar ? 'Nästa uppgift' : 'Ny uppgift';
    $('sjalv').hidden = !(klar && val.lage === 'visa');
    storlek();      // sist, när knapparna under papperet har fått sin höjd
  }

  /* Papperet blir så stort som ytan tillåter. En ruta är alltid ett helt antal pixlar, så att linjerna blir skarpa.
     Måtten räknas i rutor, med luften runt om inräknad (samma som i fokus.css). */
  function storlek() {
    const div = u.sort === 'div', l = u.siffror, yta = $('plan');
    const bredd = div ? l * .7 + (l - 1) * .3 + 1 + Math.max(l, 3) + 1 : u.kol + 1, hojd = div ? u.rader + 1.8 : u.rader + 1;
    const ruta = Math.max(24, Math.min(92, Math.floor(Math.min((Plan.ledig(yta) - 4) / bredd, (yta.clientHeight - 4) / hojd))));
    $('papper').style.setProperty('--ruta', ruta + 'px'); Plan.satt(yta, ruta * bredd + 4);
  }
  const vakt = new ResizeObserver(() => { if (u && !$('ovning').hidden) storlek(); }); vakt.observe($('ovning')); vakt.observe($('plan'));

  /* ---------- Visa mig ---------- */
  function visaNasta(hopp) {
    gjort = Math.max(0, gjort + hopp); klar = gjort === u.steg.length; rita();
    sag(gjort ? u.steg[gjort - 1].visa + (klar ? ` Svaret är ${svar()}.` : '') : LAGEN.visa, klar ? 'ratt' : '');
  }
  const svar = () => u.facit + (u.rest ? ` rest ${u.rest}` : '');

  /* ---------- Steg för steg ---------- */
  function svara(v) {
    const s = nu();
    if (v === s.v) return vidare();
    felfri = false; forsok++;
    if (forsok >= 3) return vidare(`${s.visa} `);      // efter tre försök fyller datorn i
    sag(s.fel(v), 'fel'); skaka($('aktiv') || $('valen'));
  }
  function vidare(forst = '') {
    gjort++; forsok = tips = 0;
    if (gjort === u.steg.length) return fardig(forst);
    rita(); sag(forst + nu().fraga);
  }
  const skaka = e => { e.classList.remove('skaka'); void e.offsetWidth; e.classList.add('skaka'); };

  /* ---------- På egen hand ---------- */
  function skriv(t) {
    if (!vald || rattade.has(vald)) return;
    const minne = !u.svar.some(s => nyckel(s) === vald), fore = skrivet[vald] || '';
    skrivet[vald] = minne && fore.length === 1 ? fore + t : t;     // över en struken siffra kan det stå 13
    fela.delete(vald); tipsSer = null;
    if (!minne) {     // hoppa till nästa ruta på raden, åt det håll man räknar
      const rad = u.svar.filter(s => s.r === +vald.split(',')[0]), i = rad.findIndex(s => nyckel(s) === vald);
      if (rad[i + 1]) vald = nyckel(rad[i + 1]);
    }
    rita();
  }
  function sudda() {
    if (!vald || rattade.has(vald)) return;
    if (!skrivet[vald]) {      // tom ruta: gå tillbaka till den förra
      const rad = u.svar.filter(s => s.r === +vald.split(',')[0]), i = rad.findIndex(s => nyckel(s) === vald);
      if (i > 0 && !rattade.has(nyckel(rad[i - 1]))) vald = nyckel(rad[i - 1]);
    }
    delete skrivet[vald]; fela.delete(vald); struket.delete(vald); rita();
  }
  function ratta() {
    if (!u.svar.some(s => skrivet[nyckel(s)])) return sag(`Skriv ditt svar i rutorna ${u.sort === 'div' ? 'efter likhetstecknet' : 'under strecket'} först.`);
    const r = Uppstallning.ratta(u, k => skrivet[k] || '');
    fela = new Set(r.fel.map(nyckel)); tipsSer = null;
    if (r.ratt) { u.svar.forEach(s => skrivet[nyckel(s)] && rattade.add(nyckel(s))); return fardig(); }
    felfri = false; vald = nyckel(r.fel[0]); rita(); sag(r.text, 'fel'); skaka($('papper'));
  }

  /* ---------- Klar, ledtråd ---------- */
  function fardig(forst = '') {
    klar = true;
    const id = STEG[val.steg].id, fore = val.felfria[id] || 0;
    if (felfri) { val.felfria[id] = fore + 1; spara(); }
    rita();
    sag(forst + (felfri && fore + 1 === MAL ? 'Fem felfria! Du är redo för nästa steg.' : `${felfri ? 'Rätt!' : 'Klart!'} Svaret är ${svar()}.${u.kontroll ? ` Kontrollera: ${u.kontroll}.` : ''}`), 'ratt');
    prickar(); trappan(); $('ny').focus({ preventScroll: true });
  }
  function hjalp() {
    felfri = false;
    if (val.lage === 'steg') return sag(tips++ ? nu().visa : nu().tips);
    // På egen hand: frågan till den första rutan som saknas eller är fel
    if (u.sort === 'div') {
      const q = u.svar.filter(s => s.r === 0).map(s => skrivet[nyckel(s)] || '').join(''), facit = String(u.facit), i = [...facit].findIndex((t, n) => t !== q[n]);
      if (i < 0) return sag('Svaret ser bra ut. Tryck på Rätta.');
      const s = u.steg.filter(x => x.hog)[i]; tipsSer = s.ser; rita(); return sag(`Siffra ${i + 1} i svaret: ${s.fraga}`);
    }
    const s = u.steg.find(x => !x.val && u.svar.some(y => nyckel(y) === nyckel(x)) && skrivet[nyckel(x)] !== String(x.v));
    if (!s) return sag('Svaret ser bra ut. Tryck på Rätta.');
    // Behöver kolumnen en växling är det den som är ledtråden
    const i = u.steg.indexOf(s), vaxling = u.steg.slice(0, i).reverse().find(x => x.val && x.c === s.c);
    sag(vaxling?.v ? vaxling.fel() + ' Växla först.' : s.fraga); vald = nyckel(s); tipsSer = s.ser; rita();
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
  const lagen = () => document.querySelectorAll('[data-lage]').forEach(k => k.setAttribute('aria-pressed', k.dataset.lage === val.lage));
  function bytLage(l) { val.lage = l; spara(); lagen(); if (klar && l !== 'visa') nyUppgift(); else borja(); }
  function visaSteg() {
    const s = STEG[val.steg];
    $('stegnamn').textContent = s.namn;
    $('andrasatt').href = `../flera-satt/#hel-${{ Addition: 'add', Subtraktion: 'sub', Division: 'div' }[s.grupp] || 'mul'}`;
    trappan(); prickar(); lagen(); nyUppgift();
  }

  /* ---------- Knappar ---------- */
  function siffra(t) { if (klar) return; if (val.lage === 'egen') skriv(t); else if (val.lage === 'steg' && !nu().val) svara(+t); }
  $('siffror').onclick = e => { const k = e.target.closest('button'); if (!k) return; if (k.id === 'sudda') { if (!klar) sudda(); } else siffra(k.dataset.siffra); };
  $('valen').onclick = e => { const k = e.target.closest('[data-val]'); if (k) svara(+k.dataset.val); };
  $('papper').onclick = e => {
    const k = e.target.closest('button'); if (!k || klar) return;
    if (k.dataset.stryk) { struket.has(k.dataset.stryk) ? struket.delete(k.dataset.stryk) : struket.add(k.dataset.stryk); }
    else if (u.sort === 'mul' && k.dataset.ruta === vald && skrivet[vald] && !u.svar.some(s => nyckel(s) === vald)) {   // en gång till på minnessiffran stryker den
      struket.has(vald) ? struket.delete(vald) : struket.add(vald);
    } else if (!rattade.has(k.dataset.ruta)) vald = k.dataset.ruta;
    rita();
  };
  document.addEventListener('keydown', e => {
    if (document.documentElement.dataset.vy !== 'ova' || $('info').open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) return siffra(e.key);
    if (val.lage === 'egen' && !klar && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); return sudda(); }
    if (val.lage === 'visa' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { const h = e.key === 'ArrowRight' ? 1 : -1; if (h < 0 || !klar) visaNasta(h); return; }
    if (val.lage === 'egen' && e.key === 'Enter' && !klar && !document.activeElement.closest('button, summary, a')) ratta();
  });
  $('nasta').onclick = () => visaNasta(1);
  $('bak').onclick = () => visaNasta(-1);
  $('ratta').onclick = ratta;
  $('ledtrad').onclick = hjalp;
  $('ny').onclick = nyUppgift;
  $('sjalv').onclick = () => { val.lage = 'steg'; spara(); lagen(); nyUppgift(); };
  $('hur').onclick = () => { $('meny').open = false; $('info').showModal(); $('info').scrollTop = 0; };
  $('info').onclick = e => { if (e.target === $('info')) $('info').close(); };   // tryck utanför rutan
  document.querySelectorAll('[data-lage]').forEach(k => k.onclick = () => bytLage(k.dataset.lage));
  $('stegen').onclick = e => {
    const k = e.target.closest('[data-steg]'); if (!k) return;
    location.hash = STEG[+k.dataset.steg].id;
  };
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
     Adressen bestämmer: utan # visas startsidan, #sub4 öppnar ett steg och #sub4-egen väljer även läge. */
  function visaVy() {
    // Metoderna låg här först. Gamla länkar leder vidare till Flera sätt att räkna.
    const flytt = location.hash.match(/^#(metoder|utskrift(?=-))(?:-(add|sub|mul|div))?(\?fav=[a-z,-]*)?$/);
    if (flytt) return location.replace(`../flera-satt/#${flytt[1] === 'metoder' ? '' : 'blad-'}hel-${flytt[2] || 'mul'}${flytt[3] || ''}`);
    const [, id, lage] = location.hash.match(/^#([a-z]+\d*)(?:-(visa|steg|egen))?$/) || [], i = STEG.findIndex(s => s.id === id);
    document.documentElement.dataset.vy = i < 0 ? 'start' : 'ova';
    const skriv = id === 'utskrift', dela = location.hash.match(/^#delaupp(?:-(\d+)([-x])(\d+)|-(mul))?$/);
    if (skriv) document.documentElement.dataset.vy = 'utskrift';
    $('start').hidden = i >= 0 || skriv || !!dela; $('delaupp').hidden = !dela; $('ovning').hidden = i < 0; $('utskrift').hidden = !skriv; scrollTo(0, 0);
    if (skriv) { Startvy.stanna(); document.title = 'Skriv ut uppgifter – Uppställningar'; return Utskrift.visa(val, spara); }
    if (dela) { document.documentElement.dataset.vy = 'dela'; Startvy.stanna(); document.title = 'Dela upp täljaren – Uppställningar'; return DelaUpp.visa(dela[1] && [+dela[1], +dela[3]], !!dela[4] || dela[2] === 'x'); }
    if (i < 0) { document.title = 'Uppställningar'; return Startvy.rita(val); }
    Startvy.stanna(); $('meny').open = false;
    val.steg = i; val.senast = id; if (lage) val.lage = lage;
    spara(); document.title = `${STEG[i].namn} – Uppställningar`; visaSteg();
  }
  addEventListener('hashchange', visaVy); visaVy();
})();
