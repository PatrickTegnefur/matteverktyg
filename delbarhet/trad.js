/* Primtalsträdet: eleven delar upp ett tal hur hen vill, 24 i 3 · 8, 4 · 6 eller 2 · 12, tills alla grenar slutar i primtal.
   Öppnas med #trad (välj tal) eller #trad-24. Ett träd är { n, barn: [träd, träd] }, utan barn när det inte är delat. */
const Primtalstrad = (() => {
  const primtal = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const par = n => { const l = []; for (let d = 2; d * d <= n; d++) if (n % d === 0) l.push([d, n / d]); return l; };
  const lov = t => t.barn ? t.barn.flatMap(lov) : [t.n];
  const prod = l => l.join(' · '), start = t => prod(t.barn.map(b => b.n).sort((a, b) => a - b));
  const UPP = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  const potens = l => [...new Set(l)].map(p => { const k = l.filter(x => x === p).length; return p + UPP[k]; }).join(' · ');
  /* Vad som är fel med en faktor. Tomt när den går bra */
  function fel(n, f, g) {
    if (f === 1 || f === n) return `1 · ${n} delar inte upp talet. Välj en faktor som är större än 1 och mindre än ${n}.`;
    if (!f || f > n) return `Välj en faktor som är större än 1 och mindre än ${n}.`;
    if (n % f) return `${f} · ${Math.floor(n / f)} = ${f * Math.floor(n / f)}, och då blir det ${n % f} över. ${n} är inte delbart med ${f}.`;
    if (g !== undefined && f * g !== n) return `${f} · ${g} = ${f * g}, inte ${n}. Vad ska ${f} multipliceras med?`;
    return '';
  }
  const FORSLAG = [12, 18, 24, 30, 36, 40, 48, 60, 72, 84, 100, 120], MAX = 999;

  function vy(rot) {
    const q = s => rot.querySelector(s), plan = q('.plan'), siffror = q('.siffror'), valen = q('.valen');
    let N, trad, vald, falt, plats, visaPar, historia, valjer, skrivet;
    const hittade = new Map();      // tal → { '3 · 8': trädet }
    const nod = v => v.split('').reduce((t, i) => t.barn[+i], trad);      // '' är roten, '10' är första barnet till det andra
    function nasta(t = trad, v = '') { return t.barn ? nasta(t.barn[0], v + '0') ?? nasta(t.barn[1], v + '1') : primtal(t.n) ? undefined : v; }
    const sag = (t, k = '') => { q('.platta').className = 'platta' + (k && ' ar-' + k); q('.sager span').textContent = t; };
    const valj = v => { vald = v; falt = ['', '']; plats = 0; visaPar = false; };

    /* ---------- Trädet ---------- */
    function bild() {
      const niva = (t, v = '') => t.barn ? 1 + Math.max(...t.barn.map((b, i) => niva(b, v + i))) : +(v === vald);
      const DX = 66, DY = niva(trad) > 4 ? 59 : 80; let blad = 0, djup = 0, grenar = '', noder = ''; mal = [];      // höga träd ritas tätare
      const lagg = (k, x, y, n, klass, data, text, namn) => {
        const p = klass.includes('ar-prim'); mal.push({ k, n, x, y: y * DY + 32, rx: klass.includes('ar-tom') ? 10 : R, prim: p }); djup = Math.max(djup, y);
        noder += `<g class="nod ${klass}" data-k="${k}" ${data} role="button" tabindex="0" aria-label="${namn}"><rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}"/>${p ? '<path class="fyllning"/>' : ''}<text y="7">${text}</text></g>`; return x;
      };
      const rita = (t, v, y) => {
        const oppen = v === vald, barn = t.barn || (oppen ? [0, 1] : null); let x;
        if (barn) {
          const xs = barn.map((b, i) => t.barn ? rita(b, v + i, y + 1) : tom(i, v + i, y + 1)); x = (xs[0] + xs[1]) / 2;
          grenar += [0, 1].map(i => `<path class="gren${t.barn ? '' : ' ar-ny'}" data-fran="${v}" data-till="${v + i}"/>`).join('');
        } else x = DX * blad++ + 32;
        const p = primtal(t.n), namn = p ? `${t.n}, primtal` : t.barn ? `${t.n}, delat i ${prod(t.barn.map(b => b.n))}. Dela på ett annat sätt` : `Dela upp ${t.n}`;
        return lagg(v, x, y, t.n, `${p ? 'ar-prim' : t.barn ? 'ar-delad' : 'ar-kvar'}${oppen ? ' ar-vald' : ''}`, `data-v="${v}"`, t.n, namn);
      };
      const tom = (i, k, y) => lagg(k, DX * blad++ + 32, y, 0, `ar-tom${plats === i ? ' ar-aktiv' : ''}`, `data-falt="${i}"`, falt[i] || '?', `${i ? 'Andra' : 'Första'} faktorn: ${falt[i] || 'tom'}`);
      rita(trad, '', 0); const b = DX * blad - 2, h = djup * DY + 64;
      return `<svg class="tradet" viewBox="0 0 ${b} ${h}" style="max-width:${Math.round(b * 1.7)}px" role="group" aria-label="Primtalsträd för ${N}">${grenar}${noder}</svg>`;
    }

    /* ---------- Rörelsen: nya tal växer ut ur talet ovanför och drar med sig grenen, rutan blir en cirkel och primtalen fylls nedifrån.
       lage minns var varje tal är just nu, så att trädet kan ritas om mitt i en rörelse. Nyckeln är vägen från roten, som i nod(). ---------- */
    const R = 26, VAX = 450, FYLL = 650, STUDS = 320, stilla = matchMedia('(prefers-reduced-motion: reduce)');
    let mal = [], lage = new Map(), bildruta = 0;
    const svg = () => q('.tradet'), del = (t, t0, d) => Math.min(1, Math.max(0, (t - t0) / d)), studs = p => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
    /* En cirkel fylld till andelen p, med en våg som lägger sig */
    function fyllning(p, t) {
      const r = R - 1;      // kanten ligger utanpå
      if (p <= 0) return ''; if (p >= 1) return `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
      const y = r - 2 * r * p, b = Math.sqrt(r * r - y * y), v = Math.sin(t / 70) * b * .3 * (1 - p);
      return `M${-b} ${y}Q${-b / 2} ${y - v} 0 ${y}T${b} ${y}A${r} ${r} 0 ${y < 0 ? 1 : 0} 1 ${-b} ${y}z`;
    }
    function flytta(fore, klar) {
      const nu = performance.now(), nytt = new Map(), m = svg().getScreenCTM();
      const om = l => fore && m ? { x: (l.nx * fore.a + fore.e - m.e) / m.a, y: (l.ny * fore.d + fore.f - m.f) / m.d, s: l.ns * fore.a / m.a } : { x: l.nx, y: l.ny, s: l.ns };
      const samma = fore && m && ['a', 'e', 'f'].every(i => Math.abs(fore[i] - m[i]) < .01);
      for (const n of [...mal].sort((a, b) => a.k.length - b.k.length)) {
        const g = lage.get(n.k), upp = lage.get(n.k.slice(0, -1)); let l;
        if (g && samma && g.x === n.x && g.y === n.y && g.rx === n.rx) l = { ...g, ...n };
        else { const f = g ? om(g) : n.k && upp ? om(upp) : { x: n.x, y: n.y, s: 0 }; l = { ...n, fx: f.x, fy: f.y, fs: g || !n.k ? f.s : f.s * .3, frx: g ? g.nrx : R, t0: nu }; }
        l.fyll = !n.prim ? undefined : g?.fyll !== undefined && g.n === n.n ? g.fyll : nu + VAX * .6 + (n.k.endsWith('1') ? 150 : 0); l.studs = g?.studs; nytt.set(n.k, l);
      }
      // När trädet är klart studsar primtalen i tur och ordning
      if (klar) { const p = [...nytt.values()].filter(l => l.prim).sort((a, b) => a.x - b.x), slut = Math.max(...p.map(l => l.fyll)) + FYLL; if (slut > nu) p.forEach((l, i) => { l.studs = slut + i * 90; }); }
      lage = nytt; cancelAnimationFrame(bildruta);
      const S = svg(), noder = [...S.querySelectorAll('.nod')].map(e => [lage.get(e.dataset.k), e, e.querySelector('rect'), e.querySelector('.fyllning')]), grenar = [...S.querySelectorAll('.gren')].map(e => [e, lage.get(e.dataset.fran), lage.get(e.dataset.till)]);
      const steg = t => {
        let kvar = false;
        for (const [l, e, ruta, f] of noder) {
          const p = del(t, l.t0, VAX), s = studs(p), h = del(t, l.studs ?? -1e9, STUDS); if (p < 1 || (l.studs && h < 1)) kvar = true;
          l.nx = l.fx + (l.x - l.fx) * s; l.ny = l.fy + (l.y - l.fy) * s; l.ns = l.fs + (1 - l.fs) * s; l.nrx = Math.min(R, l.frx + (l.rx - l.frx) * p);
          e.setAttribute('transform', `translate(${l.nx} ${l.ny}) scale(${Math.max(0, l.ns) * (1 + .16 * Math.sin(Math.PI * h))})`); ruta.setAttribute('rx', l.nrx);
          if (f) { const fp = del(t, l.fyll, FYLL); if (fp < 1) kvar = true; f.setAttribute('d', fyllning(fp * fp * (3 - 2 * fp), t)); }
        }
        for (const [e, a, b] of grenar) e.setAttribute('d', `M${a.nx} ${a.ny}L${b.nx} ${b.ny}`);
        if (kvar) bildruta = requestAnimationFrame(steg);
      };
      steg(stilla.matches ? Infinity : nu);
    }
    function rita() {
      const f = plan.contains(document.activeElement) && document.activeElement.closest('[data-v], [data-falt]'), klar = !valjer && vald === undefined;
      let fore; const fokus = f && (f.dataset.falt ? `[data-falt="${plats}"]` : `[data-v="${f.dataset.v}"]`);
      q('.trad-valj').hidden = !valjer; q('.trad-plats').hidden = valjer; rot.classList.toggle('ar-fardig', klar);
      if (valjer) q('.trad-eget').textContent = skrivet || '?'; else { fore = svg()?.getScreenCTM(); q('.trad-plats').innerHTML = bild(); }
      siffror.hidden = klar || visaPar; q('[data-sudda]').hidden = q('[data-svara]').hidden = klar || visaPar; valen.hidden = !visaPar;
      q('[data-svara]').textContent = valjer ? 'Börja' : 'Svara';
      q('[data-par]').hidden = q('[data-angra]').hidden = valjer || klar; q('[data-om]').hidden = !klar || par(N).length < 2; q('[data-nytt]').hidden = !klar;
      q('[data-angra]').disabled = !historia?.length; q('[data-par]').textContent = visaPar ? 'Skriv själv' : 'Visa förslag';
      if (visaPar) valen.innerHTML = par(nod(vald).n).map(([a, b]) => `<button type="button" data-a="${a}">${a} · ${b}</button>`).join('');
      q('.trad-satt').hidden = !klar;
      if (klar) q('.trad-satt').innerHTML = Object.keys(hittade.get(N)).map(s => `<button class="pt-pill" type="button" data-satt="${s}" aria-pressed="${s === start(trad)}">${s}</button>`).join('');
      q('.platta h2').textContent = valjer ? 'Välj ett tal' : klar ? 'Klart!' : `Dela upp ${nod(vald).n}`;
      if (!valjer) flytta(fore, klar);
      if (fokus) (plan.querySelector(fokus) || plan.querySelector('.nod'))?.focus({ preventScroll: true });
    }

    /* ---------- Det som händer ---------- */
    const FRAGA = () => { const n = nod(vald).n; return `Vilka två faktorer kan ${n} delas upp i?${par(n).length > 1 ? ' Det finns flera sätt.' : ''}`; };
    function borja(n) { N = n; trad = { n }; historia = []; lage = new Map(); valjer = false; valj(''); sag(FRAGA()); rita(); }
    function valjTal() { valjer = true; skrivet = ''; sag('Välj ett av talen eller skriv ett eget.'); rita(); }
    function dela(a, b) {
      const n = nod(vald).n; historia.push(JSON.stringify(trad)); nod(vald).barn = [{ n: a }, { n: b }]; valj(nasta());
      if (vald === undefined) return klart();
      const p = [...new Set([a, b])].filter(primtal);
      sag(`${n} = ${a} · ${b}. ${p.length ? `${p.join(' och ')} är primtal. ` : ''}Fortsätt med ${nod(vald).n}.`, 'ratt'); rita();
    }
    function klart() {
      const h = hittade.get(N) || {}, s = start(trad), forr = Object.keys(h).filter(x => x !== s), l = lov(trad).sort((a, b) => a - b), alla = par(N).length;
      h[s] = JSON.parse(JSON.stringify(trad)); hittade.set(N, h);
      const kvar = alla - Object.keys(h).length, pot = potens(l);
      sag(`${N} = ${prod(l)}${pot !== prod(l) ? ` = ${pot}` : ''}. ${forr.length ? 'Samma primtal igen, fast du började på ett annat sätt. ' : ''}${kvar ? `Det finns ${kvar} ${forr.length ? 'sätt kvar' : 'andra sätt'} att börja.` : alla > 1 ? 'Du har hittat alla sätt att börja!' : 'Det här talet går bara att börja dela upp på ett sätt.'}`.replace('1 andra sätt', '1 annat sätt'), 'ratt'); rita();
    }
    function svara() {
      if (valjer) {
        const n = +skrivet; if (!skrivet) return;
        if (n < 4 || primtal(n)) { sag(n < 2 ? 'Välj ett tal från 4 till 999.' : `${n} är redan ett primtal, så det går inte att dela upp. Välj ett annat tal.`, 'fel'); skrivet = ''; return rita(); }
        location.hash = 'trad-' + n; return;
      }
      if (vald === undefined || visaPar) return;
      const n = nod(vald).n, i = falt[plats] ? plats : falt.findIndex(Boolean); if (i < 0) return;
      const [a, b] = falt.map(Number), klar = +falt[1 - i];      // klar: den andra faktorn, om den redan är skriven
      const f = klar && !fel(n, klar) ? fel(n, klar, +falt[i]) : fel(n, +falt[i]);
      if (f) { sag(f, 'fel'); falt[i] = ''; plats = i; return rita(); }
      if (!klar) { plats = 1 - i; sag(`${falt[i]} går bra! Vad ska ${falt[i]} multipliceras med för att bli ${n}?`); return rita(); }
      if (a * b !== n) { falt[1 - i] = ''; plats = 1 - i; sag(fel(n, klar), 'fel'); return rita(); }
      dela(a, b);
    }
    function skriv(s) {
      if (valjer) skrivet = (skrivet + s).replace(/^0+/, '').slice(0, 3);
      else if (vald !== undefined && !visaPar) falt[plats] = (falt[plats] + s).replace(/^0+/, '').slice(0, 3); else return;
      rita();
    }
    function sudda() { if (valjer) skrivet = skrivet.slice(0, -1); else if (vald !== undefined && !visaPar) { if (!falt[plats] && plats) plats = 0; falt[plats] = falt[plats].slice(0, -1); } else return; rita(); }
    function tryck(g) {
      if (g.dataset.falt) { plats = +g.dataset.falt; return rita(); }
      const v = g.dataset.v, t = nod(v);
      if (primtal(t.n)) { sag(`${t.n} är ett primtal. Det går bara att dela med 1 och ${t.n}, så grenen är klar.`); return; }
      if (t.barn) { historia.push(JSON.stringify(trad)); delete t.barn; valj(v); sag(`Dela upp ${t.n} på ett annat sätt.`); } else if (v !== vald) { valj(v); sag(FRAGA()); }
      rita();
    }

    q('.trad-forslag').innerHTML = FORSLAG.map(n => `<a class="pt-pill" href="#trad-${n}">${n}</a>`).join('');
    rot.addEventListener('click', e => {
      const k = e.target.closest('.nod, button'); if (!k) return; const d = k.dataset;
      if (k.classList.contains('nod')) tryck(k);
      else if (d.siffra) skriv(d.siffra);
      else if ('sudda' in d) sudda();
      else if ('svara' in d) svara();
      else if (d.a) dela(+d.a, nod(vald).n / d.a);
      else if ('par' in d) { visaPar = !visaPar; falt = ['', '']; plats = 0; rita(); }
      else if ('angra' in d) { trad = JSON.parse(historia.pop()); valj(nasta()); sag(FRAGA()); rita(); }
      else if ('om' in d) { borja(N); sag(`Börja på ett annat sätt än ${Object.keys(hittade.get(N)).join(' och ')}.`); }
      else if ('nytt' in d) location.hash = 'trad';
      else if (d.satt) { trad = JSON.parse(JSON.stringify(hittade.get(N)[d.satt])); historia = []; rita(); q(`[data-satt="${d.satt}"]`).focus({ preventScroll: true }); }
    });
    document.addEventListener('keydown', e => {
      if (rot.hidden || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      const nod = document.activeElement.closest?.('.nod');
      if (/^\d$/.test(e.key)) skriv(e.key);
      else if (e.key === 'Backspace') { e.preventDefault(); sudda(); }
      else if ((e.key === 'Enter' || e.key === ' ') && nod && !falt?.some(Boolean)) { e.preventDefault(); tryck(nod); }
      else if (e.key === 'Enter' && !document.activeElement.closest('button, a, summary')) { e.preventDefault(); svara(); }
    });
    return { visa(extra) { rot.hidden = false; const n = +extra; n >= 4 && n <= MAX && !primtal(n) ? borja(n) : valjTal(); }, dolj() { rot.hidden = true; } };
  }
  return { vy, primtal, par, fel, potens, FORSLAG };
})();
if (typeof module !== 'undefined') module.exports = Primtalstrad;
