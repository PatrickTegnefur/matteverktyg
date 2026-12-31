/* Adressen bestämmer vad som visas: #trana, #trana-7 (en tabell), #trana-kvar, #karta, #fyrtio-B1234, #rutan, #krymp, #fyll och #utskrift. */
(() => {
  const $ = id => document.getElementById(id), NAMN = 'Multiplikationstabellen';
  let niva = 'B';
  function visaVy() {
    const [, vy, extra] = location.hash.match(/^#([a-z]+)(?:-(\w+))?$/) || [], kod = vy === 'fyrtio' && extra && Tal.fyrtio(extra) ? extra.toUpperCase() : null;
    const ova = vy === 'trana' || vy === 'karta' || !!kod, ruta = ['rutan', 'krymp', 'fyll'].includes(vy), skriv = vy === 'utskrift';
    document.documentElement.dataset.vy = skriv ? 'utskrift' : ova || ruta ? 'ova' : 'start';
    $('start').hidden = ova || ruta || skriv; $('ovning').hidden = !ova; $('rutvy').hidden = !ruta; $('utskrift').hidden = !skriv;
    document.querySelectorAll('.meny').forEach(m => { m.open = false; }); Trana.stanna(); scrollTo(0, 0);
    document.title = NAMN;
    if (skriv) return Utskrift.visa();
    if (ruta) return Rutan.visa(vy);
    if (vy === 'karta') return Trana.borja('karta');
    if (kod) return Trana.borja('prov', kod);
    if (vy === 'trana') {
      const t = +extra, lista = extra === 'kvar' ? Rutan.TIO : extra === 'fel' && Rutan.fel.length ? Rutan.fel : Tal.TRAPPA.includes(t) ? Tal.TRAPPA.map(s => Tal.par(s, t)) : null;
      return Trana.borja('pass', lista && { lista, namn: extra === 'kvar' ? 'De tio som är kvar' : extra === 'fel' ? 'Felen från rutan' : `${Tal.ANS[t]}s tabell` });
    }
    Startvy.rita();
    if (vy === 'fyrtio') oppna();
  }
  /* ---------- Fyrtio uppgifter ---------- */
  function oppna() { pillar(); $('kod').value = ''; $('kodfel').textContent = ''; $('fyrtioruta').showModal(); }
  const pillar = () => $('fyrtioniva').querySelectorAll('[data-niva]').forEach(k => k.setAttribute('aria-pressed', k.dataset.niva === niva));
  $('fyrtioniva').onclick = e => { const k = e.target.closest('[data-niva]'); if (k) { niva = k.dataset.niva; pillar(); } };
  function starta() {
    const k = $('kod').value.trim().toUpperCase();
    if (k && !Tal.fyrtio(k)) { $('kodfel').textContent = 'Koden ska vara E, B eller S och fyra siffror, till exempel B1234.'; return $('kod').focus(); }
    $('fyrtioruta').close('start'); location.hash = `fyrtio-${k || Tal.nyKod(niva)}`;
  }
  $('fyrtiostart').onclick = starta; $('kod').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); starta(); } };
  $('fyrtiostang').onclick = () => $('fyrtioruta').close();
  $('fyrtioruta').onclose = () => { if ($('fyrtioruta').returnValue !== 'start') history.replaceState(null, '', location.pathname + location.search); $('fyrtioruta').returnValue = ''; };

  Traningssida(Minne, visaVy);
  addEventListener('hashchange', visaVy); visaVy();
})();
