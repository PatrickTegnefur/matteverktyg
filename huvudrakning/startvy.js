/* Startsidan: dagens pass, elevens egen karta och familjerna i tre grupper. */
const Startvy = (() => {
  const $ = id => document.getElementById(id), { val, spara } = Minne;
  const PIL = '<svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const GRUPPER = [['Upp till tjugo', ['tio', 'dubblor', 'over'], '8 + 5', ['+ 2', '+ 3']], ['Upp till hundra', ['hundra', 'tiotal'], '37 + 8', ['+ 3', '+ 5']], ['Större tal', ['tvasiffrigt', 'smart'], '82 − 78', ['+ 2', '+ 2']]];
  const falt = i => {
    const f = [['teal', 'gul', 'rosa'], ['gul', 'rosa'], ['rosa', 'gul', 'teal']][i], b = 320 / f.length, s = i % 2 ? -26 : 26;
    return `<svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">${f.map((n, j) => `<path fill="var(--${n})" d="M${j ? j * b + s : 0} 0H320V170H${j ? j * b - s : 0}z"/>`).join('')}</svg>`;
  };
  /* Bilden på kortet: ett papper med uppgiften och två hopp, som lyfter när man pekar */
  const figur = (tal, hopp) => `<svg class="figur" viewBox="0 0 320 170" aria-hidden="true"><rect x="60" y="22" width="200" height="126" rx="10"/><text x="160" y="62" class="ar-stor">${tal}</text><path d="M80 128H240"/><g class="r" style="--till:translateY(-5px)"><path d="M92 122Q122 78 152 122M160 122Q194 78 228 122"/><text x="122" y="94">${hopp[0]}</text><text x="194" y="94">${hopp[1]}</text></g></svg>`;
  function familj(id, fakta, form) {
    const [, namn, tal] = Huvud.FAMILJER.find(f => f[0] === id), lista = tal.filter(p => Huvud.finns(p, form));
    const n = lista.filter(p => (fakta[p]?.n || 0) >= Traning.SITTER).length, klar = n === lista.length;
    return `<a href="#trana-${id}"${klar ? ' class="ar-klart"' : ''}>${klar ? '<span aria-hidden="true">✓</span><span class="pt-dold">Klar: </span>' : ''}${namn}${n && !klar ? `<small>${n} av ${lista.length}</small>` : ''}</a>`;
  }
  const PROV = [['o-5-8', 'p'], ['t-9', 'p'], ['v-upp', 'm'], ['d-35', 'p'], ['v-nara', 'm'], ['h-3', 'p']];
  let prov = 0;
  function papper() { const u = Huvud.exempel(...PROV[prov++ % PROV.length]); $('topp-papper').firstElementChild.innerHTML = `<b>${Huvud.text(u, u.v)}</b>${Bild.knep(u)}`; }

  function rita() {
    const form = val.form === 'b' ? 'p' : val.form, fakta = val[form], alla = Huvud.alla(form), N = alla.length, s = Traning.summa(fakta, alla), provat = N - s.ny, f = $('fortsatt');
    // Den som inte har provat något i det valda räknesättet börjar med kartläggningen
    f.href = provat ? '#trana' : '#karta';
    f.innerHTML = provat ? `<span><b>Dagens pass</b>Tolv uppgifter som passar just dig.</span>${PIL}` : `<span><b>Börja här: vad kan du redan?</b>${N} uppgifter visar vad du behöver öva på.</span>${PIL}`;
    $('karta').innerHTML = Bild.karta(fakta, form); $('forklaring').innerHTML = Traning.forklaring(fakta, alla);
    $('minsagt').textContent = s.sitter === N ? `Alla ${N} sitter! Kom tillbaka ibland, så att de stannar kvar.` : provat ? `${s.sitter} av ${N} sitter. Tryck på ett kort för att se knepet.` : 'Korten fylls med svar allt eftersom de sitter. Tryck på ett kort för att se knepet.';
    $('minova').textContent = provat ? 'Öva' : 'Hoppa till övningen'; $('minkarta').textContent = provat ? 'Kartlägg igen' : 'Kartlägg mig';
    $('startform').querySelectorAll('[data-form]').forEach(k => k.setAttribute('aria-pressed', k.dataset.form === form));
    $('teman').innerHTML = GRUPPER.map(([namn, fam, tal, hopp], i) => `<article class="tema in" style="--i:${i + 3}"><a class="tema__bild" href="#trana-${fam[0]}" tabindex="-1" aria-hidden="true">${falt(i)}${figur(tal, hopp)}</a><div class="tema__text"><h4>${namn}</h4><div class="val">${fam.map(x => familj(x, fakta, form)).join('')}</div></div></article>`).join('');
    papper();
  }
  $('topp-papper').onclick = papper;
  $('startform').onclick = e => { const k = e.target.closest('[data-form]'); if (k) { val.form = k.dataset.form; spara(); rita(); } };
  return { rita, form: () => val.form === 'b' ? 'p' : val.form };
})();
