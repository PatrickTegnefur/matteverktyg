/* Dela upp, för division och multiplikation. I multiplikation delar eleven upp en faktor: 14 · 7 = 10 · 7 + 4 · 7. Alla uppdelningar godkänns.
   I division: eleven bryter ut delar som nämnaren går jämnt i, till exempel 91 = 70 + 21 när nämnaren är 7, och delar varje del för sig.
   Alla uppdelningar som går jämnt ut godkänns. uppstallningar.js anropar DelaUpp.visa(tal, multiplikation) när adressen är
   #delaupp eller #delaupp-91-7 (division), #delaupp-mul eller #delaupp-14x7 (multiplikation). */
const DelaUpp = (() => {
  const $ = id => document.getElementById(id), f = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), brak = (a, b) => `<span class="pt-brak"><span>${f(a)}</span><span>${f(b)}</span></span>`;
  /* Nivåerna: största täljare, hur stort svaret får vara och vilka nämnare som finns med */
  const NIVA = [{ max: 99, q: [11, 40], d: [3, 4, 5, 6, 7, 8, 9] }, { max: 300, q: [12, 90], d: [3, 4, 5, 6, 7, 8, 9, 11, 12, 15] }, { max: 999, q: [21, 300], d: [3, 4, 5, 6, 7, 8, 9, 11, 12, 15, 25] }];
  const FAKTOR = [[12, 19], [21, 99], [101, 999]], NAMN = [['Till 100', 'Till 300', 'Till 1\u00a0000'], ['Till 20', 'Till 100', 'Till 1\u00a0000']];
  let mul = false, niva = 0, a, d, delar, fas, nu, skrivet, felfri, tabell, fel;
  /* delar: [{ t: täljare, q: svaret när det är uträknat }]. Den sista delen är det som är kvar tills eleven räknar delarna.
     fas: dela (bryta ut), del (räkna ut del nummer nu), summa, klar */
  const kvar = () => delar[delar.length - 1].t, varde = t => mul ? t * d : t / d, svar = () => varde(a);
  const uttryck = (t, bryt) => mul ? `<span class="du-rad">${bryt} · ${d}</span>` : `<span class="pt-brak"><span>${bryt}</span><span>${d}</span></span>`;

  function ny(tal) {
    const s = (x, y) => x + Math.floor(Math.random() * (y - x + 1)), fore = `${a}/${d}`;
    if (!tal && mul) do { d = s(3, 9); a = s(...FAKTOR[niva]); } while (a % 10 === 0 || `${a}/${d}` === fore);
    else if (tal) [a, d] = tal;
    else do { d = NIVA[niva].d[s(0, NIVA[niva].d.length - 1)]; a = d * s(...NIVA[niva].q); } while (a > NIVA[niva].max || a <= (NIVA[niva - 1]?.max || 0) || a % 100 === 0 || `${a}/${d}` === fore);
    delar = [{ t: a }]; fas = 'dela'; nu = 0; skrivet = ''; felfri = true; tabell = false; rita(); fraga();
  }
  const sag = (html, sort = '') => { $('du-platta').className = 'platta' + (sort && ` ar-${sort}`); $('du-sager').innerHTML = html.replace(/ ([·−+=]) /g, '\u00a0$1\u00a0'); };
  function fraga(forst = '') {
    sag(forst + (fas === 'dela' ? delar.length === 1 ? mul ? `Dela upp ${f(a)}. Vilken del är lätt att multiplicera med ${d}?` : `Vilken del av ${f(a)} går jämnt att dela med ${d}?` : mul ? `${f(kvar())} är kvar. Vad vill du bryta ut ur det?` : `${f(kvar())} är kvar. Vilken del av det går jämnt att dela med ${d}?`
      : fas === 'del' ? mul ? `Vad är ${f(delar[nu].t)} · ${d}?` : `Hur många gånger går ${d} i ${f(delar[nu].t)}?` : `Lägg ihop delarna: ${delar.map(x => f(x.q)).join(' + ')}`));
  }

  function rita() {
    const klar = fas === 'klar', ruta = (t, aktiv) => `<span class="du-ruta${aktiv ? ' ar-nu' : ''}${aktiv && fel ? ' ar-fel' : ''}">${t || '&nbsp;'}</span>`;
    const hel = mul ? `<span>${f(a)} · ${d}</span>` : brak(a, d); $('du-bild').className = 'du-bild' + (mul ? ' ar-mul' : '');
    const uppdelad = delar.length > 1 || fas === 'dela', n = delar.length;
    // Medan eleven bryter ut visas en tom täljare bredvid det som är kvar
    const led = delar.map((x, i) => {
      const sista = i === n - 1, bryt = fas === 'dela' && sista;
      const del = `<span class="du-del">${uttryck(x.t, bryt ? '?' : f(x.t))}${fas === 'dela' ? '' : i < nu || fas !== 'del' ? `<b>${f(x.q)}</b>` : i === nu ? ruta(skrivet, true) : ruta('')}</span>`;
      return bryt ? `<span class="du-del">${uttryck(0, ruta(skrivet, true))}</span><i>+</i>${del}` : del;
    });
    $('du-bild').innerHTML = `<div class="du-hel">${hel}</div>` + (uppdelad ? `<div class="du-delar">${led.join('<i>+</i>')}</div>` : '')
      + (fas === 'summa' || klar ? `<div class="du-summa">${klar ? `${hel} = <b>${f(svar())}</b>` : `${delar.map(x => f(x.q)).join(' + ')} = ${ruta(skrivet, true)}`}</div>` : '')
      + (tabell && fas === 'dela' && !mul ? `<div class="du-tabell" role="group" aria-label="Tal som ${d} går jämnt i">${Array.from({ length: 10 }, (_, i) => (i + 1) * d).map(t => `<button type="button" data-tal="${t}"${t >= kvar() ? ' disabled' : ''}>${t}</button>`).join('')}</div>` : '');
    $('du-siffror').classList.toggle('ar-vilande', klar);
    ['du-sudda', 'du-svara'].forEach(id => $(id).classList.toggle('ar-vilande', klar));
    $('du-svara').textContent = fas === 'dela' ? 'Bryt ut' : 'Svara';
    $('du-rakna').hidden = !(fas === 'dela' && n > 1); $('du-ledtrad').hidden = !$('du-rakna').hidden || klar;
    $('du-ny').className = 'pt-knapp' + (klar ? '' : ' pt-knapp--sekundar'); $('du-ny').textContent = klar ? 'Nästa uppgift' : 'Ny uppgift';
    document.querySelectorAll('[data-niva]').forEach(k => k.setAttribute('aria-pressed', +k.dataset.niva === niva));
    passa();
  }
  /* Bilden blir så stor som ytan tillåter */
  function passa() {
    const yta = $('du-plan'), b = $('du-bild'); if (!yta.clientWidth) return;
    const ledig = Plan.ledig(yta);
    b.style.fontSize = '20px';
    let px = Math.floor(20 * Math.min((ledig - 8) / b.offsetWidth, (yta.clientHeight - 8) / b.offsetHeight, 2.4));
    // Delarna kan brytas till en rad till när storleken ändras, så kontrollera att det verkligen ryms
    do b.style.fontSize = px + 'px'; while ((b.offsetHeight > yta.clientHeight || b.offsetWidth > ledig) && --px >= 9);
    Plan.satt(yta, Math.min(ledig, Math.max(560, b.offsetWidth + 8)));      // minst 560, så att panelen står still när de första delarna skrivs
    grenar();
  }
  /* I multiplikation ritas uppdelningen som ett träd, med en gren från uttrycket till varje del */
  function grenar() {
    const b = $('du-bild'), delarna = [...b.querySelectorAll('.du-delar > .du-del')]; b.querySelector('.du-gren')?.remove();
    if (!mul || !delarna.length || new Set(delarna.map(e => Math.round(e.offsetTop))).size > 1) return;      // bryts delarna till två rader ritas inga grenar
    const r = b.getBoundingClientRect(), h = b.querySelector('.du-hel').getBoundingClientRect(), x = h.left + h.width / 2 - r.left, y = h.bottom - r.top;
    b.insertAdjacentHTML('afterbegin', `<svg class="du-gren" width="${r.width}" height="${r.height}" aria-hidden="true">${delarna.map(e => { const q = e.firstElementChild.getBoundingClientRect(); return `<path d="M${x} ${y + 2}L${q.left + q.width / 2 - r.left} ${q.top - r.top - 5}"/>`; }).join('')}</svg>`);
  }
  const vakt = new ResizeObserver(() => passa()); vakt.observe($('delaupp')); vakt.observe($('du-plan'));

  function missat(text) { felfri = false; fel = true; rita(); sag(text, 'fel'); skrivet = ''; fel = false; }
  function svara() {
    if (!skrivet || fas === 'klar') return;
    const v = +skrivet;
    if (fas === 'dela') {
      const k = kvar();
      if (!v) return missat('Bryt ut ett tal som är större än noll.');
      if (v === k) return delar.length > 1 ? rakna() : missat(`Det är hela talet. Bryt ut en del som du kan.`);
      if (v > k) return missat(`${f(v)} är mer än ${f(k)}. Välj ett mindre tal.`);
      if (!mul && v % d) { const u = v - v % d; return missat(`${f(v)} går inte jämnt att dela med ${d}. ${u ? `Nära ligger ${f(u)}${u + d < k ? ` och ${f(u + d)}` : ''}.` : `Det minsta som går är ${d}.`}`); }
      delar.splice(-1, 1, { t: v }, { t: k - v }); skrivet = '';
      // Finns resten i tabellen är det dags att räkna. Annars går det att bryta ut mer.
      if (k - v <= (mul ? 10 : 10 * d) || delar.length === 6) return rakna(`${f(k)} = ${f(v)} + ${f(k - v)}. `);
      rita(); return fraga();
    }
    if (fas === 'del') {
      if (v !== varde(delar[nu].t)) return missat(mul ? `Inte riktigt. ${delar[nu].t % 10 || delar[nu].t < 20 ? `Hur mycket är ${f(delar[nu].t)} · ${d}?` : `Börja med ${nollor(delar[nu].t)} · ${d} och tänk på nollorna.`}` : `${f(v)} · ${d} = ${f(v * d)}, men täljaren är ${f(delar[nu].t)}.`);
      delar[nu].q = v; skrivet = ''; if (++nu === delar.length) fas = 'summa';
      rita(); return fraga();
    }
    if (v !== svar()) return missat(`Inte riktigt. Lägg ihop ${delar.map(x => f(x.q)).join(' + ')} en gång till.`);
    fas = 'klar'; skrivet = ''; rita(); const x = annan();
    sag(`Rätt! Svaret är ${f(svar())}.${x ? ` Det går också med ${f(x)} + ${f(a - x)}.` : ''}`, 'ratt'); $('du-ny').focus({ preventScroll: true });
  }
  function rakna(forst = '') { fas = 'del'; nu = 0; skrivet = ''; rita(); fraga(forst); }
  /* En annan uppdelning i två delar än den eleven gjorde: tio gånger nämnaren om det går, annars fem gånger */
  function annan() { const egna = delar.map(x => x.t); return (mul ? [Math.floor(a / 10) * 10, ...(a % 2 ? [] : [a / 2]), a - 5, 10, 5, 20] : [10, 5, 20, 50, 100, 6].map(n => n * d)).find(x => x > 0 && x < a && !(egna.length === 2 && egna.includes(x))); }
  const nollor = t => +String(t).replace(/0+$/, '');
  function hjalp() {
    felfri = false;
    if (mul && fas === 'dela') { const p = 10 ** (String(kvar()).length - 1), t = Math.floor(kvar() / p) * p; return sag(t === kvar() ? 'Dela på mitten, eller bryt ut något du kan utantill.' : `${f(t)} är lätt att räkna med, för det slutar på noll.`); }
    if (mul && fas === 'del') { const t = delar[nu].t, n = nollor(t); return sag(n !== t ? `${n} · ${d} = ${n * d}. ${f(t)} är ${f(t / n)} gånger så stort.` : `Tänk ${f(t)} · ${d} som ${d} · ${f(t)}. Går det att dubbla något du kan?`); }
    if (fas === 'dela') { tabell = true; const n = [100, 50, 20, 10, 5].find(n => n * d < kvar()) || 1; rita(); return sag(`${n} · ${d} = ${f(n * d)}. Ryms det i ${f(kvar())}?`); }
    if (fas === 'del') { const t = delar[nu].t, n = t / d; return sag(n % 10 || n < 11 ? n > 10 ? `Tänk ${Math.floor(n / 10) * 10} · ${d} = ${f(Math.floor(n / 10) * 10 * d)}. Hur mycket är kvar till ${f(t)}?` : `Tänk multiplikation: ? · ${d} = ${f(t)}.` : `${n / 10 % 10 ? `${n / 10} · ${d} = ${t / 10}` : `${n / 100} · ${d} = ${t / 100}`}. Vad blir det när täljaren är ${n / 10 % 10 ? 10 : 100} gånger så stor?`); }
    sag('Börja med de största talen.');
  }

  function siffra(t) { if (fas !== 'klar' && skrivet.length < 4) { skrivet = skrivet === '0' ? t : skrivet + t; rita(); if ($('du-platta').classList.contains('ar-fel')) fraga(); } }
  $('du-siffror').onclick = e => { const k = e.target.closest('[data-tal]'); if (k) siffra(k.dataset.tal); };
  $('du-bild').onclick = e => { const k = e.target.closest('[data-tal]'); if (k) { skrivet = k.dataset.tal; svara(); } };
  $('du-sudda').onclick = () => { skrivet = skrivet.slice(0, -1); rita(); };
  $('du-svara').onclick = svara; $('du-rakna').onclick = () => rakna(); $('du-ledtrad').onclick = hjalp; $('du-ny').onclick = () => ny();
  document.querySelectorAll('[data-niva]').forEach(k => k.onclick = () => { niva = +k.dataset.niva; ny(); });
  document.addEventListener('keydown', e => {
    if (document.documentElement.dataset.vy !== 'dela' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) siffra(e.key);
    else if (e.key === 'Backspace') { e.preventDefault(); $('du-sudda').click(); }
    else if (e.key === 'Enter' && fas !== 'klar' && skrivet) { e.preventDefault(); svara(); }
  });
  /* tal: [täljare, nämnare] från en annan sida. Bara divisioner som går jämnt ut och har något att dela upp. */
  return { visa(tal, m) {
    mul = !!m; niva = 0; NAMN[+mul].forEach((t, i) => document.querySelector(`[data-niva="${i}"]`).textContent = t);
    $('du-namn').textContent = mul ? 'Dela upp en faktor' : 'Dela upp täljaren'; $('du-metoder').href = `../flera-satt/#hel-${mul ? 'mul' : 'div'}`;
    if (mul) return ny(tal && tal[0] > 10 && tal[0] < 1000 && tal[1] > 1 && tal[1] < 10 ? tal : null);
    ny(tal && tal[0] <= 9999 && tal[1] > 1 && tal[1] < 100 && tal[0] % tal[1] === 0 && tal[0] >= 2 * tal[1] ? tal : null);
  } };
})();
