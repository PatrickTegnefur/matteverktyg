/* Ritar Hästkapplöpningen. Reglerna finns i lopp.js. Inget sparas, och satsningarna är bara antal, aldrig namn.
   Adressen väljer vy: #lopp, #matris eller #manga. */
(() => {
  const $ = id => document.getElementById(id), LUGN = matchMedia('(prefers-reduced-motion: reduce)');
  const tal = n => n.toLocaleString('sv-SE'), elever = n => `${n} ${n === 1 ? 'elev' : 'elever'}`;
  const { HASTAR, STEG, satt } = Lopp;

  /* ---------- Banan. Rutorna är 48 breda och 42 höga, x0 är startlinjen. ---------- */
  const B = 48, H = 42, X0 = 100, mitt = n => (n - .5) * H;
  const HAST = '<path class="hast" d="M-13 16C-14 3-10-7-2-12L-2-18 4-13C10-11 14-5 17 1 18 4 14 8 11 6L4 4C2 7 5 11 8 16z"/><path class="man" d="M-6-7C-10-2-11 4-10 11"/><circle class="oga" cx="5" cy="-5" r="1.8"/>';
  let lopp = Lopp.nytt(), satsat = Array(13).fill(0), angra = [], uppe = false, jamfor = false, tarn = [3, 4], tid = null, auto = false, vy = 'lopp';

  function byggBana() {
    const rutor = HASTAR.map(n => {
      let r = '';
      for (let s = 0; s < STEG; s++) r += `<rect class="ruta${s === STEG - 1 ? ' malruta' : ''}" x="${X0 + s * B}" y="${(n - 1) * H + 2}" width="${B}" height="${H - 4}"/>`;
      return `<g data-hast="${n}">${r}<rect class="spar" x="${X0}" y="${(n - 1) * H + 7}" width="${STEG * B}" height="${H - 14}"/>
        <g style="transform:translate(22px,${mitt(n)}px)"><text class="nr rak" y="7">${n}</text></g>
        <g class="plats"><g class="rak"><g class="hopp">${HAST}</g></g></g></g>`;
    }).join('');
    $('bana').innerHTML = `<svg viewBox="0 0 660 520" role="img" aria-labelledby="banatext"><title id="banatext">Kapplöpningsbana med 12 hästar och 10 steg</title><g id="plan">${rutor}
      <path class="start" d="M${X0} 0V${12 * H}"/><polyline id="linje"/></g></svg>`;
  }
  function ritaLopp() {
    const { steg, kast, vinnare } = lopp;
    $('bana').classList.toggle('uppe', uppe);
    HASTAR.forEach(n => {
      const g = document.querySelector(`[data-hast="${n}"]`);
      g.classList.toggle('vann', vinnare === n);
      g.querySelector('.plats').style.transform = `translate(${X0 - B / 2 + steg[n] * B}px,${mitt(n)}px)`;
      g.querySelector('.spar').style.transform = `scaleX(${steg[n] / STEG})`;
    });
    // Beräkningen: så många steg som hästen borde ha tagit efter det här antalet kast
    $('linje').setAttribute('points', uppe && jamfor ? HASTAR.map(n => `${X0 + B * Math.min(STEG, kast * satt(n) / 36)},${mitt(n)}`).join(' ') : '');
    $('tarningar').innerHTML = `<div class="tarn">${Bilder.tarning(tarn[0])}</div><div class="tarn tarn2">${Bilder.tarning(tarn[1])}</div>`;
    $('kasta').hidden = !!vinnare; $('korklart').hidden = !!vinnare;
    $('korklart').textContent = auto ? 'Pausa' : 'Kör klart';
    $('nytt').disabled = !kast && !satsat.some(x => x); $('nytt').classList.toggle('bred', !!vinnare); $('nytt').classList.toggle('pt-knapp--sekundar', !vinnare);
    $('res').textContent = uppe ? 'Lägg ned banan' : 'Res upp banan'; $('res').setAttribute('aria-pressed', uppe);
    $('jamfor').hidden = !uppe || !kast; $('jamfor').setAttribute('aria-pressed', jamfor); $('jamfor').textContent = jamfor ? 'Dölj beräkningen' : 'Jämför med beräkningen';
    ritaSatsning(); prata();
  }
  function ritaSatsning() {
    const last = lopp.kast > 0, summa = satsat.reduce((a, b) => a + b, 0);
    $('satsning').hidden = last && !summa;
    $('satsning').innerHTML = `<h3>${last ? 'Satsningar' : 'Satsa på en häst'}</h3><div class="satsa">${HASTAR.map(n =>
      `<button type="button" data-satsa="${n}"${last ? ' disabled' : ''}${lopp.vinnare === n ? ' class="vann"' : ''} aria-label="Häst ${n}, ${elever(satsat[n])}"><b>${n}</b><span>${satsat[n] || ''}</span></button>`).join('')}</div>` +
      (last ? '' : `<p>${summa ? elever(summa) + ' har satsat.' : 'Ett tryck för varje elev som väljer hästen.'}${summa ? ' <button type="button" class="pt-knapp pt-knapp--diskret pt-knapp--liten" id="angra">Ångra</button>' : ''}</p>`);
  }
  const vinsttext = () => { const n = lopp.vinnare, s = satsat[n], alla = satsat.some(x => x);
    return `<b>Häst ${n} vinner efter ${lopp.kast} kast!</b>${alla ? ` ${s ? elever(s) + ' satsade rätt.' : 'Ingen satsade på den.'}` : ''}`; };

  function landa(a, b) {
    tarn = [a, b];
    const n = Lopp.flytta(lopp, a, b);
    if (lopp.vinnare) auto = false;
    ritaLopp(); musik(true);
    if (!LUGN.matches) document.querySelector(`[data-hast="${n}"] .hopp`).animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(0)' }], { duration: 550, easing: 'ease-in-out' });
    $('besked').innerHTML = lopp.vinnare ? vinsttext() : `${a} + ${b} = ${n}. Häst ${n} går ett steg.`;
  }
  /* Wilhelm Tell spelas under loppet, fortare när en häst har ett steg kvar, och slutackorden när någon vinner */
  function musik(nyss) {
    if (vy !== 'lopp') return Ljud.spela(null);
    if (lopp.vinnare) return nyss ? Ljud.malgang() : Ljud.spela(null);
    Ljud.fart(Math.max(...lopp.steg) === STEG - 1 ? 1.2 : 1);           // en häst har ett steg kvar: samma musik, men fortare
    Ljud.spela('galopp');
  }
  let vantar = null;                       // kastet som rullar just nu
  function stoppa() { clearTimeout(tid); tid = null; if (vantar) { const v = vantar; vantar = null; landa(...v); } }
  function kasta() {
    stoppa(); if (lopp.vinnare) return;
    vantar = [Lopp.tarning(), Lopp.tarning()];
    if (LUGN.matches) return stoppa();
    let k = 0;
    const rulla = () => { if (k++ > 5) return stoppa();
      document.querySelectorAll('.tarn').forEach((t, i) => { t.innerHTML = Bilder.tarning(Lopp.tarning()); t.firstChild.style.transform = `rotate(${(k + i) % 2 ? 9 : -9}deg)`; });
      tid = setTimeout(rulla, 70); };
    rulla();
  }
  function autokast() {
    if (!auto || lopp.vinnare) return;
    landa(Lopp.tarning(), Lopp.tarning());
    if (auto) tid = setTimeout(autokast, LUGN.matches ? 150 : 650);
  }
  $('kasta').onclick = () => { auto = false; kasta(); $('korklart').textContent = 'Kör klart'; };
  $('korklart').onclick = () => { const pa = !auto; auto = false; stoppa(); if (lopp.vinnare) return; auto = pa; if (auto) autokast(); else ritaLopp(); };
  $('nytt').onclick = () => { auto = false; clearTimeout(tid); vantar = null; lopp = Lopp.nytt(); satsat.fill(0); angra = []; uppe = false; jamfor = false; ritaLopp(); musik(); $('besked').textContent = ''; };
  $('res').onclick = () => { uppe = !uppe; ritaLopp(); };
  $('jamfor').onclick = () => { jamfor = !jamfor; ritaLopp(); };
  $('satsning').onclick = e => {
    const k = e.target.closest('button'); if (!k || lopp.kast) return;
    if (k.id === 'angra') satsat[angra.pop()]--; else { const n = Number(k.dataset.satsa); satsat[n]++; angra.push(n); }
    ritaLopp();
    (k.id === 'angra' ? $('angra') : document.querySelector(`[data-satsa="${k.dataset.satsa}"]`))?.focus();
  };

  /* ---------- Matrisen ---------- */
  const oppna = new Set();
  let vald = null;
  const SEX = [1, 2, 3, 4, 5, 6];
  function ritaMatris() {
    const alla = oppna.size === 36;
    $('matris').innerHTML = `<table class="matris"><caption class="pt-dold">Summan av två tärningar</caption><tr><td></td>${SEX.map(b => `<th scope="col" class="tarn tarn2">${Bilder.tarning(b)}</th>`).join('')}</tr>${SEX.map(a =>
      `<tr><th scope="row" class="tarn">${Bilder.tarning(a)}</th>${SEX.map(b => { const id = a * 10 + b, syns = oppna.has(id);
        return `<td><button type="button" data-ruta="${id}" class="${syns && a + b === vald ? 'traff' : ''}" aria-label="${a} och ${b}${syns ? `, summan ${a + b}` : ', visa summan'}">${syns ? a + b : ''}</button></td>`; }).join('')}</tr>`).join('')}</table>`;
    const antal = n => [...oppna].filter(id => Math.floor(id / 10) + id % 10 === n).length;
    $('satt').innerHTML = HASTAR.map(n => `<button type="button" data-vald="${n}" aria-pressed="${n === vald}" aria-label="Häst ${n}, ${antal(n)} rutor"><span class="hog">${'<i></i>'.repeat(antal(n))}</span><b>${n}</b></button>`).join('');
    const g = vald && satt(vald), d = g && Brak.sgd(g, 36);
    $('svaret').innerHTML = !vald ? '' : !alla ? `<p>Häst ${vald} har ${antal(vald)} ${antal(vald) === 1 ? 'ruta' : 'rutor'} hittills. Fyll i hela matrisen för att räkna ut sannolikheten.</p>`
      : !g ? '<p><b>Häst 1</b> kan aldrig gå. Den minsta summan är 1 + 1 = 2.</p>'
      : `<p><b>Häst ${vald}:</b> P = ${Brak.html(g, 36)}${d > 1 ? ` = ${Brak.html(g / d, 36 / d)}` : ''} ${Brak.varde(g, 36)}</p>`;
    $('fyll').disabled = alla; $('tom').disabled = !oppna.size;
  }
  $('matris').onclick = e => { const k = e.target.closest('[data-ruta]'); if (!k) return; const id = Number(k.dataset.ruta); oppna.has(id) ? oppna.delete(id) : oppna.add(id); ritaMatris(); document.querySelector(`[data-ruta="${id}"]`).focus(); };
  $('satt').onclick = e => { const k = e.target.closest('[data-vald]'); if (!k) return; const n = Number(k.dataset.vald); vald = vald === n ? null : n; ritaMatris(); document.querySelector(`[data-vald="${n}"]`).focus(); };
  $('fyll').onclick = () => { SEX.forEach(a => SEX.forEach(b => oppna.add(a * 10 + b))); ritaMatris(); };
  $('tom').onclick = () => { oppna.clear(); vald = null; ritaMatris(); };

  /* ---------- Många lopp ---------- */
  let segrar = Array(13).fill(0), antalLopp = 0;
  function ritaManga(senast) {
    const max = Math.max(1, ...segrar);
    $('segrar').innerHTML = HASTAR.map(n => `<div><span class="varde">${antalLopp ? tal(segrar[n]) : ''}</span><span class="stapel${antalLopp && segrar[n] === max ? ' mest' : ''}" style="height:${segrar[n] / max * 268}px"></span><b>${n}</b></div>`).join('');
    const topp = HASTAR.filter(n => segrar[n] === max);
    $('mangatext').innerHTML = !antalLopp ? 'Varje lopp är 10 steg långt, precis som på banan.' : senast && antalLopp === 1 ? `Häst ${senast} vann.`
      : `Efter ${tal(antalLopp)} lopp har ${topp.length > 1 ? 'flera hästar vunnit lika många gånger' : `häst ${topp[0]} vunnit flest: ${Brak.html(tal(max), tal(antalLopp))} ${Brak.varde(max, antalLopp)}`}.`;
    $('noll').disabled = !antalLopp;
  }
  document.querySelectorAll('[data-lopp]').forEach(k => { k.onclick = () => { let v; for (let i = 0; i < Number(k.dataset.lopp); i++) { v = Lopp.helt().vinnare; segrar[v]++; antalLopp++; } ritaManga(v); }; });
  $('noll').onclick = () => { segrar.fill(0); antalLopp = 0; ritaManga(); };

  /* ---------- Vyerna ---------- */
  /* Före målgång avslöjar texten ingenting, så att första omgången kan spelas utan att prata om sannolikhet */
  function prata() {
    $('prata').textContent = vy === 'matris' ? 'Varför har 3 + 4 och 4 + 3 varsin ruta, trots att summan är densamma?'
      : vy === 'manga' ? 'Summan 7 kommer i ett kast av sex. Varför vinner häst 7 oftare än så?'
      : uppe && lopp.kast ? 'Vilken form har banan fått? Varför hamnar vissa hästar längre fram än andra?'
      : lopp.vinnare ? 'Skulle du satsa på samma häst en gång till? Varför eller varför inte?'
      : 'Kasta två tärningar och lägg ihop dem. Hästen med det numret går ett steg. Först till 10 steg vinner.';
    document.querySelector('.prata .pt-ruta__rubrik').textContent = vy === 'lopp' && !lopp.vinnare && !(uppe && lopp.kast) ? 'Så går det till' : 'Prata om det';
  }
  function visaVy(v) {
    vy = v;
    if (vy !== 'lopp' && (auto || vantar)) { auto = false; stoppa(); ritaLopp(); }
    ['lopp', 'matris', 'manga'].forEach(x => { $('vy-' + x).hidden = x !== vy; });
    document.querySelectorAll('[data-vy]').forEach(k => k.setAttribute('aria-pressed', k.dataset.vy === vy));
    prata(); musik();
  }
  const franAdress = () => { const v = location.hash.slice(1); return ['lopp', 'matris', 'manga'].includes(v) ? v : 'lopp'; };
  document.querySelector('.vyval').onclick = e => { const k = e.target.closest('[data-vy]'); if (!k) return; visaVy(k.dataset.vy); try { history.replaceState(null, '', '#' + vy); } catch { /* går inte i en förhandsvisning */ } };
  addEventListener('hashchange', () => visaVy(franAdress()));

  Ljud.knapp(document.querySelector('.musik'));
  byggBana(); ritaLopp(); ritaMatris(); ritaManga(); visaVy(franAdress());
})();
