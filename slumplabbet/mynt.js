/* Ritar Myntduellen (Penneys spel). Reglerna finns i penney.js.
   Adressen väljer vy: #duell (två spelare), #dator (mot datorn), #manga eller #knepet. Bara valet av myntsidor sparas (pm-mynt). */
(() => {
  const $ = id => document.getElementById(id), LUGN = matchMedia('(prefers-reduced-motion: reduce)'), tal = n => n.toLocaleString('sv-SE');
  const knapp = (gor, text, sort = '') => `<button type="button" class="pt-knapp ${sort}" data-gor="${gor}">${text}</button>`;

  /* ---------- Myntets sidor. Koden räknar alltid med F och K, bara utseendet byts. ---------- */
  const FAGEL = '<svg class="fagel" viewBox="-2 -2 256 199" aria-hidden="true"><path style="--o:.72" d="M54 0l73 37-36 71z"/><path style="--o:.6" d="M0 170l71-23-23 46z"/><path style="--o:.8" d="M141 77l77-26-52 102z"/><path style="--o:.95" d="M218 51l32 17-48 15z"/><path style="--o:1" d="M127 37l39 116-118 40z"/></svg>';
  const KRONA = '<svg viewBox="0 0 100 90" aria-hidden="true"><path class="krona" d="M16 72L8 28l22 18L50 14l20 32 22-18-8 44z"/><path class="krona" d="M16 72h68v13H16z"/><g class="krona"><circle cx="8" cy="22" r="6"/><circle cx="50" cy="9" r="6"/><circle cx="92" cy="22" r="6"/></g></svg>';
  const SIDOR = { ad: { knapp: 'Fågel och krona', F: ['F', 'Fågel', FAGEL], K: ['K', 'Krona', KRONA] }, en: { knapp: 'Heads or tails', F: ['H', 'Heads', '<b>H</b>'], K: ['T', 'Tails', '<b>T</b>'] } };
  let sidor = 'ad';
  try { if (localStorage.getItem('pm-mynt') === 'en') sidor = 'en'; } catch { /* går inte att läsa */ }
  const namn = x => SIDOR[sidor][x][1], text = s => [...s].map(x => SIDOR[sidor][x][0]).join('');
  const sida = (x, klass = '') => `<span class="sida ${x === 'K' ? 'k' : 'f'} ${klass}">${SIDOR[sidor][x][2]}</span>`;
  const sekvens = s => `<span class="sekvens" role="img" aria-label="${text(s)}">${[...s].map(x => sida(x)).join('')}</span>`;
  /* Tre mynt som vänds när man trycker på dem */
  const stallin = (s, vem, vand = -1) => `<div class="stallin">${[...s].map((x, i) => `<button type="button" class="${i === vand ? 'vand' : ''}" data-vem="${vem}" data-i="${i}" aria-label="Mynt ${i + 1}: ${namn(x)}. Vänd">${sida(x)}</button>`).join('')}</div>`;
  const vandEtt = (s, i) => s.slice(0, i) + Penney.byt(s[i]) + s.slice(i + 1);
  function vander(el, gor) { el.addEventListener('click', e => { const k = e.target.closest('[data-i]'); if (!k) return; const { vem, i } = k.dataset; gor(vem, Number(i)); el.querySelector(`[data-vem="${vem}"][data-i="${i}"]`)?.focus(); }); }

  /* ---------- Duellen ---------- */
  const d = { dator: false, fas: 'a', a: 'FKF', b: 'KFK', rad: '', vinnare: null, poang: { a: 0, b: 0 }, auto: false, kastar: false, vinkel: 0 };
  let vy = null, ur = null;
  const SPELARE = () => ({ a: d.dator ? 'Du' : 'Spelare 1', b: d.dator ? 'Datorn' : 'Spelare 2' });
  const ljud = (n, ...x) => { if (vy === 'duell') Ljud[n](...x); };
  /* Samma låt hela tiden, men fortare när myntet ska kastas */
  function musik() { Ljud.fart(d.fas === 'kast' ? 1.14 : 1); ljud('spela', d.fas === 'klar' ? null : 'bana'); }
  function nyttMynt() { $('myntplats').innerHTML = `<span class="skugga"></span><div class="bana"><div class="mynt" style="transform: rotateX(${d.vinkel}deg)">${[-4, -2, 0, 2, 4].map(z => `<i class="kant" style="transform: translateZ(${z}px)"></i>`).join('')}${sida('F')}${sida('K')}</div></div>`; }
  function stoppa() { clearTimeout(ur); d.auto = d.kastar = false; }
  function borja() { stoppa(); Object.assign(d, { fas: 'a', rad: '', vinnare: null }); musik(); rita(); }
  function igen() { stoppa(); Object.assign(d, { fas: 'kast', rad: '', vinnare: null }); musik(); rita(); }

  /* Myntets väg, sedd snett uppifrån: upp mot kameran i en båge, två studsar och sedan vinglar det till ro.
     Varje kast får egen lutning och driver åt eget håll. Allt räknas ut i förväg som 60 bilder. */
  function flyg(fran, till, tid) {
    const N = 60, LUFT = .62, STUDS = [[.62, .78, .16], [.78, .87, .05]];             // när varje studs börjar och slutar, och hur hög den är
    const lut = (Math.random() < .5 ? -1 : 1) * (14 + Math.random() * 16), drift = (Math.random() - .5) * 50, bana = [], snurr = [], skugga = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = Math.min(1, t / LUFT), s = STUDS.find(([a, b]) => t > a && t <= b), e = Math.max(0, (t - LUFT) / (1 - LUFT));
      const h = t <= LUFT ? 4 * u * (1 - u) : s ? 4 * s[2] * ((t - s[0]) / (s[1] - s[0])) * (1 - (t - s[0]) / (s[1] - s[0])) : 0;      // höjden, 1 är högst upp
      const sida = drift * (t <= LUFT ? Math.sin(Math.PI * u) : 0), vingel = e ? (1 - e) ** 2 * Math.sin(e * Math.PI * 7) : 0;
      bana.push({ transform: `translate(${sida}px, ${-78 * h}px) scale(${1 + .55 * h})` });
      snurr.push({ transform: `rotateZ(${lut * Math.sin(Math.PI * u) + vingel * 9}deg) rotateX(${fran + (till - fran) * u + vingel * 34}deg) rotateY(${vingel * 16}deg)` });
      skugga.push({ transform: `translate(${sida * .6}px, ${8 + 46 * h}px) scale(${1 - .3 * h})`, opacity: .34 - .22 * h });
    }
    const m = document.querySelector('.mynt'); m.style.transform = `rotateX(${till}deg)`;
    m.animate(snurr, tid); m.parentNode.animate(bana, tid); document.querySelector('.skugga').animate(skugga, tid);
    ljud('mynt', [LUFT, ...STUDS.map(s => s[1])].map(t => t * tid / 1000));
  }
  /* Ett kast. Utfallet är bestämt innan myntet lyfter, och sidan som hamnar uppåt är alltid utfallet. */
  function kasta() {
    if (d.fas !== 'kast' || d.kastar) return;
    const x = Penney.kasta(), tid = LUGN.matches ? 0 : d.auto ? 1150 : 2000, fran = d.vinkel;
    d.kastar = true; d.vinkel = fran - fran % 360 + 360 * (d.auto ? 3 : 5) + (x === 'K' ? 180 : 0); rita();
    if (tid) flyg(fran, d.vinkel, tid); else document.querySelector('.mynt').style.transform = `rotateX(${d.vinkel}deg)`;
    ur = setTimeout(() => {
      d.kastar = false; d.rad += x; const s = d.rad.slice(-3);
      if (s === d.a || s === d.b) {
        d.vinnare = s === d.a ? 'a' : 'b'; d.poang[d.vinnare]++; d.fas = 'klar'; d.auto = false;
        ljud(d.dator && d.vinnare === 'b' ? 'forlust' : 'klarat'); rita(); if (vy === 'duell') $('knappar').querySelector('button').focus();
      } else { rita(); if (d.auto) ur = setTimeout(kasta, LUGN.matches ? 0 : 350); }
    }, tid + 30);
  }
  /* Hur många av de senaste kasten som passar in i början av sekvensen */
  const framme = s => { for (let k = 3; k; k--) if (d.rad.length >= k && d.rad.slice(-k) === s.slice(0, k)) return k; return 0; };
  function rita(vand) {
    const N = SPELARE(), { fas } = d;
    $('rubrik').textContent = fas === 'klar' ? `${N[d.vinnare]} vann!` : fas === 'kast' ? 'Vem kommer först?' : 'Välj sekvens';
    $('lage').innerHTML = [[false, 'Två spelare'], [true, 'Mot datorn']].map(([v, t]) => `<button type="button" class="pt-pill" data-dator="${v}" aria-pressed="${v === d.dator}">${t}</button>`).join('');
    for (const v of ['a', 'b']) {
      const el = $('spelare-' + v), valjer = fas === v, dold = v === 'b' && fas === 'a', n = fas === 'kast' || fas === 'klar' ? framme(d[v]) : 0;
      el.classList.toggle('aktiv', valjer); el.classList.toggle('vann', d.vinnare === v);
      el.innerHTML = `<h3>${N[v]}</h3>${dold ? `<div class="stallin">${'<span class="dold" aria-hidden="true">?</span>'.repeat(3)}</div><p>Väljer sedan</p>`
        : valjer ? stallin(d[v], v, vand) + (v === 'b' && d.a === d.b ? '<p>Välj en annan än motståndaren.</p>' : knapp('klart', 'Klart'))
        : `<div class="stallin" role="img" aria-label="${text(d[v])}">${[...d[v]].map((x, i) => sida(x, i < n ? 'traff' : '')).join('')}</div><p>${text(d[v])}</p>`}<p class="poang">Vinster: ${d.poang[v]}</p>`;
    }
    $('myntplats').classList.toggle('redo', fas === 'kast' && !d.kastar && !d.auto);
    $('besked').innerHTML = fas === 'a' ? `${d.dator ? 'Tryck på mynten och välj din sekvens' : 'Spelare 1, tryck på mynten och välj din sekvens'}, tre kast i rad.`
      : fas === 'b' ? 'Spelare 2, välj din sekvens.'
      : fas === 'klar' ? `<b>${text(d[d.vinnare])} kom först</b>, efter ${d.rad.length} kast.`
      : d.kastar ? 'Myntet snurrar …' : d.rad ? `${namn(d.rad.at(-1))}!` : 'Samma mynt gäller för båda. Den vars sekvens kommer först vinner.';
    $('kastrad').innerHTML = [...d.rad].map((x, i) => sida(x, fas === 'klar' && i >= d.rad.length - 3 ? 'avgor' : '')).join('');
    $('kastrad').setAttribute('aria-label', d.rad ? 'Kasten hittills: ' + text(d.rad) : '');
    /* Bara det senaste kastet ska studsa in */
    $('kastrad').querySelectorAll('.sida:not(:last-child):not(.avgor)').forEach(x => { x.style.animation = 'none'; });
    if (d.kastar && $('kastrad').lastChild) $('kastrad').lastChild.style.animation = 'none';
    $('knappar').innerHTML = fas === 'kast' ? (d.auto ? knapp('paus', 'Pausa', 'pt-knapp--sekundar') : knapp('kasta', 'Kasta') + knapp('auto', 'Kasta tills någon vinner', 'pt-knapp--sekundar'))
      : fas === 'klar' ? knapp('igen', 'Samma sekvenser igen') + knapp('nya', 'Välj nya', 'pt-knapp--sekundar') + knapp('noll', 'Nollställ vinsterna', 'pt-knapp--diskret') : '';
  }
  vander($('vy-duell'), (vem, i) => { d[vem] = vandEtt(d[vem], i); rita(i); });
  $('vy-duell').addEventListener('click', e => {
    const g = e.target.closest('[data-gor]')?.dataset.gor, l = e.target.closest('[data-dator]');
    if (l) { d.dator = l.dataset.dator === 'true'; d.poang = { a: 0, b: 0 }; borja(); skrivAdress(); document.querySelector(`[data-dator="${d.dator}"]`).focus(); }
    if (!g) return;
    if (g === 'klart' && d.fas === 'a' && !d.dator) { d.fas = 'b'; if (d.b === d.a) d.b = vandEtt(d.b, 0); rita(); $('spelare-b').querySelector('button').focus(); }
    else if (g === 'klart') { if (d.dator) d.b = Penney.svar(d.a); igen(); }
    if (g === 'kasta') kasta();
    if (g === 'auto') { d.auto = true; rita(); if (!d.kastar) kasta(); }
    if (g === 'paus') { d.auto = false; if (!d.kastar) clearTimeout(ur); rita(); }
    if (g === 'igen') igen();
    if (g === 'nya') borja();
    if (g === 'noll') { d.poang = { a: 0, b: 0 }; rita(); }
    if (g !== 'klart' || d.fas === 'kast') $('knappar').querySelector('button')?.focus();
  });

  /* Det går också att trycka på själva myntet */
  $('myntplats').onclick = () => { if (!d.auto) kasta(); };

  /* ---------- Många dueller ---------- */
  const m = { a: 'FFF', b: 'KFF', v: { a: 0, b: 0 }, kast: 0, visa: false };
  function ritaManga(vem, i) {
    const lika = m.a === m.b, n = m.v.a + m.v.b, pr = x => (100 * x / n).toLocaleString('sv-SE', { maximumFractionDigits: 1 }) + '\u00a0%';
    for (const v of ['a', 'b']) $('mspelare-' + v).innerHTML = `<h3>Spelare ${v === 'a' ? 1 : 2}</h3>${stallin(m[v], v, v === vem ? i : -1)}<p>${text(m[v])}</p>`;
    $('mknappar').innerHTML = lika ? '<p>Välj två olika sekvenser.</p>' : [1, 100, 1000].map(x => `<button type="button" class="pt-knapp ${x === 1000 ? '' : 'pt-knapp--sekundar'}" data-antal="${x}">${x === 1 ? '1 duell' : tal(x) + ' dueller'}</button>`).join('') + (n ? knapp('tom', 'Börja om', 'pt-knapp--diskret') : '');
    if (!n) { $('mresultat').innerHTML = ''; return; }
    const [t, nam] = Penney.chans(m.b, m.a);
    $('mresultat').innerHTML = `<div class="stapel"><span class="a-del" style="flex-grow:${m.v.a}"></span><span class="b-del" style="flex-grow:${m.v.b}"></span></div>
      <div class="siffror"><p><span class="stort">${pr(m.v.a)}</span>${text(m.a)} vann ${tal(m.v.a)}</p><p><span class="stort">${pr(m.v.b)}</span>${text(m.b)} vann ${tal(m.v.b)}</p></div>
      <p>${tal(n)} ${n === 1 ? 'duell' : 'dueller'}, i genomsnitt ${(m.kast / n).toLocaleString('sv-SE', { maximumFractionDigits: 1 })} kast per duell.</p>
      ${knapp('visa', m.visa ? 'Dölj den beräknade chansen' : 'Visa den beräknade chansen', 'pt-knapp--sekundar')}
      ${m.visa ? `<div class="berakning"><p>${text(m.a)} kommer först: ${Brak.html(nam - t, nam)} ${Brak.varde(nam - t, nam)}</p><p>${text(m.b)} kommer först: ${Brak.html(t, nam)} ${Brak.varde(t, nam)}</p></div>` : ''}`;
  }
  const tomManga = () => { m.v = { a: 0, b: 0 }; m.kast = 0; m.visa = false; };
  vander($('vy-manga'), (vem, i) => { m[vem] = vandEtt(m[vem], i); tomManga(); ritaManga(vem, i); });
  $('vy-manga').addEventListener('click', e => {
    const a = e.target.closest('[data-antal]')?.dataset.antal, g = e.target.closest('[data-gor]')?.dataset.gor;
    if (a) { for (let i = 0; i < a; i++) { const o = Penney.omgang(m.a, m.b); m.v[o.vinnare]++; m.kast += o.rad.length; } ritaManga(); $('mknappar').querySelector(`[data-antal="${a}"]`).focus(); }
    if (g === 'tom') { tomManga(); ritaManga(); $('mknappar').querySelector('button').focus(); }
    if (g === 'visa') { m.visa = !m.visa; ritaManga(); $('mresultat').querySelector('button').focus(); }
  });

  /* ---------- Knepet ---------- */
  let tres = false, alla = false, forst = 'FKF';
  function ritaKnepet(vand) {
    $('tresrubrik').textContent = `${text('FFF')} mot ${text('KFF')}`;
    $('tres').innerHTML = Penney.ALLA.map(s => `<div class="${!tres ? '' : s === 'FFF' ? 'a' : 'b'}">${sekvens(s)}<span>${!tres ? text(s) : `${text(s === 'FFF' ? 'FFF' : 'KFF')} vinner`}</span></div>`).join('');
    $('tresknapp').textContent = tres ? 'Dölj' : 'Visa vem som vinner';
    $('tressvar').innerHTML = tres ? `<p>${text('FFF')} kan bara vinna om det kommer direkt. Så fort ett kast blir ${namn('K').toLowerCase()} är det kört: för att få ${text('FFF')} efter det måste man först få ${text('FF')}, och då har ${text('KFF')} redan kommit.</p>
      <p class="rakna">${text('FFF')} vinner: ${Brak.html(1, 2)} · ${Brak.html(1, 2)} · ${Brak.html(1, 2)} = ${Brak.html(1, 8)} ${Brak.varde(1, 8)}<br>${text('KFF')} vinner: ${Brak.html(7, 8)} ${Brak.varde(7, 8)}</p>` : '';
    const s = Penney.svar(forst), [t, n] = Penney.chans(s, forst);
    $('knep').innerHTML = `<h3>Den första väljer</h3>${stallin(forst, 'forst', vand)}<h3>Ditt svar</h3><div class="stallin" role="img" aria-label="${text(s)}">${sida(s[0], 'motsatt')}${sida(s[1])}${sida(s[2])}</div>
      <p>Börja med motsatsen till motståndarens andra mynt (rosa ring). Ta sedan motståndarens två första mynt. ${text(s)} kommer före ${text(forst)} i ${Brak.html(t, n)} av duellerna, ${Brak.varde(t, n)}.</p>`;
    $('visaalla').textContent = alla ? 'Dölj tabellen' : 'Visa bästa svaret på varje sekvens'; $('visaalla').setAttribute('aria-expanded', alla);
    $('alla').innerHTML = !alla ? '' : '<tr><th scope="col">Den första väljer</th><th scope="col">Bästa svaret</th><th scope="col">Svaret vinner</th></tr>' + Penney.ALLA.map(x => { const y = Penney.svar(x), [a, b] = Penney.chans(y, x); return `<tr><td>${sekvens(x)}</td><td>${sekvens(y)}</td><td>${Brak.html(a, b)} ${b === 3 ? '≈ 66,7' : '= ' + String(100 * a / b).replace('.', ',')}\u00a0%</td></tr>`; }).join('');
    /* Fyra sekvenser där varje slår nästa. Rutnätet läses rad för rad: 1 → 2, ned, 4 ← 3, upp. */
    const R = ['FKK', 'KKF', 'KFF', 'FFK'], pil = (dx, dy, v, f) => { const [a, b] = Penney.chans(v, f); return `<figure><svg viewBox="0 0 44 44" role="img" aria-label="${text(v)} slår ${text(f)}"><path d="M22 6v32M12 28l10 10 10-10" transform="rotate(${dx ? (dx > 0 ? -90 : 90) : dy > 0 ? 0 : 180} 22 22)"/></svg><figcaption>${Brak.html(a, b)}</figcaption></figure>`; };
    $('ring').innerHTML = sekvens(R[0]) + pil(1, 0, R[0], R[1]) + sekvens(R[1]) + pil(0, -1, R[3], R[0]) + '<span></span>' + pil(0, 1, R[1], R[2]) + sekvens(R[3]) + pil(-1, 0, R[2], R[3]) + sekvens(R[2]);
  }
  vander($('vy-knepet'), (vem, i) => { forst = vandEtt(forst, i); ritaKnepet(i); });
  $('tresknapp').onclick = () => { tres = !tres; ritaKnepet(); };
  $('visaalla').onclick = () => { alla = !alla; ritaKnepet(); };

  /* ---------- Vyerna ---------- */
  const PRATA = {
    duell: () => 'Spela några dueller med samma sekvenser. Spelar det någon roll vilken sekvens man väljer, eller vem som väljer först?',
    manga: () => 'Är chansen lika stor för båda sekvenserna? Gissa först, och låt sedan datorn spela 1 000 dueller.',
    knepet: () => `Vid tre kast är alla åtta sekvenser lika sannolika, ${Brak.html(1, 8)} var. Varför vinner den ena ändå oftare när man fortsätter kasta?`
  };
  function ritaSidor() { document.querySelectorAll('[data-sidor]').forEach(el => { el.innerHTML = Object.entries(SIDOR).map(([k, v]) => `<button type="button" class="pt-pill" data-sida="${k}" aria-pressed="${k === sidor}">${v.knapp}</button>`).join(''); }); }
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-sida]'); if (!k || k.dataset.sida === sidor) return;
    const rad = k.closest('[data-sidor]'); sidor = k.dataset.sida; try { localStorage.setItem('pm-mynt', sidor); } catch { /* gäller tills sidan stängs */ }
    ritaSidor(); if (!d.kastar) nyttMynt(); else document.querySelectorAll('.mynt .sida').forEach((x, i) => { x.innerHTML = SIDOR[sidor][i ? 'K' : 'F'][2]; });
    rita(); ritaManga(); ritaKnepet(); rad.querySelector(`[data-sida="${sidor}"]`).focus();
  });
  const VYER = ['duell', 'manga', 'knepet'];
  function visaVy(v) {
    vy = v; VYER.forEach(x => { $('vy-' + x).hidden = x !== v; });
    document.querySelectorAll('[data-vy]').forEach(k => k.setAttribute('aria-pressed', k.dataset.vy === v));
    $('prata').innerHTML = PRATA[v]();
    if (v !== 'duell') { if (d.auto) { d.auto = false; if (!d.kastar) clearTimeout(ur); rita(); } Ljud.spela(null); } else musik();
  }
  const skrivAdress = () => { try { history.replaceState(null, '', '#' + (vy === 'duell' && d.dator ? 'dator' : vy)); } catch { /* går inte i en förhandsvisning */ } };
  function franAdress() { const h = location.hash.slice(1), dator = h === 'dator'; if ((dator || h === 'duell') && dator !== d.dator) { d.dator = dator; d.poang = { a: 0, b: 0 }; borja(); } visaVy(VYER.includes(h) ? h : 'duell'); }
  document.querySelector('.vyval').onclick = e => { const k = e.target.closest('[data-vy]'); if (k) { visaVy(k.dataset.vy); skrivAdress(); } };
  addEventListener('hashchange', franAdress);

  document.querySelectorAll('.musik').forEach(Ljud.knapp);
  ritaSidor(); nyttMynt(); rita(); ritaManga(); ritaKnepet(); franAdress();
})();
