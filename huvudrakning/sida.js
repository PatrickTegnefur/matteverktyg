/* Adressen bestämmer vad som visas: #trana, #trana-dubblor (en familj), #karta och #utskrift. Ett tryck på ett kort i kartan öppnar det i #tal. */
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
    if (ova) { const f = Huvud.FAMILJER.find(x => x[0] === extra); return Trana.borja('pass', f && { lista: f[2], namn: f[1] }); }
    Startvy.rita();
  }
  /* ---------- Ett knep i lugn och ro ---------- */
  let nu = 0, form = 'p';
  function visaTal(id) {
    nu = Huvud.alla(form).indexOf(id); const u = Huvud.exempel(id, form);
    $('talrubrik').textContent = Huvud.text(u, u.v); $('talbild').innerHTML = Bild.knep(u); $('talknep').textContent = Huvud.knep(u).text;
    if (!$('tal').open) $('tal').showModal();
  }
  document.addEventListener('click', e => { const k = e.target.closest('[data-visa]'); if (!k) return; form = Huvud.finns(k.dataset.visa, Startvy.form()) ? Startvy.form() : 'm'; visaTal(k.dataset.visa); });
  const steg = d => { const l = Huvud.alla(form); visaTal(l.at((nu + d) % l.length)); };
  $('talfore').onclick = () => steg(-1); $('talnasta').onclick = () => steg(1);

  Traningssida(Minne, visaVy);
  addEventListener('hashchange', visaVy); visaVy();
})();
