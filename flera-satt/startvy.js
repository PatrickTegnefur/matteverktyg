/* Startsidan: först räknesätt, sedan vilka tal. Bara kort och länkar, metoderna visas av flerasatt.js.
   Utseendet kommer från ../uppstallningar/startvy.css, så att de två verktygen hör ihop. */
const Start = (() => {
  const $ = id => document.getElementById(id), stor = t => t[0].toUpperCase() + t.slice(1);
  const PIL = '<svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

  /* ---------- Bilderna på korten: två papper som visar varsin metod för samma uppgift ---------- */
  const t = (x, y, text, k = '') => `<text x="${x}" y="${y}"${k && ` class="${k}"`}>${text}</text>`, l = d => `<path class="l" d="${d}"/>`;
  const papper = (x, vrid, till, inne) => `<g transform="translate(${x} 18) rotate(${vrid} 66 70)"><g class="r" style="--till:${till}"><rect class="blad" width="132" height="134" rx="8"/>${inne}</g></g>`;
  const par = (a, b) => papper(22, -4, 'translateY(-5px)', a) + papper(166, 4, 'translateY(-5px)', b);
  const BILD = {
    add: par(t(66, 38, '38 + 27') + t(66, 70, '30 + 20', 'liten') + t(66, 92, '8 + 7', 'liten') + t(66, 120, '65'),
      t(66, 38, '38 + 27') + l('M14 100H118M28 94v12M78 94v12M104 94v12M28 92Q53 52 78 92M78 92Q91 68 104 92') + t(53, 64, '+20', 'liten') + t(96, 72, '+7', 'liten') + t(28, 124, '38', 'liten') + t(104, 124, '65', 'liten')),
    sub: par(t(66, 38, '63 − 48') + l('M14 100H118M28 94v12M44 94v12M104 94v12M28 92Q36 72 44 92M44 92Q74 50 104 92') + t(34, 72, '+2', 'liten') + t(74, 64, '+13', 'liten') + t(28, 124, '48', 'liten') + t(104, 124, '63', 'liten'),
      t(66, 38, '63 − 48') + t(66, 62, '+2 på båda', 'liten') + t(66, 91, '65 − 50') + t(66, 122, '15')),
    mul: par(t(66, 34, '14 · 7') + '<path fill="var(--bla-ljus)" d="M26 62h62v42H26z"/><path fill="var(--gul)" d="M88 62h26v42H88z"/>' + l('M26 62h88v42H26zM88 62v42') + t(57, 56, '10', 'liten') + t(101, 56, '4', 'liten') + t(15, 89, '7', 'liten') + t(57, 89, '70', 'liten') + t(101, 89, '28', 'liten') + t(66, 125, '70 + 28', 'liten'),
      t(66, 38, '14 · 7') + l('M56 48L40 62M62 48L84 62') + t(38, 80, '10 · 7', 'liten') + t(92, 80, '4 · 7', 'liten') + t(66, 118, '98')),
    div: par(t(27, 46, '91') + l('M11 54H43') + t(27, 78, '7') + t(53, 60, '=', 'liten') + t(94, 46, '70 + 21', 'liten') + l('M65 54H123') + t(94, 74, '7', 'liten') + t(66, 114, '10 + 3', 'liten'),
      t(48, 46, '91') + l('M28 54H68') + t(48, 78, '7') + t(88, 62, '= ?', 'liten') + t(66, 114, '7 · 13 = 91', 'liten'))
  };
  const falt = i => {
    const f = [['teal', 'gul', 'rosa'], ['gul', 'rosa'], ['rosa', 'gul', 'teal'], ['teal', 'gul']][i], b = 320 / f.length, s = i % 2 ? -26 : 26;
    return `<svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">${f.map((n, j) => `<path fill="var(--${n})" d="M${j ? j * b + s : 0} 0H320V170H${j ? j * b - s : 0}z"/>`).join('')}</svg>`;
  };
  const kort = (s, i) => {
    const finns = Object.keys(Omraden).filter(o => Omraden[o].LISTA[s]);
    return `<article class="tema in" style="--i:${i + 1}">
      <a class="tema__bild" href="#${finns[0]}-${s}" tabindex="-1" aria-hidden="true">${falt(i)}<svg class="figur" viewBox="0 0 320 170">${BILD[s]}</svg></a>
      <div class="tema__text"><h4 id="rs-${s}">${stor(RAKNESATT[s])}</h4><div class="val" role="group" aria-labelledby="rs-${s}">${finns.map(o => `<a href="#${o}-${s}">${Omraden[o].namn}</a>`).join('')}</div></div></article>`;
  };

  /* ---------- Papperet i toppdelen: samma uppgift, en ny metod för varje tryck ---------- */
  const PROV = ['mul-trad', 'mul-rutnat', 'mul-runda'].map(id => Metoder.LISTA.mul.find(m => m.id === id)).filter(Boolean);
  let prov = 0;
  function visa() {
    const m = PROV[prov++ % PROV.length], yta = $('topp-metod');
    yta.innerHTML = `<b>${m.namn}</b><span class="metod__in">${m.gor(23, 14).html}</span>`;
    yta.querySelectorAll('[data-ring]').forEach(e => e.remove());
    passa();
  }
  function passa() {
    const inne = $('topp-metod').querySelector('.metod__in'); if (!inne?.offsetWidth) return;
    for (let px = 16; px > 6; px--) { inne.style.fontSize = px + 'px'; if (inne.offsetWidth <= 240 && inne.offsetHeight <= 120) break; }
  }

  function rita(senast) {
    const f = $('fortsatt'); f.hidden = !senast;
    if (senast) { const [o, s] = senast; f.href = `#${o}-${s}`; f.innerHTML = `<span>Fortsätt med<b>${stor(RAKNESATT[s])}: ${Omraden[o].namn.toLowerCase()}</b></span>${PIL}`; }
    $('start-skriv').href = `#blad-${(senast || ['hel', 'mul']).join('-')}`;
    $('teman').innerHTML = Object.keys(RAKNESATT).map(kort).join('');
    prov = 0; visa();
  }
  $('topp-metod').onclick = visa;
  document.fonts.ready.then(passa);
  addEventListener('scroll', () => document.querySelector('.pt-banner').classList.toggle('skrollad', scrollY > 8), { passive: true });
  return { rita };
})();
