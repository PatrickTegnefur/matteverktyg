/* Sidan: samma uppgift med alla metoder bredvid varandra.
   Adressen bestämmer vad som visas: #dec-mul är decimaltal och multiplikation, #blad-dec-mul är metodbladet för samma sak.
   Utan # i adressen visas startsidan (startvy.js).
   Bara favoriter, senaste val och bladets inställningar sparas, i webbläsaren (pm-flerasatt). */
(() => {
  const $ = id => document.getElementById(id), NYCKEL = 'pm-flerasatt';
  let val = {}; try { val = JSON.parse(Demo.minne.getItem(NYCKEL)) || {}; } catch (e) {}
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(val)); } catch (e) {} };
  const tal = {}; for (const k in Omraden) tal[k] = structuredClone(Omraden[k].START);      // talen är kvar när man byter räknesätt
  let omr = 'hel', sort = 'mul', lista = [], n = [], losta = false, stor = -1;      // lösningarna är dolda tills eleven stegar fram dem eller visar alla
  const favoriter = () => val.favoriter || Object.values(Omraden).flatMap(o => o.FAVORITER);
  const FINNS = Object.values(Omraden).flatMap(o => Object.values(o.LISTA).flat().map(m => m.id));

  // Ett räknetecken hamnar aldrig först på en ny rad. Långa summor får brytas efter plustecknet.
  const helt = t => t.replace(/ ([·−+=]) /g, t.split(' + ').length > 3 ? '\u00a0$1 ' : '\u00a0$1\u00a0');
  const STJARNA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"/></svg>';
  // Alla kort räknar samma uppgift, utom de som visar ett eget bra exempel. Då finns talen i lokal, med metodens id som nyckel.
  let lokal = {};
  const oppet = new Set();      // metoderna som eleven har öppnat. Ett öppet kort visar först bara uppgiften, och första steget kommer vid nästa tryck.
  /* Välj metod först: 'valj' visar bara namnen, 'rakna' den valda metoden, 'jamfor' alla. Tomt = som vanligt. */
  let lage = '', vald = '';
  const nytt = t => { lokal = {}; losta = false; tal[omr][sort] = t; if (lage) { lage = 'valj'; vald = ''; } };      // ny uppgift för alla
  const metoden = id => Omraden[omr].LISTA[sort].find(m => m.id === id);
  const nasta = m => m.exempel[(m.exempel.findIndex(t => t.join() === (lokal[m.id] || tal[omr][sort]).join()) + 1) % m.exempel.length];
  const uppgift = t => Omraden[omr].text(sort, t), pill = (namn, id, text) => `<button type="button" class="pt-pill" data-${namn}="${id}">${text}</button>`;
  const passar = m => `<div class="metod__passar"><p>${helt(m.passar).replace(/^När/, '<b>Passar bra</b> när')}</p>${lokal[m.id] ? `<div>${pill('prova', m.id, 'Nästa exempel')}${pill('alla', m.id, 'Räkna med alla metoder')}${pill('ater', m.id, `Tillbaka till ${uppgift(tal[omr][sort])}`)}</div>` : pill('prova', m.id, `Bra exempel: ${uppgift(nasta(m))}`)}</div>`;
  /* behall: korten som visar samma uppgift som förut stannar på sitt steg */
  function rita(behall) {
    if (!behall) oppet.clear();
    const fore = stor < 0 && !$('metoder').hidden && Mjukt.fore(lista, $('metoderna'));
    const forut = behall ? Object.fromEntries(lista.map((m, i) => [m.id + m.t, n[i]])) : {};
    const O = Omraden[omr], [a, b] = tal[omr][sort], fav = favoriter(), alla = O.alla(sort, a, b).map(m => { const t = lokal[m.id] || [a, b]; return { ...m, ...(lokal[m.id] && { inte: '', ...m.gor(...t) }), t: t.join() }; }).sort((x, y) => (y.id === vald) - (x.id === vald) || fav.includes(y.id) - fav.includes(x.id));
    lista = alla.filter(m => !m.inte); n = lista.map(m => forut[m.id + m.t] ?? (losta ? m.steg.length - 1 : -1));
    ritaVal(uppgift([a, b]));
    $('met-skriv').href = `#blad-${omr}-${sort}`; $('met-trana').href = `#trana-${sort}-${omr}`;
    // Rutorna byggs bara om när uppgiften byter form, så att markören är kvar när man skriver det andra talet
    const form = omr + sort;
    if ($('met-tal').dataset.for !== form) {
      const falt = (id, namn) => talfalt(omr, `id="${id}"`, namn), vand = (id, namn) => omr === 'neg' ? `<button type="button" class="vand" data-vand="${id}" aria-label="Byt tecken på ${namn}" title="Byt tecken">±</button>` : '';
      const x = falt('met-a', sort === 'div' ? 'Täljare' : 'Första talet') + vand('met-a', 'det första talet'), y = falt('met-b', sort === 'div' ? 'Nämnare' : 'Andra talet') + vand('met-b', 'det andra talet');
      $('met-tal').className = (sort === 'div' ? 'ar-brak' : '') + (omr === 'neg' ? ' har-vand' : omr === 'brak' ? ' har-brakfalt' : ''); $('met-tal').innerHTML = sort === 'div' ? x + '<hr>' + y : `${x}<span>${TECKEN[sort]}</span>${y}`;
      $('met-tal').dataset.for = form;
    }
    skrivFalt($('met-a'), a); skrivFalt($('met-b'), b);
    $('met-fel').textContent = '';
    const F = O.FORMER?.[sort]; $('tolkning').hidden = !F;
    if (F) $('tolkning').innerHTML = `<div class="pt-pillar" role="group" aria-label="Vilka tal">${F.map(([id, namn]) => `<button type="button" class="pt-pill" data-form="${id}" aria-pressed="${O.form(sort, [a, b]) === id}">${namn}</button>`).join('')}</div><p role="status">${helt(O.tolkning(sort, [a, b]))}</p>`;
    $('met-los').textContent = losta ? 'Göm alla lösningar' : 'Visa alla lösningar';
    $('metoderna').innerHTML = lista.map((m, i) => `<article class="pt-kort metod${lokal[m.id] ? ' ar-lokal' : ''}${m.id === vald ? ' ar-vald' : ''}" data-m="${i}">
      <div class="metod__om"><div class="metod__topp"><h3>${m.namn}</h3><button type="button" class="rundknapp stjarna" data-fav="${m.id}" aria-pressed="${fav.includes(m.id)}" aria-label="Lärarens favorit" title="Lärarens favorit">${STJARNA}</button><button type="button" class="rundknapp" data-stor aria-label="Visa stort" title="Visa stort"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button></div>
      ${m.id === vald ? '<p class="ditt-val">Ditt val</p>' : ''}${fav.includes(m.id) ? '<p class="favorit">Lärarens favorit</p>' : ''}<p class="metod__ide">${m.ide}</p>${lokal[m.id] ? `<p class="lokalt" role="status"><b>Bra exempel</b> ${helt(uppgift(lokal[m.id]))}</p>` : ''}</div>
      <div class="metod__bild"><div class="metod__in">${m.html}</div></div><p class="metod__sager" role="status"></p>
      <div class="metod__knappar"><button type="button" class="pt-knapp pt-knapp--sekundar" data-hopp="-1">Bakåt</button><button type="button" class="pt-knapp" data-hopp="1"></button>${m.prova ? `<a class="pt-knapp pt-knapp--sekundar" href="../uppstallningar/${m.prova}">Öva själv</a>` : ''}</div>
      ${lage === 'valj' ? `<button type="button" class="pt-knapp pt-knapp--sekundar valj" data-valj="${m.id}" aria-label="Jag väljer den här: ${m.namn}">Jag väljer den här</button>` : ''}${passar(m)}</article>`).join('');
    // Metoderna som inte går att använda på talen ligger sist, med förklaring och ett exempel där de passar
    const inte = alla.filter(m => m.inte); $('passarinte').hidden = !inte.length;
    $('inte').innerHTML = inte.map(m => `<article class="pt-kort"><h3>${m.namn}</h3><p>${m.inte}</p>${pill('prova', m.id, `Bra exempel: ${uppgift(nasta(m))}`)}</article>`).join('');
    lista.forEach((m, i) => steg(i));
    passa();
    if (fore) Mjukt.efter(fore, lista, $('metoderna'));
  }

  function ritaVal(uppg) {
    const V = lista.find(m => m.id === vald), knapp = (data, namn) => `<button type="button" class="pt-knapp" data-${data}>${namn}</button>`;
    $('metoder').dataset.lage = lage; $('met-los').hidden = lage === 'valj' || lage === 'rakna'; $('valjruta').hidden = !lage;
    $('met-valj').textContent = lage ? 'Avsluta valet' : 'Välj metod först';
    $('valjruta').innerHTML = { '': '',
      valj: `<p><b>Hur skulle du räkna ${uppg}?</b> Välj en metod.</p>`,
      rakna: `<p><b>Räkna på papper först.</b> Stega fram lösningen om du vill ha hjälp.</p>${knapp('jamfor', 'Jämför med de andra')}`,
      jamfor: `<p><b>Var ”${V?.namn}” en bra metod för de här talen?</b> Skulle du välja samma metod med andra tal?</p>${knapp('igen', 'Nya tal, välj igen')}` }[lage];
  }

  /* Visar bilden som den ser ut efter steg n[i] */
  function steg(i) {
    const m = lista[i], k = $('metoderna').children[i], nu = n[i], sist = nu === m.steg.length - 1;
    k.querySelectorAll('[data-i]').forEach(e => { e.classList.toggle('ar-kommer', +e.dataset.i > nu); e.classList.toggle('ar-nytt', +e.dataset.i === nu && !sist); });
    k.querySelectorAll('[data-ring]').forEach(e => e.classList.toggle('ar-kommer', +e.dataset.ring !== nu || sist));
    k.querySelectorAll('[data-s]').forEach(e => e.classList.toggle('ar-struken', +e.dataset.s <= nu));
    k.querySelector('.metod__sager').innerHTML = nu < 0 ? 'Hur skulle du börja?' : `<span>${nu + 1} av ${m.steg.length}</span> ${helt(m.steg[nu])}`;
    k.querySelector('[data-hopp="-1"]').disabled = nu < 0 && (i === stor || lage === 'rakna');
    k.classList.toggle('ar-start', nu < 0 && i !== stor && lage !== 'rakna' && !oppet.has(m.id));      // bara namn, idé och Börja tills eleven öppnar metoden
    k.querySelector('[data-hopp="1"]').textContent = sist ? 'Från början' : nu < 0 && !(oppet.has(m.id) && i !== stor) ? 'Börja' : 'Nästa';
    k.querySelector('[data-hopp="-1"]').textContent = nu < 0 && oppet.has(m.id) && i !== stor && lage !== 'rakna' ? 'Stäng' : 'Bakåt';
  }
  function hoppa(i, h) {
    const m = lista[i], k = $('metoderna').children[i], varStangt = k.classList.contains('ar-start');
    if (h < 0 && n[i] < 0) oppet.delete(m.id);                             // tillbaka från bara uppgiften: stäng kortet
    else { oppet.add(m.id); if (!varStangt) n[i] = h > 0 && n[i] === m.steg.length - 1 ? -1 : Math.max(-1, n[i] + h); }
    const y = Mjukt.knapp(k); Mjukt.klar(k); steg(i); passa();
    const arStangt = k.classList.contains('ar-start'); if (stor < 0 && varStangt !== arStangt) Mjukt.vik(k, !arStangt, y);
    if (arStangt || k.querySelector(':focus:disabled')) k.querySelector('[data-hopp="1"]').focus({ preventScroll: true });
  }

  /* En metod i taget över hela fönstret, för tavlan. Bilden förstoras så mycket som får plats. */
  function forstora(i) {
    const k = $('metoderna').children[i]; Mjukt.klar(k); const ruta = k.getBoundingClientRect(); stor = i; k.classList.add('ar-stor'); document.documentElement.classList.add('har-stor');
    const b = k.querySelector('[data-stor]'); b.setAttribute('aria-label', 'Stäng'); b.title = 'Stäng'; b.querySelector('path').setAttribute('d', 'M6 6l12 12M18 6L6 18');
    n[i] = -1; steg(i); passa(); Mjukt.oppnaStort(k, ruta);
  }
  /* Bilderna bryts aldrig: är en för bred för sitt kort blir den mindre. Den som visas stort växer tills den fyller ytan. */
  function passa() {
    [...$('metoderna').children].forEach((k, i) => {
      const yta = k.querySelector('.metod__bild'); if (!yta.clientWidth) return;
      const inne = yta.firstElementChild; inne.style.fontSize = '16px';
      const bredd = yta.clientWidth / inne.offsetWidth, s = i === stor ? Math.min(bredd * .97, yta.clientHeight * .97 / inne.offsetHeight, 3.6) : Math.min(1, bredd);
      inne.style.fontSize = Math.max(7, Math.floor(32 * s) / 2) + 'px';
    });
  }
  function stang() { document.documentElement.classList.remove('har-stor'); if (stor < 0) return; const i = stor; stor = -1; $('metoderna').innerHTML = ''; rita(true); Mjukt.tona($('metoderna').children[i]); }
  addEventListener('resize', passa); document.fonts.ready.then(passa);

  function byt() {
    const t = [lasFalt($('met-a')), lasFalt($('met-b'))], fel = Omraden[omr].fel(sort, ...t);
    if (fel) return $('met-fel').textContent = fel;
    if (t.join() !== tal[omr][sort].join()) { nytt(t); rita(); }
  }
  $('met-form').onsubmit = e => { e.preventDefault(); byt(); };
  $('met-form').onchange = byt;
  $('met-tal').onclick = e => { const id = e.target.closest('[data-vand]')?.dataset.vand; if (id) { $(id).value = rutTal(-lasTal($(id).value) || 0); byt(); } };
  $('met-nya').onclick = () => { nytt(Omraden[omr].slump(sort, tal[omr][sort])); rita(); };
  $('met-lank').onclick = async () => {
    const lank = `${location.href.split('#')[0]}#${omr}-${sort}?fav=${favoriter().join(',')}${lage ? '&valj' : ''}`;
    try { await navigator.clipboard.writeText(lank); $('met-lank').textContent = 'Länken är kopierad'; setTimeout(() => $('met-lank').textContent = 'Kopiera länk till eleverna', 2500); }
    catch (e) { prompt('Kopiera länken:', lank); }
  };
  $('tolkning').onclick = e => { const id = e.target.closest('[data-form]')?.dataset.form; if (id) { nytt([...Omraden[omr].FORMER[sort].find(f => f[0] === id)[2]]); rita(); $('tolkning').querySelector(`[data-form="${id}"]`).focus(); } };
  $('met-valj').onclick = () => { lokal = {}; losta = false; lage = lage ? '' : 'valj'; vald = ''; rita(); if (lage) $('valjruta').scrollIntoView({ block: 'center' }); };
  $('met-los').onclick = () => { losta = !losta; rita(); };
  $('metoder').addEventListener('click', e => {
    const k = e.target.closest('button'), i = +e.target.closest('[data-m]')?.dataset.m; if (!k) return;
    const eget = k.dataset.prova || k.dataset.alla || k.dataset.ater;
    if (eget) {
      if (k.dataset.prova) lokal[eget] = [...nasta(metoden(eget))]; else if (k.dataset.alla) nytt(lokal[eget]); else delete lokal[eget];
      rita(true);
      if (k.dataset.prova) { const j = lista.findIndex(m => m.id === eget); n[j] = -1; steg(j); passa(); }      // ett nytt exempel börjar alltid dolt
      const kort = $('metoder').querySelector(`[data-prova="${eget}"]`).closest('article'); kort.querySelector('[data-prova]').focus({ preventScroll: true });
      return kort.scrollIntoView({ block: 'nearest' });
    }
    if (k.dataset.valj || 'jamfor' in k.dataset) {
      if (k.dataset.valj) { vald = k.dataset.valj; lage = 'rakna'; } else lage = 'jamfor';
      rita(true); $('valjruta').querySelector('button').focus({ preventScroll: true });
      return $('valjruta').scrollIntoView({ block: 'center' });
    }
    if ('igen' in k.dataset) return $('met-nya').click();
    if (k.dataset.fav) {
      const id = k.dataset.fav, f = favoriter(); val.favoriter = f.includes(id) ? f.filter(x => x !== id) : [...f, id]; spara();
      rita(true); return $('metoderna').querySelector(`[data-fav="${id}"]`).focus({ preventScroll: true });
    }
    if (k.dataset.hopp) hoppa(i, +k.dataset.hopp);
    else if ('stor' in k.dataset) { if (stor < 0) forstora(i); else stang(); $('metoderna').children[i].querySelector('[data-stor]').focus({ preventScroll: true }); }
  });
  document.addEventListener('keydown', e => {
    if (stor < 0) return;
    if (e.key === 'Escape') stang(); else if (e.key === 'ArrowRight' && n[stor] < lista[stor].steg.length - 1) hoppa(stor, 1); else if (e.key === 'ArrowLeft') hoppa(stor, -1);
  });

  /* ---------- Val av tal och räknesätt, på sidan och på metodbladet ---------- */
  document.querySelectorAll('[data-omr], [data-sort]').forEach(k => k.onclick = () => {
    let o = k.dataset.omr || omr, s = k.dataset.sort || sort; if (!Omraden[o].LISTA[s]) k.dataset.omr ? s = 'mul' : o = 'hel';
    location.hash = `${$('blad').hidden ? '' : 'blad-'}${o}-${s}`;
  });
  function visaVy() {
    const start = /^#?$/.test(location.hash);
    $('start').hidden = !start; document.documentElement.dataset.vy = start ? 'start' : 'metoder';
    if (start) {
      lage = ''; $('metoder').hidden = $('blad').hidden = $('trana').hidden = true; stang(); document.title = 'Flera sätt att räkna'; scrollTo(0, 0);
      return Start.rita(Omraden[val.omr]?.LISTA[val.sort] && [val.omr, val.sort]);
    }
    // Arbetsbladen: #trana, eller med ett räknesätt och ett talområde, #trana-div, #trana-dec, #trana-div-brak
    const tr = location.hash.match(/^#trana((?:-[a-z]+)*)$/); $('trana').hidden = !tr;
    if (tr) {
      const d = tr[1].split('-'), s = d.filter(x => x in RAKNESATT), o = d.filter(x => x in Omraden);
      $('metoder').hidden = $('blad').hidden = true; document.documentElement.dataset.vy = 'utskrift'; stang(); document.title = 'Arbetsblad – Flera sätt att räkna'; scrollTo(0, 0);
      return Arbetsblad.visa(val, spara, favoriter(), s.length && s, o.length && o);
    }
    const [, blad, o, s, fav, valj] = location.hash.match(/^#(blad-)?(?:([a-z]+)-([a-z]+))?(?:\?fav=([a-z,-]*)(&valj)?)?$/) || [];
    omr = o in Omraden ? o : val.omr in Omraden ? val.omr : 'hel'; const alla = Omraden[omr].LISTA; sort = s in alla ? s : val.sort in alla ? val.sort : 'mul';
    val.omr = omr; val.sort = sort;
    if (fav !== undefined) val.favoriter = fav.split(',').filter(id => FINNS.includes(id));      // en länk från läraren har favoriterna med sig
    lokal = {}; losta = false; vald = ''; lage = valj || lage ? 'valj' : ''; spara(); history.replaceState(null, '', `#${blad || ''}${omr}-${sort}`);
    document.querySelectorAll('[data-omr]').forEach(k => { k.setAttribute('aria-pressed', k.dataset.omr === omr); k.hidden = !blad && !Omraden[k.dataset.omr].LISTA[sort]; });
    document.querySelectorAll('[data-sort]').forEach(k => { k.setAttribute('aria-pressed', k.dataset.sort === sort); k.hidden = !alla[k.dataset.sort]; });
    $('met-rubrik').textContent = RAKNESATT[sort][0].toUpperCase() + RAKNESATT[sort].slice(1);
    const bytte = $('metoder').hidden; if (blad) document.documentElement.dataset.vy = 'utskrift';
    $('metoder').hidden = !!blad; $('blad').hidden = !blad; stang();
    document.title = `${blad ? 'Metodblad' : `${Omraden[omr].namn}: ${RAKNESATT[sort]}`} – Flera sätt att räkna`;
    if (blad) { $('ut-bak').href = `#${omr}-${sort}`; scrollTo(0, 0); Blad.visa(omr, sort, tal[omr][sort], val, spara, favoriter()); } else { $('metoderna').innerHTML = ''; rita(); if (bytte) scrollTo(0, 0); Mjukt.in([...(bytte ? [document.querySelector('.metodtopp')] : []), ...$('metoderna').children]); }
  }
  addEventListener('hashchange', visaVy); visaVy();
})();
