/* Adressen bestämmer vad som visas: #trana, #trana-femtedelar (en familj), #karta och #utskrift. Ett tryck på ett tal i kartan öppnar det i #tal. */
(() => {
  const $ = id => document.getElementById(id), NAMN = document.title;
  function visaVy() {
    const [, vy, extra] = location.hash.match(/^#([a-z]+)(?:-([a-z]+))?$/) || [], ova = vy === 'trana' || vy === 'karta', skriv = vy === 'utskrift';
    document.documentElement.dataset.vy = skriv ? 'utskrift' : ova ? 'ova' : 'start';
    $('start').hidden = ova || skriv; $('ovning').hidden = !ova; $('utskrift').hidden = !skriv;
    document.querySelectorAll('.meny').forEach(m => { m.open = false; }); Trana.stanna(); $('tal').close(); scrollTo(0, 0);
    document.title = NAMN;
    if (skriv) return Utskrift.visa();
    if (vy === 'karta') return Trana.borja('karta');
    if (ova) { const f = Omv.FAMILJER.find(x => x[0] === extra); return Trana.borja('pass', f && { lista: f[2], namn: f[1] }); }
    Startvy.rita();
  }
  /* ---------- Ett tal i bild ---------- */
  let nu = 0;
  function visaTal(id) {
    nu = Omv.ALLA.indexOf(id); const ca = Omv.tecken(id, 'p');
    $('talrubrik').innerHTML = `${Omv.text(id, 'b')} ${ca} ${Omv.text(id, 'd')} = ${Omv.text(id, 'p')}`;
    $('talbild').innerHTML = Bild.visa(id);
    $('talknep').innerHTML = `<b>Till procent:</b> ${Omv.knep({ p: id, fran: 'b', till: 'p' })}<br><b>Tillbaka till bråk:</b> ${Omv.knep({ p: id, fran: 'p', till: 'b' })}`;
    if (!$('tal').open) $('tal').showModal();
  }
  document.addEventListener('click', e => { const k = e.target.closest('[data-visa]'); if (k) visaTal(k.dataset.visa); });
  const steg = d => visaTal(Omv.ALLA.at((nu + d) % Omv.ALLA.length));
  $('talfore').onclick = () => steg(-1); $('talnasta').onclick = () => steg(1);

  Traningssida(Minne, visaVy);
  addEventListener('hashchange', visaVy); visaVy();
})();
