/* Startsidan: färdiga pass, ett kort per räknesätt och papperet som räknar själv i toppdelen. Utseendet delas med Uppställningar.
   brakrakning.js anropar Startvy.rita(val) när startsidan visas och Startvy.stanna() när den lämnas. */
const Startvy = (() => {
  const $ = id => document.getElementById(id), MAL = 5;
  const DIREKT = ['add3', 'sub3', 'mul3', 'tank3', 'div6', 'blandat'];
  const TECKEN = { Addition: '+', Subtraktion: '−', Multiplikation: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>', Division: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2" width="7" height="6.5" rx="1.5"/><path d="M4 12h16"/><rect x="8.5" y="15.5" width="7" height="6.5" rx="1.5"/></svg>', Blandat: '?' };
  const PIL = '<svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

  /* Bilderna på korten: staplar på ett vitt papper. Klassen r rör sig när man pekar på kortet. */
  const stapel = (x, y, delar, b, fyllt, k) => `<rect x="${x}" y="${y}" width="${fyllt * b}" height="30" class="${k}"/><path class="l" d="M${x} ${y}h${delar * b}v30h${-delar * b}z${Array.from({ length: delar - 1 }, (_, i) => `M${x + (i + 1) * b} ${y}v30`).join('')}"/>`;
  const BILD = {
    Addition: stapel(82, 34, 3, 52, 1, 'ar-a') + stapel(82, 78, 2, 78, 1, 'ar-b') + `<g class="r" style="--till:translateY(-6px)">${stapel(82, 124, 6, 26, 5, 'ar-b')}<rect x="82" y="124" width="52" height="30" class="ar-a"/><path class="l" d="M82 124h52v30H82zM108 124v30"/></g>`,
    Subtraktion: stapel(82, 34, 4, 39, 3, 'ar-a') + stapel(82, 78, 2, 78, 1, 'ar-b') + `<g class="r" style="--till:translateY(-6px)">${stapel(82, 124, 4, 39, 1, 'ar-a')}</g>`,
    Multiplikation: `<rect x="86" y="34" width="111" height="120" class="ar-a"/><g class="r" style="--till:translateY(6px)"><rect x="86" y="34" width="111" height="60" class="ar-b"/></g><path class="l" d="M86 34h148v120H86zM123 34v120M160 34v120M197 34v120M86 94h148"/>`,
    Division: [0, 1, 2].map(i => `<g${i === 2 ? ' class="r" style="--till:translateY(-6px)"' : ''}>${[0, 1, 2, 3].map(j => `<rect x="${82 + j * 39}" y="${34 + i * 44}" width="39" height="30" class="ar-${j % 2 ? 'b' : 'a'}"/>`).join('')}${stapel(82, 34 + i * 44, 4, 39, 0, 'ar-a')}</g>`).join('')
  };
  const falt = i => {
    const f = [['teal', 'gul', 'rosa'], ['gul', 'rosa'], ['rosa', 'gul', 'teal'], ['teal', 'gul']][i], b = 320 / f.length, s = i % 2 ? -26 : 26;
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
  const PROV = [Rakna.uppgift([0, 2, 3], [0, 1, 4], 1), Rakna.dela([0, 2, 3], [0, 5, 7], 'invertera'), Rakna.uppgift([0, 4, 5], [0, 1, 2], -1), Rakna.gang([0, 2, 9], [0, 3, 8], 'forst')];
  const lugnt = matchMedia('(prefers-reduced-motion: reduce)');
  let prov = 0, klocka;
  function spela() {
    clearInterval(klocka);
    const L = Rakna.losning(PROV[prov++ % PROV.length]), p = $('topp-papper').firstElementChild, slut = L.steg.length; let n = 0;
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
