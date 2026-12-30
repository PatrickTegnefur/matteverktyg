/* Ritar Algebraloppet. Reglerna finns i spel.js och uttrycken i uttryck.js.
   Adressen väljer nivå, till exempel #negativa. Inget sparas, inte heller namnen. */
(() => {
  const $ = id => document.getElementById(id), LUGN = matchMedia('(prefers-reduced-motion: reduce)');
  const U = Uttryck, { MAL, HOPP, NIVAER } = Spel;
  const ren = s => s.replace(/[&<>"']/g, t => `&#${t.charCodeAt(0)};`);
  const steg = n => `${n} steg`;
  let parti = null, niva = NIVAER[0].id, namn = ['Spelare 1', 'Spelare 2'], inmatat = '', upptagen = false, flyttlogg = [], partinr = 0;

  const PJAS = '<path d="M0-17a8 8 0 0 1 5 14.2C6 3 9 7 12 10v5h-24v-5c3-3 6-7 7-12.8A8 8 0 0 1 0-17z"/>';
  const pjas = i => `<svg viewBox="-16 -20 32 38" width="30" height="36" class="p${i}" aria-hidden="true">${PJAS}<text y="10">${i + 1}</text></svg>`;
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
      'Gula rutor flyttar dig framåt och grå rutor bakåt. Ibland är det högsta värdet alltså inte det bästa.'
    ].map(r => `<li>${r}</li>`).join('');
  }
  $('nivaer').onclick = e => {
    const k = e.target.closest('[data-niva]'); if (!k) return; niva = k.dataset.niva; ritaStart(); document.querySelector(`[data-niva="${niva}"]`).focus();
    try { history.replaceState(null, '', '#' + niva); } catch { /* går inte i en förhandsvisning */ }
  };

  /* ---------- Spelplanen: 50 rutor i en slinga, från START (0) till MÅL (49) ---------- */
  const B = 68, KOL = 10, RAD = 5;
  const ruta = n => { const r = Math.floor(n / KOL), k = n % KOL; return [(r % 2 ? KOL - 1 - k : k) * B, (RAD - 1 - r) * B]; };
  const mitt = (n, i) => { const [x, y] = ruta(n); return [x + (i ? 48 : 20), y + 40]; };
  function byggBana() {
    let s = '';
    for (let n = 0; n <= MAL; n++) {
      const [x, y] = ruta(n), h = HOPP[n], text = n === 0 ? 'START' : n === MAL ? 'MÅL' : n;
      s += `<rect class="ruta${n === MAL || n === 0 ? ' ande' : h > 0 ? ' fram' : h < 0 ? ' bak' : ''}" x="${x + 2}" y="${y + 2}" width="${B - 4}" height="${B - 4}" rx="10"/><text class="rutnr" x="${x + 9}" y="${y + 18}">${text}</text>`;
      if (h) s += `<text class="hopp" x="${x + B - 9}" y="${y + 18}" text-anchor="end">${h > 0 ? '+' : '−'}${Math.abs(h)}</text>`;
      if (n < MAL) { const [a, b] = ruta(n + 1); s += `<circle class="lank" cx="${(x + a + B) / 2}" cy="${(y + b + B) / 2}" r="3"/>`; }
    }
    $('bana').innerHTML = `<svg viewBox="0 0 ${B * KOL} ${B * RAD}" role="img" aria-labelledby="banatext"><title id="banatext">Spelplan med ${MAL} steg till målet</title>${s}${[0, 1].map(i => `<g class="pjasen p${i}" id="pjas${i}">${PJAS}<text y="10">${i + 1}</text></g>`).join('')}</svg>`;
  }
  const stall = (i, n) => { const [x, y] = mitt(n, i); $('pjas' + i).style.transform = `translate(${x}px,${y}px)`; $('pjas' + i).dataset.ruta = n; };
  const paus = ms => new Promise(k => setTimeout(k, ms));
  /* Pjäsen går en ruta i taget. Avslutas partiet under tiden slutar den gå. */
  async function ga(i, till, nr) {
    let n = Number($('pjas' + i).dataset.ruta);
    if (LUGN.matches) return stall(i, till);
    while (n !== till && nr === partinr) { n += Math.sign(till - n); stall(i, n); await paus(170); }
  }

  /* ---------- Spelet ---------- */
  function starta(borjar = 0) {
    partinr++; upptagen = false;
    namn = [0, 1].map(i => $('namn' + i).value.trim() || 'Spelare ' + (i + 1));
    parti = Spel.nytt(niva, borjar); inmatat = ''; flyttlogg = [];
    visa('spel'); byggBana(); [0, 1].forEach(i => stall(i, 0)); rita(); scrollTo(0, 0);
  }
  const visa = id => ['start', 'spel', 'slut'].forEach(x => { $(x).hidden = x !== id; });
  const kastet = () => Object.entries(parti.kast).map(([v, t]) => `<span class="ihop"><i>${v}</i> = ${U.siffra(t)}</span>`).join(' och ');

  function tarningar() {
    const l = Spel.variabler(parti.niva);
    return `<div class="tarningar">${l.map(v => `<div class="tarning${parti.fas === 'kast' ? ' vantar' : ''}"><i>${v}</i><span>${parti.kast ? U.siffra(parti.kast[v]) : '?'}</span></div>`).join('')}</div>`;
  }
  const uppgift = () => `<div class="uttryck">${U.html(parti.kort[parti.vald].n)} = <span class="svaret">${parti.fas === 'val' ? (inmatat || '?') : U.siffra(parti.svar)}</span></div>`;

  function losning(d) {
    const n = d.kort.n;
    let rader = [[U.html(n)]], klar = n;
    if (parti.niva.forenkla) { klar = U.forenkla(n); rader.push([U.html(klar), 'förenklat']); }
    U.losning(klar, d.kast).forEach((r, i) => rader.push([U.html(r), i ? '' : 'sätt in ' + Object.entries(d.kast).map(([v, t]) => `<i>${v}</i> = ${U.siffra(t)}`).join(', ')]));
    return `<div class="losning">${rader.map(([r, k], i) => `<div class="rad"><span>${i ? '= ' : ''}${r}</span>${k ? `<small>${k}</small>` : ''}</div>`).join('')}</div>`;
  }

  const KNAPPAR = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '⌫'];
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
    $('korten').innerHTML = p.kort.map((k, i) => `<button type="button" class="kort" data-kort="${i}" aria-pressed="${p.vald === i}"${p.fas === 'val' ? '' : ' disabled'}>${U.html(k.n)}</button>`).join('');
    ritaStallning();
  }
  function ritaStallning() {
    $('stallning').innerHTML = [0, 1].map(i => `<div class="${parti.tur === i ? 'pa' : ''}"><span class="pjas">${pjas(i)}</span><span>${vem(i)} ${parti.plats[i] >= MAL ? 'i mål' : `${MAL - parti.plats[i]} kvar`}</span></div>`).join('');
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
    for (const f of flytt) { await ga(f.vem, f.till, nr); await paus(LUGN.matches ? 0 : 200); if (nr !== partinr) return; }
    upptagen = false; rita(); fokus('[data-gor="vidare"]');
  }
  async function kasta() {
    const nr = partinr; Spel.kasta(parti); inmatat = '';
    if (!LUGN.matches) {
      upptagen = true;
      for (let k = 0; k < 7; k++) { document.querySelectorAll('.tarning').forEach((t, j) => { t.classList.remove('vantar'); t.lastElementChild.textContent = U.siffra(parti.niva.sidor[Math.floor(Math.random() * parti.niva.sidor.length)]); t.style.transform = `rotate(${(k + j) % 2 ? 8 : -8}deg)`; }); await paus(70); if (nr !== partinr) return; }
      upptagen = false;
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
    else if (vad === 'vidare') { Spel.vidare(parti); inmatat = ''; if (parti.fas === 'slut') slut(); else { rita(); fokus('[data-gor="kasta"]'); } }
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
    $('slut').innerHTML = `<h2>${v === 'lika' ? 'Oavgjort! Båda är i mål.' : `${vem(v)} vinner!`}</h2><ul class="resultat">${rader}</ul>
      ${fel.length ? `<h3>Titta på de här en gång till</h3><p>Förklara för varandra vad som hände i räkningen.</p><div class="felen">${fel.slice(0, 6).map(d => `<div><p>${vem(d.vem)} svarade ${U.siffra(d.svar)}</p>${losning(d)}</div>`).join('')}</div>` : '<p>Inga fel i hela loppet. Prova en svårare nivå!</p>'}
      <div class="pt-knapprad"><button class="pt-knapp" type="button" id="revansch">Spela igen</button><button class="pt-knapp pt-knapp--sekundar" type="button" id="byt">Byt nivå</button></div>`;
    visa('slut'); scrollTo(0, 0);
    $('revansch').onclick = () => starta(1 - parti.borjar);              // den andra får börja
    $('byt').onclick = tillStart;
    $('revansch').focus({ preventScroll: true });
  }
  function tillStart() { partinr++; upptagen = false; parti = null; visa('start'); ritaStart(); }
  let saker = null;
  $('avsluta').onclick = () => {                                         // två tryck, så att ett parti inte försvinner av misstag
    if (saker) { clearTimeout(saker); saker = null; $('avsluta').textContent = 'Avsluta partiet'; return tillStart(); }
    $('avsluta').textContent = 'Tryck igen för att avsluta'; saker = setTimeout(() => { saker = null; $('avsluta').textContent = 'Avsluta partiet'; }, 3000);
  };
  $('starta').onclick = () => starta();

  const franAdress = () => { const v = location.hash.slice(1); if (NIVAER.some(n => n.id === v)) niva = v; };
  addEventListener('hashchange', () => { if (parti) return; franAdress(); ritaStart(); });
  document.querySelectorAll('[data-pjas]').forEach(e => { e.innerHTML = pjas(Number(e.dataset.pjas)); });
  franAdress(); ritaStart();
})();
