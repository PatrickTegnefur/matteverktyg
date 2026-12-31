/* Startsidan: dagens pass, elevens egen ruta, rutans tre lägen och tabellerna i tre grupper. */
const Startvy = (() => {
  const $ = id => document.getElementById(id), { val, spara } = Minne;
  const PIL = '<svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const UPPTACK = [
    ['#rutan', 'Utforska rutan', '<path d="M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>'],
    ['#krymp', 'Hur många måste du lära dig?', '<path d="M4 4h16v16zM4 4v5M4 13v2M4 19v1h1M9 20h2M15 20h2"/>'],
    ['#fyll', 'Fyll i rutan', '<path d="M5 19l1-4L16 5l3 3L9 18z"/>'],
    ['#fyrtio', 'Fyrtio uppgifter', '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>']
  ];
  const GRUPPER = [['Börja här', [2, 10, 5], [2, 7]], ['Bygg vidare', [4, 3, 9], [4, 6]], ['De klurigaste', [6, 8, 7], [7, 8]]];
  const falt = i => {
    const f = [['teal', 'gul', 'rosa'], ['gul', 'rosa'], ['rosa', 'gul', 'teal']][i], b = 320 / f.length, s = i % 2 ? -26 : 26;
    return `<svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">${f.map((n, j) => `<path fill="var(--${n})" d="M${j ? j * b + s : 0} 0H320V170H${j ? j * b - s : 0}z"/>`).join('')}</svg>`;
  };
  /* Bilden på kortet: ett rutnät där den sista delen av rektangeln rör sig när man pekar på kortet */
  function figur([a, b]) {
    const S = 17, k = Tal.knep(a, b), x0 = 160 - b * S / 2, y0 = 80 - a * S / 2, ny = i => i >= k.x;
    const del = f => Array.from({ length: a * b }, (_, i) => [Math.floor(i / b), i % b]).filter(([r]) => ny(r) === f).map(([r, c]) => `<rect x="${x0 + c * S}" y="${y0 + r * S}" width="${S}" height="${S}" class="${f ? 'ar-b' : 'ar-a'}"/>`).join('');
    return `<svg class="figur" viewBox="0 0 320 170"><g>${del(false)}</g><g class="r" style="--till:translateY(7px)">${del(true)}</g></svg>`;
  }
  /* En tabell är klar när alla dess par sitter */
  function tabell(t, fakta) {
    const lista = Tal.TRAPPA.map(s => Tal.par(s, t)), n = lista.filter(p => (fakta[p]?.n || 0) >= Tal.SITTER).length, klar = n === lista.length;
    return `<a href="#trana-${t}"${klar ? ' class="ar-klart"' : ''}>${klar ? '<span aria-hidden="true">✓</span><span class="pt-dold">Klar: </span>' : ''}${Tal.ANS[t]}${n && !klar ? `<small>${n} av 9</small>` : ''}</a>`;
  }
  const PROV = [[7, 8], [9, 6], [6, 7], [4, 7], [9, 4], [8, 6]];
  let prov = 0;
  function papper() { const [a, b] = PROV[prov++ % PROV.length]; $('topp-papper').firstElementChild.innerHTML = `${Bild.rektangel(a, b)}<b>${a} · ${b} = ${a * b}</b>`; }

  function rita() {
    const form = val.form === 'd' ? 'd' : 'g', fakta = val[form], s = Bild.summa(fakta), provat = 45 - s.ny, f = $('fortsatt');
    // Den som inte har provat något börjar med kartläggningen
    f.href = provat ? '#trana' : '#karta';
    f.innerHTML = provat ? `<span><b>Dagens pass</b>Tolv uppgifter som passar just dig.</span>${PIL}` : `<span><b>Börja här: vad kan du redan?</b>45 uppgifter visar vad du behöver öva på.</span>${PIL}`;
    $('karta').innerHTML = Bild.karta(fakta); $('forklaring').innerHTML = Bild.forklaring(fakta);
    $('minsagt').textContent = s.sitter === 45 ? 'Alla 45 sitter! Kom tillbaka ibland, så att de stannar kvar.' : provat ? `${s.sitter} av 45 sitter. Varje ruta och dess spegelbild räknas som en.` : 'Rutan fylls med svar allt eftersom talen sitter.';
    $('minova').textContent = provat ? 'Öva' : 'Hoppa till övningen'; $('minkarta').textContent = provat ? 'Kartlägg igen' : 'Kartlägg mig';
    $('startform').querySelectorAll('[data-form]').forEach(k => k.setAttribute('aria-pressed', k.dataset.form === form));
    $('direkt').innerHTML = UPPTACK.map(([h, n, i], j) => `<a class="in" style="--i:${j + 2}" href="${h}"><span class="mynt" aria-hidden="true"><svg viewBox="0 0 24 24">${i}</svg></span><span>${n}</span></a>`).join('');
    $('teman').innerHTML = GRUPPER.map(([namn, tab, fig], i) => `<article class="tema in" style="--i:${i + 4}"><a class="tema__bild" href="#trana-${tab[0]}" tabindex="-1" aria-hidden="true">${falt(i)}${figur(fig)}</a><div class="tema__text"><h4>${namn}</h4><div class="val">${tab.map(t => tabell(t, fakta)).join('')}</div></div></article>`).join('');
    papper();
  }
  $('topp-papper').onclick = papper;
  $('startform').onclick = e => { const k = e.target.closest('[data-form]'); if (k) { val.form = k.dataset.form; spara(); rita(); } };
  addEventListener('scroll', () => document.querySelector('.pt-banner').classList.toggle('skrollad', scrollY > 8), { passive: true });
  return { rita };
})();
