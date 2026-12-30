/* Ritar sidan och kör försöken. Räkningen finns i slump.js och bilderna i bilder.js. Inget sparas.
   Adressen beskriver försöket, så att en länk öppnar rätt inställning:
     #kasta-tarning/6        tärning, 6 är gynnsamt        #kasta-mynt/1    mynt, krona
     #hjul-3-2-1-0/2         delar blå, gul, orange, lila  /2 = gul är gynnsam
     #pase-3-2-0/1           röda, blå, gula, en kula      #pase-3-2-0-med/11 och #pase-3-2-0-utan/11   två kulor, båda röda
   Flera gynnsamma utfall skrivs med punkt emellan: #kasta-tarning/5.6 */
(() => {
  const $ = id => document.getElementById(id), MAX = 10000, tal = n => n.toLocaleString('sv-SE');
  const LUGN = matchMedia('(prefers-reduced-motion: reduce)');
  const brak = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;
  const FH = Slump.FARGER.hjul, FP = Slump.FARGER.pase;

  const ny = val => ({ val, valda: new Set(), resultat: new Uint8Array(MAX), antal: 0, gissning: null, visa: false, senast: null });
  const LABB = {
    kasta: { ...ny({ typ: 'tarning' }), fraga: 'Vad händer när man kastar många gånger?', verb: 'Kasta', enhet: 'kast', slag: ['utfall', 'möjliga utfall'],
      prata: 'Kasta 10 gånger. Börja om och kasta 10 gånger till. Blev det likadant? Gör samma sak med 1 000 kast.' },
    hjul: { ...ny({ delar: [3, 2, 1, 0] }), fraga: 'Vilken färg stannar hjulet på?', verb: 'Snurra', enhet: 'snurr', slag: ['delar', 'alla delar'], vinkel: 0,
      prata: 'Kan du göra ett hjul där blått är dubbelt så vanligt som gult? Går det att göra på mer än ett sätt?' },
    pase: { ...ny({ kulor: [3, 2, 0], antal: 1, tillbaka: true }), fraga: 'Vilken kula får du?', verb: 'Dra', enhet: 'försök', slag: ['kulor', 'alla kulor'],
      prata: 'Dra två kulor, först med återläggning och sedan utan. När är det lättast att få två röda, och varför?' }
  };
  let namn = 'kasta', L = LABB.kasta, pagar = null;

  const bygg = (n, l) => n === 'kasta' ? Slump[l.val.typ]() : n === 'hjul' ? Slump.hjul(l.val.delar) : Slump.pase(l.val.kulor, l.val.antal, l.val.tillbaka);
  const forsta = (n, l) => n === 'kasta' ? (l.val.typ === 'tarning' ? 6 : 1) : n === 'hjul' ? 2 : l.val.antal === 2 ? 11 : 1;
  /* Bygger försöket på nytt efter en ändrad inställning. Gamla resultat hör till ett annat försök och tas bort. */
  function nyttForsok(n, l, valda) {
    l.f = bygg(n, l);
    const finns = id => l.f.utfall.some(u => u.id === id);
    const kvar = [...(valda || l.valda)].filter(finns);
    l.valda = new Set(kvar.length ? kvar : [finns(forsta(n, l)) ? forsta(n, l) : l.f.utfall[0].id]);
    l.antal = 0; l.senast = null; l.visa = false; l.gissning = null;
  }

  /* ---------- Adressen ---------- */
  function adress() {
    const v = L.val, del = namn === 'kasta' ? v.typ : namn === 'hjul' ? v.delar.join('-') : v.kulor.join('-') + (v.antal === 2 ? (v.tillbaka ? '-med' : '-utan') : '');
    return `#${namn}-${del}/${[...L.valda].sort((a, b) => a - b).join('.')}`;
  }
  const skrivAdress = () => { try { history.replaceState(null, '', adress()); } catch { /* går inte i en förhandsvisning */ } };
  function lasAdress() {
    const [forsok, valda] = decodeURIComponent(location.hash.slice(1)).split('/'), [n, ...d] = forsok.split('-');
    if (!Object.hasOwn(LABB, n)) return;
    const l = LABB[n], id = valda ? new Set(valda.split('.').map(Number)) : new Set();
    const antal = (lista, max) => lista.map(x => Math.min(max, Math.max(0, Math.floor(Number(x)) || 0)));
    if (n === 'kasta' && ['tarning', 'mynt'].includes(d[0])) l.val.typ = d[0];
    if (n === 'hjul' && d.length === 4 && Slump.summa(antal(d, 12))) l.val.delar = antal(d, 12);
    if (n === 'pase' && d.length >= 3) {
      const k = antal(d.slice(0, 3), 10), tva = d[3] === 'med' || d[3] === 'utan';
      if (Slump.summa(k) >= (tva ? 2 : 1)) l.val = { kulor: k, antal: tva ? 2 : 1, tillbaka: d[3] !== 'utan' };
    }
    nyttForsok(n, l, id);
    namn = n; L = l;
  }

  /* ---------- Bilden ---------- */
  function ritaBild(steg = 2) {
    const s = L.senast === null ? null : L.f.utfall[L.senast];
    if (namn === 'kasta') $('bild').innerHTML = Bilder[L.val.typ](s ? s.id : L.val.typ === 'tarning' ? 6 : 1);
    if (namn === 'hjul') $('bild').innerHTML = Bilder.hjul(L.val.delar, FH, L.vinkel);
    if (namn === 'pase') {
      const dragna = !s ? [] : L.val.antal === 1 ? [s.id - 1] : [Math.floor(s.id / 10) - 1, s.id % 10 - 1].slice(0, steg);
      $('bild').innerHTML = Bilder.pase(L.val.kulor, FP, dragna, L.val.antal === 2 && L.val.tillbaka ? 0 : dragna.length);
    }
  }
  const kulor = lista => lista.map((k, f) => k ? `${k} ${k === 1 ? FP[f].namn.toLowerCase() : FP[f].flera}` : '').filter(Boolean).join(' och ').replace(/ och (?=.* och )/, ', ');
  function beskedet() {
    if (L.senast === null) return '';
    const u = L.f.utfall[L.senast], text = u.namn.toLowerCase();
    if (namn === 'kasta') return L.val.typ === 'tarning' ? `Tärningen visar ${text}.` : `Det blev ${text}.`;
    if (namn === 'hjul') return `Hjulet stannade på ${text}.`;
    if (L.val.antal === 1) return `Du drog en ${text} kula.`;
    const [a, b] = text.split(', ');
    if (L.val.tillbaka) return `Först ${a}, sedan ${b}. Den första kulan lades tillbaka, så påsen såg likadan ut båda gångerna.`;
    const kvar = [...L.val.kulor]; kvar[Math.floor(u.id / 10) - 1]--;
    return `Först ${a}, sedan ${b}. När den andra kulan drogs fanns ${kulor(kvar)} kvar i påsen.`;
  }

  /* ---------- Köra försök ---------- */
  const lagg = i => { L.resultat[L.antal++] = i; L.senast = i; };
  /* Avslutar det som rör sig, så att ett nytt tryck alltid svarar direkt */
  function stoppa() { if (!pagar) return; const p = pagar; pagar = null; cancelAnimationFrame(p.ram); clearTimeout(p.tid); p.klart(); }

  function vridTill(i, varv) {
    const d = L.val.delar, fore = Slump.summa(d.slice(0, L.f.utfall[i].id - 1)), N = Slump.summa(d);
    const mitt = (fore + Math.random() * .8 * L.f.utfall[i].vikt + .1 * L.f.utfall[i].vikt) * 360 / N;
    L.vinkel += varv * 360 + ((-mitt - L.vinkel) % 360 + 360) % 360;
  }
  function kor(antal) {
    stoppa();
    antal = Math.min(antal, MAX - L.antal);
    if (antal <= 0) return;
    if (antal === 1 && !LUGN.matches) return korEtt();
    let kvar = antal;
    const tid = antal === 1 || LUGN.matches ? 0 : antal <= 10 ? 1000 : 1400, borjan = performance.now();
    const klart = () => { while (kvar-- > 0) lagg(Slump.dra(L.f)); if (namn === 'hjul') vridTill(L.senast, 0); ritaBild(); ritaResultat(); $('besked').textContent = beskedet(); };
    if (!tid) return klart();
    $('besked').textContent = '';
    const ram = nu => {
      const mal = Math.min(antal, Math.ceil(antal * (nu - borjan) / tid)), nya = mal - (antal - kvar);
      for (let i = 0; i < nya; i++) { lagg(Slump.dra(L.f)); kvar--; }
      if (nya > 0) { if (namn === 'hjul') vridTill(L.senast, 0); ritaBild(); ritaResultat(); }
      if (kvar > 0) pagar.ram = requestAnimationFrame(ram); else { pagar = null; $('besked').textContent = beskedet(); }
    };
    pagar = { klart, ram: requestAnimationFrame(ram) };
  }
  /* Ett enda försök visas långsamt: tärningen skakar, hjulet snurrar och kulorna dras en i taget */
  function korEtt() {
    const i = Slump.dra(L.f);
    const klart = () => { lagg(i); ritaBild(); ritaResultat(); $('besked').textContent = beskedet(); };
    $('besked').textContent = '';
    const om = (ms, gor) => { pagar.tid = setTimeout(gor, ms); }, slut = () => { pagar = null; klart(); };
    pagar = { klart };
    if (namn === 'hjul') {
      vridTill(i, 3);
      $('snurra').style.transition = 'transform 1.8s cubic-bezier(.15,.7,.2,1)';
      $('snurra').getBoundingClientRect();
      $('snurra').style.transform = `rotate(${L.vinkel}deg)`;
      om(1850, slut);
    } else if (namn === 'kasta') {
      let n = 0;
      const byt = () => { L.senast = Slump.dra(L.f); ritaBild(); $('bild').firstChild.style.transform = `rotate(${n % 2 ? 9 : -9}deg)`; ++n < 7 ? om(75, byt) : om(75, slut); };
      byt();
    } else if (L.val.antal === 2) { L.senast = i; ritaBild(1); om(750, slut); }
    else { ritaBild(); om(120, slut); }
  }

  /* ---------- Resultatet ---------- */
  function ritaUtfall() {
    $('utfall').innerHTML = L.f.utfall.map(u => `<button type="button" class="rad" data-id="${u.id}" aria-pressed="${L.valda.has(u.id)}">
      <span class="bock" aria-hidden="true"></span><span class="namn">${(u.farger || []).map(f => `<i class="kula f-${f}"></i>`).join('')}${u.namn}</span>
      <span class="spar" aria-hidden="true"><i></i></span><span class="antal"></span></button>`).join('');
  }
  function ritaResultat() {
    const raknat = L.f.utfall.map(() => 0);
    for (let i = 0; i < L.antal; i++) raknat[L.resultat[i]]++;
    const storst = Math.max(1, ...raknat);
    [...$('utfall').children].forEach((rad, i) => {
      rad.setAttribute('aria-pressed', L.valda.has(L.f.utfall[i].id));
      rad.querySelector('.spar i').style.width = `${100 * raknat[i] / storst}%`;
      rad.querySelector('.antal').textContent = L.antal ? tal(raknat[i]) : '';
    });
    const lyckat = L.f.utfall.map(u => L.valda.has(u.id)), traffar = Slump.summa(raknat.filter((_, i) => lyckat[i])), finns = L.valda.size > 0;
    $('frekvens').innerHTML = !finns ? 'Tryck på minst ett utfall här ovanför.' : !L.antal ? `Tryck på ${L.verb} för att börja.`
      : `${brak(tal(traffar), tal(L.antal))} ${Brak.varde(traffar, L.antal)}`;
    const g = Slump.gynnsamma(L.f, L.valda);
    const bredd = Math.max(240, Math.floor($('diagram').clientWidth));
    $('diagram').innerHTML = Bilder.kurva(bredd, finns ? Slump.kurva(L.resultat, L.antal, lyckat) : [], finns ? L.antal : 0, L.visa && finns ? g / L.f.total : null, L.gissning === null ? null : L.gissning / 100)
      + `<p class="nyckel"><span class="n-kurva">Försöken</span>${L.gissning === null ? '' : '<span class="n-gissad">Din gissning</span>'}${L.visa && finns ? '<span class="n-teori">Beräknad sannolikhet</span>' : ''}</p>`;
    $('gissning').value = L.gissning === null ? 50 : L.gissning;
    $('gissat').textContent = L.gissning === null ? 'Dra i reglaget' : `${L.gissning} %`;
    $('visa').disabled = !finns;
    $('visa').textContent = L.visa ? 'Dölj beräkningen' : 'Visa beräkningen';
    $('visa').setAttribute('aria-expanded', L.visa);
    $('berakning').hidden = !L.visa || !finns;
    if (L.visa && finns) $('berakning').innerHTML = berakning(g, L.f.total);
    $('borjaom').disabled = !L.antal;
    document.querySelectorAll('#korknappar button').forEach(k => { k.disabled = L.antal >= MAX; });
    $('fullt').hidden = L.antal < MAX;
  }
  /* t/n, förkortat bråk om det går, och sedan decimalform och procent */
  function kedja(t, n) {
    const d = Brak.sgd(t, n) || 1;
    return brak(t, n) + (d > 1 && t < n ? ` = ${brak(t / d, n / d)}` : t === n ? ' = 1' : '') + ' ' + Brak.varde(t, n);
  }
  function berakning(g, N) {
    if (namn !== 'pase' || L.val.antal === 1)
      return `<p>P = ${brak('gynnsamma ' + L.slag[0], L.slag[1])} = ${kedja(g, N)}</p>`;
    const alla = Slump.summa(L.val.kulor), andra = L.val.tillbaka ? alla : alla - 1, valda = L.f.utfall.filter(u => L.valda.has(u.id));
    const rader = valda.map(u => `<p><b>${u.namn}:</b> ${brak(u.steg[0], alla)} · ${brak(u.steg[1], andra)} = ${valda.length === 1 ? kedja(g, N) : brak(u.vikt, N)}</p>`);
    const slut = valda.length > 1 ? `<p><b>Tillsammans:</b> ${valda.map(u => brak(u.vikt, N)).join(' + ')} = ${kedja(g, N)}</p>` : '';
    return rader.join('') + slut;
  }

  /* ---------- Inställningarna ---------- */
  const valknappar = (etikett, vad, alt, valt) => `<div class="valrad" role="group" aria-label="${etikett}">${alt.map(([v, t]) => `<button type="button" class="pt-pill" data-${vad}="${v}" aria-pressed="${v === valt}">${t}</button>`).join('')}</div>`;
  const stegare = (i, farg, antal, min, max) => `<div class="stegare"><span class="namn"><i class="kula f-${farg.farg}"></i>${farg.namn}</span>
    <button type="button" data-steg="-1" data-i="${i}" aria-label="Färre ${farg.namn.toLowerCase()}"${antal <= min ? ' disabled' : ''}>−</button><b>${antal}</b>
    <button type="button" data-steg="1" data-i="${i}" aria-label="Fler ${farg.namn.toLowerCase()}"${antal >= max ? ' disabled' : ''}>+</button></div>`;
  function ritaInstallning() {
    const v = L.val;
    if (namn === 'kasta') $('installning').innerHTML = valknappar('Vad ska kastas?', 'typ', [['tarning', 'Tärning'], ['mynt', 'Mynt']], v.typ);
    else {
      const lista = v.delar || v.kulor, summa = Slump.summa(lista), minst = v.antal === 2 && !v.tillbaka ? 2 : 1, farger = v.delar ? FH : FP;
      $('installning').innerHTML = `<h3>${v.delar ? 'Delar på hjulet' : 'Kulor i påsen'}</h3><div class="stegarna">${lista.map((a, i) => stegare(i, farger[i], a, summa <= minst ? a : 0, v.delar ? 12 : 10)).join('')}</div>` +
        (v.kulor ? valknappar('Hur många kulor?', 'antal', [[1, 'En kula'], [2, 'Två kulor']], v.antal) + (v.antal === 2 ? valknappar('Återläggning', 'tillbaka', [[true, 'Med återläggning'], [false, 'Utan återläggning']], v.tillbaka) : '') : '');
    }
  }
  function ritaAllt() {
    document.querySelectorAll('[data-labb]').forEach(k => k.setAttribute('aria-pressed', k.dataset.labb === namn));
    $('fraga').textContent = L.fraga; $('prata').textContent = L.prata; $('kopierat').textContent = '';
    $('korknappar').innerHTML = `<button type="button" class="pt-knapp" data-kor="1">${L.verb}</button>` +
      [10, 100, 1000].map(n => `<button type="button" class="pt-knapp pt-knapp--sekundar" data-kor="${n}">${tal(n)} ${L.enhet}</button>`).join('') + '<p id="fullt" hidden>Nu är det 10 000 försök. Tryck på Börja om för att köra igen.</p>';
    ritaInstallning(); ritaUtfall(); ritaBild(); ritaResultat();
    $('besked').textContent = beskedet();
  }

  /* ---------- Knapparna ---------- */
  document.querySelector('.labbval').addEventListener('click', e => {
    const k = e.target.closest('[data-labb]'); if (!k) return;
    stoppa(); namn = k.dataset.labb; L = LABB[namn]; skrivAdress(); ritaAllt();
  });
  $('korknappar').addEventListener('click', e => { const k = e.target.closest('[data-kor]'); if (k) kor(Number(k.dataset.kor)); });
  $('installning').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    stoppa();
    const v = L.val, d = k.dataset, fanns = L.f.utfall.length;
    let behall = L.valda;
    if (d.typ) { if (d.typ === v.typ) return; v.typ = d.typ; behall = new Set(); }
    if (d.antal) { if (Number(d.antal) === v.antal) return; v.antal = Number(d.antal); behall = new Set(); if (v.antal === 2 && Slump.summa(v.kulor) < 2) v.kulor[v.kulor.findIndex(x => x)]++; }
    if (d.tillbaka) { if ((d.tillbaka === 'true') === v.tillbaka) return; v.tillbaka = d.tillbaka === 'true'; if (!v.tillbaka && Slump.summa(v.kulor) < 2) v.kulor[v.kulor.findIndex(x => x)]++; }
    if (d.steg) (v.delar || v.kulor)[d.i] += Number(d.steg);
    const fokus = d.steg ? `[data-i="${d.i}"][data-steg="${d.steg}"]` : d.typ ? `[data-typ="${d.typ}"]` : d.antal ? `[data-antal="${d.antal}"]` : `[data-tillbaka="${d.tillbaka}"]`;
    nyttForsok(namn, L, behall); skrivAdress(); ritaAllt();
    const ny = document.querySelector('#installning ' + fokus);
    (ny.disabled ? document.querySelector(`#installning [data-i="${d.i}"]:not([disabled])`) : ny)?.focus();
  });
  $('utfall').addEventListener('click', e => {
    const k = e.target.closest('[data-id]'); if (!k) return;
    const id = Number(k.dataset.id);
    L.valda.has(id) ? L.valda.delete(id) : L.valda.add(id);
    L.gissning = null;                                     // gissningen gällde de förra utfallen
    skrivAdress(); ritaResultat();
  });
  $('gissning').addEventListener('input', e => { L.gissning = Number(e.target.value); ritaResultat(); });
  $('visa').addEventListener('click', () => { L.visa = !L.visa; ritaResultat(); });
  $('borjaom').addEventListener('click', () => { stoppa(); L.antal = 0; L.senast = null; ritaBild(); ritaResultat(); $('besked').textContent = ''; });
  $('kopiera').addEventListener('click', async () => {
    skrivAdress();
    try { await navigator.clipboard.writeText(location.href); $('kopierat').textContent = 'Länken är kopierad.'; }
    catch { $('kopierat').textContent = 'Det gick inte att kopiera. Kopiera adressen högst upp i webbläsaren i stället.'; }
  });
  addEventListener('hashchange', () => { stoppa(); lasAdress(); ritaAllt(); });

  Object.entries(LABB).forEach(([n, l]) => nyttForsok(n, l));
  lasAdress(); ritaAllt();
  let bredd = 0;
  new ResizeObserver(([r]) => { if (Math.abs(r.contentRect.width - bredd) > 1) { bredd = r.contentRect.width; ritaResultat(); } }).observe($('diagram'));
})();
