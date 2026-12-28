/* Startsidan: färdiga pass, ett kort per räknesätt och papperet som räknar själv i toppdelen.
   Vet inget om övningen. uppstallningar.js anropar Startvy.rita(val) när startsidan visas och Startvy.stanna() när den lämnas. */
const Startvy = (() => {
  const $ = id => document.getElementById(id), MAL = 5;
  const DIREKT = ['add2', 'sub4', 'mul2', 'mul3', 'div2', 'blandat'];
  const TECKEN = { Addition: '+', Subtraktion: '−', Multiplikation: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>', Division: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2" width="7" height="6.5" rx="1.5"/><path d="M4 12h16"/><rect x="8.5" y="15.5" width="7" height="6.5" rx="1.5"/></svg>', Blandat: '?' };
  const PIL = '<svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const steget = id => STEG.find(s => s.id === id);

  /* ---------- Bilderna på korten: ett vitt papper med en uppställning ----------
     t(x, y, text) är en siffra. Klassen r rör sig när man pekar på kortet, och --till säger hur. */
  const t = (x, y, text, klass = '') => `<text x="${x}" y="${y}"${klass && ` class="${klass}"`}>${text}</text>`;
  const rad = (y, text, x = 190, steg = 32) => [...text].reverse().map((c, i) => c === ' ' ? '' : t(x - i * steg, y, c)).join('');
  const streck = (x1, x2, y) => `<path class="l" d="M${x1} ${y}H${x2}"/>`;
  const stryk = (x, y) => `<path class="l" d="M${x - 9} ${y + 2}l18-24"/>`;
  const BILD = {
    Addition: rad(76, '478') + rad(112, '+356') + streck(78, 208, 124) + rad(156, '834') + `<g class="r" style="--till:translateY(-6px)">${t(158, 44, 1, 'liten')}${t(126, 44, 1, 'liten')}</g>`,
    Subtraktion: rad(84, '503') + rad(120, '− 27') + streck(94, 208, 132) + rad(163, '476') + stryk(126, 84) + stryk(158, 84) + `<g class="r" style="--till:translateY(-6px)">${t(126, 50, 4, 'liten')}${t(158, 50, 9, 'liten')}${t(190, 50, 10, 'liten')}</g>`,
    Multiplikation: rad(66, '47', 174) + rad(102, '· 6', 174) + streck(94, 192, 114) + rad(148, '282', 174) + `<g class="r" style="--till:translateX(7px)">${t(224, 64, 4, 'liten')}</g>`,
    Division: rad(80, '92', 142, 30) + streck(98, 156, 92) + t(127, 124, 4) + t(178, 102, '=') + rad(102, '23', 234, 26) + `<g class="r" style="--till:translate(-3px,-6px)">${t(127, 54, 1, 'liten')}</g>`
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
        <div class="val">${stegen.map(s => { const klar = (val.felfria[s.id] || 0) >= MAL; return `<a href="#${s.id}"${klar ? ' class="ar-klart"' : ''}>${klar ? '<span aria-hidden="true">✓</span><span class="pt-dold">Klart: </span>' : ''}${s.namn}</a>`; }).join('')}${{ Division: '<a href="#delaupp">Dela upp täljaren</a>', Multiplikation: '<a href="#delaupp-mul">Dela upp en faktor</a>' }[grupp] || ''}</div></div></article>`;
  }

  /* ---------- Papperet i toppdelen räknar en uppgift, en siffra i taget, och stannar sedan ---------- */
  const PROV = [() => Uppstallning.add(478, 356), () => Uppstallning.sub(503, 27, { fraga: false }), () => Uppstallning.mul(247, 6)];
  const lugnt = matchMedia('(prefers-reduced-motion: reduce)');
  let prov = 0, klocka;
  function ritaPapper(u, n) {
    const klara = u.steg.slice(0, n), nu = u.steg[n - 1], strykta = new Set(klara.flatMap(s => (s.stryk || []).map(p => p.join())));
    const cell = (s, k = '') => `<span class="ruta${k}${strykta.has(`${s.r},${s.c}`) ? ' ar-struken' : ''}" style="grid-area:${s.r + 1}/${s.c + 1}">${s.t ?? s.v}</span>`;
    const minne = s => s.minne || u.sort === 'sub' && s.r === 1 ? ' ar-minne' : '';
    const p = $('topp-papper').firstElementChild;
    p.className = `papper papper--${u.sort}`;
    p.style.gridTemplate = `repeat(${u.rader}, var(--ruta)) / repeat(${u.kol}, var(--ruta))`;
    p.innerHTML = (nu && n < u.steg.length ? nu.ser : []).map(g => `<span class="ring" style="grid-area:${g.r + 1}/${g.c + 1}/${g.r2 + 2}/${g.c2 + 2}"></span>`).join('')
      + u.fast.map(s => cell(s)).join('') + u.streck.map(s => `<span class="linje" style="grid-area:${s.r + 1}/${s.c + 1}/auto/span ${s.antal}"></span>`).join('')
      + klara.map(s => cell(s, ' ar-skriven' + minne(s)) + (s.ny ? cell(s.ny, ' ar-skriven ar-minne') : '')).join('');
  }
  function spela() {
    clearInterval(klocka);
    const u = PROV[prov++ % PROV.length](); let n = 0;
    if (lugnt.matches) return ritaPapper(u, u.steg.length);
    ritaPapper(u, 0);
    klocka = setInterval(() => { ritaPapper(u, ++n); if (n === u.steg.length) clearInterval(klocka); }, 1000);
  }

  function rita(val) {
    $('direkt').innerHTML = DIREKT.map((id, i) => { const s = steget(id); return `<a class="in" style="--i:${i}" href="#${id}"><span class="mynt" aria-hidden="true">${TECKEN[s.grupp]}</span><span>${id === 'blandat' ? 'Överraska mig' : s.namn}</span></a>`; }).join('');
    const s = steget(val.senast), f = $('fortsatt'); f.hidden = !s;
    if (s) { const n = Math.min(MAL, val.felfria[s.id] || 0); f.href = `#${s.id}`; f.innerHTML = `<span>Fortsätt med<b>${s.grupp}: ${s.namn.toLowerCase()}</b></span><span class="pt-muted">${n >= MAL ? 'Klart' : `${n} av ${MAL}`}</span>${PIL}`; }
    $('teman').innerHTML = Object.keys(BILD).map((g, i) => kort(g, i, val)).join('');
    spela();
  }
  $('topp-papper').onclick = spela;
  addEventListener('scroll', () => document.querySelector('.pt-banner').classList.toggle('skrollad', scrollY > 8), { passive: true });
  return { rita, stanna: () => clearInterval(klocka) };
})();
