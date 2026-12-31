/* Startsidan: färdiga pass, ett kort per räknesätt och papperet som räknar själv i toppdelen. Utseendet delas med Uppställningar.
   brakrakning.js anropar Startvy.rita(val) när startsidan visas och Startvy.stanna() när den lämnas. */
const Startvy = (() => {
  const $ = id => document.getElementById(id), MAL = 5;
  const DIREKT = ['add3', 'sub3', 'add5', 'sub4', 'sub5', 'blandat'];
  const TECKEN = { Addition: '+', Subtraktion: '−', Blandat: '?' };
  const PIL = '<svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

  /* Bilderna på korten: staplar på ett vitt papper. Klassen r rör sig när man pekar på kortet. */
  const stapel = (x, y, delar, b, fyllt, k) => `<rect x="${x}" y="${y}" width="${fyllt * b}" height="30" class="${k}"/><path class="l" d="M${x} ${y}h${delar * b}v30h${-delar * b}z${Array.from({ length: delar - 1 }, (_, i) => `M${x + (i + 1) * b} ${y}v30`).join('')}"/>`;
  const BILD = {
    Addition: stapel(82, 34, 3, 52, 1, 'ar-a') + stapel(82, 78, 2, 78, 1, 'ar-b') + `<g class="r" style="--till:translateY(-6px)">${stapel(82, 124, 6, 26, 5, 'ar-b')}<rect x="82" y="124" width="52" height="30" class="ar-a"/><path class="l" d="M82 124h52v30H82zM108 124v30"/></g>`,
    Subtraktion: stapel(82, 34, 4, 39, 3, 'ar-a') + stapel(82, 78, 2, 78, 1, 'ar-b') + `<g class="r" style="--till:translateY(-6px)">${stapel(82, 124, 4, 39, 1, 'ar-a')}</g>`
  };
  const falt = i => {
    const f = [['teal', 'gul', 'rosa'], ['gul', 'rosa']][i], b = 320 / f.length, s = i % 2 ? -26 : 26;
    return `<svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">${f.map((n, j) => `<path fill="var(--${n})" d="M${j ? j * b + s : 0} 0H320V170H${j ? j * b - s : 0}z"/>`).join('')}</svg>`;
  };
  function kort(grupp, i, val) {
    const stegen = STEG.filter(s => s.grupp === grupp), klara = stegen.filter(s => (val.felfria[s.id] || 0) >= MAL).length;
    return `<article class="tema in" style="--i:${i + 2}">
      <a class="tema__bild" href="#${stegen[0].id}" tabindex="-1" aria-hidden="true">${falt(i)}<svg class="figur" viewBox="0 0 320 170"><rect class="blad" x="62" y="14" width="196" height="190" rx="8"/>${BILD[grupp]}</svg></a>
      <div class="tema__text"><h4>${grupp}</h4>${klara ? `<p class="pt-muted">${klara} av ${stegen.length} steg klara</p>` : ''}
        <div class="val">${stegen.map(s => { const klar = (val.felfria[s.id] || 0) >= MAL; return `<a href="#${s.id}"${klar ? ' class="ar-klart"' : ''}>${klar ? '<span aria-hidden="true">✓</span><span class="pt-dold">Klart: </span>' : ''}${s.namn}</a>`; }).join('')}</div></div></article>`;
  }

  /* Papperet i toppdelen räknar en uppgift, ett tal i taget, och stannar sedan */
  const PROV = [[[0, 2, 3], [0, 1, 4], 1], [[0, 4, 5], [0, 1, 2], -1], [[0, 1, 6], [0, 3, 5], 1]];
  const lugnt = matchMedia('(prefers-reduced-motion: reduce)');
  let prov = 0, klocka;
  function spela() {
    clearInterval(klocka);
    const L = Rakna.losning(Rakna.uppgift(...PROV[prov++ % PROV.length])), p = $('topp-papper').firstElementChild, slut = L.steg.length; let n = 0;
    const rita = () => { p.innerHTML = Visning.rader(L, n, { ser: n && n < slut ? L.steg[n - 1].ser : [] }); };
    if (lugnt.matches) { n = slut; return rita(); }
    rita(); klocka = setInterval(() => { n++; rita(); if (n === slut) clearInterval(klocka); }, 1000);
  }

  function rita(val) {
    const steget = id => STEG.find(s => s.id === id);
    $('direkt').innerHTML = DIREKT.map((id, i) => { const s = steget(id); return `<a class="in" style="--i:${i}" href="#${id}"><span class="mynt" aria-hidden="true">${TECKEN[s.grupp]}</span><span>${id === 'blandat' ? 'Överraska mig' : `<span class="pt-dold">${s.grupp}: </span>${s.namn}`}</span></a>`; }).join('');
    const s = steget(val.senast), f = $('fortsatt'); f.hidden = !s;
    if (s) { const n = Math.min(MAL, val.felfria[s.id] || 0); f.href = `#${s.id}`; f.innerHTML = `<span>Fortsätt med<b>${s.grupp}: ${s.namn.toLowerCase()}</b></span><span class="pt-muted">${n >= MAL ? 'Klart' : `${n} av ${MAL}`}</span>${PIL}`; }
    $('teman').innerHTML = Object.keys(BILD).map((g, i) => kort(g, i, val)).join('');
    spela();
  }
  $('topp-papper').onclick = spela;
  addEventListener('scroll', () => document.querySelector('.pt-banner').classList.toggle('skrollad', scrollY > 8), { passive: true });
  return { rita, stanna: () => clearInterval(klocka) };
})();
