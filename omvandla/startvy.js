/* Startsidan: dagens pass, elevens egen karta och familjerna i tre grupper. */
const Startvy = (() => {
  const $ = id => document.getElementById(id), { val, spara } = Minne;
  const PIL = '<svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const GRUPPER = [['Börja här', ['fjardedelar', 'tiondelar'], [3, 4]], ['Bygg vidare', ['femtedelar', 'hundradelar'], [2, 5]], ['De klurigaste', ['attondelar', 'tredjedelar'], [5, 8]]];
  const falt = i => {
    const f = [['teal', 'gul', 'rosa'], ['gul', 'rosa'], ['rosa', 'gul', 'teal']][i], b = 320 / f.length, s = i % 2 ? -26 : 26;
    return `<svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">${f.map((n, j) => `<path fill="var(--${n})" d="M${j ? j * b + s : 0} 0H320V170H${j ? j * b - s : 0}z"/>`).join('')}</svg>`;
  };
  /* Bilden på kortet: en stav där den färgade delen lyfts när man pekar */
  function figur([t, n]) {
    const B = 220, x = i => 50 + i * B / n, del = f => Array.from({ length: n }, (_, i) => i).filter(i => i < t === f).map(i => `<rect x="${x(i)}" y="56" width="${B / n}" height="58" class="${f ? 'ar-a' : 'ar-tom'}"/>`).join('');
    return `<svg class="figur" viewBox="0 0 320 170" aria-hidden="true"><g>${del(false)}</g><g class="r" style="--till:translateY(-8px)">${del(true)}</g></svg>`;
  }
  function familj(id, fakta, form) {
    const [, namn, tal] = Omv.FAMILJER.find(f => f[0] === id), lista = tal.filter(p => Omv.finns(p, form)); if (!lista.length) return '';
    const n = lista.filter(p => (fakta[p]?.n || 0) >= Traning.SITTER).length, klar = n === lista.length;
    return `<a href="#trana-${id}"${klar ? ' class="ar-klart"' : ''}>${klar ? '<span aria-hidden="true">✓</span><span class="pt-dold">Klar: </span>' : ''}${namn}${n && !klar ? `<small>${n} av ${lista.length}</small>` : ''}</a>`;
  }
  const PROV = ['3/4', '2/5', '1/8', '7/10', '1/3', '5/8'];
  let prov = 0;
  function papper() { const id = PROV[prov++ % PROV.length]; $('topp-papper').firstElementChild.innerHTML = `${Bild.visa(id)}<b>${Omv.text(id, 'b')} ${Omv.tecken(id, 'p')} ${Omv.text(id, 'p')}</b>`; }

  function rita() {
    const form = val.form === 'b' ? 'bp' : val.form, fakta = val[form], alla = Omv.alla(form), N = alla.length, s = Traning.summa(fakta, alla), provat = N - s.ny, f = $('fortsatt');
    // Den som inte har provat något i det valda paret börjar med kartläggningen
    f.href = provat ? '#trana' : '#karta';
    f.innerHTML = provat ? `<span><b>Dagens pass</b>Tolv uppgifter som passar just dig.</span>${PIL}` : `<span><b>Börja här: vad kan du redan?</b>${N} uppgifter visar vad du behöver öva på.</span>${PIL}`;
    $('karta').innerHTML = Bild.karta(fakta, form); $('forklaring').innerHTML = Traning.forklaring(fakta, alla);
    $('minsagt').textContent = s.sitter === N ? `Alla ${N} sitter! Kom tillbaka ibland, så att de stannar kvar.` : provat ? `${s.sitter} av ${N} sitter. Tryck på ett tal för att se det som bild.` : 'Korten fylls med svar allt eftersom de sitter. Tryck på ett tal för att se det som bild.';
    $('minova').textContent = provat ? 'Öva' : 'Hoppa till övningen'; $('minkarta').textContent = provat ? 'Kartlägg igen' : 'Kartlägg mig';
    $('startform').querySelectorAll('[data-form]').forEach(k => k.setAttribute('aria-pressed', k.dataset.form === form));
    $('teman').innerHTML = GRUPPER.map(([namn, fam, fig], i) => `<article class="tema in" style="--i:${i + 3}"><a class="tema__bild" href="#trana-${fam[0]}" tabindex="-1" aria-hidden="true">${falt(i)}${figur(fig)}</a><div class="tema__text"><h4>${namn}</h4><div class="val">${fam.map(x => familj(x, fakta, form)).join('')}</div></div></article>`).join('');
    papper();
  }
  $('topp-papper').onclick = papper;
  $('startform').onclick = e => { const k = e.target.closest('[data-form]'); if (k) { val.form = k.dataset.form; spara(); rita(); } };
  return { rita };
})();
