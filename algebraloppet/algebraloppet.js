/* Ritar Algebraloppet. Reglerna finns i spel.js och uttrycken i uttryck.js.
   Adressen väljer nivå, till exempel #negativa. Inget sparas utom vald värld (pm-loppet-varld), inte heller namnen. */
(() => {
  const $ = id => document.getElementById(id), LUGN = matchMedia('(prefers-reduced-motion: reduce)');
  const U = Uttryck, { MAL, HOPP, NIVAER } = Spel;
  const ren = s => s.replace(/[&<>"']/g, t => `&#${t.charCodeAt(0)};`);
  const steg = n => `${n} steg`;
  let parti = null, niva = NIVAER[0].id, namn = ['Spelare 1', 'Spelare 2'], inmatat = '', upptagen = false, flyttlogg = [], partinr = 0;
  const nyaKort = new Set();                                               // korten som ska delas ut med en rörelse

  const NYCKEL = 'pm-loppet-varld';
  let varld = Varldar.hamta((() => { try { return localStorage.getItem(NYCKEL); } catch { return null; } })());
  /* Vald figur för spelare 1 och 2 i varje värld. Båda får ha samma, eftersom färgen skiljer dem åt. */
  const figur = Object.fromEntries(Varldar.VARLDAR.map(v => [v.id, [0, 1]]));
  const bild = (v, nr, i) => `<svg viewBox="${v.pixel ? '-27 -53 54 55' : '-40 -68 80 76'}" class="p${i}" aria-hidden="true">${v.figurer[nr].rita(i)}</svg>`;
  const pjas = i => bild(varld, figur[varld.id][i], i);
  const vem = i => `<b class="vem p${i}">${ren(namn[i])}</b>`;

  /* ---------- Startsidan ---------- */
  function ritaStart() {
    $('nivaer').innerHTML = NIVAER.map(n => `<button type="button" data-niva="${n.id}" aria-pressed="${n.id === niva}"><span class="pt-badge ak${n.ak}">Åk ${n.ak}</span><b>${n.namn}</b><span class="nytt">${n.nytt}</span><span class="ex">${U.html(U.las(n.ex))}</span></button>`).join('');
    const n = NIVAER.find(x => x.id === niva);
    $('regler').innerHTML = [
      n.variabler ? '<b>Kasta tärningarna.</b> Den ena visar <i>x</i> och den andra <i>y</i>.' : '<b>Kasta tärningen.</b> Den visar vad <i>x</i> är värt.',
      '<b>Välj ett av de fyra korten.</b> Räkna ut vad uttrycket är värt och skriv svaret. Ni väljer ur samma kort, så ett kort du tar kan den andra inte få.',
      '<b>Den andra kontrollerar.</b> Godkänn svaret, eller syna om du tror att det är fel.',
      `<b>Flytta.</b> Rätt svar ger lika många steg som värdet. Fel svar ger inga steg.${n.min < 0 ? ' Är värdet negativt går du bakåt.' : ''}`,
      `<b>Synade du ett fel?</b> Då går du ${steg(Spel.SYNA_RATT)}. Var svaret rätt backar du ${steg(Spel.SYNA_FEL)}.`,
      'Gula rutor skickar dig framåt och grå bakåt. Det högsta värdet är alltså inte alltid bäst.'
    ].map(r => `<li>${r}</li>`).join('');
  }
  $('nivaer').onclick = e => {
    const k = e.target.closest('[data-niva]'); if (!k) return; niva = k.dataset.niva; ritaStart(); document.querySelector(`[data-niva="${niva}"]`).focus();
    try { history.replaceState(null, '', '#' + niva); } catch { /* går inte i en förhandsvisning */ }
  };

  /* ---------- Världen ---------- */
  function ritaVarld() {
    document.documentElement.dataset.varld = varld.id;
    $('kuliss').innerHTML = varld.kuliss('k');
    $('varldar').innerHTML = Varldar.VARLDAR.map(v => `<button type="button" data-valj="${v.id}" aria-pressed="${v === varld}"><span class="mini" data-varld="${v.id}">${v.kuliss('m' + v.id)}${[0, 1].map(i => bild(v, figur[v.id][i], i)).join('')}</span>${v.namn}</button>`).join('');
      document.querySelectorAll('[data-mala]').forEach(c => Pixel[c.dataset.mala](c.getContext('2d'), c.width, c.height));
    document.querySelectorAll('[data-spelare]').forEach(e => { const i = Number(e.dataset.spelare), val = figur[varld.id];
      e.innerHTML = varld.figurer.map((f, nr) => `<button type="button" data-figur="${nr}" aria-pressed="${val[i] === nr}" aria-label="${f.namn}" title="${f.namn}">${bild(varld, nr, i)}</button>`).join(''); });
  }
  $('varldar').onclick = e => {
    const k = e.target.closest('[data-valj]'); if (!k) return; varld = Varldar.hamta(k.dataset.valj);
    try { localStorage.setItem(NYCKEL, varld.id); } catch { /* valet gäller ändå tills sidan stängs */ }
    ritaVarld(); document.querySelector(`[data-valj="${varld.id}"]`).focus();
  };

  document.querySelectorAll('[data-spelare]').forEach(e => { e.onclick = h => {
    const k = h.target.closest('[data-figur]'); if (!k) return;
    figur[varld.id][Number(e.dataset.spelare)] = Number(k.dataset.figur); ritaVarld(); e.querySelector('[aria-pressed="true"]').focus();
  }; });

  /* ---------- Spelplanen: en slingrande stig med 50 rutor, från START (0) till MÅL (49) ---------- */
  const STIG = (() => {
    // Stigen byggs av tre böljande sträckor och två svängar. Sedan läggs rutorna ut med lika långt mellanrum.
    const p = [], N = 240, rak = (x1, x2, y, vag) => { for (let i = 0; i <= N; i++) { const u = i / N; p.push([x1 + (x2 - x1) * u, y + vag * Math.sin(u * Math.PI * 4) * Math.sin(u * Math.PI)]); } };
    const sving = (x, y, r, h) => { for (let i = 1; i < N; i++) { const v = Math.PI * i / N; p.push([x + h * r * Math.sin(v), y + r * Math.cos(v)]); } };
    rak(48, 780, 396, 16); sving(780, 320, 76, 1); rak(780, 120, 244, 16); sving(120, 168, 76, -1); rak(120, 850, 92, 14);
    const langd = [0]; for (let i = 1; i < p.length; i++) langd.push(langd[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    let j = 0; return { linje: p.filter((_, i) => i % 6 === 0), rutor: Array.from({ length: MAL + 1 }, (_, n) => { const m = langd.at(-1) * n / MAL; while (j < p.length - 1 && langd[j] < m) j++; return p[j]; }) };
  })();
  /* Tryckt på spelplanen i Brädspelet */
  const DEKOR = `<g class="dekor" aria-hidden="true">${[['3x + 2', 300, 332, -5], ['2(x + 1)', 560, 326, 4], ['x²', 700, 180, 8], ['5 − 2x', 420, 180, -4], ['y', 240, 186, 6], ['x', 60, 330, -8]].map(([s, x, y, v]) => `<text transform="translate(${x} ${y}) rotate(${v})">${s}</text>`).join('')}</g>`;
  /* Pixelvärlden har en rutig karta på en egen duk, som ligger precis under figurerna */
  const PIXELSTIG = { rutor: Pixel.STEG.map(([x, y]) => [x * 48 + 24, y * 48 + 24]) };
  const stig = () => varld.pixel ? PIXELSTIG : STIG;
  const f1 = x => x.toFixed(1);
  /* Spelplanen som SVG. id skiljer skärmens plan från den utskrivna, vy är viewBox och inne det som ligger överst. */
  function planen(id, vy, inne) {
    const pixel = varld.pixel, rutor = stig().rutor, d = 'M' + STIG.linje.map(q => q.map(f1).join(' ')).join('L');
    let s = pixel ? '' : `<path class="stig stig--kant" d="${d}"/><path class="stig" d="${d}"/><path class="stig stig--mitt" d="${d}"/>`, bagar = '';
    rutor.forEach(([x, y], n) => {
      const h = HOPP[n], ande = n === 0 || n === MAL, r = ande ? 31 : 23;
      if (!pixel) s += `<g class="ruta${ande ? ' ande' : h > 0 ? ' fram' : h < 0 ? ' bak' : ''}" transform="translate(${f1(x)} ${f1(y)})"><circle class="djup" cy="5" r="${r}"/><circle class="yta" r="${r}"/><text y="${ande ? 5 : 6}">${n === 0 ? 'START' : n === MAL ? 'MÅL' : n}</text></g>`;
      if (h) {                                                     // en båge visar vart rutan leder
        const [a, b] = rutor[n + h], bk = Math.hypot(a - x, b - y), mx = (x + a) / 2, my = (y + b) / 2, nx = (b - y) / bk, ny = -(a - x) / bk, t = (ny > 0) === (h > 0) ? -1 : 1, ho = 60;    // framåt böjer uppåt och bakåt nedåt, så att bågarna inte korsar varandra
        const kx = mx + nx * t * ho, ky = my + ny * t * ho, sp = Math.hypot(a - kx, b - ky), ex = a - (a - kx) / sp * 26, ey = b - (b - ky) / sp * 26;
        const sx = x + (kx - x) / sp * 25, sy = y + (ky - y) / sp * 25, q = h > 0 ? .42 : .3, bez = (a0, b0, c0) => (1 - q) ** 2 * a0 + 2 * q * (1 - q) * b0 + q * q * c0, bx = bez(sx, kx, ex), by = bez(sy, ky, ey);
        bagar += `<g class="bage ${h > 0 ? 'fram' : 'bak'}"><path class="under" d="M${f1(sx)} ${f1(sy)}Q${f1(kx)} ${f1(ky)} ${f1(ex)} ${f1(ey)}"/><path d="M${f1(sx)} ${f1(sy)}Q${f1(kx)} ${f1(ky)} ${f1(ex)} ${f1(ey)}" marker-end="url(#${id}pil${h > 0 ? 1 : 2})"/><g transform="translate(${f1(bx)} ${f1(by)})"><rect x="-17" y="-11" width="34" height="22" rx="11"/><text y="5.5">${h > 0 ? '+' : '−'}${Math.abs(h)}</text></g></g>`;
      }
    });
    const [mx, my] = rutor[MAL];
    const pil = (i, k) => `<marker id="${id}pil${i}" class="${k}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`;
    return `<svg viewBox="${vy}" role="img" aria-label="Spelplan med ${MAL} steg till målet"><defs>${pil(1, 'fram')}${pil(2, 'bak')}</defs>${DEKOR}${s}${bagar}
      <g class="flagga" transform="translate(${f1(mx + 14)} ${f1(my - 24)})"><path class="stang" d="M0 0V-56"/><path class="duk" d="M0-56h32l-8 11 8 11H0z"/></g>${inne}</svg>`;
  }
  function byggBana() {
    const pjaser = [0, 1].map(i => `<g class="pjasen p${i}" id="pjas${i}"><ellipse class="skugga" cy="1" rx="17" ry="6"/><g class="kropp">${varld.figurer[figur[varld.id][i]].rita(i)}</g></g>`).join('');
    $('bana').innerHTML = (varld.pixel ? `<canvas class="karta" width="${Pixel.KOL * Pixel.T}" height="${Pixel.RAD * Pixel.T}"></canvas>` : '') + planen('', varld.pixel ? '0 0 912 480' : '0 0 900 460', pjaser);
    if (varld.pixel) Pixel.karta(document.querySelector('.karta').getContext('2d'), HOPP);
  }
  /* Vattnet i pixelvärlden rör sig i två steg */
  let vag = 0;
  setInterval(() => { const k = document.querySelector('.karta'); if (k && !$('spel').hidden && !LUGN.matches && !document.hidden) Pixel.karta(k.getContext('2d'), HOPP, vag = 1 - vag); }, 700);
  const stall = (i, n) => { const [x, y] = stig().rutor[n]; $('pjas' + i).style.transform = `translate(${f1(x + (i ? 13 : -13))}px,${f1(y - (i ? 9 : 13))}px)`; $('pjas' + i).dataset.ruta = n; };
  const paus = ms => new Promise(k => setTimeout(k, ms));
  /* Pjäsen hoppar en ruta i taget. Avslutas partiet under tiden slutar den gå. Pilar och bakslag går i ett svep. */
  async function ga(i, till, nr, svep) {
    const g = $('pjas' + i), kropp = g.querySelector('.kropp');
    let n = Number(g.dataset.ruta);
    if (LUGN.matches) return stall(i, till);
    g.classList.toggle('svep', !!svep);
    while (n !== till && nr === partinr) {
      n = svep ? till : n + Math.sign(till - n); stall(i, n);
      const tid = svep ? 600 : 210; kropp.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${svep ? -34 : -15}px)` }, { transform: 'translateY(0)' }], { duration: tid, easing: 'ease-in-out' });
      await paus(tid);
    }
  }

  /* ---------- Spelet ---------- */
  function starta(borjar = 0) {
    partinr++; upptagen = false;
    namn = [0, 1].map(i => $('namn' + i).value.trim() || 'Spelare ' + (i + 1));
    parti = Spel.nytt(niva, borjar); inmatat = ''; flyttlogg = []; [0, 1, 2, 3].forEach(i => nyaKort.add(i));
    visa('spel'); byggBana(); [0, 1].forEach(i => stall(i, 0)); rita(); scrollTo(0, 0);
  }
  const visa = id => { ['start', 'spel', 'slut'].forEach(x => { $(x).hidden = x !== id; }); document.body.classList.toggle('spelar', id === 'spel'); };
  const kastet = () => Object.entries(parti.kast).map(([v, t]) => `<span class="ihop"><i>${v}</i> = ${U.siffra(t)}</span>`).join(' och ');

  const PRICKAR = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const sida = v => parti.niva.sidor[0] > 0 ? `<span class="prickar">${PRICKAR[v].map(p => `<i style="grid-area:${Math.ceil(p / 3)}/${(p - 1) % 3 + 1}"></i>`).join('')}</span>` : U.siffra(v);
  /* En kub där sidan som ska synas ligger framåt */
  const kub = v => { const s = parti.niva.sidor, andra = s.filter(x => x !== v);
    return `<span class="kub${v === null ? ' vantar' : ''}">${[v === null ? s.at(-1) : v, ...andra].slice(0, 6).concat(s).slice(0, 6).map((x, i) => `<b class="s${i}">${sida(x)}</b>`).join('')}</span>`; };
  function tarningar() {
    const l = Spel.variabler(parti.niva);
    return `<div class="tarningar">${l.map(v => `<div class="tarning"><i>${v}</i><span class="varde">${parti.kast ? U.siffra(parti.kast[v]) : '?'}</span>${kub(parti.kast ? parti.kast[v] : null)}</div>`).join('')}</div>`;
  }
  const uppgift = () => `<div class="uttryck"><span>${U.html(parti.kort[parti.vald].n)} = </span><span class="svaret">${parti.fas === 'val' ? (inmatat || '?') : U.siffra(parti.svar)}</span></div>`;

  function losning(d) {
    const n = d.kort.n;
    let rader = [[U.html(n)]], klar = n;
    if (parti.niva.forenkla) { klar = U.forenkla(n); rader.push([U.html(klar), 'förenklat']); }
    U.losning(klar, d.kast).forEach((r, i) => rader.push([U.html(r), i ? '' : 'sätt in ' + Object.entries(d.kast).map(([v, t]) => `<i>${v}</i> = ${U.siffra(t)}`).join(', ')]));
    return `<div class="losning">${rader.map(([r, k], i) => `<div class="rad"><span>${i ? '= ' : ''}${r}</span>${k ? `<small>${k}</small>` : ''}</div>`).join('')}</div>`;
  }

  const KNAPPAR = ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', '0'];
  function panel() {
    const p = parti, i = p.tur, a = 1 - i;
    if (p.fas === 'kast') return `<h2>${vem(i)} kastar</h2>${p.sista ? `<p>${vem(a)} är i mål! Du har ett sista drag. Når du också målet blir det oavgjort.</p>` : ''}${tarningar()}<button class="pt-knapp stor" type="button" data-gor="kasta">Kasta</button>`;
    if (p.fas === 'val') return `<h2>${vem(i)} räknar</h2>${tarningar()}${p.vald === null ? '<p class="mittad">Välj ett kort. Vilket passar bäst just nu?</p>' : uppgift()}
      <div class="siffror">${KNAPPAR.map(k => `<button type="button" data-siffra="${k}"${p.vald === null ? ' disabled' : ''}${k === '⌫' ? ' aria-label="Radera"' : k === '−' ? ' aria-label="Minustecken"' : ''}>${k}</button>`).join('')}</div>
      <button class="pt-knapp stor" type="button" data-gor="svara"${/\d/.test(inmatat) ? '' : ' disabled'}>Svara</button>`;
    if (p.fas === 'kontroll') return `<h2>${vem(a)} kontrollerar</h2><p class="mittad">Räkna själv. Stämmer svaret när ${kastet()}?</p>${uppgift()}
      <div class="tva"><button class="pt-knapp stor" type="button" data-gor="godkann">Godkänn</button><button class="pt-knapp pt-knapp--sekundar stor" type="button" data-gor="syna">Syna</button></div>
      <p class="mittad liten pt-muted">Synar du ett fel går du ${steg(Spel.SYNA_RATT)}. Synar du ett rätt svar backar du ${steg(Spel.SYNA_FEL)}.</p>`;
    const d = p.drag[p.drag.length - 1];
    const slutar = i !== p.borjar && p.plats.some(x => x >= MAL);
    return `<h2 class="${d.stammer ? 'ratt' : 'fel'}">${d.stammer ? '✓ Rätt svar!' : `↻ Inte ${U.siffra(d.svar)} den här gången`}</h2>${losning(d)}<ul class="flyttar">${flyttlogg.map(f => `<li>${f}</li>`).join('')}</ul>
      <button class="pt-knapp stor" type="button" data-gor="vidare"${upptagen ? ' disabled' : ''}>${slutar ? 'Visa resultatet' : `Nu är det ${ren(namn[a])}`}</button>`;
  }
  function rita() {
    const p = parti;
    $('sidan').dataset.tur = p.fas === 'kontroll' ? 1 - p.tur : p.tur;
    $('panel').innerHTML = panel();
    $('korten').innerHTML = p.kort.map((k, i) => `<button type="button" class="kort${nyaKort.has(i) ? ' ny' : ''}" style="--i:${i}" data-kort="${i}" aria-pressed="${p.vald === i}"${p.fas === 'val' ? '' : ' disabled'}><span>${U.html(k.n)}</span></button>`).join('');
    nyaKort.clear(); ritaStallning();
  }
  function ritaStallning() {
    $('stallning').innerHTML = [0, 1].map(i => `<div class="${parti.tur === i ? 'pa' : ''}"><span class="pjas">${pjas(i)}</span><div>${vem(i)}<small>${parti.plats[i] >= MAL ? 'I mål!' : `${MAL - parti.plats[i]} steg kvar`}</small></div></div>`).join('');
  }
  const fokus = v => document.querySelector(v)?.focus({ preventScroll: true });

  async function avgor(synar) {
    const p = parti, nr = partinr, i = p.tur, a = 1 - i, fran = p.plats[a], flytt = Spel.avgor(p, synar), d = p.drag[p.drag.length - 1];
    flyttlogg = [];
    const gick = p.plats[a] - fran;
    if (synar) flyttlogg.push(d.stammer ? `${vem(a)} synade ett rätt svar${gick ? ` och backar ${steg(-gick)}` : ''}.` : `${vem(a)} synade rätt${gick ? ` och går ${steg(gick)}` : ''}!`);
    else if (!d.stammer) flyttlogg.push(`${vem(a)} godkände också. Titta på lösningen tillsammans.`);
    flyttlogg.push(!d.stammer ? `${vem(i)} står kvar.` : d.ratt === 0 ? `Värdet är 0, så ${vem(i)} står kvar.` : d.ratt > 0 ? `${vem(i)} går ${steg(d.ratt)}.` : `${vem(i)} går ${steg(-d.ratt)} bakåt.`);
    const h = flytt.find(f => f.varfor === 'hopp');
    if (h) { const [fore] = flytt.filter(f => f.varfor === 'drag').slice(-1); flyttlogg.push(h.till > fore.till ? `Gul ruta: ${steg(h.till - fore.till)} till!` : `Grå ruta: ${steg(fore.till - h.till)} bakåt.`); }
    upptagen = true; rita();
    for (const f of flytt) { await ga(f.vem, f.till, nr, f.varfor === 'hopp'); await paus(LUGN.matches ? 0 : 200); if (nr !== partinr) return; }
    upptagen = false; rita(); fokus('[data-gor="vidare"]');
  }
  /* Tärningen kastas ut stort över spelplanen, studsar, tvekar på kanten mellan två sidor och landar.
     Sedan flyger den till sin plats i rutan där man räknar. Ett tryck hoppar över resten. */
  async function kastaStort(nr) {
    const plan = $('bana').getBoundingClientRect(), knapp = document.querySelector('[data-gor="kasta"]').getBoundingClientRect(), l = Spel.variabler(parti.niva);
    const S = Math.min(150, plan.height * .3), lager = document.createElement('div'), rorelser = [];
    lager.className = 'kast'; lager.setAttribute('aria-hidden', 'true'); lager.style.setProperty('--s', S + 'px');
    lager.innerHTML = l.map(v => `<div class="flyg"><span class="slagskugga"></span><div class="studs">${kub(parti.kast[v])}</div><span class="visar"><i>${v}</i> = ${U.siffra(parti.kast[v])}</span></div>`).join('');
    document.body.append(lager);
    let klar, hoppa = false; const avbrott = new Promise(k => { klar = k; });
    const stopp = e => { if (e.type === 'keydown' && ![' ', 'Enter', 'Escape'].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); hoppa = true; klar(); };
    lager.addEventListener('pointerdown', stopp); addEventListener('keydown', stopp, true);
    const spela = (el, bilder, val) => { const r = el.animate(bilder, { fill: 'both', ...val }); rorelser.push(r); return r.finished.catch(() => {}); };
    const vanta = ms => Promise.race([paus(ms), avbrott]);
    const TID = 2100, mitt = plan.top + plan.height * .56;
    lager.querySelectorAll('.flyg').forEach((f, i) => {
      const x = plan.left + plan.width / 2 + (i - (l.length - 1) / 2) * S * 2, delay = i * 260, h = plan.height;
      const x0 = knapp.left + knapp.width / 2, bort = x - S * (.9 + Math.random() * .5), sida = Math.random() < .5 ? 1 : -1, hojd = Math.random() < .5;
      f.style.top = mitt + 'px';
      // Banan i sidled: ut förbi mitten och tillbaka
      spela(f, [{ transform: `translateX(${x0}px)`, easing: 'cubic-bezier(.3,.6,.6,1)' }, { transform: `translateX(${bort}px)`, offset: .46, easing: 'ease-in-out' }, { transform: `translateX(${x}px)`, offset: .68 }, { transform: `translateX(${x}px)` }], { duration: TID, delay });
      // Studsarna blir lägre och lägre
      const upp = 'cubic-bezier(.2,.6,.45,1)', ned = 'cubic-bezier(.55,0,.8,.4)', y = (o, v, sk, e) => ({ offset: o, transform: `translateY(${v}px) scale(${sk})`, easing: e });
      spela(f.querySelector('.studs'), [y(0, 0, '.4,.4', upp), y(.15, -h * .42, '1,1', ned), y(.3, 0, '1.12,.86', upp), y(.41, -h * .28, '1,1', ned), y(.52, 0, '1.07,.92', upp), y(.59, -h * .1, '1,1', ned), y(.66, 0, '1.03,.97', 'linear'), y(1, 0, '1,1', 'linear')], { duration: TID, delay });
      spela(f.querySelector('.slagskugga'), [.3, .45, 1, .6, 1, .8, 1, 1].map((v, k) => ({ offset: [0, .15, .3, .41, .52, .59, .66, 1][k], opacity: v * .55, transform: `translate(-50%, -50%) scale(${1.6 - v * .6})` })), { duration: TID, delay });
      // Snurren slutar nästan på en grannsida. Där tvekar tärningen innan den tippar över till rätt sida.
      const v = (rx, ry, rz) => `rotateX(${-14 + rx}deg) rotateY(${18 + ry}deg) rotateZ(${rz}deg)`, tx = hojd ? 52 * sida : 0, ty = hojd ? 0 : 52 * sida;
      spela(f.querySelector('.kub'), [{ transform: v(1080 + tx, 900 * sida + ty, 200), easing: 'cubic-bezier(.2,.5,.5,1)' }, { offset: .66, transform: v(tx * 1.12, ty * 1.12, 0), easing: 'ease-in-out' }, { offset: .76, transform: v(tx * .74, ty * .74, 0), easing: 'ease-in-out' }, { offset: .85, transform: v(tx * .98, ty * .98, 0), easing: 'cubic-bezier(.7,0,1,.6)' }, { offset: .95, transform: v(-tx * .1, -ty * .1, 0) }, { transform: v(0, 0, 0) }], { duration: TID, delay });
      vanta(delay + TID * .94).then(() => { if (hoppa || !lager.isConnected) return; f.classList.add('landat');
        f.insertAdjacentHTML('beforeend', Array.from({ length: 16 }, (_, k) => { const w = k / 16 * Math.PI * 2, r = S * (.95 + Math.random() * .6); return `<b class="gnista" style="--x:${f1(Math.cos(w) * r)}px;--y:${f1(Math.sin(w) * r * .7)}px;--n:${k % 3}"></b>`; }).join(''));
        $('bana').animate([{ transform: 'none' }, { transform: 'translate(3px,4px)' }, { transform: 'translate(-3px,-2px)' }, { transform: 'none' }], { duration: 220 }); });
    });
    await vanta(TID + (l.length - 1) * 260 + 550);
    if (!hoppa && nr === partinr) {
      lager.classList.add('bort');
      lager.querySelectorAll('.flyg').forEach((f, i) => { const m = document.querySelectorAll('#panel .kub')[i].getBoundingClientRect(), n = f.querySelector('.studs').getBoundingClientRect();
        spela(f.querySelector('.studs'), [{ transform: 'none' }, { transform: `translate(${m.left + m.width / 2 - n.left - n.width / 2}px,${m.top + m.height / 2 - n.top - n.height / 2}px) scale(${54 / S})` }], { duration: 380, easing: 'cubic-bezier(.5,0,.3,1)' }); });
      await vanta(380);
    }
    rorelser.forEach(r => r.cancel()); removeEventListener('keydown', stopp, true); lager.remove();
  }
  async function kasta() {
    const nr = partinr; Spel.kasta(parti); inmatat = '';
    if (!LUGN.matches) {
      upptagen = true; document.querySelector('[data-gor="kasta"]').disabled = true; document.querySelector('.tarningar').classList.add('ute');
      await kastaStort(nr); if (nr !== partinr) return; upptagen = false;
    }
    rita(); fokus('[data-kort="0"]');
  }
  function siffra(k) {
    if (parti.fas !== 'val' || parti.vald === null) return;
    if (k === '⌫') inmatat = inmatat.slice(0, -1);
    else if (k === '−') inmatat = inmatat.startsWith('−') ? inmatat.slice(1) : '−' + inmatat;     // tecknet går att byta när som helst
    else if (inmatat.replace('−', '').length < 3) inmatat += k;
    const s = document.querySelector('.svaret'); s.textContent = inmatat || '?';
    document.querySelector('[data-gor="svara"]').disabled = !/\d/.test(inmatat);
  }
  function gor(vad) {
    if (upptagen) return;
    if (vad === 'kasta') kasta();
    else if (vad === 'svara' && /\d/.test(inmatat)) { Spel.svara(parti, Number(inmatat.replace('−', '-')) + 0 || 0); rita(); }
    else if (vad === 'godkann' || vad === 'syna') avgor(vad === 'syna');
    else if (vad === 'vidare') { nyaKort.add(parti.vald); Spel.vidare(parti); inmatat = ''; if (parti.fas === 'slut') slut(); else { rita(); fokus('[data-gor="kasta"]'); } }
  }
  $('panel').onclick = e => {
    const s = e.target.closest('[data-siffra]'), g = e.target.closest('[data-gor]');
    if (s) siffra(s.dataset.siffra); else if (g) gor(g.dataset.gor);
  };
  $('korten').onclick = e => {
    const k = e.target.closest('[data-kort]'); if (!k || parti.fas !== 'val' || upptagen) return;
    parti.vald = Number(k.dataset.kort); inmatat = ''; rita(); fokus(`[data-kort="${parti.vald}"]`);
  };
  /* Tangentbordet: siffror, minus, radera och Enter för att svara */
  addEventListener('keydown', e => {
    if ($('spel').hidden || upptagen || !parti || parti.fas !== 'val' || parti.vald === null || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) siffra(e.key); else if (e.key === '-' || e.key === '−') siffra('−'); else if (e.key === 'Backspace') siffra('⌫');
    else if (e.key === 'Enter' && inmatat && !e.target.closest('[data-siffra], #avsluta, .pt-banner')) gor('svara'); else return;
    e.preventDefault();
  });

  /* ---------- Resultatet ---------- */
  function slut() {
    const v = parti.vinnare, fel = parti.drag.filter(d => !d.stammer);
    const rader = [0, 1].map(i => { const mina = parti.drag.filter(d => d.vem === i), synade = parti.drag.filter(d => d.vem !== i && d.synad && !d.stammer).length;
      return `<li>${vem(i)}: ${mina.filter(d => d.stammer).length} rätt av ${mina.length}${synade ? `, hittade ${synade} fel` : ''}</li>`; }).join('');
    $('slut').innerHTML = `<div class="pall">${(v === 'lika' ? [0, 1] : [v]).map(i => `<span class="pjas">${pjas(i)}</span>`).join('')}</div><h2>${v === 'lika' ? 'Oavgjort! Båda är i mål.' : `${vem(v)} vinner!`}</h2><ul class="resultat">${rader}</ul>
      ${fel.length ? `<h3>Titta på de här en gång till</h3><p>Förklara för varandra vad som hände i räkningen.</p><div class="felen">${fel.slice(0, 6).map(d => `<div><p>${vem(d.vem)} svarade ${U.siffra(d.svar)}</p>${losning(d)}</div>`).join('')}</div>` : '<p>Inga fel i hela loppet. Prova en svårare nivå!</p>'}
      <div class="pt-knapprad"><button class="pt-knapp" type="button" id="revansch">Spela igen</button><button class="pt-knapp pt-knapp--sekundar" type="button" id="byt">Byt nivå</button></div>`;
    visa('slut'); scrollTo(0, 0); konfetti();
    $('revansch').onclick = () => starta(1 - parti.borjar);              // den andra får börja
    $('byt').onclick = tillStart;
    $('revansch').focus({ preventScroll: true });
  }
  function konfetti() {
    if (LUGN.matches) return;
    const f = document.createElement('div'); f.className = 'konfetti'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = Array.from({ length: 90 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:var(--${['teal', 'gul', 'rosa', 'bla', 'lila'][i % 5]});animation-delay:${(Math.random() * 1.2).toFixed(2)}s;--v:${Math.random() * 720 - 360 | 0}deg;--x:${Math.random() * 160 - 80 | 0}px"></i>`).join('');
    document.body.append(f); setTimeout(() => f.remove(), 5000);
  }
  function tillStart() { partinr++; upptagen = false; parti = null; visa('start'); ritaStart(); }
  let saker = null;
  $('avsluta').onclick = () => {                                         // två tryck, så att ett parti inte försvinner av misstag
    if (saker) { clearTimeout(saker); saker = null; $('avsluta').textContent = 'Avsluta partiet'; return tillStart(); }
    $('avsluta').textContent = 'Tryck igen för att avsluta'; saker = setTimeout(() => { saker = null; $('avsluta').textContent = 'Avsluta partiet'; }, 3000);
  };
  $('starta').onclick = () => starta();

  /* Utskriften följer vald värld och nivå. Den görs alltid i ljust tema. */
  $('skrivut').onclick = () => {
    const rot = document.documentElement, tema = rot.dataset.theme;
    Utskrift.bygg($('utskrift'), { niva: NIVAER.find(n => n.id === niva), varld, plan: planen });
    rot.dataset.theme = 'light';
    addEventListener('afterprint', () => { rot.dataset.theme = tema; }, { once: true });
    $('utskrift').querySelectorAll('img')[0].decode().catch(() => {}).then(() => print());
  };

  const franAdress = () => { const v = location.hash.slice(1); if (NIVAER.some(n => n.id === v)) niva = v; };
  addEventListener('hashchange', () => { if (parti) return; franAdress(); ritaStart(); });
  Pixel.titel($('pixeltitel').getContext('2d'), 'ALGEBRALOPPET');
  ritaVarld();
  franAdress(); ritaStart();
})();
