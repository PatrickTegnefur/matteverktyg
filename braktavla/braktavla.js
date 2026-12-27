/* Bråktavlan: tryck på en bit för att markera bråket från vänster kant.
   Lika stora bråk får samma färg och delar etikett på tallinjen. */
(() => {
  const $ = id => document.getElementById(id);
  const NAMN = ['', 'En hel', 'Halvor', 'Tredjedelar', 'Fjärdedelar', 'Femtedelar', 'Sjättedelar', 'Sjundedelar', 'Åttondelar', 'Niondelar', 'Tiondelar', 'Elftedelar', 'Tolftedelar'];
  const ALLA = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const URVAL = [['Alla', ALLA], ['2, 4, 8', [1, 2, 4, 8]], ['3, 6, 9, 12', [1, 3, 6, 9, 12]], ['2, 5, 10', [1, 2, 5, 10]]];
  const FARGER = ['teal', 'gul', 'rosa', 'bla', 'orange', 'lila', 'gra', 'teal-ljus', 'gul-ljus', 'rosa-ljus', 'bla-ljus', 'lila-ljus'];   // en egen färg till varje värde, högst tolv samtidigt
  const stilla = matchMedia('(prefers-reduced-motion: reduce)');

  let ordning = [...ALLA];              // raderna uppifrån och ner
  let synliga = new Set(ALLA);
  let valda = new Map();                // nämnare -> täljare, högst ett bråk per rad
  let senast = null;                    // nämnaren i det senast markerade bråket
  let likaPa = false, talPa = false;
  let oppna = new Set();                // etiketter som har öppnats en och en
  const farg = new Map();               // värde -> plats i FARGER

  const nyckel = (t, n) => { const d = Brak.sgd(t, n); return t / d + '/' + n / d; };

  /* ---------- Det som är markerat just nu ---------- */
  function markerat() {
    const m = new Map();
    if (!likaPa) valda.forEach((t, n) => { if (synliga.has(n)) m.set(n, t); });
    else if (senast && valda.has(senast)) {
      const t = valda.get(senast);
      synliga.forEach(n => { if (t * n % senast === 0) m.set(n, t * n / senast); });
    }
    return m;
  }
  function grupper(m) {                 // bråk med samma värde hör ihop
    const g = new Map();
    [...m].sort((a, b) => a[0] - b[0]).forEach(([n, t]) => { const k = nyckel(t, n); g.has(k) ? g.get(k).brak.push([t, n]) : g.set(k, { k, varde: t / n, brak: [[t, n]] }); });
    [...farg.keys()].forEach(k => { if (!g.has(k)) farg.delete(k); });
    g.forEach((_, k) => {
      if (farg.has(k)) return;
      const tagna = [...farg.values()]; let i = 0;
      while (tagna.includes(i)) i++;
      farg.set(k, i);
    });
    return [...g.values()].sort((a, b) => a.varde - b.varde);
  }

  /* ---------- Raderna ---------- */
  function byggRad(n) {
    const rad = document.createElement('div'); rad.className = 'rad'; rad.dataset.n = n;
    rad.innerHTML = `<button class="namn" type="button" aria-label="${NAMN[n]}. Flytta raden med piltangenterna."><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M3 4h.01M9 4h.01M3 10h.01M9 10h.01M3 16h.01M9 16h.01"/></svg><span>${NAMN[n]}</span></button><div class="bitar">` +
      ALLA.slice(0, n).map(t => `<button class="bit" type="button" data-t="${t}" aria-label="${t} av ${n}"><span class="tal">${Brak.html(1, n)}</span></button>`).join('') + '</div>';
    rad.querySelector('.bitar').onclick = e => { const b = e.target.closest('.bit'); if (b) tryck(+b.dataset.t, n); };
    dragbar(rad, rad.querySelector('.namn'));
    return rad;
  }
  const radElement = {}; ALLA.forEach(n => { radElement[n] = byggRad(n); });
  const iVagg = () => ordning.filter(n => synliga.has(n));

  function tryck(t, n) {
    const m = markerat();
    if (m.get(n) === t && (!likaPa || n === senast)) valda.delete(n);
    else { if (likaPa) valda.clear(); valda.set(n, t); senast = n; }
    rita();
  }

  /* ---------- Flytta rader: dra i namnet, eller piltangenterna ---------- */
  function glid(rad, andra) {           // raden glider från sin gamla plats till den nya
    const fore = rad.offsetTop; andra(); const d = fore - rad.offsetTop;
    if (d && !stilla.matches) rad.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
  }
  const lasOrdning = () => { const nu = [...$('vagg').children].map(r => +r.dataset.n); ordning = [...nu, ...ordning.filter(n => !nu.includes(n))]; };
  function dragbar(rad, namn) {
    let start = null;
    namn.onpointerdown = e => { if (e.button) return; start = e.clientY; namn.setPointerCapture(e.pointerId); rad.classList.add('dras'); };
    namn.onpointermove = e => {
      if (start === null) return;
      // Grannen flyttas, inte raden som dras. Då behåller fingret greppet.
      for (;;) {
        const d = e.clientY - start, over = rad.previousElementSibling, under = rad.nextElementSibling;
        const granne = d < 0 ? over : under; if (!granne || Math.abs(d) < Math.abs(granne.offsetTop - rad.offsetTop) / 2) break;
        const fore = rad.offsetTop;
        glid(granne, () => d < 0 ? rad.after(granne) : rad.before(granne));
        start += rad.offsetTop - fore;
      }
      rad.style.transform = `translateY(${e.clientY - start}px)`;
    };
    namn.onpointerup = namn.onpointercancel = () => { if (start === null) return; start = null; rad.style.transform = ''; rad.classList.remove('dras'); lasOrdning(); };
    namn.onkeydown = e => {
      const upp = e.key === 'ArrowUp'; if (!upp && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const granne = upp ? rad.previousElementSibling : rad.nextElementSibling; if (!granne) return;
      glid(granne, () => upp ? rad.after(granne) : rad.before(granne)); lasOrdning();
    };
  }

  /* ---------- Rita ---------- */
  function rita() {
    const m = markerat(), g = grupper(m), rader = iVagg();
    if ([...$('vagg').children].map(r => r.dataset.n).join() !== rader.join()) $('vagg').replaceChildren(...rader.map(n => radElement[n]));
    rader.forEach(n => {
      const t = m.get(n) || 0, f = t ? FARGER[farg.get(nyckel(t, n))] : '';
      radElement[n].querySelectorAll('.bit').forEach((b, i) => {
        const pa = i < t; b.classList.toggle('vald', pa); b.style.background = pa ? `var(--${f})` : '';
        b.setAttribute('aria-pressed', pa);
      });
    });
    $('etiketter').innerHTML = g.map(({ k, brak: [[t, n]], brak }) => {
      const syns = talPa || oppna.has(k);
      return `<button class="etikett" type="button" data-k="${k}" style="--f: var(--${FARGER[farg.get(k)]})" aria-label="${brak.map(b => b.join(' av ')).join(' är lika med ')}${syns ? ' ' + Brak.varde(t, n) : '. Visa som decimaltal och procent'}"><span class="likhet">${brak.map(b => Brak.html(...b)).join('<i>=</i>')}</span><span class="varde">${syns ? Brak.varde(t, n) : '?'}</span></button>`;
    }).join('');
    $('tallinje').classList.toggle('utantal', !talPa);
    $('lika').setAttribute('aria-pressed', likaPa); $('tal').setAttribute('aria-pressed', talPa);
    $('noll').disabled = !valda.size;
    $('radval').querySelectorAll('[data-n]').forEach(k => k.setAttribute('aria-pressed', synliga.has(+k.dataset.n)));
    $('urval').querySelectorAll('button').forEach((k, i) => k.setAttribute('aria-pressed', URVAL[i][1].join() === [...synliga].sort((a, b) => a - b).join()));
    $('upplast').textContent = g.map(x => x.brak.map(b => b.join(' av ')).join(' är lika med ')).join('. ');
    matt(g);
  }

  /* Allt som beror på skärmens storlek: siffrornas storlek, etiketternas plats och strecken */
  function matt(g = grupper(markerat())) {
    iVagg().forEach(n => {
      const bitar = radElement[n].querySelector('.bitar'), b = bitar.clientWidth / n;
      bitar.style.fontSize = Math.max(9, Math.min(bitar.clientHeight * .4, b * .5, 34)) + 'px';
    });
    const yta = $('yta'), y0 = yta.getBoundingClientRect(), linje = $('tallinje').getBoundingClientRect();
    const x = v => linje.left - y0.left + v * linje.width, axel = linje.top - y0.top, botten = $('vagg').getBoundingClientRect().bottom - y0.top;
    const el = [...$('etiketter').children], lada = $('etiketter');
    // Många etiketter på en smal skärm: först göms talen, sedan krymper etiketterna
    lada.classList.remove('tat'); lada.style.setProperty('--krymp', 1);
    const plats = yta.clientWidth, skala = () => plats / el.reduce((s, e) => s + e.offsetWidth + 8, 0);
    if (skala() < .7) lada.classList.add('tat');
    if (skala() < 1) lada.style.setProperty('--krymp', skala() * .95);
    const mitt = Brak.isar(el.map((e, i) => ({ x: x(g[i].varde), b: e.offsetWidth })), 0, plats, 8);
    el.forEach((e, i) => { e.style.left = mitt[i] + 'px'; });
    $('streck').innerHTML = g.map((q, i) => {
      const p = x(q.varde), topp = el[i].offsetTop + el[i].offsetHeight + lada.offsetTop;
      return `<path class="ledare" d="M${mitt[i]} ${topp}L${p} ${axel}"/><path class="lod" d="M${p} ${axel}V${botten}"/><circle cx="${p}" cy="${axel}" r="8" style="fill: var(--${FARGER[farg.get(q.k)]})"/>`;
    }).join('');
  }

  /* ---------- Knappar ---------- */
  $('etiketter').onclick = e => { const k = e.target.closest('.etikett')?.dataset.k; if (!k || talPa) return; oppna.has(k) ? oppna.delete(k) : oppna.add(k); rita(); };
  $('lika').onclick = () => { likaPa = !likaPa; if (likaPa && !valda.has(senast)) senast = [...valda.keys()].pop() ?? null; rita(); };
  $('tal').onclick = () => { talPa = !talPa; oppna.clear(); rita(); };
  $('noll').onclick = () => { valda.clear(); oppna.clear(); rita(); };
  if (!document.documentElement.requestFullscreen) $('helskarm').hidden = true;
  $('helskarm').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});

  $('urval').innerHTML = URVAL.map(([namn]) => `<button class="pt-pill" type="button">${namn}</button>`).join('');
  $('urval').onclick = e => { const i = [...$('urval').children].indexOf(e.target.closest('button')); if (i < 0) return; synliga = new Set(URVAL[i][1]); ordning = [...ALLA]; rita(); };
  $('radval').innerHTML = ALLA.map(n => `<button class="pt-pill" type="button" data-n="${n}">${NAMN[n]}</button>`).join('');
  $('radval').onclick = e => { const n = +e.target.closest('button')?.dataset.n; if (!n) return; if (!synliga.has(n)) synliga.add(n); else if (synliga.size > 1) synliga.delete(n); rita(); };
  const visaRader = pa => { $('panel').hidden = !pa; $('rader').setAttribute('aria-expanded', pa); };
  $('rader').onclick = () => visaRader($('panel').hidden);
  addEventListener('pointerdown', e => { if (!e.target.closest('#panel, #rader')) visaRader(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('panel').hidden) { visaRader(false); $('rader').focus(); } });

  $('skala').innerHTML = Array.from({ length: 11 }, (_, i) => `<i class="${i % 10 ? 'tiondel' : ''}" style="left: ${i * 10}%"><b>${String(i / 10).replace('.', ',')}</b></i>`).join('');
  new ResizeObserver(() => matt()).observe($('yta'));
  document.fonts?.ready.then(() => matt());
  rita();
})();
