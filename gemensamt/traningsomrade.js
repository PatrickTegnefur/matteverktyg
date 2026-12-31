/* Allt runt träningspasset i ett område: startsidan, kartan, dialogen med ett knep, utskriften och adresserna.
   Används av kvadrater/, delbarhet/ och enheter/. Ett nytt område behöver bara tal.js, bild.js och en index.html.

   Amne (tal.js), vet inget om sidan:
     FAMILJER            [[id, namn, [tal ...]]], de lättaste först
     FORMER              { form: 'Namn' }, sätten att fråga som sparas var för sig. Med bara en form syns inget val
     finns(id, form)     falskt när ett tal inte övas i formen
     uppgift(id, form, slump), exempel(id, form)     se överst i traningspass.js. exempel är samma varje gång
     uttryck(u, r)       uppgiften som HTML med r på svarets plats
     svar(u)             rätt svar som text, papper(u, facit) uppgiften på papper (får utelämnas)
     fraga(u), knep(u) → { text, bild }, fel(u, svar), prova(u, svar)
     kort(id, form)      [text, svar] på kortet i kartan
   Bild.rita(bild)       gör om knepets bild till svg
   o: { nyckel, titel, grupper: [[namn, [familjer], [id, form]]], visa: [[id, form]], kolumner på papper, smal: en kolumn på det vikta arket,
        vyer: { namn: { visa(extra), dolj() } } för egna sidor i området, till exempel #trad-24 } */
function Traningsomrade(o) {
  const $ = id => document.getElementById(id), T = Traning, { FAMILJER, FORMER, finns, exempel } = Amne, former = Object.keys(FORMER), EN = former.length < 2;
  const ALLA = FAMILJER.flatMap(f => f[2]), alla = form => ALLA.filter(id => form === 'b' || finns(id, form));
  const minne = T.minne({ nyckel: o.nyckel, former, alla: ALLA, finns }), { val, spara } = minne;
  const formen = () => val.form === 'b' ? former[0] : val.form, iForm = (id, f) => finns(id, f) ? f : former.find(x => finns(id, x));
  const facit = (u, fet) => Amne.uttryck(u, [fet ? `<b>${Amne.svar(u)}</b>` : Amne.svar(u)]);
  document.documentElement.classList.toggle('en-form', EN);

  /* ---------- Kartan: ett kort för varje tal, i familjer. När det sitter syns svaret ---------- */
  function karta(fakta, form) {
    const f0 = form === 'b' ? former[0] : form;
    const kort = id => { const n = T.niva(fakta[id]), [t, s] = Amne.kort(id, iForm(id, f0)); return `<button type="button" class="kc ar-${n}" data-visa="${id}"><span>${t}</span><span>${n === 'sitter' ? s : ''}</span><span class="pt-dold">${T.NAMN[n]}</span></button>`; };
    return `<div class="omradeskarta">${FAMILJER.map(([id, namn, tal]) => [id, namn, tal.filter(x => form === 'b' || finns(x, form))]).filter(f => f[2].length).map(([id, namn, tal]) => `<div role="group" aria-label="${namn}" data-familj="${id}"><p>${namn}</p><div>${tal.map(kort).join('')}</div></div>`).join('')}</div>`;
  }

  /* ---------- Passet ---------- */
  const trana = Traningspass({
    minne, alla, formnamn: { ...FORMER, b: 'Blandat' }, hojd: o.hojd || .85,
    /* I Blandat övas oftast den form som sitter sämst för talet */
    uppgift(id, form) {
      if (form !== 'b') return Amne.uppgift(id, form);
      const l = T.blanda(former.filter(f => finns(id, f))), n = f => val[f][id]?.n || 0;
      return Amne.uppgift(id, Math.random() < .7 ? l.sort((a, b) => n(a) - n(b))[0] : l[0]);
    },
    uttryck: Amne.uttryck, prova: Amne.prova, facit,
    visa: (id, form) => facit(exempel(id, iForm(id, form))),
    fraga: Amne.fraga, ledtrad: u => Amne.knep(u).text, fel: (u, [s]) => `${Amne.fel(u, s)} ${Amne.knep(u).text}`,
    bild: u => Bild.rita(Amne.knep(u).bild), karta
  });

  /* ---------- Startsidan ---------- */
  const PIL = '<svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const falt = i => {
    const f = [['teal', 'gul', 'rosa'], ['gul', 'rosa'], ['rosa', 'gul', 'teal']][i], b = 320 / f.length, s = i % 2 ? -26 : 26;
    return `<svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">${f.map((n, j) => `<path fill="var(--${n})" d="M${j ? j * b + s : 0} 0H320V170H${j ? j * b - s : 0}z"/>`).join('')}</svg>`;
  };
  function familj(id, fakta, form) {
    let [, namn, tal] = FAMILJER.find(f => f[0] === id), lista = tal.filter(p => finns(p, form));
    if (!lista.length) { fakta = val[iForm(tal[0], form)]; lista = tal; }      // finns bara i en annan form, och öppnas där
    const n = lista.filter(p => (fakta[p]?.n || 0) >= T.SITTER).length, klar = n === lista.length;
    return `<a href="#trana-${id}"${klar ? ' class="ar-klart"' : ''}>${klar ? '<span aria-hidden="true">✓</span><span class="pt-dold">Klar: </span>' : ''}${namn}${n && !klar ? `<small>${n} av ${lista.length}</small>` : ''}</a>`;
  }
  let prov = 0;
  function papper() { const [id, f] = o.visa[prov++ % o.visa.length], u = exempel(id, f); $('topp-papper').firstElementChild.innerHTML = `<b>${facit(u)}</b>${Bild.rita(Amne.knep(u).bild)}`; }
  function start() {
    const form = formen(), fakta = val[form], lista = alla(form), N = lista.length, s = T.summa(fakta, lista), provat = N - s.ny, f = $('fortsatt');
    // Den som inte har provat något börjar med kartläggningen
    f.href = provat ? '#trana' : '#karta';
    f.innerHTML = provat ? `<span><b>Dagens pass</b>Tolv uppgifter som passar just dig.</span>${PIL}` : `<span><b>Börja här: vad kan du redan?</b>${N} uppgifter visar vad du behöver öva på.</span>${PIL}`;
    $('karta').innerHTML = karta(fakta, form); $('forklaring').innerHTML = T.forklaring(fakta, lista);
    $('minsagt').textContent = s.sitter === N ? `Alla ${N} sitter! Kom tillbaka ibland, så att de stannar kvar.` : provat ? `${s.sitter} av ${N} sitter. Tryck på ett kort för att se knepet.` : 'Korten fylls med svar allt eftersom de sitter. Tryck på ett kort för att se knepet.';
    $('minova').textContent = provat ? 'Öva' : 'Hoppa till övningen'; $('minkarta').textContent = provat ? 'Kartlägg igen' : 'Kartlägg mig';
    $('startform').hidden = EN; $('startform').innerHTML = former.map(k => `<button class="pt-pill" type="button" data-form="${k}" aria-pressed="${k === form}">${FORMER[k]}</button>`).join('');
    $('teman').innerHTML = o.grupper.map(([namn, fam, ex], i) => `<article class="tema in" style="--i:${i + 3}"><a class="tema__bild" href="#trana-${fam[0]}" tabindex="-1" aria-hidden="true">${falt(i)}<span class="tema__blad">${Bild.rita(Amne.knep(exempel(...ex)).bild)}</span></a><div class="tema__text"><h4>${namn}</h4><div class="val">${fam.map(x => familj(x, fakta, form)).join('')}</div></div></article>`).join('');
    papper();
  }
  $('topp-papper').onclick = papper;
  $('startform').onclick = e => { const k = e.target.closest('[data-form]'); if (!k) return; val.form = k.dataset.form; spara(); start(); $('startform').querySelector(`[data-form="${val.form}"]`).focus({ preventScroll: true }); };

  /* ---------- Ett knep i lugn och ro ---------- */
  let nu = 0, talform;
  function visaTal(id) {
    nu = alla(talform).indexOf(id); const u = exempel(id, talform), k = Amne.knep(u);
    $('talrubrik').innerHTML = facit(u); $('talbild').innerHTML = Bild.rita(k.bild); $('talknep').innerHTML = k.text;
    if (!$('tal').open) $('tal').showModal();
  }
  document.addEventListener('click', e => { const k = e.target.closest('[data-visa]'); if (!k) return; talform = iForm(k.dataset.visa, formen()); visaTal(k.dataset.visa); });
  const steg = d => { const l = alla(talform); visaTal(l.at((nu + d) % l.length)); };
  $('talfore').onclick = () => steg(-1); $('talnasta').onclick = () => steg(1);

  /* ---------- Utskriften ---------- */
  const K = o.kolumner || 3, PER = K * 10, ut = { antal: PER, form: former[0], urval: ['alla'], facit: 'sida', ...val.utskrift };
  let fro = [];      // uppgifterna sparas, så att samma tal är kvar när man ändrar facit
  const mina = () => { const f = minne.fakta(ut.form); return alla(ut.form).filter(p => [1, 2].includes(f[p]?.n)); };
  function pool() {
    if (ut.urval[0] === 'mina' && mina().length) return mina();
    const l = FAMILJER.filter(f => ut.urval.includes(f[0])).flatMap(f => f[2]).filter(p => ut.form === 'b' || finns(p, ut.form));
    return l.length ? l : alla(ut.form);
  }
  /* Slumpar i omgångar där varje tal är med en gång. Samma uppgift kommer inte igen så länge det finns andra att ta. */
  function nya() {
    const p = pool(), sedda = new Set(), nyckel = u => Amne.uttryck(u, ['']) + (u.val ? u.v : ''); fro = [];
    for (let varv = 0; fro.length < 60; varv++) for (const id of T.blanda(p)) {
      if (fro.length === 60) break;
      const kan = former.filter(f => finns(id, f)), f = ut.form === 'b' ? kan[Math.floor(Math.random() * kan.length)] : ut.form;
      let u, n = 0; do u = Amne.uppgift(id, f); while (sedda.has(nyckel(u)) && ++n < 30);
      if (n === 30 && varv < 20) continue;
      if (varv >= 20 && p.length > 1 && fro.at(-1)?.p === id) continue;
      sedda.add(nyckel(u)); fro.push(u);
    }
  }
  const rad = (u, f) => Amne.papper ? Amne.papper(u, f) : Amne.uttryck(u, [f ? `<b>${Amne.svar(u)}</b>` : '<i class="svarsrad"></i>']);
  const ark = (rubrik, namn, inne) => `<section class="ark"><header><h2>${rubrik}</h2>${namn ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in">${inne}</div><footer><img src="${o.brand || 'https://patricktegnefur.github.io/brand/'}logos/pt-logo.svg" width="32" height="32" alt="Patrick Tegnefur"></footer></section>`;
  function uppgifter() {
    const l = fro.slice(0, ut.antal), nat = (d, fran, f, k) => `<div class="trana-nat" style="--k:${k};--r:${Math.ceil(d.length / k)}">${d.map((q, i) => `<div><small>${fran + i + 1}</small><span>${rad(q, f)}</span></div>`).join('')}</div>`; let h = '';
    if (ut.facit !== 'vik') { for (const f of ut.facit === 'sida' ? [false, true] : [false]) for (let i = 0; i < l.length; i += PER) h += ark(f ? 'Facit' : o.titel, !f, nat(l.slice(i, i + PER), i, f, K)); return h; }
    const V = K > 2 && !o.smal ? 20 : 10;
    for (let i = 0; i < l.length; i += V) { const d = l.slice(i, i + V); h += ark(o.titel, true, `<p class="trana-vik-text">Vik längs den streckade linjen. Vik ut och kontrollera när du är klar.</p><div class="trana-vik">${nat(d, i, false, V / 10)}${nat(d, i, true, V / 10)}</div>`); }
    return h;
  }
  function knappar() {
    const g = (rubrik, falt, alt) => `<h3>${rubrik}</h3><div class="pt-pillar" role="group" aria-label="${rubrik}">${alt.map(([v, n]) => `<button class="pt-pill" type="button" data-falt="${falt}" data-v="${v}" aria-pressed="${falt === 'urval' ? ut.urval.includes(v) : String(ut[falt]) === String(v)}">${n}</button>`).join('')}</div>`;
    $('ut-val').innerHTML = (EN ? '' : g('Sorts uppgifter', 'form', [...Object.entries(FORMER), ['b', 'Blandat']])) + g('Vilka tal?', 'urval', [['alla', 'Alla'], ...(mina().length ? [['mina', 'Mina att öva']] : []), ...FAMILJER.filter(f => f[2].some(p => ut.form === 'b' || finns(p, ut.form))).map(f => [f[0], f[1]])])
      + g('Antal', 'antal', (K > 2 ? [20, 30, 60] : [20, 40, 60]).map(n => [n, n])) + g('Facit', 'facit', [['sida', 'Egen sida'], ['vik', 'Vik och kontrollera'], ['ingen', 'Inget']]);
  }
  function rita() { knappar(); $('arken').innerHTML = uppgifter(); skala(); const n = $('arken').children.length; $('ut-sidor').textContent = `${n} ${n === 1 ? 'sida' : 'sidor'}.`; }
  function skala() { const b = $('arken').clientWidth; if (b) $('arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);
  /* Ett val som inte längre går att göra byts mot Alla */
  function giltigt() { if (ut.urval[0] === 'mina' ? !mina().length : ut.urval[0] !== 'alla' && !FAMILJER.some(f => ut.urval.includes(f[0]) && f[2].some(p => ut.form === 'b' || finns(p, ut.form)))) ut.urval = ['alla']; }
  $('ut-val').onclick = e => {
    const k = e.target.closest('[data-falt]'); if (!k) return; const { falt, v } = k.dataset;
    if (falt === 'urval') { if (v === 'alla' || v === 'mina') ut.urval = [v]; else { const t = ut.urval.filter(x => x !== 'alla' && x !== 'mina'); ut.urval = t.includes(v) ? t.filter(x => x !== v) : [...t, v]; if (!ut.urval.length) ut.urval = ['alla']; } }
    else ut[falt] = /^\d+$/.test(v) ? +v : v;
    giltigt(); if (['urval', 'form'].includes(falt)) nya();
    val.utskrift = ut; spara(); rita(); $('ut-val').querySelector(`[data-falt="${falt}"][data-v="${v}"]`)?.focus({ preventScroll: true });
  };
  $('ut-nya').onclick = () => { nya(); rita(); }; $('ut-skriv').onclick = () => window.print();

  /* ---------- Adresserna: #trana, #trana-familj, #karta och #utskrift ---------- */
  $('formval').innerHTML = [...Object.entries(FORMER), ...(EN ? [] : [['b', 'Blandat']])].map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
  function visaVy() {
    const [, vy, extra] = location.hash.match(/^#([a-z]+)(?:-([a-z0-9]+))?$/) || [], ova = vy === 'trana' || vy === 'karta', skriv = vy === 'utskrift', egna = o.vyer || {}, egen = Object.hasOwn(egna, vy) && egna[vy];
    document.documentElement.dataset.vy = skriv ? 'utskrift' : ova || egen ? 'ova' : 'start';
    Object.values(egna).forEach(v => v.dolj()); $('start').hidden = ova || skriv || !!egen; $('ovning').hidden = !ova; $('utskrift').hidden = !skriv;
    document.querySelectorAll('.meny').forEach(m => { m.open = false; }); trana.stanna(); $('tal').close(); scrollTo(0, 0);
    if (egen) return egen.visa(extra);
    if (skriv) { giltigt(); nya(); return rita(); }
    if (vy === 'karta') return trana.borja('karta');
    if (ova) {
      const f = FAMILJER.find(x => x[0] === extra);
      // En familj som inte finns i den valda formen öppnas i den form där den finns
      if (f && val.form !== 'b' && !f[2].some(p => finns(p, val.form))) { val.form = iForm(f[2][0], val.form); spara(); }
      return trana.borja('pass', f && { lista: f[2], namn: f[1] });
    }
    start();
  }
  Traningssida(minne, visaVy);
  addEventListener('hashchange', visaVy); visaVy();
}
