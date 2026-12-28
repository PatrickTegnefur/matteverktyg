/* Sidan Flera sätt att räkna: samma uppgift med alla metoder bredvid varandra. Metoderna räknas ut i metoder.js.
   uppstallningar.js anropar Metodvy.visa(sort, val, spara) när adressen är #metoder eller till exempel #metoder-sub. */
const Metodvy = (() => {
  const $ = id => document.getElementById(id), TECKEN = { add: '+', sub: '−', mul: '·' };
  const tal = structuredClone(Metoder.START);      // talen är kvar när man byter räknesätt
  let val = {}, spara = () => {}, sort = 'add', lista = [], n = [], losta = true, stor = -1;

  function visa(s, v, sp) {
    val = v; spara = sp; sort = tal[s] ? s : sort; stang();
    // En länk från läraren har favoriterna med sig: #metoder-mul?fav=mul-trad,mul-pinnar
    const fav = location.hash.match(/\?fav=([a-z,-]*)/);
    if (fav) { val.favoriter = fav[1].split(',').filter(id => Object.values(Metoder.LISTA).flat().some(m => m.id === id)); spara(); history.replaceState(null, '', `#metoder-${sort}`); }
    rita();
  }
  const favoriter = () => val.favoriter || Metoder.FAVORITER;
  const STJARNA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"/></svg>';
  function rita() {
    const [a, b] = tal[sort], [ga, gb] = Metoder.GRANS[sort];
    const fav = favoriter(); $('met-skriv').href = `#utskrift-${sort}`;
    lista = Metoder.alla(sort, a, b).sort((x, y) => fav.includes(y.id) - fav.includes(x.id)); n = lista.map(m => losta && m.steg ? m.steg.length - 1 : -1);
    document.querySelectorAll('[data-sort]').forEach(k => k.setAttribute('aria-current', k.dataset.sort === sort));
    // Rutorna byggs bara om när räknesättet byts, så att markören är kvar när man skriver det andra talet
    if ($('met-tal').dataset.for !== sort) {
      const falt = (id, v, g, namn) => `<input id="${id}" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="${namn}" value="${v}" size="4">`;
      const x = falt('met-a', a, ga, sort === 'div' ? 'Täljare' : 'Första talet'), y = falt('met-b', b, gb, sort === 'div' ? 'Nämnare' : 'Andra talet');
      $('met-tal').className = sort === 'div' ? 'ar-brak' : ''; $('met-tal').innerHTML = sort === 'div' ? x + '<hr>' + y : `${x}<span>${TECKEN[sort]}</span>${y}`;
      $('met-tal').dataset.for = sort;
    } else { $('met-a').value = a; $('met-b').value = b; }
    $('met-fel').textContent = '';
    $('met-los').textContent = losta ? 'Göm lösningarna' : 'Visa lösningarna';
    $('metoderna').innerHTML = lista.map((m, i) => `<article class="pt-kort metod" data-m="${i}">
      <div class="metod__topp"><h3>${m.namn}</h3><button type="button" class="rundknapp stjarna" data-fav="${m.id}" aria-pressed="${fav.includes(m.id)}" aria-label="Lärarens favorit" title="Lärarens favorit">${STJARNA}</button>${m.inte ? '' : '<button type="button" class="rundknapp" data-stor aria-label="Visa stort" title="Visa stort"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button>'}</div>
      ${fav.includes(m.id) ? '<p class="favorit">Lärarens favorit</p>' : ''}<p class="metod__ide">${m.ide}</p>
      ${m.inte ? `<p class="metod__inte">${m.inte}</p>` : `<div class="metod__bild"><div class="metod__in">${m.html}</div></div><p class="metod__sager" role="status"></p>
      <div class="metod__knappar"><button type="button" class="pt-knapp pt-knapp--sekundar" data-hopp="-1">Bakåt</button><button type="button" class="pt-knapp" data-hopp="1"></button>${m.prova ? `<a class="pt-knapp pt-knapp--sekundar" href="${m.prova}">Öva själv</a>` : ''}</div>`}
      <div class="metod__passar"><p>${m.passar.replace(/^När/, '<b>Passar bra</b> när')}</p><button type="button" class="pt-pill" data-passar>Prova ${exempel(m.tal)}</button></div></article>`).join('');
    lista.forEach((m, i) => m.steg && steg(i));
    passa();
  }
  const exempel = ([a, b]) => sort === 'div' ? Metoder.brak(a, b) : `${Metoder.f(a)} ${TECKEN[sort]} ${Metoder.f(b)}`;

  // Ett räknetecken hamnar aldrig först på en ny rad. Långa summor får brytas efter plustecknet.
  const helt = t => t.replace(/ ([·−+=]) /g, t.split(' + ').length > 3 ? '\u00a0$1 ' : '\u00a0$1\u00a0');

  /* Visar bilden som den ser ut efter steg n[i] */
  function steg(i) {
    const m = lista[i], k = $('metoderna').children[i], nu = n[i], sist = nu === m.steg.length - 1;
    k.querySelectorAll('[data-i]').forEach(e => { e.classList.toggle('ar-kommer', +e.dataset.i > nu); e.classList.toggle('ar-nytt', +e.dataset.i === nu && !sist); });
    k.querySelectorAll('[data-ring]').forEach(e => e.classList.toggle('ar-kommer', +e.dataset.ring !== nu || sist));
    k.querySelectorAll('[data-s]').forEach(e => e.classList.toggle('ar-struken', +e.dataset.s <= nu));
    k.querySelector('.metod__sager').innerHTML = nu < 0 ? 'Hur skulle du börja?' : `<span>${nu + 1} av ${m.steg.length}</span> ${helt(m.steg[nu])}`;
    k.querySelector('[data-hopp="-1"]').disabled = nu < 0;
    k.querySelector('[data-hopp="1"]').textContent = sist ? 'Från början' : 'Nästa';
  }
  function hoppa(i, h) { const m = lista[i]; n[i] = h > 0 && n[i] === m.steg.length - 1 ? -1 : Math.max(-1, Math.min(m.steg.length - 1, n[i] + h)); steg(i); }

  /* En metod i taget över hela fönstret, för tavlan. Bilden förstoras så mycket som får plats. */
  function forstora(i) {
    stor = i; const k = $('metoderna').children[i]; k.classList.add('ar-stor'); document.documentElement.classList.add('har-stor');
    const b = k.querySelector('[data-stor]'); b.setAttribute('aria-label', 'Stäng'); b.title = 'Stäng'; b.querySelector('path').setAttribute('d', 'M6 6l12 12M18 6L6 18');
    n[i] = -1; steg(i); passa();
  }
  /* Bilderna bryts aldrig: är en för bred för sitt kort blir den mindre. Den som visas stort växer tills den fyller ytan. */
  function passa() {
    [...$('metoderna').children].forEach((k, i) => {
      const yta = k.querySelector('.metod__bild'); if (!yta || !yta.clientWidth) return;
      const inne = yta.firstElementChild; inne.style.fontSize = '16px';
      const bredd = yta.clientWidth / inne.offsetWidth, s = i === stor ? Math.min(bredd * .97, yta.clientHeight * .97 / inne.offsetHeight, 3.6) : Math.min(1, bredd);
      inne.style.fontSize = Math.max(7, Math.floor(32 * s) / 2) + 'px';
    });
  }
  function stang() { document.documentElement.classList.remove('har-stor'); if (stor < 0) return; stor = -1; rita(); }
  addEventListener('resize', passa); document.fonts.ready.then(passa);

  function byt() {
    const a = parseInt($('met-a').value.replace(/\s/g, ''), 10), b = parseInt($('met-b').value.replace(/\s/g, ''), 10), fel = Metoder.fel(sort, a, b);
    if (fel) return $('met-fel').textContent = fel;
    if (a !== tal[sort][0] || b !== tal[sort][1]) { tal[sort] = [a, b]; rita(); }
  }
  $('met-form').onsubmit = e => { e.preventDefault(); byt(); };
  $('met-form').onchange = byt;
  $('met-nya').onclick = () => {
    const s = (x, y) => x + Math.floor(Math.random() * (y - x + 1));
    tal[sort] = { add: () => [s(120, 980), s(120, 980)], sub: () => { const b = s(110, 780); return [s(b + 20, 990), b]; }, mul: () => [s(12, 99), s(12, 99)], div: () => { const d = s(2, 9); return [d * s(Math.ceil(110 / d), Math.floor(990 / d)), d]; } }[sort]();
    rita();
  };
  $('met-lank').onclick = async () => {
    const lank = `${location.href.split('#')[0]}#metoder-${sort}?fav=${favoriter().join(',')}`;
    try { await navigator.clipboard.writeText(lank); $('met-lank').textContent = 'Länken är kopierad'; setTimeout(() => $('met-lank').textContent = 'Kopiera länk till eleverna', 2500); }
    catch (e) { prompt('Kopiera länken:', lank); }
  };
  $('met-los').onclick = () => { losta = !losta; rita(); };
  $('metoderna').onclick = e => {
    const k = e.target.closest('button'), i = +e.target.closest('[data-m]')?.dataset.m; if (!k) return;
    if (k.dataset.fav) {
      const id = k.dataset.fav, f = favoriter(); val.favoriter = f.includes(id) ? f.filter(x => x !== id) : [...f, id]; spara();
      rita(); return $('metoderna').querySelector(`[data-fav="${id}"]`).focus({ preventScroll: true });
    }
    if (k.dataset.hopp) hoppa(i, +k.dataset.hopp);
    else if ('stor' in k.dataset) { if (stor < 0) forstora(i); else stang(); $('metoderna').children[i].querySelector('[data-stor]').focus({ preventScroll: true }); }
    else { tal[sort] = [...lista[i].tal]; rita(); $('metoderna').children[i].scrollIntoView({ block: 'nearest' }); }
  };
  document.addEventListener('keydown', e => {
    if (stor < 0) return;
    if (e.key === 'Escape') stang(); else if (e.key === 'ArrowRight' && n[stor] < lista[stor].steg.length - 1) hoppa(stor, 1); else if (e.key === 'ArrowLeft') hoppa(stor, -1);
  });
  return { visa, stang, tal, favoriter: v => v.favoriter || Metoder.FAVORITER };
})();
